import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import { JwtPayloadHtml } from '../auth/jwtPayloadHtml.type';

export const GetCurrentHtmlOtpUserInfo = createParamDecorator(
  (data: keyof JwtPayloadHtml | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();
    if (!data) return request.user;
    return request.user[data];
  },
);
