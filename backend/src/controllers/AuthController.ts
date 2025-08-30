import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
import { UserService } from '../services/UserService';
import { OtpService } from '../services/OtpService';
import { CaptchaService } from '../services/CaptchaService';
import { ValidationService } from '../utils/ValidationService';
import { OtpQueueService } from '../services/OtpQueueService';
import { OtpType } from '@prisma/client';

export class AuthController extends BaseController {
  private userService: UserService;
  private otpService: OtpService;
  private captchaService: CaptchaService;
  private validationService: ValidationService;
  private otpQueue: OtpQueueService;

  constructor(
    userService: UserService,
    otpService: OtpService,
    captchaService: CaptchaService,
    otpQueue: OtpQueueService
  ) {
    super();
    this.userService = userService;
    this.otpService = otpService;
    this.captchaService = captchaService;
    this.validationService = ValidationService.getInstance();
    this.otpQueue = otpQueue;
  }

  public getCaptcha = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const captcha = this.captchaService.generateCaptcha();
      this.sendSuccess(res, { question: captcha.question });
    } catch (error) {
      this.logger.error('Failed to get CAPTCHA:', error);
      next(error);
    }
  };

  public register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = this.validationService.validateRegister(req.body);

      const isCaptchaValid = this.captchaService.validateCaptcha(
        data.captcha.question,
        data.captcha.answer
      );
      if (!isCaptchaValid) {
        return this.sendError(res, 'Invalid CAPTCHA', 400);
      }

      const existingUser = await this.userService.findExistingUser(
        data.email,
        data.mobile
      );
      if (existingUser) {
        return this.sendError(res, 'User already exists', 409);
      }

      const createdUser = await this.userService.registerUser({
        name: data.name,
        email: data.email,
        mobile: data.mobile,
        password: data.password,
      });

      // Queue email OTP instead of sending inline
      try {
        await this.otpQueue.addOtpJob({
          identifier: data.email,
          type: 'EMAIL',
          userId: createdUser.id,
        });
        this.sendSuccess(
          res,
          {
            message: 'Email verification required',
            userId: createdUser.id,
          },
          200
        );
      } catch (error) {
        this.logger.warn('Failed to enqueue Email OTP:', error);
        return this.sendError(res, 'Failed to queue verification email', 500);
      }
    } catch (error) {
      this.logger.error('Failed to process registration:', error);
      next(error);
    }
  };

  public verify = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = this.validationService.validateOtp(req.body);

      const isValid = await this.otpService.verifyOtp(
        data.identifier,
        data.type,
        data.code
      );
      if (!isValid) {
        return this.sendError(res, 'Invalid or expired OTP', 400);
      }

      this.sendSuccess(res, {
        message: 'Verification successful',
        type: data.type,
        identifier: data.identifier,
      });
    } catch (error) {
      this.logger.error('Failed to verify OTP:', error);
      next(error);
    }
  };

  public resend = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = this.validationService.validateResend(req.body);
      console.log(data.captcha.question, data.captcha.answer);

      const isCaptchaValid = this.captchaService.validateCaptcha(
        data.captcha.question,
        data.captcha.answer
      );
      if (!isCaptchaValid) {
        return this.sendError(res, 'Invalid CAPTCHA', 400);
      }

      // Enforce throttle BEFORE queueing
      try {
        await this.otpService.assertResendAllowed(data.identifier, data.type);
      } catch (throttleError) {
        if (
          throttleError instanceof Error &&
          throttleError.message.includes('Too many requests')
        ) {
          return this.sendError(
            res,
            'Too many resend attempts. Please wait before requesting another OTP.',
            429
          );
        }
        throw throttleError;
      }

      // Add better logging for debugging
      this.logger.info(
        `Adding resend OTP job to queue for ${data.type} ${data.identifier}`
      );

      await this.otpQueue.addResendOtpJob({
        identifier: data.identifier,
        type: data.type as OtpType,
      });

      this.sendSuccess(res, { message: 'OTP resend queued' });
    } catch (error) {
      this.logger.error('Failed to resend OTP:', error);
      next(error);
    }
  };

  public sendOtp = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { identifier, type } = req.body;

      if (!identifier || !type) {
        return this.sendError(res, 'Identifier and type required', 400);
      }

      // Validate OTP type
      if (!['SMS', 'EMAIL'].includes(type)) {
        return this.sendError(
          res,
          'Invalid OTP type. Must be SMS or EMAIL',
          400
        );
      }

      // In development, keep returning the code for easy testing
      if (process.env.NODE_ENV === 'development') {
        this.logger.info(
          `Development mode: generating OTP directly for ${type} ${identifier}`
        );
        const otp = await this.otpService.generateOtpDirectly(
          identifier,
          type as OtpType
        );
        return this.sendSuccess(res, {
          message: `${type} OTP sent (dev)`,
          code: otp.code,
        });
      }

      // Add better logging for production mode
      this.logger.info(
        `Production mode: adding OTP job to queue for ${type} ${identifier}`
      );

      // Queue the OTP job for both SMS and EMAIL
      await this.otpQueue.addOtpJob({
        identifier,
        type: type as OtpType,
      });

      this.sendSuccess(res, { message: `${type} OTP queued` });
    } catch (error) {
      this.logger.error('Failed to send OTP:', error);
      next(error);
    }
  };
}
