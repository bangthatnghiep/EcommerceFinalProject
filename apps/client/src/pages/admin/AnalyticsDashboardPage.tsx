// Module: Data & Analytics — analytics/data-dashboard
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const PANEL_SPECS = [
  {
    id: 'world-map',
    title: '1. World Revenue & Multi-Currency Choropleth Map',
    endpoint: 'GET /api/v1/analytics/world-map',
    note: 'ECharts Geo Choropleth + VN export route arcs + 7-currency breakdown tooltip (Cross-filters all panels on country click).',
  },
  {
    id: 'cart-abandonment',
    title: '2. Shipping+Duty Cost Ratio vs. Cart Abandonment by Country',
    endpoint: 'GET /api/v1/analytics/cart-abandonment',
    note: 'Bubble/Scatter correlation chart + 5-step Export Conversion Funnel highlighting post-shipping-estimate drop-off.',
  },
  {
    id: 'customs-sla',
    title: '3. Customs Clearance & Delivery Lead-Time vs. SLA',
    endpoint: 'GET /api/v1/analytics/customs-sla',
    note: 'Stacked Horizontal Bar across 5 logistics stages (Packing → Export Customs → Transit → Import Customs → Delivery) vs target SLA.',
  },
  {
    id: 'time-series',
    title: '4. 6-Month Revenue Time-Series & Currency Mix',
    endpoint: 'GET /api/v1/analytics/time-series',
    note: '180-day multi-currency trend chart capturing seasonal holiday spikes and AOV trajectory.',
  },
  {
    id: 'marketing-attribution',
    title: '5. UTM Attribution & Timezone Email Open-Rate Heatmap',
    endpoint: 'GET /api/v1/analytics/marketing-attribution',
    note: 'Channel ROI comparison + Recipient Local Hour (00–23) × Timezone Heatmap proving 09:00/19:00 golden-hour performance.',
  },
  {
    id: 'security-monitor',
    title: '6. Operational Security, Payment Integrity & Fraud Monitor',
    endpoint: 'GET /api/v1/analytics/security',
    note: 'HMAC webhook failure rates, brute-force login alerts, affiliate click-fraud flags, abnormal cancellations, and RSA verify logs.',
  },
] as const;

export const AnalyticsDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const [dateRange, setDateRange] = useState<'7D' | '30D' | '90D' | '6M'>('6M');

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-sand pb-6">
        <div>
          <span className="font-mono text-xs text-jade uppercase tracking-wider">
            {t('pages.scaffoldBadge')} · analytics/data-dashboard
          </span>
          <h1 className="text-3xl font-semibold text-ink mt-1">{t('pages.adminTitle')}</h1>
          <p className="text-sm text-slate mt-1.5">{t('pages.adminSubtitle')}</p>
        </div>

        {/* Global Filter Bar Skeleton */}
        <div className="flex flex-wrap items-center gap-2">
          {(['7D', '30D', '90D', '6M'] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setDateRange(range)}
              className={`px-3 py-1.5 rounded-md text-xs font-mono border cursor-pointer transition-colors ${
                dateRange === range
                  ? 'bg-jade text-white border-jade'
                  : 'bg-white text-ink border-sand hover:border-jade'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* 6 ECharts Cluster Slots */}
      <div className="grid lg:grid-cols-2 gap-6">
        {PANEL_SPECS.map((panel) => (
          <section
            key={panel.id}
            className="rounded-xl border border-sand bg-white p-6 flex flex-col justify-between gap-4 min-h-60"
          >
            <div>
              <h2 className="text-lg font-semibold text-ink">{panel.title}</h2>
              <p className="font-mono text-xs text-terracotta mt-1">{panel.endpoint}</p>
            </div>
            <div className="flex-1 rounded-lg border border-dashed border-sand bg-cream/60 p-4 flex items-center text-xs text-slate leading-relaxed">
              {panel.note}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
