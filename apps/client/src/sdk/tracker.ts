// Module: Frontend & Marketing — frontend/storefront-marketing
import type { AnalyticsEventType, CountryCode, CurrencyCode, Locale } from '@vietcraft/shared';

export interface StoredUtmAttribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  affiliateCode?: string;
  landingPath?: string;
}

const UTM_STORAGE_KEY = 'vcg_utm_attribution';
const SESSION_STORAGE_KEY = 'vcg_session_id';

export function getOrCreateSessionId(): string {
  let id = sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (!id) {
    id = `sess_${Math.random().toString(36).slice(2, 12)}_${Date.now()}`;
    sessionStorage.setItem(SESSION_STORAGE_KEY, id);
  }
  return id;
}

export function captureUtmFromSearch(search: string, pathname: string): StoredUtmAttribution {
  const params = new URLSearchParams(search);
  const utmSource = params.get('utm_source') ?? undefined;
  const utmMedium = params.get('utm_medium') ?? undefined;
  const utmCampaign = params.get('utm_campaign') ?? undefined;
  const affiliateCode = params.get('ref') ?? params.get('affiliate') ?? undefined;

  if (utmSource || utmMedium || utmCampaign || affiliateCode) {
    const captured: StoredUtmAttribution = {
      utmSource,
      utmMedium,
      utmCampaign,
      affiliateCode,
      landingPath: pathname,
    };
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(captured));
    return captured;
  }

  return getStoredAttribution();
}

export function getStoredAttribution(): StoredUtmAttribution {
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredUtmAttribution) : {};
  } catch {
    return {};
  }
}

export interface TrackEventPayload {
  eventType: AnalyticsEventType;
  locale: Locale;
  currency: CurrencyCode;
  countryCode?: CountryCode;
  productId?: string;
  orderId?: string;
  cartValueUsd?: number;
  estimatedShippingUsd?: number;
  estimatedDutyUsd?: number;
  metadata?: Record<string, unknown>;
}

/**
 * First-party tracking scaffold.
 * Live POST /api/v1/marketing/events/track dispatch will be wired on branch frontend/storefront-marketing.
 */
export function trackEvent(payload: TrackEventPayload): void {
  const attribution = getStoredAttribution();
  const fullEvent = {
    ...payload,
    sessionId: getOrCreateSessionId(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    ...attribution,
    timestamp: new Date().toISOString(),
  };

  if (import.meta.env.DEV) {
    console.debug('[VietCraft Tracker]', fullEvent);
  }
}
