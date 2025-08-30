import { UserService } from '../services/UserService';
import { OtpService } from '../services/OtpService';
import { CaptchaService } from '../services/CaptchaService';
import { ConsentService } from '../services/ConsentService';
import { SmsService } from '../services/SmsService';
import { MailerService } from '../services/MailerService';
import { OtpQueueService } from '../services/OtpQueueService';
import { AuthController } from '../controllers/AuthController';
import { LegalController } from '../controllers/LegalController';
import { DatabaseManager } from './DatabaseManager';

export class ServiceContainer {
  private static instance: ServiceContainer;

  private databaseManager: DatabaseManager;

  // services
  private userService!: UserService;
  private otpService!: OtpService;
  private captchaService!: CaptchaService;
  private consentService!: ConsentService;
  private smsService!: SmsService;
  private mailerService!: MailerService;
  private otpQueueService!: OtpQueueService;

  // controllers
  private authController!: AuthController;
  private legalController!: LegalController;

  private shuttingDown = false;

  private constructor() {
    this.databaseManager = new DatabaseManager();
    this.initializeServices();
    this.setupProcessSignalHandlers();
  }

  public static getInstance(): ServiceContainer {
    if (!ServiceContainer.instance) {
      ServiceContainer.instance = new ServiceContainer();
    }
    return ServiceContainer.instance;
  }

  private initializeServices(): void {
    try {
      const prisma = this.databaseManager.getPrisma();

      // Core services
      this.smsService = new SmsService();
      this.mailerService = new MailerService();
      this.userService = new UserService(prisma);

      this.otpService = new OtpService(
        prisma,
        this.smsService,
        this.mailerService
      );

      // Queue (worker lives in this process)
      this.otpQueueService = new OtpQueueService(this.otpService);

      this.captchaService = new CaptchaService();
      this.consentService = new ConsentService(prisma);

      // Controllers (inject queue so endpoints can enqueue jobs)
      this.authController = new AuthController(
        this.userService,
        this.otpService,
        this.captchaService,
        this.otpQueueService
      );
      this.legalController = new LegalController(this.consentService);

      console.log('[ServiceContainer] All services initialized successfully');
    } catch (error) {
      console.error('[ServiceContainer] Failed to initialize services:', error);
      throw error;
    }
  }

  private setupProcessSignalHandlers(): void {
    const handle = async (signal: string) => {
      if (this.shuttingDown) return;
      this.shuttingDown = true;
      try {
        await this.cleanup();
      } catch (err) {
        // Avoid depending on app logger here
        console.error(`[ServiceContainer] Cleanup failed on ${signal}:`, err);
      } finally {
        process.exit(0);
      }
    };

    process.once('SIGINT', () => handle('SIGINT'));
    process.once('SIGTERM', () => handle('SIGTERM'));
  }

  // getters
  public getDatabaseManager(): DatabaseManager {
    return this.databaseManager;
  }
  public getUserService(): UserService {
    return this.userService;
  }
  public getOtpService(): OtpService {
    return this.otpService;
  }
  public getCaptchaService(): CaptchaService {
    return this.captchaService;
  }
  public getConsentService(): ConsentService {
    return this.consentService;
  }
  public getOtpQueueService(): OtpQueueService {
    return this.otpQueueService;
  }
  public getAuthController(): AuthController {
    return this.authController;
  }
  public getLegalController(): LegalController {
    return this.legalController;
  }

  // lifecycle
  public async initialize(): Promise<void> {
    await this.databaseManager.connect();
  }

  public async cleanup(): Promise<void> {
    // IMPORTANT: close queue/worker first, then DB
    try {
      if (this.otpQueueService) {
        await this.otpQueueService.close();
      }
    } catch (e) {
      console.error('[ServiceContainer] Failed to close OTP Queue:', e);
    }

    try {
      await this.databaseManager.disconnect();
    } catch (e) {
      console.error('[ServiceContainer] Failed to disconnect database:', e);
    }
  }
}
