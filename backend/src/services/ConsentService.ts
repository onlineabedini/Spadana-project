import { PrismaClient } from '@prisma/client';
import { BaseService } from './BaseService';
import * as fs from 'fs';
import * as path from 'path';

export interface IConsentService {
  getTerms(): { version: string; text: string };
  recordConsent(userId: number, ip: string): Promise<void>;
}

export class ConsentService extends BaseService implements IConsentService {
  private data: any;

  constructor(prisma: PrismaClient) {
    super(prisma);
    this.loadData();
  }

  private loadData(): void {
    try {
      const dataPath = path.join(__dirname, '../../data.json');
      const rawData = fs.readFileSync(dataPath, 'utf8');
      this.data = JSON.parse(rawData);
    } catch (error) {
      this.logError('Failed to load data.json:', error);
      // Fallback to default values
      this.data = {
        consent: {
          version: '1.0',
          text: 'Default terms and conditions',
        },
      };
    }
  }

  public getTerms(): { version: string; text: string } {
    return {
      version: this.data.consent.version,
      text: this.data.consent.text,
    };
  }

  public async recordConsent(userId: number, ip: string): Promise<void> {
    try {
      // Record consent in database.
      await this.prisma.consent.create({
        data: {
          userId,
          version: this.data.consent.version,
          ip,
        },
      });
      this.logInfo(`Consent recorded for user: ${userId} from IP: ${ip}`);
    } catch (error) {
      this.logError('Failed to record consent:', error);
      throw error;
    }
  }
}
