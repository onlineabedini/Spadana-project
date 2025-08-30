import { Logger } from '../utils/Logger';

export class SmsService {
  private logger: Logger;

  constructor() {
    this.logger = new Logger();
  }

  public async sendSms(to: string, message: string): Promise<void> {
    // Log the SMS instead of sending.
    this.logger.info(`Sending SMS to ${to}: ${message}`);
  }

  public async sendOtpSms(to: string, code: string): Promise<void> {
    // Send OTP via SMS (logged for testing).
    const message = `Your OTP code is ${code}`;
    await this.sendSms(to, message);

    // Log the OTP code clearly for testing
    console.log(`\n📱 SMS OTP for ${to}: ${code}\n`);
    this.logger.info(`SMS OTP sent to ${to}: ${code}`);
  }
}
