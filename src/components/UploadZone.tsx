import { useState, useCallback } from "react";
import { Upload, FileText, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Papa from "papaparse";

export interface SecurityLog {
  Event_ID: string;
  Timestamp: string;
  User_ID: string;
  User_Role: string;
  Device_ID: string;
  IP_Address: string;
  Location: string;
  Event_Type: string;
  Accessed_Resource: string;
  Action: string;
  Status: string;
  Data_Transferred_MB: number;
  Risk_Score: number;
}

export interface IncidentReport {
  Incident_ID: string;
  Event_ID: string;
  Timestamp_Detected: string;
  User_ID: string;
  User_Role?: string;
  Device_ID?: string;
  IP_Address?: string;
  Location?: string;
  Threat_Type: string;
  Severity_Level: string;
  Containment_Action: string;
  Escalation_Status: string;
  Resolved_By?: string;
  Resolution_Timestamp?: string;
  Resolution_Notes?: string;
  Compliance_Report_File?: string;
}

interface UploadZoneProps {
  onUploadComplete: (securityLogs: SecurityLog[], incidentReports: IncidentReport[]) => void;
}

export const UploadZone = ({ onUploadComplete }: UploadZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = async (file: File) => {
    if (!file.name.endsWith('.csv')) {
      toast({
        title: "Invalid file type",
        description: "Please upload a CSV file",
        variant: "destructive",
      });
      return;
    }

    setUploadedFile(file);
    setIsProcessing(true);

    const text = await file.text();
    
    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const data = results.data as any[];
        
        let securityLogs: SecurityLog[] = [];
        let incidentReports: IncidentReport[] = [];
        
        if (data.length > 0) {
          const headers = Object.keys(data[0]);
          
          if (headers.includes('Event_ID') && headers.includes('Risk_Score')) {
            // Security Logs - Send to backend for processing
            try {
              const { securityService } = await import('../services/apiClient');
              const response = await securityService.uploadLogs(data);
              
              if (response.success) {
                securityLogs = response.data.logs.map((log: any) => ({
                  Event_ID: log.eventId,
                  Timestamp: log.timestamp,
                  User_ID: log.userId,
                  User_Role: log.userRole,
                  Device_ID: log.deviceId,
                  IP_Address: log.ipAddress,
                  Location: log.location,
                  Event_Type: log.eventType,
                  Accessed_Resource: log.accessedResource,
                  Action: log.action,
                  Status: log.status,
                  Data_Transferred_MB: parseFloat(log.dataTransferredMb),
                  Risk_Score: log.riskScore,
                }));
                
                incidentReports = response.data.incidents.map((incident: any) => ({
                  Incident_ID: incident.incidentId,
                  Event_ID: incident.eventId,
                  Timestamp_Detected: incident.timestampDetected,
                  User_ID: incident.userId,
                  User_Role: incident.userRole,
                  Device_ID: incident.deviceId,
                  IP_Address: incident.ipAddress,
                  Location: incident.location,
                  Threat_Type: incident.threatType,
                  Severity_Level: incident.severityLevel,
                  Containment_Action: incident.containmentAction,
                  Escalation_Status: incident.escalationStatus,
                  Resolved_By: incident.resolvedBy,
                  Resolution_Timestamp: incident.resolutionTimestamp,
                  Resolution_Notes: incident.resolutionNotes || incident.aiSummary,
                  Compliance_Report_File: incident.complianceReportFile,
                }));
              }
            } catch (error) {
              console.error('Error uploading to backend:', error);
              // Fallback to local processing
              securityLogs = data.map(row => ({
                Event_ID: row.Event_ID || '',
                Timestamp: row.Timestamp || '',
                User_ID: row.User_ID || '',
                User_Role: row.User_Role || '',
                Device_ID: row.Device_ID || '',
                IP_Address: row.IP_Address || '',
                Location: row.Location || '',
                Event_Type: row.Event_Type || '',
                Accessed_Resource: row.Accessed_Resource || '',
                Action: row.Action || '',
                Status: row.Status || '',
                Data_Transferred_MB: parseFloat(row.Data_Transferred_MB) || 0,
                Risk_Score: parseFloat(row.Risk_Score) || 0,
              }));
            }
          } else if (headers.includes('Incident_ID') && headers.includes('Severity_Level')) {
            // Incident Reports
            incidentReports = data.map(row => ({
              Incident_ID: row.Incident_ID || '',
              Event_ID: row.Event_ID || '',
              Timestamp_Detected: row.Timestamp_Detected || '',
              User_ID: row.User_ID || '',
              User_Role: row.User_Role,
              Device_ID: row.Device_ID,
              IP_Address: row.IP_Address,
              Location: row.Location,
              Threat_Type: row.Threat_Type || '',
              Severity_Level: row.Severity_Level || '',
              Containment_Action: row.Containment_Action || '',
              Escalation_Status: row.Escalation_Status || '',
              Resolved_By: row.Resolved_By,
              Resolution_Timestamp: row.Resolution_Timestamp,
              Resolution_Notes: row.Resolution_Notes,
              Compliance_Report_File: row.Compliance_Report_File,
            }));
          }
        }
        
        setIsProcessing(false);
        toast({
          title: "Upload successful",
          description: `Processed ${securityLogs.length} security logs and ${incidentReports.length > 0 ? incidentReports.length + ' incidents generated' : 'data with ML analysis'}`,
        });
        
        setTimeout(() => {
          onUploadComplete(securityLogs, incidentReports);
        }, 500);
      }
    });
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  return (
    <Card className="border-2 border-dashed border-border hover:border-primary/50 transition-colors bg-card/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload Security Logs
        </CardTitle>
        <CardDescription>
          Drag and drop CSV files or click to browse. Supports security logs and incident reports.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative rounded-lg border-2 border-dashed p-12 text-center transition-all ${
            isDragging
              ? "border-primary bg-primary/5 shadow-glow"
              : "border-muted-foreground/25 hover:border-primary/50"
          }`}
        >
          <input
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isProcessing}
          />

          <div className="flex flex-col items-center gap-4">
            {uploadedFile ? (
              <>
                <div className="rounded-full bg-safe/10 p-4 border border-safe/20">
                  <CheckCircle2 className="h-8 w-8 text-safe" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-safe-foreground">{uploadedFile.name}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {isProcessing ? "Processing..." : "Ready for analysis"}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-full bg-primary/10 p-4 border border-primary/20">
                  <FileText className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="text-lg font-semibold">Drop CSV file here</p>
                  <p className="text-sm text-muted-foreground mt-1">or click to browse files</p>
                </div>
              </>
            )}

            {isProcessing && (
              <div className="w-full max-w-xs">
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-primary animate-pulse w-3/4" />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <Button 
            onClick={() => onUploadComplete([], [])} 
            variant="outline"
            size="sm"
            className="text-muted-foreground"
          >
            Skip and view demo data
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
