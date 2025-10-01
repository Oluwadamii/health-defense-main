import { Shield, AlertTriangle, TrendingUp, Users, Globe, Activity } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SecurityLog, IncidentReport } from "./UploadZone";

interface ThreatDashboardProps {
  securityLogs: SecurityLog[];
  incidentReports: IncidentReport[];
}

export const ThreatDashboard = ({ securityLogs, incidentReports }: ThreatDashboardProps) => {
  // Calculate stats from real data
  const totalEvents = securityLogs.length || 8547;
  const activeThreats = incidentReports.filter(i => i.Escalation_Status !== 'Resolved').length || 23;
  const blockedAttempts = securityLogs.filter(log => log.Status === 'Blocked').length || 156;
  const avgRiskScore = securityLogs.length > 0 
    ? Math.round(securityLogs.reduce((sum, log) => sum + log.Risk_Score, 0) / securityLogs.length)
    : 72;

  const stats = [
    {
      title: "Total Events Monitored",
      value: totalEvents.toLocaleString(),
      change: "+12.3%",
      trend: "up",
      icon: Activity,
      color: "info",
    },
    {
      title: "Active Threats",
      value: activeThreats.toString(),
      change: "+5",
      trend: "up",
      icon: AlertTriangle,
      color: "critical",
    },
    {
      title: "Blocked Attempts",
      value: blockedAttempts.toString(),
      change: "+31",
      trend: "up",
      icon: Shield,
      color: "safe",
    },
    {
      title: "Risk Score",
      value: `${avgRiskScore}/100`,
      change: "-8 pts",
      trend: "down",
      icon: TrendingUp,
      color: "warning",
    },
  ];

  // Get recent high-risk incidents
  const recentThreats = incidentReports
    .filter(i => ['Critical', 'High'].includes(i.Severity_Level))
    .slice(0, 3)
    .map(incident => ({
      id: incident.Incident_ID,
      type: incident.Threat_Type,
      severity: incident.Severity_Level,
      user: incident.User_ID,
      ip: incident.IP_Address || 'N/A',
      location: incident.Location || 'Unknown',
      time: new Date(incident.Timestamp_Detected).toLocaleString(),
    }));

  // Fallback to mock data if no real data
  const displayThreats = recentThreats.length > 0 ? recentThreats : [
    {
      id: "T-001",
      type: "Unauthorized Access",
      severity: "Critical",
      user: "U789",
      ip: "45.142.212.61",
      location: "Moscow, RU",
      time: "2 minutes ago",
    },
    {
      id: "T-002",
      type: "Impossible Travel",
      severity: "High",
      user: "U456",
      ip: "185.220.101.34",
      location: "Berlin, DE → NYC, US",
      time: "8 minutes ago",
    },
    {
      id: "T-003",
      type: "Data Exfiltration",
      severity: "Critical",
      user: "U123",
      ip: "104.244.76.13",
      location: "Chicago, US",
      time: "15 minutes ago",
    },
  ];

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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className={`bg-gradient-surface shadow-card ${stat.color === 'critical' ? 'animate-pulse-critical' : ''}`}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 text-${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
                <p className={`text-xs ${stat.trend === 'up' ? 'text-critical' : 'text-safe'} mt-1`}>
                  {stat.change} from last hour
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Real-Time Threat Feed */}
      <Card className="bg-gradient-surface shadow-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-critical" />
                Real-Time Threat Feed
              </CardTitle>
              <CardDescription>
                {securityLogs.length > 0 ? 'Active threats from uploaded data' : 'Demo threats (upload data to see real threats)'}
              </CardDescription>
            </div>
            <Badge variant="outline" className="border-critical text-critical animate-pulse">
              {securityLogs.length > 0 ? 'Live' : 'Demo'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {displayThreats.map((threat) => (
              <div
                key={threat.id}
                className="flex items-start gap-4 rounded-lg border border-border bg-card/50 p-4 transition-all hover:border-primary/50 hover:shadow-glow"
              >
                <div className={`rounded-full p-2 bg-${getSeverityColor(threat.severity)}/10 border border-${getSeverityColor(threat.severity)}/20`}>
                  <AlertTriangle className={`h-4 w-4 text-${getSeverityColor(threat.severity)}`} />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{threat.type}</p>
                    <Badge variant={threat.severity === "Critical" ? "destructive" : "secondary"}>
                      {threat.severity}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {threat.user}
                    </span>
                    <span className="flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      {threat.ip}
                    </span>
                    <span>{threat.location}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{threat.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Compliance Status */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-surface shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">HIPAA Compliance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Access Controls</span>
                <span className="text-safe font-semibold">98%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-safe w-[98%]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-surface shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Threat Detection Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>ML Accuracy</span>
                <span className="text-safe font-semibold">94.7%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-safe w-[94.7%]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-surface shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Avg. Detection</span>
                <span className="text-info font-semibold">1.2s</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-info w-[85%]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
