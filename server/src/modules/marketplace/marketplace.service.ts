import { supabaseAdmin } from '../../config/database.js';
import { NotFoundError } from '../../utils/errors.js';
import { generateRandomHex, hashString, parsePagination } from '../../utils/helpers.js';

export class MarketplaceService {
  /**
   * Generate a new API key for a user
   */
  async generateApiKey(userId: string, name: string, tier: string = 'free') {
    const rawKey = `nex_${generateRandomHex(24)}`;
    const keyHash = hashString(rawKey);
    const keyPrefix = rawKey.substring(0, 12);

    const rateLimits: Record<string, number> = {
      free: 100,
      pro: 1000,
      enterprise: 10000,
    };

    const { data: apiKey, error } = await supabaseAdmin
      .from('api_keys')
      .insert({
        key_hash: keyHash,
        key_prefix: keyPrefix,
        name,
        owner_id: userId,
        tier,
        rate_limit: rateLimits[tier] || 100,
      })
      .select('id, key_prefix, name, tier, rate_limit, created_at')
      .single();

    if (error) {
      throw new Error('Failed to generate API key');
    }

    return {
      ...apiKey,
      key: rawKey, // ⚠️ Only shown once
    };
  }

  /**
   * List user's API keys
   */
  async listApiKeys(userId: string) {
    const { data: keys } = await supabaseAdmin
      .from('api_keys')
      .select('id, key_prefix, name, tier, rate_limit, usage_count, last_used_at, is_active, expires_at, created_at')
      .eq('owner_id', userId)
      .order('created_at', { ascending: false });

    return keys || [];
  }

  /**
   * Revoke an API key
   */
  async revokeApiKey(keyId: string, userId: string) {
    const { data: key } = await supabaseAdmin
      .from('api_keys')
      .select('owner_id')
      .eq('id', keyId)
      .single();

    if (!key) {
      throw new NotFoundError('API key');
    }

    if (key.owner_id !== userId) {
      throw new NotFoundError('API key');
    }

    await supabaseAdmin
      .from('api_keys')
      .update({ is_active: false })
      .eq('id', keyId);

    return { message: 'API key revoked successfully' };
  }

  /**
   * Query environmental data via marketplace
   */
  async queryMarketplaceData(
    query: {
      startDate?: string;
      endDate?: string;
      city?: string;
      metric?: string;
      page?: string;
      limit?: string;
    },
    userId: string,
    apiKeyId?: string
  ) {
    const { page, limit, skip } = parsePagination(query);

    let dbQuery = supabaseAdmin
      .from('environmental_data')
      .select(`
        id, latitude, longitude, timestamp,
        aqi, temperature, humidity, noise_level,
        pm25, pm10, co2, ozone, no2, so2, wind_speed, pressure,
        validation:validation_results(validation_score, confidence_level),
        device:sensor_devices(device_type, city, country)
      `, { count: 'exact' });

    // Only verified data in marketplace
    // We'll filter after query since validation is a joined table

    if (query.startDate) {
      dbQuery = dbQuery.gte('timestamp', query.startDate);
    }
    if (query.endDate) {
      dbQuery = dbQuery.lte('timestamp', query.endDate);
    }
    if (query.metric) {
      dbQuery = dbQuery.not(query.metric, 'is', null);
    }

    dbQuery = dbQuery
      .order('timestamp', { ascending: false })
      .range(skip, skip + limit - 1);

    const { data, count, error } = await dbQuery;

    if (error) {
      throw new Error('Failed to query marketplace data');
    }

    // Filter to only verified data
    const verifiedData = (data || []).filter((d: Record<string, unknown>) => {
      const validation = d.validation as { validation_score: number } | null;
      return validation && validation.validation_score >= 50;
    });

    // Log access
    await supabaseAdmin
      .from('data_access_logs')
      .insert({
        user_id: userId,
        api_key_id: apiKeyId,
        endpoint: '/api/marketplace/data',
        method: 'GET',
        query: query,
      });

    return { data: verifiedData, total: count || 0, page, limit };
  }

  /**
   * Get API usage statistics
   */
  async getUsageStats(userId: string) {
    const { count: totalRequests } = await supabaseAdmin
      .from('data_access_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count: last24h } = await supabaseAdmin
      .from('data_access_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', oneDayAgo);

    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { count: last7d } = await supabaseAdmin
      .from('data_access_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', oneWeekAgo);

    const { data: keys } = await supabaseAdmin
      .from('api_keys')
      .select('key_prefix, name, tier, usage_count, last_used_at, is_active')
      .eq('owner_id', userId);

    return {
      totalRequests: totalRequests || 0,
      requestsLast24h: last24h || 0,
      requestsLast7d: last7d || 0,
      apiKeys: keys || [],
    };
  }
}

export const marketplaceService = new MarketplaceService();
