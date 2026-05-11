import { Router } from 'express';
import { marketplaceController } from './marketplace.controller.js';
import { authMiddleware } from '../../middleware/auth.js';
import { apiKeyMiddleware } from '../../middleware/apiKey.js';

const router = Router();

// Key management (JWT auth required)
router.post('/keys', authMiddleware, marketplaceController.generateKey);
router.get('/keys', authMiddleware, marketplaceController.listKeys);
router.delete('/keys/:id', authMiddleware, marketplaceController.revokeKey);

// Usage stats (JWT auth required)
router.get('/usage', authMiddleware, marketplaceController.getUsage);

// Data access (API key required)
router.get('/data', apiKeyMiddleware, marketplaceController.queryData);

export default router;
