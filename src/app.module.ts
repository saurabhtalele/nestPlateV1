import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from './common/config/configuration';
import { validateConfig } from './common/config/config-validation';
import { CommonModule } from './common/common.module';
import { LoggerModule } from './common/logger/logger.module';
import { QueueModule } from './queue/queue.module';
import { APP_GUARD } from '@nestjs/core';
import { AtGuard } from './common/guards';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
import { TenantMiddleware } from './common/middleware/tenant.middleware';
import { JwtModule } from '@nestjs/jwt';
import { BullBoardModule } from '@bull-board/nestjs';
import { ExpressAdapter } from '@bull-board/express';
import basicAuth from 'express-basic-auth';

import { BullBoardInjectLogoutMiddleware } from './common/middleware/bull-board-inject-logout.middleware';
import { BullBoardLogoutMiddleware } from './common/middleware/bull-board-logout.middleware';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.${process.env.NODE_ENV}`],
      load: [configuration],
      validate: validateConfig,
      expandVariables: true,
    }),

    BullBoardModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const username = configService.get<string>('BULL_BOARD_USERNAME');
        const password = configService.get<string>('BULL_BOARD_PASSWORD');
        if (!username || !password) {
          throw new Error(
            'Bull Board credentials are not defined in environment variables.',
          );
        }
        return {
          route: '/queues',
          adapter: ExpressAdapter,
          middleware: [
            BullBoardInjectLogoutMiddleware,
            basicAuth({
              challenge: true,
              users: {
                [username]: password,
              },
            }),
            BullBoardLogoutMiddleware,
          ],
        };
      },
    }),
    JwtModule.register({}),
    PrismaModule,
    LoggerModule,
    CommonModule,
    AuthModule,
    UserModule,
    QueueModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AtGuard,
    },
  ],
})
export class AppModule {
  //add a middleware on all routes///
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}
