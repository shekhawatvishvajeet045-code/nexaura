import { Router } from 'express';
import { sensorController } from './sensors.controller.js';
import { authMiddleware } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import { dataSubmissionLimiter } from '../../middleware/rateLimiter.js';
import { submitDataSchema, registerDeviceSchema, queryDataSchema, nearbyQuerySchema } from './sensors.schema.js';

const router = Router();

// All sensor routes require authentication
router.use(authMiddleware);

// Data submission (rate limited)
router.post('/data', dataSubmissionLimiter, validateRequest(submitDataSchema), sensorController.submitData);

// Data queries
router.get('/data', validateRequest(queryDataSchema, 'query'), sensorController.queryData);
router.get('/data/:id', sensorController.getDataById);

// Nearby data
router.get('/nearby', validateRequest(nearbyQuerySchema, 'query'), sensorController.getNearbyData);

// Device management
router.post('/devices', validateRequest(registerDeviceSchema), sensorController.registerDevice);
router.get('/devices', sensorController.getUserDevices);

export default router;
