import { Candle } from '@/lib/types/trading';

/**
 * Calculate Relative Strength Index (RSI)
 * RSI > 70 suggests overbought, RSI < 30 suggests oversold
 */
export function calculateRSI(closes: number[], period: number = 14): number {
  if (closes.length < period + 1) return 50; // Neutral if not enough data

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = closes[closes.length - i] - closes[closes.length - i - 1];
    if (diff > 0) gains += diff;
    else losses += Math.abs(diff);
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return avgGain > 0 ? 100 : 0;

  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 * Returns MACD value (difference between fast and slow EMAs)
 */
export function calculateMACD(closes: number[]): number {
  if (closes.length < 26) return 0;

  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);

  return ema12 - ema26;
}

/**
 * Calculate Exponential Moving Average (EMA)
 */
export function calculateEMA(closes: number[], period: number): number {
  if (closes.length < period) return closes[closes.length - 1];

  const k = 2 / (period + 1);
  let ema = closes[0];

  for (let i = 1; i < closes.length; i++) {
    ema = closes[i] * k + ema * (1 - k);
  }

  return ema;
}

/**
 * Calculate Simple Moving Average (SMA)
 */
export function calculateSMA(closes: number[], period: number): number {
  if (closes.length < period) return closes[closes.length - 1];

  const sum = closes.slice(-period).reduce((a, b) => a + b, 0);
  return sum / period;
}

/**
 * Calculate volatility (standard deviation of returns)
 */
export function calculateVolatility(closes: number[], period: number = 20): number {
  if (closes.length < period) return 0;

  const returns: number[] = [];
  const recentCloses = closes.slice(-period);

  for (let i = 1; i < recentCloses.length; i++) {
    const ret = (recentCloses[i] - recentCloses[i - 1]) / recentCloses[i - 1];
    returns.push(ret);
  }

  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance =
    returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length;

  return Math.sqrt(variance);
}

/**
 * Extract closes from candles
 */
export function extractCloses(candles: Candle[]): number[] {
  return candles.map((c) => c.close);
}

/**
 * Analyze price trend
 */
export function analyzeTrend(closes: number[]): {
  shortTermTrend: 'up' | 'down' | 'neutral';
  longTermTrend: 'up' | 'down' | 'neutral';
  strength: number;
} {
  if (closes.length < 20) {
    return {
      shortTermTrend: 'neutral',
      longTermTrend: 'neutral',
      strength: 0,
    };
  }

  const sma5 = calculateSMA(closes, 5);
  const sma20 = calculateSMA(closes, 20);
  const currentPrice = closes[closes.length - 1];

  const shortTermTrend =
    currentPrice > sma5 ? 'up' : currentPrice < sma5 ? 'down' : 'neutral';
  const longTermTrend =
    sma5 > sma20 ? 'up' : sma5 < sma20 ? 'down' : 'neutral';

  // Calculate trend strength as percentage difference
  const strength = Math.abs((currentPrice - sma20) / sma20);

  return {
    shortTermTrend,
    longTermTrend,
    strength: Math.min(strength * 100, 100), // Cap at 100%
  };
}
