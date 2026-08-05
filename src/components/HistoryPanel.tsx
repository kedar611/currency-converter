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
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col h-full">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Conversions</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">History of your recent calculations</p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="flex items-center gap-1 text-xs text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            title="Clear conversion history"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 text-center text-slate-400">
          <History className="w-10 h-10 mb-3 opacity-30 stroke-[1.5]" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No conversion history yet</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[200px]">
            Your recent currency conversions will appear here.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto max-h-[380px] space-y-3 pr-1">
          {history.map((record) => {
            const dateStr = new Date(record.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={record.id}
                className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800 transition-all group flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <img
                      src={getFlagUrl(getCurrencyCountryCode(record.fromCurrency))}
                      alt={record.fromCurrency}
                      className="w-5 h-3.5 rounded object-cover shadow-xs"
                    />
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {record.amount.toLocaleString()} {record.fromCurrency}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <img
                      src={getFlagUrl(getCurrencyCountryCode(record.toCurrency))}
                      alt={record.toCurrency}
                      className="w-5 h-3.5 rounded object-cover shadow-xs"
                    />
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                      {record.result.toLocaleString()} {record.toCurrency}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-slate-400">
                    <span>Rate: {record.rate}</span>
                    <span>•</span>
                    <span>{dateStr}</span>
                  </div>
                </div>

                <button
                  onClick={() => onRepeat(record.fromCurrency, record.toCurrency, record.amount)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white text-xs font-semibold transition-all active:scale-95 flex-shrink-0"
                  title="Repeat this conversion"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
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
