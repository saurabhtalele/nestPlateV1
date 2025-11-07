import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { GoogleStrategy } from './strategies/google.strategy';
import { JwtModule } from '@nestjs/jwt';
import { BcryptService } from 'src/common/bcrypt/bcrypt.service';
import { LookupModule } from '../lookup/lookup.module';
import { GoogleAuthService } from './googleAuthService';
import { SessionSerializer } from './utils/serialize.user';
import { AtStrategy } from './strategies/at.strategy';

@Module({
  imports: [LookupModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    AuthService,
    GoogleAuthService,
    GoogleStrategy,
    BcryptService,
    SessionSerializer,
    AtStrategy,
  ],
})
export class AuthModule {}
