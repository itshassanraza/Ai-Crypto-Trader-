# Quick Start - 5 Minute Setup

Already know what you're doing? Here's the quick version.

## 1. Get API Keys (2 min)

**Binance:**
- Go to https://www.binance.com/en/account/api-management
- Create new API key
- Enable Spot Trading
- Restrict to IP (optional but recommended)
- Copy API Key & Secret

**Groq:**
- Go to https://console.groq.com
- Create new API key
- Copy key

## 2. Configure Environment (1 min)

Create `.env.local`:
```env
BINANCE_API_KEY=your_key
BINANCE_API_SECRET=your_secret
GROQ_API_KEY=your_groq_key
```

## 3. Install & Run (2 min)

```bash
npm install
npm run dev
```

Open http://localhost:3000

## 4. Start Trading

1. See prices loading? Good.
2. Click "Start Trading"
3. Watch the AI work
4. Monitor trades in history

## Key Files

- **Config**: `lib/config/trading.ts` - Adjust trading parameters
- **Logic**: `lib/hooks/useTrading.ts` - Core trading loop
- **Components**: `components/trading/` - UI parts
- **API**: `app/api/trading/` - Backend endpoints

## Customization

```typescript
// lib/config/trading.ts

LOOP_INTERVAL: 60000        // AI decision frequency
TRADE_AMOUNT_PERCENT: 0.1   // Risk 10% per trade
TRADING_SYMBOLS: [...]      // Which coins to trade
ENABLE_TRADING: false       // Demo mode first!
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| No prices showing | Check Binance API key |
| Groq errors | Check Groq API key & credits |
| Trades not executing | Check Binance balance & permissions |
| Portfolio not loading | Wait a moment, API takes time |

## Important

⚠️ **Start small. Monitor actively. Never risk money you can't afford to lose.**

1. Test with demo mode first (`ENABLE_TRADING: false`)
2. Use small amounts initially
3. Monitor the first few trades
4. Read the full [SETUP.md](./SETUP.md) for security info
5. Read [README.md](./README.md) for architecture details

## Deploy to Production

```bash
# Add env vars in Vercel dashboard, then:
vercel deploy --prod
```

## Dashboard Tour

- **Price Grid**: BTC, ETH, XRP, SOL live prices
- **Charts**: Interactive candlestick/line charts
- **Portfolio**: Your holdings and balance
- **AI Panel**: Current AI analysis & reasoning
- **History**: All trades executed
- **Control**: Start/stop trading loop
- **Status**: Current loop status and errors

## Next

- Read [SETUP.md](./SETUP.md) for complete security guide
- Read [README.md](./README.md) for technical architecture
- Check `lib/config/trading.ts` for all options
- Monitor `console.log` outputs for trading activity

---

Questions? Check the troubleshooting section or review the full documentation files.

Trade smart, stay safe! 🚀
