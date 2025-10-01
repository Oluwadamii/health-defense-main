import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';
import { sql } from 'drizzle-orm';

// Users table for authentication
export const users = sqliteTable('users', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull().default('analyst'), // admin, analyst, viewer
  organizationId: text('organization_id'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  lastLogin: integer('last_login', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
}, (table) => ({
  emailIdx: index('email_idx').on(table.email),
  roleIdx: index('role_idx').on(table.role),
}));

// Security logs table
export const securityLogs = sqliteTable('security_logs', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  eventId: text('event_id').notNull().unique(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
  userId: text('user_id').notNull(),
  userRole: text('user_role').notNull(),
  deviceId: text('device_id').notNull(),
  ipAddress: text('ip_address').notNull(),
  location: text('location').notNull(),
  eventType: text('event_type').notNull(),
  accessedResource: text('accessed_resource').notNull(),
  action: text('action').notNull(),
  status: text('status').notNull(), // Success, Blocked, Failed, Flagged
  dataTransferredMb: text('data_transferred_mb').notNull().default('0'),
  riskScore: integer('risk_score').notNull().default(0),
  aiAnalysis: text('ai_analysis'),
  threatIntelligence: text('threat_intelligence'), // JSON string
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
}, (table) => ({
  eventIdIdx: index('event_id_idx').on(table.eventId),
  timestampIdx: index('timestamp_idx').on(table.timestamp),
  userIdIdx: index('user_id_idx').on(table.userId),
  ipAddressIdx: index('ip_address_idx').on(table.ipAddress),
  riskScoreIdx: index('risk_score_idx').on(table.riskScore),
  statusIdx: index('status_idx').on(table.status),
}));

// Incident reports table
export const incidentReports = sqliteTable('incident_reports', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  incidentId: text('incident_id').notNull().unique(),
  eventId: text('event_id').notNull(),
  timestampDetected: integer('timestamp_detected', { mode: 'timestamp' }).notNull(),
  userId: text('user_id').notNull(),
  userRole: text('user_role'),
  deviceId: text('device_id'),
  ipAddress: text('ip_address'),
  location: text('location'),
  threatType: text('threat_type').notNull(),
  severityLevel: text('severity_level').notNull(), // Critical, High, Medium, Low
  containmentAction: text('containment_action').notNull(),
  escalationStatus: text('escalation_status').notNull(), // Escalated, Under Investigation, Resolved
  resolvedBy: text('resolved_by'),
  resolutionTimestamp: integer('resolution_timestamp', { mode: 'timestamp' }),
  resolutionNotes: text('resolution_notes'),
  complianceReportFile: text('compliance_report_file'),
  aiSummary: text('ai_summary'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
}, (table) => ({
  incidentIdIdx: index('incident_id_idx').on(table.incidentId),
  eventIdIdx: index('incident_event_id_idx').on(table.eventId),
  timestampIdx: index('incident_timestamp_idx').on(table.timestampDetected),
  severityIdx: index('severity_idx').on(table.severityLevel),
  statusIdx: index('escalation_status_idx').on(table.escalationStatus),
}));

// User behavior baselines for ML analysis
export const userBaselines = sqliteTable('user_baselines', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull().unique(),
  avgDataTransfer: text('avg_data_transfer').notNull().default('0'),
  avgLoginHour: integer('avg_login_hour').notNull().default(12),
  commonLocations: text('common_locations'), // JSON array
  commonResources: text('common_resources'), // JSON array
  normalRiskScore: integer('normal_risk_score').notNull().default(20),
  totalEvents: integer('total_events').notNull().default(0),
  lastUpdated: integer('last_updated', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
}, (table) => ({
  userIdIdx: index('baseline_user_id_idx').on(table.userId),
}));

// Threat intelligence cache
export const threatIntelCache = sqliteTable('threat_intel_cache', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ipAddress: text('ip_address').notNull().unique(),
  source: text('source').notNull(), // abuseipdb, cisa, etc.
  threatScore: integer('threat_score').notNull(),
  isWhitelisted: integer('is_whitelisted', { mode: 'boolean' }).notNull().default(false),
  countryCode: text('country_code'),
  usageType: text('usage_type'),
  lastReportedAt: integer('last_reported_at', { mode: 'timestamp' }),
  totalReports: integer('total_reports').notNull().default(0),
  rawData: text('raw_data'), // JSON string
  cachedAt: integer('cached_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
}, (table) => ({
  ipIdx: index('threat_ip_idx').on(table.ipAddress),
  expiresIdx: index('expires_idx').on(table.expiresAt),
}));

// System audit logs
export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id'),
  action: text('action').notNull(),
  resource: text('resource').notNull(),
  details: text('details'),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
}, (table) => ({
  userIdIdx: index('audit_user_id_idx').on(table.userId),
  timestampIdx: index('audit_timestamp_idx').on(table.timestamp),
}));

// Relations
export const securityLogsRelations = relations(securityLogs, ({ many }) => ({
  incidents: many(incidentReports),
}));

export const incidentReportsRelations = relations(incidentReports, ({ one }) => ({
  securityLog: one(securityLogs, {
    fields: [incidentReports.eventId],
    references: [securityLogs.eventId],
  }),
}));

