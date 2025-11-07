// src/common/common.module.ts
import { Module, Global } from '@nestjs/common';
import { ErrorMessageService } from './services/error-message.service';
import { AppExceptionFactory } from './exceptions/app-exception';
import { LoggerModule } from './logger/logger.module';
import { PermissionService } from './services/permission.service';

@Global()
@Module({
  providers: [ErrorMessageService, AppExceptionFactory, PermissionService],
  exports: [ErrorMessageService, AppExceptionFactory, PermissionService],
  imports: [LoggerModule],
})
export class CommonModule {}
