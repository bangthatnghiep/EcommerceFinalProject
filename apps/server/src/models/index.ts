// Module: Backend & Security — backend/services-security
// Mongoose schemas & indexes for the collections specified in docs/02-DATABASE-SCHEMA.md
// will be defined inside this directory on branch `backend/services-security`.

export const MODEL_REGISTRY_INFO = {
  ownerBranch: 'backend/services-security',
  plannedCollections: [
    'users',
    'refresh_tokens',
    'audit_logs',
    'security_events',
    'categories',
    'products',
    'reviews',
    'exchange_rates',
    'countries',
    'hs_country_tariffs',
    'shipping_rate_cards',
    'carts',
    'orders',
    'payments',
    'customs_documents',
    'campaigns',
    'vouchers',
    'affiliates',
    'affiliate_clicks',
    'email_campaigns',
    'email_queue',
    'analytics_events',
  ],
} as const;
