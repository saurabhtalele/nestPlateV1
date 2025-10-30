// src/common/interceptors/response-transform.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request } from 'express';

export interface StandardResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
  path: string;
  method: string;
  meta?: any;
}

@Injectable()
export class ResponseTransformInterceptor<T>
  implements NestInterceptor<T, StandardResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<StandardResponse<T>> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse();

    return next.handle().pipe(
      map((data) => {
        // Handle different response formats
        if (data && typeof data === 'object') {
          const { message, meta, ...rest } = data as any;

          return {
            success: true,
            statusCode: response.statusCode,
            message: message || 'Operation successful',
            data: Object.keys(rest).length > 0 ? rest : data,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            ...(meta && { meta }),
          };
        }

        return {
          success: true,
          statusCode: response.statusCode,
          message: 'Operation successful',
          data,
          timestamp: new Date().toISOString(),
          path: request.url,
          method: request.method,
        };
      }),
    );
  }
}
