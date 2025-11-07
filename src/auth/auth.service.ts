import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { AuthDto } from './dto/auth.dto';
import { JwtPayload, TanantInfo, Tokens } from 'src/common/auth';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserDetails } from './dto/userdetails.dto';

import { AuthIpadEmailDto } from './dto/auth-ipad.dto';
import { LookupService } from 'src/lookup/lookup.service';

import { PrismaBaseService } from 'src/prisma/PrismaBaseService';
import { GloblePrismaService } from 'src/prisma/prisma.service';

import { GlobleRole } from 'src/common/constants/GlobleRole.constants';
import { PAYMENT_INTENT_STATUS } from 'src/common/constants/Stripe.payments.constants';

import { time } from 'console';
import { AuthSignupDto } from './dto/auth.signup';
import { BcryptService } from 'src/common/bcrypt/bcrypt.service';
import { Prisma } from '@prisma/client';

const NodeCache = require('node-cache');
const myCache = new NodeCache();

@Injectable()
export class AuthService {
  //private prisma: TenantPrismaService;
  constructor(
    private prisma: PrismaBaseService,
    private jwtService: JwtService,
    private config: ConfigService,
    private bcryptHashService: BcryptService,

    private lookupService: LookupService,
    private globlePrismaService: GloblePrismaService,
  ) {}

  async logout(userId: number): Promise<boolean> {
    await this.prisma.user.updateMany({
      where: {
        id: userId,
        hashedRt: {
          not: null,
        },
      },
      data: {
        hashedRt: null,
      },
    });
    return true;
  }

  async refreshTokens(userId: number, rt: string): Promise<Tokens> {
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        isActive: true,
      },
      include: {
        RoleLookup: {
          include: {
            roleLookup: true,
          },
        },
      },
    });
    if (!user || !user.hashedRt) throw new ForbiddenException('Access Denied');

    const rtMatches = await this.bcryptHashService.compareHash(
      user.hashedRt,
      rt,
    );
    if (!rtMatches) throw new ForbiddenException('Access Denied');

    const rawTenantRoles =
      user?.RoleLookup?.map((data) => data?.roleLookup?.value) || [];
    const allRolesOfTenantUser = rawTenantRoles.filter(
      (role): role is string => {
        return typeof role === 'string' && role.length > 0;
      },
    );
    if (!allRolesOfTenantUser) {
      throw new HttpException('No role found', HttpStatus.NOT_FOUND);
    }

    const tokens = await this.getTokens(
      user?.id,
      user?.email,
      allRolesOfTenantUser,
      user?.firstName,
      user?.lastName || '',
    );
    await this.updateRtHash(user.id, tokens.refresh_token);

    return tokens;
  }

  async updateRtHash(userId: number, rt: string): Promise<void> {
    const hash = await this.bcryptHashService.plainToHash(rt);
    await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        hashedRt: hash,
      },
    });
  }

  /// find user by id
  async findUser(id: number) {
    try {
      const user = await this.globlePrismaService.user.findFirst({
        where: { id: 10, isActive: true },
      });
      return user;
    } catch (error) {
      throw error;
    }
  }

  async findUserForAcessToken(payload: JwtPayload) {
    try {
      const findUserIsInDbOrNot = await this.prisma.user.findFirstOrThrow({
        where: { email: payload.email, isActive: true },
      });
      if (!findUserIsInDbOrNot) {
        throw new ForbiddenException('Access Denied');
      }
      return payload;
    } catch (error) {
      throw error;
    }
  }

  ////Yelp

  async signinJwtGoogleMulti(dto): Promise<Tokens> {
    try {
      if (dto?.email === undefined) {
        throw new HttpException('Email is undefined', HttpStatus.BAD_REQUEST);
      }

      const globalUser = await this.globlePrismaService.user.findFirst({
        where: { email: dto?.email },
        include: {
          Tenant: { include: { Subscription: true } },
          RoleLookup: {
            include: {
              roleLookup: true,
            },
          },
        },
      });

      if (!globalUser) throw new ForbiddenException('Access Denied');

      const rawRoles =
        globalUser?.RoleLookup?.map((data) => data?.roleLookup?.value) || [];
      const allRolesOfGlobleUser = rawRoles.filter((role): role is string => {
        return typeof role === 'string' && role.length > 0;
      });
      if (!allRolesOfGlobleUser) {
        throw new HttpException('No role found', HttpStatus.NOT_FOUND);
      }

      if (
        (!globalUser.Tenant?.Subscription?.status &&
          globalUser.Tenant?.isMigration === false) ||
        globalUser.Tenant?.isMigration === false
      ) {
        const tanantInfo: TanantInfo = {
          //subscription: globalUser?.Tenant?.Subscription,
          tanantCode: globalUser?.Tenant?.code,
        };

        // Step 4: Generate JWT Tokens
        const tokens = await this.getTanantTokens(
          globalUser.id,
          globalUser.email,
          allRolesOfGlobleUser,
          globalUser.firstName,
          globalUser?.lastName || '',
          tanantInfo,
          allRolesOfGlobleUser,
        );
        return tokens;
      }

      if (allRolesOfGlobleUser?.includes(GlobleRole.GlobleAdmin)) {
        const tanantInfo: TanantInfo = {
          //subscription: globalUser?.Tenant?.Subscription,
          tanantCode: 'null',
        };
        const tokens = await this.getTanantTokens(
          globalUser.id,
          globalUser.email,
          allRolesOfGlobleUser,
          globalUser.firstName,
          globalUser?.lastName || '',
          tanantInfo,
          allRolesOfGlobleUser,
        );
        return tokens;
      }

      let tenantUserInfo: Prisma.UserGetPayload<{
        select: {
          id: true;
          email: true;
          firstName: true;
          lastName: true;
          profilePhotoUrl: true;
          RoleLookup: {
            include: {
              roleLookup: true;
            };
          };
        };
      }> | null = null;

      tenantUserInfo = await this.prisma.user.findFirst({
        where: { email: dto?.email },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,

          profilePhotoUrl: true,
          RoleLookup: {
            include: {
              roleLookup: true,
            },
          },
        },
      });

      //Lets say his migration is done
      if (!tenantUserInfo) {
        const roleLookupInfo = await this.lookupService.findOne(
          'Role',
          'SuperAdmin',
        );
        tenantUserInfo = await this.prisma.user.create({
          data: {
            email: dto?.email,
            firstName: dto?.firstName,
            lastName: dto?.lastName,

            profilePhotoUrl: globalUser?.profilePhotoUrl,
            password: globalUser.password,
            RoleLookup: {
              create: {
                roleLookupId: roleLookupInfo?.id,
              },
            },
          },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,

            profilePhotoUrl: true,
            RoleLookup: {
              include: {
                roleLookup: true,
              },
            },
          },
        });
      }

      if (
        (tenantUserInfo?.profilePhotoUrl || '').toLowerCase() !==
          (globalUser?.profilePhotoUrl || '').toLowerCase() ||
        tenantUserInfo?.profilePhotoUrl === null ||
        globalUser?.firstName !== tenantUserInfo?.firstName ||
        globalUser?.lastName !== tenantUserInfo?.lastName
      ) {
        await this.prisma.user.update({
          where: { id: tenantUserInfo?.id },
          data: {
            profilePhotoUrl: globalUser?.profilePhotoUrl,
            firstName: globalUser?.firstName,
            lastName: globalUser?.lastName,
          },
        });
      }

      const tanantInfo: TanantInfo = {
        //subscription: globalUser?.Tenant?.Subscription,
        tanantCode: globalUser?.Tenant?.code || '',
      };

      ///
      const rawRolesOfTenant =
        globalUser?.RoleLookup?.map((data) => data?.roleLookup?.value) || [];
      const allRolesOfTenantUser = rawRolesOfTenant.filter(
        (role): role is string => {
          return typeof role === 'string' && role.length > 0;
        },
      );
      if (!allRolesOfTenantUser) {
        throw new HttpException(
          'No role on tenant found',
          HttpStatus.NOT_FOUND,
        );
      }

      // Step 4: Generate JWT Tokens
      const tokens = await this.getTanantTokens(
        tenantUserInfo?.id || 1,
        tenantUserInfo?.email || '',
        allRolesOfTenantUser,
        tenantUserInfo?.firstName || '',
        tenantUserInfo?.lastName || '',
        tanantInfo,
        allRolesOfGlobleUser,
      );
      //await this.updateRtHash(tenantUser.id, tokens.refresh_token);

      return tokens;
    } catch (error) {
      throw error;
    }
  }

  async getTanantTokens(
    userId: number,
    email: string,
    role: string[],
    firstName: string,
    lastName: string,
    tanantInfo: any,
    globleRole?: string[],
  ): Promise<Tokens> {
    const jwtPayload: JwtPayload = {
      sub: userId,
      email: email,
      role: role,
      firstName: firstName,
      lastName: lastName,
      tanantInfo: tanantInfo,
      globleRole: globleRole,
    };

    const [at, rt] = await Promise.all([
      this.jwtService.signAsync(jwtPayload, {
        secret: this.config.get<string>('AT_SECRET'),
        expiresIn: this.config.get<string>('AT_SECRET_expiresIn') as any,
      }),
      this.jwtService.signAsync(jwtPayload, {
        secret: this.config.get<string>('RT_SECRET'),
        expiresIn: this.config.get<string>('RT_SECRET_expiresIn') as any,
      }),
    ]);

    return {
      access_token: at,
      refresh_token: rt,
    };
  }

  ///

  ///
  async myinfo(userInfo: JwtPayload) {
    try {
      await this.isSubscriptionValid(userInfo?.tanantInfo?.tanantCode || '');
      const globleInfo = await this.globlePrismaService.tenant.findFirst({
        where: {
          code: userInfo?.tanantInfo?.tanantCode,
          users: {
            some: {
              email: userInfo?.email,
            },
          },
        },
        select: {
          id: true,
          metadata: true,
          phoneNumber: true,
          isMigration: true,
          Subscription: true,
        },
      });

      let statusType:
        | 'isNewCustomer'
        | 'needsRenewal'
        | 'needsMigration'
        | 'isLiveCustomer'
        | 'isNewCustomerWithData'
        | 'unknown';
      let message: string;

      const transactions = await this.globlePrismaService.transactions.findMany(
        {
          where: {
            tenantId: globleInfo?.id,
            status: PAYMENT_INTENT_STATUS?.SUCCEEDED,
          },
          take: 1,
        },
      );

      if (
        globleInfo?.Subscription?.status &&
        globleInfo?.isMigration === true
      ) {
        statusType = 'isLiveCustomer';
        message = 'Your account is live';
      } else if (!globleInfo?.Subscription?.status) {
        if (
          globleInfo?.isMigration === false &&
          transactions?.length === 0 &&
          globleInfo?.phoneNumber === null
        ) {
          statusType = 'isNewCustomer';
          message = 'Please buy Plan';
        } else if (
          globleInfo?.isMigration === false &&
          transactions?.length === 0 &&
          globleInfo?.phoneNumber !== null
        ) {
          statusType = 'isNewCustomerWithData';
          message = 'Please buy Plan';
        } else if (
          globleInfo?.isMigration === false &&
          transactions?.length > 0 &&
          globleInfo?.phoneNumber !== null
        ) {
          statusType = 'needsMigration';
          message = 'We are setting-up your account please wait!';
        } else if (globleInfo?.isMigration === true) {
          statusType = 'needsRenewal';
          message = 'Your subscription has ended please buy a plan!';
        } else {
          statusType = 'isNewCustomer';
          message = 'Please buy Plan';
        }
      } else {
        statusType = 'unknown';
        message = 'Customer does not fit predefined cases.';
      }

      return {
        globleInfo,
        statusType,
        message,
      };
    } catch (error) {
      throw error;
    }
  }
  ///
  async userme(userInfo: JwtPayload) {
    try {
      const globleUserInfo = await this.globlePrismaService.user.findFirst({
        where: { email: userInfo?.email },
        select: {
          firstName: true,
          lastName: true,
          email: true,
          profilePhotoUrl: true,

          isSocialLoggedIn: true,

          Tenant: {
            select: {
              isMigration: true,
              name: true,
              metadata: true,
              Subscription: true,
            },
          },
        },
      });

      if (userInfo?.globleRole?.includes(GlobleRole.GlobleAdmin)) {
        return globleUserInfo;
      } else if (
        !globleUserInfo?.Tenant?.Subscription?.status ||
        !globleUserInfo?.Tenant?.isMigration
      ) {
        return globleUserInfo;
      }

      const me = await this.prisma.user.findFirst({
        where: { email: userInfo?.email },
        select: {
          id: true,

          firstName: true,

          lastName: true,

          email: true,

          profilePhotoUrl: true,
        },
      });
      const meResponse = {
        id: me?.id,

        firstName: me?.firstName,

        lastName: me?.lastName,

        fullName: `${me?.firstName} ${me?.lastName}`,
        email: me?.email,

        profilePhotoUrl: me?.profilePhotoUrl,
      };
      return meResponse;
    } catch (error) {
      throw error;
    }
  }

  async isSubscriptionValid(tenantId: string): Promise<boolean> {
    if (!tenantId) {
      throw new HttpException(
        'Please provide correct code of tenant',
        HttpStatus.NOT_FOUND,
      );
    }
    const subscription = await this.globlePrismaService.subscription.findFirst({
      where: {
        tenant: {
          code: tenantId,
        },
      },
      select: {
        id: true,
        startDate: true,
        endDate: true,
        status: true,
        tenant: true,
      },
    });

    // If no subscription exists, return false immediately
    if (!subscription) {
      return false;
    }

    // Check if subscription is still valid
    const isActive =
      subscription?.startDate <= new Date() &&
      subscription?.endDate >= new Date();

    // Update status only if it's incorrect
    if (subscription?.status !== isActive) {
      if (subscription?.tenant?.isMigration === false) {
        await this.globlePrismaService.subscription.update({
          where: { id: subscription?.id },
          data: { status: false },
        });
        return false;
      }
      await this.globlePrismaService.subscription.update({
        where: { id: subscription?.id },
        data: { status: isActive },
      });
    }

    return isActive;
  }

  async getTokens(
    userId: number,
    email: string,
    role: string[],
    firstName: string,
    lastName: string,
  ): Promise<Tokens> {
    const jwtPayload: JwtPayload = {
      sub: userId,
      email: email,
      role: role,
      firstName: firstName,
      lastName: lastName,
    };

    const [at, rt] = await Promise.all([
      this.jwtService.signAsync(jwtPayload, {
        secret: this.config.get<string>('AT_SECRET'),
        expiresIn: this.config.get('AT_SECRET_expiresIn', '15m') as any,
      }),
      this.jwtService.signAsync(jwtPayload, {
        secret: this.config.get<string>('RT_SECRET'),
        expiresIn: this.config.get('RT_SECRET_expiresIn', '7d') as any,
      }),
    ]);

    return {
      access_token: at,
      refresh_token: rt,
    };
  }
}
