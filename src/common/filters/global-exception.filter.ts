// src/common/filters/global-exception.filter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { BaseException } from '../exceptions/base-exceptions';
import { Prisma } from '@prisma/client';
import { CustomLoggerService } from '../logger/logger.service';

export interface ErrorResponse {
  success: false;
  statusCode: number;
  errorCode: string;
  message: string | string[];
  timestamp: string;
  path: string;
  method: string;
  details?: any;
  stack?: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger: CustomLoggerService;
  private readonly includeStackTrace = process.env.NODE_ENV !== 'production';

  constructor() {
    this.logger = new CustomLoggerService();
    this.logger.setContext('GlobalExceptionFilter');
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const errorResponse = this.buildErrorResponse(exception, request);

    // Advanced logging based on error severity
    if (errorResponse.statusCode >= 500) {
      this.logger.logException(
        exception instanceof Error ? exception : new Error(String(exception)),
        'GlobalExceptionFilter',
        {
          statusCode: errorResponse.statusCode,
          errorCode: errorResponse.errorCode,
          path: request.url,
          method: request.method,
          userId: (request as any).user?.id,
          ip: request.ip,
          userAgent: request.headers['user-agent'],
        },
      );
    } else if (errorResponse.statusCode === 404) {
      this.logger.log(
        `Route not found: ${request.method} ${request.url}`,
        'GlobalExceptionFilter',
        {
          statusCode: 404,
          ip: request.ip,
        },
      );
    } else if (
      errorResponse.statusCode === 401 ||
      errorResponse.statusCode === 403
    ) {
      this.logger.logSecurityEvent('Unauthorized Access Attempt', 'medium', {
        path: request.url,
        method: request.method,
        ip: request.ip,
        statusCode: errorResponse.statusCode,
        errorCode: errorResponse.errorCode,
      });
    } else {
      this.logger.warn(
        `${request.method} ${request.url} - ${errorResponse.errorCode}`,
        'GlobalExceptionFilter',
        {
          statusCode: errorResponse.statusCode,
          message: errorResponse.message,
          userId: (request as any).user?.id,
        },
      );
    }

    response.status(errorResponse.statusCode).json(errorResponse);
  }

  private buildErrorResponse(
    exception: unknown,
    request: Request,
  ): ErrorResponse {
    const baseResponse = {
      success: false as const,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
    };

    // Handle custom BaseException
    if (exception instanceof BaseException) {
      return {
        ...baseResponse,
        statusCode: exception.getStatus(),
        errorCode: exception.errorCode,
        message: exception.message,
        details: exception.details,
        ...(this.includeStackTrace && { stack: exception.stack }),
      };
    }

    // Handle 404 Not Found Exception
    if (exception instanceof NotFoundException) {
      return {
        ...baseResponse,
        statusCode: HttpStatus.NOT_FOUND,
        errorCode: 'ROUTE_NOT_FOUND',
        message: `Route ${request.method} ${request.url} not found`,
        details: {
          availableRoutes: 'Check API documentation for available endpoints',
        },
      };
    }

    // Handle NestJS HttpException
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse() as any;

      if (status === HttpStatus.NOT_FOUND) {
        return {
          ...baseResponse,
          statusCode: status,
          errorCode: 'ROUTE_NOT_FOUND',
          message: `Route ${request.method} ${request.url} not found`,
          details: {
            availableRoutes: 'Check API documentation for available endpoints',
          },
        };
      }

      return {
        ...baseResponse,
        statusCode: status,
        errorCode: exceptionResponse.errorCode || `HTTP_${status}`,
        message: exceptionResponse.message || exception.message,
        details: exceptionResponse.details,
        ...(this.includeStackTrace && { stack: exception.stack }),
      };
    }

    // Handle Prisma errors
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.handlePrismaKnownError(exception, baseResponse);
    }

    if (exception instanceof Prisma.PrismaClientValidationError) {
      return {
        ...baseResponse,
        statusCode: HttpStatus.BAD_REQUEST,
        errorCode: 'PRISMA_VALIDATION_ERROR',
        message: 'Invalid data provided for database operation',
        details: this.includeStackTrace ? exception.message : undefined,
      };
    }

    if (exception instanceof Prisma.PrismaClientUnknownRequestError) {
      return {
        ...baseResponse,
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        errorCode: 'PRISMA_UNKNOWN_ERROR',
        message: 'An unknown database error occurred',
        details: this.includeStackTrace ? exception.message : undefined,
      };
    }

    if (exception instanceof Prisma.PrismaClientRustPanicError) {
      return {
        ...baseResponse,
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        errorCode: 'PRISMA_PANIC_ERROR',
        message: 'Database engine encountered a critical error',
        details: this.includeStackTrace ? exception.message : undefined,
      };
    }

    if (exception instanceof Prisma.PrismaClientInitializationError) {
      return {
        ...baseResponse,
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        errorCode: 'PRISMA_INIT_ERROR',
        message: 'Failed to connect to database',
        details: this.includeStackTrace ? exception.message : undefined,
      };
    }

    // Handle unknown errors
    return {
      ...baseResponse,
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorCode: 'INTERNAL_SERVER_ERROR',
      message:
        exception instanceof Error
          ? exception.message
          : 'An unexpected error occurred',
      ...(this.includeStackTrace &&
        exception instanceof Error && { stack: exception.stack }),
    };
  }

  private handlePrismaKnownError(
    exception: Prisma.PrismaClientKnownRequestError,
    baseResponse: Omit<ErrorResponse, 'statusCode' | 'errorCode' | 'message'>,
  ): ErrorResponse {
    const { code, meta } = exception;

    switch (code) {
      case 'P2002':
        return {
          ...baseResponse,
          statusCode: HttpStatus.CONFLICT,
          errorCode: 'UNIQUE_CONSTRAINT_VIOLATION',
          message: `A record with this ${(meta?.target as string[])?.join(', ') || 'value'} already exists`,
          details: this.includeStackTrace ? { code, meta } : undefined,
        };

      case 'P2003':
        return {
          ...baseResponse,
          statusCode: HttpStatus.BAD_REQUEST,
          errorCode: 'FOREIGN_KEY_CONSTRAINT_VIOLATION',
          message: 'Related record not found',
          details: this.includeStackTrace ? { code, meta } : undefined,
        };

      case 'P2025':
        return {
          ...baseResponse,
          statusCode: HttpStatus.NOT_FOUND,
          errorCode: 'RECORD_NOT_FOUND',
          message: 'The requested record was not found',
          details: this.includeStackTrace ? { code, meta } : undefined,
        };

      default:
        return {
          ...baseResponse,
          statusCode: HttpStatus.BAD_REQUEST,
          errorCode: `PRISMA_ERROR_${code}`,
          message: exception.message || 'A database error occurred',
          details: this.includeStackTrace ? { code, meta } : undefined,
        };
    }
  }
}
