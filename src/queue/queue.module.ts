import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { QueueService } from './queue.service';
import { QueueHealthService } from './queue-health.service';
import { MigrationProcessor } from './processors/migration.processor';
import { ConfigService } from '@nestjs/config';
import { getDefaultQueueOptions, QUEUE_NAMES } from './config/queue.config';

import { BullBoardModule } from '@bull-board/nestjs';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        getDefaultQueueOptions(configService),
    }),

    BullModule.registerQueueAsync({
      name: QUEUE_NAMES.TENANT_MIGRATION_QUEUE,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const globalQueueOptions = getDefaultQueueOptions(configService);
        return {
          ...globalQueueOptions,
          defaultJobOptions: {
            ...globalQueueOptions.defaultJobOptions,
            attempts: 5,
          },
        };
      },
    }),

    BullBoardModule.forFeature({
      name: QUEUE_NAMES.TENANT_MIGRATION_QUEUE,
      adapter: BullMQAdapter,
    }),
  ],
  controllers: [],
  providers: [QueueService, QueueHealthService, MigrationProcessor],
  exports: [QueueService, BullModule],
})
export class QueueModule {}
