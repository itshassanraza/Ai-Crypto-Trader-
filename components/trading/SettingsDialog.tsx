'use client';

import { useState } from 'react';
import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TRADING_CONFIG } from '@/lib/config/trading';

interface SettingsDialogProps {
    monitoredSymbols: string[];
    tradingSymbols: string[];
    interval: number;
    onSave: (monitored: string[], traded: string[], interval: number) => void;
}

export function SettingsDialog({ monitoredSymbols, tradingSymbols, interval, onSave }: SettingsDialogProps) {
    const [open, setOpen] = useState(false);
    const [selectedMonitored, setSelectedMonitored] = useState<string[]>(monitoredSymbols);
    const [selectedTraded, setSelectedTraded] = useState<string[]>(tradingSymbols);
    const [selectedInterval, setSelectedInterval] = useState<number>(interval || 60);

    // Sync state when dialog opens
    const handleOpenChange = (isOpen: boolean) => {
        if (isOpen) {
            setSelectedMonitored(monitoredSymbols);
            setSelectedTraded(tradingSymbols);
            setSelectedInterval(interval || 60);
        }
        setOpen(isOpen);
    };

    const handleMonitoredChange = (symbol: string, checked: boolean) => {
        if (checked) {
            setSelectedMonitored([...selectedMonitored, symbol]);
        } else {
            setSelectedMonitored(selectedMonitored.filter((s) => s !== symbol));
            // Also remove from traded if it's no longer monitored
            setSelectedTraded(selectedTraded.filter((s) => s !== symbol));
        }
    };

    const handleTradedChange = (symbol: string, checked: boolean) => {
        if (checked) {
            if (selectedTraded.length >= 3) return; // Max 3 limit
            setSelectedTraded([...selectedTraded, symbol]);
            // Auto-add to monitored if selected for trading
            if (!selectedMonitored.includes(symbol)) {
                setSelectedMonitored([...selectedMonitored, symbol]);
            }
        } else {
            setSelectedTraded(selectedTraded.filter((s) => s !== symbol));
        }
    };

    const handleSave = () => {
        onSave(selectedMonitored, selectedTraded, selectedInterval);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white">
                    <Settings className="w-5 h-5" />
                </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Bot Settings</DialogTitle>
                    <DialogDescription className="text-slate-400">
                        Configure which coins to monitor and trade.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Interval Setting */}
                    <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                        <h3 className="font-semibold text-white mb-2">Trading Interval</h3>
                        <div className="flex items-center gap-4">
                            <Label htmlFor="interval" className="text-slate-400 text-sm">
                                Check market every (seconds):
                            </Label>
                            <input
                                id="interval"
                                type="number"
                                min="10"
                                max="3600"
                                value={selectedInterval}
                                onChange={(e) => setSelectedInterval(Number(e.target.value))}
                                className="bg-slate-900 border border-slate-700 rounded px-3 py-1 text-white w-24 focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                            Wait time between AI analysis cycles. Minimum 10s.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                        {/* Monitored Coins Column */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-blue-400">Monitor Prices</h3>
                            <p className="text-xs text-slate-500">Select coins to fetch prices for.</p>
                            <ScrollArea className="h-[300px] border border-slate-800 rounded-md p-4">
                                <div className="space-y-3">
                                    {TRADING_CONFIG.AVAILABLE_PAIRS.map((symbol) => (
                                        <div key={`monitor-${symbol}`} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={`monitor-${symbol}`}
                                                checked={selectedMonitored.includes(symbol)}
                                                onCheckedChange={(c) => handleMonitoredChange(symbol, c as boolean)}
                                                className="border-slate-600 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                                            />
                                            <Label htmlFor={`monitor-${symbol}`} className="text-sm font-mono cursor-pointer">
                                                {symbol.replace('USDT', '')}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </div>

                        {/* Traded Coins Column */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-green-400">Active Trading</h3>
                            <div className="flex justify-between items-center">
                                <p className="text-xs text-slate-500">Select coins to trade.</p>
                                <span className={`text-xs ${selectedTraded.length >= 3 ? 'text-red-400' : 'text-slate-500'}`}>
                                    {selectedTraded.length}/3 Selected
                                </span>
                            </div>

                            <ScrollArea className="h-[300px] border border-slate-800 rounded-md p-4">
                                <div className="space-y-3">
                                    {TRADING_CONFIG.AVAILABLE_PAIRS.map((symbol) => {
                                        const isDisabled = !selectedTraded.includes(symbol) && selectedTraded.length >= 3;
                                        return (
                                            <div key={`trade-${symbol}`} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={`trade-${symbol}`}
                                                    checked={selectedTraded.includes(symbol)}
                                                    onCheckedChange={(c) => handleTradedChange(symbol, c as boolean)}
                                                    disabled={isDisabled}
                                                    className={`border-slate-600 ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''
                                                        } data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500`}
                                                />
                                                <Label htmlFor={`trade-${symbol}`} className={`text-sm font-mono ${isDisabled ? 'text-slate-600' : 'cursor-pointer'}`}>
                                                    {symbol.replace('USDT', '')}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                            </ScrollArea>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)} className="border-slate-700 text-slate-300 hover:bg-slate-800">
                        Cancel
                    </Button>
                    <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white">
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
