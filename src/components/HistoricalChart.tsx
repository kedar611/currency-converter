import React, { useState, useEffect, useCallback } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { frankfurterApi } from '../services/frankfurterApi';
import type { HistoricalRate } from '../types/currency';
import { TrendingUp, TrendingDown, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

interface HistoricalChartProps {
  fromCurrency: string;
  toCurrency: string;
}

const RANGES: Array<{ days: 7 | 30 | 90; label: string }> = [
  { days: 7, label: '7D' },
  { days: 30, label: '30D' },
  { days: 90, label: '90D' },
];

export const HistoricalChart: React.FC<HistoricalChartProps> = ({ fromCurrency, toCurrency }) => {
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [data, setData] = useState<HistoricalRate[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [retryCount, setRetryCount] = useState(0);

  const triggerRetry = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let isMounted = true;

    const fetchHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await frankfurterApi.getHistoricalRates(
          fromCurrency,
          toCurrency,
          days,
          controller.signal
        );
        if (!isMounted) return;
        setData(result.points);
        setError(result.error ?? null);
      } catch (err) {
        if ((err as Error).name === 'AbortError' || !isMounted) return;
        setData([]);
        setError('Unable to load historical rates right now.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchHistory();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [fromCurrency, toCurrency, days, retryCount]);

  const ratesList = data.map((d) => d.rate);
  const minRate = ratesList.length ? Math.min(...ratesList) : 0;
  const maxRate = ratesList.length ? Math.max(...ratesList) : 0;
  const avgRate = ratesList.length
    ? ratesList.reduce((sum, val) => sum + val, 0) / ratesList.length
    : 0;

  const firstRate = ratesList[0] || 0;
  const lastRate = ratesList[ratesList.length - 1] || 0;
  const percentChange = firstRate ? ((lastRate - firstRate) / firstRate) * 100 : 0;
  const isPositive = percentChange >= 0;

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Exchange Rate Trend</h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              {fromCurrency} / {toCurrency}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Historical exchange rate performance over the last {days} days
          </p>
        </div>

        {/* Range Selector */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
          {RANGES.map((range) => (
            <button
              key={range.days}
              type="button"
              onClick={() => setDays(range.days)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                days === range.days
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50">
          <span className="block text-[11px] font-semibold text-slate-400 uppercase">Current</span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono mt-0.5 block">
            {ratesList.length ? lastRate.toFixed(4) : '—'}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50">
          <span className="block text-[11px] font-semibold text-slate-400 uppercase">Change</span>
          <div
            className={`flex items-center gap-1 text-sm font-extrabold mt-0.5 ${
              !ratesList.length
                ? 'text-slate-400'
                : isPositive
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {ratesList.length > 0 &&
              (isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />)}
            <span>
              {ratesList.length ? `${isPositive ? '+' : ''}${percentChange.toFixed(2)}%` : '—'}
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50">
          <span className="block text-[11px] font-semibold text-slate-400 uppercase">Average</span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono mt-0.5 block">
            {ratesList.length ? avgRate.toFixed(4) : '—'}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50">
          <span className="block text-[11px] font-semibold text-slate-400 uppercase">Highest</span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono mt-0.5 block">
            {ratesList.length ? maxRate.toFixed(4) : '—'}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 col-span-2 sm:col-span-1">
          <span className="block text-[11px] font-semibold text-slate-400 uppercase">Lowest</span>
          <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono mt-0.5 block">
            {ratesList.length ? minRate.toFixed(4) : '—'}
          </span>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 w-full relative">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-800/30 backdrop-blur-xs rounded-2xl">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
            <span className="text-xs text-slate-500">Fetching trend data...</span>
          </div>
        ) : error || data.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/60 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 px-4 text-center">
            <AlertCircle className="w-8 h-8 text-amber-500 mb-2" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {error || 'No historical rate data available for this pair.'}
            </p>
            <button
              type="button"
              onClick={triggerRetry}
              className="mt-3 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => {
                  const parts = val.split('-');
                  return `${parts[1]}/${parts[2]}`;
                }}
              />
              <YAxis
                domain={['auto', 'auto']}
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => val.toFixed(3)}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload as HistoricalRate;
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-800 text-xs">
                        <div className="text-slate-400 mb-1 font-mono">{item.date}</div>
                        <div className="font-bold text-sm">
                          1 {fromCurrency} ={' '}
                          <span className="text-indigo-400 font-mono">{item.rate.toFixed(4)}</span>{' '}
                          {toCurrency}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="rate"
                stroke="#6366f1"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#chartGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
