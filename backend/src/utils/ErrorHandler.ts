import { Request, Response, NextFunction } from 'express';
import { Logger } from './Logger';

export class AppError extends Error {
  public statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export class ErrorHandler {
  private logger: Logger;

  constructor() {
    this.logger = new Logger();
  }

  public handle(
    err: Error | AppError,
    req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
  ): void {
    // Handle and log errors.
    const status = 'statusCode' in err ? err.statusCode : 500;
    const message = err.message || 'Internal server error';

    this.logger.error(`${req.method} ${req.url} - ${status} - ${message}`, {
      stack: err.stack,
    });

    res.status(status).json({ error: message });
  }

  public createAppError(statusCode: number, message: string): AppError {
    return new AppError(statusCode, message);
  }
}
