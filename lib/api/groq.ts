import Groq from 'groq-sdk';
import { PriceData, Portfolio, AIAnalysis } from '@/lib/types/trading';
import { PolymarketMarket } from '@/lib/api/polymarket';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || 'dummy-key',
  dangerouslyAllowBrowser: true // Use with caution, but needed if running client-side or Next.js edge
});

if (!process.env.GROQ_API_KEY) {
  console.warn('[v0] Missing GROQ_API_KEY. AI features will not work.');
}

const MODEL = 'llama-3.1-8b-instant';

interface MarketAnalysisInput {
  prices: { [symbol: string]: PriceData };
  portfolio: Portfolio | null;
  recentTrades: Array<{
    symbol: string;
    side: 'BUY' | 'SELL';
    price: number;
    timestamp: number;
  }>;
  technicalIndicators?: {
    [symbol: string]: {
      rsi?: number;
      macd?: number;
      movingAverage20?: number;
    };
  };
  predictions?: PolymarketMarket[];
  activeSymbols?: string[];
}

function buildAnalysisPrompt(input: MarketAnalysisInput): string {
  const { prices, portfolio, recentTrades, technicalIndicators, predictions, activeSymbols } = input;

  // STRICT LIMITS to prevent 13k+ token requests
  const MAJOR_PAIRS = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT'];

  // Use active trading symbols if provided, otherwise default to Major
  const FOCUS_PAIRS2 = activeSymbols && activeSymbols.length > 0 ? activeSymbols : MAJOR_PAIRS;

  // 1. Filter Prices: Only Focus Pairs + Portfolio Assets
  const relevantSymbols = new Set(FOCUS_PAIRS2);

  const priceContext = Object.entries(prices)
    .filter(([symbol]) => relevantSymbols.has(symbol) || relevantSymbols.has(`${symbol}USDT`))
    .slice(0, 10)
    .map(
      ([symbol, data]) =>
        `${symbol}: $${data.currentPrice.toFixed(2)} (24h: ${data.changePercent24h.toFixed(2)}%)`
    )
    .join('\n');

  // 2. Filter Portfolio: Only non-zero balance
  const portfolioContext =
    portfolio && portfolio.assets
      ? `\nPortfolio:\n${Object.entries(portfolio.assets)
        .filter(([_, asset]) => asset.quantity > 0)
        .slice(0, 5) // HARD CAP: Max 5 assets
        .map(
          ([symbol, asset]) =>
            `${symbol}: ${asset.quantity.toFixed(4)} ($${asset.totalValue.toFixed(0)})`
        )
        .join('\n')}\nBal: $${portfolio.totalBalanceUSDT.toFixed(0)}`
      : '\nNo Data';

  // 3. Filter Trades: Last 3 only
  const recentTradesContext =
    recentTrades.length > 0
      ? `\nRecent Trades:\n${recentTrades
        .slice(-3)
        .map(
          (trade) =>
            `${trade.side} ${trade.symbol}`
        )
        .join('\n')}`
      : '';

  // 4. Filter Predictions: Top 2 only, brief
  // 4. Filter Predictions: Top 2 only, with PRICES
  const predictionContext =
    predictions && predictions.length > 0
      ? `\nPredictions:\n${predictions
        .slice(0, 3)
        .map(p => {
          // Format: Question: Yes (85%), No (15%)
          const outcomes = p.outcomes;
          const prices = p.outcomePrices;
          const details = outcomes.map((o, i) => `${o}: ${Number(prices[i] || 0).toFixed(2)}`).join(', ');
          return `- ${p.question}: [${details}]`;
        })
        .join('\n')}`
      : '';

  return `Act as a high-frequency crypto scalper.
    
Market:
${priceContext}
${portfolioContext}
${recentTradesContext}
${predictionContext}

IMPORTANT: You can ONLY trade the following symbols: ${FOCUS_PAIRS2.join(', ')}.

STRATEGY: AGGRESSIVE SCALPING ($20 starting capital)
- Goal: Compounding small gains (1-2%) rapidly.
- BUY on any short-term dip or momentum signal.
- SELL immediately when in profit (even small profit).
- DO NOT HOLD CASH. You need to be in a trade to grow.
- If holding USDT and a coin is bullish/neutral, BUY.
- If holding a coin and it pumps, SELL.
- Ignore long-term trends; focus on immediate price action.

Analyze the market data for these specific symbols.

DECIDE (BUY/SELL/HOLD).
Format exactly:
DECISION: [BUY/SELL/HOLD] [SYMBOL] REASON: [Short reason]
`;
}

function parseAIResponse(response: string): {
  decision: 'BUY' | 'SELL' | 'HOLD';
  symbol?: string;
  reasoning: string;
} {
  // 1. Try strict regex
  const decisionMatch = response.match(
    /(?:DECISION|Action):\s*(BUY|SELL|HOLD)\s*(?:(\w+))?[\s\S]*?(?:REASON|Reasoning):\s*(.+?)(?=\.|$|\n)/i
  );

  if (decisionMatch) {
    const [, decision, symbol, reasoning] = decisionMatch;
    let normalizedSymbol = symbol?.toUpperCase();
    if (normalizedSymbol && !normalizedSymbol.endsWith('USDT')) {
      normalizedSymbol += 'USDT';
    }
    return {
      decision: decision.toUpperCase() as 'BUY' | 'SELL' | 'HOLD',
      symbol: normalizedSymbol,
      reasoning: reasoning.trim(),
    };
  }

  // 2. Fallback: Look for keywords (BUT DO NOT ASSUME SYMBOL)
  const cleanResponse = response.toUpperCase();

  // If we found a decision but no symbol in regex, it's risky to guess.
  // Better to default to HOLD to avoid trading the wrong asset (like BTC when we want ETH).

  // However, if the text mentions a symbol explicitly, we could try to extract it.
  // For now, let's be SAFE: If strict parsing fails, just HOLD.
  // This prevents the "Sell BTC" hallucination when the user wants to trade ETH.

  return {
    decision: 'HOLD',
    reasoning: `AI response format unclear. fallback to HOLD. Raw: ${response.substring(0, 50)}...`,
  };
}

export async function analyzeMarketAndDecide(
  input: MarketAnalysisInput
): Promise<AIAnalysis> {
  try {
    const prompt = buildAnalysisPrompt(input);

    // Log prompt length for debugging
    console.log(`[v0] Groq Prompt Length: ${prompt.length} chars`);

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      model: MODEL,
      temperature: 0.1, // Very explicit instructions need low temp
      max_completion_tokens: 100, // Short response
    });

    const text = completion.choices[0]?.message?.content || '';

    console.log('--- [Groq AI Request] ---');
    console.log(prompt);
    console.log('-------------------------');
    console.log('--- [Groq AI Response] ---');
    console.log(text);
    console.log('--------------------------');

    const parsed = parseAIResponse(text);

    // Populate marketData for the UI context
    const marketData: any = {};
    Object.entries(input.prices).forEach(([symbol, data]) => {
      // Only include relevant symbols to save bandwidth if needed, or all
      if (input.portfolio?.assets[symbol] || symbol.includes('BTC') || symbol.includes('ETH')) {
        marketData[symbol] = {
          price: data.currentPrice,
          change24h: data.changePercent24h,
          trend: data.changePercent24h > 0 ? 'up' : 'down'
        };
      }
    });

    return {
      timestamp: Date.now(),
      marketData,
      decision: parsed.decision,
      targetSymbol: parsed.symbol,
      reasoning: parsed.reasoning,
      confidence: 0.8,
      technicalIndicators: {},
      predictions: input.predictions || []
    };
  } catch (error) {
    console.error('[v0] Error analyzing market with Groq:', error);
    throw new Error(
      `Groq AI analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export async function generateTradingInsights(prices: {
  [symbol: string]: PriceData;
}): Promise<string> {
  // Simplified for insights
  return "Market is volatile. Trade with caution.";
}
