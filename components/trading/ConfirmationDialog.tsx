'use client';

import { AIAnalysis } from '@/lib/types/trading';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Brain, TrendingUp, TrendingDown } from 'lucide-react';

interface ConfirmationDialogProps {
    analysis: AIAnalysis | null;
    onConfirm: (approved: boolean) => void;
}

export function ConfirmationDialog({ analysis, onConfirm }: ConfirmationDialogProps) {
    if (!analysis) return null;

    const isBuy = analysis.decision === 'BUY';
    const colorClass = isBuy ? 'text-green-400' : 'text-red-400';
    const Icon = isBuy ? TrendingUp : TrendingDown;

    return (
        <AlertDialog open={!!analysis}>
            <AlertDialogContent className="bg-slate-900 border-slate-700 text-white">
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2 text-xl">
                        <Brain className="w-5 h-5 text-blue-400" />
                        AI Trade Proposal
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-slate-400">
                        The AI has analyzed the market and suggests an action. Do you want to proceed?
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <div className="py-4">
                    <div className="flex items-center justify-between mb-4 p-4 bg-slate-800 rounded-lg border border-slate-700">
                        <div className="flex items-center gap-3">
                            <Icon className={`w-8 h-8 ${colorClass}`} />
                            <div>
                                <p className={`text-2xl font-bold ${colorClass}`}>{analysis.decision}</p>
                                <p className="text-white font-medium">{analysis.targetSymbol || 'BTCUSDT'}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-400">Confidence</p>
                            <p className="text-lg font-bold text-blue-400">{(analysis.confidence * 100).toFixed(0)}%</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <p className="text-sm font-semibold text-slate-300">Reasoning:</p>
                        <p className="text-sm text-slate-400 bg-slate-800/50 p-3 rounded border border-slate-700/50">
                            {analysis.reasoning}
                        </p>
                    </div>
                </div>

                <AlertDialogFooter>
                    <AlertDialogCancel
                        onClick={() => onConfirm(false)}
                        className="bg-slate-800 text-white hover:bg-slate-700 border-slate-600"
                    >
                        Reject (Wait 1m)
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={() => onConfirm(true)}
                        className={`${isBuy ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white border-0`}
                    >
                        Approve & Execute
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
