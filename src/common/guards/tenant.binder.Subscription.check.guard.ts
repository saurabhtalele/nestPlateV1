import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Scope,
  UnauthorizedException,
  Next,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GlobleRole } from '../constants/GlobleRole.constants';
import { GloblePrismaService } from 'src/prisma/prisma.service';

@Injectable({ scope: Scope.REQUEST })
export class TenantBinderSubscriptionCheckGuard implements CanActivate {
  constructor(
    private readonly configService: ConfigService,
    private globlePrisama: GloblePrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    let request = context.switchToHttp().getRequest();
    ///In user/me is actually has subscription he had code but dburl and the url is partially public
    debugger;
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

    /////////////

    const tenantInfo = await this.globlePrisama.tenant.findFirst({
      where: {
        code: tanantCode,
      },
      include: { Subscription: true },
    });

    const subscription = tenantInfo?.Subscription;

    if (!subscription || !subscription?.status) {
      if (!subscription?.status && !tenantInfo?.isMigration) {
        throw new UnauthorizedException(
          'We are setting-up your account please wait!',
        );
      }
      throw new UnauthorizedException('Subscription ended');
    }

    const currentDate = new Date();
    const startDate = subscription?.startDate
      ? new Date(subscription?.startDate)
      : null;
    const endDate = subscription?.endDate
      ? new Date(subscription?.endDate)
      : null;

    if (
      (startDate && currentDate < startDate) ||
      (endDate && currentDate > endDate)
    ) {
      await this.globlePrisama.subscription.update({
        where: { id: subscription?.id },
        data: { status: false },
      });
      throw new UnauthorizedException('Subscription ended');
    }

    // Attach tenant info to request
    request.tenant = {
      tenantCode: tanantCode,
      datasourceUrl: databaseUrl?.datasourceUrl,
    };

    //console.log('tanant in middleware', req.tenant);
    return true;
  }
  private async getTenantConfig(tenantCode: string) {
    const url = this.configService.get<string>('DATABASE_URL');
    return {
      datasourceUrl: `${url}?schema=tenant_${tenantCode}`,
    };
  }
}
