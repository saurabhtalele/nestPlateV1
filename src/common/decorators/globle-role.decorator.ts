import { SetMetadata } from '@nestjs/common';

export const GLOBLE_ROLES_KEY = 'globleRoles';
export const GlobleRoles = (...roles: string[]) =>
  SetMetadata('globleRoles', roles);
