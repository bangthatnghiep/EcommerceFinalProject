// Module: Frontend & Marketing — frontend/storefront-marketing
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

export const ProductDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="border-b border-sand pb-6">
        <span className="font-mono text-xs text-terracotta uppercase tracking-wider">
          {t('pages.scaffoldBadge')} · frontend/storefront-marketing
        </span>
        <h1 className="text-3xl font-semibold text-ink mt-1">{t('pages.productTitle')}</h1>
        <p className="text-sm text-slate mt-2">{t('pages.productDesc')}</p>
        <p className="font-mono text-xs text-jade mt-2">slug: {slug ?? 'sample-product'}</p>
      </div>
      <div className="rounded-xl border border-dashed border-sand bg-white p-10 text-center text-sm text-slate">
        Product gallery, HS Code tariff badge, L×W×H dimensions, quick destination estimator, and JSON-LD schema slot.
      </div>
    </div>
  );
};
