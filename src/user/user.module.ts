import { Module } from '@nestjs/common';

import { UserController } from './user.controller';
import { UserService } from './user.service';
import { APP_FILTER } from '@nestjs/core';
import { ModuleExceptionFilter } from 'src/common/exceptions/module-exception.filter';

@Module({
  imports: [],
  controllers: [UserController],
  providers: [
    UserService,
    {
      provide: APP_FILTER,
      useValue: new ModuleExceptionFilter('Users'),
    },
  ],
})
export class UserModule {}
