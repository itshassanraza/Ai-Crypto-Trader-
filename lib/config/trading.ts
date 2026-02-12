/**
 * Trading Configuration
 * Customize these settings to adjust trading behavior
 */

export const TRADING_CONFIG = {
  // Loop timing (in milliseconds)
  LOOP_INTERVAL: 60000, // 60 seconds between AI decisions
  PRICE_REFRESH_INTERVAL: 10000, // 10 seconds for price updates
  CHART_REFRESH_INTERVAL: 30000, // 30 seconds for chart data

  // Trading parameters
  TRADE_AMOUNT_PERCENT: 0.1, // Risk 10% of portfolio per trade
  MIN_TRADE_QUANTITY: 0.001, // Minimum trade quantity

  // Cryptocurrencies to trade
  // Cryptocurrencies to trade
  TRADING_SYMBOLS: ['BTCUSDT'], // Default trading symbol
  MONITORED_SYMBOLS: ['BTCUSDT', 'ETHUSDT', 'USDCUSDT', 'SOLUSDT', 'DOGEUSDT'], // Default monitored symbols

  // Universe of available coins for selection
  AVAILABLE_PAIRS: [
    'BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT',
    'ADAUSDT', 'DOGEUSDT', 'DOTUSDT', 'LINKUSDT', 'LTCUSDT',
    'MATICUSDT', 'TRXUSDT', 'BCHUSDT', 'SHIBUSDT', 'AVAXUSDT'
  ],

  // Technical indicator periods
  RSI_PERIOD: 14,
  MACD_FAST: 12,
  MACD_SLOW: 26,
  SMA_SHORT: 5,
  SMA_LONG: 20,

  // AI Model settings
  AI_MODEL: 'mixtral-8x7b-32768',
  AI_TEMPERATURE: 0.3, // Lower = more consistent, Higher = more creative
  AI_MAX_TOKENS: 200,

  // Chart settings
  CHART_CANDLES_LIMIT: 50,
  DEFAULT_INTERVAL: '5m' as const,

  // Data retention
  MAX_TRADE_HISTORY: 1000,

  // Risk management
  ENABLE_TRADING: true, // Set to false for demo mode
  MAX_DAILY_TRADES: 100,
  STOP_LOSS_PERCENT: 5, // Not yet implemented
};

export const API_ENDPOINTS = {
  MARKET: '/api/trading/market',
  ANALYZE: '/api/trading/analyze',
  EXECUTE: '/api/trading/execute',
  PORTFOLIO: '/api/trading/portfolio',
  HISTORY: '/api/trading/history',
};

export const ERROR_MESSAGES = {
  API_KEY_MISSING: 'API keys are not configured. Please set BINANCE_API_KEY and GROQ_API_KEY.',
  BINANCE_ERROR: 'Failed to connect to Binance API. Check your credentials and network.',
  GROQ_ERROR: 'Failed to connect to Groq API. Check your API key.',
  TRADE_FAILED: 'Trade execution failed. Check your balance and API permissions.',
  MARKET_DATA_ERROR: 'Failed to fetch market data.',
  PORTFOLIO_ERROR: 'Failed to fetch portfolio data.',
};

export const SUCCESS_MESSAGES = {
  TRADING_STARTED: 'Trading loop started. AI will make decisions every 60 seconds.',
  TRADING_STOPPED: 'Trading loop stopped.',
  TRADE_EXECUTED: 'Trade executed successfully.',
  DATA_UPDATED: 'Data updated.',
};
