// src/queue/interfaces/job-data.interface.ts

/**
 * Base interface - ALL jobs must have tenant info
 * This ensures every job knows which tenant it belongs to
 */
export interface BaseJobData {
  tenantId: string;
  userId?: string;
  timestamp: Date;
}

/**
 * Email job - for sending emails
 */
export interface EmailJobData extends BaseJobData {
  to: string;
  subject: string;
  template: string;
  data: Record<string, any>;
}

/**
 * Notification job - for push notifications, SMS, etc.
 */
export interface NotificationJobData extends BaseJobData {
  type: 'push' | 'sms' | 'in-app';
  recipient: string;
  title: string;
  message: string;
  metadata?: Record<string, any>;
}

/**
 * Report generation job - for heavy processing
 */
export interface ReportJobData extends BaseJobData {
  reportType: string;
  dateRange: {
    from: Date;
    to: Date;
  };
  filters?: Record<string, any>;
}

/**
 * Data sync job - for syncing data between systems
 */
export interface DataSyncJobData extends BaseJobData {
  entityType: string;
  entityId: string;
  operation: 'create' | 'update' | 'delete';
  payload: Record<string, any>;
}
