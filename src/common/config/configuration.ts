// 1. src/config/configuration.ts
import { registerAs } from '@nestjs/config';

export default registerAs('config', () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  app: {
    port: parseInt(process.env.PORT || '3000'),
    name: process.env.APP_NAME || 'MyApp',
    debug: process.env.DEBUG === 'true',
  },
  database: {
    url: process.env.PUBLIC_DATABASE_URL,
    logging: process.env.DB_LOGGING === 'true',
  },
  jwt: {
    secret: process.env.AT_SECRET,
    expiresIn: process.env.AT_SECRET_expiresIn || '7d',
  },
  mail: {
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT || '587'),
    user: process.env.MAIL_USER,
    password: process.env.MAIL_PASSWORD,
    from: process.env.MAIL_FROM,
  },
  cors: {
    enabled: process.env.CORS_ENABLED === 'true',
    origin: process.env.CORS_ORIGIN?.split(',') || '*',
  },
}));
