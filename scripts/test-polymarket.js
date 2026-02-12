const https = require('https');

const POLYMARKET_API_URL = 'https://gamma-api.polymarket.com/events';
const url = `${POLYMARKET_API_URL}?limit=5&active=true&closed=false&q=Bitcoin`;

console.log('Fetching:', url);

https.get(url, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        if (res.statusCode !== 200) {
            console.error(`Error: Status Code ${res.statusCode}`);
            return;
        }

        try {
            const json = JSON.parse(data);
            console.log(`Found ${json.length} events.`);

            if (json.length > 0) {
                const event = json[0];
                console.log('--- First Event ---');
                console.log('Title:', event.title);
                console.log('Markets Count:', event.markets ? event.markets.length : 0);

                if (event.markets && event.markets.length > 0) {
                    const market = event.markets[0];
                    console.log('--- First Market ---');
                    console.log('ID:', market.id);
                    console.log('Question:', market.question);
                    console.log('Outcomes:', market.outcomes);
                    console.log('Outcome Prices:', market.outcomePrices);
                }
            } else {
                console.log('No events found for query "Bitcoin"');
            }
        } catch (e) {
            console.error('JSON Parse Error:', e.message);
            console.log('Raw Data Snippet:', data.substring(0, 200));
        }
    });

}).on('error', (err) => {
    console.error('Network Error:', err.message);
});
