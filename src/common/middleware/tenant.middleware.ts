import {
  HttpException,
  HttpStatus,
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../auth';
import { IRequestWithProps } from '../types/IRequestWithProps';
import { GloblePrismaService } from 'src/prisma/prisma.service';
import { GlobleRole } from '../constants/GlobleRole.constants';
import { PublicPaths } from '../constants/PublicRoutes.constants';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly publicPaths = PublicPaths;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private globlePrisama: GloblePrismaService,
  ) {}

  async use(
    req: IRequestWithProps & { tenant?: any },
    res: Response,
    next: NextFunction,
  ) {
    const path = req?.baseUrl.toLowerCase();
    debugger;
    // Allow public paths without tenant verification
    if (await this.isPublicPath(path)) {
      return next();
    }

    try {
      const tenant = await this.extractTenantFromToken(req);

      const tenantInfo = await this.globlePrisama.tenant.findFirst({
        where: {
          code: tenant?.tenantCode,
        },
        include: { Subscription: true },
      });

      if (!tenant || !tenantInfo) {
        throw new UnauthorizedException('Invalid tenant information');
      }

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
      req.tenant = tenant;

      //console.log('tanant in middleware', req.tenant);
      return next();
    } catch (error) {
      // throw new UnauthorizedException(
      //   'Subscription ended Invalid or expired token',
      // );
      throw error;
    }
  }

  private async isPublicPath(requestPath: string): Promise<boolean> {
    if (requestPath?.toLowerCase()?.startsWith('/api/lookuptype/globle/')) {
      if (requestPath.startsWith('/api/lookuptype/globle/')) {
        const searchStrings = requestPath?.replace(
          '/api/lookuptype/globle/',
          '',
        );

        // ✅ Decode and parse the URL-encoded array string
        try {
          const decodedSearchStrings = decodeURIComponent(searchStrings); // Decode URL-encoded string
          const parsedArray = JSON.parse(decodedSearchStrings); // Parse it into an actual array

          // ✅ Check if the parsed value is an array
          if (Array.isArray(parsedArray)) {
            console.log('Decoded Array:', parsedArray);
            return true; // This path is valid and contains the decoded array
          }
        } catch (e) {
          console.log('Error parsing search strings:', e);
        }
      }
      return false; // Invalid path
    } else {
      return this.publicPaths.some((publicPath) => {
        if (
          publicPath?.toLowerCase() ===
          '/api/payments/status/:paymentIntentId'?.toLowerCase()
        ) {
          const regex = /^\/api\/payments\/status\/[^/]+$/;
          return regex.test(requestPath);
        }

        if (
          publicPath?.toLowerCase() ===
          '/api/payments/status/session/:paymentIntentId'?.toLowerCase()
        ) {
          const regex = /^\/api\/payments\/status\/session\/[^/]+$/;
          return regex.test(requestPath);
        }

        // if (
        //   publicPath?.toLowerCase() === '/api/tenant/:id/Activate'.toLowerCase()
        // ) {
        //   const regex = /^\/api\/tenant\/[^/]+\/activate$/;
        //   return regex.test(requestPath);
        // }

        // Match static paths directly
        return publicPath?.toLowerCase() === requestPath?.toLowerCase();
      });
    }
  }

  private async extractTenantFromToken(
    req: Request,
  ): Promise<{ tenantCode: string; datasourceUrl: string; email: string }> {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Missing or invalid authorization header',
      );
    }

    const token = authHeader.split(' ')[1];
    try {
      const decoded = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.get<string>('AT_SECRET'),
      });

      // Get tenant configuration based on tenantCode
      // This could be from database, cache, or configuration
      if (!decoded?.tanantInfo?.tanantCode) {
        throw new HttpException('tenant code not found', HttpStatus.NOT_FOUND);
      }
      const tenantConfig = await this.getTenantConfig(
        decoded?.tanantInfo?.tanantCode,
      );
      const schemaName = `tanant_${decoded?.tanantInfo?.tanantCode}`;

      // if (decoded?.globleRole === GlobleRole.GlobleAdmin) {
      //   return {
      //     tenantCode: undefined,

      //     datasourceUrl: this.configService.get < string > {},
      //   };
      // }

      return {
        tenantCode: decoded?.tanantInfo?.tanantCode,
        // userId: decoded.userId,
        datasourceUrl: tenantConfig.datasourceUrl,
        email: decoded?.email,
        // Add other tenant-specific configuration
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  private async getTenantConfig(tenantCode: string) {
    const url = this.configService.get<string>('DATABASE_URL');
    return {
      datasourceUrl: `${url}?schema=tenant_${tenantCode}`,
    };
  }
}
