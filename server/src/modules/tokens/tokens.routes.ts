import { Router } from 'express';
import { tokenController } from './tokens.controller.js';
import { authMiddleware } from '../../middleware/auth.js';

const router = Router();

// All token routes require authentication (except leaderboard)
router.get('/leaderboard', tokenController.getLeaderboard);

router.use(authMiddleware);
router.get('/balance', tokenController.getBalance);
router.get('/transactions', tokenController.getTransactions);

export default router;
