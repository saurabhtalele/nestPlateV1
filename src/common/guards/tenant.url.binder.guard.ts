import {
  Injectable,
  CanActivate,
  ExecutionContext,
  Scope,
  ForbiddenException,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GloblePrismaService } from 'src/prisma/prisma.service';

@Injectable({ scope: Scope.REQUEST })
export class TenantUrlBindGuard implements CanActivate {
  constructor(
    private readonly configService: ConfigService,
    private readonly globlePrismaService: GloblePrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const tanantId = request?.body?.tenantId;
    if (!tanantId) {
      throw new ForbiddenException(`Please provide tenantId in request`);
    }
    const tenant = await this.globlePrismaService.tenant.findFirst({
      where: {
        id: tanantId,
      },
      select: {
        isMigration: true,
        code: true,
      },
    });

    if (!tenant?.code) {
      throw new HttpException(
        `Please provide tenantId in request`,
        HttpStatus.NOT_FOUND,
      );
    }
    const databaseUrl = await this.getTenantConfig(tenant?.code);

    request.tenant = {
      tenantCode: tenant?.code,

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
