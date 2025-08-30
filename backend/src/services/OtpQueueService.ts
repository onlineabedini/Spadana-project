import { Queue, Worker, Job } from 'bullmq';
import { Logger } from '../utils/Logger';
import { OtpService } from './OtpService';
import { OtpType } from '@prisma/client';
import { redisConfig, queueConfig } from '../config/redis';

export interface OtpJobData {
  identifier: string;
  type: OtpType;
  userId?: number;
}

export class OtpQueueService {
  private otpQueue: Queue<OtpJobData>;
  private worker: Worker<OtpJobData>;
  private logger: Logger;
  private otpService: OtpService;

  constructor(otpService: OtpService) {
    this.logger = new Logger();
    this.otpService = otpService;

    try {
      this.otpQueue = new Queue<OtpJobData>('otp-queue', {
        connection: redisConfig,
        defaultJobOptions: queueConfig.defaultJobOptions,
      });

      this.worker = new Worker<OtpJobData>(
        'otp-queue',
        async (job: Job<OtpJobData>) => {
          try {
            this.logger.info(
              `Processing OTP job (${job.name}) for ${job.data.type} ${job.data.identifier}`
            );

            // Handle different job types
            if (job.name === 'send-otp' || job.name === 'resend-otp') {
              // Do NOT enqueue inside here
              await this.otpService.generateOtpDirectly(
                job.data.identifier,
                job.data.type
              );
            } else {
              throw new Error(`Unknown job type: ${job.name}`);
            }

            this.logger.info(
              `OTP job completed for ${job.data.type} ${job.data.identifier}`
            );
          } catch (error) {
            this.logger.error(
              `OTP job failed for ${job.data.type} ${job.data.identifier}:`,
              error
            );
            throw error;
          }
        },
        {
          connection: redisConfig,
          concurrency: 5,
        }
      );

      this.worker.on('completed', (job) => {
        this.logger.info(`OTP job ${job.id} completed successfully`);
      });

      this.worker.on('failed', (job, err) => {
        this.logger.error(`OTP job ${job?.id} failed:`, err);
      });

      this.worker.on('error', (err) => {
        this.logger.error('OTP worker error:', err);
      });

      this.logger.info('OTP Queue Service initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize OTP Queue Service:', error);
      throw error;
    }
  }

  public async addOtpJob(data: OtpJobData, delay?: number): Promise<void> {
    try {
      const jobOptions: any = {
        ...queueConfig.defaultJobOptions,
      };

      if (delay) {
        jobOptions.delay = delay;
      }

      await this.otpQueue.add('send-otp', data, jobOptions);
      this.logger.info(
        `OTP job added to queue for ${data.type} ${data.identifier}`
      );
    } catch (error) {
      this.logger.error('Failed to add OTP job to queue:', error);
      throw error;
    }
  }

  public async addResendOtpJob(
    data: OtpJobData,
    delay: number = 60000
  ): Promise<void> {
    try {
      await this.otpQueue.add('resend-otp', data, {
        delay,
        attempts: 2,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
      });
      this.logger.info(
        `Resend OTP job added to queue for ${data.type} ${data.identifier}`
      );
    } catch (error) {
      this.logger.error('Failed to add resend OTP job to queue:', error);
      throw error;
    }
  }

  public async getQueueStatus(): Promise<{
    waiting: number;
    active: number;
    completed: number;
    failed: number;
  }> {
    try {
      const [waiting, active, completed, failed] = await Promise.all([
        this.otpQueue.getWaiting(),
        this.otpQueue.getActive(),
        this.otpQueue.getCompleted(),
        this.otpQueue.getFailed(),
      ]);

      return {
        waiting: waiting.length,
        active: active.length,
        completed: completed.length,
        failed: failed.length,
      };
    } catch (error) {
      this.logger.error('Failed to get queue status:', error);
      throw error;
    }
  }

  public async close(): Promise<void> {
    try {
      await this.worker.close();
      await this.otpQueue.close();
      this.logger.info('OTP Queue Service closed');
    } catch (error) {
      this.logger.error('Failed to close OTP Queue Service:', error);
    }
  }
}
