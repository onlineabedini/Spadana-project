import rateLimit, {
  ipKeyGenerator,
  RateLimitRequestHandler,
} from 'express-rate-limit';

export class RateLimitMiddleware {
  private static instance: RateLimitMiddleware;

  private constructor() {}

  public static getInstance(): RateLimitMiddleware {
    if (!RateLimitMiddleware.instance) {
      RateLimitMiddleware.instance = new RateLimitMiddleware();
    }
    return RateLimitMiddleware.instance;
  }

  public createCustomLimiter(
    windowMs: number,
    max: number
  ): RateLimitRequestHandler {
    // Create a custom rate limiter with given window and max requests.
    return rateLimit({
      windowMs,
      max,
      keyGenerator: (req) => ipKeyGenerator(req.ip ?? ''),
      message: `Too many requests. Please wait ${Math.floor(windowMs / 60000)} minutes.`,
      standardHeaders: true,
      legacyHeaders: false,
    });
  }
}
