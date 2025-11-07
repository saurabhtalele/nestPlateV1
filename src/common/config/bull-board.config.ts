import { ConfigService } from '@nestjs/config';

import { ExpressAdapter } from '@bull-board/express';
import basicAuth from 'express-basic-auth';
export const bullBoardConfigFactory = async (configService: ConfigService) => {
  const username = configService.get<string>('BULL_BOARD_USERNAME');
  const password = configService.get<string>('BULL_BOARD_PASSWORD');

  if (!username || !password) {
    throw new Error(
      'Bull Board credentials are not defined in environment variables.',
    );
  }

  return {
    route: '/queues',
    adapter: ExpressAdapter,
    middleware: [
      basicAuth({
        challenge: true,
        users: {
          [username]: password,
        },
      }),
    ],
  };
};
