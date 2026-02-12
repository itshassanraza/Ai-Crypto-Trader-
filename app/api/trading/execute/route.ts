import { NextRequest, NextResponse } from 'next/server';
import { placeMarketOrder, getAccountBalance } from '@/lib/api/binance';
import { Trade } from '@/lib/types/trading';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { symbol, side, quantity, reasoning } = body;

        // Validate input
        if (!symbol || !side || !quantity) {
            return NextResponse.json(
                { error: 'Missing required parameters: symbol, side, quantity' },
                { status: 400 }
            );
        }

        if (!['BUY', 'SELL'].includes(side)) {
            return NextResponse.json(
                { error: 'Invalid side. Must be BUY or SELL' },
                { status: 400 }
            );
        }

        console.log(`[v0] Executing ${side} order for ${symbol} quantity=${quantity}`);

        // Execute the trade
        const order = await placeMarketOrder(symbol, side, quantity);

        // Calculate trade details
        const executedQuantity = parseFloat(order.executedQty);
        let executedPrice = 0;

        if (order.fills && order.fills.length > 0) {
            const totalCost = order.fills.reduce(
                (sum, fill) => sum + parseFloat(fill.price) * parseFloat(fill.qty),
                0
            );
            const totalQty = order.fills.reduce((sum, fill) => sum + parseFloat(fill.qty), 0);
            executedPrice = totalQty > 0 ? totalCost / totalQty : 0;
        }

        const trade: Trade = {
            id: `${order.orderId}-${Date.now()}`,
            timestamp: order.transactTime,
            symbol,
            side,
            price: executedPrice,
            quantity: executedQuantity,
            total: executedQuantity * executedPrice,
            aiReasoning: reasoning || '',
            status: 'completed',
        };

        return NextResponse.json({
            success: true,
            trade,
            orderId: order.orderId,
            status: order.status,
        });
    } catch (error) {
        console.error('Execute API error:', error);
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to execute trade',
                success: false,
            },
            { status: 500 }
        );
    }
}
