# 05 — Digital Marketing, International SEO & Tracking Plan

This specification satisfies Syllabus Section I.4 and Topic F5 Digital Marketing requirements. **Owned by branch `frontend/storefront-marketing`**.

---

## 1. Technical & International SEO (`hreflang`, Schema, Lighthouse)

1. **Localized URL Routing**:
   - English Storefront: `/en`, `/en/catalog`, `/en/products/:enSlug`, `/en/campaigns/:slug`
   - Vietnamese Storefront: `/vi`, `/vi/catalog`, `/vi/products/:viSlug`, `/vi/campaigns/:slug`
2. **`hreflang` Alternate Links** (injected on every page and in Express SSR production middleware):
   ```html
   <link rel="alternate" hreflang="en" href="https://vietcraftglobal.com/en/products/bat-trang-celadon-tea-set" />
   <link rel="alternate" hreflang="vi-VN" href="https://vietcraftglobal.com/vi/products/bo-am-tra-gom-men-ngoc-bat-trang" />
   <link rel="alternate" hreflang="x-default" href="https://vietcraftglobal.com/en/products/bat-trang-celadon-tea-set" />
   ```
3. **Dynamic `/robots.txt` & `/sitemap.xml`**:
   - Served by Express (`apps/server/src/app.ts`) so search crawlers receive real XML with `xmlns:xhtml="http://www.w3.org/1999/xhtml"` linking every localized product and campaign page.
4. **Structured Data (JSON-LD)**:
   - `Organization` on HomePage.
   - `Product` + `Offer` (dynamic currency `priceCurrency`, `availability`, `shippingDetails` indicating origin `VN`) + `AggregateRating` on `ProductDetailPage`.
   - `BreadcrumbList` on Catalog and Product pages.
5. **Lighthouse Target**: **SEO ≥ 95**, **Accessibility ≥ 95**, **Best Practices ≥ 95**, **Performance ≥ 90**. Capture screenshots for Report Chapter 7.

---

## 2. Three Digital Marketing Mechanisms (Exceeds Minimum of 2)

### Mechanism 1: International UTM Campaign Landing Pages (`/en/campaigns/:slug`)
Pre-configured international landing pages:
- `artisan-gifts` (*Vietnamese Artisan Gift Guide for US & EU*)
- `specialty-coffee-export` (*Direct-from-Highland Specialty Coffee Micro-Lots*)
- `eco-rattan-home` (*Handwoven Bamboo & Rattan for Sustainable Interiors*)

When a visitor opens a link such as:
`/en/campaigns/artisan-gifts?utm_source=pinterest_intl&utm_medium=paid_social&utm_campaign=holiday_us_eu&ref=KOL_US_01`
- The client SDK (`apps/client/src/sdk/tracker.ts`) automatically persists `utm_source`, `utm_medium`, `utm_campaign`, `ref`, and `landingPath` into `sessionStorage` and attaches them to every subsequent `product_view`, `shipping_estimate`, `add_to_cart`, `begin_checkout`, and `purchase` event.

### Mechanism 2: Timezone-Aware Email Marketing Engine (Topic F5 Signature Feature)
Unlike domestic stores that send promos at `09:00 UTC+7` (which arrives at `02:00 AM` in London or `09:00 PM` previous day in New York), VietCraft Global computes **local golden-hour dispatch**:
- Supported Triggers:
  1. `ABANDONED_CART` (scheduled for recipient's next `19:00` local evening — includes direct cart resume link + Weight Bracket tip)
  2. `ORDER_CONFIRMATION` (immediate dispatch with attached Commercial Invoice QR verify link)
  3. `SEASONAL_PROMO` / `WELCOME` (scheduled for `09:00` next morning in recipient's `IANA timezone`, e.g., `America/New_York`, `Europe/Berlin`, `Asia/Tokyo`, `Australia/Sydney`)
- **Schedule Formula**:
  Convert `targetDate` + `preferredLocalHour` in `recipientTimezone` → `scheduledAtUtc`.
- **Admin Timezone Email Queue (`/admin/marketing/emails`)**: Displays queued & sent emails with both **Customer Local Time** and **UTC/VN Time**, full HTML preview modal, and a **"Dispatch Now"** button for live demo plus open/click pixel tracking.

### Mechanism 3: Regional Vouchers, Free-Shipping Progress Bar & International Affiliate Links
- **Cart Free-Shipping Progress Bar**: Dynamic progress toward regional threshold (e.g., `$150 USD` for APAC, `$220 USD` for US/EU), paired with the backend Weight Bracket Optimizer.
- **Regional Vouchers**: Codes scoped by country/region (e.g., `USWELCOME10`, `EUSHIPFREE`, `JPTEA15`).
- **Affiliate / KOL Referral Links (`?ref=KOL_US_01`)**: Tracks clicks & conversions, and runs an anti-click-fraud rule (>5 clicks from same `ipHash` in 10 minutes marks click `isSuspicious = true` and emits `AFFILIATE_CLICK_FRAUD` to `security_events`).

---

## 3. First-Party Event Tracking SDK (`apps/client/src/sdk/tracker.ts`)

Every key micro-export action fires `POST /api/v1/marketing/events/track` (using `navigator.sendBeacon` on unload or `fetch` keepalive):
- `page_view`
- `product_view`
- `currency_switch` *(tracks how international shoppers compare currencies)*
- `shipping_estimate` *(captures `countryCode`, `cartValueUsd`, `estimatedShippingUsd`, `estimatedDutyUsd`, `shippingToCartRatio` — crucial for BI Cart Abandonment correlation)*
- `add_to_cart`
- `begin_checkout`
- `purchase`
- `cart_abandoned` *(triggered on checkout abandonment or background job)*
