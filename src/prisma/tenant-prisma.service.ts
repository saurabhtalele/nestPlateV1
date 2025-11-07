// tenant-prisma.service.ts
import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';

@Injectable()
export class TenantPrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(TenantPrismaService.name);
  private static instances: Map<string, TenantPrismaService> = new Map();

  constructor(private readonly databaseUrl: string) {
    super({
      datasources: {
        db: { url: databaseUrl },
      },
      log: [
        // { emit: 'event', level: 'query' },
        { emit: 'event', level: 'error' },
        { emit: 'event', level: 'info' },
        { emit: 'event', level: 'warn' },
      ],
    });
  }

  async onModuleInit() {
    await this.$connect();

    this.$on('query' as never, (e: Prisma.QueryEvent) => {
      this.logger.debug(`Query: ${e.query}`);
      this.logger.debug(`Duration: ${e.duration}ms`);
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  /**
   * Get or create a Prisma instance for the given tenant
   */
  static async forTenant(
    tenantCode: string,
    databaseUrl: string,
  ): Promise<TenantPrismaService> {
    const cacheKey = `${tenantCode}:${databaseUrl}`;

    if (this.instances.has(cacheKey)) {
      return this.instances.get(cacheKey)!;
    }

    const tenantDbUrl = new URL(databaseUrl);
    tenantDbUrl.searchParams.set('schema', `tenant_${tenantCode}`);

    // Optimize connection pool settings
    tenantDbUrl.searchParams.set('connection_limit', '5'); // Limit max connections per tenant
    tenantDbUrl.searchParams.set('pool_timeout', '10'); // Timeout for unused connections (seconds)
    tenantDbUrl.searchParams.set('idle_timeout', '30'); // Auto-close idle connections (seconds)
    tenantDbUrl.searchParams.set('pgbouncer', 'true');
    const instance = new TenantPrismaService(tenantDbUrl.toString());
    await instance.onModuleInit();

    this.instances.set(cacheKey, instance);
    return instance;
  }

  /**
   * Clean up idle connections
   */
  static async cleanupConnections(): Promise<void> {
    for (const [key, instance] of this.instances.entries()) {
      try {
        await instance.onModuleDestroy();
        this.instances.delete(key);
      } catch (error) {
        console.error(`Error cleaning up connection for ${key}:`, error);
      }
    }
  }
}

export const TENANT_PRISMA_SERVICE = TenantPrismaService.name;

///
