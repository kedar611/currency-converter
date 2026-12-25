import { useState, useEffect, useCallback } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { CurrencyConverter } from './components/CurrencyConverter';
import { PopularRates } from './components/PopularRates';
import { HistoricalChart } from './components/HistoricalChart';
import { FavoritesPanel } from './components/FavoritesPanel';
import { HistoryPanel } from './components/HistoryPanel';
import { Toast } from './components/Toast';
import type { Currency, ConversionRecord, ExchangeRatesData } from './types/currency';
import { frankfurterApi } from './services/frankfurterApi';

const DEFAULT_FAVORITES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CHF'];

function CurrencyConverterApp() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [amount, setAmount] = useState<string>('1000');
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');
  const [latestRates, setLatestRates] = useState<ExchangeRatesData | null>(null);
  const [ratesLoading, setRatesLoading] = useState<boolean>(true);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fx_favorites');
      return saved ? JSON.parse(saved) : DEFAULT_FAVORITES;
    } catch {
      return DEFAULT_FAVORITES;
    }
  });

  const [history, setHistory] = useState<ConversionRecord[]>(() => {
    try {
      const saved = localStorage.getItem('fx_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    localStorage.setItem('fx_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('fx_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    const controller = new AbortController();
    frankfurterApi
      .getCurrencies(controller.signal)
      .then((list) => setCurrencies(list))
      .catch((err) => {
        if ((err as Error).name !== 'AbortError') {
          console.error(err);
        }
      });
    return () => controller.abort();
  }, []);

  const loadRates = useCallback(
    async (forceRefresh = false, signal?: AbortSignal) => {
      setRatesLoading(true);
      try {
        const data = await frankfurterApi.getLatestRates(fromCurrency, forceRefresh, signal);
        setLatestRates(data);
        if (forceRefresh) {
          showToast(
            data.source === 'fallback'
              ? 'Offline — using fallback rates'
              : 'Rates refreshed',
            data.source === 'fallback' ? 'info' : 'success'
          );
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        console.error(err);
        showToast('Failed to update live rates', 'info');
      } finally {
        setRatesLoading(false);
      }
    },
    [fromCurrency, showToast]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadRates(false, controller.signal);
    return () => controller.abort();
  }, [loadRates]);

  const handleToggleFavorite = (code: string) => {
    setFavorites((prev) => {
      if (prev.includes(code)) {
        showToast(`Removed ${code} from watchlist`, 'info');
        return prev.filter((c) => c !== code);
      }
      showToast(`Pinned ${code} to watchlist`, 'success');
      return [...prev, code];
    });
  };

  const handleAddHistory = useCallback((record: Omit<ConversionRecord, 'id'>) => {
    setHistory((prev) => {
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
      return [newEntry, ...prev.slice(0, 19)];
    });
  }, []);

  const handleRepeatConversion = (from: string, to: string, savedAmount: number) => {
    setFromCurrency(from);
    setToCurrency(to);
    setAmount(String(savedAmount));
    showToast(`Loaded ${savedAmount.toLocaleString()} ${from} to ${to}`, 'info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCurrencyPair = (from: string, to: string) => {
    setFromCurrency(from);
    setToCurrency(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header rateDate={latestRates?.date} rateSource={latestRates?.source} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <section>
          <CurrencyConverter
            currencies={currencies}
            amount={amount}
            onAmountChange={setAmount}
            fromCurrency={fromCurrency}
            toCurrency={toCurrency}
            onFromChange={setFromCurrency}
            onToChange={setToCurrency}
            ratesData={latestRates}
            loading={ratesLoading}
            onRefresh={() => loadRates(true)}
            onAddHistory={handleAddHistory}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onShowToast={showToast}
          />
        </section>

        <section>
          <HistoricalChart fromCurrency={fromCurrency} toCurrency={toCurrency} />
        </section>

        <section>
          <PopularRates
            baseCurrency={fromCurrency}
            rates={latestRates?.rates || {}}
            currencies={currencies}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectCurrencyPair={handleSelectCurrencyPair}
          />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FavoritesPanel
            baseCurrency={fromCurrency}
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

      <footer className="mt-8 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1320] py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            CurrencyFX • Reference rates published daily by the European Central Bank via Frankfurter API
          </span>
          <span>24h local rate cache • Informational use only</span>
        </div>
      </footer>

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
      <CurrencyConverterApp />
    </ThemeProvider>
  );
}
