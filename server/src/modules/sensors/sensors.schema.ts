import { z } from 'zod';

export const submitDataSchema = z.object({
  deviceId: z.string().min(1, 'Device ID is required'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timestamp: z.string().datetime().optional(),

  // Environmental metrics (at least one required)
  aqi: z.number().optional(),
  temperature: z.number().optional(),
  humidity: z.number().optional(),
  noiseLevel: z.number().optional(),
  pm25: z.number().optional(),
  pm10: z.number().optional(),
  co2: z.number().optional(),
  ozone: z.number().optional(),
  no2: z.number().optional(),
  so2: z.number().optional(),
  windSpeed: z.number().optional(),
  pressure: z.number().optional(),

  source: z.enum(['sensor', 'manual', 'api']).optional().default('sensor'),
}).refine(
  (data) => {
    // At least one environmental metric must be provided
    const metrics = [data.aqi, data.temperature, data.humidity, data.noiseLevel,
      data.pm25, data.pm10, data.co2, data.ozone, data.no2, data.so2,
      data.windSpeed, data.pressure];
    return metrics.some((m) => m !== undefined);
  },
  { message: 'At least one environmental metric must be provided' }
);

export const registerDeviceSchema = z.object({
  deviceName: z.string().min(2, 'Device name must be at least 2 characters').max(100),
  deviceType: z.enum(['air_quality', 'temperature', 'noise', 'multi_sensor']),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  city: z.string().optional(),
  country: z.string().optional(),
  firmware: z.string().optional(),
});

export const queryDataSchema = z.object({
  deviceId: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  status: z.enum(['verified', 'suspicious', 'rejected']).optional(),
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('20'),
});

export const nearbyQuerySchema = z.object({
  latitude: z.string().transform(Number),
  longitude: z.string().transform(Number),
  radiusKm: z.string().transform(Number).optional(),
  limit: z.string().optional().default('50'),
});

export type SubmitDataInput = z.infer<typeof submitDataSchema>;
export type RegisterDeviceInput = z.infer<typeof registerDeviceSchema>;
