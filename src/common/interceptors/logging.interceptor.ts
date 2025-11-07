// src/common/interceptors/logging.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request } from 'express';
import { CustomLoggerService } from '../logger/logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger: CustomLoggerService;

  constructor() {
    this.logger = new CustomLoggerService();
    this.logger.setContext('LoggingInterceptor');
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse();
    const now = Date.now();

    // Log incoming request
    this.logger.logRequest(request, {
      body:
        Object.keys(request.body || {}).length > 0 ? request.body : undefined,
      query:
        Object.keys(request.query || {}).length > 0 ? request.query : undefined,
      params:
        Object.keys(request.params || {}).length > 0
          ? request.params
          : undefined,
    });

    return next.handle().pipe(
      tap({
        next: (data) => {
          const responseTime = Date.now() - now;

          // Log successful response
          this.logger.logResponse(request, response, responseTime);

          // Log performance warning if slow
          if (responseTime > 1000) {
            this.logger.logPerformance(
              `${request.method} ${request.url}`,
              responseTime,
              { warning: 'Slow response time' },
            );
          }
        },
        error: (error) => {
          const responseTime = Date.now() - now;

          // Log error response
          this.logger.error(
            `Error Response: ${request.method} ${request.url}`,
            error.stack,
            'LoggingInterceptor',
            {
              responseTime: `${responseTime}ms`,
              errorName: error.name,
              errorMessage: error.message,
            },
          );
        },
      }),
    );
  }
}
