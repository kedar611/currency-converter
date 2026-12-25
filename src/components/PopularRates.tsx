import React from 'react';
import type { Currency } from '../types/currency';
import { getFlagUrl } from '../services/flagMapping';
import { Star, ArrowRight } from 'lucide-react';

interface PopularRatesProps {
  baseCurrency: string;
  rates: Record<string, number>;
  currencies: Currency[];
  favorites: string[];
  onToggleFavorite: (code: string) => void;
  onSelectCurrencyPair: (from: string, to: string) => void;
}

const POPULAR_CODES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CHF', 'AUD', 'CAD'];

export const PopularRates: React.FC<PopularRatesProps> = ({
  baseCurrency,
  rates,
  currencies,
  favorites,
  onToggleFavorite,
  onSelectCurrencyPair,
}) => {
  const popularList = POPULAR_CODES.map((code) => {
    const meta = currencies.find((c) => c.code === code) || {
      code,
      name: code,
      countryCode: code.slice(0, 2).toLowerCase(),
    };
    const rate = code === baseCurrency ? 1.0 : rates[code];
    return { ...meta, rate };
  });

  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Major Exchange Rates
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Reference rates per 1 {baseCurrency}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-5">Currency</th>
              <th className="py-2.5 px-4 text-right">Rate (1 {baseCurrency})</th>
              <th className="py-2.5 px-4 text-right">Inverse</th>
              <th className="py-2.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
            {popularList.map((item) => {
              const isFav = favorites.includes(item.code);
              const isBase = item.code === baseCurrency;
              const inverse = item.rate && item.rate > 0 ? 1 / item.rate : undefined;

              return (
                <tr
                  key={item.code}
                  className={`transition-colors ${
                    isBase
                      ? 'bg-blue-50/50 dark:bg-blue-950/20'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-3">
                      <img
                        src={getFlagUrl(item.countryCode)}
                        alt={`${item.code} flag`}
                        className="w-6 h-4 rounded-xs object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png';
                        }}
                      />
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {item.code}
                        </span>
                        <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
                          {item.name}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    {item.rate !== undefined
                      ? item.rate.toLocaleString(undefined, {
                          minimumFractionDigits: 4,
                          maximumFractionDigits: 4,
                        })
                      : 'N/A'}
                  </td>

                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {inverse !== undefined ? inverse.toFixed(4) : 'N/A'}
                  </td>

                  <td className="py-3 px-5 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      {!isBase && item.rate !== undefined && (
                        <button
                          type="button"
                          onClick={() => onSelectCurrencyPair(baseCurrency, item.code)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
                        >
                          <span>Convert</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(item.code)}
                        aria-label={isFav ? `Remove ${item.code} from watchlist` : `Pin ${item.code} to watchlist`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
