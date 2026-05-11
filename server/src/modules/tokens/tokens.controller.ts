import { Request, Response, NextFunction } from 'express';
import { tokenService } from './tokens.service.js';
import { sendSuccess, sendPaginated } from '../../utils/response.js';

export class TokenController {
  /**
   * GET /api/tokens/balance
   */
  async getBalance(req: Request, res: Response, next: NextFunction) {
    try {
      const balance = await tokenService.getBalance(req.user!.userId);
      sendSuccess(res, balance);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/tokens/transactions
   */
  async getTransactions(req: Request, res: Response, next: NextFunction) {
    try {
      const { transactions, total, page, limit } = await tokenService.getTransactions(
        req.user!.userId,
        req.query as Record<string, string>
      );
      sendPaginated(res, transactions, total, page, limit);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/tokens/leaderboard
   */
  async getLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 20;
      const leaderboard = await tokenService.getLeaderboard(limit);
      sendSuccess(res, leaderboard);
    } catch (error) {
      next(error);
    }
  }
}

export const tokenController = new TokenController();
