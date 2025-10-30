// src/common/filters/module-exception.filter.ts
import { ExceptionFilter, Catch, ArgumentsHost } from '@nestjs/common';
import { Request, Response } from 'express';
import { BaseException } from '../exceptions/base-exceptions';
import { CustomLoggerService } from '../logger/logger.service';

@Catch(BaseException)
export class ModuleExceptionFilter implements ExceptionFilter {
  private readonly logger: CustomLoggerService;

  constructor(
    private readonly moduleName: string,
    private readonly options?: {
      enableMetrics?: boolean;
      enableAlerts?: boolean;
      customTransform?: (exception: BaseException) => any;
    },
  ) {
    this.logger = new CustomLoggerService();
    this.logger.setContext(`${moduleName}ExceptionFilter`);
  }

  catch(exception: BaseException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Advanced module-specific logging
    this.logger.logException(exception, this.moduleName, {
      errorCode: exception.errorCode,
      details: exception.details,
      userId: (request as any).user?.id,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
      module: this.moduleName,
    });

    // Log business event
    this.logger.logBusinessEvent(`${this.moduleName}_Exception`, {
      errorCode: exception.errorCode,
      path: request.url,
      method: request.method,
    });

    // Module-specific metrics
    if (this.options?.enableMetrics) {
      this.recordMetrics(exception, this.moduleName);
    }

    // Module-specific alerts
    if (this.options?.enableAlerts && exception.getStatus() >= 500) {
      this.sendAlert(exception, this.moduleName, request);
    }

    let errorResponse: any = {
      success: false,
      statusCode: exception.getStatus(),
      errorCode: exception.errorCode,
      message: exception.message,
      timestamp: exception.timestamp,
      path: request.url,
      method: request.method,
      module: this.moduleName,
      details: exception.details,
    };

    if (this.options?.customTransform) {
      errorResponse = this.options.customTransform(exception);
    }

    response.status(exception.getStatus()).json(errorResponse);
  }

  private recordMetrics(exception: BaseException, moduleName: string) {
    this.logger.log(
      `Metrics recorded for ${moduleName}`,
      `${moduleName}ExceptionFilter`,
      {
        errorCode: exception.errorCode,
        statusCode: exception.getStatus(),
      },
    );
  }

  private sendAlert(
    exception: BaseException,
    moduleName: string,
    request: Request,
  ) {
    this.logger.logSecurityEvent(
      `Critical Error in ${moduleName}`,
      'critical',
      {
        errorCode: exception.errorCode,
        path: request.url,
        message: exception.message,
        details: exception.details,
      },
    );
  }
}
