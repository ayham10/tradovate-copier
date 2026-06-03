# ✅ Deployment Checklist

Use this checklist to deploy your trade copier step-by-step.

---

## 📋 Pre-Deployment

- [ ] I have a Tradovate account
- [ ] I have API access enabled in Tradovate
- [ ] I have a GitHub account
- [ ] I have a Railway account (or will create one)
- [ ] I have read [START_HERE.md](START_HERE.md)
- [ ] I understand this is for personal use only
- [ ] I will test with demo accounts first

---

## 🔐 Get Tradovate API Credentials

- [ ] Log into Tradovate (demo.tradovateapi.com for testing)
- [ ] Go to Settings → API
- [ ] Click "Create New Application"
- [ ] Copy App ID (API Key)
- [ ] Copy Secret Key
- [ ] Copy Username
- [ ] Copy Password
- [ ] Copy CID (Customer ID)
- [ ] Save these credentials securely

---

## 💻 Push to GitHub

- [ ] Open terminal in project folder
- [ ] Run: `git init`
- [ ] Run: `git add .`
- [ ] Run: `git commit -m "Initial commit"`
- [ ] Create new repo on GitHub.com
- [ ] Run: `git remote add origin https://github.com/YOUR_USERNAME/tradovate-copier.git`
- [ ] Run: `git push -u origin main`
- [ ] Verify code is on GitHub

---

## 🚀 Deploy to Railway

- [ ] Go to railway.app
- [ ] Sign up / Log in with GitHub
- [ ] Click "New Project"
- [ ] Select "Deploy from GitHub repo"
- [ ] Choose your `tradovate-copier` repository
- [ ] Wait for initial deployment
- [ ] Click "+ New" → "Database" → "PostgreSQL"
- [ ] Go to your service → "Variables" tab
- [ ] Click "Raw Editor"
- [ ] Paste environment variables:
  ```
  TRADOVATE_API_KEY=your_app_id
  TRADOVATE_API_SECRET=your_secret
  TRADOVATE_USERNAME=your_username
  TRADOVATE_PASSWORD=your_password
  TRADOVATE_CID=your_cid
  TRADOVATE_ENV=demo
  PORT=3001
  NODE_ENV=production
  ```
- [ ] Save variables
- [ ] Go to "Settings" → "Generate Domain"
- [ ] Copy your Railway URL
- [ ] Wait for deployment to complete

---

## ✅ Verify Deployment

- [ ] Open Railway URL in browser
- [ ] See "Connected" status (green dot)
- [ ] See your Tradovate accounts listed
- [ ] No error messages visible
- [ ] Check Railway logs for "✅ WebSocket connected"

---

## ⚙️ Configure Accounts

- [ ] Select your Master Account
- [ ] Check at least one Follower Account
- [ ] Click "Save Configuration"
- [ ] See "Accounts updated successfully" message

---

## 🧪 Test with Demo

- [ ] Press "COPY ON" button (turns green)
- [ ] Open TradingView or Tradovate platform
- [ ] Place a small test trade on master (1 contract)
- [ ] Wait for trade to fill
- [ ] Check trade log shows copied trade with ✓
- [ ] Verify follower account received the trade
- [ ] Press "COPY OFF" button
- [ ] Place another test trade
- [ ] Verify it does NOT copy (should not appear in log)
- [ ] Press "COPY ON" again
- [ ] Test with different symbol
- [ ] Test with different quantity
- [ ] Test reconnection (enable airplane mode, then disable)

---

## 📱 Test from Mobile

- [ ] Open Railway URL on phone
- [ ] Verify UI works on mobile
- [ ] Can toggle COPY ON/OFF from phone
- [ ] Can see trade log on phone
- [ ] Can see connection status on phone
- [ ] Bookmark URL on phone for easy access

---

## 📊 Monitor Performance

- [ ] Check Railway logs regularly
- [ ] Monitor trade log for any ✗ (failures)
- [ ] Test during different market hours
- [ ] Test with multiple symbols
- [ ] Verify copy speed is < 1 second
- [ ] Check database logs (if needed)

---

## 🎯 Going Live (Only After Thorough Demo Testing!)

### ⚠️ DO NOT SKIP DEMO TESTING!

- [ ] All demo tests passed ✓
- [ ] Comfortable with system operation
- [ ] Understand all features
- [ ] Know how to stop copying (COPY OFF)
- [ ] Have backup plan if system fails
- [ ] Ready to monitor closely

### Switch to Live

- [ ] In Railway, go to Variables
- [ ] Change `TRADOVATE_ENV=demo` to `TRADOVATE_ENV=live`
- [ ] Save variables
- [ ] Restart deployment
- [ ] Check logs show "live" environment
- [ ] Verify connection to live API
- [ ] Start with 1 contract trades
- [ ] Monitor EVERY trade for first hour
- [ ] Gradually increase size only after confidence

---

## 📈 Ongoing Maintenance

### Daily
- [ ] Check trade log for any errors
- [ ] Verify "Connected" status
- [ ] Monitor for unusual behavior

### Weekly
- [ ] Check Railway logs for warnings
- [ ] Verify all follower accounts copying correctly
- [ ] Check database size (should be small)

### Monthly
- [ ] Review Railway usage (should be in free tier)
- [ ] Update dependencies if needed (git pull, redeploy)
- [ ] Backup trade history if desired

---

## 🆘 Emergency Procedures

### If System Malfunctions

- [ ] Press "COPY OFF" immediately
- [ ] Check Railway logs for errors
- [ ] Manually close positions if needed
- [ ] Contact Tradovate support if needed
- [ ] Review what went wrong before restarting

### If Connection Lost

- [ ] System will auto-reconnect (check logs)
- [ ] If not reconnecting, restart Railway deployment
- [ ] Check Tradovate API status
- [ ] Verify credentials are still valid

### If Trades Not Copying

- [ ] Check COPY is ON (green)
- [ ] Check accounts selected and saved
- [ ] Check Railway logs for errors
- [ ] Verify master account is correct
- [ ] Check follower accounts have margin

---

## 📞 Getting Help

- [ ] Check [README.md](README.md) for features
- [ ] Check [DEPLOYMENT.md](DEPLOYMENT.md) for deployment help
- [ ] Check Railway logs for error messages
- [ ] Check [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
- [ ] Review troubleshooting section in docs

---

## 🎉 Success Criteria

You're successful when:

- ✅ System runs 24/7 without intervention
- ✅ Trades copy consistently and quickly
- ✅ No errors in logs
- ✅ Can access from any device
- ✅ COPY ON/OFF works reliably
- ✅ Comfortable with the system
- ✅ Costs $0/month (free tier)

---

## ⚖️ Final Reminders

- ⚠️ This is for personal use only
- ⚠️ Trading involves risk
- ⚠️ Always monitor your trades
- ⚠️ Have a backup plan
- ⚠️ Start small and scale gradually
- ⚠️ Never risk more than you can afford to lose

---

**Good luck with your trade copier! 🚀**

*For detailed instructions, see [QUICKSTART.md](QUICKSTART.md)*
