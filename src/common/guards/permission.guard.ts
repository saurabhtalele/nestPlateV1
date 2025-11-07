// common/guards/permission.guard.ts
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { PermissionService } from '../services/permission.service';
import {
  PermissionRule,
  PERMISSIONS_KEY,
} from '../decorators/require-permission.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionService: PermissionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<
      PermissionRule[]
    >(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);
    debugger;
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Check if user has required permissions
    const hasPermission = await this.permissionService.userHasPermissions(
      user.id,
      requiredPermissions,
      request,
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        `Insufficient permissions. Required: ${requiredPermissions
          .map((p) => `${p.resource}:${p.action}`)
          .join(', ')}`,
      );
    }

    return true;
  }
}
