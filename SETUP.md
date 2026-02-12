# Crypto Trading Dashboard - Complete Setup Guide

This guide will walk you through setting up your autonomous crypto trading dashboard with real Binance and Groq API integration.

## Prerequisites

- Node.js 18+ installed
- A Binance account (spot trading enabled)
- A Groq API account
- Basic understanding of cryptocurrency trading
- Environment where you can set environment variables

## Step 1: Get Your Binance API Keys

### Creating API Keys

1. Log in to your Binance account at https://www.binance.com
2. Click on your profile icon → API Management
3. Create a new API key:
   - Label: "Trading Bot" (or whatever you prefer)
   - Restrictions: Enable "Spot Trading"
4. **IMPORTANT**: Restrict by IP address to your server's IP for security
5. Copy your:
   - API Key
   - Secret Key (save this securely!)

### API Key Permissions

Make sure your API key has:
- ✅ Read
- ✅ Spot Trading (BUY/SELL)
- ❌ Margin Trading (not needed)
- ❌ Futures Trading (not needed)

## Step 2: Get Your Groq API Key

1. Go to https://console.groq.com
2. Sign up or log in
3. Create a new API key
4. Copy your API key
5. Keep track of your API usage/credits

## Step 3: Configure Environment Variables

### For Local Development (.env.local)

Create a `.env.local` file in your project root:

```env
BINANCE_API_KEY=your_binance_api_key_here
BINANCE_API_SECRET=your_binance_api_secret_here
GROQ_API_KEY=your_groq_api_key_here
```

### For Vercel Deployment

1. Go to your Vercel project settings
2. Navigate to Environment Variables
3. Add the three variables:
   - `BINANCE_API_KEY`
   - `BINANCE_API_SECRET`
   - `GROQ_API_KEY`
4. Make sure they're enabled for Production, Preview, and Development environments

## Step 4: Install Dependencies

```bash
# Using npm
npm install

# Using pnpm (recommended)
pnpm install

# Using yarn
yarn install
```

The installation will automatically add:
- `ai` - Vercel AI SDK for LLM integration
- `@ai-sdk/openai` - OpenAI-compatible API client for Groq

## Step 5: Test Your Setup

### Run Development Server

```bash
npm run dev
# or
pnpm dev
```

The app should be available at http://localhost:3000

### Verify API Connections

1. Open the dashboard in your browser
2. Check the header - look for any error messages
3. The price cards should show live BTC, ETH, XRP, SOL prices
4. If prices are loading, your Binance API is working

### Test Market Data

Click the interval buttons (1m, 5m, 15m) on the chart to verify market data is loading.

## Step 6: Start with Demo Mode (Recommended)

Before enabling real trading:

1. Set `ENABLE_TRADING: false` in `/lib/config/trading.ts`
2. Run through the full trading flow
3. Verify all components work correctly
4. Check logs for any errors

## Step 7: Enable Real Trading

Once you're confident everything works:

1. Set `ENABLE_TRADING: true` in `/lib/config/trading.ts`
2. **START WITH SMALL AMOUNTS**
3. Monitor the first few trades closely
4. Watch the console logs for the trading loop execution

## Configuration Options

Edit `/lib/config/trading.ts` to customize:

```typescript
// Change AI decision frequency (default: 60 seconds)
LOOP_INTERVAL: 60000

// Adjust portfolio risk per trade (default: 10%)
TRADE_AMOUNT_PERCENT: 0.1

// Add/remove cryptocurrencies
TRADING_SYMBOLS: ['BTCUSDT', 'ETHUSDT', 'XRPUSDT', 'SOLUSDT']

// Adjust AI creativity (0.0-1.0, lower = consistent)
AI_TEMPERATURE: 0.3
```

## Running on Vercel

### Deploy to Production

1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy!

```bash
# Or deploy from CLI
vercel deploy --prod
```

### Enable Bot on Production

The bot will start automatically once:
1. Environment variables are set
2. You visit the dashboard
3. You click "Start Trading"

## Troubleshooting

### "API keys not configured" Error

- Verify `.env.local` exists (for local)
- Check environment variables in Vercel settings
- Ensure no extra spaces in API keys
- Restart dev server after adding env vars

### "Failed to connect to Binance" Error

- Check Binance API key is correct
- Verify Binance API permissions are enabled
- Check your IP address is whitelisted (if restricted)
- Check if Binance API is experiencing downtime

### "Groq API Error"

- Verify Groq API key is correct
- Check if you have sufficient API credits
- Review Groq console for any issues

### Trades Not Executing

- Verify Binance account has sufficient balance
- Check order size meets minimum requirements (usually 10 USDT)
- Ensure "Spot Trading" permission is enabled
- Check portfolio is loading (might need to wait on first load)

### No Market Data Showing

- Check internet connection
- Verify Binance API is accessible
- Check browser console for specific errors
- Try refreshing the page

## Security Best Practices

### Before Going Live

1. **Use IP Whitelist**: Restrict your API key to your server's IP
2. **Use Read-Only First**: Create a read-only key for testing
3. **Limit Permissions**: Only enable "Spot Trading"
4. **Use Secure Password**: Ensure your Binance/Groq accounts have strong passwords
5. **Enable 2FA**: Enable two-factor authentication on both accounts

### During Operation

1. **Monitor Regularly**: Check the dashboard frequently
2. **Watch the Logs**: Monitor console logs for errors
3. **Have Kill Switch**: Be ready to stop the bot manually
4. **Review Trades**: Audit all trades executed
5. **Keep Secrets Safe**: Never commit API keys to git

### Environment Security

- Use `.env.local` for local development (add to .gitignore)
- Use Vercel dashboard for production secrets
- Never log API keys
- Rotate keys periodically
- Use separate keys for testing vs. production

## Monitoring Your Bot

### Daily Checks

- [ ] Portfolio value changes make sense
- [ ] Trade history shows reasonable trades
- [ ] No error messages in console
- [ ] AI analysis is coherent
- [ ] No unusual trading patterns

### Weekly Reviews

- [ ] Total profit/loss analysis
- [ ] Win rate calculation
- [ ] Risk assessment
- [ ] Configuration adjustments needed?

### Monthly Maintenance

- [ ] Update dependencies: `npm update`
- [ ] Review API usage/costs
- [ ] Adjust trading parameters if needed
- [ ] Test backup/recovery procedures

## Common Settings to Adjust

### More Aggressive Trading
```typescript
TRADE_AMOUNT_PERCENT: 0.2  // Risk 20% instead of 10%
LOOP_INTERVAL: 30000       // Trade every 30 seconds
```

### More Conservative Trading
```typescript
TRADE_AMOUNT_PERCENT: 0.05 // Risk 5% per trade
LOOP_INTERVAL: 120000      // Trade every 2 minutes
```

### Add More Coins
```typescript
TRADING_SYMBOLS: [
  'BTCUSDT', 'ETHUSDT', 'XRPUSDT', 'SOLUSDT',
  'ADAUSDT', 'MATICUSDT'
]
```

## Getting Help

### Documentation
- [Binance API Docs](https://binance-docs.github.io/apidocs/)
- [Groq API Docs](https://console.groq.com/docs)
- [Vercel AI SDK Docs](https://sdk.vercel.ai)
- [Next.js Docs](https://nextjs.org/docs)

### Community
- Binance: [Help Center](https://www.binance.com/en/support)
- Groq: [Community](https://community.groq.com)
- Check GitHub Issues for common problems

### Emergency Stop

If something goes wrong:
1. Click "Stop Trading" immediately
2. Check error messages
3. Stop the server: `Ctrl+C`
4. Fix the issue
5. Restart

## Next Steps

1. ✅ Install and configure the dashboard
2. ✅ Test with demo mode first
3. ✅ Monitor AI decisions for 24 hours
4. ✅ Verify profitable trades
5. ✅ Start real trading with small amounts
6. ✅ Scale up gradually as confidence grows

## Remember

⚠️ **Trading involves risk. Only trade what you can afford to lose.**

- Start small
- Monitor actively
- Understand the AI decisions
- Have a manual override ready
- Never risk more than 1-2% of your capital per trade

Good luck, and trade responsibly!
