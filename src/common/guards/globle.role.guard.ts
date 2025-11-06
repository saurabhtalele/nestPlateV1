import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class GlobleRolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredGlobleRoles = this.reflector.getAllAndOverride<string[]>(
      'globleRoles',
      [context.getHandler(), context.getClass()],
    );

    if (!requiredGlobleRoles || requiredGlobleRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    const userGlobleRoles: string[] = user?.globleRole ?? [];

    return requiredGlobleRoles.some((role) => userGlobleRoles.includes(role));
  }
}
