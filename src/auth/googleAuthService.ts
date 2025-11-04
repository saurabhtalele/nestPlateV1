// import { Injectable } from '@nestjs/common';
// import { ModuleRef } from '@nestjs/core';
// import { TenantPrismaService } from 'src/prisma/tenant-prisma.service';

// @Injectable()
// export class GoogleAuthService {
//   constructor(private moduleRef: ModuleRef) {}

//   async findOrCreateGoogleUser(profile: any) {
//     // Get the request-scoped instance of TenantPrismaService
//     // Dynamically resolve TenantPrismaService based on tenant-specific datasourceUrl
//     debugger;
//     // const prisma = await this.moduleRef.resolve(TenantPrismaService);

//     // Reconfigure the Prisma instance dynamically (using the datasource URL)
//     const tenantPrismaInstance = await TenantPrismaService.forTenant(
//       'sdcsd',
//       'postgresql://postgassres:naasasrayan@localhost:5432/asasfeasaslpasas',
//     );

//     if (!tenantPrismaInstance) {
//       throw new Error('TenantPrismaService is not available in ModuleRef.');
//     }

//     // // Reconfigure the Prisma instance dynamically
//     // prisma.$disconnect(); // Disconnect any existing connections
//     // await prisma
//     debugger;
//     const ff = await tenantPrismaInstance.sUser.findMany(); // Use Prisma with dynamic tenant
//     console.log('adasjcnjasdncj', ff);
//     debugger;
//     debugger;
//     return;
//   }
// }

////Upeerr  code is imp due to request scope prisam we can add and
import { Injectable } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';

import { GloblePrismaService } from 'src/prisma/prisma.service';

import { UserDetails } from './dto/userdetails.dto';
import { GlobleRole } from 'src/common/constants/GlobleRole.constants';
import { randomDigitGenerator } from 'src/common/helper/randomDigitGenerator';

@Injectable()
export class GoogleAuthService {
  constructor(private globlePrismaService: GloblePrismaService) {}

  async findOrCreateGoogleUser(details: UserDetails) {
    try {
      const userInGlobal = await this.globlePrismaService.user.findFirst({
        where: { email: details.email },
        include: { Tenant: { include: { Subscription: true } } },
      });

      // If user does not exist globally, create new Tenant and Subscription (inactive)
      if (!userInGlobal) {
        const lookup = await this.globlePrismaService.lookup.findFirst({
          where: {
            value: GlobleRole.ClientAdmin,
            LookupType: {
              name: 'GlobleRole',
            },
          },
        });
        const newTenant = await this.globlePrismaService.tenant.create({
          data: {
            code: String(randomDigitGenerator()),
            name: details?.displayName + "'s Company",
            users: {
              create: {
                email: details.email,

                isActive: true,
                firstName: details?.displayName,
                lastName: details?.familyName,
                profilePhotoUrl: details?.photo,
                isSocialLoggedIn: true,
                RoleLookup: {
                  create: {
                    roleLookupId: lookup?.id,
                  },
                },
              },
            },
            Subscription: {
              create: {
                maxUsers: 1,
                startDate: new Date(),
                endDate: new Date(
                  new Date().setMonth(new Date().getMonth() + 1),
                ),
                status: false,
              },
            },
          },
          include: { users: true },
        });

        return newTenant?.users?.[0]; // Return newly created user
      }
      if (
        (userInGlobal?.profilePhotoUrl || '').toLowerCase() !==
          (details?.photo || '').toLowerCase() ||
        userInGlobal?.profilePhotoUrl === null ||
        userInGlobal?.firstName !== details?.displayName ||
        userInGlobal?.lastName !== details?.familyName
      ) {
        await this.globlePrismaService.user.update({
          where: { id: userInGlobal?.id },
          data: {
            profilePhotoUrl: details?.photo,
            firstName: details?.displayName,
            lastName: details?.familyName,
          },
        });
      }

      const user = userInGlobal;

      // If user is inactive, return as is (access denied)
      if (!user.isActive) return user;

      // If user has an active subscription, return user with tenant info
      if (user?.Tenant?.Subscription?.status) {
        return user;
      }

      // throw new ForbiddenException(
      //   'Subscription is inactive. Please contact support.',
      // );
      return user;
    } catch (error) {
      console.error('Validation Error:', error);
      throw error;
    }
  }
}
