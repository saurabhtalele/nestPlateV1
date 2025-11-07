import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { promisify } from 'util';
import { exec } from 'child_process';
import { ConfigService } from '@nestjs/config';
import { GloblePrismaService } from 'src/prisma/prisma.service';
import { QUEUE_NAMES } from '../config/queue.config';
import { MigrationStatus } from 'src/common/constants/MIgration.status.constats';

const execAsync = promisify(exec);

export interface MigrationJobData {
  tenantCode: string;
  tenantId: number;
}

@Processor(QUEUE_NAMES.TENANT_MIGRATION_QUEUE, {
  concurrency: 1,
  lockDuration: 60_000,
  stalledInterval: 30_000,
})
@Injectable()
export class MigrationProcessor extends WorkerHost {
  private readonly logger = new Logger(MigrationProcessor.name);

  constructor(
    private readonly globlePrismaService: GloblePrismaService, // Fixed typo
    private readonly configService: ConfigService,
  ) {
    super();
  }

  async process(job: Job<MigrationJobData>): Promise<void> {
    const { tenantCode, tenantId } = job.data;
    const jobId = job.id!;

    this.logger.log(`Starting migration for ${tenantCode} (Job ID: ${jobId})`);

    // Step 1: Create "InProgress" entry
    await this.createHistory(
      tenantId,
      jobId,
      MigrationStatus.InProgress,
      `Migration${MigrationStatus.InProgress}`,
    );

    try {
      const baseDbUrl = this.configService.get<string>('DIRECT_URL_Schema');
      if (!baseDbUrl) {
        throw new Error('DIRECT_URL_Schema not configured');
      }

      const url = new URL(baseDbUrl);
      url.searchParams.set('schema', `tenant_${tenantCode}`);
      const dbUrl = url.toString();

      const cmd = 'npx prisma migrate deploy --schema=./prisma/schema.prisma';
      const env = { ...process.env, DATABASE_URL: dbUrl };

      const { stdout, stderr } = await execAsync(cmd, {
        env,
        timeout: 300_000,
      });

      if (stderr) this.logger.warn(`Migration stderr: ${stderr}`);
      if (stdout) this.logger.log(`Migration stdout: ${stdout}`);

      // Step 2: Transaction — Mark tenant + create "Done" entry
      await this.globlePrismaService.$transaction(async (tx) => {
        await Promise.all([
          tx.tenant.update({
            where: { id: tenantId },
            data: { isMigration: true },
          }),
          tx.tenantMigrationHistory.create({
            data: {
              tenantId,
              message: `Migration_${MigrationStatus.Done}`,

              status: MigrationStatus.Done,
              queueId: jobId,
            },
          }),
        ]);
      });

      this.logger.log(`Migration completed for ${tenantCode}`);
    } catch (error: any) {
      const msg = (error?.message ?? 'Unknown error').slice(0, 500);

      await this.createHistory(
        tenantId,
        jobId,
        MigrationStatus.Failed,
        `Migration_${MigrationStatus.Done}_${msg}`,
      );

      this.logger.error(`Migration failed for ${tenantCode}`, error.stack);
      // Let BullMQ retry
      throw error;
    }
  }

  private async createHistory(
    tenantId: number,
    queueId: string,
    status: string,
    message: string,
  ) {
    await this.globlePrismaService.tenantMigrationHistory.create({
      data: {
        tenantId,
        queueId,
        status,
        message,
      },
    });
  }

  // Optional: Lifecycle hooks
  async onCompleted(job: Job<MigrationJobData>) {
    this.logger.log(`Migration job ${job.id} COMPLETED`);
  }

  async onFailed(job: Job<MigrationJobData>, error: Error) {
    this.logger.error(
      `Migration job ${job.id} FAILED permanently`,
      error.stack,
    );
  }
}
