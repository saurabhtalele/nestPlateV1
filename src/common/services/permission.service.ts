import { Injectable, Logger } from '@nestjs/common';
import { PrismaBaseService } from 'src/prisma/PrismaBaseService';
import { PermissionRule } from '../decorators/require-permission.decorator';
import {
  PermissionActions,
  PermissionResource,
} from '../constants/Permissions.constants';
import { GloblePrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class PermissionService {
  private readonly logger = new Logger(PermissionService.name);

  constructor(private readonly globlePrisma: GloblePrismaService) {}

  async userHasPermissions(
    userId: number,
    requiredPermissions: PermissionRule[],
    context?: any,
  ): Promise<boolean> {
    const userPermissions = await this.getUserPermissions(userId);

    for (const required of requiredPermissions) {
      const hasPermission = userPermissions.some(
        (perm) =>
          perm.resource === required.resource &&
          perm.action === required.action &&
          this.checkConditions(perm?.conditions, required?.conditions, context),
      );

      if (!hasPermission) {
        this.logger.warn(
          `User ${userId} missing permission: ${required.resource}:${required.action}`,
          { userPermissions, required },
        );

        return false;
      }
    }

    return true;
  }

  async getUserPermissions(userId: number) {
    const permissionsOfTenant = await this.globlePrisma.permission.count();
    if (permissionsOfTenant === 0) {
      await this.seedPermissions();
    }
    const userRoleLookups = await this.globlePrisma.roleLookup.findMany({
      where: { userId },
      include: {
        RolePermission: {
          include: {
            permission: true,
          },
        },
      },
    });

    const permissions = userRoleLookups.flatMap((rl) =>
      rl.RolePermission.map((rp) => ({
        resource: rp?.permission?.resource,
        action: rp?.permission?.action,

        conditions: rp?.conditions || rp?.permission?.conditions || null,
      })),
    );

    return permissions;
  }

  /**
   * Check dynamic permission conditions (e.g., "own records only")
   * @param effectiveConditions - Merged conditions from permission assignment
   * @param requiredConditions - Conditions from @RequirePermission (rarely used)
   * @param context - HTTP request context (params, body, user, etc.)
   */
  private checkConditions(
    effectiveConditions: any,
    requiredConditions: any,
    context: any,
  ): boolean {
    if (!effectiveConditions && !requiredConditions) {
      return true;
    }

    //  ownOnly: restrict to resources owned by the user
    if (effectiveConditions?.ownOnly) {
      const requestingUserId = context?.user?.id;
      if (!requestingUserId) return false;

      const resourceOwnerId =
        context?.params?.userId ||
        context?.params?.id ||
        context?.body?.userId ||
        context?.body?.createdBy ||
        context?.query?.userId;

      if (resourceOwnerId == null) {
        this.logger.warn(
          'ownOnly condition used but no owner ID found in context',
          { context },
        );
        return false;
      }

      return Number(resourceOwnerId) === Number(requestingUserId);
    }

    // 🏢 tenantId: restrict to user's tenant
    if (effectiveConditions?.tenantId) {
      const userTenantId = context?.user?.tenantId;
      const resourceTenantId =
        context?.body?.tenantId ||
        context?.params?.tenantId ||
        context?.query?.tenantId;

      return Number(userTenantId) === Number(resourceTenantId);
    }

    return true;
  }

  /////SEED
  async seedPermissions() {
    const resources = PermissionResource;
    const actions = PermissionActions;

    for (const resource of resources) {
      for (const action of actions) {
        await this.globlePrisma.permission.upsert({
          where: { resource_action: { resource, action } },
          update: {},
          create: {
            resource,
            action,
            description: `${action} ${resource}`,
          },
        });
      }
    }
    this.logger.log(`Seeded ${resources.length * actions.length} permissions`);
  }
}
