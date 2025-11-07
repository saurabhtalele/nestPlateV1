import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class BullBoardInjectLogoutMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const originalSend = res.send;

    res.send = function (data: any): Response {
      if (
        typeof data === 'string' &&
        data.includes('</head>') &&
        !req.path.includes('/logout') &&
        !req.path.startsWith('/api/')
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
                
                btn.onmouseover = function() { this.style.backgroundColor = '#c82333'; };
                btn.onmouseout = function() { this.style.backgroundColor = '#dc3545'; };
                btn.onclick = function() { window.location.href = '/api/queues/logout'; };
                
                document.body.appendChild(btn);
              }
              
              if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', addLogoutButton);
              } else {
                addLogoutButton();
              }
              
              const observer = new MutationObserver(() => {
                if (!document.getElementById('custom-logout-btn')) {
                  addLogoutButton();
                }
              });
              observer.observe(document.body, { childList: true, subtree: false });
            })();
          </script>
        `;
        data = data.replace('</head>', `${logoutScript}</head>`);
      }
      return originalSend.call(this, data);
    };

    next();
  }
}
