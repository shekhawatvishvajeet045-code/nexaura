import { supabaseAdmin } from '../../config/database.js';
import { NotFoundError, ForbiddenError } from '../../utils/errors.js';
import { parsePagination, haversineDistance } from '../../utils/helpers.js';
import { aiEngine } from '../../services/aiEngine.js';
import { blockchainService } from '../../services/blockchain.mock.js';
import type { SubmitDataInput, RegisterDeviceInput } from './sensors.schema.js';

export class SensorService {
  /**
   * Submit environmental data reading
   */
  async submitData(input: SubmitDataInput, userId: string) {
    // Verify device belongs to user
    const { data: device, error: devErr } = await supabaseAdmin
      .from('sensor_devices')
      .select('*')
      .eq('id', input.deviceId)
      .single();

    if (devErr || !device) {
      throw new NotFoundError('Sensor device');
    }

    if (device.owner_id !== userId) {
      throw new ForbiddenError('You do not own this device');
    }

    // Create environmental data record
    const { data, error } = await supabaseAdmin
      .from('environmental_data')
      .insert({
        device_id: input.deviceId,
        latitude: input.latitude,
        longitude: input.longitude,
        timestamp: input.timestamp || new Date().toISOString(),
        aqi: input.aqi,
        temperature: input.temperature,
        humidity: input.humidity,
        noise_level: input.noiseLevel,
        pm25: input.pm25,
        pm10: input.pm10,
        co2: input.co2,
        ozone: input.ozone,
        no2: input.no2,
        so2: input.so2,
        wind_speed: input.windSpeed,
        pressure: input.pressure,
        source: input.source,
        raw_payload: input,
      })
      .select()
      .single();

    if (error || !data) {
      throw new Error('Failed to save environmental data');
    }

    // Run AI validation
    const validationResult = aiEngine.validate({
      aqi: input.aqi,
      temperature: input.temperature,
      humidity: input.humidity,
      noiseLevel: input.noiseLevel,
      pm25: input.pm25,
      pm10: input.pm10,
      co2: input.co2,
      ozone: input.ozone,
      no2: input.no2,
      so2: input.so2,
      windSpeed: input.windSpeed,
      pressure: input.pressure,
    });

    // Store validation result
    const { data: validation } = await supabaseAdmin
      .from('validation_results')
      .insert({
        data_id: data.id,
        validation_score: validationResult.validationScore,
        status: validationResult.status,
        anomaly_flags: validationResult.anomalyFlags,
        confidence_level: validationResult.confidenceLevel,
        processing_time_ms: validationResult.processingTimeMs,
        details: validationResult.details,
      })
      .select()
      .single();

    // Record on mock blockchain
    const txHash = await blockchainService.recordData(data.id, validationResult.validationScore);

    // Issue token rewards based on validation score
    let tokenReward = 0;
    if (validationResult.status === 'verified') {
      tokenReward = validationResult.validationScore >= 90 ? 10 : 5;

      // Update user token balance
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('token_balance')
        .eq('id', userId)
        .single();

      await supabaseAdmin
        .from('profiles')
        .update({ token_balance: (profile?.token_balance || 0) + tokenReward })
        .eq('id', userId);

      // Create token transaction
      await supabaseAdmin
        .from('token_transactions')
        .insert({
          to_user_id: userId,
          amount: tokenReward,
          type: 'reward',
          description: `Data submission reward (score: ${validationResult.validationScore})`,
          tx_hash: txHash,
          status: 'completed',
        });
    }

    return {
      data: {
        id: data.id,
        timestamp: data.timestamp,
        location: { latitude: data.latitude, longitude: data.longitude },
      },
      validation: {
        score: validation?.validation_score,
        status: validation?.status,
        confidenceLevel: validation?.confidence_level,
        anomalyFlags: validationResult.anomalyFlags,
      },
      reward: {
        amount: tokenReward,
        txHash: tokenReward > 0 ? txHash : null,
      },
    };
  }

  /**
   * Query environmental data with filters
   */
  async queryData(query: {
    deviceId?: string;
    startDate?: string;
    endDate?: string;
    status?: string;
    page?: string;
    limit?: string;
  }) {
    const { page, limit, skip } = parsePagination(query);

    let dbQuery = supabaseAdmin
      .from('environmental_data')
      .select(`
        *,
        validation:validation_results(validation_score, status, confidence_level, anomaly_flags),
        device:sensor_devices(device_name, device_type)
      `, { count: 'exact' });

    if (query.deviceId) {
      dbQuery = dbQuery.eq('device_id', query.deviceId);
    }
    if (query.startDate) {
      dbQuery = dbQuery.gte('timestamp', query.startDate);
    }
    if (query.endDate) {
      dbQuery = dbQuery.lte('timestamp', query.endDate);
    }

    dbQuery = dbQuery
      .order('timestamp', { ascending: false })
      .range(skip, skip + limit - 1);

    const { data, count, error } = await dbQuery;

    if (error) {
      throw new Error('Failed to query data');
    }

    // Filter by validation status if needed (post-query filter since it's a joined table)
    let filteredData = data || [];
    if (query.status) {
      filteredData = filteredData.filter((d: Record<string, unknown>) => {
        const validation = d.validation as { status: string } | null;
        return validation?.status === query.status;
      });
    }

    return { data: filteredData, total: count || 0, page, limit };
  }

  /**
   * Get specific data reading by ID
   */
  async getDataById(id: string) {
    const { data, error } = await supabaseAdmin
      .from('environmental_data')
      .select(`
        *,
        validation:validation_results(*),
        device:sensor_devices(device_name, device_type, city, country, owner_id)
      `)
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundError('Environmental data');
    }

    return data;
  }

  /**
   * Get nearby sensor readings
   */
  async getNearbyData(latitude: number, longitude: number, radiusKm = 10, limit = 50) {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { data: recentData } = await supabaseAdmin
      .from('environmental_data')
      .select(`
        *,
        validation:validation_results(validation_score, status),
        device:sensor_devices(device_name, device_type)
      `)
      .gte('timestamp', oneDayAgo)
      .order('timestamp', { ascending: false })
      .limit(500);

    // Filter by Haversine distance
    const nearby = (recentData || [])
      .map((d) => ({
        ...d,
        distance: haversineDistance(latitude, longitude, d.latitude, d.longitude),
      }))
      .filter((d) => d.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit);

    return nearby;
  }

  /**
   * Register a new sensor device
   */
  async registerDevice(input: RegisterDeviceInput, userId: string) {
    const { data, error } = await supabaseAdmin
      .from('sensor_devices')
      .insert({
        device_name: input.deviceName,
        device_type: input.deviceType,
        latitude: input.latitude,
        longitude: input.longitude,
        city: input.city,
        country: input.country,
        firmware: input.firmware,
        owner_id: userId,
      })
      .select()
      .single();

    if (error) {
      throw new Error('Failed to register device');
    }

    return data;
  }

  /**
   * List user's sensor devices
   */
  async getUserDevices(userId: string) {
    const { data: devices } = await supabaseAdmin
      .from('sensor_devices')
      .select('*')
      .eq('owner_id', userId)
      .order('created_at', { ascending: false });

    // Get reading counts for each device
    const devicesWithCounts = await Promise.all(
      (devices || []).map(async (device) => {
        const { count } = await supabaseAdmin
          .from('environmental_data')
          .select('*', { count: 'exact', head: true })
          .eq('device_id', device.id);

        return { ...device, readings_count: count || 0 };
      })
    );

    return devicesWithCounts;
  }
}

export const sensorService = new SensorService();
