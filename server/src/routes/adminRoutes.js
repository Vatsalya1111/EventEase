import express from 'express';
import * as registrationController from '../controllers/registrationController.js';
import * as analyticsController from '../controllers/analyticsController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  validateObjectId,
  validateRegistrationStatus,
} from '../middleware/validate.js';

const router = express.Router();

// Admin protection for all routes in this router
router.use(authenticate, authorize('admin'));

// Analytics endpoints
router.get('/analytics/overview', analyticsController.getOverview);
router.get('/analytics/registrations', analyticsController.getRegistrationTrends);
router.get('/analytics/categories', analyticsController.getCategoryDistribution);

// Registrations management
router.get('/events/:id/registrations', validateObjectId('id'), registrationController.getEventRegistrations);
router.get('/registrations', registrationController.getAllRegistrations);
router.patch(
  '/registrations/:id/status',
  validateObjectId('id'),
  validateRegistrationStatus,
  registrationController.updateRegistrationStatus
);

export default router;
