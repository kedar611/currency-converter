import React, { useState, useEffect } from 'react';
import type { Currency, ConversionRecord, ExchangeRatesData } from '../types/currency';
import { computeConversion, sanitizeAmountInput } from '../services/frankfurterApi';
import { getCurrencySymbol } from '../services/flagMapping';
import { CurrencyDropdown } from './CurrencyDropdown';
import {
  ArrowLeftRight,
  Star,
  RefreshCw,
  Copy,
  Check,
  BookmarkPlus,
  WifiOff,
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
  const [isSwapping, setIsSwapping] = useState(false);
  const [copied, setCopied] = useState(false);

  const numAmount = parseFloat(amount);
  const validAmount = Number.isFinite(numAmount) && numAmount >= 0 ? numAmount : 0;

  const rawRate = fromCurrency === toCurrency ? 1.0 : ratesData?.rates[toCurrency];
  const convertedResult = computeConversion(validAmount, rawRate);
  const inverseRate = rawRate && rawRate > 0 ? 1 / rawRate : null;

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
    setTimeout(() => setIsSwapping(false), 200);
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
      onShowToast('Copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onShowToast('Unable to access clipboard', 'info');
    }
  };

  const isToFav = favorites.includes(toCurrency);
  const source = ratesData?.source ?? 'live';
  const formattedTime = ratesData?.cachedAt
    ? new Date(ratesData.cachedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Just now';

  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
      {/* Top Bar */}
      <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-semibold text-slate-900 dark:text-white">
            Currency Converter
          </h1>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            {source === 'fallback' ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-amber-600 dark:text-amber-400">Offline fallback</span>
              </>
            ) : (
              <>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    source === 'live' ? 'bg-emerald-500' : 'bg-blue-500'
                  }`}
                />
                <span>
                  {source === 'cache' ? 'Cached' : 'Live'} • {formattedTime}
                </span>
              </>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh exchange rates"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Side-by-Side Converter Body */}
      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
          {/* From Box */}
          <div className="lg:col-span-5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="converter-amount-input"
                className="text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                Amount
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">Base: {fromCurrency}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 flex items-center min-w-0">
                <span className="text-lg font-semibold text-slate-400 dark:text-slate-500 mr-1.5 select-none">
                  {getCurrencySymbol(fromCurrency)}
                </span>
                <input
                  id="converter-amount-input"
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => onAmountChange(sanitizeAmountInput(e.target.value))}
                  placeholder="0.00"
                  className="w-full bg-transparent text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tabular-nums focus:outline-none"
                />
              </div>

              <div className="w-40 sm:w-44 flex-shrink-0">
                <CurrencyDropdown
                  label="From"
                  currencies={currencies}
                  selectedCode={fromCurrency}
                  onSelect={onFromChange}
                  hideLabel
                />
              </div>
            </div>
          </div>

          {/* Swap Button */}
          <div className="lg:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap currencies"
              title="Swap currencies"
              className={`p-2.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-xs transition-transform duration-200 ${
                isSwapping ? 'rotate-180' : ''
              }`}
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          {/* To Box */}
          <div className="lg:col-span-5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Converted to
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">Target: {toCurrency}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                {loading ? (
                  <div className="h-9 w-32 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-md" />
                ) : convertedResult === null ? (
                  <span className="text-lg font-medium text-amber-600 dark:text-amber-400">
                    Unavailable
                  </span>
                ) : (
                  <div className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tabular-nums truncate">
                    <span className="text-slate-400 dark:text-slate-500 mr-1.5 text-lg font-semibold">
                      {getCurrencySymbol(toCurrency)}
                    </span>
                    {convertedResult.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 4,
                    })}
                  </div>
                )}
              </div>

              <div className="w-40 sm:w-44 flex-shrink-0">
                <CurrencyDropdown
                  label="To"
                  currencies={currencies}
                  selectedCode={toCurrency}
                  onSelect={onToChange}
                  hideLabel
                />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Controls: Presets + Unit Rate + Actions */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              {QUICK_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onAmountChange(preset)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium tabular-nums transition-colors ${
                    amount === preset
                      ? 'bg-slate-900 text-white dark:bg-blue-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {Number(preset).toLocaleString()}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {rawRate !== undefined ? (
                <span>
                  1 {fromCurrency} ={' '}
                  <strong className="font-semibold text-slate-900 dark:text-white">
                    {rawRate.toFixed(4)}
                  </strong>{' '}
                  {toCurrency}
                  {inverseRate !== null && fromCurrency !== toCurrency && (
                    <span className="ml-2 text-slate-400">
                      (1 {toCurrency} = {inverseRate.toFixed(4)} {fromCurrency})
                    </span>
                  )}
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400">
                  {toCurrency} is not supported by the ECB feed
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveToHistory}
              disabled={convertedResult === null || validAmount <= 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(toCurrency)}
              aria-label={isToFav ? `Remove ${toCurrency} from watchlist` : `Pin ${toCurrency} to watchlist`}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                isToFav
                  ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isToFav ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>{isToFav ? 'Pinned' : 'Pin'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyResult}
              disabled={convertedResult === null}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-medium transition-colors disabled:opacity-40"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
