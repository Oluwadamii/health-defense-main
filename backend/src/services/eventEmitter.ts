import { EventEmitter } from 'events';

interface SecurityEvent {
  type: 'log' | 'incident' | 'alert' | 'system';
  data: any;
  timestamp: Date;
}

class SecurityEventEmitter extends EventEmitter {
  private static instance: SecurityEventEmitter;

  private constructor() {
    super();
    this.setMaxListeners(100); // Support multiple concurrent connections
  }

  static getInstance(): SecurityEventEmitter {
    if (!SecurityEventEmitter.instance) {
      SecurityEventEmitter.instance = new SecurityEventEmitter();
    }
    return SecurityEventEmitter.instance;
  }

  emitSecurityLog(log: any) {
    this.emit('security:log', {
      type: 'log',
      data: log,
      timestamp: new Date(),
    });
  }

  emitIncident(incident: any) {
    this.emit('security:incident', {
      type: 'incident',
      data: incident,
      timestamp: new Date(),
    });
  }

  emitAlert(alert: any) {
    this.emit('security:alert', {
      type: 'alert',
      data: alert,
      timestamp: new Date(),
    });
  }

  emitSystemEvent(event: any) {
    this.emit('security:system', {
      type: 'system',
      data: event,
      timestamp: new Date(),
    });
  }
}

export const securityEvents = SecurityEventEmitter.getInstance();

