import { NextRequest, NextResponse } from 'next/server';
import { analyzeMarketAndDecide } from '@/lib/api/groq';
import { getCryptoPredictions } from '@/lib/api/polymarket';
import { PriceData, Portfolio, AIAnalysis } from '@/lib/types/trading';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { prices, portfolio, recentTrades, technicalIndicators } = body;

        console.log(`[API] Analyze request received. Active Symbols: ${body.activeSymbols?.join(', ') || 'None provided'}`);

        // Validate input
        if (!prices || Object.keys(prices).length === 0) {
            return NextResponse.json(
                { error: 'Missing or empty prices data' },
                { status: 400 }
            );
        }

        // Fetch Polymarket predictions for context
        const predictions = await getCryptoPredictions('Bitcoin');

        // Call Groq AI for analysis
        let analysis;
        try {
            analysis = await analyzeMarketAndDecide({
                prices,
                portfolio,
                recentTrades: recentTrades || [],
                technicalIndicators,
                predictions,
                activeSymbols: body.activeSymbols // Pass it through
            });
        } catch (e) {
            console.warn('AI Analysis failed, falling back to mock decision:', e);
            analysis = {
                timestamp: Date.now(),
                marketData: Object.fromEntries(
                    Object.entries(prices).map(([symbol, data]: [string, any]) => [symbol, { price: data.currentPrice, change24h: data.changePercent24h, trend: 'neutral' }])
                ),
                decision: 'HOLD',
                reasoning: 'AI Service Unavailable (Check API Key). Holding position to be safe.',
                confidence: 0,
                technicalIndicators: {},
                predictions: []
            };
        }

        return NextResponse.json(analysis);
    } catch (error) {
        console.error('Analysis API error:', error);
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : 'Failed to analyze market',
                decision: 'HOLD',
                marketData: {},
                reasoning: 'Internal Error',
                confidence: 0
            },
            { status: 500 }
        );
    }
}
