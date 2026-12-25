import React, { useState, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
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
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Historical Rate
          </h2>
          <span className="px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            {fromCurrency}/{toCurrency}
          </span>
        </div>

        <div className="inline-flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
          {RANGES.map((range) => (
            <button
              key={range.days}
              type="button"
              onClick={() => setDays(range.days)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                days === range.days
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Current
            </span>
            <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5 block">
              {ratesList.length ? lastRate.toFixed(4) : '—'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {days}D Change
            </span>
            <div
              className={`flex items-center gap-1 text-sm font-semibold tabular-nums mt-0.5 ${
                !ratesList.length
                  ? 'text-slate-400'
                  : isPositive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {ratesList.length > 0 &&
                (isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />)}
              <span>
                {ratesList.length ? `${isPositive ? '+' : ''}${percentChange.toFixed(2)}%` : '—'}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Average
            </span>
            <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5 block">
              {ratesList.length ? avgRate.toFixed(4) : '—'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              High
            </span>
            <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5 block">
              {ratesList.length ? maxRate.toFixed(4) : '—'}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 col-span-2 sm:col-span-1">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Low
            </span>
            <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5 block">
              {ratesList.length ? minRate.toFixed(4) : '—'}
            </span>
          </div>
        </div>

        {/* Chart */}
        <div className="h-64 w-full relative">
          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-900/40 rounded-lg">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin mb-2" />
              <span className="text-xs text-slate-500">Loading historical rates...</span>
            </div>
          ) : error || data.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/60 dark:bg-slate-900/40 rounded-lg border border-dashed border-slate-200 dark:border-slate-700 px-4 text-center">
              <AlertCircle className="w-6 h-6 text-amber-500 mb-2" />
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {error || 'No historical rate data available for this pair.'}
              </p>
              <button
                type="button"
                onClick={triggerRetry}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-xs font-medium"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="fxAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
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
                        <div className="bg-slate-900 text-white px-3 py-2 rounded-lg shadow-lg border border-slate-800 text-xs tabular-nums">
                          <div className="text-slate-400 mb-0.5">{item.date}</div>
                          <div className="font-semibold">
                            1 {fromCurrency} = {item.rate.toFixed(4)} {toCurrency}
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
                  stroke="#2563eb"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#fxAreaFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};
