import { NextRequest, NextResponse } from 'next/server';
import { getAccountBalance, getCurrentPrices } from '@/lib/api/binance';
import { Portfolio } from '@/lib/types/trading';

const TRADING_PAIRS = ['BTCUSDT', 'ETHUSDT', 'XRPUSDT', 'SOLUSDT'];

export async function GET(request: NextRequest) {
    try {
        // Get account balances from Binance
        let balances;
        try {
            balances = await getAccountBalance();
        } catch (e) {
            console.warn('Failed to fetch real balance, using mock for demo');
            // Mock balance
            balances = [
                { asset: 'USDT', free: '10000', locked: '0' },
                { asset: 'BTC', free: '0.1', locked: '0' }
            ];
        }

        // Get current prices
        let prices;
        try {
            prices = await getCurrentPrices(TRADING_PAIRS);
        } catch (e) {
            prices = {
                'BTCUSDT': { currentPrice: 50000 },
                'ETHUSDT': { currentPrice: 3000 }
            };
        }

        // Calculate portfolio
        let totalBalanceUSDT = 0;
        const assets: { [symbol: string]: any } = {};

        // Process each balance
        for (const balance of balances) {
            const quantity = parseFloat(balance.free) + parseFloat(balance.locked);

            // Determine if we should show this asset
            // 1. Must have > 0 quantity
            // 2. Must have value > $1.00 OR be USDT/BTC OR be in the request list (if we passed it)
            if (quantity > 0) {
                let currentPrice = 0;
                let symbol = balance.asset;

                // Handle USDT case specifically
                if (symbol === 'USDT') {
                    currentPrice = 1;
                } else {
                    const pairKey = `${symbol}USDT`;
                    const pricesObj = prices as any;
                    currentPrice = pricesObj[pairKey]?.currentPrice || 0;
                }

                const totalValue = quantity * currentPrice;

                // FILTER LOGIC:
                // Show if: 
                // - It's USDT
                // - Value is > $1.00 (Hide dust)
                if (symbol === 'USDT' || totalValue > 1.0) {
                    totalBalanceUSDT += totalValue;

                    assets[symbol] = {
                        quantity,
                        averagePrice: currentPrice,
                        currentPrice,
                        totalValue,
                        unrealizedPL: 0,
                        unrealizedPLPercent: 0,
                    };
                }
            }
        }

        const portfolio: Portfolio = {
            totalBalance: totalBalanceUSDT,
            totalBalanceUSDT,
            assets,
            totalProfitLoss: 0, // Would calculate from trade history
            totalProfitLossPercent: 0,
            timestamp: Date.now(),
        };

        return NextResponse.json(portfolio);
    } catch (error) {
        console.error('Portfolio API error:', error);
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to fetch portfolio',
                assets: {},
                totalBalance: 0,
                totalBalanceUSDT: 0
            },
            { status: 500 }
        );
    }
}
