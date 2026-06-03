# 🔄 Tradovate Trade Copier

A personal trade copier that automatically replicates trades from one master Tradovate account to multiple follower accounts.

## ✨ Features

- **Real-time Trade Copying**: Instantly copies filled orders from master to follower accounts
- **WebSocket Connection**: Uses Tradovate's WebSocket API for real-time updates (no polling)
- **Simple UI**: Clean, mobile-friendly interface accessible from any device
- **COPY ON/OFF Toggle**: Enable/disable copying with one button press
- **Trade History**: View all copied trades with status tracking
- **Automatic Reconnection**: Handles connection drops and automatically reconnects
- **Duplicate Prevention**: Smart logic prevents the same trade from being copied twice

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│            Railway (Cloud Hosting)          │
│                                             │
│  Frontend (React + Vite)                    │
│  ├─ Mobile-friendly UI                      │
│  ├─ Real-time status updates                │
│  └─ Trade log display                       │
│                ↕                             │
│  Backend (Node.js + Express)                │
│  ├─ REST API                                │
│  ├─ Tradovate WebSocket client              │
│  ├─ Trade copying logic                     │
│  └─ Duplicate prevention                    │
│                ↕                             │
│  PostgreSQL Database                        │
│  ├─ Configuration storage                   │
│  └─ Trade logs                              │
└─────────────────────────────────────────────┘
        ↕ WebSocket (24/7 connection)
   Tradovate API (Demo/Live)
```

### Tech Stack

- **Backend**: Node.js 20, Express, WebSocket (ws), PostgreSQL
- **Frontend**: React 18, Vite
- **Deployment**: Railway (with auto-deploy from GitHub)
- **Database**: PostgreSQL (Railway managed)

## 📋 Prerequisites

1. **Tradovate Account** with API access enabled
2. **Tradovate API Credentials**:
   - API Key
   - API Secret
   - Username
   - Password
   - CID (Customer ID)
3. **GitHub Account** (for deployment)
4. **Railway Account** (free tier available)

## 🚀 Deployment to Railway

### Step 1: Get Your Tradovate API Credentials

1. Log in to your Tradovate account
2. Go to **Settings > API**
3. Create a new API application
4. Save your credentials:
   - App ID (API Key)
   - Secret Key
   - Your username
   - Your password
   - CID (Customer ID)

### Step 2: Push to GitHub

```bash
cd tradovate-copier
git init
git add .
git commit -m "Initial commit - Tradovate Trade Copier"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/tradovate-copier.git
git push -u origin main
```

### Step 3: Deploy to Railway

1. Go to [railway.app](https://railway.app)
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Select your `tradovate-copier` repository
4. Railway will auto-detect the configuration

### Step 4: Add PostgreSQL Database

1. In your Railway project, click **"+ New"**
2. Select **"Database"** → **"Add PostgreSQL"**
3. Railway will automatically set the `DATABASE_URL` environment variable

### Step 5: Set Environment Variables

In Railway project settings, add these variables:

```
TRADOVATE_API_KEY=your_api_key_here
TRADOVATE_API_SECRET=your_api_secret_here
TRADOVATE_USERNAME=your_username
TRADOVATE_PASSWORD=your_password
TRADOVATE_CID=your_cid_here
TRADOVATE_ENV=demo
PORT=3001
NODE_ENV=production
```

**Important**: Start with `TRADOVATE_ENV=demo` to test with demo accounts first!

### Step 6: Deploy

1. Railway will automatically deploy your app
2. Once deployed, click **"Generate Domain"** to get your public URL
3. Open the URL in your browser (works on phone too!)

## 📱 How to Use

### Initial Setup

1. Open your Railway app URL
2. You'll see all your Tradovate accounts listed
3. **Select Master Account**: Choose the account you trade from
4. **Select Follower Accounts**: Check the accounts that should copy trades
5. Click **"Save Configuration"**

### Start Copying

1. Press the big **"COPY ON"** button (it will turn green)
2. Now trade from TradingView or any platform connected to your master account
3. All filled orders will automatically copy to follower accounts
4. Watch the trade log update in real-time

### Stop Copying

1. Press **"COPY OFF"** button (turns gray)
2. The system stays connected but won't copy any trades

### Trading from TradingView

1. In TradingView, connect your master Tradovate account
2. Set up your charts and strategies
3. Place trades from TradingView
4. The copier will detect fills and copy them automatically

## 🔒 Security Notes

- **API Credentials**: Never commit your `.env` file or share credentials
- **Demo First**: Always test with demo accounts before using live accounts
- **Personal Use**: This system is designed for personal accounts only
- **Environment Variables**: Railway encrypts all environment variables

## 🛠️ How It Works

### Fill Detection

1. Backend maintains a persistent WebSocket connection to Tradovate
2. When you place a trade, Tradovate sends a "fill" event
3. Backend detects the fill is from the master account
4. If COPY is ON, backend places the same trade on all follower accounts

### Duplicate Prevention

- Each fill has a unique ID
- Before copying, system checks if this fill was already processed
- Prevents accidental double-copying even if reconnection occurs

### Auto Reconnection

- If connection drops, system automatically reconnects
- Uses exponential backoff (waits longer between attempts)
- Maximum 10 reconnection attempts
- Resubscribes to master account after reconnection

## 📊 Trade Log

The trade log shows:
- **Time**: When the trade was copied
- **Follower**: Which account received the copy
- **Symbol**: Contract symbol (e.g., ESM4)
- **Side**: Buy or Sell
- **Qty**: Quantity of contracts
- **Price**: Fill price
- **Status**: ✓ (success) or ✗ (failed)

## 🐛 Troubleshooting

### "Not connected to Tradovate"

- Check your API credentials in Railway environment variables
- Make sure `TRADOVATE_ENV` is set to `demo` or `live`
- Check Railway logs for authentication errors

### Trades Not Copying

- Make sure COPY is ON (green button)
- Verify master account is selected
- Verify follower accounts are selected
- Check trade log for error messages

### "Failed to copy trade"

Common reasons:
- Follower account has insufficient margin
- Symbol not available on follower account
- Market is closed
- Check Railway logs for detailed error messages

## 🔧 Local Development

If you want to run locally for testing:

```bash
# Install dependencies
npm run install-all

# Set up backend environment
cd backend
cp .env.example .env
# Edit .env with your credentials

# Start development servers
cd ..
npm run dev

# Frontend: http://localhost:3000
# Backend: http://localhost:3001
```

## 📈 Switching to Live Trading

**⚠️ Only after thorough testing with demo accounts:**

1. In Railway environment variables, change:
   ```
   TRADOVATE_ENV=live
   ```
2. Restart the deployment
3. The system will now connect to live Tradovate API
4. All trades will be real money trades

## 🎯 MVP Features Implemented

✅ Connect to Tradovate  
✅ Authenticate user  
✅ Retrieve all account IDs  
✅ Select master account  
✅ Select multiple follower accounts  
✅ Listen for filled orders on master account  
✅ Copy trades (same side, symbol, quantity)  
✅ Log all copied trades  
✅ Prevent duplicate copying  
✅ Handle reconnects automatically  
✅ COPY ON/OFF toggle  
✅ Mobile-friendly UI  
✅ Real-time status updates  
✅ Trade history log  

## 🚧 Future Enhancements (Not Yet Implemented)

- Close-all button
- Enable/disable individual follower accounts
- Quantity multiplier per account
- Copy stop loss and take profit orders
- Risk controls (daily loss limit, max position size)
- Advanced dashboard with charts
- Push notifications for copied trades

## 📞 Support

This is a personal project for educational purposes. For Tradovate API issues, refer to the [official documentation](https://api.tradovate.com/).

## ⚖️ Disclaimer

This software is for personal use only. Trading involves risk. The developer is not responsible for any trading losses. Always test thoroughly with demo accounts before using real money.

## 📄 License

MIT License - Personal Use Only

---

Built with ❤️ for personal trading automation
