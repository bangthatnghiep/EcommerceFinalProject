import {
  CURRENCY_MAP,
  SUPPORTED_CURRENCIES,
  type CurrencyCode,
  type Locale,
} from '@vietcraft/shared';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

interface LocaleCurrencyContextValue {
  locale: Locale;
  currency: CurrencyCode;
  detectedTimezone: string;
  fxRates: Record<CurrencyCode, number>;
  setLocale: (next: Locale) => void;
  setCurrency: (next: CurrencyCode) => void;
  formatPrice: (amountUsd: number) => string;
}

const DEFAULT_FX_RATES: Record<CurrencyCode, number> = SUPPORTED_CURRENCIES.reduce(
  (acc, c) => {
    acc[c.code] = c.fallbackRatePerUsd;
    return acc;
  },
  {} as Record<CurrencyCode, number>
);

const LocaleCurrencyContext = createContext<LocaleCurrencyContextValue | undefined>(undefined);

function upsertAlternateLink(hreflang: string, href: string): void {
  const selector = `link[rel="alternate"][hreflang="${hreflang}"]`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.rel = 'alternate';
    el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

export const LocaleCurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const pathLocale: Locale = location.pathname.startsWith('/vi') ? 'vi' : 'en';
  const [currency, setCurrencyState] = useState<CurrencyCode>('USD');
  const [fxRates] = useState<Record<CurrencyCode, number>>(DEFAULT_FX_RATES);
  const detectedTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }, []);

  useEffect(() => {
    if (i18n.language !== pathLocale) {
      void i18n.changeLanguage(pathLocale);
    }
    document.documentElement.lang = pathLocale === 'vi' ? 'vi-VN' : 'en';

    const origin = window.location.origin;
    const strippedPath = location.pathname.replace(/^\/(en|vi)(?=\/|$)/, '');
    const enHref = `${origin}/en${strippedPath}`;
    const viHref = `${origin}/vi${strippedPath}`;

    upsertAlternateLink('en', enHref);
    upsertAlternateLink('vi-VN', viHref);
    upsertAlternateLink('x-default', enHref);
  }, [i18n, location.pathname, pathLocale]);

  const setLocale = (next: Locale) => {
    if (next === pathLocale) return;
    if (/^\/(en|vi)(?=\/|$)/.test(location.pathname)) {
      const nextPath = location.pathname.replace(/^\/(en|vi)/, `/${next}`);
      navigate(`${nextPath}${location.search}`);
    } else {
      navigate(`/${next}`);
    }
  };

  const setCurrency = (next: CurrencyCode) => {
    setCurrencyState(next);
  };

  const formatPrice = (amountUsd: number): string => {
    const cfg = CURRENCY_MAP[currency];
    const converted = amountUsd * (fxRates[currency] ?? 1);
    return new Intl.NumberFormat(pathLocale === 'vi' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency: cfg.code,
      minimumFractionDigits: cfg.decimals,
      maximumFractionDigits: cfg.decimals,
    }).format(converted);
  };

  return (
    <LocaleCurrencyContext.Provider
      value={{
        locale: pathLocale,
        currency,
        detectedTimezone,
        fxRates,
        setLocale,
        setCurrency,
        formatPrice,
      }}
    >
      {children}
    </LocaleCurrencyContext.Provider>
  );
};

export function useLocaleCurrency(): LocaleCurrencyContextValue {
  const ctx = useContext(LocaleCurrencyContext);
  if (!ctx) {
    throw new Error('useLocaleCurrency must be used within LocaleCurrencyProvider');
  }
  return ctx;
}
