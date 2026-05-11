-- ══════════════════════════════════════════════════════
-- NexAura — Supabase Database Schema
-- Run this in Supabase SQL Editor to set up all tables
-- ══════════════════════════════════════════════════════

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────────
-- Profiles — Extends Supabase Auth users
-- ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'contributor' CHECK (role IN ('contributor', 'business', 'admin')),
  wallet_address TEXT,
  token_balance DOUBLE PRECISION NOT NULL DEFAULT 0,
  avatar TEXT,
  bio TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────
-- Sensor Devices — IoT sensors and user devices
-- ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sensor_devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_name TEXT NOT NULL,
  device_type TEXT NOT NULL CHECK (device_type IN ('air_quality', 'temperature', 'noise', 'multi_sensor')),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  city TEXT,
  country TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  firmware TEXT,
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sensor_devices_owner ON sensor_devices(owner_id);

-- ─────────────────────────────────────────────────
-- Environmental Data — Sensor readings
-- ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS environmental_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES sensor_devices(id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Environmental metrics
  aqi DOUBLE PRECISION,
  temperature DOUBLE PRECISION,
  humidity DOUBLE PRECISION,
  noise_level DOUBLE PRECISION,
  pm25 DOUBLE PRECISION,
  pm10 DOUBLE PRECISION,
  co2 DOUBLE PRECISION,
  ozone DOUBLE PRECISION,
  no2 DOUBLE PRECISION,
  so2 DOUBLE PRECISION,
  wind_speed DOUBLE PRECISION,
  pressure DOUBLE PRECISION,

  -- Metadata
  raw_payload JSONB,
  source TEXT NOT NULL DEFAULT 'sensor' CHECK (source IN ('sensor', 'manual', 'api')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_env_data_device ON environmental_data(device_id);
CREATE INDEX idx_env_data_timestamp ON environmental_data(timestamp);
CREATE INDEX idx_env_data_location ON environmental_data(latitude, longitude);

-- ─────────────────────────────────────────────────
-- Validation Results — AI validation outcomes
-- ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS validation_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  data_id UUID UNIQUE NOT NULL REFERENCES environmental_data(id) ON DELETE CASCADE,
  validation_score DOUBLE PRECISION NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('verified', 'suspicious', 'rejected')),
  anomaly_flags JSONB DEFAULT '[]'::jsonb,
  confidence_level TEXT NOT NULL CHECK (confidence_level IN ('high', 'medium', 'low')),
  processing_time_ms INTEGER NOT NULL,
  validator_version TEXT NOT NULL DEFAULT 'v1.0',
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_validation_status ON validation_results(status);

-- ─────────────────────────────────────────────────
-- Token Transactions — NEX token movements
-- ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS token_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_user_id UUID REFERENCES profiles(id),
  to_user_id UUID NOT NULL REFERENCES profiles(id),
  amount DOUBLE PRECISION NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('reward', 'purchase', 'stake', 'unstake', 'transfer')),
  description TEXT,
  tx_hash TEXT,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_token_tx_to ON token_transactions(to_user_id);
CREATE INDEX idx_token_tx_from ON token_transactions(from_user_id);
CREATE INDEX idx_token_tx_created ON token_transactions(created_at);

-- ─────────────────────────────────────────────────
-- API Keys — Data marketplace access keys
-- ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key_hash TEXT UNIQUE NOT NULL,
  key_prefix TEXT NOT NULL,
  name TEXT NOT NULL,
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'pro', 'enterprise')),
  rate_limit INTEGER NOT NULL DEFAULT 100,
  usage_count INTEGER NOT NULL DEFAULT 0,
  last_used_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_api_keys_owner ON api_keys(owner_id);

-- ─────────────────────────────────────────────────
-- Data Access Logs — Audit trail for marketplace
-- ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS data_access_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  api_key_id UUID REFERENCES api_keys(id),
  endpoint TEXT NOT NULL,
  method TEXT NOT NULL,
  query JSONB,
  ip_address TEXT,
  response_time_ms INTEGER,
  status_code INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_access_logs_created ON data_access_logs(created_at);

-- ─────────────────────────────────────────────────
-- Auto-update updated_at trigger
-- ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER sensor_devices_updated_at
  BEFORE UPDATE ON sensor_devices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─────────────────────────────────────────────────
-- Auto-create profile on auth.users signup
-- ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'contributor')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─────────────────────────────────────────────────
-- Row Level Security (RLS)
-- ─────────────────────────────────────────────────

-- Profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Sensor Devices
ALTER TABLE sensor_devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view devices"
  ON sensor_devices FOR SELECT USING (true);

CREATE POLICY "Users can insert own devices"
  ON sensor_devices FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update own devices"
  ON sensor_devices FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete own devices"
  ON sensor_devices FOR DELETE USING (auth.uid() = owner_id);

-- Environmental Data
ALTER TABLE environmental_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view environmental data"
  ON environmental_data FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert data"
  ON environmental_data FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Validation Results
ALTER TABLE validation_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view validation results"
  ON validation_results FOR SELECT USING (true);

CREATE POLICY "Service role can insert validations"
  ON validation_results FOR INSERT WITH CHECK (true);

-- Token Transactions
ALTER TABLE token_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON token_transactions FOR SELECT
  USING (auth.uid() = to_user_id OR auth.uid() = from_user_id);

CREATE POLICY "Service role can insert transactions"
  ON token_transactions FOR INSERT WITH CHECK (true);

-- API Keys
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own keys"
  ON api_keys FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Users can insert own keys"
  ON api_keys FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update own keys"
  ON api_keys FOR UPDATE USING (auth.uid() = owner_id);

-- Data Access Logs
ALTER TABLE data_access_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own logs"
  ON data_access_logs FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Service can insert logs"
  ON data_access_logs FOR INSERT WITH CHECK (true);
