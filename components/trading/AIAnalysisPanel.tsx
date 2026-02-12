import { AIAnalysis } from '@/lib/types/trading';
import { Brain, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface AIAnalysisPanelProps {
  analysis: AIAnalysis | null;
  isLoading?: boolean;
}

export function AIAnalysisPanel({ analysis, isLoading }: AIAnalysisPanelProps) {
  if (isLoading) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 animate-pulse">
        <div className="h-6 bg-slate-700 rounded w-1/4 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-slate-700 rounded"></div>
          <div className="h-4 bg-slate-700 rounded w-5/6"></div>
          <div className="h-4 bg-slate-700 rounded w-4/6"></div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 text-center">
        <Brain className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <p className="text-slate-400">Waiting for AI analysis...</p>
      </div>
    );
  }

  const DecisionIcon =
    analysis.decision === 'BUY'
      ? TrendingUp
      : analysis.decision === 'SELL'
        ? TrendingDown
        : Minus;

  const decisionColor =
    analysis.decision === 'BUY'
      ? 'text-green-400'
      : analysis.decision === 'SELL'
        ? 'text-red-400'
        : 'text-slate-400';

  const decisionBgColor =
    analysis.decision === 'BUY'
      ? 'bg-green-500/10 border-green-500/30'
      : analysis.decision === 'SELL'
        ? 'bg-red-500/10 border-red-500/30'
        : 'bg-slate-700/30 border-slate-600/30';

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg p-6 border border-slate-700">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="w-5 h-5 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">AI Analysis</h2>
      </div>

      <div className={`mb-6 p-4 rounded-lg border ${decisionBgColor}`}>
        <div className="flex items-center gap-3 mb-2">
          <DecisionIcon className={`w-6 h-6 ${decisionColor}`} />
          <p className={`text-3xl font-bold ${decisionColor}`}>{analysis.decision}</p>
        </div>
        {analysis.targetSymbol && (
          <p className="text-slate-300 ml-9">Target: {analysis.targetSymbol}</p>
        )}
      </div>

      <div className="mb-4">
        <p className="text-slate-400 text-sm font-semibold mb-2">Reasoning</p>
        <p className="text-white leading-relaxed text-sm bg-slate-700/30 p-3 rounded border border-slate-600/30">
          {analysis.reasoning}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-slate-700/30 p-3 rounded border border-slate-600/30">
          <p className="text-slate-400 text-xs font-semibold mb-1">Confidence</p>
          <p className="text-white font-semibold">
            {(analysis.confidence * 100).toFixed(0)}%
          </p>
          <div className="w-full h-2 bg-slate-600 rounded mt-2">
            <div
              className="h-full bg-blue-500 rounded"
              style={{ width: `${analysis.confidence * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-slate-700/30 p-3 rounded border border-slate-600/30">
          <p className="text-slate-400 text-xs font-semibold mb-1">Last Update</p>
          <p className="text-white font-semibold text-sm">
            {new Date(analysis.timestamp).toLocaleTimeString()}
          </p>
        </div>
      </div>

      <div className="bg-slate-700/30 p-3 rounded border border-slate-600/30">
        <p className="text-slate-400 text-xs font-semibold mb-3">Market Context</p>
        <div className="grid grid-cols-2 gap-3">
          {analysis.marketData && Object.entries(analysis.marketData).map(([symbol, data]) => (
            <div key={symbol} className="text-sm">
              <p className="text-white font-semibold">{symbol}</p>
              <p className={`text-sm ${data.change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {data.change24h >= 0 ? '+' : ''}{data.change24h.toFixed(2)}%
              </p>
            </div>
          ))}
          {(!analysis.marketData || Object.keys(analysis.marketData).length === 0) && (
            <p className="text-slate-500 text-sm">No market context available</p>
          )}
        </div>
      </div>
    </div>
  );
}
