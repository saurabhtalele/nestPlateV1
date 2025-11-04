import { HttpException } from '@nestjs/common';

export interface ExceptionMetadata {
  errorKey?: string;
  params?: Record<string, any>;
  customMessage?: string;
  details?: any;
  stack?: string;
}

export class BaseException extends HttpException {
  public readonly errorCode: string;
  public readonly timestamp: string;
  public readonly details?: any;

  constructor(
    statusCode: number,
    message: string,
    errorCode: string,
    metadata?: ExceptionMetadata,
  ) {
    super(
      {
        statusCode,
        message: metadata?.customMessage || message,
        errorCode,
        details: metadata?.details,
      },
      statusCode,
    );

    this.errorCode = errorCode;
    this.timestamp = new Date().toISOString();
    this.details = metadata?.details;

    if (metadata?.stack) {
      this.stack = metadata.stack;
    }
  }
}
