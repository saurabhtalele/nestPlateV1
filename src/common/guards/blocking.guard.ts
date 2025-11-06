import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';

@Injectable()
export class BlockAccessGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return false; // Always deny access
  }
}
