import type { ExchangeRatesData } from '../types/currency';

const CACHE_PREFIX = 'fx_cache_';
const CACHE_EXPIRATION_MS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export const cacheService = {
  getRates(baseCurrency: string): ExchangeRatesData | null {
    try {
      const key = `${CACHE_PREFIX}${baseCurrency.toUpperCase()}`;
      const raw = localStorage.getItem(key);
      if (!raw) return null;

      const parsed: ExchangeRatesData = JSON.parse(raw);
      const age = Date.now() - parsed.cachedAt;

      // Check if cache is still valid (< 24h)
      if (age < CACHE_EXPIRATION_MS) {
        return parsed;
      }
      return null; // Expired
    } catch (err) {
      console.warn('Failed to read exchange rate cache:', err);
      return null;
    }
  },

  setRates(baseCurrency: string, rates: Record<string, number>, apiDate: string): ExchangeRatesData {
    const data: ExchangeRatesData = {
      base: baseCurrency.toUpperCase(),
      date: apiDate,
      rates: { ...rates, [baseCurrency.toUpperCase()]: 1.0 },
      cachedAt: Date.now(),
    };

    try {
      const key = `${CACHE_PREFIX}${baseCurrency.toUpperCase()}`;
      localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {
      console.warn('Failed to save exchange rate cache:', err);
    }

    return data;
  },

  getAnyCachedRates(): ExchangeRatesData | null {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(CACHE_PREFIX)) {
          const raw = localStorage.getItem(key);
          if (raw) return JSON.parse(raw);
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
        if (key && key.startsWith(CACHE_PREFIX)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch (err) {
      console.warn('Failed to clear cache:', err);
    }
  },
};
