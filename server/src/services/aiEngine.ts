/**
 * NexAura AI Validation Engine v1.0
 * 
 * Rule-based anomaly detection for environmental sensor data.
 * Designed with a pluggable interface for future ML model integration.
 */

interface SensorReading {
  aqi?: number | null;
  temperature?: number | null;
  humidity?: number | null;
  noiseLevel?: number | null;
  pm25?: number | null;
  pm10?: number | null;
  co2?: number | null;
  ozone?: number | null;
  no2?: number | null;
  so2?: number | null;
  windSpeed?: number | null;
  pressure?: number | null;
}

interface ValidationOutput {
  validationScore: number;       // 0-100
  status: 'verified' | 'suspicious' | 'rejected';
  anomalyFlags: string[];
  confidenceLevel: 'high' | 'medium' | 'low';
  processingTimeMs: number;
  details: Record<string, unknown>;
}

// Valid ranges for environmental metrics
const VALID_RANGES: Record<string, { min: number; max: number; unit: string }> = {
  aqi:         { min: 0,    max: 500,   unit: 'AQI' },
  temperature: { min: -60,  max: 60,    unit: '°C' },
  humidity:    { min: 0,    max: 100,   unit: '%' },
  noiseLevel:  { min: 0,    max: 194,   unit: 'dB' },
  pm25:        { min: 0,    max: 1000,  unit: 'µg/m³' },
  pm10:        { min: 0,    max: 1000,  unit: 'µg/m³' },
  co2:         { min: 200,  max: 5000,  unit: 'ppm' },
  ozone:       { min: 0,    max: 300,   unit: 'ppb' },
  no2:         { min: 0,    max: 500,   unit: 'ppb' },
  so2:         { min: 0,    max: 500,   unit: 'ppb' },
  windSpeed:   { min: 0,    max: 120,   unit: 'm/s' },
  pressure:    { min: 870,  max: 1084,  unit: 'hPa' },
};

// Suspicious thresholds (high but possible values)
const SUSPICIOUS_THRESHOLDS: Record<string, { high: number }> = {
  aqi:         { high: 400 },
  temperature: { high: 50 },
  noiseLevel:  { high: 140 },
  pm25:        { high: 500 },
  pm10:        { high: 600 },
  co2:         { high: 3000 },
  windSpeed:   { high: 80 },
};

export class AIValidationEngine {
  private version = 'v1.0';

  /**
   * Validate a sensor reading and return confidence score + anomaly flags.
   */
  validate(reading: SensorReading): ValidationOutput {
    const startTime = performance.now();
    const anomalyFlags: string[] = [];
    const details: Record<string, unknown> = {};
    let totalChecks = 0;
    let passedChecks = 0;

    // 1. Range validation
    for (const [key, range] of Object.entries(VALID_RANGES)) {
      const value = reading[key as keyof SensorReading];
      if (value != null) {
        totalChecks++;
        if (value < range.min || value > range.max) {
          anomalyFlags.push(`out_of_range:${key}`);
          details[`${key}_range_check`] = {
            value,
            expected: `${range.min} - ${range.max} ${range.unit}`,
            status: 'FAIL',
          };
        } else {
          passedChecks++;
          details[`${key}_range_check`] = { value, status: 'PASS' };
        }
      }
    }

    // 2. Suspicious value detection
    for (const [key, threshold] of Object.entries(SUSPICIOUS_THRESHOLDS)) {
      const value = reading[key as keyof SensorReading];
      if (value != null && value > threshold.high) {
        anomalyFlags.push(`suspicious_value:${key}`);
        details[`${key}_spike_check`] = {
          value,
          threshold: threshold.high,
          status: 'WARNING',
        };
      }
    }

    // 3. Cross-metric consistency checks
    if (reading.pm25 != null && reading.pm10 != null) {
      totalChecks++;
      if (reading.pm25 > reading.pm10) {
        anomalyFlags.push('inconsistency:pm25_greater_than_pm10');
        details['pm_consistency'] = {
          pm25: reading.pm25,
          pm10: reading.pm10,
          status: 'FAIL',
          reason: 'PM2.5 should not exceed PM10',
        };
      } else {
        passedChecks++;
        details['pm_consistency'] = { status: 'PASS' };
      }
    }

    // 4. Data completeness check
    const providedMetrics = Object.entries(reading)
      .filter(([, v]) => v != null)
      .length;
    totalChecks++;
    if (providedMetrics < 2) {
      anomalyFlags.push('low_data_completeness');
      details['completeness'] = {
        metricsProvided: providedMetrics,
        status: 'WARNING',
      };
    } else {
      passedChecks++;
      details['completeness'] = {
        metricsProvided: providedMetrics,
        status: 'PASS',
      };
    }

    // 5. AQI-PM correlation check
    if (reading.aqi != null && reading.pm25 != null) {
      totalChecks++;
      // Rough AQI-PM2.5 correlation: AQI 50 ≈ PM2.5 12, AQI 100 ≈ PM2.5 35
      const expectedAqiMin = reading.pm25 * 1.5;
      const expectedAqiMax = reading.pm25 * 8;
      if (reading.aqi < expectedAqiMin * 0.3 || reading.aqi > expectedAqiMax * 2) {
        anomalyFlags.push('inconsistency:aqi_pm25_mismatch');
        details['aqi_pm25_correlation'] = {
          aqi: reading.aqi,
          pm25: reading.pm25,
          status: 'WARNING',
        };
      } else {
        passedChecks++;
        details['aqi_pm25_correlation'] = { status: 'PASS' };
      }
    }

    // Calculate final score
    const rangeScore = totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 50;
    const anomalyPenalty = anomalyFlags.length * 10;
    const completenessBonus = Math.min(providedMetrics * 3, 15);

    let validationScore = Math.round(
      Math.max(0, Math.min(100, rangeScore - anomalyPenalty + completenessBonus))
    );

    // Determine status
    let status: 'verified' | 'suspicious' | 'rejected';
    if (validationScore >= 80 && anomalyFlags.filter(f => f.startsWith('out_of_range')).length === 0) {
      status = 'verified';
    } else if (validationScore >= 50) {
      status = 'suspicious';
    } else {
      status = 'rejected';
    }

    // Determine confidence level
    let confidenceLevel: 'high' | 'medium' | 'low';
    if (totalChecks >= 5 && validationScore >= 80) {
      confidenceLevel = 'high';
    } else if (totalChecks >= 3 && validationScore >= 50) {
      confidenceLevel = 'medium';
    } else {
      confidenceLevel = 'low';
    }

    const processingTimeMs = Math.round(performance.now() - startTime);

    return {
      validationScore,
      status,
      anomalyFlags,
      confidenceLevel,
      processingTimeMs,
      details: {
        ...details,
        version: this.version,
        totalChecks,
        passedChecks,
        metricsProvided: providedMetrics,
      },
    };
  }
}

export const aiEngine = new AIValidationEngine();
