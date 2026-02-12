// Core trading types and interfaces
import { PolymarketMarket } from '@/lib/api/polymarket';

export interface PriceData {
  symbol: string;
  currentPrice: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  timestamp: number;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Trade {
  id: string;
  timestamp: number;
  symbol: string;
  side: 'BUY' | 'SELL';
  price: number;
  quantity: number;
  total: number;
  aiReasoning: string;
  status: 'completed' | 'pending' | 'failed';
}

export interface Portfolio {
  totalBalance: number;
  totalBalanceUSDT: number;
  assets: {
    [symbol: string]: {
      quantity: number;
      averagePrice: number;
      currentPrice: number;
      totalValue: number;
      unrealizedPL: number;
      unrealizedPLPercent: number;
    };
  };
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  timestamp: number;
}

export interface AIAnalysis {
  timestamp: number;
  marketData: {
    [symbol: string]: {
      price: number;
      change24h: number;
      trend: 'up' | 'down' | 'neutral';
    };
  };
  decision: 'BUY' | 'SELL' | 'HOLD';
  targetSymbol?: string;
  reasoning: string;
  confidence: number;
  technicalIndicators?: {
    rsi?: number;
    macd?: number;
    movingAverage20?: number;
  };
  predictions?: PolymarketMarket[];
}

export interface TradingState {
  isLooping: boolean;
  mode: 'auto' | 'manual';
  stopLimit?: number;
  bidLimit?: number;
  confirmation: AIAnalysis | null;
  prices: { [symbol: string]: PriceData };
  portfolio: Portfolio | null;
  tradeHistory: Trade[];
  lastAnalysis: AIAnalysis | null;
  error: string | null;
  loading: boolean;
}

export interface BinanceKline {
  time: number;
  open: string;
  high: string;
  low: string;
  close: string;
  volume: string;
}

export interface BinanceAccountBalance {
  asset: string;
  free: string;
  locked: string;
}

export interface BinanceOrder {
  symbol: string;
  orderId: number;
  clientOrderId: string;
  transactTime: number;
  price: string;
  origQty: string;
  executedQty: string;
  cummulativeQuoteQty: string;
  status: string;
  timeInForce: string;
  type: string;
  side: string;
  fills: Array<{
    price: string;
    qty: string;
    commission: string;
    commissionAsset: string;
  }>;
}

export interface ApiLog {
  id: string;
  timestamp: number;
  method: string;
  url: string;
  status?: number;
  duration?: number;
  requestBody?: any;
  responseBody?: any;
}
