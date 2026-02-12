'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { TradingState, Trade, Portfolio, PriceData, AIAnalysis } from '@/lib/types/trading';

import { TRADING_CONFIG } from '@/lib/config/trading';

export function useTrading() {
  // Load initial settings from localStorage or use defaults
  const [settings, setSettings] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('trading_settings');
      if (saved) {
        return JSON.parse(saved);
      }
    }
    return {
      monitoredSymbols: TRADING_CONFIG.MONITORED_SYMBOLS,
      tradingSymbols: TRADING_CONFIG.TRADING_SYMBOLS
    };
  });

  // Load initial state params from localStorage
  const [state, setState] = useState<TradingState>(() => {
    let savedMode: 'auto' | 'manual' = 'manual';
    let savedStopLimit = 500;
    let savedBidLimit = 50;

    if (typeof window !== 'undefined') {
      const savedState = localStorage.getItem('trading_state_params');
      if (savedState) {
        const parsed = JSON.parse(savedState);
        if (parsed.mode) savedMode = parsed.mode;
        if (parsed.stopLimit) savedStopLimit = parsed.stopLimit;
        if (parsed.bidLimit) savedBidLimit = parsed.bidLimit;
      }
    }

    return {
      isLooping: false,
      mode: savedMode,
      stopLimit: savedStopLimit,
      bidLimit: savedBidLimit,
      confirmation: null,
      prices: {},
      portfolio: null,
      tradeHistory: [],
      lastAnalysis: null,
      error: null,
      loading: false,
    };
  });

  // Track initial balance separately (only set once)
  const [initialBalance, setInitialBalance] = useState<number>(0);

  const loopIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const stateRef = useRef(state);
  const settingsRef = useRef(settings);

  // Persistence Effects
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('trading_settings', JSON.stringify(settings));
    }
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const paramsToSave = {
        mode: state.mode,
        stopLimit: state.stopLimit,
        bidLimit: state.bidLimit
      };
      localStorage.setItem('trading_state_params', JSON.stringify(paramsToSave));
    }
    stateRef.current = state;
  }, [state.mode, state.stopLimit, state.bidLimit, state]);

  // Load initial balance logic
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedInitial = localStorage.getItem('trading_initial_balance');
      if (savedInitial) {
        setInitialBalance(parseFloat(savedInitial));
      }
    }
  }, []);

  // Update initial balance if not set and portfolio loads
  useEffect(() => {
    if (state.portfolio && initialBalance === 0) {
      const balance = state.portfolio.totalBalanceUSDT;
      if (balance > 0) {
        setInitialBalance(balance);
        localStorage.setItem('trading_initial_balance', balance.toString());
      }
    }
  }, [state.portfolio, initialBalance]);

  // Keep stateRef fully updated for other changes too
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const [logs, setLogs] = useState<any[]>([]);

  const logApiCall = useCallback((method: string, url: string, body: any, response: any, status: number, duration: number) => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
      method,
      url,
      requestBody: body,
      responseBody: response,
      status,
      duration
    }].slice(-50)); // Keep last 50 logs
  }, []);

  const wrappedFetch = useCallback(async (url: string, options: any = {}) => {
    const start = Date.now();
    try {
      const res = await fetch(url, options);
      const duration = Date.now() - start;
      const data = await res.clone().json().catch(() => ({}));

      // Parse request body if string
      let reqBody = options.body;
      try { reqBody = JSON.parse(reqBody); } catch { }

      logApiCall(options.method || 'GET', url, reqBody, data, res.status, duration);
      return res;
    } catch (e) {
      const duration = Date.now() - start;
      logApiCall(options.method || 'GET', url, options.body, { error: String(e) }, 0, duration);
      throw e;
    }
  }, [logApiCall]);

  // Fetch current prices
  const fetchPrices = useCallback(async () => {
    try {
      const symbols = settingsRef.current.monitoredSymbols.join(',');
      const response = await wrappedFetch(`/api/trading/market?symbols=${symbols}`);
      const data = await response.json();

      if (data.prices) {
        setState((prev) => ({
          ...prev,
          prices: data.prices,
          error: null,
        }));
      }
    } catch (error) {
      console.error('[v0] Error fetching prices:', error);
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch prices',
      }));
    }
  }, [wrappedFetch]);

  // Fetch portfolio
  const fetchPortfolio = useCallback(async () => {
    try {
      const response = await wrappedFetch('/api/trading/portfolio');
      const portfolio: Portfolio = await response.json();

      setState((prev) => ({
        ...prev,
        portfolio,
      }));
    } catch (error) {
      console.error('[v0] Error fetching portfolio:', error);
    }
  }, [wrappedFetch]);

  // Fetch trade history
  const fetchTradeHistory = useCallback(async () => {
    try {
      const response = await wrappedFetch('/api/trading/history?limit=50');
      const data = await response.json();

      if (data.trades) {
        setState((prev) => ({
          ...prev,
          tradeHistory: data.trades,
        }));
      }
    } catch (error) {
      console.error('[v0] Error fetching trade history:', error);
    }
  }, [wrappedFetch]);

  // Analyze market and get AI decision
  const analyzeMarket = useCallback(async () => {
    try {
      setState((prev) => ({
        ...prev,
        loading: true,
      }));

      const body = {
        prices: state.prices,
        portfolio: state.portfolio,
        recentTrades: state.tradeHistory.slice(0, 5),
      };

      const response = await wrappedFetch('/api/trading/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const analysis: AIAnalysis = await response.json();

      setState((prev) => ({
        ...prev,
        lastAnalysis: analysis,
        loading: false,
      }));

      return analysis;
    } catch (error) {
      console.error('[v0] Error analyzing market:', error);
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to analyze market',
        loading: false,
        lastAnalysis: null
      }));
      return null;
    }
  }, [state.prices, state.portfolio, state.tradeHistory, wrappedFetch]);

  // Execute trade
  const executeTrade = useCallback(
    async (symbol: string, side: 'BUY' | 'SELL', reasoning: string) => {
      try {
        const currentState = stateRef.current;
        if (!currentState.portfolio) {
          throw new Error('Portfolio not loaded');
        }

        // Normalize symbol to ensure it has USDT if missing (though Groq should now fix it)
        const pair = symbol.endsWith('USDT') ? symbol : `${symbol}USDT`;

        // Check Stop Limit
        if (currentState.stopLimit && currentState.portfolio.totalBalance < currentState.stopLimit) {
          throw new Error(`Stop limit reached: Balance $${currentState.portfolio.totalBalance.toFixed(2)} < $${currentState.stopLimit}`);
        }

        // Check Bid Limit
        if (side === 'BUY' && currentState.bidLimit) {
          const priceData = currentState.prices[pair];
          if (priceData && priceData.currentPrice > currentState.bidLimit) {
            throw new Error(`Bid limit reached: Price $${priceData.currentPrice} > $${currentState.bidLimit}`);
          }
        }

        // Calculate quantity based on portfolio size
        const totalBalance = currentState.portfolio.totalBalanceUSDT;
        const tradeAmount = totalBalance * 0.1; // Risk 10% per trade

        // Get current price
        const priceData = currentState.prices[pair];
        if (!priceData) {
          throw new Error(`No price data for ${pair} (Available: ${Object.keys(currentState.prices).join(', ')})`);
        }

        let quantity = tradeAmount / priceData.currentPrice;

        // Add minimal quantity (adjust based on exchange minimums - typically $10 for Binance)
        // If tradeAmount is too small, maybe don't trade or set min 10
        if (tradeAmount < 10) {
          console.warn('[v0] Trade amount too small (<$10), forcing $10 min for demo/test');
          quantity = 11 / priceData.currentPrice;
        }

        // Ensure quantity is not NaN
        if (isNaN(quantity) || !isFinite(quantity)) {
          throw new Error(`Invalid quantity calculated: ${quantity} (Price: ${priceData.currentPrice})`);
        }

        console.log(`[v0] Executing ${side} ${pair} quantity=${quantity.toFixed(8)}`);

        const response = await wrappedFetch('/api/trading/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            symbol: pair,
            side,
            quantity,
            reasoning,
          }),
        });

        const result = await response.json();

        if (result.success && result.trade) {
          // Save to history
          await wrappedFetch('/api/trading/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trade: result.trade }),
          });

          // Update local state
          setState((prev) => ({
            ...prev,
            tradeHistory: [result.trade, ...prev.tradeHistory],
            confirmation: null,
          }));

          await fetchPortfolio();
          return result.trade;
        } else {
          throw new Error(result.error || 'Trade execution failed');
        }
      } catch (error) {
        console.error('[v0] Error executing trade:', error);
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : 'Failed to execute trade',
        }));
        return null;
      }
    },
    [fetchPortfolio, wrappedFetch]
  );

  const runLoopStep = useCallback(async () => {
    const currentState = stateRef.current; // Use Ref to get latest state
    if (!currentState.isLooping) return;
    if (currentState.confirmation) return;

    try {
      // 1. Fetch Prices
      const symbols = settingsRef.current.monitoredSymbols.join(',');
      const priceRes = await fetch(`/api/trading/market?symbols=${symbols}`);
      const priceData = await priceRes.json();

      // Update prices silently
      setState(prev => ({ ...prev, prices: priceData.prices || prev.prices }));

      // 2. Analyze
      const analysisRes = await fetch('/api/trading/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prices: priceData.prices || currentState.prices,
          portfolio: currentState.portfolio,
          recentTrades: currentState.tradeHistory.slice(0, 5),
          activeSymbols: settingsRef.current.tradingSymbols // Pass active symbols
        }),
      });
      const analysis: AIAnalysis = await analysisRes.json();

      setState(prev => ({ ...prev, lastAnalysis: analysis }));

      // 3. Decide
      if (analysis && (analysis.decision === 'BUY' || analysis.decision === 'SELL')) {
        let symbol = analysis.targetSymbol || 'BTCUSDT';
        if (!symbol.endsWith('USDT')) symbol += 'USDT';

        if (settingsRef.current.tradingSymbols.includes(symbol)) {
          if (currentState.mode === 'manual') {
            setState(prev => ({ ...prev, confirmation: analysis }));
          } else {
            await executeTrade(symbol, analysis.decision, analysis.reasoning);
          }
        } else {
          console.log(`[v0] AI recommended ${analysis.decision} ${symbol}, but not in trading list. Ignoring.`);
        }
      }
    } catch (error) {
      console.error('[v0] Loop error:', error);
      setState(prev => ({ ...prev, error: String(error) }));
    }
  }, [executeTrade]);

  const startTradingLoop = useCallback(async () => {
    console.log('[v0] Starting trading loop');
    setState((prev) => ({
      ...prev,
      isLooping: true,
      error: null,
      confirmation: null,
    }));

    // Initial fetch
    await fetchPrices();
    await fetchPortfolio();
    await fetchTradeHistory();

    // Run first step IMMEDIATELY (don't wait 60s)
    // We need to wait a tick for state.isLooping to be true in the ref? 
    // Actually no, we updated state above, but ref updates in effect. 
    // So we need to force the run assuming looping is true.

    // We can't call runLoopStep immediately because stateRef hasn't updated yet.
    // So we'll trust the interval or use a timeout.
    // BETTER: Set interval, but also call the logic manually passing "true" as force.

    // Actually, simply setting a Timeout of 0 works to let the Render cycle finish and Ref update.
    setTimeout(() => {
      if (stateRef.current.isLooping) runLoopStep();
    }, 100);

    if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);
    loopIntervalRef.current = setInterval(runLoopStep, 60000);
  }, [fetchPrices, fetchPortfolio, fetchTradeHistory, runLoopStep]);

  const stopTradingLoop = useCallback(() => {
    console.log('[v0] Stopping trading loop');
    if (loopIntervalRef.current) {
      clearInterval(loopIntervalRef.current);
      loopIntervalRef.current = null;
    }

    setState((prev) => ({
      ...prev,
      isLooping: false,
    }));
  }, []);

  const confirmTrade = useCallback(async (approved: boolean) => {
    const currentState = stateRef.current;
    if (!currentState.confirmation) return;

    const analysis = currentState.confirmation;

    if (approved) {
      // Use executeTrade which uses stateRef
      await executeTrade(analysis.targetSymbol || 'BTCUSDT', analysis.decision as 'BUY' | 'SELL', analysis.reasoning);
    } else {
      console.log('[v0] Trade rejected by user.');
    }

    setState(prev => ({ ...prev, confirmation: null }));
  }, [executeTrade]);

  const setMode = useCallback((mode: 'auto' | 'manual') => {
    setState(prev => ({ ...prev, mode }));
  }, []);

  const setLimits = useCallback((stopLimit?: number, bidLimit?: number) => {
    setState(prev => ({ ...prev, stopLimit, bidLimit }));
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (loopIntervalRef.current) {
        clearInterval(loopIntervalRef.current);
      }
    };
  }, []);

  return {
    state,
    logs,
    startTradingLoop,
    stopTradingLoop,
    fetchPrices,
    fetchPortfolio,
    fetchTradeHistory,
    analyzeMarket,
    executeTrade,
    confirmTrade,
    setMode,
    setLimits,
    settings,
    setSettings,
    initialBalance
  };
}
