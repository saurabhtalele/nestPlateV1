import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../constants/Role.constants';
import { ROLES_KEY } from '../decorators/role.decorator';
import { GlobleRole } from '../constants/GlobleRole.constants';

@Injectable()
export class GlobleRolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<GlobleRole[]>(
      'globleRoles',
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();

    return requiredRoles.some((globleRole) =>
      user?.globleRole?.includes(globleRole),
    );
  }
}
