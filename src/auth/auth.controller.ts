import { ConfigService } from '@nestjs/config';
import {
  Controller,
  Get,
  Post,
  HttpStatus,
  UseGuards,
  HttpCode,
  Res,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';

import {
  ApiBearerAuth,
  ApiExcludeEndpoint,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from 'src/common/decorators/public.decorator';
import { AtGuard, BlockAccessGuard, RtGuard } from 'src/common/guards';
import { GetCurrentUser, GetCurrentUserId, Roles } from 'src/common/decorators';

import { GoogleAuthGuard } from 'src/common/guards/google.guard';

import { GlobleRolesGuard } from 'src/common/guards/globle.role.guard';
import { GlobleRoles } from 'src/common/decorators/globle-role.decorator copy';
import { GlobleRole } from 'src/common/constants/GlobleRole.constants';
import { Role } from 'src/common/constants/Role.constants';
import { EitherRolesGuard } from 'src/common/guards/either.roles.guard';

import { TenantGuard } from 'src/common/guards/tenant.guard';
import { DatabaseBinderGuard } from 'src/common/guards/database.binder.guard';
import * as auth from 'src/common/auth';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,

    private readonly configService: ConfigService,
  ) {}

  @ApiOperation({ summary: 'Dont use swagger for this' })
  @Public()
  @Get('google/login')
  @UseGuards(GoogleAuthGuard)
  yelpHandleLogin() {
    return { msg: 'Google Authentication' };
  }

  @ApiOperation({ summary: 'Dont use swagger for this' })
  @Public()
  @UseGuards(GoogleAuthGuard, TenantGuard)
  @Get('google/redirect')
  async yelpHandleRedirect(@Req() req, @Res() res) {
    const jwtToken = await this.authService.signinJwtGoogleMulti(req.user);
    const frontEndDomain = this.configService.get<string>('FrontEnd_Domain');
    return res.redirect(
      `${frontEndDomain}login?jwt-token=${jwtToken?.access_token}&refresh_token=${jwtToken?.refresh_token}`,
    );
  }

  @ApiBearerAuth()
  @UseGuards(AtGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@GetCurrentUserId() userId: number): Promise<boolean> {
    return this.authService.logout(userId);
  }

  @Public()
  @ApiExcludeEndpoint()
  @UseGuards(BlockAccessGuard)
  @ApiBearerAuth()
  @ApiOperation({
    description:
      'Please Use Postman in headers "Authorisation Bearer refreshToken',
  })
  @UseGuards(RtGuard)
  @Post('refresh/apb')
  @HttpCode(HttpStatus.OK)
  refreshTokens(
    @GetCurrentUserId() userId: number,
    @GetCurrentUser('refreshToken') refreshToken: string,
  ): Promise<auth.Tokens> {
    return this.authService.refreshTokens(userId, refreshToken);
  }

  /////

  @ApiBearerAuth()
  @GlobleRoles(GlobleRole.ClientAdmin)
  @UseGuards(GlobleRolesGuard)
  @Get('/clientsInfo')
  @HttpCode(HttpStatus.OK)
  myInfo(@GetCurrentUser() userInfo: auth.JwtPayload) {
    return this.authService.myinfo(userInfo);
  }

  @ApiBearerAuth()
  @Roles(Role.SuperAdmin)
  @GlobleRoles(GlobleRole.GlobleAdmin, GlobleRole.ClientAdmin)
  @UseGuards(EitherRolesGuard, DatabaseBinderGuard)
  @Get('/user/me')
  @HttpCode(HttpStatus.OK)
  userme(@GetCurrentUser() userInfo: auth.JwtPayload) {
    return this.authService.userme(userInfo);
  }
}
