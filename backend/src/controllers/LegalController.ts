import { Request, Response, NextFunction } from 'express';
import { BaseController } from './BaseController';
import { ConsentService } from '../services/ConsentService';
import { ValidationService } from '../utils/ValidationService';

export class LegalController extends BaseController {
  private consentService: ConsentService;
  private validationService: ValidationService;

  constructor(consentService: ConsentService) {
    super();
    this.consentService = consentService;
    this.validationService = ValidationService.getInstance();
  }

  public getTerms = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      // Get current terms.
      const terms = this.consentService.getTerms();
      this.sendSuccess(res, terms);
    } catch (error) {
      this.logger.error('Failed to get terms:', error);
      next(error);
    }
  };

  public postConsent = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      // Validate request data.
      const data = this.validationService.validateConsent(req.body);

      // Get IP address from request or use provided one
      const ip = data.ip || req.ip || req.connection.remoteAddress || 'unknown';

      // Record consent.
      await this.consentService.recordConsent(data.userId, ip);

      this.sendSuccess(res, { message: 'Consent recorded' });
    } catch (error) {
      this.logger.error('Failed to post consent:', error);
      next(error);
    }
  };
}
