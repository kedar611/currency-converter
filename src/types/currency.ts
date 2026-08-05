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

export interface ExchangeRatesData {
  base: string;
  date: string;
  rates: Record<string, number>;
  cachedAt: number;
}

export interface HistoricalRate {
  date: string;
  rate: number;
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
  provider: 'manus' | 'guest';
}
