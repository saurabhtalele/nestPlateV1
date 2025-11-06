import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Scope,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GlobleRole } from '../constants/GlobleRole.constants';

@Injectable({ scope: Scope.REQUEST })
export class DatabaseBinderGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    ///In user/me is actually has subscription he had code but dburl and the url is partially public

    const email = request.user?.email || request.body?.email;
    const tanantCode = request?.user?.tanantInfo?.tanantCode;

    //Globle dont have code now
    if (request.user?.globleRole === GlobleRole.GlobleAdmin) {
      return true;
    }
    if (!email || !tanantCode) return false;

    const databaseUrl = await this.getTenantConfig(tanantCode);
    request.tenant = {
      tenantCode: tanantCode,

      datasourceUrl: databaseUrl?.datasourceUrl,
    };

    return true;
  }
  private async getTenantConfig(tenantCode: string) {
    const url = this.configService.get<string>('DATABASE_URL');
    return {
      datasourceUrl: `${url}?schema=tenant_${tenantCode}`,
    };
  }
}
