import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Copy, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";

const ApiDocs = () => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const CodeBlock = ({ code, index }: { code: string; index: number }) => (
    <div className="relative group">
      <pre className="bg-background/50 border border-border rounded-lg p-4 overflow-x-auto text-sm">
        <code className="text-muted-foreground">{code}</code>
      </pre>
      <Button
        size="sm"
        variant="ghost"
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={() => copyToClipboard(code, index)}
      >
        {copiedIndex === index ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Link to="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-critical via-warning to-safe bg-clip-text text-transparent">
            API Documentation
          </h1>
          <p className="text-muted-foreground">
            Complete reference for the AI-Powered Breach Prevention & Detection System
          </p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="schemas">CSV Schemas</TabsTrigger>
            <TabsTrigger value="apis">External APIs</TabsTrigger>
            <TabsTrigger value="detection">Detection Rules</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">System Overview</h2>
              <p className="text-muted-foreground mb-4">
                The AI-Powered Breach Prevention & Detection System ingests healthcare security logs
                and applies machine learning to establish baselines of normal activity. It detects
                anomalies and enriches detection with threat intelligence APIs.
              </p>
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-safe">Core Capabilities</h3>
                  <ul className="list-disc list-inside text-muted-foreground ml-4 space-y-1">
                    <li>Real-time anomaly detection using AI/ML models</li>
                    <li>Automated incident report generation</li>
                    <li>Multi-source threat intelligence enrichment</li>
                    <li>HIPAA-compliant audit logging</li>
                    <li>Geolocation-based impossible travel detection</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-warning">Detection Methods</h3>
                  <ul className="list-disc list-inside text-muted-foreground ml-4 space-y-1">
                    <li>Behavioral baseline analysis</li>
                    <li>Statistical anomaly detection</li>
                    <li>Rule-based threat scoring</li>
                    <li>Geospatial analysis</li>
                    <li>Credential breach correlation</li>
                  </ul>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="schemas" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Security Logs Schema</h2>
              <p className="text-muted-foreground mb-4">
                Real-time detection layer for ingesting security events.
              </p>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">CSV Format</h3>
                  <CodeBlock
                    index={0}
                    code={`Event_ID,Timestamp,User_ID,User_Role,Device_ID,IP_Address,Location,Event_Type,Accessed_Resource,Action,Status,Data_Transferred_MB,Risk_Score

EVT001,2025-01-15T14:32:00Z,U123,Nurse,DEV789,192.168.1.100,Chicago IL,Login,EMR_System,Access,Success,0,25
EVT002,2025-01-15T14:35:00Z,U123,Nurse,DEV789,45.129.32.11,Moscow Russia,Data_Export,Patient_Records,Download,Success,450,95`}
                  />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Field Definitions</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2 px-4">Field</th>
                          <th className="text-left py-2 px-4">Type</th>
                          <th className="text-left py-2 px-4">Description</th>
                        </tr>
                      </thead>
                      <tbody className="text-muted-foreground">
                        <tr className="border-b border-border/50">
                          <td className="py-2 px-4 font-mono">Event_ID</td>
                          <td className="py-2 px-4">String</td>
                          <td className="py-2 px-4">Unique event identifier</td>
                        </tr>
                        <tr className="border-b border-border/50">
                          <td className="py-2 px-4 font-mono">Timestamp</td>
                          <td className="py-2 px-4">ISO 8601</td>
                          <td className="py-2 px-4">Event occurrence time (UTC)</td>
                        </tr>
                        <tr className="border-b border-border/50">
                          <td className="py-2 px-4 font-mono">Risk_Score</td>
                          <td className="py-2 px-4">Integer (0-100)</td>
                          <td className="py-2 px-4">AI-calculated threat score</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Incident Reports Schema</h2>
              <p className="text-muted-foreground mb-4">
                Post-detection resolution layer for breach investigations.
              </p>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">CSV Format</h3>
                  <CodeBlock
                    index={1}
                    code={`Incident_ID,Event_ID,Timestamp_Detected,User_ID,User_Role,Device_ID,IP_Address,Location,Threat_Type,Severity_Level,Containment_Action,Escalation_Status,Resolved_By,Resolution_Timestamp,Resolution_Notes,Compliance_Report_File

INC001,EVT002,2025-01-15T14:36:00Z,U123,Nurse,DEV789,45.129.32.11,Moscow Russia,Impossible_Travel,CRITICAL,Session_Terminated,Escalated,Security_Team,2025-01-15T15:00:00Z,User credentials reset. MFA enforced.,HIPAA_Breach_Report_001.pdf`}
                  />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Severity Levels</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-critical/20 rounded-lg p-4 bg-critical/5">
                      <div className="font-bold text-critical mb-1">CRITICAL</div>
                      <p className="text-xs text-muted-foreground">
                        Immediate threat requiring instant response
                      </p>
                    </div>
                    <div className="border border-warning/20 rounded-lg p-4 bg-warning/5">
                      <div className="font-bold text-warning mb-1">HIGH</div>
                      <p className="text-xs text-muted-foreground">
                        Significant risk requiring prompt action
                      </p>
                    </div>
                    <div className="border border-safe/20 rounded-lg p-4 bg-safe/5">
                      <div className="font-bold text-safe mb-1">MEDIUM</div>
                      <p className="text-xs text-muted-foreground">
                        Moderate risk for review and monitoring
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="apis" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">CISA Vulnerability API</h2>
              <p className="text-muted-foreground mb-4">
                Federal threat intelligence and vulnerability database.
              </p>
              <CodeBlock
                index={2}
                code={`// Endpoint
https://services.nvd.nist.gov/rest/json/cves/2.0

// Example Request
GET https://services.nvd.nist.gov/rest/json/cves/2.0?keywordSearch=healthcare

// Response
{
  "resultsPerPage": 20,
  "startIndex": 0,
  "totalResults": 1542,
  "vulnerabilities": [{
    "cve": {
      "id": "CVE-2024-1234",
      "descriptions": [{
        "value": "Critical vulnerability in healthcare EMR system..."
      }],
      "metrics": {
        "cvssMetricV31": [{
          "cvssData": {
            "baseScore": 9.8,
            "baseSeverity": "CRITICAL"
          }
        }]
      }
    }
  }]
}`}
              />
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">AbuseIPDB API</h2>
              <p className="text-muted-foreground mb-4">
                Malicious IP address detection and reporting.
              </p>
              <CodeBlock
                index={3}
                code={`// Endpoint
https://api.abuseipdb.com/api/v2/check

// Example Request
GET https://api.abuseipdb.com/api/v2/check?ipAddress=45.129.32.11
Headers:
  Key: YOUR_API_KEY
  Accept: application/json

// Response
{
  "data": {
    "ipAddress": "45.129.32.11",
    "isWhitelisted": false,
    "abuseConfidenceScore": 100,
    "countryCode": "RU",
    "usageType": "Data Center/Web Hosting/Transit",
    "totalReports": 847,
    "numDistinctUsers": 312,
    "lastReportedAt": "2025-01-15T12:30:00+00:00"
  }
}`}
              />
            </Card>

            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">HaveIBeenPwned API</h2>
              <p className="text-muted-foreground mb-4">
                Credential breach detection and password compromise checking.
              </p>
              <CodeBlock
                index={4}
                code={`// Endpoint
https://haveibeenpwned.com/api/v3/breachedaccount/{account}

// Example Request
GET https://haveibeenpwned.com/api/v3/breachedaccount/user@hospital.com
Headers:
  hibp-api-key: YOUR_API_KEY
  user-agent: HealthcareBreachDetection

// Response
[{
  "Name": "MedicalDataBreach2024",
  "Title": "Medical Data Breach 2024",
  "Domain": "healthcare-provider.com",
  "BreachDate": "2024-03-15",
  "AddedDate": "2024-04-01T00:00Z",
  "PwnCount": 4500000,
  "DataClasses": [
    "Email addresses",
    "Passwords",
    "Medical records"
  ]
}]`}
              />
            </Card>
          </TabsContent>

          <TabsContent value="detection" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Detection Rules & Scoring</h2>
              <p className="text-muted-foreground mb-4">
                AI-driven anomaly detection combined with rule-based threat scoring.
              </p>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">Risk Score Calculation</h3>
                  <CodeBlock
                    index={5}
                    code={`Base Score = 0

// Add points for anomalies
+ Impossible Travel: +70
+ Failed Login Attempts (>3): +40
+ Data Transfer > 100MB: +50
+ Off-hours Access: +20
+ Known Malicious IP: +80
+ Compromised Credentials: +90

// Multiply by role weight
Administrator: x1.5
Physician: x1.3
Nurse: x1.0
Contractor: x1.8

Final Score = min(100, Base Score × Role Weight)`}
                  />
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Automatic Containment Actions</h3>
                  <div className="space-y-2">
                    <div className="flex items-start gap-3 p-3 border border-critical/20 rounded-lg bg-critical/5">
                      <div className="font-bold text-critical">Score ≥ 80:</div>
                      <div className="text-sm text-muted-foreground">
                        Immediate session termination → Account lockout → Security team alert → Compliance notification
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 border border-warning/20 rounded-lg bg-warning/5">
                      <div className="font-bold text-warning">Score 50-79:</div>
                      <div className="text-sm text-muted-foreground">
                        Flag for review → Require MFA re-authentication → Log detailed audit trail
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 border border-safe/20 rounded-lg bg-safe/5">
                      <div className="font-bold text-safe">Score &lt; 50:</div>
                      <div className="text-sm text-muted-foreground">
                        Monitor and log → No immediate action → Include in daily report
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Geolocation Analysis</h3>
                  <CodeBlock
                    index={6}
                    code={`// Impossible Travel Detection
function detectImpossibleTravel(event1, event2) {
  const distance = calculateDistance(
    event1.location, 
    event2.location
  ); // km
  
  const timeDiff = (event2.timestamp - event1.timestamp) / 3600; // hours
  const speed = distance / timeDiff; // km/h
  
  // Commercial flight max speed ~900 km/h
  // Add buffer for time zones
  if (speed > 1000) {
    return {
      flag: true,
      severity: "CRITICAL",
      riskIncrease: 70
    };
  }
  return { flag: false };
}`}
                  />
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ApiDocs;