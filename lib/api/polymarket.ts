export interface PolymarketMarket {
    id: string;
    question: string;
    outcomes: string[];
    outcomePrices: string[];
    volume: string;
    endDate: string;
}

const POLYMARKET_API_URL = 'https://gamma-api.polymarket.com/events';

export async function getCryptoPredictions(asset: string = 'Bitcoin'): Promise<PolymarketMarket[]> {
    try {
        // Search for active events related to the asset
        const response = await fetch(
            `${POLYMARKET_API_URL}?limit=5&active=true&closed=false&q=${asset}`,
            {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
            }
        );

        if (!response.ok) {
            console.warn(`[Polymarket] API error: ${response.status} ${response.statusText}`);
            return [];
        }

        const data = await response.json();
        console.log(`[Polymarket] Fetched ${data.length} events for query "${asset}"`);

        // Map to simplified structure
        const markets: PolymarketMarket[] = data
            .filter((event: any) => event.markets && event.markets.length > 0)
            .map((event: any) => {
                // Find the main market (usually the first one or one with highest volume)
                const market = event.markets[0];
                const outcomes = Array.isArray(market.outcomes)
                    ? market.outcomes
                    : JSON.parse(market.outcomes || '[]');

                const outcomePrices = Array.isArray(market.outcomePrices)
                    ? market.outcomePrices
                    : JSON.parse(market.outcomePrices || '[]');

                return {
                    id: market.id,
                    question: event.title,
                    outcomes,
                    outcomePrices,
                    volume: market.volume,
                    endDate: event.endDate,
                };
            });

        return markets.slice(0, 5); // Return top 5 relevant markets
    } catch (error) {
        console.error('Error fetching Polymarket data:', error);
        return [];
    }
}
