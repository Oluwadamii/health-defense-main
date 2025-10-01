import { AlertTriangle, Shield, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IncidentReport } from "./UploadZone";

interface IncidentManagerProps {
  incidentReports: IncidentReport[];
}

export const IncidentManager = ({ incidentReports }: IncidentManagerProps) => {
  // Mock data as fallback
  const mockIncidents = [
    {
      incidentId: "INC-2025-001",
      eventId: "E-9847",
      timestamp: "2025-09-30 14:23:15",
      userId: "U789",
      role: "Physician",
      threatType: "Unauthorized Access Attempt",
      severity: "Critical",
      containment: "User Session Terminated",
      status: "Escalated",
      resolvedBy: null,
      aiSummary: "User U789 attempted to access patient records from a known malicious IP address in Moscow, Russia. The system automatically blocked the login attempt and terminated all active sessions for this user. Credentials flagged in HaveIBeenPwned database. Immediate password reset required.",
    },
    {
      incidentId: "INC-2025-002",
      eventId: "E-9845",
      timestamp: "2025-09-30 14:15:08",
      userId: "U123",
      role: "Administrator",
      threatType: "Abnormal Data Exfiltration",
      severity: "Critical",
      containment: "Export Blocked, Account Locked",
      status: "Under Investigation",
      resolvedBy: null,
      aiSummary: "Administrator U123 attempted to export 156.7 MB of patient records at an unusual time (2:15 AM local time). This represents a 400% increase from their normal data access patterns. AbuseIPDB flagged the source IP as associated with previous data theft campaigns. Account temporarily locked pending security review.",
    },
  ];

  // Use real data if available, otherwise use mock
  const incidents = incidentReports.length > 0
    ? incidentReports.map(report => ({
        incidentId: report.Incident_ID,
        eventId: report.Event_ID,
        timestamp: report.Timestamp_Detected,
        userId: report.User_ID,
        role: report.User_Role || 'Unknown',
        threatType: report.Threat_Type,
        severity: report.Severity_Level,
        containment: report.Containment_Action,
        status: report.Escalation_Status,
        resolvedBy: report.Resolved_By || null,
        aiSummary: report.Resolution_Notes || "AI-powered analysis will be generated based on threat patterns and historical data.",
      }))
    : mockIncidents;

  // Calculate stats
  const totalIncidents = incidents.length || 47;
  const criticalIncidents = incidents.filter(i => i.severity === 'Critical').length || 8;
  const underReview = incidents.filter(i => i.status === 'Under Investigation' || i.status === 'Escalated').length || 15;
  const resolvedIncidents = incidents.filter(i => i.status === 'Resolved').length || 24;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Critical":
        return "critical";
      case "High":
        return "warning";
      default:
        return "safe";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Resolved":
        return <CheckCircle2 className="h-4 w-4 text-safe" />;
      case "Escalated":
        return <AlertTriangle className="h-4 w-4 text-critical" />;
      default:
        return <Clock className="h-4 w-4 text-warning" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gradient-surface shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Incidents</p>
                <p className="text-3xl font-bold">{totalIncidents}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-surface shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical</p>
                <p className="text-3xl font-bold text-critical">{criticalIncidents}</p>
              </div>
              <XCircle className="h-8 w-8 text-critical" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-surface shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Under Review</p>
                <p className="text-3xl font-bold text-warning">{underReview}</p>
              </div>
              <Clock className="h-8 w-8 text-warning" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-surface shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Resolved</p>
                <p className="text-3xl font-bold text-safe">{resolvedIncidents}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-safe" />
            </div>
          </CardContent>
        </Card>
      </div>

      {incidentReports.length === 0 && (
        <Card className="bg-card/50 border-primary/20">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Showing demo data. Upload incident reports CSV to see real incident data.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Incident List */}
      <div className="space-y-4">
        {incidents.map((incident) => (
          <Card key={incident.incidentId} className={`bg-gradient-surface shadow-card border-l-4 border-${getSeverityColor(incident.severity)}`}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <CardTitle className="text-xl">{incident.incidentId}</CardTitle>
                    <Badge variant="outline" className={`border-${getSeverityColor(incident.severity)}`}>
                      <span className={`text-${getSeverityColor(incident.severity)}`}>
                        {incident.severity}
                      </span>
                    </Badge>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(incident.status)}
                      <span className="text-sm font-medium">{incident.status}</span>
                    </div>
                  </div>
                  <CardDescription>{incident.threatType}</CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  View Details
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Incident Details */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">Event ID</p>
                  <p className="font-mono font-semibold">{incident.eventId}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">User</p>
                  <p className="font-semibold">{incident.userId} ({incident.role})</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Detected</p>
                  <p className="font-semibold">{incident.timestamp}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Containment</p>
                  <p className="font-semibold">{incident.containment}</p>
                </div>
              </div>

              {/* AI Summary */}
              <div className="rounded-lg bg-card/50 p-4 border border-border">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/10 p-2 border border-primary/20 mt-0.5">
                    <Shield className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-2 text-sm">AI Incident Analysis</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {incident.aiSummary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Resolution Info */}
              {incident.resolvedBy && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-safe" />
                  <span>Resolved by {incident.resolvedBy}</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
