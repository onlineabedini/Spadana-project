import nodemailer from 'nodemailer';
import { config } from '../config';
import { Logger } from '../utils/Logger';

export class MailerService {
  private transporter: nodemailer.Transporter;
  private logger: Logger;

  constructor() {
    this.logger = new Logger();

    // Check if Gmail credentials are configured
    if (!config.gmailUser || !config.gmailPass) {
      this.logger.warn(
        'Gmail credentials not configured. Email service will not work.'
      );
      return;
    }

    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: config.gmailUser,
        pass: config.gmailPass,
      },
    });
  }

  public async sendEmail(
    to: string,
    subject: string,
    text: string,
    html?: string
  ): Promise<void> {
    try {
      if (!this.transporter) {
        throw new Error(
          'Email service not configured. Please set GMAIL_USER and GMAIL_PASS environment variables.'
        );
      }

      await this.transporter.sendMail({
        from: config.gmailUser,
        to,
        subject,
        text,
        html,
      });
      this.logger.info(`Email sent to ${to}`);
    } catch (error) {
      this.logger.error('Failed to send email:', error);
      throw error;
    }
  }

  public async sendOtpEmail(to: string, code: string): Promise<void> {
    // Send OTP email.
    const subject = 'Your OTP Code';
    const text = `Your OTP code is ${code}`;
    await this.sendEmail(to, subject, text);
  }
}
