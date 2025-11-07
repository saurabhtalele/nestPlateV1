import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { QueueService } from './queue.service';
import { QUEUE_NAMES } from './config/queue.config';

/**
 * Queue Health Monitor
 * Automatically checks queue health and cleans old jobs
 */
@Injectable()
export class QueueHealthService {
  private readonly logger = new Logger(QueueHealthService.name);

  constructor(private readonly queueService: QueueService) {}

  /**
   * Check all queues every 5 minutes
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async monitorQueues() {
    this.logger.log('Running queue health check...');

    for (const queueName of Object.values(QUEUE_NAMES)) {
      try {
        const stats = await this.queueService.getQueueStats(queueName);

        // Alert if too many failed jobs
        if (stats.failed > 100) {
          this.logger.warn(
            `Queue ${queueName} has ${stats.failed} failed jobs!`,
          );
          // TODO: Send alert to monitoring service
        }

        // Alert if too many waiting jobs (possible bottleneck)
        if (stats.waiting > 1000) {
          this.logger.warn(
            `Queue ${queueName} has ${stats.waiting} waiting jobs!`,
          );
          // TODO: Consider scaling workers
        }

        this.logger.log(`${queueName}: ${JSON.stringify(stats)}`);
      } catch (error) {
        this.logger.error(`Health check failed for ${queueName}:`, error);
      }
    }
  }

  /**
   * Clean old jobs every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async cleanOldJobs() {
    this.logger.log('Cleaning old jobs...');

    for (const queueName of Object.values(QUEUE_NAMES)) {
      try {
        await this.queueService.cleanQueue(queueName);
      } catch (error) {
        this.logger.error(`Failed to clean ${queueName}:`, error);
      }
    }

    this.logger.log('Job cleanup completed');
  }

  /**
   * Get overall system health
   */
  async getSystemHealth() {
    const results = await Promise.all(
      Object.values(QUEUE_NAMES).map(async (queueName) => {
        try {
          const stats = await this.queueService.getQueueStats(queueName);

          // Determine health status
          let health: 'healthy' | 'warning' | 'critical' = 'healthy';

          if (stats.failed > 100 || stats.waiting > 1000) {
            health = 'warning';
          }

          if (stats.failed > 500 || stats.waiting > 5000) {
            health = 'critical';
          }

          return {
            queue: queueName,
            health,
            stats,
          };
        } catch (error) {
          return {
            queue: queueName,
            health: 'critical',
            error: error.message,
          };
        }
      }),
    );

    const overallHealth = results.every((r) => r.health === 'healthy')
      ? 'healthy'
      : results.some((r) => r.health === 'critical')
        ? 'critical'
        : 'warning';

    return {
      overallHealth,
      queues: results,
      timestamp: new Date(),
    };
  }
}
