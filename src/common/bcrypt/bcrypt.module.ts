/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { BcryptService } from './bcrypt.service';
import { ConfigService } from '@nestjs/config';
import { CryptoService } from './crypto.service';

@Module({
  providers: [BcryptService, ConfigService, CryptoService],
  exports: [BcryptService, ConfigService, CryptoService],
  imports: [],
})
export class BcryptModule {}
