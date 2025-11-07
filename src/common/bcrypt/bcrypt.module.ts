/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { BcryptService } from './bcrypt.service';
import { ConfigService } from '@nestjs/config';

@Module({
  providers: [BcryptService, ConfigService],
  exports: [BcryptService, ConfigService],
  imports: [],
})
export class BcryptModule {}
