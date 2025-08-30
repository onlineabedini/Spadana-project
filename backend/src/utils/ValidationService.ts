import { z } from 'zod';

export class ValidationService {
  private static instance: ValidationService;

  private readonly registerSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    mobile: z.string().regex(/^09\d{9}$/),
    password: z.string().min(8),
    captcha: z.object({ question: z.string(), answer: z.string() }),
  });

  private readonly verifyOtpSchema = z.object({
    identifier: z.string(),
    code: z.string().length(6, 'Code must be 6 digits'),
    type: z.enum(['SMS', 'EMAIL']),
  });

  private readonly resendSchema = z.object({
    identifier: z.string(),
    type: z.enum(['SMS', 'EMAIL']),
    captcha: z.object({ question: z.string(), answer: z.string() }),
  });

  private readonly consentSchema = z.object({
    userId: z.number(),
    version: z.string(),
    ip: z.string().optional(),
  });

  private constructor() {}

  public static getInstance(): ValidationService {
    if (!ValidationService.instance) {
      ValidationService.instance = new ValidationService();
    }
    return ValidationService.instance;
  }

  public validateRegister(data: unknown): z.infer<typeof this.registerSchema> {
    return this.registerSchema.parse(data);
  }

  public validateOtp(data: unknown): z.infer<typeof this.verifyOtpSchema> {
    return this.verifyOtpSchema.parse(data);
  }

  public validateConsent(data: unknown): z.infer<typeof this.consentSchema> {
    return this.consentSchema.parse(data);
  }

  public validateResend(data: unknown): z.infer<typeof this.resendSchema> {
    return this.resendSchema.parse(data);
  }

  public getRegisterSchema() {
    return this.registerSchema;
  }

  public getVerifyOtpSchema() {
    return this.verifyOtpSchema;
  }

  public getConsentSchema() {
    return this.consentSchema;
  }
}
