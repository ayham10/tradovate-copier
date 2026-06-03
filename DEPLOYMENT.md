# 🚀 Deployment Guide

## Quick Start (5 Minutes)

### 1. Get Tradovate API Credentials

Log into Tradovate and navigate to API settings:

**Demo Environment**: https://demo.tradovateapi.com/  
**Live Environment**: https://live.tradovateapi.com/

Create an API application and save:
- App ID (this is your API Key)
- Secret Key (this is your API Secret)
- Your Tradovate username
- Your Tradovate password
- CID (Customer ID - found in your account settings)

### 2. Create GitHub Repository

```bash
cd tradovate-copier
git init
git add .
git commit -m "Initial commit"
git branch -M main

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/tradovate-copier.git
git push -u origin main
```

### 3. Deploy to Railway

#### a) Create Railway Account
- Go to https://railway.app
- Sign up with GitHub

#### b) Create New Project
1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Choose your `tradovate-copier` repository
4. Railway will start deploying automatically

#### c) Add PostgreSQL Database
1. In your project, click **"+ New"**
2. Select **"Database"** → **"PostgreSQL"**
3. Railway automatically links it to your app

#### d) Configure Environment Variables
1. Click on your service
2. Go to **"Variables"** tab
3. Add these variables:

```
TRADOVATE_API_KEY=your_app_id_here
TRADOVATE_API_SECRET=your_secret_key_here
TRADOVATE_USERNAME=your_username
TRADOVATE_PASSWORD=your_password
TRADOVATE_CID=your_customer_id
TRADOVATE_ENV=demo
PORT=3001
NODE_ENV=production
```

**⚠️ Important**: Start with `demo` environment!

#### e) Generate Public URL
1. Go to **"Settings"** tab
2. Click **"Generate Domain"**
3. Copy your URL (e.g., `your-app.up.railway.app`)

### 4. Access Your App

1. Open the Railway URL in any browser
2. Works on desktop, tablet, and phone!
3. Bookmark it for easy access

## Environment Variables Explained

| Variable | Description | Example |
|----------|-------------|---------|
| `TRADOVATE_API_KEY` | Your API App ID from Tradovate | `abc123def456` |
| `TRADOVATE_API_SECRET` | Your API Secret Key | `secret789xyz` |
| `TRADOVATE_USERNAME` | Your Tradovate login username | `trader123` |
| `TRADOVATE_PASSWORD` | Your Tradovate login password | `yourpassword` |
| `TRADOVATE_CID` | Customer ID from Tradovate account | `12345` |
| `TRADOVATE_ENV` | Use `demo` for testing, `live` for real trading | `demo` |
| `DATABASE_URL` | Auto-set by Railway PostgreSQL | (automatic) |
| `PORT` | Server port (Railway uses this) | `3001` |
| `NODE_ENV` | Environment mode | `production` |

## Verifying Deployment

### Check Logs

In Railway:
1. Click on your service
2. Go to **"Deployments"** tab
3. Click on the latest deployment
4. View logs

Look for these messages:
```
✅ Database initialized
🔐 Authenticating with Tradovate...
✅ Authentication successful
📋 Fetching accounts...
✅ Found X accounts
🔌 Connecting to Tradovate WebSocket...
✅ WebSocket connected
✅ WebSocket authorized
🚀 Server running on port 3001
```

### Test the App

1. Open your Railway URL
2. Should see "Connected" status in top right
3. Should see your Tradovate accounts listed
4. Try selecting master and follower accounts
5. Click "Save Configuration"
6. Press "COPY ON" button

## Switching to Live Trading

**⚠️ ONLY AFTER EXTENSIVE TESTING WITH DEMO!**

1. In Railway environment variables:
   - Change `TRADOVATE_ENV` from `demo` to `live`
2. Restart deployment
3. Verify connection to live API in logs
4. Start with small quantities!

## Updating the App

To deploy updates:

```bash
# Make your changes
git add .
git commit -m "Your update description"
git push

# Railway auto-deploys from GitHub!
```

## Monitoring

### Railway Dashboard

- **Metrics**: CPU, Memory, Network usage
- **Logs**: Real-time application logs
- **Deployments**: History of all deployments

### Check Connection Status

The app shows connection status:
- **Green dot**: Connected to Tradovate
- **Red dot**: Disconnected (check logs)

### Trade Log

- Shows all copied trades
- Green checkmark = success
- Red X = failed (hover for error)

## Troubleshooting

### Deployment Failed

**Check build logs**:
- Go to Deployments tab
- Click failed deployment
- Read error messages

Common issues:
- Missing `package.json`
- Syntax errors in code
- Missing environment variables

### App Won't Connect

**Check logs for**:
```
❌ Authentication error
❌ WebSocket error
```

**Solutions**:
1. Verify all environment variables are correct
2. Check Tradovate credentials are valid
3. Ensure `TRADOVATE_ENV` matches your account type
4. Try regenerating API credentials in Tradovate

### Database Errors

**Symptoms**:
```
❌ Database initialization error
❌ Connection refused
```

**Solutions**:
1. Ensure PostgreSQL service is running in Railway
2. Check `DATABASE_URL` is automatically set
3. Restart the deployment

### Trades Not Copying

**Check**:
1. COPY button is ON (green)
2. Master account selected
3. Follower accounts selected
4. Configuration saved
5. Trade log for error messages

**In Railway logs, look for**:
```
🎯 Processing master fill
❌ Failed to copy trade: [error message]
```

## Performance & Costs

### Railway Free Tier

- $5 free credits per month
- Enough for personal use
- No credit card required initially

### Estimated Usage

- **Backend**: ~0.5GB RAM, minimal CPU
- **Database**: ~100MB storage
- **Bandwidth**: Minimal (WebSocket is efficient)

**Expected cost**: Free tier is usually sufficient for personal use

### Scaling

If you need more:
- **Hobby Plan**: $5/month
- **Pro Plan**: $20/month
- Both include generous resources

## Security Best Practices

### 1. Environment Variables
- ✅ Store credentials in Railway variables
- ❌ Never commit `.env` file to git
- ❌ Never share credentials

### 2. API Access
- Use dedicated API credentials
- Rotate credentials periodically
- Monitor API usage in Tradovate

### 3. Testing
- Always test with demo accounts first
- Test failure scenarios
- Monitor logs closely during initial live use

## Backup & Recovery

### Configuration Backup

Your configuration is stored in the PostgreSQL database. Railway automatically backs up databases.

To export configuration:
1. Connect to Railway PostgreSQL
2. Export `copier_config` table

### Restore Process

If you need to redeploy:
1. Create new Railway project
2. Add PostgreSQL
3. Set environment variables
4. Database schema is automatically created
5. Reconfigure accounts in UI

## Getting Help

### Check These First

1. **Railway Logs**: Most errors show here
2. **Browser Console**: For frontend issues (F12 → Console)
3. **Tradovate API Status**: Check if API is operational
4. **README.md**: Full feature documentation

### Common Error Messages

| Error | Cause | Solution |
|-------|-------|----------|
| Authentication failed | Wrong credentials | Verify env variables |
| Contract not found | Invalid symbol | Check symbol exists |
| Insufficient margin | Account balance low | Add funds or reduce quantity |
| WebSocket disconnected | Network issue | System auto-reconnects |

## Next Steps

After successful deployment:

1. ✅ Test with demo accounts
2. ✅ Verify trades copy correctly
3. ✅ Test reconnection (toggle airplane mode)
4. ✅ Test COPY ON/OFF toggle
5. ✅ Review trade logs
6. ✅ When confident, switch to live (carefully!)

---

## Quick Reference

**Railway Dashboard**: https://railway.app/dashboard  
**Tradovate Demo API**: https://demo.tradovateapi.com/  
**Tradovate Live API**: https://live.tradovateapi.com/  
**Tradovate API Docs**: https://api.tradovate.com/

---

🎉 **You're all set!** Your trade copier is now running 24/7 in the cloud.
