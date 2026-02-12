'use client';

import { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Activity, ChevronDown, ChevronRight, CheckCircle, XCircle, Clock } from 'lucide-react';
import { ApiLog } from '@/lib/types/trading';

interface RequestLoggerProps {
    logs: ApiLog[];
}

function LogItem({ log }: { log: ApiLog }) {
    const [expanded, setExpanded] = useState(false);

    // Helper to generate human-readable message
    const getLogMessage = () => {
        const path = log.url.split('?')[0];

        // 1. Market Data
        if (path.includes('/market')) {
            if (log.method === 'GET') {
                const symbols = log.url.split('symbols=')[1];
                return log.responseBody?.prices
                    ? `Updated prices for ${Object.keys(log.responseBody.prices).length} coins.`
                    : `Checking market prices for ${symbols ? decodeURIComponent(symbols) : 'all watched coins'}...`;
            }
        }

        // 2. Portfolio
        if (path.includes('/portfolio')) {
            if (log.responseBody?.totalBalanceUSDT) {
                return `Portfolio synced. Total Balance: $${Number(log.responseBody.totalBalanceUSDT).toFixed(2)}`;
            }
            return "Syncing portfolio balance...";
        }

        // 3. AI Analysis
        if (path.includes('/analyze')) {
            if (log.responseBody?.decision) {
                const { decision, targetSymbol, reasoning, predictions } = log.responseBody;
                const predCount = predictions?.length || 0;

                // Construct detailed log message
                let message = `AI Analysis Complete: ${decision} ${targetSymbol || ''}.`;
                if (predCount > 0) {
                    message += ` Used ${predCount} Polymarket predictions.`;
                }
                return message;
            }
            return "AI is analyzing market conditions (Groq + Polymarket)...";
        }

        // 4. Execution
        if (path.includes('/execute')) {
            const req = log.requestBody || {};
            if (log.status === 200) {
                return `Successfully executed ${req.side} order for ${req.quantity?.toFixed(4)} ${req.symbol}.`;
            }
            return `Attempting to execute ${req.side} order for ${req.symbol}...`;
        }

        // 5. History
        if (path.includes('/history')) {
            return "Fetching recent trade history.";
        }

        // Default fallback
        return `${log.method} request to ${path}`;
    };

    const isError = log.status && log.status >= 400;
    const isSuccess = log.status && log.status >= 200 && log.status < 300;

    return (
        <div className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
            <div
                className="p-3 flex items-center gap-3 cursor-pointer"
                onClick={() => setExpanded(!expanded)}
            >
                {/* Status Icon */}
                <div className="shrink-0">
                    {isError ? (
                        <XCircle className="w-4 h-4 text-red-500" />
                    ) : isSuccess ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                        <Clock className="w-4 h-4 text-slate-500 animate-pulse" />
                    )}
                </div>

                {/* Main Message */}
                <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${isError ? 'text-red-400' : 'text-slate-200'} truncate`}>
                        {getLogMessage()}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span className="font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        <span>•</span>
                        <span>{log.duration ? `${log.duration}ms` : 'Pending'}</span>
                        {isError && (
                            <span className="text-red-400">• Error {log.status}</span>
                        )}
                    </div>
                </div>

                {/* Expand Chevron */}
                <div className="shrink-0 text-slate-600">
                    {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>
            </div>

            {/* Expanded Details (The "Curl" view) */}
            {expanded && (
                <div className="px-4 pb-4 pt-0 text-xs font-mono space-y-3 pl-10">
                    {/* Endpoint */}
                    <div className="bg-slate-950/50 p-2 rounded border border-slate-800">
                        <span className="text-blue-400 font-bold">{log.method}</span> <span className="text-slate-400">{log.url}</span>
                    </div>

                    {/* Request Body */}
                    {log.requestBody && (
                        <div>
                            <p className="text-slate-500 mb-1">Payload:</p>
                            <pre className="bg-slate-950/50 p-2 rounded border border-slate-800 text-slate-300 overflow-x-auto">
                                {JSON.stringify(log.requestBody, null, 2)}
                            </pre>
                        </div>
                    )}

                    {/* Specific AI Details */}
                    {log.responseBody?.decision && (
                        <div className="space-y-2">
                            <div>
                                <p className="text-slate-500 mb-1">Reasoning:</p>
                                <div className="bg-slate-950/50 p-2 rounded border border-slate-800 text-slate-300">
                                    {log.responseBody.reasoning}
                                </div>
                            </div>
                            {log.responseBody.predictions?.length > 0 && (
                                <div>
                                    <p className="text-slate-500 mb-1">Polymarket Predictions Used:</p>
                                    <div className="bg-slate-950/50 p-2 rounded border border-slate-800 text-slate-300 space-y-1">
                                        {log.responseBody.predictions.map((p: any, i: number) => (
                                            <div key={i} className="text-xs">
                                                - {p.question}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Response Body (Hidden for Analyze to avoid clutter if we showed details above, or optional) */}
                    {log.responseBody && !log.responseBody.decision && (
                        <div>
                            <p className="text-slate-500 mb-1">Response:</p>
                            <pre className={`bg-slate-950/50 p-2 rounded border border-slate-800 overflow-x-auto ${isError ? 'text-red-300' : 'text-green-300'}`}>
                                {JSON.stringify(log.responseBody, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export function RequestLogger({ logs }: RequestLoggerProps) {
    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm h-[400px] flex flex-col">
            <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-400" />
                <h3 className="font-semibold text-slate-200">System Logs</h3>
                <span className="ml-auto text-xs text-slate-500">{logs.length} events</span>
            </div>

            <ScrollArea className="flex-1">
                <div className="flex flex-col">
                    {logs.length === 0 && (
                        <div className="p-8 text-center text-slate-500 text-sm">
                            Waiting for bot activity...
                        </div>
                    )}
                    {logs.slice().reverse().map((log) => (
                        <LogItem key={log.id} log={log} />
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}
