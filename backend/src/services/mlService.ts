import { mean, standardDeviation, quantile } from 'simple-statistics';
import { db } from '../database/connection.js';
import { securityLogs, userBaselines, incidentReports } from '../database/schema.js';
import { eq, and, gte, desc } from 'drizzle-orm';

interface SecurityLogData {
  eventId: string;
  timestamp: Date;
  userId: string;
  userRole: string;
  deviceId: string;
  ipAddress: string;
  location: string;
  eventType: string;
  accessedResource: string;
  action: string;
  status: string;
  dataTransferredMb: number;
  riskScore: number;
}

export class MLService {
  // Calculate risk score based on multiple factors
  static calculateRiskScore(log: SecurityLogData, baseline?: any): number {
    let score = 0;

    // Base risk factors
    if (log.status === 'Failed') score += 30;
    if (log.status === 'Blocked') score += 50;
    
    // Data transfer anomaly
    if (baseline && log.dataTransferredMb > 0) {
      const avgTransfer = parseFloat(baseline.avgDataTransfer || '0');
      if (log.dataTransferredMb > avgTransfer * 3) {
        score += 40;
      }
    } else if (log.dataTransferredMb > 100) {
      score += 50;
    }

    // Time-based anomaly (off-hours access)
    const hour = new Date(log.timestamp).getHours();
    if (hour < 6 || hour > 22) {
      score += 20;
    }

    // Event type risk
    if (log.eventType === 'Data_Export') score += 30;
    if (log.eventType === 'Login_Attempt' && log.status === 'Failed') score += 40;
    if (log.eventType === 'Privilege_Escalation') score += 60;

    // Role-based multiplier
    const roleMultipliers: Record<string, number> = {
      Administrator: 1.5,
      Physician: 1.3,
      Nurse: 1.0,
      Contractor: 1.8,
      External: 2.0,
    };

    const multiplier = roleMultipliers[log.userRole] || 1.0;
    score = Math.round(score * multiplier);

    return Math.min(100, Math.max(0, score));
  }

  // Detect impossible travel
  static detectImpossibleTravel(
    location1: string,
    location2: string,
    time1: Date,
    time2: Date
  ): { isImpossible: boolean; speed?: number } {
    // Simplified location parsing (city, country)
    const parseLocation = (loc: string) => {
      const parts = loc.split(',').map(s => s.trim());
      return { city: parts[0], country: parts[parts.length - 1] };
    };

    const loc1 = parseLocation(location1);
    const loc2 = parseLocation(location2);

    // If same country, likely not impossible
    if (loc1.country === loc2.country) {
      return { isImpossible: false };
    }

    // Calculate time difference in hours
    const timeDiff = Math.abs(time2.getTime() - time1.getTime()) / (1000 * 60 * 60);

    // Approximate distances between major regions (km)
    const approximateDistance = this.estimateDistance(loc1.country, loc2.country);

    if (approximateDistance > 0) {
      const speed = approximateDistance / timeDiff;
      // Commercial flights max ~900 km/h, add buffer
      if (speed > 1000) {
        return { isImpossible: true, speed };
      }
    }

    return { isImpossible: false };
  }

  private static estimateDistance(country1: string, country2: string): number {
    // Simplified distance estimation (actual implementation would use geolocation API)
    const distances: Record<string, Record<string, number>> = {
      US: { RU: 8000, CN: 11000, DE: 6500, UK: 5500 },
      RU: { US: 8000, CN: 5800, DE: 2500, UK: 2500 },
      CN: { US: 11000, RU: 5800, DE: 7500, UK: 8000 },
      DE: { US: 6500, RU: 2500, CN: 7500, UK: 900 },
      UK: { US: 5500, RU: 2500, CN: 8000, DE: 900 },
    };

    return distances[country1]?.[country2] || 0;
  }

  // Analyze behavioral patterns and update baselines
  static async updateUserBaseline(userId: string): Promise<void> {
    try {
      // Get user's recent logs (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const logs = await db
        .select()
        .from(securityLogs)
        .where(and(
          eq(securityLogs.userId, userId),
          gte(securityLogs.timestamp, thirtyDaysAgo)
        ));

      if (logs.length < 10) {
        // Not enough data for baseline
        return;
      }

      // Calculate statistics
      const dataTransfers = logs.map(l => parseFloat(l.dataTransferredMb));
      const loginHours = logs.map(l => new Date(l.timestamp).getHours());
      const locations = [...new Set(logs.map(l => l.location))];
      const resources = [...new Set(logs.map(l => l.accessedResource))];
      const riskScores = logs.map(l => l.riskScore);

      const avgDataTransfer = mean(dataTransfers);
      const avgLoginHour = Math.round(mean(loginHours));
      const normalRiskScore = Math.round(mean(riskScores));

      // Upsert baseline
      const [existing] = await db
        .select()
        .from(userBaselines)
        .where(eq(userBaselines.userId, userId))
        .limit(1);

      if (existing) {
        await db
          .update(userBaselines)
          .set({
            avgDataTransfer: avgDataTransfer.toFixed(2),
            avgLoginHour,
            commonLocations: JSON.stringify(locations.slice(0, 5)),
            commonResources: JSON.stringify(resources.slice(0, 10)),
            normalRiskScore,
            totalEvents: logs.length,
            lastUpdated: new Date(),
          })
          .where(eq(userBaselines.userId, userId));
      } else {
        await db.insert(userBaselines).values({
          userId,
          avgDataTransfer: avgDataTransfer.toFixed(2),
          avgLoginHour,
          commonLocations: JSON.stringify(locations.slice(0, 5)),
          commonResources: JSON.stringify(resources.slice(0, 10)),
          normalRiskScore,
          totalEvents: logs.length,
          lastUpdated: new Date(),
        });
      }
    } catch (error) {
      console.error('Error updating user baseline:', error);
    }
  }

  // Detect anomalies using statistical methods
  static async detectAnomalies(log: SecurityLogData): Promise<{
    isAnomaly: boolean;
    reasons: string[];
    confidence: number;
  }> {
    const reasons: string[] = [];
    let anomalyScore = 0;

    try {
      // Get user baseline
      const [baseline] = await db
        .select()
        .from(userBaselines)
        .where(eq(userBaselines.userId, log.userId))
        .limit(1);

      if (baseline) {
        // Check data transfer anomaly
        const avgTransfer = parseFloat(baseline.avgDataTransfer);
        if (log.dataTransferredMb > avgTransfer * 3) {
          reasons.push(`Data transfer ${Math.round((log.dataTransferredMb / avgTransfer) * 100)}% above normal`);
          anomalyScore += 30;
        }

        // Check time anomaly
        const hour = new Date(log.timestamp).getHours();
        const normalHour = baseline.avgLoginHour;
        const hourDiff = Math.abs(hour - normalHour);
        if (hourDiff > 6) {
          reasons.push(`Access at unusual time (${hour}:00, normal: ${normalHour}:00)`);
          anomalyScore += 20;
        }

        // Check location anomaly
        const commonLocations = JSON.parse(baseline.commonLocations || '[]');
        if (!commonLocations.includes(log.location) && commonLocations.length > 0) {
          reasons.push(`Access from unusual location: ${log.location}`);
          anomalyScore += 25;
        }

        // Check resource anomaly
        const commonResources = JSON.parse(baseline.commonResources || '[]');
        if (!commonResources.includes(log.accessedResource) && commonResources.length > 0) {
          reasons.push(`Accessing unusual resource: ${log.accessedResource}`);
          anomalyScore += 15;
        }
      }

      // Check for impossible travel
      const recentLogs = await db
        .select()
        .from(securityLogs)
        .where(eq(securityLogs.userId, log.userId))
        .orderBy(desc(securityLogs.timestamp))
        .limit(5);

      if (recentLogs.length > 0) {
        const lastLog = recentLogs[0];
        const travelCheck = this.detectImpossibleTravel(
          lastLog.location,
          log.location,
          new Date(lastLog.timestamp),
          new Date(log.timestamp)
        );

        if (travelCheck.isImpossible) {
          reasons.push(`Impossible travel detected (${Math.round(travelCheck.speed || 0)} km/h)`);
          anomalyScore += 70;
        }
      }

      const confidence = Math.min(100, anomalyScore);
      const isAnomaly = confidence >= 50;

      return { isAnomaly, reasons, confidence };
    } catch (error) {
      console.error('Error detecting anomalies:', error);
      return { isAnomaly: false, reasons: [], confidence: 0 };
    }
  }

  // Generate AI summary for incident
  static generateIncidentSummary(log: SecurityLogData, anomalyData: any): string {
    const parts = [];

    parts.push(`User ${log.userId} (${log.userRole}) triggered a security incident.`);
    
    if (log.eventType === 'Data_Export') {
      parts.push(`Attempted to export ${log.dataTransferredMb} MB of data from ${log.accessedResource}.`);
    } else if (log.eventType === 'Login_Attempt' && log.status === 'Failed') {
      parts.push(`Multiple failed login attempts detected from ${log.ipAddress}.`);
    } else {
      parts.push(`Event type: ${log.eventType} on ${log.accessedResource}.`);
    }

    parts.push(`Access originated from ${log.location} (IP: ${log.ipAddress}).`);

    if (anomalyData.reasons && anomalyData.reasons.length > 0) {
      parts.push(`Anomalies detected: ${anomalyData.reasons.join('; ')}.`);
    }

    parts.push(`Risk score: ${log.riskScore}/100.`);

    const hour = new Date(log.timestamp).getHours();
    if (hour < 6 || hour > 22) {
      parts.push(`Event occurred during off-hours (${hour}:00), suggesting potential unauthorized access.`);
    }

    parts.push(`System ${log.status === 'Blocked' ? 'automatically blocked' : 'flagged'} this activity for review.`);

    return parts.join(' ');
  }
}

