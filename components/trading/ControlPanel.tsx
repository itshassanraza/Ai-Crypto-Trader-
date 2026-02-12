'use client';

import { useState, useEffect } from 'react';
import { Play, Square, AlertCircle, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface ControlPanelProps {
  isLooping: boolean;
  mode: 'auto' | 'manual';
  isLoading?: boolean;
  error?: string | null;
  onStart: () => void;
  onStop: () => void;
  onModeChange: (mode: 'auto' | 'manual') => void;
  onLimitsChange: (stopLimit?: number, bidLimit?: number) => void;
}

export function ControlPanel({
  isLooping,
  mode,
  isLoading,
  error,
  onStart,
  onStop,
  onModeChange,
  onLimitsChange,
}: ControlPanelProps) {
  const [stopLimit, setStopLimit] = useState<string>('');
  const [bidLimit, setBidLimit] = useState<string>('');

  const handleLimitUpdate = () => {
    const stop = stopLimit ? parseFloat(stopLimit) : undefined;
    const bid = bidLimit ? parseFloat(bidLimit) : undefined;
    onLimitsChange(stop, bid);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-slate-950 to-slate-900 border-t border-slate-700 p-4 z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="flex items-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${isLooping ? 'bg-green-500 animate-pulse' : 'bg-slate-600'
                }`}
            ></div>
            <span className="text-sm text-slate-300">
              {isLooping ? 'Trading Loop Active' : 'Trading Loop Inactive'}
            </span>
          </div>

          <div className="h-4 w-px bg-slate-700 mx-2"></div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">Mode:</span>
            <span className={`text-sm font-semibold ${mode === 'auto' ? 'text-blue-400' : 'text-purple-400'}`}>
              {mode === 'auto' ? 'Autonomous' : 'Human Approval'}
            </span>
          </div>

          {error && (
            <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-sm ml-4">
              <AlertCircle className="w-4 h-4" />
              <span className="line-clamp-1">{error}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="icon" className="bg-slate-800 border-slate-700 hover:bg-slate-700">
                <Settings className="w-4 h-4 text-slate-300" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 bg-slate-800 border-slate-700 text-slate-200">
              <div className="space-y-4">
                <h4 className="font-medium leading-none mb-4">Trading Settings</h4>

                <div className="flex items-center justify-between">
                  <Label htmlFor="mode">Human Approval Mode</Label>
                  <Switch
                    id="mode"
                    checked={mode === 'manual'}
                    onCheckedChange={(checked) => onModeChange(checked ? 'manual' : 'auto')}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stopLimit">Stop Limit (Min Balance USDT)</Label>
                  <Input
                    id="stopLimit"
                    type="number"
                    placeholder="e.g. 1000"
                    value={stopLimit}
                    onChange={(e) => {
                      setStopLimit(e.target.value);
                      // live update or wait? let's wait for user to finish or just update on entry
                      // For simplicity in this demo, strict update on change might be annoying/laggy if logic is heavy
                      // But here onLimitsChange just sets state.
                    }}
                    onBlur={handleLimitUpdate} // Update on blur
                    className="bg-slate-900 border-slate-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bidLimit">Bid Limit (Max Buy Price)</Label>
                  <Input
                    id="bidLimit"
                    type="number"
                    placeholder="e.g. 50000"
                    value={bidLimit}
                    onChange={(e) => setBidLimit(e.target.value)}
                    onBlur={handleLimitUpdate}
                    className="bg-slate-900 border-slate-600"
                  />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {isLooping ? (
            <Button
              onClick={onStop}
              disabled={isLoading}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700"
            >
              <Square className="w-4 h-4" />
              Stop Trading
            </Button>
          ) : (
            <Button
              onClick={onStart}
              disabled={isLoading}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
            >
              <Play className="w-4 h-4" />
              Start Trading
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
