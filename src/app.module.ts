import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from './common/config/configuration';
import { validateConfig } from './common/config/config-validation';
import { CommonModule } from './common/common.module';
import { LoggerModule } from './common/logger/logger.module';
import { QueueModule } from './queue/queue.module';
import { APP_GUARD } from '@nestjs/core';
import { AtGuard } from './common/guards';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
import { TenantMiddleware } from './common/middleware/tenant.middleware';
import { JwtModule } from '@nestjs/jwt';
import { BullBoardModule } from '@bull-board/nestjs';
import { ExpressAdapter } from '@bull-board/express';
import basicAuth from 'express-basic-auth';
import { Request, Response, NextFunction } from 'express';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.${process.env.NODE_ENV}`],
      load: [configuration],
      validate: validateConfig,
      expandVariables: true,
    }),

    BullBoardModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const username = configService.get<string>('BULL_BOARD_USERNAME');
        const password = configService.get<string>('BULL_BOARD_PASSWORD');

        if (!username || !password) {
          throw new Error(
            'Bull Board credentials are not defined in environment variables.',
          );
        }

        // Logout middleware
        const logoutMiddleware = (
          req: Request,
          res: Response,
          next: NextFunction,
        ) => {
          if (req.path === '/api/queues/logout') {
            // Updated to match your new URL
            res.set('WWW-Authenticate', 'Basic realm="Bull Board"');
            res.status(401).send(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Logged Out</title>
              <style>
                body {
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  height: 100vh;
                  margin: 0;
                  background-color: #f5f5f5;
                }
                .logout-container {
                  text-align: center;
                  padding: 40px;
                  background: white;
                  border-radius: 8px;
                  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                .logout-container h1 {
                  color: #333;
                  margin-bottom: 20px;
                }
                .logout-container p {
                  color: #666;
                  margin-bottom: 30px;
                }
                .logout-container a {
                  display: inline-block;
                  padding: 12px 24px;
                  background-color: #007bff;
                  color: white;
                  text-decoration: none;
                  border-radius: 4px;
                  transition: background-color 0.3s;
                }
                .logout-container a:hover {
                  background-color: #0056b3;
                }
              </style>
            </head>
            <body>
              <div class="logout-container">
                <h1>✓ Logged Out Successfully</h1>
                <p>You have been logged out of Bull Board.</p>
                <a href="/queues">Login Again</a>
              </div>
            </body>
          </html>
        `);
            return;
          }
          next();
        };

        // Inject logout button script
        const injectLogoutScript = (
          req: Request,
          res: Response,
          next: NextFunction,
        ) => {
          const originalSend = res.send;

          res.send = function (data: any): Response {
            if (
              typeof data === 'string' &&
              data.includes('</head>') &&
              !req.path.includes('/logout')
            ) {
              const logoutScript = `
            <script>
              (function() {
                if (document.getElementById('custom-logout-btn')) return;
                
                function addLogoutButton() {
                  const btn = document.createElement('button');
                  btn.id = 'custom-logout-btn';
                  btn.innerHTML = '🚪 Logout';
                  btn.style.cssText = \`
                    position: fixed;
                    bottom: 20px;
                    left: 20px;
                    padding: 10px 20px;
                    background-color: #dc3545;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 14px;
                    font-weight: 500;
                    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                    z-index: 999999;
                    transition: background-color 0.3s;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                  \`;
                  
                  btn.onmouseover = function() {
                    this.style.backgroundColor = '#c82333';
                  };
                  
                  btn.onmouseout = function() {
                    this.style.backgroundColor = '#dc3545';
                  };
                  
                  btn.onclick = function() {
                    window.location.href = '/api/queues/logout';
                  };
                  
                  document.body.appendChild(btn);
                }
                
                if (document.readyState === 'loading') {
                  document.addEventListener('DOMContentLoaded', addLogoutButton);
                } else {
                  addLogoutButton();
                }
                
                // Re-add button if page content changes (for SPA behavior)
                const observer = new MutationObserver(function() {
                  if (!document.getElementById('custom-logout-btn')) {
                    addLogoutButton();
                  }
                });
                
                observer.observe(document.body, {
                  childList: true,
                  subtree: false
                });
              })();
            </script>
          `;
              data = data.replace('</head>', `${logoutScript}</head>`);
            }
            return originalSend.call(this, data);
          };

          next();
        };

        return {
          route: '/queues',
          adapter: ExpressAdapter,
          middleware: [
            logoutMiddleware,
            basicAuth({
              challenge: true,
              users: {
                [username]: password,
              },
            }),
            injectLogoutScript,
          ],
        };
      },
    }),
    JwtModule.register({}),
    PrismaModule,
    LoggerModule,
    CommonModule,
    AuthModule,
    UserModule,
    QueueModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AtGuard,
    },
  ],
})
export class AppModule {
  //add a middleware on all routes///
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}
