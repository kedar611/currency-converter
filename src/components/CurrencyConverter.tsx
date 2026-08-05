import React, { useState, useEffect, useCallback } from 'react';
import type { Currency, ConversionRecord, ExchangeRatesData } from '../types/currency';
import { frankfurterApi } from '../services/frankfurterApi';
import { getCurrencySymbol } from '../services/flagMapping';
import { CurrencyDropdown } from './CurrencyDropdown';
import { ArrowLeftRight, Star, RefreshCw, Clock, Copy, Check, Sparkles, TrendingUp } from 'lucide-react';

interface CurrencyConverterProps {
  currencies: Currency[];
  fromCurrency: string;
  toCurrency: string;
  onFromChange: (code: string) => void;
  onToChange: (code: string) => void;
  onAddHistory: (record: Omit<ConversionRecord, 'id'>) => void;
  favorites: string[];
  onToggleFavorite: (code: string) => void;
  onShowToast: (message: string, type?: 'success' | 'info') => void;
}

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({
  currencies,
  fromCurrency,
  toCurrency,
  onFromChange,
  onToChange,
  onAddHistory,
  favorites,
  onToggleFavorite,
  onShowToast,
}) => {
  const [amount, setAmount] = useState<string>('1000');
  const [ratesData, setRatesData] = useState<ExchangeRatesData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSwapping, setIsSwapping] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Load exchange rates
  const loadRates = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      try {
        const data = await frankfurterApi.getLatestRates(fromCurrency, forceRefresh);
        setRatesData(data);
        if (forceRefresh) {
          onShowToast('Rates refreshed successfully', 'success');
        }
      } catch (err) {
        console.error(err);
        onShowToast('Failed to update live rates', 'info');
      } finally {
        setLoading(false);
      }
    },
    [fromCurrency, onShowToast]
  );

  useEffect(() => {
    loadRates();
  }, [loadRates]);

  const numAmount = parseFloat(amount) || 0;

  // Calculation
  const currentRate = ratesData?.rates[toCurrency] || 1;
  const convertedResult = numAmount * currentRate;

  // Log conversion to history when user converts or changes amount/currencies
  useEffect(() => {
    if (numAmount > 0 && ratesData && !loading) {
      const timer = setTimeout(() => {
        onAddHistory({
          fromCurrency,
          toCurrency,
          amount: numAmount,
          result: Number(convertedResult.toFixed(4)),
          rate: Number(currentRate.toFixed(6)),
          timestamp: Date.now(),
        });
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [fromCurrency, toCurrency, numAmount, currentRate, convertedResult, ratesData, loading, onAddHistory]);

  const handleSwap = () => {
    setIsSwapping(true);
    const temp = fromCurrency;
    onFromChange(toCurrency);
    onToChange(temp);
    setTimeout(() => setIsSwapping(false), 300);
  };

  const handleCopyResult = () => {
    const text = `${amount} ${fromCurrency} = ${convertedResult.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    })} ${toCurrency}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    onShowToast('Result copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const isToFav = favorites.includes(toCurrency);

  const formattedDate = ratesData?.cachedAt
    ? new Date(ratesData.cachedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Just now';

  return (
    <div className="relative bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-indigo-500/5 transition-all">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Convert Currency</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Real-time exchange rate calculations</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadRates(true)}
            disabled={loading}
            title="Refresh exchange rates"
            className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-500' : ''}`} />
          </button>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
        {/* Amount Input */}
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-slate-400 dark:text-slate-500 pointer-events-none">
              {getCurrencySymbol(fromCurrency)}
            </span>
            <input
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount..."
              className="w-full pl-9 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/60 text-slate-900 dark:text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        {/* From Dropdown */}
        <div className="md:col-span-3">
          <CurrencyDropdown
            label="From"
            currencies={currencies}
            selectedCode={fromCurrency}
            onSelect={onFromChange}
          />
        </div>

        {/* Swap Button */}
        <div className="md:col-span-1 flex justify-center pb-1">
          <button
            type="button"
            onClick={handleSwap}
            title="Swap currencies"
            className={`p-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/30 transition-all duration-300 transform active:scale-95 ${
              isSwapping ? 'rotate-180 scale-110' : 'hover:scale-105'
            }`}
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        {/* To Dropdown */}
        <div className="md:col-span-4">
          <CurrencyDropdown
            label="To"
            currencies={currencies}
            selectedCode={toCurrency}
            onSelect={onToChange}
          />
        </div>
      </div>

      {/* Result Display Box */}
      <div className="mt-8 p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 dark:from-slate-950 dark:via-indigo-950/80 dark:to-slate-950 text-white shadow-xl relative overflow-hidden">
        {/* Decorative ambient background blur */}
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <span>Converted Amount</span>
              <TrendingUp className="w-3.5 h-3.5" />
            </div>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                {loading ? (
                  <span className="inline-block w-36 h-10 bg-slate-800 animate-pulse rounded-lg" />
                ) : (
                  convertedResult.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 4,
                  })
                )}
              </span>
              <span className="text-lg font-bold text-indigo-300">{toCurrency}</span>
            </div>

            <div className="mt-2 text-sm text-slate-300 flex items-center gap-2">
              <span>
                1 {fromCurrency} ={' '}
                <strong className="text-white font-mono">{currentRate.toFixed(4)}</strong> {toCurrency}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {/* Toggle Favorites for To */}
            <button
              onClick={() => onToggleFavorite(toCurrency)}
              title={isToFav ? `Remove ${toCurrency} from favorites` : `Pin ${toCurrency} to favorites`}
              className={`p-2.5 rounded-xl border transition-all ${
                isToFav
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                  : 'bg-white/10 border-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              <Star className={`w-5 h-5 ${isToFav ? 'fill-amber-400' : ''}`} />
            </button>

            {/* Copy Button */}
            <button
              onClick={handleCopyResult}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white text-sm font-medium transition-all active:scale-95"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer Meta & Timestamp */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-indigo-500" />
          <span>Last updated: {formattedDate}</span>
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 ml-1" title="Live cache active" />
        </div>
        <div className="text-slate-400 dark:text-slate-500">
          Source: Frankfurter API • 24h Local Cache
        </div>
      </div>
    </div>
  );
};
