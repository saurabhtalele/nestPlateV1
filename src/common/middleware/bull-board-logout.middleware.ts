import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class BullBoardLogoutMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (req.path === '/api/queues/logout') {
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
  }
}
