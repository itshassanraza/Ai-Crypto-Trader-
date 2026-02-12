import crypto from 'crypto';
import { BinanceKline, BinanceAccountBalance, BinanceOrder, PriceData } from '@/lib/types/trading';

const BINANCE_API_BASE = process.env.BINANCE_USE_TESTNET === 'true'
  ? 'https://testnet.binance.vision/api/v3'
  : 'https://api.binance.com/api/v3';
const API_KEY = process.env.BINANCE_API_KEY;
const API_SECRET = process.env.BINANCE_API_SECRET;

if (!API_KEY || !API_SECRET) {
  console.warn('[v0] Missing Binance API keys. Trading features will not work.');
}

interface RequestConfig {
  method: 'GET' | 'POST' | 'DELETE';
  params?: Record<string, string | number>;
  requiresAuth?: boolean;
}

function generateSignature(query: string): string {
  return crypto
    .createHmac('sha256', API_SECRET || '')
    .update(query)
    .digest('hex');
}

function buildAuthHeader(): Record<string, string> {
  return {
    'X-MBX-APIKEY': API_KEY || '',
  };
}

async function makeRequest<T>(
  endpoint: string,
  config: RequestConfig = { method: 'GET', requiresAuth: false }
): Promise<T> {
  const { method, params = {}, requiresAuth } = config;

  let url = `${BINANCE_API_BASE}${endpoint}`;
  let body: string | undefined = undefined;

  // 1. Prepare parameters
  let finalParams: Record<string, string | number> = { ...params };

  if (requiresAuth) {
    finalParams.timestamp = Date.now();
  }

  // 2. Generate Query String
  const queryString = new URLSearchParams(
    Object.entries(finalParams).map(([k, v]) => [k, String(v)])
  ).toString();

  // 3. Handle Signature & Placement
  if (requiresAuth) {
    const signature = generateSignature(queryString);
    // For signed requests (GET or POST), Binance generally prefers params in query string
    // to avoid body/query mismatch issues.
    url += `?${queryString}&signature=${signature}`;

    // Body is empty for signed requests because we moved everything to URL
    body = undefined;
  } else {
    // Unsigned Requests
    if (method === 'GET' || method === 'DELETE') {
      if (queryString) {
        url += `?${queryString}`;
      }
    } else if (method === 'POST') {
      // Unsigned POST sends params in body
      body = queryString;
    }
  }

  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      ...(requiresAuth && buildAuthHeader()),
    },
    body,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Binance API error: ${response.status} ${errorData.msg || response.statusText}`
    );
  }

  return response.json();
}

// Public endpoints

export async function getCurrentPrices(symbols: string[]): Promise<{ [key: string]: PriceData }> {
  try {
    const prices: { [key: string]: PriceData } = {};

    console.log(`[Binance] Fetching current prices for: ${symbols.join(', ')}`);

    for (const symbol of symbols) {
      const ticker = await makeRequest<{
        symbol: string;
        lastPrice: string;
        highPrice: string;
        lowPrice: string;
        priceChangePercent: string;
        priceChange: string;
      }>(
        '/ticker/24hr',
        {
          method: 'GET',
          params: { symbol },
        }
      );

      const lastPrice = parseFloat(ticker.lastPrice);
      const priceChange = parseFloat(ticker.priceChange);

      prices[symbol] = {
        symbol,
        currentPrice: lastPrice,
        change24h: priceChange,
        changePercent24h: parseFloat(ticker.priceChangePercent),
        high24h: parseFloat(ticker.highPrice),
        low24h: parseFloat(ticker.lowPrice),
        timestamp: Date.now(),
      };
    }

    return prices;
  } catch (error) {
    console.error('[v0] Error fetching current prices:', error);
    throw error;
  }
}

export async function getKlines(
  symbol: string,
  interval: '1m' | '5m' | '15m' = '1m',
  limit: number = 100
): Promise<BinanceKline[]> {
  // console.log(`[Binance] Fetching Klines for ${symbol}`); // Optional, might be too noisy
  try {
    const data = await makeRequest<Array<number | string>[]>(
      '/klines',
      {
        method: 'GET',
        params: {
          symbol,
          interval,
          limit,
        },
      }
    );

    return data.map((kline) => ({
      time: kline[0] as number,
      open: kline[1] as string,
      high: kline[2] as string,
      low: kline[3] as string,
      close: kline[4] as string,
      volume: kline[7] as string,
    }));
  } catch (error) {
    console.error(`Error fetching klines for ${symbol}:`, error);
    throw error;
  }
}

// Private endpoints (require API key)

export async function getAccountBalance(): Promise<BinanceAccountBalance[]> {
  try {
    const account = await makeRequest<{
      balances: Array<{ asset: string; free: string; locked: string }>;
    }>(
      '/account',
      {
        method: 'GET',
        requiresAuth: true,
        params: {
          recvWindow: 5000,
        },
      }
    );

    return account.balances;
  } catch (error) {
    console.error('Error fetching account balance:', error);
    throw error;
  }
}

// Helper to strip extra decimals without rounding up
function floorToStep(quantity: number, stepSize: number): number {
  const precision = Math.round(-Math.log10(stepSize));
  const factor = Math.pow(10, precision);
  return Math.floor(quantity * factor) / factor;
}

async function getSymbolInfo(symbol: string) {
  try {
    const info = await makeRequest<{
      symbols: Array<{
        symbol: string;
        filters: Array<{
          filterType: string;
          minQty?: string;
          maxQty?: string;
          stepSize?: string;
        }>;
      }>;
    }>('/exchangeInfo', {
      method: 'GET',
      params: { symbol }
    });
    return info.symbols[0];
  } catch (e) {
    console.error('Error fetching symbol info:', e);
    return null;
  }
}

export async function placeMarketOrder(
  symbol: string,
  side: 'BUY' | 'SELL',
  quantity: number
): Promise<BinanceOrder> {
  try {
    // 1. Fetch filter rules to fix LOT_SIZE errors
    const symbolInfo = await getSymbolInfo(symbol);
    let validQuantity = quantity;

    if (symbolInfo) {
      const lotFilter = symbolInfo.filters.find(f => f.filterType === 'LOT_SIZE');
      if (lotFilter && lotFilter.stepSize && lotFilter.minQty) {
        const stepSize = parseFloat(lotFilter.stepSize);
        const minQty = parseFloat(lotFilter.minQty);

        // Floor to step size (e.g. 0.00123 -> 0.00100 for step 0.001)
        validQuantity = floorToStep(quantity, stepSize);

        // Ensure min quantity
        if (validQuantity < minQty) {
          // Determine if we should throw or just try minQty
          // For a sell, if we have less than minQty, we can't sell. 
          // But generally "quantity" passed here is what we want to trade.
          console.warn(`[v0] Adjusted quantity ${validQuantity} is below minQty ${minQty}. Setting to minQty.`);
          validQuantity = minQty;
        }

        console.log(`[v0] Adjusted ${symbol} quantity: ${quantity} -> ${validQuantity} (Step: ${stepSize})`);
      }
    }

    const order = await makeRequest<BinanceOrder>(
      '/order',
      {
        method: 'POST',
        requiresAuth: true,
        params: {
          symbol,
          side,
          type: 'MARKET',
          quantity: validQuantity, // Send number, makeRequest handles toString equivalent or JSON stringify
          recvWindow: 5000,
        },
      }
    );

    return order;
  } catch (error) {
    console.error(`Error placing ${side} order for ${symbol}:`, error);
    throw error;
  }
}

export async function getOpenOrders(symbol?: string): Promise<BinanceOrder[]> {
  try {
    const params: Record<string, string | number> = { recvWindow: 5000 };
    if (symbol) params.symbol = symbol;

    const orders = await makeRequest<BinanceOrder[]>(
      '/openOrders',
      {
        method: 'GET',
        requiresAuth: true,
        params,
      }
    );

    return orders;
  } catch (error) {
    console.error('Error fetching open orders:', error);
    throw error;
  }
}

export async function cancelOrder(symbol: string, orderId: number): Promise<BinanceOrder> {
  try {
    const order = await makeRequest<BinanceOrder>(
      '/order',
      {
        method: 'DELETE',
        requiresAuth: true,
        params: {
          symbol,
          orderId,
          recvWindow: 5000,
        },
      }
    );

    return order;
  } catch (error) {
    console.error(`Error canceling order ${orderId} for ${symbol}:`, error);
    throw error;
  }
}
