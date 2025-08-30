import { Router } from 'express';
import { ServiceContainer } from '../core/ServiceContainer';
import { ValidationService } from '../utils/ValidationService';

const router = Router();
const serviceContainer = ServiceContainer.getInstance();
const legalController = serviceContainer.getLegalController();
const validationService = ValidationService.getInstance();

// Get terms and conditions.
router.get('/terms', legalController.getTerms);

// Record user consent with validation.
router.post(
  '/consents',
  (req, res, next) => {
    try {
      validationService.validateConsent(req.body);
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error:
          error instanceof Error ? error.message : 'Unknown validation error',
      });
    }
  },
  legalController.postConsent
);

export default router;
