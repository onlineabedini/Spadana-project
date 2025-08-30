import { PrismaClient, OtpType } from '@prisma/client';
import { AppError } from '../utils/ErrorHandler';
import { BaseService } from './BaseService';
import { SmsService } from './SmsService';
import { MailerService } from './MailerService';
import { config } from '../config';

export interface Otp {
  id: number;
  identifier: string;
  type: OtpType;
  code: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface IOtpService {
  generateOtp(identifier: string, type: OtpType): Promise<Otp>;
  generateOtpDirectly(identifier: string, type: OtpType): Promise<Otp>;
  verifyOtp(identifier: string, type: OtpType, code: string): Promise<boolean>;
  resendOtp(identifier: string, type: OtpType): Promise<Otp>;
  cleanupExpiredOtps(): Promise<void>;
  assertResendAllowed(identifier: string, type: OtpType): Promise<void>;
}

export class OtpService extends BaseService implements IOtpService {
  private readonly OTP_EXPIRY_MINUTES = 10;
  private smsService: SmsService;
  private mailerService: MailerService;

  constructor(
    prisma: PrismaClient,
    smsService: SmsService,
    mailerService: MailerService
  ) {
    super(prisma);
    this.smsService = smsService;
    this.mailerService = mailerService;
  }

  /**
   * NOTE: This method generates + sends the OTP immediately.
   * When using the queue, your controllers should enqueue
   * and the worker will call generateOtpDirectly().
   */
  public async generateOtp(identifier: string, type: OtpType): Promise<Otp> {
    try {
      await this.cleanupExpiredOtps();

      const code = this.generateRandomCode();
      const expiresAt = new Date(
        Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000
      );

      await this.prisma.otp.deleteMany({
        where: { identifier, type },
      });

      const otp = await this.prisma.otp.create({
        data: {
          identifier,
          type,
          code,
          expiresAt,
        },
      });

      await this.sendOtp(otp);

      this.logInfo(`OTP generated for ${type} ${identifier}`);
      return otp;
    } catch (error) {
      this.logError('Failed to generate OTP:', error);
      throw error;
    }
  }

  /**
   * Called by the queue worker — does NOT enqueue anything.
   */
  public async generateOtpDirectly(
    identifier: string,
    type: OtpType
  ): Promise<Otp> {
    try {
      await this.cleanupExpiredOtps();

      const code = this.generateRandomCode();
      const expiresAt = new Date(
        Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000
      );

      await this.prisma.otp.deleteMany({
        where: { identifier, type },
      });

      const otp = await this.prisma.otp.create({
        data: {
          identifier,
          type,
          code,
          expiresAt,
        },
      });

      await this.sendOtp(otp);

      this.logInfo(`OTP generated and sent directly for ${type} ${identifier}`);
      return otp;
    } catch (error) {
      this.logError('Failed to generate OTP directly:', error);
      throw error;
    }
  }

  public async verifyOtp(
    identifier: string,
    type: OtpType,
    code: string
  ): Promise<boolean> {
    try {
      const otp = await this.prisma.otp.findFirst({
        where: {
          identifier,
          type,
          code,
          expiresAt: { gt: new Date() },
        },
      });

      if (!otp) {
        return false;
      }

      await this.prisma.otp.delete({
        where: { id: otp.id },
      });

      this.logInfo(`OTP verified for ${type} ${identifier}`);
      return true;
    } catch (error) {
      this.logError('Failed to verify OTP:', error);
      throw error;
    }
  }

  /**
   * Extracted so controllers can check throttle BEFORE enqueueing.
   */
  public async assertResendAllowed(
    identifier: string,
    type: OtpType
  ): Promise<void> {
    const windowStart = new Date(
      Date.now() - config.otpResendWindowMin * 60 * 1000
    );

    const recentCount = await this.prisma.otp.count({
      where: {
        identifier,
        type,
        createdAt: { gt: windowStart },
      },
    });

    if (recentCount >= config.otpResendLimit) {
      throw new AppError(429, 'Too many requests. Please wait 10 minutes.');
    }
  }

  /**
   * Kept for any places that still call resend directly (non-queued paths).
   */
  public async resendOtp(identifier: string, type: OtpType): Promise<Otp> {
    try {
      await this.assertResendAllowed(identifier, type);
      return await this.generateOtp(identifier, type);
    } catch (error) {
      this.logError('Failed to resend OTP:', error);
      throw error;
    }
  }

  public async cleanupExpiredOtps(): Promise<void> {
    try {
      await this.prisma.otp.deleteMany({
        where: {
          expiresAt: { lt: new Date() },
        },
      });
    } catch (error) {
      this.logError('Failed to cleanup expired OTPs:', error);
    }
  }

  private generateRandomCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private async sendOtp(otp: Otp): Promise<void> {
    if (otp.type === 'SMS') {
      await this.smsService.sendOtpSms(otp.identifier, otp.code);
    } else {
      await this.mailerService.sendOtpEmail(otp.identifier, otp.code);
    }
  }
}
