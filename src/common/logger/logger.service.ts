// src/common/logger/logger.service.ts
import { Injectable, LoggerService, Scope } from '@nestjs/common';
import * as winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';

@Injectable({ scope: Scope.TRANSIENT })
export class CustomLoggerService implements LoggerService {
  private logger: winston.Logger;
  private context?: string;

  constructor() {
    this.logger = this.createLogger();
  }

  setContext(context: string) {
    this.context = context;
  }

  private createLogger(): winston.Logger {
    // Custom format for console (colored and pretty)
    const consoleFormat = winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.colorize({ all: true }),
      winston.format.printf(
        ({ timestamp, level, message, context, ...meta }) => {
          const ctx = context ? `[${context}]` : '';
          const metaStr = Object.keys(meta).length
            ? `\n${JSON.stringify(meta, null, 2)}`
            : '';
          return `${timestamp} ${level} ${ctx} ${message}${metaStr}`;
        },
      ),
    );

    // JSON format for file logs
    const fileFormat = winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.errors({ stack: true }),
      winston.format.splat(),
      winston.format.json(),
    );

    // Daily rotate file transport for all logs
    const allLogsTransport: DailyRotateFile = new DailyRotateFile({
      filename: 'logs/application-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      format: fileFormat,
    });

    // Daily rotate file transport for error logs
    const errorLogsTransport: DailyRotateFile = new DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '30d',
      level: 'error',
      format: fileFormat,
    });

    // Daily rotate file transport for combined logs (info and above)
    const combinedLogsTransport: DailyRotateFile = new DailyRotateFile({
      filename: 'logs/combined-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      level: 'info',
      format: fileFormat,
    });

    // Console transport
    const consoleTransport = new winston.transports.Console({
      format: consoleFormat,
    });

    const transports: winston.transport[] = [
      consoleTransport,
      allLogsTransport,
      errorLogsTransport,
      combinedLogsTransport,
    ];

    return winston.createLogger({
      level: process.env.LOG_LEVEL || 'debug',
      format: fileFormat,
      transports,
      exceptionHandlers: [
        new DailyRotateFile({
          filename: 'logs/exceptions-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '30d',
          format: fileFormat,
        }),
      ],
      rejectionHandlers: [
        new DailyRotateFile({
          filename: 'logs/rejections-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '30d',
          format: fileFormat,
        }),
      ],
    });
  }

  log(message: string, context?: string, meta?: any) {
    this.logger.info(message, {
      context: context || this.context,
      ...meta,
    });
  }

  error(message: string, trace?: string, context?: string, meta?: any) {
    this.logger.error(message, {
      context: context || this.context,
      trace,
      ...meta,
    });
  }

  warn(message: string, context?: string, meta?: any) {
    this.logger.warn(message, {
      context: context || this.context,
      ...meta,
    });
  }

  debug(message: string, context?: string, meta?: any) {
    this.logger.debug(message, {
      context: context || this.context,
      ...meta,
    });
  }

  verbose(message: string, context?: string, meta?: any) {
    this.logger.verbose(message, {
      context: context || this.context,
      ...meta,
    });
  }

  // Custom methods for structured logging
  logRequest(req: any, meta?: any) {
    this.logger.info('Incoming Request', {
      context: this.context,
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      userId: req.user?.id,
      ...meta,
    });
  }

  logResponse(req: any, res: any, responseTime: number, meta?: any) {
    this.logger.info('Outgoing Response', {
      context: this.context,
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      userId: req.user?.id,
      ...meta,
    });
  }

  logDatabaseQuery(query: string, duration: number, meta?: any) {
    this.logger.debug('Database Query', {
      context: this.context,
      query,
      duration: `${duration}ms`,
      ...meta,
    });
  }

  logException(exception: Error, context?: string, meta?: any) {
    this.logger.error('Exception Occurred', {
      context: context || this.context,
      message: exception.message,
      stack: exception.stack,
      name: exception.name,
      ...meta,
    });
  }

  logBusinessEvent(event: string, data: any, meta?: any) {
    this.logger.info('Business Event', {
      context: this.context,
      event,
      data,
      ...meta,
    });
  }

  logSecurityEvent(
    event: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    data: any,
  ) {
    this.logger.warn('Security Event', {
      context: this.context,
      event,
      severity,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  logPerformance(operation: string, duration: number, meta?: any) {
    const level = duration > 1000 ? 'warn' : 'info';
    this.logger.log(level, 'Performance Metric', {
      context: this.context,
      operation,
      duration: `${duration}ms`,
      ...meta,
    });
  }
}
