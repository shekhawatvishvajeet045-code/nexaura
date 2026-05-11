import { Request, Response, NextFunction } from 'express';
import { sensorService } from './sensors.service.js';
import { sendSuccess, sendCreated, sendPaginated } from '../../utils/response.js';

export class SensorController {
  /**
   * POST /api/sensors/data — Submit environmental reading
   */
  async submitData(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await sensorService.submitData(req.body, req.user!.userId);
      sendCreated(res, result, 'Environmental data submitted and validated');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/sensors/data — Query environmental data
   */
  async queryData(req: Request, res: Response, next: NextFunction) {
    try {
      const { data, total, page, limit } = await sensorService.queryData(req.query as Record<string, string>);
      sendPaginated(res, data, total, page, limit);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/sensors/data/:id — Get specific reading
   */
  async getDataById(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await sensorService.getDataById(req.params.id);
      sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/sensors/nearby — Get nearby readings
   */
  async getNearbyData(req: Request, res: Response, next: NextFunction) {
    try {
      const { latitude, longitude, radiusKm, limit } = req.query as {
        latitude: string; longitude: string; radiusKm?: string; limit?: string;
      };
      const data = await sensorService.getNearbyData(
        Number(latitude), Number(longitude),
        radiusKm ? Number(radiusKm) : undefined,
        limit ? Number(limit) : undefined
      );
      sendSuccess(res, data, `Found ${data.length} nearby readings`);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/sensors/devices — Register a new device
   */
  async registerDevice(req: Request, res: Response, next: NextFunction) {
    try {
      const device = await sensorService.registerDevice(req.body, req.user!.userId);
      sendCreated(res, device, 'Device registered successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/sensors/devices — List user's devices
   */
  async getUserDevices(req: Request, res: Response, next: NextFunction) {
    try {
      const devices = await sensorService.getUserDevices(req.user!.userId);
      sendSuccess(res, devices);
    } catch (error) {
      next(error);
    }
  }
}

export const sensorController = new SensorController();
