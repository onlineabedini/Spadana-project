import helmet from 'helmet';
import cors from 'cors';
import xss from 'xss';
import hpp from 'hpp';
import { Request, Response, NextFunction, RequestHandler } from 'express';
import { config } from '../config';

export class SecurityMiddleware {
  private static instance: SecurityMiddleware;
  private readonly allowedOrigins: string[];

  private constructor() {
    this.allowedOrigins = config.allowedOrigins;
  }

  public static getInstance(): SecurityMiddleware {
    if (!SecurityMiddleware.instance) {
      SecurityMiddleware.instance = new SecurityMiddleware();
    }
    return SecurityMiddleware.instance;
  }

  private createXssMiddleware(): RequestHandler {
    // Middleware to sanitize request body against XSS.
    return (req: Request, _res: Response, next: NextFunction) => {
      if (req.body) {
        req.body = JSON.parse(
          JSON.stringify(req.body),
          (_key: string, value: unknown) => {
            if (typeof value === 'string') {
              return xss(value);
            }
            return value;
          }
        );
      }
      next();
    };
  }

  public getSecurityMiddlewares(): RequestHandler[] {
    // List of security middleware.
    return [
      helmet(),
      cors({ origin: this.allowedOrigins }),
      this.createXssMiddleware(),
      hpp(),
    ];
  }

  public getCorsMiddleware(): RequestHandler {
    return cors({ origin: this.allowedOrigins });
  }

  public getHelmetMiddleware(): RequestHandler {
    return helmet();
  }

  public getHppMiddleware(): RequestHandler {
    return hpp();
  }
}
