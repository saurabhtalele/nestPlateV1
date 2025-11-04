import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Scope,
} from '@nestjs/common';
import { CryptoService } from '../bcrypt/crypto.service';
import { GloblePrismaService } from 'src/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable({ scope: Scope.REQUEST })
export class HmacAuthGuard implements CanActivate {
  constructor(
    private globlePrisama: GloblePrismaService,
    private cryptoService: CryptoService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const apiKey = request.headers['x-api-key'];
    const signature = request.headers['x-signature'];
    const timestamp = request.headers['x-timestamp'];
    const nonce = request.headers['x-nonce'];

    if (!apiKey || !signature || !timestamp || !nonce) {
      throw new UnauthorizedException('Missing required headers');
    }

    // Prevent replay attacks: check timestamp (e.g., within 5 minutes)
    const now = Date.now();
    const requestTime = new Date(timestamp).getTime();
    if (Math.abs(now - requestTime) > 5 * 60 * 1000) {
      throw new UnauthorizedException('Timestamp too old or invalid');
    }

    ////after this tenant attachment to request

    // Fetch API key and secret from database
    const apiKeyRecord = await this.findZapierApiKey(
      apiKey,
      this.globlePrisama,
    );
    if (
      !apiKeyRecord ||
      !apiKeyRecord.active
      // ||
      // (apiKeyRecord.expiresAt && apiKeyRecord.expiresAt < new Date())
    ) {
      throw new UnauthorizedException('Invalid or expired API key');
    }

    // Recompute HMAC signature
    const body =
      request.body && Object.keys(request.body).length > 0
        ? JSON.stringify(request.body)
        : '';
    const secret = this.cryptoService.decryptSecret(
      apiKeyRecord.encryptedSecret,
      apiKeyRecord.secretIv,
      apiKeyRecord.secretTag,
    );
    //
    const expectedSignature = this.cryptoService.generateHmacSignature(
      secret, // Use stored secret (or decrypt if encrypted)
      request.method,
      request.path,
      body,
      timestamp,
      nonce,
    );
    ///
    // console.log('request.method', request.method);
    // console.log('Incoming headers:', request.headers);
    // console.log('Raw body:', request.rawBody);
    // console.log('Path:', request.url);
    // console.log('Computed signature:', expectedSignature);
    // console.log('Incoming signature:', signature);

    if (signature !== expectedSignature) {
      throw new UnauthorizedException('Invalid HMAC signature');
    }

    ///
    const tanantCode = apiKeyRecord?.user?.Tenant?.code;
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

    request.user = apiKeyRecord?.user;

    //console.log('tanant in middleware', req.tenant);
    return true;
  }
  private async getTenantConfig(tenantCode: string) {
    const url = this.configService.get<string>('DATABASE_URL');
    return {
      datasourceUrl: `${url}?schema=tenant_${tenantCode}`,
    };
  }

  async findZapierApiKey(
    key: string,
    globlePrismaService: GloblePrismaService,
  ) {
    return globlePrismaService.apiKey.findUnique({
      where: { key },
      include: {
        user: {
          include: {
            Tenant: true,
          },
        },
      },
    });
  }
}
