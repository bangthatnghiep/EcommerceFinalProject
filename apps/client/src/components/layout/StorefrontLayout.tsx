import { SUPPORTED_CURRENCIES, type CurrencyCode, type HealthStatusData } from '@vietcraft/shared';
import { BarChart3, Clock, FileCheck2, Globe, ShoppingBag } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useLocaleCurrency } from '../../context/LocaleCurrencyContext';
import { apiGet } from '../../lib/api';
import { trackEvent } from '../../sdk/tracker';

export const StorefrontLayout: React.FC = () => {
  const { t } = useTranslation();
  const { locale, currency, detectedTimezone, setLocale, setCurrency } = useLocaleCurrency();
  const [health, setHealth] = useState<HealthStatusData | null>(null);

  useEffect(() => {
    let active = true;
    apiGet<HealthStatusData>('/health')
      .then((res) => {
        if (active && res.success && res.data) {
          setHealth(res.data);
        }
      })
      .catch(() => {
        // Keep header non-blocking if API is starting up
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    setCurrency(nextCurrency);
    trackEvent({
      eventType: 'currency_switch',
      locale,
      currency: nextCurrency,
      metadata: { previousCurrency: currency },
    });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? 'text-jade underline underline-offset-8 decoration-terracotta decoration-2' : 'text-slate hover:text-jade'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      {/* Top Export & System Status Ribbon */}
      <div className="bg-jade text-cream text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <p className="opacity-90">{t('ribbon.shipping')}</p>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 opacity-90">
              <Clock className="w-3.5 h-3.5" />
              {t('ribbon.timezone')}: {detectedTimezone}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-jade-dark border border-white/15">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  health ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              {t('ribbon.apiStatus')}: {health ? health.status.toUpperCase() : 'CONNECTING'} ·{' '}
              {health?.database === 'connected' ? t('ribbon.dbConnected') : t('ribbon.dbStandby')}
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header className="sticky top-0 z-30 bg-cream/95 backdrop-blur border-b border-sand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={`/${locale}`} className="flex items-baseline gap-2.5 shrink-0">
            <span className="font-display text-xl sm:text-2xl font-semibold text-jade tracking-tight">
              {t('brand.name')}
            </span>
            <span className="hidden lg:inline text-xs font-mono uppercase tracking-wider text-terracotta">
              VN → GLOBAL
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            <NavLink to={`/${locale}`} end className={navLinkClass}>
              {t('nav.home')}
            </NavLink>
            <NavLink to={`/${locale}/catalog`} className={navLinkClass}>
              {t('nav.catalog')}
            </NavLink>
            <NavLink
              to={`/${locale}/campaigns/artisan-gifts?utm_source=pinterest_intl&utm_medium=social&utm_campaign=holiday_us_eu&ref=KOL_US_01`}
              className={navLinkClass}
            >
              {t('nav.campaigns')}
            </NavLink>
            <NavLink to={`/${locale}/cart`} className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5" />
                {t('nav.cart')}
              </span>
            </NavLink>
            <NavLink to="/verify" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5" />
                {t('nav.verify')}
              </span>
            </NavLink>
          </nav>

          {/* Locale, Currency & BI Shortcut Controls */}
          <div className="flex items-center gap-2.5">
            <div
              className="inline-flex items-center rounded-md border border-sand bg-white p-0.5 text-xs font-medium"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  locale === 'en' ? 'bg-jade text-white' : 'text-slate hover:text-ink'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale('vi')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  locale === 'vi' ? 'bg-jade text-white' : 'text-slate hover:text-ink'
                }`}
              >
                VI
              </button>
            </div>

            <label className="inline-flex items-center gap-1.5 rounded-md border border-sand bg-white px-2.5 py-1 text-xs font-mono text-ink">
              <Globe className="w-3.5 h-3.5 text-jade" />
              <select
                aria-label="Currency selector"
                value={currency}
                onChange={(e) => handleCurrencyChange(e.target.value as CurrencyCode)}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </label>

            <Link
              to="/admin/analytics"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-jade px-3 py-1.5 text-xs font-semibold text-white hover:bg-jade-dark transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              {t('nav.adminBi')}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-sand bg-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate">
          <div>
            <p className="font-display text-sm font-semibold text-jade">{t('brand.name')}</p>
            <p className="mt-1">{t('footer.copyright')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <a href="/robots.txt" target="_blank" rel="noreferrer" className="hover:text-jade underline">
              /robots.txt
            </a>
            <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:text-jade underline">
              /sitemap.xml
            </a>
            <Link to="/verify" className="hover:text-jade underline">
              /verify
            </Link>
            <Link to="/admin/analytics" className="hover:text-jade underline">
              /admin/analytics
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
