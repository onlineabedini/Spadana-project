import { PrismaClient } from '@prisma/client';
import { Logger } from '../utils/Logger';

export abstract class BaseService {
  protected prisma: PrismaClient;
  protected logger: Logger;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
    this.logger = new Logger();
  }

  protected async executeTransaction<T>(
    operation: () => Promise<T>
  ): Promise<T> {
    try {
      return await this.prisma.$transaction(async () => operation());
    } catch (error) {
      this.logger.error('Transaction failed:', error);
      throw error;
    }
  }

  protected logInfo(message: string, meta?: unknown): void {
    this.logger.info(message, meta);
  }

  protected logError(message: string, meta?: unknown): void {
    this.logger.error(message, meta);
  }

  protected logWarn(message: string, meta?: unknown): void {
    this.logger.warn(message, meta);
  }

  protected logDebug(message: string, meta?: unknown): void {
    this.logger.debug(message, meta);
  }
}
