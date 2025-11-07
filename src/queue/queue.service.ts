// src/queue/queue.service.ts

import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { Queue, QueueEvents } from 'bullmq';
import {
  getDefaultQueueOptions,
  QUEUE_NAMES,
  JOB_PRIORITY,
} from './config/queue.config';
import {
  EmailJobData,
  NotificationJobData,
  ReportJobData,
  DataSyncJobData,
  BaseJobData,
} from './interfaces/job-data.interface';
import { ConfigService } from '@nestjs/config';

/**
 * Main Queue Service - manages all queues in your application
 * Think of this as a post office that manages different mailboxes
 */
@Injectable()
export class QueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);
  constructor(private readonly configService: ConfigService) {}
  // Store all queues here
  private queues: Map<string, Queue> = new Map();
  private queueEvents: Map<string, QueueEvents> = new Map();

  /**
   * Initialize all queues when the app starts
   */
  async onModuleInit() {
    this.logger.log('Initializing queues...');

    // Create all queues
    for (const queueName of Object.values(QUEUE_NAMES)) {
      await this.createQueue(queueName);
    }

    this.logger.log('All queues initialized successfully');
  }

  /**
   * Cleanup when app shuts down (important for graceful shutdown)
   */
  async onModuleDestroy() {
    this.logger.log('Closing all queues...');

    // Close all queues
    for (const queue of this.queues.values()) {
      await queue.close();
    }

    // Close all event listeners
    for (const events of this.queueEvents.values()) {
      await events.close();
    }

    this.logger.log('All queues closed successfully');
  }

  /**
   * Create a queue with monitoring
   */
  private async createQueue(queueName: string): Promise<Queue> {
    // Get fresh queue options dynamically
    const defaultQueueOptions = getDefaultQueueOptions(this.configService);
    // Create the queue
    const queue = new Queue(queueName, defaultQueueOptions);
    this.queues.set(queueName, queue);

    // Create event listener for monitoring
    const queueEvents = new QueueEvents(queueName, {
      connection: defaultQueueOptions.connection,
    });
    this.queueEvents.set(queueName, queueEvents);

    // Listen to important events
    queueEvents.on('completed', ({ jobId, returnvalue }) => {
      this.logger.log(`Job ${jobId} in ${queueName} completed`);
    });

    queueEvents.on('failed', ({ jobId, failedReason }) => {
      this.logger.error(`Job ${jobId} in ${queueName} failed: ${failedReason}`);
    });

    queueEvents.on('stalled', ({ jobId }) => {
      this.logger.warn(
        `Job ${jobId} in ${queueName} stalled (worker might be down)`,
      );
    });

    return queue;
  }

  /**
   * Get a queue by name
   */
  getQueue(queueName: string): Queue {
    const queue = this.queues.get(queueName);
    if (!queue) {
      throw new Error(`Queue ${queueName} not found`);
    }
    return queue;
  }

  // ============ EMAIL QUEUE ============

  /**
   * Add email job to queue
   * Example: await queueService.addEmailJob({ tenantId: '123', to: 'user@example.com', ... })
   */
  async addEmailJob(data: EmailJobData, priority?: number) {
    const queue = this.getQueue(QUEUE_NAMES.EMAIL);

    const job = await queue.add(
      'send-email', // Job name
      {
        ...data,
        timestamp: new Date(),
      },
      {
        priority: priority || JOB_PRIORITY.NORMAL,
        // Make job ID unique per tenant to avoid duplicates
        jobId: `${data.tenantId}-email-${Date.now()}`,
      },
    );

    this.logger.log(`Email job ${job.id} added for tenant ${data.tenantId}`);
    return job;
  }

  // ============ NOTIFICATION QUEUE ============

  /**
   * Add notification job to queue
   */
  async addNotificationJob(data: NotificationJobData, priority?: number) {
    const queue = this.getQueue(QUEUE_NAMES.NOTIFICATION);

    const job = await queue.add(
      'send-notification',
      {
        ...data,
        timestamp: new Date(),
      },
      {
        priority: priority || JOB_PRIORITY.NORMAL,
        jobId: `${data.tenantId}-notif-${Date.now()}`,
      },
    );

    this.logger.log(
      `Notification job ${job.id} added for tenant ${data.tenantId}`,
    );
    return job;
  }

  // ============ REPORT QUEUE ============

  /**
   * Add report generation job
   * Reports are heavy, so we give them lower priority
   */
  async addReportJob(data: ReportJobData) {
    const queue = this.getQueue(QUEUE_NAMES.REPORT);

    const job = await queue.add(
      'generate-report',
      {
        ...data,
        timestamp: new Date(),
      },
      {
        priority: JOB_PRIORITY.LOW,
        jobId: `${data.tenantId}-report-${Date.now()}`,
        // Reports take longer, so increase timeout
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 30000, // Start with 30 seconds
        },
      },
    );

    this.logger.log(`Report job ${job.id} added for tenant ${data.tenantId}`);
    return job;
  }

  // ============ DATA SYNC QUEUE ============

  /**
   * Add data sync job (high priority for real-time sync)
   */
  async addDataSyncJob(data: DataSyncJobData) {
    const queue = this.getQueue(QUEUE_NAMES.DATA_SYNC);

    const job = await queue.add(
      'sync-data',
      {
        ...data,
        timestamp: new Date(),
      },
      {
        priority: JOB_PRIORITY.HIGH,
        jobId: `${data.tenantId}-sync-${data.entityType}-${data.entityId}`,
      },
    );

    this.logger.log(
      `Data sync job ${job.id} added for tenant ${data.tenantId}`,
    );
    return job;
  }

  // ============ UTILITY METHODS ============

  /**
   * Get job status
   */
  async getJobStatus(queueName: string, jobId: string) {
    const queue = this.getQueue(queueName);
    const job = await queue.getJob(jobId);

    if (!job) {
      return null;
    }

    return {
      id: job.id,
      name: job.name,
      data: job.data,
      progress:
        typeof job.progress === 'function'
          ? await job.progress()
          : job.progress,
      state: await job.getState(),
      attemptsMade: job.attemptsMade,
      failedReason: job.failedReason,
    };
  }

  /**
   * Get queue statistics for monitoring
   */
  async getQueueStats(queueName: string) {
    const queue = this.getQueue(queueName);

    const [waiting, active, completed, failed, delayed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getCompletedCount(),
      queue.getFailedCount(),
      queue.getDelayedCount(),
    ]);

    return {
      queueName,
      waiting,
      active,
      completed,
      failed,
      delayed,
      total: waiting + active + completed + failed + delayed,
    };
  }

  /**
   * Clean old jobs (run this periodically)
   */
  async cleanQueue(queueName: string) {
    const queue = this.getQueue(queueName);

    // Remove completed jobs older than 1 hour
    await queue.clean(3600000, 100, 'completed');

    // Remove failed jobs older than 24 hours
    await queue.clean(86400000, 500, 'failed');

    this.logger.log(`Cleaned queue ${queueName}`);
  }

  /**
   * Pause queue (for maintenance)
   */
  async pauseQueue(queueName: string) {
    const queue = this.getQueue(queueName);
    await queue.pause();
    this.logger.log(`Queue ${queueName} paused`);
  }

  /**
   * Resume queue
   */
  async resumeQueue(queueName: string) {
    const queue = this.getQueue(queueName);
    await queue.resume();
    this.logger.log(`Queue ${queueName} resumed`);
  }

  //
  getAllQueues(): Queue[] {
    return Array.from(this.queues.values());
  }
}
