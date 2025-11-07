import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { GloblePrismaService } from './prisma.service';
import { QUEUE_NAMES } from 'src/queue/config/queue.config';
import { MigrationStatus } from 'src/common/constants/MIgration.status.constats';

@Injectable()
export class MigrationRunnerService {
  private readonly logger = new Logger(MigrationRunnerService.name);

  constructor(
    private readonly publicDb: GloblePrismaService,
    @InjectQueue(QUEUE_NAMES.TENANT_MIGRATION_QUEUE)
    private migrationQueue: Queue,
  ) {}

  async queueTenantMigration(tenantCode: string): Promise<{ jobId: string }> {
    const tenant = await this.publicDb.tenant.findFirst({
      where: { code: tenantCode },
    });
    if (!tenant) throw new Error(`Tenant ${tenantCode} not found`);

    const job = await this.migrationQueue.add(
      'migrate',
      { tenantCode, tenantId: tenant.id },
      {
        jobId: `migrate-${tenant.id}`,
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        delay: 1000,
      },
    );

    // job.id is guaranteed to exist here
    const jobId = job.id!;

    await this.publicDb.tenantMigrationHistory.create({
      data: {
        tenantId: tenant.id,
        queueId: jobId,
        status: MigrationStatus?.Started,
        message: `Migration_${MigrationStatus?.Started}`,
      },
    });

    this.logger.log(
      `Queued migration for tenant ${tenantCode} → Job ID: ${jobId}`,
    );
    return { jobId };
  }

  async getJobStatus(jobId: string) {
    const job = await this.migrationQueue.getJob(jobId);
    if (!job) return null;

    const state = await job.getState();
    const progress = await job.progress; // ← NO () — it's a property!

    return {
      state,
      failedReason: job.failedReason,
      progress, // number or object
    };
  }
}
