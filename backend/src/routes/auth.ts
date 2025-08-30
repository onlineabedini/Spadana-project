import { Router } from 'express';
import { ServiceContainer } from '../core/ServiceContainer';
import { RateLimitMiddleware } from '../middleware/RateLimitMiddleware';
import { ValidationService } from '../utils/ValidationService';

const router = Router();
const serviceContainer = ServiceContainer.getInstance();
const authController = serviceContainer.getAuthController();
const rateLimitMiddleware = RateLimitMiddleware.getInstance();
const validationService = ValidationService.getInstance();

// Get CAPTCHA question.
router.get('/captcha', authController.getCaptcha);

// Register new user with validation middleware.
router.post(
  '/register',
  (req, res, next) => {
    try {
      validationService.validateRegister(req.body);
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error:
          error instanceof Error ? error.message : 'Unknown validation error',
      });
    }
  },
  authController.register
);

// Verify OTP with validation.
router.post(
  '/verify',
  (req, res, next) => {
    try {
      validationService.validateOtp(req.body);
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error:
          error instanceof Error ? error.message : 'Unknown validation error',
      });
    }
  },
  authController.verify
);

// Resend OTP with rate limiting (3 per 10 mins) and validation.
router.post(
  '/resend',
  rateLimitMiddleware.createCustomLimiter(10 * 60 * 1000, 3),
  (req, res, next) => {
    try {
      validationService.validateResend(req.body);
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error:
          error instanceof Error ? error.message : 'Unknown validation error',
      });
    }
  },
  authController.resend
);

// Send OTP for verification step with validation.
router.post(
  '/send-otp',
  rateLimitMiddleware.createCustomLimiter(10 * 60 * 1000, 10),
  (req, res, next) => {
    try {
      if (!req.body.identifier || !req.body.type) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          error: 'Identifier and type are required',
        });
      }
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error:
          error instanceof Error ? error.message : 'Unknown validation error',
      });
    }
  },
  authController.sendOtp
);

export default router;
