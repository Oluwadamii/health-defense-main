import { Router, Response } from 'express';
import { db } from '../../database/connection.js';
import { securityLogs, incidentReports, userBaselines } from '../../database/schema.js';
import { authenticate, authorize, AuthRequest } from '../../middleware/auth.js';
import { MLService } from '../../services/mlService.js';
import { ThreatIntelService } from '../../services/threatIntelService.js';
import { securityEvents } from '../../services/eventEmitter.js';
import { eq, desc, and, gte, sql, count } from 'drizzle-orm';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Upload and process security logs
router.post('/logs/upload', async (req: AuthRequest, res: Response) => {
  try {
    const logs: any[] = req.body.logs;

    if (!Array.isArray(logs) || logs.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid logs data. Expected array of log entries.',
      });
    }

    const processedLogs = [];
    const generatedIncidents = [];

    for (const log of logs) {
      try {
        // Get user baseline
        const [baseline] = await db
          .select()
          .from(userBaselines)
          .where(eq(userBaselines.userId, log.User_ID))
          .limit(1);

        // Calculate risk score
        const logData = {
          eventId: log.Event_ID,
          timestamp: new Date(log.Timestamp),
          userId: log.User_ID,
          userRole: log.User_Role,
          deviceId: log.Device_ID,
          ipAddress: log.IP_Address,
          location: log.Location,
          eventType: log.Event_Type,
          accessedResource: log.Accessed_Resource,
          action: log.Action,
          status: log.Status,
          dataTransferredMb: parseFloat(log.Data_Transferred_MB) || 0,
          riskScore: 0,
        };

        // Calculate risk score
        const riskScore = MLService.calculateRiskScore(logData, baseline);
        logData.riskScore = riskScore;

        // Detect anomalies
        const anomalyResult = await MLService.detectAnomalies(logData);

        // Enrich with threat intelligence
        const threatIntel = await ThreatIntelService.enrichSecurityLog({
          ipAddress: log.IP_Address,
          userId: log.User_ID,
        });

        // Adjust risk score based on threat intelligence
        if (threatIntel.threatScore > 0) {
          logData.riskScore = Math.min(100, logData.riskScore + Math.round(threatIntel.threatScore * 0.3));
        }

        // Insert security log
        const [insertedLog] = await db
          .insert(securityLogs)
          .values({
            eventId: logData.eventId,
            timestamp: logData.timestamp,
            userId: logData.userId,
            userRole: logData.userRole,
            deviceId: logData.deviceId,
            ipAddress: logData.ipAddress,
            location: logData.location,
            eventType: logData.eventType,
            accessedResource: logData.accessedResource,
            action: logData.action,
            status: logData.status,
            dataTransferredMb: logData.dataTransferredMb.toString(),
            riskScore: logData.riskScore,
            aiAnalysis: anomalyResult.isAnomaly ? JSON.stringify(anomalyResult) : null,
            threatIntelligence: JSON.stringify(threatIntel),
          })
          .returning();

        processedLogs.push(insertedLog);

        // Emit real-time event
        securityEvents.emitSecurityLog(insertedLog);

        // Generate incident if risk is high
        if (logData.riskScore >= 70 || anomalyResult.isAnomaly) {
          const incidentId = `INC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          
          const severityLevel =
            logData.riskScore >= 90 ? 'Critical' :
            logData.riskScore >= 70 ? 'High' :
            logData.riskScore >= 50 ? 'Medium' : 'Low';

          const containmentAction =
            logData.riskScore >= 90 ? 'Session Terminated, Account Locked' :
            logData.riskScore >= 70 ? 'Flagged for Review, MFA Required' :
            'Logged for Monitoring';

          const escalationStatus =
            logData.riskScore >= 90 ? 'Escalated' :
            logData.riskScore >= 70 ? 'Under Investigation' : 'Monitoring';

          const aiSummary = MLService.generateIncidentSummary(logData, anomalyResult);

          const [incident] = await db
            .insert(incidentReports)
            .values({
              incidentId,
              eventId: logData.eventId,
              timestampDetected: logData.timestamp,
              userId: logData.userId,
              userRole: logData.userRole,
              deviceId: logData.deviceId,
              ipAddress: logData.ipAddress,
              location: logData.location,
              threatType: anomalyResult.reasons[0] || logData.eventType,
              severityLevel,
              containmentAction,
              escalationStatus,
              aiSummary,
            })
            .returning();

          generatedIncidents.push(incident);

          // Emit incident event
          securityEvents.emitIncident(incident);
        }

        // Update user baseline (async, don't wait)
        MLService.updateUserBaseline(log.User_ID).catch(console.error);
      } catch (error) {
        console.error('Error processing log:', log.Event_ID, error);
      }
    }

    res.json({
      success: true,
      data: {
        processedLogs: processedLogs.length,
        generatedIncidents: generatedIncidents.length,
        logs: processedLogs,
        incidents: generatedIncidents,
      },
    });
  } catch (error) {
    console.error('Upload logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process security logs',
    });
  }
});

// Get security logs with filters
router.get('/logs', async (req: AuthRequest, res: Response) => {
  try {
    const {
      limit = '100',
      offset = '0',
      minRiskScore,
      userId,
      status,
    } = req.query;

    const conditions = [];

    if (minRiskScore) {
      conditions.push(gte(securityLogs.riskScore, parseInt(minRiskScore as string)));
    }

    if (userId) {
      conditions.push(eq(securityLogs.userId, userId as string));
    }

    if (status) {
      conditions.push(eq(securityLogs.status, status as string));
    }

    const logs = await db
      .select()
      .from(securityLogs)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(securityLogs.timestamp))
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));

    const [totalCount] = await db
      .select({ count: count() })
      .from(securityLogs)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    res.json({
      success: true,
      data: logs,
      pagination: {
        total: totalCount.count,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
    });
  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security logs',
    });
  }
});

// Get incident reports
router.get('/incidents', async (req: AuthRequest, res: Response) => {
  try {
    const {
      limit = '100',
      offset = '0',
      severity,
      status,
    } = req.query;

    const conditions = [];

    if (severity) {
      conditions.push(eq(incidentReports.severityLevel, severity as string));
    }

    if (status) {
      conditions.push(eq(incidentReports.escalationStatus, status as string));
    }

    const incidents = await db
      .select()
      .from(incidentReports)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(incidentReports.timestampDetected))
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));

    const [totalCount] = await db
      .select({ count: count() })
      .from(incidentReports)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    res.json({
      success: true,
      data: incidents,
      pagination: {
        total: totalCount.count,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      },
    });
  } catch (error) {
    console.error('Get incidents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch incidents',
    });
  }
});

// Get dashboard statistics
router.get('/dashboard/stats', async (req: AuthRequest, res: Response) => {
  try {
    const last24Hours = new Date();
    last24Hours.setHours(last24Hours.getHours() - 24);

    // Total events
    const [totalEvents] = await db
      .select({ count: count() })
      .from(securityLogs);

    // Events in last 24 hours
    const [recentEvents] = await db
      .select({ count: count() })
      .from(securityLogs)
      .where(gte(securityLogs.timestamp, last24Hours));

    // Active threats (unresolved incidents)
    const [activeThreats] = await db
      .select({ count: count() })
      .from(incidentReports)
      .where(sql`${incidentReports.escalationStatus} != 'Resolved'`);

    // Blocked attempts
    const [blockedAttempts] = await db
      .select({ count: count() })
      .from(securityLogs)
      .where(eq(securityLogs.status, 'Blocked'));

    // Average risk score
    const [avgRisk] = await db
      .select({ avg: sql<number>`AVG(${securityLogs.riskScore})` })
      .from(securityLogs)
      .where(gte(securityLogs.timestamp, last24Hours));

    // High-risk logs
    const highRiskLogs = await db
      .select()
      .from(securityLogs)
      .where(gte(securityLogs.riskScore, 70))
      .orderBy(desc(securityLogs.timestamp))
      .limit(10);

    // Recent incidents
    const recentIncidents = await db
      .select()
      .from(incidentReports)
      .orderBy(desc(incidentReports.timestampDetected))
      .limit(10);

    res.json({
      success: true,
      data: {
        stats: {
          totalEvents: totalEvents.count,
          recentEvents: recentEvents.count,
          activeThreats: activeThreats.count,
          blockedAttempts: blockedAttempts.count,
          averageRiskScore: Math.round(avgRisk.avg || 0),
        },
        highRiskLogs,
        recentIncidents,
      },
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
    });
  }
});

// Real-time event stream (SSE)
router.get('/events/stream', (req: AuthRequest, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (event: any) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  // Send initial connection event
  sendEvent({ type: 'connected', timestamp: new Date() });

  // Listen to security events
  const logHandler = (event: any) => sendEvent(event);
  const incidentHandler = (event: any) => sendEvent(event);
  const alertHandler = (event: any) => sendEvent(event);

  securityEvents.on('security:log', logHandler);
  securityEvents.on('security:incident', incidentHandler);
  securityEvents.on('security:alert', alertHandler);

  // Heartbeat
  const heartbeat = setInterval(() => {
    sendEvent({ type: 'heartbeat', timestamp: new Date() });
  }, 30000);

  // Cleanup on close
  req.on('close', () => {
    securityEvents.off('security:log', logHandler);
    securityEvents.off('security:incident', incidentHandler);
    securityEvents.off('security:alert', alertHandler);
    clearInterval(heartbeat);
  });
});

export default router;

