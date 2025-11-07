// common/decorators/require-permission.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

export interface PermissionRule {
  resource: string;
  action: string;
  conditions?: Record<string, any>; // For "own records only" etc.
}

/**
 * @RequirePermission decorator
 * Usage: @RequirePermission({ resource: 'user', action: 'create' })
 */
export const RequirePermission = (...permissions: PermissionRule[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
