import { AuthService } from 'src/auth/auth.service';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from 'src/common/auth';

@Injectable()
export class AtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.get<string>('AT_SECRET'),
    });
  }
  //first resquest will come here and will add payload to request then it will go to roles guard and check its roles and then return true if role is there gaurd return boolean
  async validate(payload: JwtPayload) {
    try {
      // const checkUserInDbOrNot = await this.authService.findUserForAcessToken(
      //   payload,
      // );

      return payload || null;
    } catch (error) {
      throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
    }
  }
}
