import { NextRequest, NextResponse } from 'next/server';
import { getCurrentPrices, getKlines } from '@/lib/api/binance';
import { Candle, PriceData } from '@/lib/types/trading';

// Mock data when API fails
const MOCK_PRICES: { [key: string]: PriceData } = {
    'BTCUSDT': { symbol: 'BTCUSDT', currentPrice: 50000, change24h: 100, changePercent24h: 0.2, high24h: 51000, low24h: 49000, timestamp: Date.now() },
    'ETHUSDT': { symbol: 'ETHUSDT', currentPrice: 3000, change24h: 50, changePercent24h: 1.5, high24h: 3100, low24h: 2900, timestamp: Date.now() },
};

const TRADING_PAIRS = ['BTCUSDT', 'ETHUSDT', 'XRPUSDT', 'SOLUSDT'];

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const symbol = searchParams.get('symbol');
        const interval = (searchParams.get('interval') || '1m') as '1m' | '5m' | '15m';
        const limit = parseInt(searchParams.get('limit') || '100');

        // If asking for specific symbol klines
        if (symbol) {
            const klines = await getKlines(symbol, interval, limit);

            const candles: Candle[] = klines.map((kline) => ({
                time: kline.time,
                open: parseFloat(kline.open),
                high: parseFloat(kline.high),
                low: parseFloat(kline.low),
                close: parseFloat(kline.close),
                volume: parseFloat(kline.volume),
            }));

            return NextResponse.json({
                symbol,
                interval,
                candles,
                timestamp: Date.now(),
            });
        }

        // Get current prices for all trading pairs or specific requested pairs
        let prices;
        try {
            const symbolsParam = searchParams.get('symbols');
            const symbolsToFetch = symbolsParam ? symbolsParam.split(',') : TRADING_PAIRS;
            prices = await getCurrentPrices(symbolsToFetch);
        } catch (e) {
            console.warn('Failed to fetch real prices, using mock data for demo:', e);
            prices = MOCK_PRICES;
        }

        return NextResponse.json({
            prices,
            timestamp: Date.now(),
        });
    } catch (error) {
        console.error('Market API error:', error);
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to fetch market data',
                prices: {}, // Return empty prices to avoid frontend crash
            },
            { status: 500 }
        );
    }
}
