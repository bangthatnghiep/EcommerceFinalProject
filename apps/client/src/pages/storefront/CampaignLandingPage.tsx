// Module: Frontend & Marketing — frontend/storefront-marketing
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router-dom';
import { useLocaleCurrency } from '../../context/LocaleCurrencyContext';
import { captureUtmFromSearch, trackEvent, type StoredUtmAttribution } from '../../sdk/tracker';

export const CampaignLandingPage: React.FC = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const { locale, currency } = useLocaleCurrency();
  const [attribution, setAttribution] = useState<StoredUtmAttribution>({});

  useEffect(() => {
    const captured = captureUtmFromSearch(location.search, location.pathname);
    setAttribution(captured);
    trackEvent({
      eventType: 'page_view',
      locale,
      currency,
      metadata: { campaignSlug: slug, ...captured },
    });
  }, [currency, locale, location.pathname, location.search, slug]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="border-b border-sand pb-6">
        <span className="font-mono text-xs text-terracotta uppercase tracking-wider">
          {t('pages.scaffoldBadge')} · frontend/storefront-marketing
        </span>
        <h1 className="text-3xl font-semibold text-ink mt-1">{t('pages.campaignTitle')}</h1>
        <p className="text-sm text-slate mt-2">{t('pages.campaignDesc')}</p>
      </div>

      <div className="rounded-xl border border-sand bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-ink">
          Captured UTM &amp; Affiliate Session Attribution ({slug ?? 'artisan-gifts'})
        </h2>
        <pre className="rounded-lg bg-cream border border-sand p-4 font-mono text-xs text-jade overflow-x-auto">
          {JSON.stringify(attribution, null, 2)}
        </pre>
      </div>
    </div>
  );
};
