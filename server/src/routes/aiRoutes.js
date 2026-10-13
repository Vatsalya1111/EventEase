import express from 'express';
import * as aiController from '../controllers/aiController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { validateAiPrompt } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/generate-description',
  authenticate,
  authorize('admin'),
  aiLimiter,
  validateAiPrompt,
  aiController.generateDescription
);

export default router;
