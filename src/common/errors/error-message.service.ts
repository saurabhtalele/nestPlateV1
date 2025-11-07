// src/common/services/error-message.service.ts
import { Injectable } from '@nestjs/common';
import * as errorCodes from '../errors/error-codes.json';

export interface ErrorConfig {
  statusCode: number;
  message: string;
  errorCode: string;
}

@Injectable()
export class ErrorMessageService {
  private errorCodesMap: Map<string, ErrorConfig> = new Map();

  constructor() {
    this.loadErrorCodes();
  }

  private loadErrorCodes() {
    Object.entries(errorCodes).forEach(([category, errors]) => {
      Object.entries(errors).forEach(([key, config]) => {
        this.errorCodesMap.set(`${category}.${key}`, config as ErrorConfig);
      });
    });
  }

  getErrorConfig(errorKey: string): ErrorConfig {
    const config = this.errorCodesMap.get(errorKey);
    if (!config) {
      return {
        statusCode: 500,
        message: 'Unknown error occurred',
        errorCode: 'UNKNOWN',
      };
    }
    return config;
  }

  formatMessage(message: string, params: Record<string, any>): string {
    let formattedMessage = message;
    Object.entries(params).forEach(([key, value]) => {
      formattedMessage = formattedMessage.replace(`{${key}}`, String(value));
    });
    return formattedMessage;
  }

  getAllErrorCodes(): Record<string, ErrorConfig> {
    return Object.fromEntries(this.errorCodesMap);
  }
}
