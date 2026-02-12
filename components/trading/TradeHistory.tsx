import { Trade } from '@/lib/types/trading';
import { ArrowDownLeft, ArrowUpRight, Clock } from 'lucide-react';

interface TradeHistoryProps {
  trades: Trade[];
  isLoading?: boolean;
}

export function TradeHistory({ trades, isLoading }: TradeHistoryProps) {
  if (isLoading) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 animate-pulse">
        <div className="h-6 bg-slate-700 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-slate-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!trades || trades.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 text-center">
        <Clock className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <p className="text-slate-400">No trades yet. Start the trading loop to begin.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
      <div className="p-6 border-b border-slate-700">
        <h2 className="text-2xl font-bold text-white">Trade History</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700 bg-slate-700/30">
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300 uppercase">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300 uppercase">
                Symbol
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-300 uppercase">
                Price
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-300 uppercase">
                Quantity
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-300 uppercase">
                Total Value
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-300 uppercase">
                Time
              </th>
            </tr>
          </thead>
          <tbody>
            {trades.slice(0, 20).map((trade) => (
              <tr
                key={trade.id}
                className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors"
              >
                <td className="px-6 py-4">
                  <div
                    className={`flex items-center gap-2 w-fit px-3 py-1 rounded-full text-sm font-semibold ${trade.side === 'BUY'
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-red-500/10 text-red-400'
                      }`}
                  >
                    {trade.side === 'BUY' ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                    {trade.side}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-white font-semibold">{trade.symbol}</p>
                </td>
                <td className="px-6 py-4 text-right">
                  <p className="text-white font-mono">${trade.price.toFixed(4)}</p>
                </td>
                <td className="px-6 py-4 text-right">
                  <p className="text-slate-400 font-mono">{trade.quantity.toFixed(8)}</p>
                </td>
                <td className="px-6 py-4 text-right">
                  <p className="text-white font-semibold">${trade.total.toFixed(2)}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-slate-400 text-sm">
                    {new Date(trade.timestamp).toLocaleTimeString()}
                  </p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
