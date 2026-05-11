import { Request, Response, NextFunction } from 'express';
import { marketplaceService } from './marketplace.service.js';
import { sendSuccess, sendCreated, sendPaginated } from '../../utils/response.js';

export class MarketplaceController {
  /**
   * POST /api/marketplace/keys — Generate API key
   */
  async generateKey(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, tier } = req.body;
      if (!name) {
        return res.status(400).json({
          success: false,
          message: 'API key name is required',
        });
      }
      const key = await marketplaceService.generateApiKey(req.user!.userId, name, tier);
      sendCreated(res, key, 'API key generated. Save it securely — it won\'t be shown again.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/marketplace/keys — List user's API keys
   */
  async listKeys(req: Request, res: Response, next: NextFunction) {
    try {
      const keys = await marketplaceService.listApiKeys(req.user!.userId);
      sendSuccess(res, keys);
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/marketplace/keys/:id — Revoke API key
   */
  async revokeKey(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await marketplaceService.revokeApiKey(req.params.id, req.user!.userId);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/marketplace/data — Access environmental data (API key required)
   */
  async queryData(req: Request, res: Response, next: NextFunction) {
    try {
      const apiKeyId = (req as Request & { apiKeyId?: string }).apiKeyId;
      const { data, total, page, limit } = await marketplaceService.queryMarketplaceData(
        req.query as Record<string, string>,
        req.user!.userId,
        apiKeyId
      );
      sendPaginated(res, data, total, page, limit);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/marketplace/usage — API usage statistics
   */
  async getUsage(req: Request, res: Response, next: NextFunction) {
    try {
      const usage = await marketplaceService.getUsageStats(req.user!.userId);
      sendSuccess(res, usage);
    } catch (error) {
      next(error);
    }
  }
}

export const marketplaceController = new MarketplaceController();
