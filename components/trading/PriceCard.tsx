import { PriceData } from '@/lib/types/trading';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface PriceCardProps {
  data: PriceData | null;
  isLoading?: boolean;
}

export function PriceCard({ data, isLoading }: PriceCardProps) {
  if (isLoading || !data) {
    return (
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 animate-pulse">
        <div className="h-4 bg-slate-700 rounded w-1/3 mb-4"></div>
        <div className="h-8 bg-slate-700 rounded w-1/2 mb-2"></div>
        <div className="h-4 bg-slate-700 rounded w-1/4"></div>
      </div>
    );
  }

  const isPositive = data.changePercent24h >= 0;
  const changeColor = isPositive ? 'text-green-400' : 'text-red-400';
  const changeBgColor = isPositive ? 'bg-green-500/10' : 'bg-red-500/10';
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 hover:border-slate-600 transition-colors">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-white">{data.symbol}</h3>
        <TrendIcon className={`w-5 h-5 ${changeColor}`} />
      </div>

      <div className="mb-3">
        <p className="text-3xl font-bold text-white">${data.currentPrice.toFixed(4)}</p>
      </div>

      <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${changeBgColor} ${changeColor}`}>
        {isPositive ? '+' : ''}{data.changePercent24h.toFixed(2)}%
      </div>

      <div className="mt-3 text-xs text-slate-400 space-y-1">
        <p>High 24h: ${data.high24h.toFixed(4)}</p>
        <p>Low 24h: ${data.low24h.toFixed(4)}</p>
      </div>
    </div>
  );
}
