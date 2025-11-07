import { Global, Module, Scope } from '@nestjs/common';
import { GloblePrismaService } from './prisma.service';

import { REQUEST } from '@nestjs/core';
// import {

import { PrismaBaseService } from './PrismaBaseService';

import {
  TENANT_PRISMA_SERVICE,
  TenantPrismaService,
} from './tenant-prisma.service';
import { MigrationRunnerService } from './migration-runner.service';

@Global()
@Module({
  imports: [],
  providers: [
    GloblePrismaService,
    PrismaBaseService,
    {
      provide: TENANT_PRISMA_SERVICE,
      scope: Scope.REQUEST,
      inject: [REQUEST],
      durable: true,
      useFactory: async (request: any) => {
        const { tenant } = request;

        if (!tenant?.tenantCode || !tenant?.datasourceUrl) {
          throw new Error('Invalid tenant configuration');
        }

        return TenantPrismaService.forTenant(
          tenant?.tenantCode,
          tenant?.datasourceUrl,
        );
      },
    },
    MigrationRunnerService,
  ],
  exports: [
    GloblePrismaService,
    PrismaBaseService,
    TENANT_PRISMA_SERVICE,
    MigrationRunnerService,
  ],
})
export class PrismaModule {}

// export class PrismaModule implements OnModuleDestroy {
//   async onModuleDestroy() {
//     // Clean up all connections when the application shuts down
//     await TenantPrismaService.cleanupConnections();
//   }
// }

// // Optional: Connection cleanup service
// @Injectable()
// export class ConnectionCleanupService {
//   constructor() {
//     // Clean up idle connections periodically
//     setInterval(async () => {
//       await TenantPrismaService.cleanupConnections();
//     }, 1000 * 60 * 30); // Every 30 minutes
//   }
// }
