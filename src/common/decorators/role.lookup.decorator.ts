import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const RolesLookup = (...roles: number[]) => SetMetadata('roles', roles);
