import { Portfolio as PortfolioType } from '@/lib/types/trading';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface PortfolioProps {
  portfolio: PortfolioType | null;
  isLoading?: boolean;
}

export function Portfolio({ portfolio, isLoading }: PortfolioProps) {
  if (isLoading || !portfolio) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 animate-pulse">
        <div className="h-6 bg-slate-700 rounded w-1/4 mb-4"></div>
        <div className="h-10 bg-slate-700 rounded w-1/2 mb-4"></div>
        <div className="h-4 bg-slate-700 rounded w-1/3"></div>
      </div>
    );
  }

  const isPositive = portfolio.totalProfitLoss >= 0;
  const profitColor = isPositive ? 'text-green-400' : 'text-red-400';
  const profitBgColor = isPositive ? 'bg-green-500/10' : 'bg-red-500/10';
  const ProfitIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg p-6 border border-slate-700">
      <h2 className="text-2xl font-bold text-white mb-4">Portfolio</h2>

      <div className="mb-6">
        <p className="text-slate-400 text-sm mb-1">Total Balance</p>
        <p className="text-4xl font-bold text-white">
          ${portfolio.totalBalanceUSDT.toFixed(2)}
        </p>
      </div>

      {portfolio.totalProfitLoss !== 0 && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-lg ${profitBgColor} mb-6`}>
          <ProfitIcon className={`w-5 h-5 ${profitColor}`} />
          <div>
            <p className={`text-sm font-semibold ${profitColor}`}>
              {isPositive ? '+' : '-'}${Math.abs(portfolio.totalProfitLoss).toFixed(2)}
            </p>
            <p className={`text-xs ${profitColor}`}>
              {isPositive ? '+' : ''}{portfolio.totalProfitLossPercent.toFixed(2)}%
            </p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-slate-400 font-semibold mb-3">Holdings</p>
        {Object.entries(portfolio.assets)
          .filter(([_, asset]) => asset.quantity > 0)
          .sort(([, a], [, b]) => b.totalValue - a.totalValue) // Sort by Value Descending
          .map(([symbol, asset]) => (
            <div
              key={symbol}
              className="flex justify-between items-center p-2 bg-slate-700/30 rounded border border-slate-600/30"
            >
              <div>
                <p className="text-white font-medium">{symbol}</p>
                <p className="text-xs text-slate-400">
                  {asset.quantity.toFixed(8)} units
                </p>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">
                  ${asset.totalValue.toFixed(2)}
                </p>
                <p className="text-xs text-slate-400">
                  ${asset.currentPrice.toFixed(4)}/unit
                </p>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
