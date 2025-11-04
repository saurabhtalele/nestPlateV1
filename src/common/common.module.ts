// src/common/common.module.ts
import { Module, Global } from '@nestjs/common';
import { ErrorMessageService } from './services/error-message.service';
import { AppExceptionFactory } from './exceptions/app-exception';
import { LoggerModule } from './logger/logger.module';

@Global()
@Module({
  providers: [ErrorMessageService, AppExceptionFactory],
  exports: [ErrorMessageService, AppExceptionFactory],
  imports: [LoggerModule],
})
export class CommonModule {}
