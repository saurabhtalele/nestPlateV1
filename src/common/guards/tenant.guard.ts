import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Scope,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GloblePrismaService } from 'src/prisma/prisma.service';

@Injectable({ scope: Scope.REQUEST })
export class TenantGuard implements CanActivate {
  constructor(
    private readonly globlePrismaService: GloblePrismaService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const request = context.switchToHttp().getRequest();

      const email = request.user?.email || request.body?.email;
      if (!email) return false;

      const tenantUser = await this.globlePrismaService.user.findFirst({
        where: { email, isActive: true },
        include: {
          Tenant: {
            select: {
              code: true,
            },
          },
        },
      });

      if (!tenantUser || !tenantUser?.Tenant?.code) {
        console.error(`Subscription required to access this resource.${email}`);
        throw new ForbiddenException(
          `You are not authorized to use this ${email}`,
        );
      }

      const databaseUrl = await this.getTenantConfig(tenantUser?.Tenant?.code);
      request.tenant = {
        tenantCode: tenantUser?.Tenant?.code,

        datasourceUrl: databaseUrl?.datasourceUrl,
      };
      return true;
    } catch (error) {
      throw error;
    }
  }

  private async getTenantConfig(tenantCode: string) {
    const url = this.configService.get<string>('DATABASE_URL');
    return {
      datasourceUrl: `${url}?schema=tenant_${tenantCode}`,
    };
  }
}
