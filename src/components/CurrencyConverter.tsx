import React, { useState, useEffect } from 'react';
import type { Currency, ConversionRecord, ExchangeRatesData } from '../types/currency';
import { computeConversion, sanitizeAmountInput } from '../services/frankfurterApi';
import { getCurrencySymbol } from '../services/flagMapping';
import { CurrencyDropdown } from './CurrencyDropdown';
import {
  ArrowLeftRight,
  Star,
  RefreshCw,
  Clock,
  Copy,
  Check,
  Sparkles,
  TrendingUp,
  WifiOff,
  BookmarkPlus,
} from 'lucide-react';

interface CurrencyConverterProps {
  currencies: Currency[];
  amount: string;
  onAmountChange: (value: string) => void;
  fromCurrency: string;
  toCurrency: string;
  onFromChange: (code: string) => void;
  onToChange: (code: string) => void;
  ratesData: ExchangeRatesData | null;
  loading: boolean;
  onRefresh: () => void;
  onAddHistory: (record: Omit<ConversionRecord, 'id'>) => void;
  favorites: string[];
  onToggleFavorite: (code: string) => void;
  onShowToast: (message: string, type?: 'success' | 'info') => void;
}

const QUICK_AMOUNTS = ['100', '500', '1000', '5000', '10000'];

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({
  currencies,
  amount,
  onAmountChange,
  fromCurrency,
  toCurrency,
  onFromChange,
  onToChange,
  ratesData,
  loading,
  onRefresh,
  onAddHistory,
  favorites,
  onToggleFavorite,
  onShowToast,
}) => {
  const [isSwapping, setIsSwapping] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const numAmount = parseFloat(amount);
  const validAmount = Number.isFinite(numAmount) && numAmount >= 0 ? numAmount : 0;

  const rawRate = fromCurrency === toCurrency ? 1.0 : ratesData?.rates[toCurrency];
  const convertedResult = computeConversion(validAmount, rawRate);
  const inverseRate = rawRate && rawRate > 0 ? 1 / rawRate : null;

  // Debounced auto-history logging when a valid conversion settles
  useEffect(() => {
    if (
      validAmount > 0 &&
      rawRate !== undefined &&
      convertedResult !== null &&
      fromCurrency !== toCurrency &&
      ratesData &&
      !loading
    ) {
      const timer = setTimeout(() => {
        onAddHistory({
          fromCurrency,
          toCurrency,
          amount: validAmount,
          result: Number(convertedResult.toFixed(4)),
          rate: Number(rawRate.toFixed(6)),
          timestamp: Date.now(),
        });
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [fromCurrency, toCurrency, validAmount, rawRate, convertedResult, ratesData, loading, onAddHistory]);

  const handleSwap = () => {
    setIsSwapping(true);
    const prevFrom = fromCurrency;
    onFromChange(toCurrency);
    onToChange(prevFrom);
    setTimeout(() => setIsSwapping(false), 300);
  };

  const handleSaveToHistory = () => {
    if (validAmount <= 0 || rawRate === undefined || convertedResult === null) return;
    onAddHistory({
      fromCurrency,
      toCurrency,
      amount: validAmount,
      result: Number(convertedResult.toFixed(4)),
      rate: Number(rawRate.toFixed(6)),
      timestamp: Date.now(),
    });
    onShowToast('Saved conversion to history', 'success');
  };

  const handleCopyResult = async () => {
    if (convertedResult === null) return;
    const text = `${validAmount.toLocaleString()} ${fromCurrency} = ${convertedResult.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    })} ${toCurrency}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onShowToast('Result copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onShowToast('Unable to access clipboard', 'info');
    }
  };

  const isToFav = favorites.includes(toCurrency);
  const source = ratesData?.source ?? 'live';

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
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Real-time exchange rate calculations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh exchange rates"
            title="Refresh exchange rates"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-500' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
        {/* Amount Input */}
        <div className="md:col-span-4">
          <label
            htmlFor="converter-amount-input"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5"
          >
            Amount
          </label>
          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/60 focus-within:ring-2 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 transition-all overflow-hidden">
            <span className="pl-3.5 pr-2 py-3 text-sm font-bold text-slate-500 dark:text-slate-400 select-none flex-shrink-0">
              {getCurrencySymbol(fromCurrency)}
            </span>
            <input
              id="converter-amount-input"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => onAmountChange(sanitizeAmountInput(e.target.value))}
              placeholder="0.00"
              className="w-full pr-4 py-3 bg-transparent text-slate-900 dark:text-white font-bold text-lg focus:outline-none"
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
            aria-label="Swap currencies"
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

      {/* Quick Amount Presets */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
          Quick:
        </span>
        {QUICK_AMOUNTS.map((preset) => {
          const isActive = amount === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onAmountChange(preset)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 hover:text-indigo-600 dark:hover:text-indigo-400'
              }`}
            >
              {Number(preset).toLocaleString()}
            </button>
          );
        })}
      </div>

      {/* Result Display Box */}
      <div className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 dark:from-slate-950 dark:via-indigo-950/80 dark:to-slate-950 text-white shadow-xl relative overflow-hidden">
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
                ) : convertedResult === null ? (
                  'Rate unavailable'
                ) : (
                  convertedResult.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 4,
                  })
                )}
              </span>
              {convertedResult !== null && (
                <span className="text-lg font-bold text-indigo-300">{toCurrency}</span>
              )}
            </div>

            <div className="mt-2 text-sm text-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1">
              {rawRate !== undefined ? (
                <>
                  <span>
                    1 {fromCurrency} ={' '}
                    <strong className="text-white font-mono">{rawRate.toFixed(4)}</strong> {toCurrency}
                  </span>
                  {inverseRate !== null && fromCurrency !== toCurrency && (
                    <span className="text-xs text-slate-400">
                      1 {toCurrency} ={' '}
                      <strong className="text-slate-200 font-mono">{inverseRate.toFixed(4)}</strong>{' '}
                      {fromCurrency}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-amber-300 text-xs">
                  {toCurrency} is not supported by the current rate feed.
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              type="button"
              onClick={handleSaveToHistory}
              disabled={convertedResult === null || validAmount <= 0}
              title="Save conversion to history"
              aria-label="Save conversion to history"
              className="p-2.5 rounded-xl border bg-white/10 border-white/10 text-slate-200 hover:bg-white/20 transition-all disabled:opacity-40"
            >
              <BookmarkPlus className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(toCurrency)}
              aria-label={isToFav ? `Remove ${toCurrency} from favorites` : `Pin ${toCurrency} to favorites`}
              title={isToFav ? `Remove ${toCurrency} from favorites` : `Pin ${toCurrency} to favorites`}
              className={`p-2.5 rounded-xl border transition-all ${
                isToFav
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-400'
                  : 'bg-white/10 border-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              <Star className={`w-5 h-5 ${isToFav ? 'fill-amber-400' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleCopyResult}
              disabled={convertedResult === null}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white text-sm font-medium transition-all active:scale-95 disabled:opacity-40"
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
          {source === 'fallback' ? (
            <>
              <WifiOff className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                Offline fallback rates active
              </span>
            </>
          ) : (
            <>
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              <span>
                {source === 'cache' ? 'Cached' : 'Live'} • Updated {formattedDate}
                {ratesData?.date ? ` (ECB ${ratesData.date})` : ''}
              </span>
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full ml-1 ${
                  source === 'live' ? 'bg-emerald-500' : 'bg-indigo-400'
                }`}
                title={source === 'live' ? 'Live rates' : '24h cache active'}
              />
            </>
          )}
        </div>
        <div className="text-slate-400 dark:text-slate-500">
          Source: Frankfurter API • 24h Local Cache
        </div>
      </div>
    </div>
  );
};
