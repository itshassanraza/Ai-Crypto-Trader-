const POLYMARKET_API_URL = 'https://gamma-api.polymarket.com/events';

async function testPolymarket() {
    try {
        console.log('Fetching Polymarket data for "Bitcoin"...');
        const url = `${POLYMARKET_API_URL}?limit=5&active=true&closed=false&q=Bitcoin`;
        console.log('URL:', url);

        const response = await fetch(url);

        if (!response.ok) {
            console.error(`Error: ${response.status} ${response.statusText}`);
            return;
        }

        const data = await response.json();
        console.log(`Found ${data.length} events.`);

        if (data.length > 0) {
            console.log('First event sample:', JSON.stringify(data[0], null, 2));

            // Validate our mapping logic
            const event = data[0];
            if (event.markets && event.markets.length > 0) {
                const market = event.markets[0];
                console.log('Mapped Market:', {
                    id: market.id,
                    question: event.title,
                    outcomes: market.outcomes, // check if need JSON.parse
                    outcomePrices: market.outcomePrices,
                    volume: market.volume,
                });
            } else {
                console.warn('Event has no markets!');
            }
        }
    } catch (e) {
        console.error('Script failed:', e);
    }
}

testPolymarket();
