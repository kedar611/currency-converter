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
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col h-full">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-500">
            <Star className="w-5 h-5 fill-amber-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Pinned Favorites</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rates relative to 1 {baseCurrency}
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
          {favorites.length} Pinned
        </span>
      </div>

      {favorites.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-10 text-center text-slate-400">
          <Star className="w-10 h-10 mb-3 opacity-30 stroke-[1.5]" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No favorite currencies pinned</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[220px]">
            Click the star icon on any currency or popular rate card to pin it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto max-h-[380px] pr-1">
          {favoriteItems.map((item) => (
            <div
              key={item.code}
              className="p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 hover:bg-white dark:hover:bg-slate-800 transition-all flex items-center justify-between gap-3 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={getFlagUrl(item.countryCode)}
                  alt={`${item.code} flag`}
                  className="w-7 h-5 rounded object-cover shadow-xs border border-slate-200/50 dark:border-slate-700 flex-shrink-0"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://flagcdn.com/w40/un.png';
                  }}
                />
                <div className="min-w-0">
                  <span className="font-bold text-slate-900 dark:text-white text-sm block">
                    {item.code}
                  </span>
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {item.rate !== undefined ? item.rate.toFixed(4) : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSelectCurrency(item.code)}
                  aria-label={`Set ${item.code} as target currency`}
                  title={`Set ${item.code} as target currency`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(item.code)}
                  aria-label={`Unpin ${item.code} from favorites`}
                  title="Unpin favorite"
                  className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                >
                  <Star className="w-4 h-4 fill-amber-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
