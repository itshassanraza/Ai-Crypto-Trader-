import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

interface PerformanceHeaderProps {
    initialBalance: number;
    currentBalance: number;
}

export function PerformanceHeader({ initialBalance, currentBalance }: PerformanceHeaderProps) {
    const profit = currentBalance - initialBalance;
    const profitPercent = initialBalance > 0 ? (profit / initialBalance) * 100 : 0;
    const isProfit = profit >= 0;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* Starting Balance */}
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 flex items-center justify-between">
                <div>
                    <p className="text-slate-400 text-sm font-medium">Starting Balance</p>
                    <p className="text-2xl font-bold text-white">${initialBalance.toFixed(2)}</p>
                </div>
                <div className="bg-slate-700/50 p-3 rounded-full">
                    <Wallet className="w-6 h-6 text-slate-400" />
                </div>
            </div>

            {/* Current Balance */}
            <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 flex items-center justify-between">
                <div>
                    <p className="text-slate-400 text-sm font-medium">Current Balance</p>
                    <p className="text-2xl font-bold text-white">${currentBalance.toFixed(2)}</p>
                </div>
                <div className={`p-3 rounded-full ${isProfit ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                    <Wallet className={`w-6 h-6 ${isProfit ? 'text-green-400' : 'text-red-400'}`} />
                </div>
            </div>

            {/* Total Profit */}
            <div className={`rounded-lg p-4 border flex items-center justify-between ${isProfit ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'
                }`}>
                <div>
                    <p className={`text-sm font-medium ${isProfit ? 'text-green-300' : 'text-red-300'}`}>
                        Total Profit / Loss
                    </p>
                    <p className={`text-2xl font-bold ${isProfit ? 'text-green-400' : 'text-red-400'}`}>
                        {isProfit ? '+' : ''}${profit.toFixed(2)} ({isProfit ? '+' : ''}{profitPercent.toFixed(2)}%)
                    </p>
                </div>
                <div className={`p-3 rounded-full ${isProfit ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                    {isProfit ? (
                        <TrendingUp className={`w-6 h-6 ${isProfit ? 'text-green-400' : 'text-red-400'}`} />
                    ) : (
                        <TrendingDown className={`w-6 h-6 ${isProfit ? 'text-green-400' : 'text-red-400'}`} />
                    )}
                </div>
            </div>
        </div>
    );
}
