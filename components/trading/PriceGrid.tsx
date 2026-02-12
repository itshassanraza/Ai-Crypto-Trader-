import { PriceData } from '@/lib/types/trading';
import { PriceCard } from './PriceCard';

interface PriceGridProps {
  prices: { [symbol: string]: PriceData };
  isLoading?: boolean;
}

const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'XRPUSDT', 'SOLUSDT'];

export function PriceGrid({ prices, isLoading }: PriceGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {SYMBOLS.map((symbol) => (
        <PriceCard
          key={symbol}
          data={prices[symbol] || null}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}
