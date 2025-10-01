import axios from 'axios';
import { db } from '../database/connection.js';
import { threatIntelCache } from '../database/schema.js';
import { eq, lt } from 'drizzle-orm';

export class ThreatIntelService {
  // Check IP against AbuseIPDB
  static async checkAbuseIPDB(ipAddress: string): Promise<any> {
    try {
      const apiKey = process.env.ABUSEIPDB_API_KEY;
      if (!apiKey) {
        console.warn('AbuseIPDB API key not configured');
        return null;
      }

      // Check cache first
      const [cached] = await db
        .select()
        .from(threatIntelCache)
        .where(eq(threatIntelCache.ipAddress, ipAddress))
        .limit(1);

      if (cached && new Date(cached.expiresAt) > new Date()) {
        return JSON.parse(cached.rawData || '{}');
      }

      // Fetch from API
      const response = await axios.get('https://api.abuseipdb.com/api/v2/check', {
        params: { ipAddress, maxAgeInDays: 90 },
        headers: {
          Key: apiKey,
          Accept: 'application/json',
        },
        timeout: 5000,
      });

      const data = response.data.data;

      // Cache the result (24 hour expiry)
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      if (cached) {
        await db
          .update(threatIntelCache)
          .set({
            source: 'abuseipdb',
            threatScore: data.abuseConfidenceScore,
            isWhitelisted: data.isWhitelisted,
            countryCode: data.countryCode,
            usageType: data.usageType,
            lastReportedAt: data.lastReportedAt ? new Date(data.lastReportedAt) : null,
            totalReports: data.totalReports,
            rawData: JSON.stringify(data),
            expiresAt,
          })
          .where(eq(threatIntelCache.ipAddress, ipAddress));
      } else {
        await db.insert(threatIntelCache).values({
          ipAddress,
          source: 'abuseipdb',
          threatScore: data.abuseConfidenceScore,
          isWhitelisted: data.isWhitelisted,
          countryCode: data.countryCode,
          usageType: data.usageType,
          lastReportedAt: data.lastReportedAt ? new Date(data.lastReportedAt) : null,
          totalReports: data.totalReports,
          rawData: JSON.stringify(data),
          expiresAt,
        });
      }

      return data;
    } catch (error) {
      console.error('AbuseIPDB check error:', error);
      return null;
    }
  }

  // Check email against HaveIBeenPwned
  static async checkHaveIBeenPwned(email: string): Promise<any> {
    try {
      const apiKey = process.env.HAVEIBEENPWNED_API_KEY;
      if (!apiKey) {
        console.warn('HaveIBeenPwned API key not configured');
        return null;
      }

      const response = await axios.get(
        `https://haveibeenpwned.com/api/v3/breachedaccount/${encodeURIComponent(email)}`,
        {
          headers: {
            'hibp-api-key': apiKey,
            'user-agent': 'CyberGuard-Healthcare-Security',
          },
          timeout: 5000,
        }
      );

      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        // Not found in breaches (good)
        return null;
      }
      console.error('HaveIBeenPwned check error:', error);
      return null;
    }
  }

  // Get CISA vulnerabilities (simplified)
  static async getCISAVulnerabilities(keyword: string = 'healthcare'): Promise<any> {
    try {
      const response = await axios.get(
        'https://services.nvd.nist.gov/rest/json/cves/2.0',
        {
          params: {
            keywordSearch: keyword,
            resultsPerPage: 20,
          },
          timeout: 10000,
        }
      );

      return response.data;
    } catch (error) {
      console.error('CISA vulnerability check error:', error);
      return null;
    }
  }

  // Enrich security log with threat intelligence
  static async enrichSecurityLog(log: {
    ipAddress: string;
    userId?: string;
  }): Promise<{
    threatScore: number;
    threatData: any;
    recommendations: string[];
  }> {
    let threatScore = 0;
    const threatData: any = {};
    const recommendations: string[] = [];

    // Check IP reputation
    const abuseData = await this.checkAbuseIPDB(log.ipAddress);
    if (abuseData) {
      threatData.abuseipdb = abuseData;
      threatScore = abuseData.abuseConfidenceScore;

      if (abuseData.abuseConfidenceScore > 80) {
        recommendations.push('Block IP address immediately - Known malicious actor');
      } else if (abuseData.abuseConfidenceScore > 50) {
        recommendations.push('Flag for review - IP has history of abuse');
      }

      if (abuseData.totalReports > 100) {
        recommendations.push('IP widely reported for malicious activity');
      }
    }

    return {
      threatScore,
      threatData,
      recommendations,
    };
  }

  // Clean expired cache entries
  static async cleanExpiredCache(): Promise<void> {
    try {
      await db
        .delete(threatIntelCache)
        .where(lt(threatIntelCache.expiresAt, new Date()));
      
      console.log('Cleaned expired threat intelligence cache');
    } catch (error) {
      console.error('Error cleaning cache:', error);
    }
  }
}

// Run cache cleanup every hour
setInterval(() => {
  ThreatIntelService.cleanExpiredCache();
}, 60 * 60 * 1000);

