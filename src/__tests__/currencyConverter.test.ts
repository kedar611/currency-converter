import { describe, it, expect, beforeEach, vi } from 'vitest';
import { cacheService } from '../services/cacheService';
import { getFlagUrl, getCurrencySymbol, getCurrencyCountryCode } from '../services/flagMapping';
import {
  frankfurterApi,
  sanitizeAmountInput,
  computeConversion,
} from '../services/frankfurterApi';

const createMemoryStorage = (): Storage => {
  let store: Record<string, string> = {};
  return {
    get length() {
      return Object.keys(store).length;
    },
    clear() {
      store = {};
    },
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    removeItem(key: string) {
      delete store[key];
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
  };
};

describe('CurrencyFX Unit Tests', () => {
  beforeEach(() => {
    if (typeof localStorage === 'undefined') {
      vi.stubGlobal('localStorage', createMemoryStorage());
    }
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('Flag & Currency Mapping Service', () => {
    it('returns correct country code for standard currencies', () => {
      expect(getCurrencyCountryCode('USD')).toBe('us');
      expect(getCurrencyCountryCode('EUR')).toBe('eu');
      expect(getCurrencyCountryCode('GBP')).toBe('gb');
      expect(getCurrencyCountryCode('INR')).toBe('in');
      expect(getCurrencyCountryCode('JPY')).toBe('jp');
    });

    it('returns correct flag CDN URL', () => {
      expect(getFlagUrl('us')).toBe('https://flagcdn.com/w40/us.png');
      expect(getFlagUrl('eu')).toBe('https://flagcdn.com/w40/eu.png');
    });

    it('returns correct currency symbols', () => {
      expect(getCurrencySymbol('USD')).toBe('$');
      expect(getCurrencySymbol('EUR')).toBe('€');
      expect(getCurrencySymbol('GBP')).toBe('£');
      expect(getCurrencySymbol('INR')).toBe('₹');
    });
  });

  describe('Input Sanitization & Conversion Math', () => {
    it('strips negative signs and invalid characters from amount input', () => {
      expect(sanitizeAmountInput('-100')).toBe('100');
      expect(sanitizeAmountInput('12.34.56')).toBe('12.3456');
      expect(sanitizeAmountInput('abc250.5')).toBe('250.5');
      expect(sanitizeAmountInput('')).toBe('');
    });

    it('calculates converted amount accurately and returns null for missing rates', () => {
      expect(computeConversion(1000, 0.9215)).toBe(921.5);
      expect(computeConversion(0, 1.25)).toBe(0);
      expect(computeConversion(100, undefined)).toBeNull();
      expect(computeConversion(100, 0)).toBeNull();
    });
  });

  describe('Cache Service', () => {
    it('saves and retrieves exchange rates when cache is valid', () => {
      const mockRates = { EUR: 0.92, GBP: 0.78 };
      cacheService.setRates('USD', mockRates, '2026-08-05');

      const cached = cacheService.getRates('USD');
      expect(cached).not.toBeNull();
      expect(cached?.base).toBe('USD');
      expect(cached?.source).toBe('cache');
      expect(cached?.rates.EUR).toBe(0.92);
      expect(cached?.rates.USD).toBe(1.0);
    });

    it('expires cached rates after 24 hours', () => {
      const saved = cacheService.setRates('USD', { EUR: 0.92 }, '2026-08-04');
      saved.cachedAt = Date.now() - 25 * 60 * 60 * 1000;
      localStorage.setItem('fx_cache_USD', JSON.stringify(saved));

      expect(cacheService.getRates('USD')).toBeNull();
    });

    it('caches and retrieves historical rates', () => {
      const points = [
        { date: '2026-08-01', rate: 0.91 },
        { date: '2026-08-02', rate: 0.92 },
      ];
      cacheService.setHistoricalRates('USD', 'EUR', 7, points);

      expect(cacheService.getHistoricalRates('USD', 'EUR', 7)).toEqual(points);
    });
  });

  describe('Frankfurter API Service', () => {
    it('fetches live rates and caches them', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            base: 'USD',
            date: '2026-08-05',
            rates: { EUR: 0.91, INR: 83.4 },
          }),
          { status: 200 }
        )
      );

      const res = await frankfurterApi.getLatestRates('USD');
      expect(res.source).toBe('live');
      expect(res.rates.EUR).toBe(0.91);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      // Second call hits cache without calling fetch
      const cachedRes = await frankfurterApi.getLatestRates('USD');
      expect(cachedRes.source).toBe('cache');
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('returns fallback source when API and cache are unavailable', async () => {
      vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));

      const res = await frankfurterApi.getLatestRates('USD', true);
      expect(res.source).toBe('fallback');
      expect(res.rates.EUR).toBeDefined();
    });

    it('returns empty points with error instead of fake random data when historical fetch fails', async () => {
      vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));

      const res = await frankfurterApi.getHistoricalRates('USD', 'EUR', 30);
      expect(res.isFallback).toBe(true);
      expect(res.points).toEqual([]);
      expect(res.error).toBeTruthy();
    });
  });
});
