import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/role.decorator';
import { GLOBLE_ROLES_KEY } from '../decorators/globle-role.decorator';

@Injectable()
export class EitherRolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles =
      this.reflector.get<string[]>(ROLES_KEY, context.getHandler()) ?? [];

    const requiredGlobleRoles =
      this.reflector.get<string[]>(GLOBLE_ROLES_KEY, context.getHandler()) ??
      [];

    if (requiredRoles.length === 0 && requiredGlobleRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as { role?: string[]; globleRole?: string[] };

    const hasNormalRole =
      requiredRoles.length > 0 &&
      requiredRoles.some((r) => user.role?.includes(r));

    const hasGlobleRole =
      requiredGlobleRoles.length > 0 &&
      requiredGlobleRoles.some((r) => user.globleRole?.includes(r));

    return hasNormalRole || hasGlobleRole;
  }
}
