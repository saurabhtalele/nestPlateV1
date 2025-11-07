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
import {
  PermissionActions,
  PermissionResource,
} from 'src/common/constants/Permissions.constants';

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
        const userGloble = await this.globlePrismaService.$transaction(
          async (tx) => {
            const lookup = await tx.lookup.findFirst({
              where: {
                value: GlobleRole.ClientAdmin,
                LookupType: {
                  name: 'GlobleRole',
                },
              },
            });

            if (!lookup) {
              throw new Error('ClientAdmin role lookup not found');
            }

            const newTenant = await tx.tenant.create({
              data: {
                code: String(randomDigitGenerator()),
                name: `${details?.displayName}'s Company`,
                users: {
                  create: {
                    email: details.email,
                    isActive: true,
                    firstName: details?.displayName ?? '',
                    lastName: details?.familyName ?? '',
                    profilePhotoUrl: details?.photo,
                    isSocialLoggedIn: true,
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

            const newUser = newTenant?.users?.[0];
            if (!newUser) {
              throw new Error('Failed to create user');
            }

            // 3. Create roleLookup entry linking user to role
            const newRoleLookup = await tx.roleLookup.create({
              data: {
                userId: newUser?.id,
                roleLookupId: lookup?.id,
              },
            });

            const permissionUpserts = PermissionResource?.flatMap((resource) =>
              PermissionActions?.map((action) =>
                tx.permission.upsert({
                  where: { resource_action: { resource, action } },
                  create: {
                    resource,
                    action,
                    description: `${resource}:${action}`,
                  },
                  update: {},
                }),
              ),
            );

            const permissions = await Promise.all(permissionUpserts);
            const permissionIds = permissions.map((p) => p.id);

            await tx.rolePermission.createMany({
              data: permissionIds.map((permissionId) => ({
                roleId: newRoleLookup?.id,
                permissionId,
              })),
              skipDuplicates: true,
            });

            return newUser;
          },
        );

        return userGloble;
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
