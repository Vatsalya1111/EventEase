import express from 'express';
import * as registrationController from '../controllers/registrationController.js';
import { authenticate } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

// Get current student's registrations
router.get('/my', authenticate, registrationController.getMyRegistrations);

// Cancel a registration
router.delete('/:id', authenticate, validateObjectId('id'), registrationController.cancelRegistration);

export default router;
