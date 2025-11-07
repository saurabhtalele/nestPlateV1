// import { Injectable, Scope } from '@nestjs/common';
// import { ModuleRef, ContextIdFactory } from '@nestjs/core';
// import { PrismaClient } from '@prisma/client';
// import {
//   TENANT_PRISMA_SERVICE,
//   TenantPrismaService,
// } from './tenant-prisma.service';
// import { TenantContextService } from './tenant-context.service';

// @Injectable()
// export class PrismaBaseService extends PrismaClient {
//   constructor(
//     private moduleRef: ModuleRef,
//     private tenantStore: TenantContextService,
//   ) {
//     super();

//     return new Proxy(this, {
//       get: (target, prop) => {
//         if (prop in target && typeof target[prop] === 'function') {
//           return target[prop].bind(target);
//         }

//         return new Proxy(
//           {},
//           {
//             get: (_, methodProp) => {
//               return async (...args: any[]) => {
//                 const tenant = this.tenantStore.getTenant();

//                 if (!tenant) {
//                   throw new Error('Tenant information not found');
//                 }

//                 const contextId = ContextIdFactory.create(); // Create a context ID for request scope

//                 // Pass tenant details as a provider value for the request scope
//                 this.moduleRef.registerRequestByContextId(
//                   { tenant }, // This makes `tenant` available in `REQUEST`
//                   contextId,
//                 );

//                 // Resolve the request-scoped service with the correct context ID
//                 const prismaService = await this.moduleRef.resolve(
//                   TENANT_PRISMA_SERVICE,
//                   contextId,
//                 );

//                 return prismaService[prop][methodProp](...args);
//               };
//             },
//           },
//         );
//       },
//     });
//   }
// }

/////////2.1 // /////////////////////////////Better is below upper get clot when murimle requestcomes multitanant based thing
// import { Inject, Injectable, Scope } from '@nestjs/common';
// import { ModuleRef, ContextIdFactory, REQUEST } from '@nestjs/core';
// import { PrismaClient } from '@prisma/client';
// import { TENANT_PRISMA_SERVICE } from './tenant-prisma.service';

// @Injectable()
// export class PrismaBaseService extends PrismaClient {
//   constructor(
//     private moduleRef: ModuleRef,
//     @Inject(REQUEST) private readonly request: any,
//   ) {
//     super();

//     // Store the original request context ID when the service is created
//     const originalContextId = ContextIdFactory.getByRequest(request);

//     return new Proxy(this, {
//       get: (target, prop) => {
//         // Return class methods as-is
//         if (prop === '$transaction') {
//           return async (fn: any) => {
//             const prismaService = await this.moduleRef.resolve(
//               TENANT_PRISMA_SERVICE,
//               ContextIdFactory.getByRequest(this.request),
//             );
//             return prismaService.$transaction(fn);
//           };
//         }

//         if (prop in target && typeof target[prop] === 'function') {
//           return target[prop].bind(target);
//         }

//         return new Proxy(
//           {},
//           {
//             get: (_, methodProp) => {
//               return async (...args: any[]) => {
//                 // Use the original request's context ID
//                 const prismaService = await this.moduleRef.resolve(
//                   TENANT_PRISMA_SERVICE,
//                   originalContextId, // Use the stored context ID
//                 );

//                 return prismaService[prop][methodProp](...args);
//               };
//             },
//           },
//         );
//       },
//     });
//   }
// }

////////////////////////////////////////////////////  2.1Better than above

import { Inject, Injectable } from '@nestjs/common';
import { ModuleRef, ContextIdFactory, REQUEST } from '@nestjs/core';
import { PrismaClient } from '@prisma/client';
import { TENANT_PRISMA_SERVICE } from './tenant-prisma.service';

@Injectable()
export class PrismaBaseService extends PrismaClient {
  constructor(
    private moduleRef: ModuleRef,
    @Inject(REQUEST) private readonly request: any,
  ) {
    super();

    const originalContextId = ContextIdFactory.getByRequest(request);

    return new Proxy(this, {
      get: (target, prop) => {
        // Enhanced transaction handling
        if (prop === '$transaction') {
          return async (fn: any | any[]) => {
            const prismaService = await this.moduleRef.resolve(
              TENANT_PRISMA_SERVICE,
              originalContextId,
            );

            // Support both single and multiple transaction functions
            if (Array.isArray(fn)) {
              return prismaService.$transaction(fn);
            }

            return prismaService.$transaction(async (tx) => {
              // Wrap the transaction function to provide tenant-specific transaction context
              return fn(tx);
            });
          };
        }

        // Original method handling
        if (prop in target && typeof target[prop] === 'function') {
          return target[prop].bind(target);
        }

        return new Proxy(
          {},
          {
            get: (_, methodProp) => {
              return async (...args: any[]) => {
                const prismaService = await this.moduleRef.resolve(
                  TENANT_PRISMA_SERVICE,
                  originalContextId,
                );

                return prismaService[prop][methodProp](...args);
              };
            },
          },
        );
      },
    });
  }

  // Optional: Add utility method for complex transactions
  async runInTransaction<T>(fn: (tx: any) => Promise<T>): Promise<T> {
    const prismaService = await this.moduleRef.resolve(
      TENANT_PRISMA_SERVICE,
      ContextIdFactory.getByRequest(this.request),
    );

    return prismaService.$transaction(fn);
  }
}
