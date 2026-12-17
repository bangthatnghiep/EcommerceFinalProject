// Module: Frontend & Marketing — frontend/storefront-marketing
import { Search } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';

export const CatalogPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') ?? 'all';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="flex items-center justify-between gap-4 border-b border-sand pb-6">
        <div>
          <span className="font-mono text-xs text-terracotta uppercase tracking-wider">
            {t('pages.scaffoldBadge')} · frontend/storefront-marketing
          </span>
          <h1 className="text-3xl font-semibold text-ink mt-1">{t('pages.catalogTitle')}</h1>
          <p className="text-sm text-slate mt-2 max-w-2xl">{t('pages.catalogDesc')}</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-md border border-sand bg-white text-xs font-mono text-slate">
          <Search className="w-4 h-4 text-jade" />
          <span>category={activeCategory}</span>
        </div>
      </div>

      <div className="rounded-xl border border-dashed border-sand bg-white p-10 text-center text-sm text-slate">
        Catalog product grid, multi-criteria filters (HS Code, weight bracket, price range), and localized slugs will render here.
      </div>
    </div>
  );
};
