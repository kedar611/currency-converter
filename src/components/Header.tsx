import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, ArrowRightLeft } from 'lucide-react';

interface HeaderProps {
  rateDate?: string;
  rateSource?: 'live' | 'cache' | 'fallback';
}

export const Header: React.FC<HeaderProps> = ({ rateDate, rateSource }) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0d1320]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-blue-600 flex items-center justify-center text-white">
            <ArrowRightLeft className="w-4 h-4" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
              CurrencyFX
            </span>
            <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
              Foreign Exchange &amp; Rate Analytics
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {rateDate && (
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  rateSource === 'fallback'
                    ? 'bg-amber-500'
                    : rateSource === 'cache'
                    ? 'bg-blue-500'
                    : 'bg-emerald-500'
                }`}
              />
              <span>ECB {rateDate}</span>
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
