/**
 * NexAura Database Seed Script (Supabase)
 * 
 * Creates sample data for development and testing.
 * Run with: npm run seed
 * 
 * ⚠️ Requires Supabase to be configured in .env
 *    and the SQL migration to be run first.
 */

import { supabaseAdmin } from './config/database.js';
import { aiEngine } from './services/aiEngine.js';
import { generateMockTxHash } from './utils/helpers.js';

async function seed() {
  console.log('🌱 Seeding NexAura database (Supabase)...\n');

  // 1. Create users via Supabase Auth
  console.log('👤 Creating users...');

  const users = [
    { email: 'alice@nexaura.io', name: 'Alice Chen', role: 'contributor', bio: 'Environmental researcher and IoT enthusiast' },
    { email: 'bob@nexaura.io', name: 'Bob Martinez', role: 'contributor', bio: 'Smart city developer' },
    { email: 'admin@nexaura.io', name: 'NexAura Admin', role: 'admin', bio: 'Platform administrator' },
  ];

  const createdUsers: { id: string; email: string }[] = [];

  for (const u of users) {
    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existing = existingUsers?.users?.find((eu) => eu.email === u.email);

    if (existing) {
      console.log(`  ⏭️  User ${u.email} already exists`);
      createdUsers.push({ id: existing.id, email: u.email });
      continue;
    }

    const { data: authData, error } = await supabaseAdmin.auth.admin.createUser({
      email: u.email,
      password: 'Password123',
      email_confirm: true,
      user_metadata: { name: u.name, role: u.role },
    });

    if (error) {
      console.error(`  ❌ Failed to create ${u.email}:`, error.message);
      continue;
    }

    // Update profile with bio
    await supabaseAdmin
      .from('profiles')
      .update({ bio: u.bio })
      .eq('id', authData.user.id);

    createdUsers.push({ id: authData.user.id, email: u.email });
    console.log(`  ✅ Created ${u.email}`);
  }

  if (createdUsers.length < 2) {
    console.error('❌ Need at least 2 users to seed. Aborting.');
    return;
  }

  // 2. Create sensor devices
  console.log('\n📡 Creating sensor devices...');

  const deviceConfigs = [
    { deviceName: 'Mumbai Air Monitor Alpha', deviceType: 'air_quality', lat: 19.0760, lng: 72.8777, city: 'Mumbai', country: 'India', ownerId: createdUsers[0].id },
    { deviceName: 'Delhi Multi-Sensor Hub', deviceType: 'multi_sensor', lat: 28.6139, lng: 77.2090, city: 'Delhi', country: 'India', ownerId: createdUsers[0].id },
    { deviceName: 'Bangalore Noise Tracker', deviceType: 'noise', lat: 12.9716, lng: 77.5946, city: 'Bangalore', country: 'India', ownerId: createdUsers[1].id },
    { deviceName: 'Tokyo Air Station', deviceType: 'air_quality', lat: 35.6762, lng: 139.6503, city: 'Tokyo', country: 'Japan', ownerId: createdUsers[1].id },
  ];

  const devices: { id: string; owner_id: string; latitude: number; longitude: number }[] = [];

  for (const dc of deviceConfigs) {
    const { data, error } = await supabaseAdmin
      .from('sensor_devices')
      .insert({
        device_name: dc.deviceName,
        device_type: dc.deviceType,
        latitude: dc.lat,
        longitude: dc.lng,
        city: dc.city,
        country: dc.country,
        firmware: 'v2.1.0',
        owner_id: dc.ownerId,
      })
      .select()
      .single();

    if (error) {
      console.error(`  ❌ Failed to create device ${dc.deviceName}:`, error.message);
      continue;
    }

    devices.push(data);
    console.log(`  ✅ ${dc.deviceName} (${dc.city})`);
  }

  // 3. Generate environmental data
  console.log('\n🌡️  Generating environmental data...');

  const cityBases = [
    { base: { aqi: 85, temp: 32, humidity: 75, pm25: 35, pm10: 55, co2: 420 } },
    { base: { aqi: 190, temp: 38, humidity: 40, pm25: 90, pm10: 150, co2: 480 } },
    { base: { aqi: 45, temp: 26, humidity: 65, pm25: 18, pm10: 30, co2: 400 } },
    { base: { aqi: 30, temp: 18, humidity: 55, pm25: 12, pm10: 20, co2: 390 } },
  ];

  let totalReadings = 0;
  let verifiedCount = 0;
  let totalReward = 0;

  for (let di = 0; di < devices.length; di++) {
    const device = devices[di];
    const cityBase = cityBases[di];

    for (let i = 0; i < 15; i++) {
      const jitter = () => (Math.random() - 0.5) * 20;
      const timestamp = new Date(Date.now() - i * 2 * 60 * 60 * 1000).toISOString();

      const reading = {
        aqi: Math.max(0, Math.round(cityBase.base.aqi + jitter())),
        temperature: Math.round((cityBase.base.temp + jitter() * 0.5) * 10) / 10,
        humidity: Math.max(0, Math.min(100, Math.round(cityBase.base.humidity + jitter()))),
        pm25: Math.max(0, Math.round(cityBase.base.pm25 + jitter())),
        pm10: Math.max(0, Math.round(cityBase.base.pm10 + jitter() * 1.5)),
        co2: Math.max(200, Math.round(cityBase.base.co2 + jitter())),
        noiseLevel: Math.round(40 + Math.random() * 40),
      };

      // Insert environmental data
      const { data: envData, error: envErr } = await supabaseAdmin
        .from('environmental_data')
        .insert({
          device_id: device.id,
          latitude: device.latitude + (Math.random() - 0.5) * 0.01,
          longitude: device.longitude + (Math.random() - 0.5) * 0.01,
          timestamp,
          aqi: reading.aqi,
          temperature: reading.temperature,
          humidity: reading.humidity,
          noise_level: reading.noiseLevel,
          pm25: reading.pm25,
          pm10: reading.pm10,
          co2: reading.co2,
          source: 'sensor',
        })
        .select()
        .single();

      if (envErr || !envData) continue;
      totalReadings++;

      // Run AI validation
      const validation = aiEngine.validate(reading);

      await supabaseAdmin
        .from('validation_results')
        .insert({
          data_id: envData.id,
          validation_score: validation.validationScore,
          status: validation.status,
          anomaly_flags: validation.anomalyFlags,
          confidence_level: validation.confidenceLevel,
          processing_time_ms: validation.processingTimeMs,
          details: validation.details,
        });

      // Issue rewards
      if (validation.status === 'verified') {
        verifiedCount++;
        const reward = validation.validationScore >= 90 ? 10 : 5;
        totalReward += reward;

        const { data: profile } = await supabaseAdmin
          .from('profiles')
          .select('token_balance')
          .eq('id', device.owner_id)
          .single();

        await supabaseAdmin
          .from('profiles')
          .update({ token_balance: (profile?.token_balance || 0) + reward })
          .eq('id', device.owner_id);

        await supabaseAdmin
          .from('token_transactions')
          .insert({
            to_user_id: device.owner_id,
            amount: reward,
            type: 'reward',
            description: `Seed data reward (score: ${validation.validationScore})`,
            tx_hash: generateMockTxHash(),
            status: 'completed',
          });
      }
    }
  }

  console.log(`  ✅ Created ${totalReadings} environmental readings`);
  console.log(`  ✅ ${verifiedCount} verified, ${totalReward} NEX tokens issued`);

  // Summary
  const { count: userCount } = await supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true });
  const { count: deviceCount } = await supabaseAdmin.from('sensor_devices').select('*', { count: 'exact', head: true });
  const { count: dataCount } = await supabaseAdmin.from('environmental_data').select('*', { count: 'exact', head: true });
  const { count: txCount } = await supabaseAdmin.from('token_transactions').select('*', { count: 'exact', head: true });

  console.log('\n📊 Seed Summary:');
  console.log(`  ├── Users:        ${userCount}`);
  console.log(`  ├── Devices:      ${deviceCount}`);
  console.log(`  ├── Readings:     ${dataCount}`);
  console.log(`  └── Transactions: ${txCount}`);
  console.log('\n🎉 Database seeded successfully!\n');
  console.log('  Test accounts (password for all: Password123):');
  console.log('  ├── alice@nexaura.io');
  console.log('  ├── bob@nexaura.io');
  console.log('  └── admin@nexaura.io');
}

seed()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
