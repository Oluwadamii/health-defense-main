import { useState } from "react";
import { Search, Filter, Download, Eye } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SecurityLog } from "./UploadZone";

interface EventMonitorProps {
  securityLogs: SecurityLog[];
}

export const EventMonitor = ({ securityLogs }: EventMonitorProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");

  // Mock data as fallback
  const mockEvents = [
    {
      eventId: "E-9847",
      timestamp: "2025-09-30 14:23:15",
      userId: "U789",
      role: "Physician",
      deviceId: "D-4521",
      ip: "45.142.212.61",
      location: "Moscow, RU",
      eventType: "Login Attempt",
      resource: "Patient Records DB",
      action: "SELECT",
      status: "Blocked",
      dataTransfer: "0 MB",
      riskScore: 95,
    },
    {
      eventId: "E-9846",
      timestamp: "2025-09-30 14:19:42",
      userId: "U456",
      role: "Nurse",
      deviceId: "D-3312",
      ip: "185.220.101.34",
      location: "Berlin, DE",
      eventType: "Data Access",
      resource: "EHR System",
      action: "READ",
      status: "Allowed",
      dataTransfer: "2.3 MB",
      riskScore: 45,
    },
    {
      eventId: "E-9845",
      timestamp: "2025-09-30 14:15:08",
      userId: "U123",
      role: "Administrator",
      deviceId: "D-8821",
      ip: "104.244.76.13",
      location: "Chicago, US",
      eventType: "Data Export",
      resource: "Patient Records DB",
      action: "EXPORT",
      status: "Flagged",
      dataTransfer: "156.7 MB",
      riskScore: 87,
    },
  ];

  // Use real data if available, otherwise use mock
  const events = securityLogs.length > 0 
    ? securityLogs.map(log => ({
        eventId: log.Event_ID,
        timestamp: log.Timestamp,
        userId: log.User_ID,
        role: log.User_Role,
        deviceId: log.Device_ID,
        ip: log.IP_Address,
        location: log.Location,
        eventType: log.Event_Type,
        resource: log.Accessed_Resource,
        action: log.Action,
        status: log.Status,
        dataTransfer: `${log.Data_Transferred_MB} MB`,
        riskScore: log.Risk_Score,
      }))
    : mockEvents;

  const getRiskColor = (score: number) => {
    if (score >= 80) return "critical";
    if (score >= 50) return "warning";
    return "safe";
  };

  const getStatusColor = (status: string) => {
    if (status === "Blocked") return "destructive";
    if (status === "Flagged") return "secondary";
    return "outline";
  };

  // Filter events
  const filteredEvents = events.filter(event => {
    const matchesSearch = searchQuery === "" || 
      event.eventId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.userId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.ip.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSeverity = severityFilter === "all" ||
      (severityFilter === "critical" && event.riskScore >= 80) ||
      (severityFilter === "high" && event.riskScore >= 50 && event.riskScore < 80) ||
      (severityFilter === "medium" && event.riskScore >= 20 && event.riskScore < 50) ||
      (severityFilter === "low" && event.riskScore < 20);
    
    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="bg-gradient-surface shadow-card">
        <CardHeader>
          <CardTitle>Event Monitoring Console</CardTitle>
          <CardDescription>
            {securityLogs.length > 0 
              ? `Showing ${filteredEvents.length} of ${events.length} security events from uploaded data`
              : 'Demo data (upload CSV to see real events)'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by Event ID, User ID, IP address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High Risk</SelectItem>
                <SelectItem value="medium">Medium Risk</SelectItem>
                <SelectItem value="low">Low Risk</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>

          {/* Events Table */}
          <div className="rounded-lg border border-border bg-card/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Event ID</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Event Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEvents.map((event) => (
                  <TableRow key={event.eventId} className="hover:bg-muted/50">
                    <TableCell className="font-mono text-sm">{event.eventId}</TableCell>
                    <TableCell className="text-sm">{event.timestamp}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{event.userId}</span>
                        <span className="text-xs text-muted-foreground">{event.role}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{event.ip}</TableCell>
                    <TableCell className="text-sm">{event.location}</TableCell>
                    <TableCell className="text-sm">{event.eventType}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusColor(event.status)}>
                        {event.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`border-${getRiskColor(event.riskScore)}`}>
                          <span className={`text-${getRiskColor(event.riskScore)}`}>
                            {event.riskScore}
                          </span>
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
