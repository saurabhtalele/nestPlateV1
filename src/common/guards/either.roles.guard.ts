import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators';
import { Role } from '../constants/Role.constants';
import { GlobleRole } from '../constants/GlobleRole.constants';
import { GLOBLE_ROLES_KEY } from '../decorators/globle-role.decorator copy';

@Injectable()
export class EitherRolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles =
      this.reflector.get<Role[]>(ROLES_KEY, context.getHandler()) || [];
    const globleRoles =
      this.reflector.get<GlobleRole[]>(
        GLOBLE_ROLES_KEY,
        context.getHandler(),
      ) || [];

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Check if user has either Role.SuperAdmin OR GlobleRole.SuperAdmin
    const hasRole = roles.includes(user.role);
    const hasGlobleRole = globleRoles.includes(user.globleRole);

    return hasRole || hasGlobleRole;
  }
}
