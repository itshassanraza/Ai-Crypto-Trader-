import { NextRequest, NextResponse } from 'next/server';
import { Trade } from '@/lib/types/trading';

// In-memory store for trade history (in production, use a database)
let tradeHistory: Trade[] = [];

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const limit = parseInt(searchParams.get('limit') || '100');

        // Return most recent trades
        const recentTrades = tradeHistory
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, limit);

        return NextResponse.json({
            trades: recentTrades,
            total: tradeHistory.length,
            timestamp: Date.now(),
        });
    } catch (error) {
        console.error('History API GET error:', error);
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to fetch trade history',
            },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { trade } = body;

        if (!trade) {
            return NextResponse.json(
                { error: 'Missing trade data' },
                { status: 400 }
            );
        }

        // Add to history
        tradeHistory.push(trade);

        // Keep only last 1000 trades in memory
        if (tradeHistory.length > 1000) {
            tradeHistory = tradeHistory.slice(-1000);
        }

        return NextResponse.json({
            success: true,
            trade,
            historyLength: tradeHistory.length,
        });
    } catch (error) {
        console.error('History API POST error:', error);
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to save trade',
            },
            { status: 500 }
        );
    }
}
