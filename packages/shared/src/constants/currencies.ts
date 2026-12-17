import type { CurrencyCode } from '../types/domain.js';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  labelEn: string;
  labelVi: string;
  decimals: number;
  fallbackRatePerUsd: number;
}

export const SUPPORTED_CURRENCIES: readonly CurrencyConfig[] = [
  {
    code: 'USD',
    symbol: '$',
    labelEn: 'US Dollar',
    labelVi: 'Đô la Mỹ',
    decimals: 2,
    fallbackRatePerUsd: 1,
  },
  {
    code: 'EUR',
    symbol: '€',
    labelEn: 'Euro',
    labelVi: 'Euro',
    decimals: 2,
    fallbackRatePerUsd: 0.92,
  },
  {
    code: 'GBP',
    symbol: '£',
    labelEn: 'British Pound',
    labelVi: 'Bảng Anh',
    decimals: 2,
    fallbackRatePerUsd: 0.79,
  },
  {
    code: 'JPY',
    symbol: '¥',
    labelEn: 'Japanese Yen',
    labelVi: 'Yên Nhật',
    decimals: 0,
    fallbackRatePerUsd: 153.5,
  },
  {
    code: 'AUD',
    symbol: 'A$',
    labelEn: 'Australian Dollar',
    labelVi: 'Đô la Úc',
    decimals: 2,
    fallbackRatePerUsd: 1.54,
  },
  {
    code: 'SGD',
    symbol: 'S$',
    labelEn: 'Singapore Dollar',
    labelVi: 'Đô la Singapore',
    decimals: 2,
    fallbackRatePerUsd: 1.34,
  },
  {
    code: 'VND',
    symbol: '₫',
    labelEn: 'Vietnamese Dong',
    labelVi: 'Đồng Việt Nam',
    decimals: 0,
    fallbackRatePerUsd: 25400,
  },
] as const;

export const CURRENCY_MAP: Record<CurrencyCode, CurrencyConfig> = SUPPORTED_CURRENCIES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<CurrencyCode, CurrencyConfig>
);
