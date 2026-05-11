import { supabaseAdmin } from '../../config/database.js';

export class DashboardService {
  /**
   * Get global network statistics
   */
  async getStats() {
    const [
      readingsRes,
      devicesRes,
      usersRes,
      activeDevicesRes,
      verifiedRes,
    ] = await Promise.all([
      supabaseAdmin.from('environmental_data').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('sensor_devices').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('sensor_devices').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabaseAdmin.from('validation_results').select('*', { count: 'exact', head: true }).eq('status', 'verified'),
    ]);

    const totalReadings = readingsRes.count || 0;
    const verifiedReadings = verifiedRes.count || 0;

    // Readings last 24h
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count: recent24h } = await supabaseAdmin
      .from('environmental_data')
      .select('*', { count: 'exact', head: true })
      .gte('timestamp', oneDayAgo);

    // Total tokens issued
    const { data: rewardTx } = await supabaseAdmin
      .from('token_transactions')
      .select('amount')
      .eq('type', 'reward');
    const totalTokensIssued = (rewardTx || []).reduce((sum, tx) => sum + tx.amount, 0);

    // Average validation score
    const { data: scores } = await supabaseAdmin
      .from('validation_results')
      .select('validation_score');
    const avgScore = scores && scores.length > 0
      ? Math.round(scores.reduce((sum, s) => sum + s.validation_score, 0) / scores.length)
      : 0;

    return {
      network: {
        totalReadings,
        totalDevices: devicesRes.count || 0,
        activeDevices: activeDevicesRes.count || 0,
        totalUsers: usersRes.count || 0,
        readingsLast24h: recent24h || 0,
      },
      validation: {
        verifiedReadings,
        averageScore: avgScore,
        verificationRate: totalReadings > 0
          ? Math.round((verifiedReadings / totalReadings) * 100)
          : 0,
      },
      tokens: {
        totalIssued: totalTokensIssued,
      },
    };
  }

  /**
   * Get time-series trend data for charts
   */
  async getTrends(days = 7) {
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    const { data: readings } = await supabaseAdmin
      .from('environmental_data')
      .select('timestamp, aqi, temperature, humidity, pm25, co2')
      .gte('timestamp', startDate)
      .order('timestamp', { ascending: true });

    // Group by day
    const dailyData: Record<string, {
      date: string; count: number;
      aqiSum: number; tempSum: number; humiditySum: number; pm25Sum: number; co2Sum: number;
      aqiCount: number; tempCount: number; humidityCount: number; pm25Count: number; co2Count: number;
    }> = {};

    for (const r of (readings || [])) {
      const day = new Date(r.timestamp).toISOString().split('T')[0];
      if (!dailyData[day]) {
        dailyData[day] = {
          date: day, count: 0,
          aqiSum: 0, tempSum: 0, humiditySum: 0, pm25Sum: 0, co2Sum: 0,
          aqiCount: 0, tempCount: 0, humidityCount: 0, pm25Count: 0, co2Count: 0,
        };
      }
      const d = dailyData[day];
      d.count++;
      if (r.aqi != null) { d.aqiSum += r.aqi; d.aqiCount++; }
      if (r.temperature != null) { d.tempSum += r.temperature; d.tempCount++; }
      if (r.humidity != null) { d.humiditySum += r.humidity; d.humidityCount++; }
      if (r.pm25 != null) { d.pm25Sum += r.pm25; d.pm25Count++; }
      if (r.co2 != null) { d.co2Sum += r.co2; d.co2Count++; }
    }

    return Object.values(dailyData).map((d) => ({
      date: d.date,
      readings: d.count,
      avgAqi: d.aqiCount > 0 ? Math.round(d.aqiSum / d.aqiCount) : null,
      avgTemperature: d.tempCount > 0 ? Math.round(d.tempSum / d.tempCount * 10) / 10 : null,
      avgHumidity: d.humidityCount > 0 ? Math.round(d.humiditySum / d.humidityCount) : null,
      avgPm25: d.pm25Count > 0 ? Math.round(d.pm25Sum / d.pm25Count * 10) / 10 : null,
      avgCo2: d.co2Count > 0 ? Math.round(d.co2Sum / d.co2Count) : null,
    }));
  }

  /**
   * Get geo-clustered data for heatmap visualization
   */
  async getHeatmap() {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { data: recentData } = await supabaseAdmin
      .from('environmental_data')
      .select(`
        latitude, longitude, aqi, pm25, temperature, noise_level,
        validation:validation_results(status, validation_score)
      `)
      .gte('timestamp', oneDayAgo);

    // Simple grid-based clustering
    const clusters: Record<string, {
      lat: number; lng: number; count: number;
      aqiSum: number; pm25Sum: number;
      aqiCount: number; pm25Count: number;
    }> = {};

    for (const point of (recentData || [])) {
      const validation = point.validation as { status: string } | null;
      if (validation?.status === 'rejected') continue;

      const gridLat = Math.round(point.latitude * 100) / 100;
      const gridLng = Math.round(point.longitude * 100) / 100;
      const key = `${gridLat},${gridLng}`;

      if (!clusters[key]) {
        clusters[key] = { lat: gridLat, lng: gridLng, count: 0, aqiSum: 0, pm25Sum: 0, aqiCount: 0, pm25Count: 0 };
      }

      const c = clusters[key];
      c.count++;
      if (point.aqi != null) { c.aqiSum += point.aqi; c.aqiCount++; }
      if (point.pm25 != null) { c.pm25Sum += point.pm25; c.pm25Count++; }
    }

    return Object.values(clusters).map((c) => ({
      latitude: c.lat,
      longitude: c.lng,
      readingCount: c.count,
      avgAqi: c.aqiCount > 0 ? Math.round(c.aqiSum / c.aqiCount) : null,
      avgPm25: c.pm25Count > 0 ? Math.round(c.pm25Sum / c.pm25Count * 10) / 10 : null,
      intensity: c.count,
    }));
  }
}

export const dashboardService = new DashboardService();
