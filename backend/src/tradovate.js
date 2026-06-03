import WebSocket from 'ws';
import fetch from 'node-fetch';
import { config } from './config.js';
import { EventEmitter } from 'events';

class TradovateClient extends EventEmitter {
  constructor() {
    super();
    this.ws = null;
    this.accessToken = null;
    this.accounts = [];
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.reconnectDelay = 5000;
    this.isConnecting = false;
    this.shouldReconnect = true;
    this.heartbeatInterval = null;
  }

  // Authenticate with Tradovate API
  async authenticate() {
    try {
      console.log('🔐 Authenticating with Tradovate...');

      const response = await fetch(`${config.apiUrl}/auth/accesstokenrequest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          name: config.tradovate.username,
          password: config.tradovate.password,
          appId: config.tradovate.apiKey,
          appVersion: '1.0',
          cid: config.tradovate.cid,
          sec: config.tradovate.apiSecret,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Authentication failed: ${error}`);
      }

      const data = await response.json();
      this.accessToken = data.accessToken;

      console.log('✅ Authentication successful');
      return this.accessToken;
    } catch (error) {
      console.error('❌ Authentication error:', error.message);
      throw error;
    }
  }

  // Fetch all accounts for the authenticated user
  async fetchAccounts() {
    try {
      console.log('📋 Fetching accounts...');

      const response = await fetch(`${config.apiUrl}/account/list`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch accounts: ${response.statusText}`);
      }

      this.accounts = await response.json();
      console.log(`✅ Found ${this.accounts.length} accounts`);
      return this.accounts;
    } catch (error) {
      console.error('❌ Error fetching accounts:', error.message);
      throw error;
    }
  }

  // Connect to Tradovate WebSocket
  async connect() {
    if (this.isConnecting) {
      console.log('⏳ Connection already in progress...');
      return;
    }

    this.isConnecting = true;

    try {
      if (!this.accessToken) {
        await this.authenticate();
      }

      console.log('🔌 Connecting to Tradovate WebSocket...');

      this.ws = new WebSocket(config.wsUrl);

      this.ws.on('open', () => {
        console.log('✅ WebSocket connected');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.emit('connected');
        this.startHeartbeat();
        this.authorize();
      });

      this.ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleMessage(message);
        } catch (error) {
          console.error('❌ Error parsing WebSocket message:', error);
        }
      });

      this.ws.on('error', (error) => {
        console.error('❌ WebSocket error:', error.message);
        this.emit('error', error);
      });

      this.ws.on('close', () => {
        console.log('🔌 WebSocket disconnected');
        this.isConnecting = false;
        this.stopHeartbeat();
        this.emit('disconnected');

        if (this.shouldReconnect) {
          this.scheduleReconnect();
        }
      });

    } catch (error) {
      console.error('❌ Connection error:', error.message);
      this.isConnecting = false;
      this.emit('error', error);

      if (this.shouldReconnect) {
        this.scheduleReconnect();
      }
    }
  }

  // Authorize WebSocket connection
  authorize() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return;
    }

    console.log('🔑 Authorizing WebSocket...');

    this.ws.send(JSON.stringify({
      op: 'authorize',
      data: this.accessToken,
    }));
  }

  // Subscribe to fill events for an account
  subscribeToFills(accountId) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('⚠️  Cannot subscribe: WebSocket not connected');
      return;
    }

    console.log(`📡 Subscribing to fills for account ${accountId}`);

    this.ws.send(JSON.stringify({
      op: 'subscribe',
      data: {
        type: 'fill',
        id: accountId,
      },
    }));
  }

  // Handle incoming WebSocket messages
  handleMessage(message) {
    switch (message.op || message.e) {
      case 'authorize':
        if (message.s === 200) {
          console.log('✅ WebSocket authorized');
          this.emit('authorized');
        } else {
          console.error('❌ Authorization failed:', message);
        }
        break;

      case 'fill':
        console.log('📊 Fill detected:', message.d);
        this.emit('fill', message.d);
        break;

      case 'heartbeat':
        // Heartbeat acknowledged
        break;

      default:
        // Log other message types for debugging
        if (message.op !== 'heartbeat') {
          console.log('📨 Message:', message);
        }
    }
  }

  // Place a market order
  async placeMarketOrder(accountId, symbol, side, quantity) {
    try {
      const contractResponse = await fetch(`${config.apiUrl}/contract/find?name=${symbol}`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Accept': 'application/json',
        },
      });

      if (!contractResponse.ok) {
        throw new Error(`Contract not found: ${symbol}`);
      }

      const contract = await contractResponse.json();
      const contractId = contract.id;

      const orderResponse = await fetch(`${config.apiUrl}/order/placeorder`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          accountId: accountId,
          accountSpec: accountId.toString(),
          action: side,
          symbol: symbol,
          orderQty: quantity,
          orderType: 'Market',
          isAutomated: true,
        }),
      });

      if (!orderResponse.ok) {
        const error = await orderResponse.text();
        throw new Error(`Order placement failed: ${error}`);
      }

      const result = await orderResponse.json();
      console.log(`✅ Order placed on account ${accountId}:`, result);
      return result;
    } catch (error) {
      console.error(`❌ Error placing order on account ${accountId}:`, error.message);
      throw error;
    }
  }

  // Start heartbeat to keep connection alive
  startHeartbeat() {
    this.stopHeartbeat();

    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ op: 'heartbeat' }));
      }
    }, 30000); // Every 30 seconds
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Schedule reconnection attempt
  scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('❌ Max reconnection attempts reached');
      this.emit('maxReconnectAttemptsReached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * this.reconnectAttempts;

    console.log(`🔄 Reconnecting in ${delay / 1000} seconds... (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      this.connect();
    }, delay);
  }

  // Disconnect from WebSocket
  disconnect() {
    console.log('🔌 Disconnecting...');
    this.shouldReconnect = false;
    this.stopHeartbeat();

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  // Check if connected
  isConnected() {
    return this.ws && this.ws.readyState === WebSocket.OPEN;
  }
}

export default TradovateClient;
