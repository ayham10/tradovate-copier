import dotenv from 'dotenv';
dotenv.config();

export const config = {
  tradovate: {
    apiKey: process.env.TRADOVATE_API_KEY,
    apiSecret: process.env.TRADOVATE_API_SECRET,
    username: process.env.TRADOVATE_USERNAME,
    password: process.env.TRADOVATE_PASSWORD,
    cid: process.env.TRADOVATE_CID,
    env: process.env.TRADOVATE_ENV || 'demo',
  },

  database: {
    url: process.env.DATABASE_URL,
  },

  server: {
    port: process.env.PORT || 3001,
    nodeEnv: process.env.NODE_ENV || 'development',
  },

  // API endpoints based on environment
  get apiUrl() {
    return this.tradovate.env === 'live'
      ? 'https://live.tradovateapi.com/v1'
      : 'https://demo.tradovateapi.com/v1';
  },

  get wsUrl() {
    return this.tradovate.env === 'live'
      ? 'wss://live.tradovateapi.com/v1/websocket'
      : 'wss://demo.tradovateapi.com/v1/websocket';
  },
};
