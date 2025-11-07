import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { GloblePrismaService } from './../prisma/prisma.service';
import { ApiTags } from '@nestjs/swagger';
import { JwtPayload } from 'src/common/auth';
import { GlobleRole } from 'src/common/constants/GlobleRole.constants';

import { ActivateTenantDto } from './dto/activate-tenant.dto';
import { IRequestWithProps } from 'src/common/types/IRequestWithProps';
import { ConfigService } from '@nestjs/config';
import { PrismaBaseService } from 'src/prisma/PrismaBaseService';
import { MigrationTenantDto } from './dto/migartion-tenant.dto';

import { PAYMENT_INTENT_STATUS } from 'src/common/constants/Stripe.payments.constants';
import { MigrationRunnerService } from 'src/prisma/migration-runner.service';

@Injectable()
export class TenantService {
  constructor(
    private readonly globlePrismaService: GloblePrismaService,

    private configService: ConfigService,
    private prisma: PrismaBaseService,
    private readonly migrationRunnerService: MigrationRunnerService,
  ) {}
  async create(createTenantDto: CreateTenantDto) {
    try {
      return 'This action adds a new tenant';
    } catch (error) {
      throw error;
    }
  }

  async findAll() {
    try {
      return this.globlePrismaService.tenant.findMany({
        select: {
          id: true,
          isMigration: true,
          name: true,
          Subscription: true,
          users: true,
          transactions: true,
          TenantMigrationHistory: true,
        },
      });
    } catch (error) {
      throw error;
    }
  }

  async getBrandingData() {
    try {
      const metatInfo = await this.globlePrismaService.user.findFirst({
        where: {
          RoleLookup: {
            some: {
              roleLookup: {
                value: GlobleRole.GlobleAdmin,
              },
            },
          },
        },
        include: {
          Tenant: {
            select: {
              metadata: true,
            },
          },
        },
        take: 1,
      });
      return metatInfo;
    } catch (error) {
      throw error;
    }
  }

  async update(user: JwtPayload, updateTenantDto: UpdateTenantDto) {
    try {
      const tenantInfo = await this.globlePrismaService.tenant.findFirst({
        where: {
          code: user?.tanantInfo?.tanantCode,
        },
      });
      if (!tenantInfo) {
        throw new HttpException('company not found', HttpStatus.NOT_FOUND);
      }
      const updateTanant = await this.globlePrismaService.tenant.update({
        where: { id: tenantInfo?.id },
        data: {
          name: updateTenantDto?.companyName,
          address: updateTenantDto?.companyAddress,
          phoneNumber: updateTenantDto?.companyPhoneNumber,
        },
        select: {
          name: true,
          address: true,
          phoneNumber: true,
        },
      });
      return updateTanant;
    } catch (error) {
      throw error;
    }
  }

  async getTenantData(userInfo: JwtPayload) {
    try {
      const tanatInfo = await this.globlePrismaService.tenant.findFirst({
        where: {
          code: userInfo?.tanantInfo?.tanantCode,
        },
        select: {
          id: true,
          metadata: true,
          phoneNumber: true,
          address: true,
          Subscription: true,
          isMigration: true,
          name: true,
          transactions: {
            select: {
              id: true,
              status: true,
            },
          },
        },
      });
      return tanatInfo;
    } catch (error) {
      throw error;
    }
  }

  async appoveMe(activateTenantDto: ActivateTenantDto) {
    try {
      if (!activateTenantDto?.tenantId) {
        throw new HttpException(
          'please provide tenant id',
          HttpStatus.NOT_FOUND,
        );
      }
      const subscription =
        await this.globlePrismaService.subscription.findFirst({
          where: {
            tenantId: activateTenantDto?.tenantId,
          },
          include: {
            tenant: {
              include: {
                transactions: true,
                users: {
                  take: 1,
                  include: {
                    RoleLookup: {
                      include: {
                        roleLookup: true,
                      },
                    },
                  },
                },
              },
            },
          },
        });

      if (
        subscription?.tenant?.users?.[0]?.RoleLookup.map(
          (data) => data?.roleLookup?.value,
        )?.includes(GlobleRole?.GlobleAdmin)
      ) {
        throw new HttpException(
          'You dont have permissions for migrations',
          HttpStatus.OK,
        );
      }

      if (
        !subscription?.tenant?.transactions?.some(
          (transaction) =>
            transaction?.status === PAYMENT_INTENT_STATUS.SUCCEEDED,
        )
      ) {
        throw new HttpException(
          `Please do payment first ${subscription?.tenant?.name}`,
          HttpStatus.PAYMENT_REQUIRED,
        );
      }

      if (subscription?.tenant?.isMigration) {
        throw new HttpException('Migration done already', HttpStatus.OK);
      }
      if (
        subscription?.status === false &&
        subscription?.tenant?.isMigration === false
      ) {
        // const queueId = await this.queueService.enqueueMessage({
        //   tenantId: String(subscription?.tenant?.id),
        //   tenantCode: subscription?.tenant?.code,
        //   tenantName: subscription?.tenant?.name,
        //   tenantEmail: subscription?.tenant?.users?.[0]?.email,
        //   schemaName: `tenant_${subscription?.tenant?.code}`,
        // });
        ///code for que

        const { jobId } =
          await this.migrationRunnerService.queueTenantMigration('1234');
        return {
          message: `Migration queued for tenant: ${1234}`,
          jobId,
        };
      }
      return 'ok';
    } catch (error) {
      throw error;
    }
  }

  remove(id: number) {
    return `This action removes a #${id} tenant`;
  }

  async activateTenant(migrationTenantDto: MigrationTenantDto) {
    try {
      // console.log('From azure called');
      // return 'ok';
      const subscription =
        await this.globlePrismaService.subscription.findFirst({
          where: {
            tenant: {
              code: migrationTenantDto?.tenantCode,
            },
          },
          include: {
            tenant: {
              include: {
                users: {
                  take: 1,
                },
              },
            },
          },
        });
      if (migrationTenantDto?.status === 'Done') {
        //Now totally activate everything
        const lookup = await this.prisma.lookup.findFirst();
        if (!lookup) {
          throw new HttpException('Migration Not done', HttpStatus.OK);
        }
        await this.globlePrismaService.$transaction(async (tx) => {
          await Promise.all([
            tx.tenant.update({
              where: { id: subscription?.tenant?.id },
              data: { isMigration: true },
            }),
            tx.subscription.update({
              where: { id: subscription?.id },
              data: { status: true },
            }),
            tx.tenantMigrationHistory.create({
              data: {
                tenantId: subscription?.tenant?.id,
                message: 'Migration_Completed',
                status: 'Done',
                queueId: migrationTenantDto?.queueId,
              },
            }),
          ]);
        });
        const frontEndDomain = this.configService.get<string>(
          'FrontEnd_Domain_Yepp',
        );
        const userOfTransaction = subscription?.tenant?.users?.[0]?.email;

        return 'ok';
      } else if (migrationTenantDto?.status === 'InProgress') {
        await this.globlePrismaService.tenantMigrationHistory.create({
          data: {
            tenantId: subscription?.tenant?.id,
            message: 'Migration_InProgress',
            status: 'InProgress',
            queueId: migrationTenantDto?.queueId,
          },
        });
        const userOfTransaction = subscription?.tenant?.users?.[0]?.email;

        return 'ok';
      }
    } catch (error) {
      throw error;
    }
  }
}
