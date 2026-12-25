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
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Popular Exchange Rates</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live rates relative to 1 {baseCurrency}
          </p>
        </div>
      </div>

      {/* Grid of 8 Popular Currencies */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {popularList.map((item) => {
          const isFav = favorites.includes(item.code);
          const isBase = item.code === baseCurrency;

          return (
            <div
              key={item.code}
              className={`relative group p-4 rounded-2xl border transition-all duration-200 ${
                isBase
                  ? 'bg-indigo-50/60 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/60 ring-1 ring-indigo-500/20'
                  : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-700/60 hover:bg-white dark:hover:bg-slate-800 hover:shadow-lg'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src={getFlagUrl(item.countryCode)}
                    alt={`${item.code} flag`}
                    className="w-7 h-5 rounded object-cover shadow-xs border border-slate-200 dark:border-slate-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png';
                    }}
                  />
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{item.code}</span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[100px]">
                      {item.name}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(item.code)}
                  aria-label={isFav ? `Remove ${item.code} from favorites` : `Pin ${item.code} to favorites`}
                  title={isFav ? 'Remove from favorites' : 'Pin to favorites'}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isFav
                      ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                      : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`} />
                </button>
              </div>

              <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-slate-200/40 dark:border-slate-700/40">
                <div className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
                  {item.rate !== undefined
                    ? item.rate.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 4,
                      })
                    : 'N/A'}
                </div>

                {!isBase && item.rate !== undefined && (
                  <button
                    type="button"
                    onClick={() => onSelectCurrencyPair(baseCurrency, item.code)}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  >
                    <span>Convert</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
