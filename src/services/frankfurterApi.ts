import type {
  Currency,
  ExchangeRatesData,
  HistoricalRate,
  HistoricalRatesResult,
} from '../types/currency';
import { CURRENCY_META, getCurrencyCountryCode } from './flagMapping';
import { cacheService } from './cacheService';

const BASE_URL = 'https://api.frankfurter.app';

// Fallback rates relative to USD when the API and cache are both unavailable
export const FALLBACK_RATES_USD: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.78,
  INR: 83.5,
  JPY: 154.2,
  AUD: 1.52,
  CAD: 1.37,
  CHF: 0.9,
  CNY: 7.25,
  NZD: 1.66,
  BRL: 5.45,
  SGD: 1.35,
  HKD: 7.81,
  SEK: 10.6,
  NOK: 10.8,
  KRW: 1380.0,
  TRY: 32.8,
  MXN: 18.2,
  ZAR: 18.4,
};

/** Strip invalid characters and prevent negative numbers in amount inputs. */
export function sanitizeAmountInput(raw: string): string {
  if (raw === '') return '';
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 2) return cleaned;
  return `${parts[0]}.${parts.slice(1).join('')}`;
}

/** Safely compute converted amount; returns null when rate is unavailable. */
export function computeConversion(amount: number, rate: number | undefined): number | null {
  if (rate === undefined || !Number.isFinite(rate) || rate <= 0) return null;
  if (!Number.isFinite(amount) || amount < 0) return 0;
  return amount * rate;
}

export const frankfurterApi = {
  async getCurrencies(signal?: AbortSignal): Promise<Currency[]> {
    try {
      const res = await fetch(`${BASE_URL}/currencies`, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: Record<string, string> = await res.json();

      return Object.entries(data)
        .map(([code, name]) => {
          const meta = CURRENCY_META[code];
          return {
            code,
            name: meta?.name || name,
            countryCode: getCurrencyCountryCode(code),
            symbol: meta?.symbol,
          };
        })
        .sort((a, b) => a.code.localeCompare(b.code));
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      console.warn('Using fallback currency list:', err);
      return Object.keys(FALLBACK_RATES_USD)
        .map((code) => {
          const meta = CURRENCY_META[code];
          return {
            code,
            name: meta?.name || code,
            countryCode: meta?.countryCode || getCurrencyCountryCode(code),
            symbol: meta?.symbol,
          };
        })
        .sort((a, b) => a.code.localeCompare(b.code));
    }
  },

  async getLatestRates(
    baseCurrency: string,
    forceRefresh = false,
    signal?: AbortSignal
  ): Promise<ExchangeRatesData> {
    const base = baseCurrency.toUpperCase();

    if (!forceRefresh) {
      const cached = cacheService.getRates(base);
      if (cached) {
        return cached;
      }
    }

    try {
      const res = await fetch(`${BASE_URL}/latest?from=${base}`, { signal });
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      return cacheService.setRates(base, data.rates, data.date);
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      console.warn(`Failed to fetch rates for ${base}, attempting cross-rate or fallback:`, err);

      const anyCache = cacheService.getAnyCachedRates();
      if (anyCache && anyCache.rates[base]) {
        const baseRateInCache = anyCache.rates[base];
        const convertedRates: Record<string, number> = {};

        Object.entries(anyCache.rates).forEach(([curr, rate]) => {
          convertedRates[curr] = rate / baseRateInCache;
        });

        return {
          base,
          date: anyCache.date,
          rates: convertedRates,
          cachedAt: anyCache.cachedAt,
          source: 'cache',
        };
      }

      const usdBaseRate = FALLBACK_RATES_USD[base] || 1.0;
      const calculatedRates: Record<string, number> = {};

      Object.entries(FALLBACK_RATES_USD).forEach(([curr, rate]) => {
        calculatedRates[curr] = rate / usdBaseRate;
      });

      return {
        base,
        date: new Date().toISOString().split('T')[0],
        rates: calculatedRates,
        cachedAt: Date.now(),
        source: 'fallback',
      };
    }
  },

  async getHistoricalRates(
    from: string,
    to: string,
    days: 7 | 30 | 90,
    signal?: AbortSignal
  ): Promise<HistoricalRatesResult> {
    const fromCode = from.toUpperCase();
    const toCode = to.toUpperCase();

    if (fromCode === toCode) {
      const points = Array.from({ length: days }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (days - 1 - i));
        return {
          date: d.toISOString().split('T')[0],
          rate: 1.0,
        };
      });
      return { points, isFallback: false };
    }

    const cached = cacheService.getHistoricalRates(fromCode, toCode, days);
    if (cached && cached.length > 0) {
      return { points: cached, isFallback: false };
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);

    const startStr = startDate.toISOString().split('T')[0];
    const endStr = endDate.toISOString().split('T')[0];

    try {
      const res = await fetch(`${BASE_URL}/${startStr}..${endStr}?from=${fromCode}&to=${toCode}`, {
        signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const ratesMap: Record<string, Record<string, number>> = data.rates || {};
      const points: HistoricalRate[] = Object.entries(ratesMap)
        .filter(([, ratesObj]) => typeof ratesObj[toCode] === 'number')
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([dateStr, ratesObj]) => ({
          date: dateStr,
          rate: ratesObj[toCode],
        }));

      if (points.length === 0) {
        return {
          points: [],
          isFallback: true,
          error: `No historical data available for ${fromCode}/${toCode}.`,
        };
      }

      cacheService.setHistoricalRates(fromCode, toCode, days, points);
      return { points, isFallback: false };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
      console.warn('Failed to fetch historical rates:', err);
      return {
        points: [],
        isFallback: true,
        error: 'Unable to load historical rates right now. Check your connection and retry.',
      };
    }
  },
};
