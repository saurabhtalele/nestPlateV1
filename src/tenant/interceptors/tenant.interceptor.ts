import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ForbiddenException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { GloblePrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  constructor(
    private readonly configService: ConfigService,
    private readonly globalPrismaService: GloblePrismaService,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();

    const tenantCode = request?.body?.tenantCode;
    if (!tenantCode) {
      throw new ForbiddenException('Please provide tenantCode in request');
    }

    const tenant = await this.globalPrismaService.tenant.findFirst({
      where: { code: tenantCode },
      select: { code: true },
    });

    if (!tenant || !tenant?.code) {
      throw new ForbiddenException('Invalid tenant');
    }

    request.tenant = {
      tenantCode: tenant?.code,
      datasourceUrl: this.getTenantDatabaseUrl(tenant?.code),
    };

    return next.handle(); // Continue to the controller
  }

  private getTenantDatabaseUrl(tenantCode: string): string {
    const baseUrl = this.configService.get<string>('DATABASE_URL');
    if (!baseUrl) {
      throw new Error('DATABASE_URL is not configured');
    }
    return `${baseUrl}?schema=tenant_${tenantCode}`;
  }
}
