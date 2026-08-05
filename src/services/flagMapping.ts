export interface CurrencyMeta {
  name: string;
  countryCode: string;
  symbol: string;
}

export const CURRENCY_META: Record<string, CurrencyMeta> = {
  USD: { name: 'United States Dollar', countryCode: 'us', symbol: '$' },
  EUR: { name: 'Euro', countryCode: 'eu', symbol: '€' },
  GBP: { name: 'British Pound Sterling', countryCode: 'gb', symbol: '£' },
  INR: { name: 'Indian Rupee', countryCode: 'in', symbol: '₹' },
  JPY: { name: 'Japanese Yen', countryCode: 'jp', symbol: '¥' },
  AED: { name: 'United Arab Emirates Dirham', countryCode: 'ae', symbol: 'د.إ' },
  AUD: { name: 'Australian Dollar', countryCode: 'au', symbol: 'A$' },
  CAD: { name: 'Canadian Dollar', countryCode: 'ca', symbol: 'C$' },
  CHF: { name: 'Swiss Franc', countryCode: 'ch', symbol: 'CHF' },
  CNY: { name: 'Chinese Yuan', countryCode: 'cn', symbol: '¥' },
  NZD: { name: 'New Zealand Dollar', countryCode: 'nz', symbol: 'NZ$' },
  BRL: { name: 'Brazilian Real', countryCode: 'br', symbol: 'R$' },
  SGD: { name: 'Singapore Dollar', countryCode: 'sg', symbol: 'S$' },
  HKD: { name: 'Hong Kong Dollar', countryCode: 'hk', symbol: 'HK$' },
  SEK: { name: 'Swedish Krona', countryCode: 'se', symbol: 'kr' },
  NOK: { name: 'Norwegian Krone', countryCode: 'no', symbol: 'kr' },
  KRW: { name: 'South Korean Won', countryCode: 'kr', symbol: '₩' },
  TRY: { name: 'Turkish Lira', countryCode: 'tr', symbol: '₺' },
  MXN: { name: 'Mexican Peso', countryCode: 'mx', symbol: 'Mex$' },
  ZAR: { name: 'South African Rand', countryCode: 'za', symbol: 'R' },
  PLN: { name: 'Polish Zloty', countryCode: 'pl', symbol: 'zł' },
  THB: { name: 'Thai Baht', countryCode: 'th', symbol: '฿' },
  IDR: { name: 'Indonesian Rupiah', countryCode: 'id', symbol: 'Rp' },
  HUF: { name: 'Hungarian Forint', countryCode: 'hu', symbol: 'Ft' },
  CZK: { name: 'Czech Koruna', countryCode: 'cz', symbol: 'Kč' },
  ILS: { name: 'Israeli New Shekel', countryCode: 'il', symbol: '₪' },
  CLP: { name: 'Chilean Peso', countryCode: 'cl', symbol: 'CLP$' },
  PHP: { name: 'Philippine Peso', countryCode: 'ph', symbol: '₱' },
  MYR: { name: 'Malaysian Ringgit', countryCode: 'my', symbol: 'RM' },
  RON: { name: 'Romanian Leu', countryCode: 'ro', symbol: 'lei' },
  DKK: { name: 'Danish Krone', countryCode: 'dk', symbol: 'kr.' },
  BGN: { name: 'Bulgarian Lev', countryCode: 'bg', symbol: 'лв' },
  ISK: { name: 'Icelandic Króna', countryCode: 'is', symbol: 'kr' },
  HRK: { name: 'Croatian Kuna', countryCode: 'hr', symbol: 'kn' },
  RUB: { name: 'Russian Ruble', countryCode: 'ru', symbol: '₽' },
};

export const getFlagUrl = (countryCode: string): string => {
  const code = countryCode ? countryCode.toLowerCase() : 'un';
  return `https://flagcdn.com/w40/${code}.png`;
};

export const getCurrencySymbol = (code: string): string => {
  return CURRENCY_META[code]?.symbol || code;
};

export const getCurrencyCountryCode = (code: string): string => {
  return CURRENCY_META[code]?.countryCode || code.slice(0, 2).toLowerCase();
};
