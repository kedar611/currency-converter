import React from 'react';
import type { ConversionRecord } from '../types/currency';
import { getFlagUrl, getCurrencyCountryCode } from '../services/flagMapping';
import { History, RotateCcw, Trash2, ArrowRight } from 'lucide-react';

interface HistoryPanelProps {
  history: ConversionRecord[];
  onRepeat: (from: string, to: string, amount: number) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onRepeat,
  onClearHistory,
}) => {
  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Recent Conversions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stored locally in your browser
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2.5 py-1 rounded-md transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 text-center text-slate-400">
          <History className="w-7 h-7 mb-2 opacity-40" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            No conversion history yet
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Completed conversions appear here for one-click replay.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-80 overflow-y-auto">
          {history.map((record) => {
            const dateStr = new Date(record.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={record.id}
                className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm tabular-nums flex-wrap">
                    <img
                      src={getFlagUrl(getCurrencyCountryCode(record.fromCurrency))}
                      alt={record.fromCurrency}
                      className="w-5 h-3.5 rounded-xs object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {record.amount.toLocaleString()} {record.fromCurrency}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <img
                      src={getFlagUrl(getCurrencyCountryCode(record.toCurrency))}
                      alt={record.toCurrency}
                      className="w-5 h-3.5 rounded-xs object-cover border border-slate-200 dark:border-slate-700"
                    />
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      {record.result.toLocaleString()} {record.toCurrency}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400 tabular-nums mt-0.5">
                    <span>Rate {record.rate}</span>
                    <span>•</span>
                    <span>{dateStr}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRepeat(record.fromCurrency, record.toCurrency, record.amount)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Repeat</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
