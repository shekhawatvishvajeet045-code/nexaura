import { Request, Response, NextFunction } from 'express';
import { dashboardService } from './dashboard.service.js';
import { sendSuccess } from '../../utils/response.js';

export class DashboardController {
  /**
   * GET /api/dashboard/stats — Global network statistics
   */
  async getStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await dashboardService.getStats();
      sendSuccess(res, stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/dashboard/trends — Time-series data for charts
   */
  async getTrends(req: Request, res: Response, next: NextFunction) {
    try {
      const days = req.query.days ? Number(req.query.days) : 7;
      const trends = await dashboardService.getTrends(days);
      sendSuccess(res, trends);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/dashboard/heatmap — Geo-clustered data for map
   */
  async getHeatmap(_req: Request, res: Response, next: NextFunction) {
    try {
      const heatmap = await dashboardService.getHeatmap();
      sendSuccess(res, heatmap);
    } catch (error) {
      next(error);
    }
  }
}

export const dashboardController = new DashboardController();
