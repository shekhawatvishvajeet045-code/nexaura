import { Router } from 'express';
import { authController } from './auth.controller.js';
import { authMiddleware } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import { authLimiter } from '../../middleware/rateLimiter.js';
import { registerSchema, loginSchema, updateProfileSchema } from './auth.schema.js';

const router = Router();

// Public routes (rate limited)
router.post('/register', authLimiter, validateRequest(registerSchema), authController.register);
router.post('/login', authLimiter, validateRequest(loginSchema), authController.login);
router.post('/refresh', authLimiter, authController.refreshToken);

// Protected routes
router.get('/profile', authMiddleware, authController.getProfile);
router.patch('/profile', authMiddleware, validateRequest(updateProfileSchema), authController.updateProfile);

export default router;
