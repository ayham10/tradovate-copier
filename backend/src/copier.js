import TradovateClient from './tradovate.js';
import * as db from './database.js';

class TradeCopier {
  constructor() {
    this.client = new TradovateClient();
    this.isInitialized = false;
    this.masterAccountId = null;
    this.followerAccountIds = [];
    this.isCopyingEnabled = false;
    this.processingFills = new Set(); // Prevent duplicate processing
  }

  // Initialize the trade copier
  async initialize() {
    try {
      console.log('🚀 Initializing Trade Copier...');

      // Set up event listeners
      this.client.on('connected', () => {
        console.log('✅ Trade Copier connected');
        this.resubscribeIfNeeded();
      });

      this.client.on('authorized', () => {
        console.log('✅ Trade Copier authorized');
        this.resubscribeIfNeeded();
      });

      this.client.on('fill', (fillData) => {
        this.handleFill(fillData);
      });

      this.client.on('disconnected', () => {
        console.log('⚠️  Trade Copier disconnected, will reconnect...');
      });

      this.client.on('error', (error) => {
        console.error('❌ Trade Copier error:', error);
      });

      // Connect to Tradovate
      await this.client.connect();
      await this.client.fetchAccounts();

      // Load saved configuration
      const savedConfig = await db.getConfig();
      if (savedConfig) {
        this.masterAccountId = savedConfig.master_account_id;
        this.followerAccountIds = savedConfig.follower_account_ids || [];
        this.isCopyingEnabled = savedConfig.is_copying_enabled;

        console.log(`📋 Loaded config: Master=${this.masterAccountId}, Followers=[${this.followerAccountIds.join(', ')}], Copying=${this.isCopyingEnabled}`);

        if (this.masterAccountId) {
          this.subscribeToMaster();
        }
      }

      this.isInitialized = true;
      console.log('✅ Trade Copier initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Trade Copier:', error);
      throw error;
    }
  }

  // Resubscribe to master account after reconnection
  resubscribeIfNeeded() {
    if (this.masterAccountId && this.client.isConnected()) {
      this.subscribeToMaster();
    }
  }

  // Subscribe to master account fills
  subscribeToMaster() {
    if (this.masterAccountId) {
      console.log(`📡 Subscribing to master account: ${this.masterAccountId}`);
      this.client.subscribeToFills(this.masterAccountId);
    }
  }

  // Set master and follower accounts
  async setAccounts(masterAccountId, followerAccountIds) {
    this.masterAccountId = masterAccountId;
    this.followerAccountIds = followerAccountIds;

    await db.saveConfig(masterAccountId, followerAccountIds, this.isCopyingEnabled);

    // Subscribe to new master account
    this.subscribeToMaster();

    console.log(`✅ Accounts updated: Master=${masterAccountId}, Followers=[${followerAccountIds.join(', ')}]`);
  }

  // Toggle copying on/off
  async setCopyingEnabled(enabled) {
    this.isCopyingEnabled = enabled;
    await db.toggleCopying(enabled);

    console.log(`${enabled ? '🟢' : '🔴'} Copying ${enabled ? 'ENABLED' : 'DISABLED'}`);
  }

  // Handle fill events from master account
  async handleFill(fillData) {
    // Only process fills from the master account
    if (fillData.accountId !== this.masterAccountId) {
      return;
    }

    // Check if copying is enabled
    if (!this.isCopyingEnabled) {
      console.log('⏸️  Copying disabled, ignoring fill');
      return;
    }

    // Prevent duplicate processing
    const fillId = fillData.id || `${fillData.orderId}_${Date.now()}`;
    if (this.processingFills.has(fillId)) {
      console.log(`⏭️  Fill ${fillId} already processing, skipping`);
      return;
    }

    this.processingFills.add(fillId);

    try {
      console.log('🎯 Processing master fill:', {
        fillId,
        symbol: fillData.contractId,
        action: fillData.action,
        qty: fillData.qty,
        price: fillData.price,
      });

      // Extract trade details
      const symbol = await this.getContractSymbol(fillData.contractId);
      const side = fillData.action; // 'Buy' or 'Sell'
      const quantity = fillData.qty;
      const price = fillData.price;

      // Copy to all follower accounts
      for (const followerAccountId of this.followerAccountIds) {
        await this.copyTradeToFollower(
          fillId,
          followerAccountId,
          symbol,
          side,
          quantity,
          price
        );
      }

    } catch (error) {
      console.error('❌ Error handling fill:', error);
    } finally {
      // Remove from processing set after a delay to prevent rapid duplicates
      setTimeout(() => {
        this.processingFills.delete(fillId);
      }, 5000);
    }
  }

  // Copy trade to a follower account
  async copyTradeToFollower(masterFillId, followerAccountId, symbol, side, quantity, price) {
    try {
      // Check if already copied
      const alreadyCopied = await db.hasFillBeenCopied(masterFillId, followerAccountId);
      if (alreadyCopied) {
        console.log(`⏭️  Trade already copied to account ${followerAccountId}`);
        return;
      }

      console.log(`📤 Copying trade to account ${followerAccountId}: ${side} ${quantity} ${symbol}`);

      // Place market order on follower account
      const result = await this.client.placeMarketOrder(
        followerAccountId,
        symbol,
        side,
        quantity
      );

      // Log successful copy
      await db.logTrade({
        masterFillId,
        masterAccountId: this.masterAccountId,
        followerAccountId,
        symbol,
        side,
        quantity,
        price,
        orderType: 'Market',
        status: 'success',
      });

      console.log(`✅ Trade copied to account ${followerAccountId}`);

    } catch (error) {
      console.error(`❌ Failed to copy trade to account ${followerAccountId}:`, error.message);

      // Log failed copy
      await db.logTrade({
        masterFillId,
        masterAccountId: this.masterAccountId,
        followerAccountId,
        symbol,
        side,
        quantity,
        price,
        orderType: 'Market',
        status: 'failed',
        errorMessage: error.message,
      });
    }
  }

  // Get contract symbol from contract ID
  async getContractSymbol(contractId) {
    try {
      const response = await fetch(`${this.client.config.apiUrl}/contract/item?id=${contractId}`, {
        headers: {
          'Authorization': `Bearer ${this.client.accessToken}`,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch contract: ${response.statusText}`);
      }

      const contract = await response.json();
      return contract.name;
    } catch (error) {
      console.error('❌ Error fetching contract symbol:', error);
      return `CONTRACT_${contractId}`;
    }
  }

  // Get all accounts
  getAccounts() {
    return this.client.accounts;
  }

  // Get current status
  getStatus() {
    return {
      isConnected: this.client.isConnected(),
      masterAccountId: this.masterAccountId,
      followerAccountIds: this.followerAccountIds,
      isCopyingEnabled: this.isCopyingEnabled,
    };
  }

  // Get recent trade logs
  async getRecentTrades(limit = 50) {
    return await db.getRecentTradeLogs(limit);
  }
}

export default TradeCopier;
