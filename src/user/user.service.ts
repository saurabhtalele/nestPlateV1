// src/modules/users/users.service.ts
import { Injectable } from '@nestjs/common';

import { Prisma } from '@prisma/client';
import { AppExceptionFactory } from 'src/common/exceptions/app-exception';

import { CreateUserDto } from './dto/create-user.dto';
import { CustomLoggerService } from 'src/common/logger/logger.service';
import { PrismaBaseService } from 'src/prisma/PrismaBaseService';
import { MigrationRunnerService } from 'src/prisma/migration-runner.service';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaBaseService,
    private readonly exceptionFactory: AppExceptionFactory,
    private readonly logger: CustomLoggerService,
    private readonly migrationRunnerService: MigrationRunnerService,
  ) {
    this.logger.setContext('UsersService');
  }

  async findOne(id: number) {
    try {
      debugger;
      console.log('sdvb');
      this.logger.log('Finding all users'); // Simple log
      const user = await this.prisma.user.findUnique({
        where: { id },
      });

      if (!user) {
        throw this.exceptionFactory.createException('USER.USER_NOT_FOUND', {
          details: { userId: id },
        });
      }

      return user;
    } catch (error) {
      // Prisma errors will be caught by GlobalExceptionFilter
      // Custom errors will be thrown as-is
      throw error;
    }
  }

  async create(createUserDto: CreateUserDto) {
    const email = createUserDto.email;
    try {
      const user = await this.prisma.user.create({
        data: {
          email: createUserDto?.email,
          firstName: 'asas',
        },
      });

      return user;
    } catch (error) {
      // If it's a Prisma unique constraint error, it will be handled by GlobalExceptionFilter
      // You can also handle it here for custom messages
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw this.exceptionFactory.createException(
          'USER.USER_ALREADY_EXISTS',
          {
            params: { email },
            details: { email },
          },
        );
      }
      throw error;
    }
  }

  async update(id: number, data: Prisma.UserUpdateInput) {
    try {
      const user = await this.prisma.user.update({
        where: { id },
        data,
      });

      if (!user) {
        debugger;
        throw this.exceptionFactory.createException('USER.USER_NOT_FOUND', {
          details: { userId: id },
        });
      }

      return user;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw this.exceptionFactory.createException('USER.USER_NOT_FOUND', {
          details: { userId: id },
        });
      }
      throw error;
    }
  }

  async delete(id: number) {
    try {
      await this.prisma.user.delete({
        where: { id },
      });

      return { message: 'User deleted successfully' };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw this.exceptionFactory.createException('USER.USER_NOT_FOUND', {
          details: { userId: id },
        });
      }
      throw error;
    }
  }
  async findAll() {
    const { jobId } =
      await this.migrationRunnerService.queueTenantMigration('123452');
    return {
      message: `Migration queued for tenant: ${123452}`,
      jobId,
    };
  }
  async remove(id: number) {
    return 'ok';
  }
}
