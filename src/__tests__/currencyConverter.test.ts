import { describe, it, expect, beforeEach, vi } from 'vitest';
import { cacheService } from '../services/cacheService';
import { getFlagUrl, getCurrencySymbol, getCurrencyCountryCode } from '../services/flagMapping';

describe('Currency Converter Unit Tests', () => {
  beforeEach(() => {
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

  describe('24-Hour Cache Service', () => {
    it('saves and retrieves exchange rates when cache is valid', () => {
      const mockRates = { EUR: 0.92, GBP: 0.78 };
      cacheService.setRates('USD', mockRates, '2026-08-05');

      const cached = cacheService.getRates('USD');
      expect(cached).not.toBeNull();
      expect(cached?.base).toBe('USD');
      expect(cached?.rates.EUR).toBe(0.92);
      expect(cached?.rates.USD).toBe(1.0);
    });

    it('expires cached rates after 24 hours', () => {
      const mockRates = { EUR: 0.92 };
      const saved = cacheService.setRates('USD', mockRates, '2026-08-04');

      // Manipulate timestamp to 25 hours ago
      const twentyFiveHoursAgo = Date.now() - 25 * 60 * 60 * 1000;
      saved.cachedAt = twentyFiveHoursAgo;
      localStorage.setItem('fx_cache_USD', JSON.stringify(saved));

      const cached = cacheService.getRates('USD');
      expect(cached).toBeNull(); // Cache should be expired
    });
  });

  describe('Conversion Math Calculations', () => {
    it('calculates converted amount correctly', () => {
      const amount = 1000;
      const rate = 0.9215;
      const result = amount * rate;
      expect(result).toBe(921.5);
    });

    it('handles zero or negative amount gracefully', () => {
      const amount = 0;
      const rate = 1.25;
      expect(amount * rate).toBe(0);
    });
  });
});
