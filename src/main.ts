import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { ResponseTransformInterceptor } from './common/interceptors/response-transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { CustomLoggerService } from './common/logger/logger.service';

declare const module: any;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const port = configService.get('config.app.port');
  const nodeEnv = configService.get('config.nodeEnv');
  const appName = configService.get('config.app.name');
  const debug = configService.get('config.app.debug');
  const corsEnabled = configService.get('config.cors.enabled');
  const corsOrigin = configService.get('config.cors.origin');

  app.setGlobalPrefix('api');

  // Use custom logger
  const logger = new CustomLoggerService();
  logger.setContext('Bootstrap');
  app.useLogger(logger);

  // Enable CORS
  if (corsEnabled) {
    app.enableCors({
      origin: corsOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });
  }

  // Swagger Configuration
  const swaggerConfig = new DocumentBuilder()
    .setTitle(`workflow API Documentation`)
    .setDescription(
      'Interactive API documentation. Use the Authorize button to add your JWT token.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT token',
      },
      'bearer',
    )
    .addTag('Health', 'System health check endpoints')
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Users', 'User management endpoints')
    .addTag('Products', 'Product management endpoints')
    .setContact('API Support', 'https://example.com', 'support@example.com')
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .setExternalDoc('API Docs', 'https://example.com/api-docs')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  // Only enable Swagger in development and staging
  if (nodeEnv !== 'production') {
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
        displayOperationId: true,
      },
      customCss: `
        .swagger-ui .topbar { background-color: #1e40af; }
        .swagger-ui .logo__span { color: #1e40af; }
        .swagger-ui .btn.authorize { background-color: #059669; }
      `,
      customfavIcon:
        'https://cdn.jsdelivr.net/npm/@nestjs/serve-static/files/favicon.ico',
    });

    logger.log(
      `📚 Swagger docs available at: http://localhost:${port}/api/docs`,
    );
  }

  // Global exception filter (catches all unhandled exceptions)
  app.useGlobalFilters(new GlobalExceptionFilter()); // FIXED: Removed LoggingInterceptor

  // Global interceptors (order matters: logging first, then response transform)
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new ResponseTransformInterceptor(),
  );

  // ShutDownHook
  const prismaService = app.get(PrismaService);

  // Enable shutdown hooks for graceful shutdown
  prismaService.enableShutdownHooks(app);

  await app.listen(port, () => {
    logger.log(`🚀 ${appName} running on port ${port} [${nodeEnv}]`);
    if (debug) {
      logger.log('🐛 Debug mode enabled');
    }
  });

  if (module.hot) {
    module.hot.accept();
    module.hot.dispose(() => app.close());
  }
}

bootstrap();
