import { useState, useEffect, useCallback } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { CurrencyConverter } from './components/CurrencyConverter';
import { PopularRates } from './components/PopularRates';
import { HistoricalChart } from './components/HistoricalChart';
import { FavoritesPanel } from './components/FavoritesPanel';
import { HistoryPanel } from './components/HistoryPanel';
import { Disclaimer } from './components/Disclaimer';
import { AuthModal } from './components/AuthModal';
import { Toast } from './components/Toast';
import type { Currency, ConversionRecord, ExchangeRatesData } from './types/currency';
import { frankfurterApi } from './services/frankfurterApi';
import { Globe2 } from 'lucide-react';

function CurrencyConverterApp() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');
  const [latestRates, setLatestRates] = useState<ExchangeRatesData | null>(null);

  // Favorites state persistent
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fx_favorites');
      return saved ? JSON.parse(saved) : ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AED'];
    } catch {
      return ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AED'];
    }
  });

  // History state persistent
  const [history, setHistory] = useState<ConversionRecord[]>(() => {
    try {
      const saved = localStorage.getItem('fx_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
  }, []);

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem('fx_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('fx_history', JSON.stringify(history));
  }, [history]);

  // Load currencies on startup
  useEffect(() => {
    let isMounted = true;
    frankfurterApi.getCurrencies().then((list) => {
      if (isMounted) setCurrencies(list);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Load latest rates for base currency
  useEffect(() => {
    let isMounted = true;
    frankfurterApi.getLatestRates(fromCurrency).then((data) => {
      if (isMounted) setLatestRates(data);
    });
    return () => {
      isMounted = false;
    };
  }, [fromCurrency]);

  const handleToggleFavorite = (code: string) => {
    setFavorites((prev) => {
      if (prev.includes(code)) {
        showToast(`Removed ${code} from favorites`, 'info');
        return prev.filter((c) => c !== code);
      } else {
        showToast(`Pinned ${code} to favorites`, 'success');
        return [...prev, code];
      }
    });
  };

  const handleAddHistory = useCallback((record: Omit<ConversionRecord, 'id'>) => {
    setHistory((prev) => {
      // Prevent duplicate logging of identical recent record
      if (
        prev.length > 0 &&
        prev[0].fromCurrency === record.fromCurrency &&
        prev[0].toCurrency === record.toCurrency &&
        prev[0].amount === record.amount
      ) {
        return prev;
      }
      const newEntry: ConversionRecord = {
        ...record,
        id: 'rec_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      };
      return [newEntry, ...prev.slice(0, 19)]; // Keep latest 20 conversions
    });
  }, []);

  const handleRepeatConversion = (from: string, to: string, _amount: number) => {
    setFromCurrency(from);
    setToCurrency(to);
    showToast(`Loaded ${from} to ${to} conversion`, 'info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCurrencyPair = (from: string, to: string) => {
    setFromCurrency(from);
    setToCurrency(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      {/* Top Header */}
      <Header />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Core Currency Converter Component */}
        <section className="animate-in fade-in slide-in-from-bottom-3 duration-300">
          <CurrencyConverter
            currencies={currencies}
            fromCurrency={fromCurrency}
            toCurrency={toCurrency}
            onFromChange={setFromCurrency}
            onToChange={setToCurrency}
            onAddHistory={handleAddHistory}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onShowToast={showToast}
          />
        </section>

        {/* Disclaimer Banner */}
        <section>
          <Disclaimer />
        </section>

        {/* Popular Rates Dashboard */}
        <section className="animate-in fade-in slide-in-from-bottom-4 duration-400">
          <PopularRates
            baseCurrency={fromCurrency}
            rates={latestRates?.rates || {}}
            currencies={currencies}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectCurrencyPair={handleSelectCurrencyPair}
          />
        </section>

        {/* Historical Rate Trend Chart */}
        <section className="animate-in fade-in slide-in-from-bottom-5 duration-500">
          <HistoricalChart fromCurrency={fromCurrency} toCurrency={toCurrency} />
        </section>

        {/* Dual Panel: Pinned Favorites & Conversion History */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-6 duration-600">
          <FavoritesPanel
            favorites={favorites}
            rates={latestRates?.rates || {}}
            currencies={currencies}
            onToggleFavorite={handleToggleFavorite}
            onSelectCurrency={(code) => setToCurrency(code)}
          />

          <HistoryPanel
            history={history}
            onRepeat={handleRepeatConversion}
            onClearHistory={() => {
              setHistory([]);
              showToast('Conversion history cleared', 'info');
            }}
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200/80 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-indigo-500" />
            <span>CurrencyFX © 2026 • Powered by Frankfurter API</span>
          </div>

          <div className="flex items-center gap-6">
            <span>24-Hour Cache Active</span>
            <span>Manus OAuth Security</span>
            <span>WCAG AAA Accessible</span>
          </div>
        </div>
      </footer>

      {/* Manus Auth Modal */}
      <AuthModal />

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CurrencyConverterApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
