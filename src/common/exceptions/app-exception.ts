// src/common/exceptions/app.exception.ts
import { Injectable } from '@nestjs/common';
import { BaseException, ExceptionMetadata } from './base-exceptions';
import { ErrorMessageService } from '../services/error-message.service';

@Injectable()
export class AppExceptionFactory {
  constructor(private readonly errorMessageService: ErrorMessageService) {}

  createException(
    errorKey: string,
    metadata?: ExceptionMetadata,
  ): BaseException {
    const config = this.errorMessageService.getErrorConfig(errorKey);

    let message = config.message;
    if (metadata?.params) {
      message = this.errorMessageService.formatMessage(
        message,
        metadata.params,
      );
    }

    return new BaseException(
      config.statusCode,
      message,
      config.errorCode,
      metadata,
    );
  }
}

// Convenience function for throwing exceptions
export function throwAppException(
  errorKey: string,
  metadata?: ExceptionMetadata,
): never {
  const errorMessageService = new ErrorMessageService();
  const factory = new AppExceptionFactory(errorMessageService);
  throw factory.createException(errorKey, metadata);
}
