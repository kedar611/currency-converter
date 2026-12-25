import type { ExchangeRatesData, HistoricalRate } from '../types/currency';

const CACHE_PREFIX = 'fx_cache_';
const HIST_CACHE_PREFIX = 'fx_hist_';
const CACHE_EXPIRATION_MS = 24 * 60 * 60 * 1000; // 24 hours
const HIST_CACHE_EXPIRATION_MS = 6 * 60 * 60 * 1000; // 6 hours

interface CachedHistoricalEntry {
  points: HistoricalRate[];
  cachedAt: number;
}

export const cacheService = {
  getRates(baseCurrency: string): ExchangeRatesData | null {
    try {
      const key = `${CACHE_PREFIX}${baseCurrency.toUpperCase()}`;
      const raw = localStorage.getItem(key);
      if (!raw) return null;

      const parsed: ExchangeRatesData = JSON.parse(raw);
      const age = Date.now() - parsed.cachedAt;

      if (age < CACHE_EXPIRATION_MS) {
        return { ...parsed, source: 'cache' };
      }
      return null;
    } catch (err) {
      console.warn('Failed to read exchange rate cache:', err);
      return null;
    }
  },

  setRates(baseCurrency: string, rates: Record<string, number>, apiDate: string): ExchangeRatesData {
    const base = baseCurrency.toUpperCase();
    const data: ExchangeRatesData = {
      base,
      date: apiDate,
      rates: { ...rates, [base]: 1.0 },
      cachedAt: Date.now(),
      source: 'live',
    };

    try {
      localStorage.setItem(`${CACHE_PREFIX}${base}`, JSON.stringify(data));
    } catch (err) {
      console.warn('Failed to save exchange rate cache:', err);
    }

    return data;
  },

  getHistoricalRates(from: string, to: string, days: number): HistoricalRate[] | null {
    try {
      const key = `${HIST_CACHE_PREFIX}${from.toUpperCase()}_${to.toUpperCase()}_${days}`;
      const raw = localStorage.getItem(key);
      if (!raw) return null;

      const parsed: CachedHistoricalEntry = JSON.parse(raw);
      if (Date.now() - parsed.cachedAt < HIST_CACHE_EXPIRATION_MS) {
        return parsed.points;
      }
      return null;
    } catch {
      return null;
    }
  },

  setHistoricalRates(from: string, to: string, days: number, points: HistoricalRate[]): void {
    try {
      const key = `${HIST_CACHE_PREFIX}${from.toUpperCase()}_${to.toUpperCase()}_${days}`;
      const entry: CachedHistoricalEntry = { points, cachedAt: Date.now() };
      localStorage.setItem(key, JSON.stringify(entry));
    } catch (err) {
      console.warn('Failed to save historical rate cache:', err);
    }
  },

  getAnyCachedRates(): ExchangeRatesData | null {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(CACHE_PREFIX)) {
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed: ExchangeRatesData = JSON.parse(raw);
            return { ...parsed, source: 'cache' };
          }
        }
      }
    } catch {
      // ignore
    }
    return null;
  },

  clearCache() {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith(CACHE_PREFIX) || key.startsWith(HIST_CACHE_PREFIX))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch (err) {
      console.warn('Failed to clear cache:', err);
    }
  },
};
