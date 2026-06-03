# ⚡ Quick Start (5 Minutes)

Follow these exact steps to get your trade copier running:

## Step 1: Get Tradovate API Credentials (2 min)

1. Go to https://demo.tradovateapi.com/ (or https://live.tradovateapi.com/ for live)
2. Log in to your account
3. Click **Settings** → **API**
4. Click **"Create New Application"**
5. Copy and save these values:

```
App ID (API Key): ________________
Secret Key: ______________________
Username: ________________________
Password: ________________________
CID (Customer ID): _______________
```

## Step 2: Push to GitHub (1 min)

Open terminal in this project folder:

```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Tradovate Trade Copier"

# Create repo on GitHub first at: https://github.com/new
# Then connect it:
git remote add origin https://github.com/YOUR_USERNAME/tradovate-copier.git
git push -u origin main
```

## Step 3: Deploy to Railway (2 min)

1. **Sign up**: Go to https://railway.app → Sign up with GitHub

2. **Create Project**:
   - Click **"New Project"**
   - Select **"Deploy from GitHub repo"**
   - Choose your `tradovate-copier` repository

3. **Add Database**:
   - Click **"+ New"** → **"Database"** → **"PostgreSQL"**
   - Railway auto-connects it

4. **Add Environment Variables**:
   - Click on your service → **"Variables"** tab
   - Click **"Raw Editor"**
   - Paste this (replace with your actual values):

```
TRADOVATE_API_KEY=your_app_id_from_step1
TRADOVATE_API_SECRET=your_secret_from_step1
TRADOVATE_USERNAME=your_username
TRADOVATE_PASSWORD=your_password
TRADOVATE_CID=your_cid_from_step1
TRADOVATE_ENV=demo
PORT=3001
NODE_ENV=production
```

5. **Generate URL**:
   - Go to **"Settings"** tab
   - Click **"Generate Domain"**
   - Copy your URL (e.g., `your-app.up.railway.app`)

## Step 4: Use Your Trade Copier!

1. **Open the URL** on any device (phone, tablet, computer)

2. **Configure**:
   - Select your **Master Account** (the one you trade from)
   - Check your **Follower Accounts** (accounts to copy to)
   - Click **"Save Configuration"**

3. **Start Copying**:
   - Press the big **"COPY ON"** button (turns green ✅)

4. **Trade**:
   - Place a trade on your master account from anywhere:
     - TradingView
     - Tradovate mobile app
     - Tradovate web platform
   - Watch it automatically copy to follower accounts!

## Verify It Works

### Check Connection Status
- Top right should show **"Connected"** with green dot

### Check Logs (Railway Dashboard)
Look for these messages:
```
✅ Database initialized
✅ Authentication successful
✅ Found X accounts
✅ WebSocket connected
🚀 Server running on port 3001
```

### Place Test Trade
1. Place small test trade on master (1 contract)
2. Check trade log in UI
3. Verify it appears with ✓ checkmark

## Common Issues

### ❌ "Not Connected"
**Fix**: Check environment variables in Railway
- Make sure all `TRADOVATE_*` variables are set
- Verify credentials are correct
- Check `TRADOVATE_ENV` is `demo` or `live`

### ❌ "No accounts available"
**Fix**: Check Railway logs for authentication errors
- Wrong credentials?
- API access enabled in Tradovate?

### ❌ Trades not copying
**Check**:
- Is COPY ON? (green button)
- Master account selected?
- Follower accounts selected?
- Configuration saved?

## URLs You Need

- **Tradovate Demo**: https://demo.tradovateapi.com/
- **Tradovate Live**: https://live.tradovateapi.com/
- **Railway Dashboard**: https://railway.app/dashboard
- **GitHub**: https://github.com

## What's Next?

### Testing Checklist
- [ ] Deploy with demo environment
- [ ] Select accounts
- [ ] Press COPY ON
- [ ] Place 1-contract test trade
- [ ] Verify copy successful
- [ ] Test COPY OFF stops copying
- [ ] Test with different symbols
- [ ] Test reconnection (airplane mode on/off)

### Going Live (Only After Thorough Testing!)
1. In Railway variables, change: `TRADOVATE_ENV=live`
2. Restart deployment
3. Start with 1 contract trades
4. Monitor closely

## Cost

✅ **FREE** - Railway gives $5/month credits  
✅ Your app uses ~$2-3/month  
✅ No credit card needed to start  

## Support

- **Full docs**: See `README.md`
- **Architecture**: See `ARCHITECTURE.md`
- **Deployment details**: See `DEPLOYMENT.md`
- **Railway logs**: Real-time errors and events

---

🎉 **That's it!** You now have a 24/7 trade copier running in the cloud.

**Total time**: ~5 minutes  
**Cost**: FREE  
**Access**: From anywhere (phone, tablet, computer)
