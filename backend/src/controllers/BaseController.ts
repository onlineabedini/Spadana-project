import { Request, Response } from 'express';
import { z } from 'zod';
import { Logger } from '../utils/Logger';

export abstract class BaseController {
  protected logger: Logger;

  constructor() {
    this.logger = new Logger();
  }

  protected sendSuccess(
    res: Response,
    data: unknown,
    statusCode: number = 200
  ): void {
    // Send successful response.
    res.status(statusCode).json({
      success: true,
      data,
    });
  }

  protected sendError(
    res: Response,
    message: string,
    statusCode: number = 400
  ): void {
    // Send error response.
    res.status(statusCode).json({
      success: false,
      error: message,
    });
  }

  protected validateRequest<T>(req: Request, schema: z.ZodSchema<T>): T {
    // Validate request body using Zod schema.
    try {
      return schema.parse(req.body);
    } catch (error) {
      throw new Error('Invalid request data');
    }
  }
}
