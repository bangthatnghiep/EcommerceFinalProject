import { z } from 'zod';

export const LocaleSchema = z.enum(['en', 'vi']);

export const CurrencySchema = z.enum(['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'SGD', 'VND']);

export const CountryCodeSchema = z.enum([
  'US',
  'DE',
  'FR',
  'GB',
  'JP',
  'AU',
  'CA',
  'SG',
  'KR',
  'NL',
  'IT',
  'ES',
  'SE',
  'CH',
  'AE',
  'NZ',
  'TH',
  'MY',
  'TW',
  'VN',
]);

export const IncotermSchema = z.enum(['DDP', 'DAP']);

export const CarrierCodeSchema = z.enum([
  'DHL_EXPRESS',
  'FEDEX_INTL',
  'VNPOST_EMS',
  'EPACKET',
]);

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const UtmParamsSchema = z.object({
  utmSource: z.string().trim().max(100).optional(),
  utmMedium: z.string().trim().max(100).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  affiliateCode: z.string().trim().max(64).optional(),
  landingPath: z.string().trim().max(255).optional(),
});

export const AnalyticsEventInputSchema = z.object({
  eventType: z.enum([
    'page_view',
    'product_view',
    'currency_switch',
    'shipping_estimate',
    'add_to_cart',
    'begin_checkout',
    'purchase',
    'cart_abandoned',
  ]),
  sessionId: z.string().trim().min(4).max(120),
  productId: z.string().trim().max(64).optional(),
  orderId: z.string().trim().max(64).optional(),
  locale: LocaleSchema.default('en'),
  currency: CurrencySchema.default('USD'),
  countryCode: CountryCodeSchema.default('US'),
  timezone: z.string().trim().max(80).default('UTC'),
  deviceType: z.enum(['desktop', 'mobile', 'tablet']).default('desktop'),
  utmSource: z.string().trim().max(100).optional(),
  utmMedium: z.string().trim().max(100).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  affiliateCode: z.string().trim().max(64).optional(),
  cartValueUsd: z.number().min(0).optional(),
  estimatedShippingUsd: z.number().min(0).optional(),
  estimatedDutyUsd: z.number().min(0).optional(),
  metadata: z.record(z.unknown()).optional(),
});
