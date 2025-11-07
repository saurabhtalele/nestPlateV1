import { Global, Module } from '@nestjs/common';
import { CustomLoggerService } from './logger.service';
@Global()
@Module({
  controllers: [],
  providers: [CustomLoggerService],
  exports: [CustomLoggerService],
})
export class LoggerModule {}
