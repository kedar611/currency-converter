export interface Currency {
  code: string;
  name: string;
  countryCode: string;
  symbol?: string;
}

export interface ConversionRecord {
  id: string;
  fromCurrency: string;
  toCurrency: string;
  amount: number;
  result: number;
  rate: number;
  timestamp: number;
}

export type RateSource = 'live' | 'cache' | 'fallback';

export interface ExchangeRatesData {
  base: string;
  date: string;
  rates: Record<string, number>;
  cachedAt: number;
  source?: RateSource;
}

export interface HistoricalRate {
  date: string;
  rate: number;
}

export interface HistoricalRatesResult {
  points: HistoricalRate[];
  isFallback: boolean;
  error?: string;
}

export interface FavoriteCurrency {
  code: string;
  addedAt: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  provider: 'demo' | 'guest';
}
