import {
  EXPORT_COUNTRIES,
  HS_CODE_CATEGORIES,
  SUPPORTED_CURRENCIES,
  type CountryCode,
  type ExportCountryConfig,
  type HsCategoryConfig,
} from '@vietcraft/shared';
import { ArrowRight, BarChart3, Globe, MapPin, Package, ShieldCheck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useLocaleCurrency } from '../../context/LocaleCurrencyContext';
import { apiGet } from '../../lib/api';

interface BootstrapPayload {
  countries: ExportCountryConfig[];
  currencies: typeof SUPPORTED_CURRENCIES;
  categories: HsCategoryConfig[];
}

const SAMPLE_LOT_PRICES_USD: Record<string, number> = {
  ceramics: 88,
  lacquerware: 124,
  silk: 96,
  'rattan-bamboo': 74,
  'specialty-coffee': 52,
  'heritage-tea': 64,
};

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const { locale, formatPrice } = useLocaleCurrency();
  const [countries, setCountries] = useState<readonly ExportCountryConfig[]>(EXPORT_COUNTRIES);
  const [categories, setCategories] = useState<readonly HsCategoryConfig[]>(HS_CODE_CATEGORIES);
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>('DE');

  useEffect(() => {
    let active = true;
    apiGet<BootstrapPayload>('/meta/bootstrap')
      .then((res) => {
        if (active && res.success && res.data) {
          setCountries(res.data.countries);
          setCategories(res.data.categories);
        }
      })
      .catch(() => {
        // Fallback smoothly to @vietcraft/shared compile-time constants
      });
    return () => {
      active = false;
    };
  }, []);

  const activeCountry =
    countries.find((c) => c.iso2 === selectedCountry) ?? countries[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {/* Editorial Hero */}
      <section className="grid lg:grid-cols-12 gap-10 items-start border-b border-sand pb-12">
        <div className="lg:col-span-8 space-y-6">
          <p className="font-mono text-xs uppercase tracking-widest text-terracotta font-semibold">
            {t('hero.eyebrow')}
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.08] text-ink">
            {t('hero.title')}
          </h1>
          <p className="text-base sm:text-lg text-slate max-w-2xl leading-relaxed">
            {t('hero.subtitle')}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to={`/${locale}/catalog`}
              className="inline-flex items-center gap-2 rounded-md bg-jade px-5 py-3 text-sm font-semibold text-white hover:bg-jade-dark transition-colors"
            >
              {t('hero.ctaCatalog')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={`/${locale}/campaigns/artisan-gifts?utm_source=pinterest_intl&utm_medium=social&utm_campaign=holiday_us_eu&ref=KOL_US_01`}
              className="inline-flex items-center gap-2 rounded-md border border-jade px-5 py-3 text-sm font-semibold text-jade bg-white hover:bg-jade-soft transition-colors"
            >
              {t('hero.ctaCampaign')}
            </Link>
            <Link
              to="/admin/analytics"
              className="inline-flex items-center gap-2 rounded-md border border-sand px-5 py-3 text-sm font-medium text-ink bg-white hover:border-terracotta transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-terracotta" />
              {t('hero.ctaAdmin')}
            </Link>
          </div>
        </div>

        {/* Clean Key Platform Specs Panel */}
        <aside className="lg:col-span-4 rounded-xl border border-sand bg-white p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-cream border border-sand/60">
              <div className="text-2xl font-display font-semibold text-jade">{countries.length}</div>
              <div className="text-xs text-slate mt-0.5">{t('metrics.countries')}</div>
            </div>
            <div className="p-3 rounded-lg bg-cream border border-sand/60">
              <div className="text-2xl font-display font-semibold text-jade">
                {SUPPORTED_CURRENCIES.length}
              </div>
              <div className="text-xs text-slate mt-0.5">{t('metrics.currencies')}</div>
            </div>
            <div className="p-3 rounded-lg bg-cream border border-sand/60">
              <div className="text-2xl font-display font-semibold text-jade">
                {categories.length}
              </div>
              <div className="text-xs text-slate mt-0.5">{t('metrics.categories')}</div>
            </div>
            <div className="p-3 rounded-lg bg-cream border border-sand/60">
              <div className="text-lg font-mono font-semibold text-terracotta">RSA-2048</div>
              <div className="text-xs text-slate mt-0.5">{t('metrics.signature')}</div>
            </div>
          </div>

          <div className="pt-2 border-t border-sand text-xs text-slate space-y-2">
            <div className="flex items-center gap-2 text-ink font-medium">
              <ShieldCheck className="w-4 h-4 text-jade" />
              <span>Commercial Invoice &amp; Packing List PDF + QR</span>
            </div>
            <p className="leading-relaxed">
              DDP/DAP HS Tariff Engine · Actual vs DIM Weight Bracket Optimizer · Timezone-Aware Email Marketing
            </p>
          </div>
        </aside>
      </section>

      {/* 6 Export Categories & Live Currency Conversion */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-ink">
              {t('categories.sectionTitle')}
            </h2>
            <p className="text-sm text-slate mt-1.5 max-w-2xl">
              {t('categories.sectionSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const sampleUsd = SAMPLE_LOT_PRICES_USD[cat.slug] ?? 75;
            return (
              <article
                key={cat.slug}
                className="rounded-xl border border-sand bg-white p-6 flex flex-col justify-between gap-5 hover:border-jade/50 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs px-2.5 py-1 rounded bg-jade-soft text-jade font-medium">
                      {t('categories.hsCode')}: {cat.hsCode}
                    </span>
                    <span className="font-mono text-xs text-terracotta font-medium">
                      {t('categories.baseDuty')}: {cat.baseDutyPct}%
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-ink">
                    {locale === 'vi' ? cat.nameVi : cat.nameEn}
                  </h3>
                  <p className="text-sm text-slate leading-relaxed">
                    {locale === 'vi' ? cat.descriptionVi : cat.descriptionEn}
                  </p>
                </div>

                <div className="pt-4 border-t border-sand/80 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-terracotta" />
                      {locale === 'vi' ? cat.artisanHubVi : cat.artisanHubEn}
                    </span>
                    <span className="font-mono text-ink font-semibold">
                      {formatPrice(sampleUsd)}
                    </span>
                  </div>
                  <Link
                    to={`/${locale}/catalog?category=${cat.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-jade hover:text-terracotta transition-colors"
                  >
                    {t('categories.browseCategory')}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive Destination De Minimis & Tax Preview */}
      <section className="rounded-xl border border-sand bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-ink">{t('destinationPreview.title')}</h2>
            <p className="text-sm text-slate mt-1">{t('destinationPreview.subtitle')}</p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-md border border-sand bg-cream px-3 py-2 text-sm font-medium">
            <Globe className="w-4 h-4 text-jade" />
            <select
              aria-label="Destination country preview"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value as CountryCode)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              {countries.map((c) => (
                <option key={c.iso2} value={c.iso2}>
                  {c.iso2} — {locale === 'vi' ? c.nameVi : c.nameEn}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-lg bg-cream border border-sand/70">
            <div className="text-xs text-slate">{t('destinationPreview.deMinimis')}</div>
            <div className="mt-1 font-mono text-lg font-semibold text-jade">
              {formatPrice(activeCountry.deMinimisUsd)}
            </div>
            <div className="text-[11px] font-mono text-slate mt-0.5">
              (${activeCountry.deMinimisUsd} USD)
            </div>
          </div>

          <div className="p-4 rounded-lg bg-cream border border-sand/70">
            <div className="text-xs text-slate">{t('destinationPreview.vat')}</div>
            <div className="mt-1 font-mono text-lg font-semibold text-terracotta">
              {activeCountry.vatRate}%
            </div>
          </div>

          <div className="p-4 rounded-lg bg-cream border border-sand/70">
            <div className="text-xs text-slate">{t('destinationPreview.zone')}</div>
            <div className="mt-1 font-mono text-lg font-semibold text-ink">
              Zone {activeCountry.shippingZone}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-cream border border-sand/70">
            <div className="text-xs text-slate">{t('destinationPreview.sla')}</div>
            <div className="mt-1 font-mono text-lg font-semibold text-ink">
              {activeCountry.targetSlaDays} {t('destinationPreview.days')}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-cream border border-sand/70">
            <div className="text-xs text-slate">{t('destinationPreview.timezone')}</div>
            <div className="mt-1 font-mono text-sm font-semibold text-jade truncate">
              {activeCountry.timezone}
            </div>
          </div>
        </div>
      </section>

      {/* Modular Workstream Architecture Summary */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-ink">{t('architecture.title')}</h2>
          <p className="text-sm text-slate mt-1">{t('architecture.subtitle')}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-sand bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs text-jade font-semibold">
              <Package className="w-4 h-4" />
              <span>branch: backend/services-security</span>
            </div>
            <h3 className="text-lg font-semibold text-ink">{t('architecture.backendTitle')}</h3>
            <p className="text-sm text-slate leading-relaxed">{t('architecture.backendDesc')}</p>
          </div>

          <div className="rounded-xl border border-sand bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs text-terracotta font-semibold">
              <Globe className="w-4 h-4" />
              <span>branch: frontend/storefront-marketing</span>
            </div>
            <h3 className="text-lg font-semibold text-ink">{t('architecture.frontendTitle')}</h3>
            <p className="text-sm text-slate leading-relaxed">{t('architecture.frontendDesc')}</p>
          </div>

          <div className="rounded-xl border border-sand bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs text-jade font-semibold">
              <BarChart3 className="w-4 h-4" />
              <span>branch: analytics/data-dashboard</span>
            </div>
            <h3 className="text-lg font-semibold text-ink">{t('architecture.analyticsTitle')}</h3>
            <p className="text-sm text-slate leading-relaxed">{t('architecture.analyticsDesc')}</p>
          </div>
        </div>
      </section>
    </div>
  );
};
