export type Locale = 'en' | 'vi';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'AUD' | 'SGD' | 'VND';

export type CountryCode =
  | 'US'
  | 'DE'
  | 'FR'
  | 'GB'
  | 'JP'
  | 'AU'
  | 'CA'
  | 'SG'
  | 'KR'
  | 'NL'
  | 'IT'
  | 'ES'
  | 'SE'
  | 'CH'
  | 'AE'
  | 'NZ'
  | 'TH'
  | 'MY'
  | 'TW'
  | 'VN';

export type WorldRegion = 'NORTH_AMERICA' | 'EUROPE' | 'APAC' | 'MIDDLE_EAST';

export type UserRole = 'CUSTOMER' | 'STAFF' | 'ADMIN';

export type Incoterm = 'DDP' | 'DAP';

export type CarrierCode = 'DHL_EXPRESS' | 'FEDEX_INTL' | 'VNPOST_EMS' | 'EPACKET';

export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'PACKING'
  | 'EXPORT_CUSTOMS'
  | 'IN_TRANSIT'
  | 'IMPORT_CUSTOMS'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export type ShipmentMilestoneCode =
  | 'PACKED'
  | 'EXPORT_CUSTOMS_IN'
  | 'EXPORT_CUSTOMS_CLEARED'
  | 'IN_TRANSIT'
  | 'IMPORT_CUSTOMS_IN'
  | 'IMPORT_CUSTOMS_CLEARED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export type AnalyticsEventType =
  | 'page_view'
  | 'product_view'
  | 'currency_switch'
  | 'shipping_estimate'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'purchase'
  | 'cart_abandoned';

export type SecurityEventSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type SecurityEventType =
  | 'FAILED_LOGIN'
  | 'BRUTE_FORCE_LOCKOUT'
  | 'INVALID_WEBHOOK_SIGNATURE'
  | 'NOSQLI_BLOCKED'
  | 'RATE_LIMIT_TRIGGERED'
  | 'IDOR_ATTEMPT'
  | 'AFFILIATE_CLICK_FRAUD'
  | 'ABNORMAL_CANCELLATION'
  | 'DOCUMENT_TAMPER_DETECTED';

export interface DashboardFilterState {
  startDate?: string;
  endDate?: string;
  region?: WorldRegion;
  countryCode?: CountryCode;
  currency?: CurrencyCode;
  utmSource?: string;
  category?: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  meta?: PaginationMeta;
  error?: ApiErrorPayload;
}

export interface ShippingDutyEstimate {
  countryCode: CountryCode;
  carrierCode: CarrierCode;
  incoterm: Incoterm;
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  billedBracketKg: number;
  spareGramsInBracket: number;
  subtotalUsd: number;
  shippingUsd: number;
  deMinimisUsd: number;
  deMinimisApplied: boolean;
  importDutyUsd: number;
  importVatUsd: number;
  dueAtCheckoutUsd: number;
  dueOnArrivalUsd: number;
}

export interface HealthStatusData {
  service: string;
  status: 'ok' | 'degraded';
  timestamp: string;
  database: 'connected' | 'disconnected';
  paymentMode: string;
  environment: string;
}
