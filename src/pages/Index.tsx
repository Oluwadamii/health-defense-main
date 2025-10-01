import { useState } from "react";
import { Upload, Shield, AlertTriangle, Activity, TrendingUp, Database, BookOpen, Map, Brain } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UploadZone, SecurityLog, IncidentReport } from "@/components/UploadZone";
import { ThreatDashboard } from "@/components/ThreatDashboard";
import { EventMonitor } from "@/components/EventMonitor";
import { IncidentManager } from "@/components/IncidentManager";
import { AIInsights } from "@/components/AIInsights";
import GeoMap from "@/components/GeoMap";

const Index = () => {
  const [hasData, setHasData] = useState(false);
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
  const [incidentReports, setIncidentReports] = useState<IncidentReport[]>([]);

  const handleUploadComplete = (logs: SecurityLog[], incidents: IncidentReport[]) => {
    setSecurityLogs(logs);
    setIncidentReports(incidents);
    setHasData(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Shield className="h-8 w-8 text-primary" />
                <div className="absolute inset-0 animate-pulse-glow rounded-full" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">CyberGuard AI</h1>
                <p className="text-sm text-muted-foreground">Healthcare Breach Prevention System</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 rounded-lg bg-safe/10 px-3 py-1.5 border border-safe/20">
                <div className="h-2 w-2 rounded-full bg-safe animate-pulse" />
                <span className="text-sm font-medium text-safe-foreground">System Active</span>
              </div>
              <Link to="/api-docs">
                <Button variant="outline" size="sm">
                  <BookOpen className="mr-2 h-4 w-4" />
                  API Docs
                </Button>
              </Link>
              <Button variant="outline" size="sm">
                <Database className="mr-2 h-4 w-4" />
                Export Reports
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {!hasData ? (
          <div className="space-y-6">
            {/* Welcome Section */}
            <Card className="border-primary/20 bg-gradient-surface shadow-glow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Shield className="h-6 w-6 text-primary" />
                  AI-Powered Breach Detection
                </CardTitle>
                <CardDescription className="text-base">
                  Upload healthcare security logs to begin real-time threat analysis with machine learning-powered anomaly detection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="flex items-start gap-3 rounded-lg bg-card/50 p-4 border border-border">
                    <Activity className="h-5 w-5 text-info mt-0.5" />
                    <div>
                      <h3 className="font-semibold mb-1">Real-Time Detection</h3>
                      <p className="text-sm text-muted-foreground">AI models monitor for unauthorized access and anomalous behavior patterns</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-lg bg-card/50 p-4 border border-border">
                    <AlertTriangle className="h-5 w-5 text-warning mt-0.5" />
                    <div>
                      <h3 className="font-semibold mb-1">Threat Intelligence</h3>
                      <p className="text-sm text-muted-foreground">Integration with CISA, AbuseIPDB, and HaveIBeenPwned APIs</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-lg bg-card/50 p-4 border border-border">
                    <TrendingUp className="h-5 w-5 text-safe mt-0.5" />
                    <div>
                      <h3 className="font-semibold mb-1">HIPAA Compliant</h3>
                      <p className="text-sm text-muted-foreground">Automated compliance reporting for HHS, ONC, and CISA requirements</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upload Zone */}
            <UploadZone onUploadComplete={handleUploadComplete} />

            {/* Schema Information */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg">Security Logs Schema</CardTitle>
                  <CardDescription>Required CSV format for security event ingestion</CardDescription>
                </CardHeader>
                <CardContent>
                  <code className="text-xs bg-muted/50 p-3 rounded block font-mono text-muted-foreground break-all">
                    Event_ID, Timestamp, User_ID, User_Role, Device_ID, IP_Address, Location, Event_Type, Accessed_Resource, Action, Status, Data_Transferred_MB, Risk_Score
                  </code>
                </CardContent>
              </Card>
              <Card className="bg-card/50">
                <CardHeader>
                  <CardTitle className="text-lg">Incident Reports Schema</CardTitle>
                  <CardDescription>CSV format for incident resolution tracking</CardDescription>
                </CardHeader>
                <CardContent>
                  <code className="text-xs bg-muted/50 p-3 rounded block font-mono text-muted-foreground break-all">
                    Incident_ID, Event_ID, Timestamp_Detected, User_ID, Threat_Type, Severity_Level, Containment_Action, Escalation_Status
                  </code>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <Tabs defaultValue="dashboard" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
              <TabsTrigger value="dashboard">
                <Activity className="mr-2 h-4 w-4" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="ai-insights">
                <Brain className="mr-2 h-4 w-4" />
                AI Insights
              </TabsTrigger>
              <TabsTrigger value="map">
                <Map className="mr-2 h-4 w-4" />
                Threat Map
              </TabsTrigger>
              <TabsTrigger value="events">
                <Database className="mr-2 h-4 w-4" />
                Event Monitor
              </TabsTrigger>
              <TabsTrigger value="incidents">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Incidents
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6">
              <ThreatDashboard securityLogs={securityLogs} incidentReports={incidentReports} />
            </TabsContent>

            <TabsContent value="ai-insights" className="space-y-6">
              <AIInsights securityLogs={securityLogs} incidentReports={incidentReports} />
            </TabsContent>

            <TabsContent value="map" className="space-y-6">
              <GeoMap securityLogs={securityLogs} />
            </TabsContent>

            <TabsContent value="events" className="space-y-6">
              <EventMonitor securityLogs={securityLogs} />
            </TabsContent>

            <TabsContent value="incidents" className="space-y-6">
              <IncidentManager incidentReports={incidentReports} />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
};

export default Index;
