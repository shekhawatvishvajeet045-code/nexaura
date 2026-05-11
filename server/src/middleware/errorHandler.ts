import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors.js';
import { config } from '../config/index.js';

/**
 * Global error handling middleware.
 * Catches all errors and returns a consistent JSON response.
 */
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  // Log error in development
  if (config.isDev) {
    console.error('❌ Error:', err.message);
    if (!(err instanceof AppError)) {
      console.error(err.stack);
    }
  }

  // Handle known operational errors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      error: err.message,
      ...(config.isDev && { stack: err.stack }),
    });
  }

  // Handle Supabase errors
  if ('code' in err && typeof (err as Record<string, unknown>).code === 'string') {
    const code = (err as Record<string, unknown>).code as string;
    if (code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'A record with this value already exists',
        error: 'Unique constraint violation',
      });
    }
    if (code === 'PGRST116') {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
        error: 'Not found',
      });
    }
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
      error: 'Authentication failed',
    });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token has expired',
      error: 'Authentication failed',
    });
  }

  // Unknown errors
  return res.status(500).json({
    success: false,
    message: config.isDev ? err.message : 'Internal server error',
    error: 'Internal server error',
    ...(config.isDev && { stack: err.stack }),
  });
}
