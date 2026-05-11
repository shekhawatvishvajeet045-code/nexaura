import { Router } from 'express';
import { dashboardController } from './dashboard.controller.js';

const router = Router();

// Dashboard routes are public (read-only aggregated data)
router.get('/stats', dashboardController.getStats);
router.get('/trends', dashboardController.getTrends);
router.get('/heatmap', dashboardController.getHeatmap);

export default router;
