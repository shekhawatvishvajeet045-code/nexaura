import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';

import { config } from './config/index.js';
import { supabaseAdmin } from './config/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { wsService } from './services/websocket.js';

// Route imports
import authRoutes from './modules/auth/auth.routes.js';
import sensorRoutes from './modules/sensors/sensors.routes.js';
import tokenRoutes from './modules/tokens/tokens.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import marketplaceRoutes from './modules/marketplace/marketplace.routes.js';

const app = express();
const server = createServer(app);

// ─────────────────────────────────────────────────
// Global Middleware
// ─────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: config.cors.origin, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);

// ─────────────────────────────────────────────────
// Health Check
// ─────────────────────────────────────────────────
app.get('/api/health', async (_req, res) => {
  // Test Supabase connection
  let dbStatus = 'disconnected';
  try {
    const { data, error } = await supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true });
    dbStatus = error ? `error: ${error.message}` : 'connected';
  } catch {
    dbStatus = 'error';
  }

  res.json({
    success: true,
    message: '🌍 NexAura API is running',
    version: '1.0.0',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
    services: {
      supabase: dbStatus,
      websocket: `${wsService.getClientCount()} clients`,
    },
  });
});

// ─────────────────────────────────────────────────
// API Routes
// ─────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/sensors', sensorRoutes);
app.use('/api/tokens', tokenRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/marketplace', marketplaceRoutes);

// ─────────────────────────────────────────────────
// 404 Handler
// ─────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    error: 'The requested API endpoint does not exist',
  });
});

// ─────────────────────────────────────────────────
// Error Handler
// ─────────────────────────────────────────────────
app.use(errorHandler);

// ─────────────────────────────────────────────────
// Start Server
// ─────────────────────────────────────────────────
async function start() {
  try {
    // Validate Supabase config
    if (!config.supabase.url || config.supabase.url.includes('your-project-id')) {
      console.error('');
      console.error('  ⚠️  Supabase not configured!');
      console.error('');
      console.error('  Please update your .env file with your Supabase credentials:');
      console.error('    SUPABASE_URL="https://your-project.supabase.co"');
      console.error('    SUPABASE_ANON_KEY="your-anon-key"');
      console.error('    SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"');
      console.error('    JWT_SECRET="your-supabase-jwt-secret"');
      console.error('');
      console.error('  Get these from: https://supabase.com/dashboard → Project Settings → API');
      console.error('');
      console.error('  Then run the SQL migration in Supabase SQL Editor:');
      console.error('    → server/supabase/migrations/001_initial_schema.sql');
      console.error('');
      // Still start the server so they can see the health endpoint
    }

    // Test Supabase connection
    if (config.supabase.url && !config.supabase.url.includes('your-project-id')) {
      const { error } = await supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true });
      if (error) {
        console.warn(`⚠️  Supabase connection issue: ${error.message}`);
        console.warn('   Make sure you\'ve run the SQL migration in Supabase SQL Editor.');
      } else {
        console.log('✅ Supabase connected');
      }
    }

    // Initialize WebSocket
    wsService.init(server);

    // Start listening
    server.listen(config.port, () => {
      console.log('');
      console.log('  ╔══════════════════════════════════════════════╗');
      console.log('  ║                                              ║');
      console.log('  ║   🌍 NexAura API Server (Supabase)          ║');
      console.log('  ║                                              ║');
      console.log(`  ║   🚀 HTTP:  http://localhost:${config.port}            ║`);
      console.log(`  ║   🔌 WS:    ws://localhost:${config.port}/ws/live      ║`);
      console.log(`  ║   📡 Env:   ${config.nodeEnv.padEnd(28)}║`);
      console.log('  ║                                              ║');
      console.log('  ╚══════════════════════════════════════════════╝');
      console.log('');
      console.log('  Available routes:');
      console.log('  ├── GET    /api/health');
      console.log('  ├── POST   /api/auth/register');
      console.log('  ├── POST   /api/auth/login');
      console.log('  ├── GET    /api/auth/profile');
      console.log('  ├── POST   /api/sensors/data');
      console.log('  ├── GET    /api/sensors/data');
      console.log('  ├── GET    /api/sensors/nearby');
      console.log('  ├── POST   /api/sensors/devices');
      console.log('  ├── GET    /api/tokens/balance');
      console.log('  ├── GET    /api/tokens/leaderboard');
      console.log('  ├── GET    /api/dashboard/stats');
      console.log('  ├── GET    /api/dashboard/trends');
      console.log('  ├── GET    /api/dashboard/heatmap');
      console.log('  ├── POST   /api/marketplace/keys');
      console.log('  ├── GET    /api/marketplace/data');
      console.log('  └── GET    /api/marketplace/usage');
      console.log('');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  server.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  server.close();
  process.exit(0);
});

start();
