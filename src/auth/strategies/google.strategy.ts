import { ConfigService } from '@nestjs/config';
import { HttpException, HttpStatus } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-google-oauth20';
import { Injectable } from '@nestjs/common';
import { GoogleAuthService } from '../googleAuthService';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private googleAuthService: GoogleAuthService,
    configService: ConfigService,
  ) {
    const clientID = configService.get<string>('client_id_google');
    const clientSecret = configService.get<string>('clientSecret_google');
    const callbackURL = configService.get<string>('callbackURL_google');

    if (!clientID || !clientSecret || !callbackURL) {
      throw new Error(
        'Google OAuth config missing: client_id_google, clientSecret_google, or callbackURL_google',
      );
    }

    super({
      clientID,
      clientSecret,
      callbackURL,
      scope: ['profile', 'email'],
    });

    console.log(configService.get<string>('callbackURL_google'));
    console.log('🔹 Google Strategy Initialized');
  }

  async validate(accessToken: string, refreshToken: string, profile: Profile) {
    if (!accessToken || !profile || !profile.emails?.[0]?.value) {
      throw new HttpException(
        'Google OAuth profile or email missing',
        HttpStatus.BAD_REQUEST,
      );
    }

    const profileOfUser = {
      email: profile.emails[0].value,
      displayName: profile.name?.givenName || '',
      familyName: profile.name?.familyName || '',
      photo: profile._json.picture || '',
    };

    const user =
      await this.googleAuthService.findOrCreateGoogleUser(profileOfUser);
    return user;
  }
}
