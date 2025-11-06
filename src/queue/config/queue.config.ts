// // src/queue/config/queue.config.ts

// import { QueueOptions } from 'bullmq';
// import { RedisOptions } from 'ioredis';

// const isRedisCloud =
//   process.env.REDIS_TLS === 'true' || !!process.env.REDIS_CLOUD;

// export const redisConnection: RedisOptions = {
//   host: process.env.REDIS_HOST || 'localhost',
//   port: parseInt(process.env.REDIS_PORT || '6379', 10),
//   password: process.env.REDIS_PASSWORD,
//   maxRetriesPerRequest: null,
//   retryStrategy: (times) => Math.min(times * 1000, 30000),
//   enableReadyCheck: true,
//   enableOfflineQueue: true,

//   // ✅ Enable TLS automatically for Redis Cloud
//   ...(isRedisCloud ? { tls: {} } : {}),
// };

// export const defaultQueueOptions: QueueOptions = {
//   connection: redisConnection,
//   defaultJobOptions: {
//     attempts: 3,
//     backoff: { type: 'exponential', delay: 10000 },
//     removeOnComplete: { age: 3600, count: 100 },
//     removeOnFail: { age: 86400, count: 500 },
//   },
// };

// export const QUEUE_NAMES = {
//   EMAIL: 'email-queue',
//   TENANT_MIGRATION_QUEUE: 'tenant-migration-queue',
//   NOTIFICATION: 'notification-queue',
//   REPORT: 'report-queue',
//   DATA_SYNC: 'data-sync-queue',
// } as const;

// // Optional: Keep only if you use it when adding jobs
// export const JOB_PRIORITY = {
//   CRITICAL: 1,
//   HIGH: 2,
//   NORMAL: 3,
//   LOW: 4,
// } as const;

// src/queue/config/queue.config.ts

import { QueueOptions } from 'bullmq';
import { RedisOptions } from 'ioredis';
import { ConfigService } from '@nestjs/config';

export function getRedisConnection(configService: ConfigService): RedisOptions {
  const isRedisCloud =
    configService.get<string>('REDIS_TLS') === 'true' ||
    !!configService.get('REDIS_CLOUD');

  return {
    host: configService.get<string>('REDIS_HOST') || 'localhost',
    port: parseInt(configService.get<string>('REDIS_PORT') || '6379', 10),
    password: configService.get<string>('REDIS_PASSWORD'),
    maxRetriesPerRequest: null,
    retryStrategy: (times) => Math.min(times * 1000, 30000),
    enableReadyCheck: true,
    enableOfflineQueue: true,
    ...(isRedisCloud ? { tls: {} } : {}),
  };
}

export function getDefaultQueueOptions(
  configService: ConfigService,
): QueueOptions {
  return {
    connection: getRedisConnection(configService),
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 10000 },
      removeOnComplete: { age: 3600, count: 100 },
      removeOnFail: { age: 86400, count: 500 },
    },
  };
}

export const QUEUE_NAMES = {
  EMAIL: 'email-queue',
  TENANT_MIGRATION_QUEUE: 'tenant-migration-queue',
  NOTIFICATION: 'notification-queue',
  REPORT: 'report-queue',
  DATA_SYNC: 'data-sync-queue',
} as const;

export const JOB_PRIORITY = {
  CRITICAL: 1,
  HIGH: 2,
  NORMAL: 3,
  LOW: 4,
} as const;
