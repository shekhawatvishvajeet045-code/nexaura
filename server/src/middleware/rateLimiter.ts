import rateLimit from 'express-rate-limit';
import { config } from '../config/index.js';

/**
 * General rate limiter for all API routes
 */
export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    success: false,
    message: 'Too many requests, please try again later',
    error: 'Rate limit exceeded',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Stricter rate limiter for auth routes (prevent brute force)
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts per window
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again in 15 minutes',
    error: 'Rate limit exceeded',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for data submission (prevent spam)
 */
export const dataSubmissionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 submissions per minute
  message: {
    success: false,
    message: 'Too many data submissions, please slow down',
    error: 'Rate limit exceeded',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
