import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import * as db from './database.js';
import TradeCopier from './copier.js';

const app = express();
const copier = new TradeCopier();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Get all accounts
app.get('/api/accounts', async (req, res) => {
  try {
    const accounts = copier.getAccounts();
    res.json({ accounts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get current configuration
app.get('/api/config', async (req, res) => {
  try {
    const config = await db.getConfig();
    const status = copier.getStatus();

    res.json({
      config,
      status,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Set master and follower accounts
app.post('/api/config/accounts', async (req, res) => {
  try {
    const { masterAccountId, followerAccountIds } = req.body;

    if (!masterAccountId) {
      return res.status(400).json({ error: 'Master account ID is required' });
    }

    if (!Array.isArray(followerAccountIds) || followerAccountIds.length === 0) {
      return res.status(400).json({ error: 'At least one follower account is required' });
    }

    await copier.setAccounts(masterAccountId, followerAccountIds);

    res.json({
      success: true,
      message: 'Accounts updated successfully',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Toggle copying on/off
app.post('/api/config/toggle', async (req, res) => {
  try {
    const { enabled } = req.body;

    if (typeof enabled !== 'boolean') {
      return res.status(400).json({ error: 'enabled must be a boolean' });
    }

    await copier.setCopyingEnabled(enabled);

    res.json({
      success: true,
      isCopyingEnabled: enabled,
      message: `Copying ${enabled ? 'enabled' : 'disabled'}`,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recent trade logs
app.get('/api/trades', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const trades = await copier.getRecentTrades(limit);

    res.json({ trades });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get connection status
app.get('/api/status', (req, res) => {
  try {
    const status = copier.getStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
async function start() {
  try {
    // Initialize database
    await db.initDatabase();

    // Initialize trade copier
    await copier.initialize();

    // Start Express server
    app.listen(config.server.port, () => {
      console.log(`🚀 Server running on port ${config.server.port}`);
      console.log(`📍 Environment: ${config.tradovate.env}`);
      console.log(`🌐 API URL: ${config.apiUrl}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('⚠️  SIGTERM received, shutting down gracefully...');
  copier.client.disconnect();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('⚠️  SIGINT received, shutting down gracefully...');
  copier.client.disconnect();
  process.exit(0);
});

start();
