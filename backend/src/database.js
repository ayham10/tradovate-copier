import pg from 'pg';
import { config } from './config.js';

const { Pool } = pg;

const pool = new Pool({
  connectionString: config.database.url,
  ssl: config.server.nodeEnv === 'production' ? { rejectUnauthorized: false } : false,
});

// Initialize database tables
export async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS copier_config (
        id SERIAL PRIMARY KEY,
        master_account_id INTEGER NOT NULL,
        follower_account_ids INTEGER[] NOT NULL,
        is_copying_enabled BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS trade_logs (
        id SERIAL PRIMARY KEY,
        master_fill_id TEXT NOT NULL,
        master_account_id INTEGER NOT NULL,
        follower_account_id INTEGER NOT NULL,
        symbol TEXT NOT NULL,
        side TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price DECIMAL(10, 2),
        order_type TEXT NOT NULL,
        status TEXT NOT NULL,
        error_message TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_master_fill_id ON trade_logs(master_fill_id);
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_created_at ON trade_logs(created_at DESC);
    `);

    console.log('✅ Database initialized');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Get current copier configuration
export async function getConfig() {
  const result = await pool.query(
    'SELECT * FROM copier_config ORDER BY id DESC LIMIT 1'
  );
  return result.rows[0] || null;
}

// Save copier configuration
export async function saveConfig(masterAccountId, followerAccountIds, isCopyingEnabled) {
  const existingConfig = await getConfig();

  if (existingConfig) {
    const result = await pool.query(
      `UPDATE copier_config
       SET master_account_id = $1,
           follower_account_ids = $2,
           is_copying_enabled = $3,
           updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [masterAccountId, followerAccountIds, isCopyingEnabled, existingConfig.id]
    );
    return result.rows[0];
  } else {
    const result = await pool.query(
      `INSERT INTO copier_config (master_account_id, follower_account_ids, is_copying_enabled)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [masterAccountId, followerAccountIds, isCopyingEnabled]
    );
    return result.rows[0];
  }
}

// Toggle copying on/off
export async function toggleCopying(isEnabled) {
  const result = await pool.query(
    `UPDATE copier_config
     SET is_copying_enabled = $1, updated_at = NOW()
     WHERE id = (SELECT id FROM copier_config ORDER BY id DESC LIMIT 1)
     RETURNING *`,
    [isEnabled]
  );
  return result.rows[0];
}

// Log a copied trade
export async function logTrade(tradeData) {
  const result = await pool.query(
    `INSERT INTO trade_logs
     (master_fill_id, master_account_id, follower_account_id, symbol, side, quantity, price, order_type, status, error_message)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      tradeData.masterFillId,
      tradeData.masterAccountId,
      tradeData.followerAccountId,
      tradeData.symbol,
      tradeData.side,
      tradeData.quantity,
      tradeData.price,
      tradeData.orderType,
      tradeData.status,
      tradeData.errorMessage || null,
    ]
  );
  return result.rows[0];
}

// Check if a fill has already been copied
export async function hasFillBeenCopied(masterFillId, followerAccountId) {
  const result = await pool.query(
    `SELECT COUNT(*) as count FROM trade_logs
     WHERE master_fill_id = $1 AND follower_account_id = $2`,
    [masterFillId, followerAccountId]
  );
  return parseInt(result.rows[0].count) > 0;
}

// Get recent trade logs
export async function getRecentTradeLogs(limit = 50) {
  const result = await pool.query(
    'SELECT * FROM trade_logs ORDER BY created_at DESC LIMIT $1',
    [limit]
  );
  return result.rows;
}

export { pool };
