import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../config/database.js';
import { UnauthorizedError } from '../utils/errors.js';
import { hashString } from '../utils/helpers.js';

/**
 * API Key authentication middleware for the data marketplace.
 * Reads the API key from the `x-api-key` header.
 */
export async function apiKeyMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const apiKey = req.headers['x-api-key'] as string;

    if (!apiKey) {
      throw new UnauthorizedError('API key required. Pass it via x-api-key header');
    }

    const keyHash = hashString(apiKey);

    // Find the API key
    const { data: key, error } = await supabaseAdmin
      .from('api_keys')
      .select('*, owner:profiles!owner_id(id, email, role)')
      .eq('key_hash', keyHash)
      .single();

    if (error || !key) {
      throw new UnauthorizedError('Invalid API key');
    }

    if (!key.is_active) {
      throw new UnauthorizedError('API key has been revoked');
    }

    if (key.expires_at && new Date(key.expires_at) < new Date()) {
      throw new UnauthorizedError('API key has expired');
    }

    // Check rate limit (simple hourly check)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await supabaseAdmin
      .from('data_access_logs')
      .select('*', { count: 'exact', head: true })
      .eq('api_key_id', key.id)
      .gte('created_at', oneHourAgo);

    if ((count || 0) >= key.rate_limit) {
      throw new UnauthorizedError(`Rate limit exceeded. Limit: ${key.rate_limit} requests/hour`);
    }

    // Update usage stats
    await supabaseAdmin
      .from('api_keys')
      .update({
        usage_count: key.usage_count + 1,
        last_used_at: new Date().toISOString(),
      })
      .eq('id', key.id);

    // Attach user info to request
    const owner = key.owner as { id: string; email: string; role: string };
    req.user = {
      userId: owner.id,
      email: owner.email,
      role: owner.role,
    };

    // Store API key ID for access logging
    (req as Request & { apiKeyId?: string }).apiKeyId = key.id;

    next();
  } catch (error) {
    next(error);
  }
}
