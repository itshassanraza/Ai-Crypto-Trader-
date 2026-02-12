'use client';

import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Bar,
} from 'recharts';
import { Candle } from '@/lib/types/trading';
import { Loader2 } from 'lucide-react';

interface TradingChartProps {
  symbol: string;
  interval?: '1m' | '5m' | '15m';
  isLoading?: boolean;
}

interface ChartData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export function TradingChart({
  symbol,
  interval = '5m',
  isLoading = false,
}: TradingChartProps) {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(isLoading);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `/api/trading/market?symbol=${symbol}&interval=${interval}&limit=50`
        );
        const result = await response.json();

        if (result.candles) {
          const chartData: ChartData[] = result.candles.map((candle: Candle) => ({
            time: new Date(candle.time).toLocaleTimeString(),
            open: candle.open,
            high: candle.high,
            low: candle.low,
            close: candle.close,
            volume: candle.volume,
          }));

          setData(chartData);
        }
      } catch (error) {
        console.error('[v0] Error fetching chart data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();

    // Refresh chart every 30 seconds
    const interval_id = setInterval(fetchChartData, 30000);
    return () => clearInterval(interval_id);
  }, [symbol, interval]);

  if (loading && data.length === 0) {
    return (
      <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 h-96 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">{symbol} - {interval}</h3>
        <div className="flex gap-2">
          {['1m', '5m', '15m'].map((int) => (
            <button
              key={int}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                interval === int
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {int}
            </button>
          ))}
        </div>
      </div>

      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(148, 163, 184, 0.2)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
              stroke="rgba(148, 163, 184, 0.3)"
            />
            <YAxis
              domain="dataMin - 10"
              tick={{ fill: '#cbd5e1', fontSize: 12 }}
              stroke="rgba(148, 163, 184, 0.3)"
              width={70}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #475569',
                borderRadius: '8px',
              }}
              labelStyle={{ color: '#e2e8f0' }}
              formatter={(value: any) => {
                if (typeof value === 'number') {
                  return value.toFixed(4);
                }
                return value;
              }}
            />
            <Bar
              dataKey="volume"
              fill="rgba(59, 130, 246, 0.1)"
              yAxisId="right"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="close"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
              name="Close Price"
            />
            <Line
              type="monotone"
              dataKey="open"
              stroke="rgba(148, 163, 184, 0.5)"
              strokeWidth={1}
              dot={false}
              isAnimationActive={false}
              name="Open Price"
              strokeDasharray="5 5"
            />
          </ComposedChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-80 flex items-center justify-center">
          <p className="text-slate-400">No data available</p>
        </div>
      )}
    </div>
  );
}
