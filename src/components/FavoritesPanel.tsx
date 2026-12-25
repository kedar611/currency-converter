import React from 'react';
import type { Currency } from '../types/currency';
import { getFlagUrl } from '../services/flagMapping';
import { Star, ArrowUpRight } from 'lucide-react';

interface FavoritesPanelProps {
  baseCurrency: string;
  favorites: string[];
  rates: Record<string, number>;
  currencies: Currency[];
  onToggleFavorite: (code: string) => void;
  onSelectCurrency: (code: string) => void;
}

export const FavoritesPanel: React.FC<FavoritesPanelProps> = ({
  baseCurrency,
  favorites,
  rates,
  currencies,
  onToggleFavorite,
  onSelectCurrency,
}) => {
  const favoriteItems = favorites.map((code) => {
    const meta = currencies.find((c) => c.code === code) || {
      code,
      name: code,
      countryCode: code.slice(0, 2).toLowerCase(),
    };
    const rate = code === baseCurrency ? 1.0 : rates[code];
    return { ...meta, rate };
  });

  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Watchlist</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pinned currencies per 1 {baseCurrency}
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {favorites.length} pinned
        </span>
      </div>

      {favorites.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 px-4 text-center text-slate-400">
          <Star className="w-7 h-7 mb-2 opacity-40" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">No currencies pinned</p>
          <p className="text-xs text-slate-400 mt-1">
            Pin any currency from the converter or rates table to track it here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-80 overflow-y-auto">
          {favoriteItems.map((item) => (
            <div
              key={item.code}
              className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={getFlagUrl(item.countryCode)}
                  alt={`${item.code} flag`}
                  className="w-6 h-4 rounded-xs object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png';
                  }}
                />
                <div className="min-w-0">
                  <span className="font-semibold text-slate-900 dark:text-white text-sm">
                    {item.code}
                  </span>
                  <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
                    {item.name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                  {item.rate !== undefined ? item.rate.toFixed(4) : 'N/A'}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onSelectCurrency(item.code)}
                    aria-label={`Set ${item.code} as target currency`}
                    title={`Set ${item.code} as target`}
                    className="p-1.5 rounded-md text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.code)}
                    aria-label={`Unpin ${item.code} from watchlist`}
                    title="Unpin"
                    className="p-1.5 rounded-md text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Star className="w-4 h-4 fill-amber-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
