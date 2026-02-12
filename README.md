# Crypto Trading Dashboard - AI-Powered Autonomous Trading

A real-time cryptocurrency trading dashboard with autonomous AI-driven trading capabilities, powered by Binance API and Groq's language models.

## Features

- **Real-Time Market Data**: Live price updates for BTC, ETH, XRP, and SOL
- **AI-Powered Trading**: Autonomous trading decisions made every 60 seconds using Groq's Mixtral LLM
- **Portfolio Tracking**: Real-time balance and holdings overview
- **Trade History**: Detailed log of all executed trades
- **Interactive Charts**: Real-time candlestick and line charts with multiple timeframes (1m, 5m, 15m)
- **Professional Dashboard**: Dark-themed UI with responsive design
- **Technical Analysis**: RSI, MACD, moving averages for AI decision-making

## Setup Instructions

### 1. Environment Variables

Add the following environment variables to your Vercel project or `.env.local` file:

```env
BINANCE_API_KEY=your_binance_api_key
BINANCE_API_SECRET=your_binance_api_secret
GROQ_API_KEY=your_groq_api_key
```

### Getting Your API Keys

#### Binance API
1. Go to [Binance API Management](https://www.binance.com/en/account/api-management)
2. Create a new API key
3. Enable "Spot Trading" and "Read" permissions
4. **Important**: Restrict the key to a specific IP address for security
5. Copy your API Key and Secret Key

#### Groq API
1. Sign up at [Groq Console](https://console.groq.com)
2. Create a new API key
3. Copy your API key

### 2. Installation

```bash
# Clone the repository
git clone <your-repo-url>

# Install dependencies
npm install
# or
pnpm install

# Run development server
npm run dev
# or
pnpm dev
```

### 3. Start Trading

1. Open the dashboard at `http://localhost:3000`
2. Click the **"Start Trading"** button to begin the autonomous trading loop
3. The AI will analyze market conditions and execute trades every 60 seconds
4. Monitor trades in the "Trade History" section

## Architecture

### Tech Stack
- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Recharts for charts
- **AI/LLM**: Vercel AI SDK 6, Groq (Mixtral-8x7b)
- **Trading API**: Binance REST API
- **State Management**: React hooks, context API

### File Structure

```
lib/
├── api/
│   ├── binance.ts         # Binance API client
│   └── groq.ts            # Groq AI integration
├── hooks/
│   └── useTrading.ts      # Main trading state hook
├── types/
│   └── trading.ts         # TypeScript interfaces
└── utils/
    └── technicalIndicators.ts  # Technical analysis calculations

app/
├── api/trading/
│   ├── market.ts          # Get market prices & charts
│   ├── analyze.ts         # AI market analysis
│   ├── execute.ts         # Execute trades
│   ├── portfolio.ts       # Portfolio data
│   └── history.ts         # Trade history
└── page.tsx               # Main dashboard

components/trading/
├── PriceCard.tsx          # Single crypto price display
├── PriceGrid.tsx          # Grid of crypto prices
├── Portfolio.tsx          # Portfolio overview
├── TradeHistory.tsx       # Trade history table
├── TradingChart.tsx       # Interactive charts
├── AIAnalysisPanel.tsx    # AI reasoning & decision
└── ControlPanel.tsx       # Start/stop trading
```

## How the AI Trading Loop Works

Every 60 seconds, the system:

1. **Fetches Market Data**: Gets current prices and 15-minute candlestick data for all coins
2. **Calculates Technical Indicators**: Computes RSI, MACD, moving averages
3. **Calls AI Analysis**: Sends market data to Groq's Mixtral model
4. **Parses Decision**: Extracts BUY/SELL/HOLD decision from AI response
5. **Executes Trade**: If BUY or SELL, places a market order on Binance
6. **Updates Dashboard**: Refreshes portfolio and trade history

## AI Decision Logic

The Groq AI model receives:
- Current prices for all 4 cryptocurrencies
- 24-hour price changes and trends
- Current portfolio holdings and balance
- Recent trade history
- Technical indicators (RSI, MACD, moving averages)

The AI decides:
- **BUY**: When technical indicators suggest upward momentum
- **SELL**: When technical indicators suggest downward momentum  
- **HOLD**: When market conditions are neutral or risky

## Risk Management

⚠️ **Important**: This is an experimental trading bot. Use with caution:

- Only trades 10% of your balance per trade
- Requires explicit API key restrictions on Binance
- Test with small amounts first
- Monitor the AI decisions carefully
- The bot can make losses if market conditions are unfavorable
- Always have manual trading controls ready
- Developer is not responsible for any kind loss

## API Endpoints

### Market Data
```
GET /api/trading/market
GET /api/trading/market?symbol=BTCUSDT&interval=1m&limit=100
```

### AI Analysis
```
POST /api/trading/analyze
Body: { prices, portfolio, recentTrades, technicalIndicators }
```

### Execute Trade
```
POST /api/trading/execute
Body: { symbol, side: "BUY"|"SELL", quantity, reasoning }
```

### Portfolio
```
GET /api/trading/portfolio
```

### Trade History
```
GET /api/trading/history?limit=50
POST /api/trading/history
Body: { trade }
```

## Troubleshooting

### API Connection Issues
- Check your API keys are correct and not expired
- Ensure Binance API key has trading permissions enabled
- Verify API key IP whitelist on Binance includes your server IP

### AI Decisions Not Making Sense
- Check that Groq API key is valid
- Verify sufficient credits on Groq account
- Check technical indicator calculations in logs

### Trade Execution Fails
- Ensure Binance account has sufficient balance
- Check order size meets minimum requirements
- Verify Spot trading is enabled on Binance

## Development

### Running Tests
```bash
npm run test
```

### Building for Production
```bash
npm run build
npm start
```

### Environment-Specific Settings

Edit trading parameters in `lib/hooks/useTrading.ts`:
- Change loop interval from 60 seconds
- Adjust trade quantity (currently 10% of portfolio)
- Add more cryptocurrencies

## Performance Optimization

- Charts update every 30 seconds (configurable)
- Prices refresh every 10 seconds when loop is idle
- Trade history limited to last 1,000 trades in memory
- API calls are optimized with request batching

## Security Considerations

1. **Never commit API keys** to version control
2. **Use environment variables** for all sensitive data
3. **Restrict Binance API key** to specific IP and trading only
4. **Monitor your account** for suspicious activity
5. **Use read-only API key** for testing first
6. **Rate limit** your API calls appropriately

## Future Enhancements

- [ ] Database persistence for trade history
- [ ] Advanced charting with TradingView
- [ ] More technical indicators
- [ ] User portfolio customization
- [ ] Backtesting functionality
- [ ] Webhook notifications
- [ ] Multi-account support
- [ ] Advanced risk management

## License

MIT License - see LICENSE file for details

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review API documentation for Binance and Groq
3. Open an issue on GitHub

## Disclaimer

This trading bot is provided "as-is" without warranties. Cryptocurrency trading involves risk and potential loss. Always:
- Start with small amounts
- Understand the AI decision logic
- Monitor the bot actively
- Have manual override capabilities
- Never risk more than you can afford to lose

Trade responsibly! 🚀
