'use client';

import { useEffect, useState } from 'react';
import { useTrading } from '@/lib/hooks/useTrading';
import { PriceGrid } from '@/components/trading/PriceGrid';
import { Portfolio } from '@/components/trading/Portfolio';
import { TradeHistory } from '@/components/trading/TradeHistory';
import { AIAnalysisPanel } from '@/components/trading/AIAnalysisPanel';
import { ControlPanel } from '@/components/trading/ControlPanel';
import { ConfirmationDialog } from '@/components/trading/ConfirmationDialog';
import { RequestLogger } from '@/components/trading/RequestLogger';
import { Component } from 'react';
import { PerformanceHeader } from '@/components/trading/PerformanceHeader';
import { SettingsDialog } from '@/components/trading/SettingsDialog';
import { ErrorBoundary, ErrorNotification } from '@/components/ErrorBoundary';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const {
    state,
    logs,
    settings,
    setSettings,
    startTradingLoop,
    stopTradingLoop,
    fetchPrices,
    fetchPortfolio,
    fetchTradeHistory,
    confirmTrade,
    setMode,
    setLimits,
    initialBalance
  } = useTrading();

  const [initializing, setInitializing] = useState(true);
  const [dismissedError, setDismissedError] = useState(false);

  // Initialize dashboard on mount
  useEffect(() => {
    const initialize = async () => {
      try {
        await Promise.all([fetchPrices(), fetchPortfolio(), fetchTradeHistory()]);
      } catch (error) {
        console.error('[v0] Initialization error:', error);
      } finally {
        setInitializing(false);
      }
    };

    initialize();

    // Refresh prices every 10 seconds when not looping
    const priceInterval = setInterval(() => {
      if (!state.isLooping) {
        fetchPrices();
      }
    }, 10000);

    return () => clearInterval(priceInterval);
  }, [state.isLooping, fetchPrices, fetchPortfolio, fetchTradeHistory]);

  // Handle error notifications
  const currentError = !dismissedError ? state.error : null;

  return (
    <ErrorBoundary>
      <main className="min-h-screen bg-slate-900 pb-32">
        {/* Header */}
        <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-30">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
                  AI Trading Bot
                </h1>
                <p className="text-slate-400">Autonomous Market Analysis & Execution</p>
              </div>
              <div className="flex items-center gap-4">
                <SettingsDialog
                  monitoredSymbols={settings.monitoredSymbols}
                  tradingSymbols={settings.tradingSymbols}
                  interval={settings.interval}
                  onSave={(monitored, traded, interval) => setSettings({ monitoredSymbols: monitored, tradingSymbols: traded, interval })}
                />
                <button
                  onClick={async () => {
                    await fetch('/api/auth/logout', { method: 'POST' });
                    window.location.href = '/login';
                  }}
                  className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                >
                  Logout
                </button>
                <div className={`px-4 py-2 rounded-full text-sm font-medium ${state.isLooping
                  ? 'bg-green-500/10 text-green-400 border border-green-500/20 animate-pulse'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                  {state.isLooping ? '● Trading Loop Active' : '○ System Idle'}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

          <PerformanceHeader
            initialBalance={state.portfolio ? (initialBalance || state.portfolio.totalBalanceUSDT) : 0}
            currentBalance={state.portfolio ? state.portfolio.totalBalanceUSDT : 0}
          />

          {/* Price Cards */}
          <section>
            <h2 className="text-xl font-semibold text-white mb-4">Market Prices</h2>
            <PriceGrid prices={state.prices} isLoading={initializing} />
          </section>

          {/* System Logs */}
          <section>
            <RequestLogger logs={logs} />
          </section>

          {/* Two Column Layout: Portfolio + Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Portfolio */}
            <div className="lg:col-span-1">
              <Portfolio portfolio={state.portfolio} isLoading={initializing} />
            </div>

            {/* Right Column: AI Analysis */}
            <div className="lg:col-span-2">
              <AIAnalysisPanel
                analysis={state.lastAnalysis}
                isLoading={initializing || state.loading}
              />
            </div>
          </div>

          {/* Trade History */}
          <section>
            <TradeHistory trades={state.tradeHistory} isLoading={initializing} />
          </section>
        </div>

        {/* Control Panel */}
        <ControlPanel
          isLooping={state.isLooping}
          mode={state.mode}
          isLoading={initializing || state.loading}
          error={state.error}
          onStart={startTradingLoop}
          onStop={stopTradingLoop}
          onModeChange={setMode}
          onLimitsChange={setLimits}
        />

        {/* Confirmation Dialog */}
        <ConfirmationDialog
          analysis={state.confirmation}
          onConfirm={confirmTrade}
        />

        {/* Error Notification */}
        <ErrorNotification
          error={currentError}
          onClose={() => setDismissedError(true)}
        />
      </main>
    </ErrorBoundary >
  );
}
