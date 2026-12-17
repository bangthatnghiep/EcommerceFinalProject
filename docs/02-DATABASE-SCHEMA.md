# 02 — MongoDB Database Schema & 6-Month Seed Specification

All collections reside in MongoDB database `vietcraft_global`, managed via **Mongoose 8** in `apps/server/src/models/` (implemented on `backend/services-security` and seeded on `analytics/data-dashboard`).

---

## 1. Collection Catalog (19 Collections Across 6 Domains)

### Domain A — Identity, RBAC & Operational Security
1. **`users`**
   - `_id`, `email` (unique, lowercase), `passwordHash` (`bcryptjs`), `fullName`, `role` (`CUSTOMER | STAFF | ADMIN`), `preferredLocale` (`en | vi`), `preferredCurrency` (`USD | EUR | ...`), `countryCode` (ISO-2), `timezone` (IANA e.g. `America/New_York`), `failedLoginCount`, `lockedUntil`, `isActive`, `createdAt`, `updatedAt`.
   - Indexes: `{ email: 1 }` (unique), `{ role: 1 }`, `{ countryCode: 1 }`.
2. **`refresh_tokens`**
   - `_id`, `userId` (ref `users`), `tokenHash` (SHA-256 of opaque/JWT refresh token), `familyId`, `userAgent`, `ipHash`, `expiresAt` (TTL index), `revokedAt`, `createdAt`.
3. **`audit_logs`**
   - `_id`, `actorId` (ref `users` or `null`), `actorRole`, `action` (e.g., `ORDER_STATUS_UPDATED`, `CUSTOMS_DOC_SIGNED`, `HS_TARIFF_EDITED`, `EMAIL_DISPATCHED`), `resourceType`, `resourceId`, `before`, `after`, `ipHash`, `createdAt`.
   - Indexes: `{ createdAt: -1 }`, `{ action: 1, createdAt: -1 }`.
4. **`security_events`** *(Powers Operational Security Panel on BI Dashboard)*
   - `_id`, `eventType` (`FAILED_LOGIN | BRUTE_FORCE_LOCKOUT | INVALID_WEBHOOK_SIGNATURE | NOSQLI_BLOCKED | RATE_LIMIT_TRIGGERED | IDOR_ATTEMPT | AFFILIATE_CLICK_FRAUD | ABNORMAL_CANCELLATION | DOCUMENT_TAMPER_DETECTED`), `severity` (`LOW | MEDIUM | HIGH | CRITICAL`), `ipHash`, `userId`, `emailAttempted`, `endpoint`, `details` (Mixed), `resolved` (Boolean), `createdAt`.
   - Indexes: `{ createdAt: -1, severity: 1 }`, `{ eventType: 1, createdAt: -1 }`.

### Domain B — Bilingual Catalog & Export Specs
5. **`categories`**
   - `_id`, `slug`, `hsCodePrefix`, `name: { en, vi }`, `description: { en, vi }`, `baseDutyPct`, `imageUrl`, `displayOrder`.
6. **`products`**
   - `_id`, `sku` (unique), `categoryId` (ref `categories`), `hsCode` (e.g. `"6912.00"`), `originCountry` (`"VN"`),
   - `translations`: `{ en: { slug, name, shortDescription, description, seoTitle, seoDescription }, vi: { slug, name, shortDescription, description, seoTitle, seoDescription } }`,
   - `priceUsd` (Number), `compareAtPriceUsd`, `costUsd` (for gross margin analysis),
   - `dimensionsCm`: `{ length, width, height }`,
   - `netWeightGrams`, `grossWeightGrams` (used for Actual vs DIM Weight),
   - `stock`, `artisanVillage` (e.g. `"Bát Tràng, Hà Nội"`), `images` (`[{ url, altEn, altVi, isPrimary }]`), `ratingAvg`, `reviewCount`, `isFeatured`, `isActive`, `createdAt`, `updatedAt`.
   - Indexes: `{ sku: 1 }` (unique), `{ "translations.en.slug": 1 }` (unique), `{ "translations.vi.slug": 1 }` (unique), `{ categoryId: 1, isActive: 1 }`, `{ grossWeightGrams: 1 }` (speeds up Weight Bracket Optimizer).
7. **`reviews`**
   - `_id`, `productId`, `userId`, `authorName`, `countryCode`, `rating` (1–5), `title`, `comment`, `verifiedPurchase` (Boolean), `createdAt`.

### Domain C — Cross-Border FX, Tariffs & International Logistics
8. **`exchange_rates`**
   - `_id`, `baseCurrency` (`"USD"`), `rates`: `{ USD, EUR, GBP, JPY, AUD, SGD, VND }`, `source` (`"open.er-api.com" | "fallback"`), `fetchedAt`, `createdAt`.
   - Indexes: `{ fetchedAt: -1 }`.
9. **`countries`**
   - `_id`, `iso2` (unique), `iso3`, `name: { en, vi }`, `region` (`NORTH_AMERICA | EUROPE | APAC | MIDDLE_EAST`), `defaultCurrency`, `timezone`, `deMinimisUsd`, `vatRate`, `shippingZone` (`1..5`), `targetSlaDays`, `hubCoords`: `[lng, lat]`.
10. **`hs_country_tariffs`**
    - `_id`, `hsCode`, `countryIso2`, `dutyRatePct`, `notes`.
    - Indexes: `{ hsCode: 1, countryIso2: 1 }` (unique).
11. **`shipping_rate_cards`**
    - `_id`, `carrierCode` (`DHL_EXPRESS | FEDEX_INTL | VNPOST_EMS | EPACKET`), `carrierName`, `zone` (`1..5`), `baseRateUsd`, `perHalfKgUsd`, `fuelSurchargePct`, `estimatedMinDays`, `estimatedMaxDays`, `customsClearanceAvgHours`.

### Domain D — Carts, Orders, Payments & Signed Customs Documents
12. **`carts`**
    - `_id`, `sessionId`, `userId` (nullable), `destinationCountry`, `currency`, `incoterm` (`DDP | DAP`), `carrierCode`, `voucherCode`, `items`: `[{ productId, quantity }]`, `updatedAt`, `expiresAt`.
13. **`orders`**
    - `_id`, `orderNumber` (unique e.g. `VCG-202612-0042`), `userId` (nullable for guest/seeded buyers), `customerEmail`,
    - `shippingAddress`: `{ fullName, phone, street, city, state, postalCode, countryCode, timezone }`,
    - `locale`, `currency`, `lockedFxRate` (frozen at checkout), `incoterm` (`DDP | DAP`), `carrierCode`,
    - `items`: `[{ productId, sku, nameEn, nameVi, hsCode, quantity, unitPriceUsd, grossWeightGrams, dimensionsCm }]`,
    - `weightSummary`: `{ totalGrossKg, totalVolumetricKg, chargeableKg, billedBracketKg }`,
    - `pricingUsd`: `{ subtotalUsd, discountUsd, shippingUsd, dutyUsd, vatUsd, totalUsd }`,
    - `totalLocalAmount` (`totalUsd * lockedFxRate`),
    - `attribution`: `{ utmSource, utmMedium, utmCampaign, affiliateCode, landingPath }`,
    - `status` (`PENDING_PAYMENT | PAID | PACKING | EXPORT_CUSTOMS | IN_TRANSIT | IMPORT_CUSTOMS | OUT_FOR_DELIVERY | DELIVERED | CANCELLED | REFUNDED`),
    - `paymentStatus` (`PENDING | PAID | FAILED | REFUNDED`),
    - `shipmentMilestones`: `[{ code, labelEn, labelVi, location, timestamp, durationFromPrevHours }]`,
    - `customsLeadTimeHours`, `totalDeliveryHours`, `createdAt`, `updatedAt`.
    - Indexes: `{ orderNumber: 1 }` (unique), `{ createdAt: -1 }`, `{ "shippingAddress.countryCode": 1, createdAt: -1 }`, `{ currency: 1, createdAt: -1 }`, `{ status: 1 }`, `{ "attribution.utmSource": 1 }`.
14. **`payments`**
    - `_id`, `orderId` (ref `orders`), `provider` (`STRIPE | VNPAY | SANDBOX_SIMULATOR`), `txnRef` (unique), `idempotencyKey` (unique), `currency`, `amountLocal`, `amountUsd`, `signatureVerified` (Boolean), `status` (`INITIATED | SUCCEEDED | FAILED | TAMPER_REJECTED`), `failureReason`, `rawWebhookPayload`, `createdAt`.
15. **`customs_documents`**
    - `_id`, `orderId` (ref `orders`), `documentType` (`COMMERCIAL_INVOICE | PACKING_LIST`), `documentNumber` (unique e.g. `INV-2026-0042`), `verifyCode` (unique UUID/short token for QR),
    - `canonicalPayload`: Mixed (the exact JSON signed),
    - `sha256Hash` (hex), `rsaSignature` (base64 RSA-2048 signature), `publicKeyId`, `signedAt`, `verifiedCount`, `lastVerifiedAt`, `createdAt`.
    - Indexes: `{ verifyCode: 1 }` (unique), `{ orderId: 1, documentType: 1 }`.

### Domain E — Digital Marketing & Timezone-Aware Email
16. **`campaigns`**
    - `_id`, `slug` (unique), `title: { en, vi }`, `subtitle: { en, vi }`, `utmSource`, `utmMedium`, `utmCampaign`, `targetCountries` (`[String]`), `featuredProductIds`, `voucherCode`, `startsAt`, `endsAt`, `isActive`.
17. **`vouchers`**
    - `_id`, `code` (unique uppercase), `type` (`PERCENT | FIXED_USD | FREE_SHIPPING`), `value`, `minOrderUsd`, `eligibleCountries` (`[String]` or empty for all), `usageLimit`, `usedCount`, `expiresAt`, `isActive`.
18. **`affiliates`** & **`affiliate_clicks`**
    - `affiliates`: `_id`, `code` (unique), `partnerName`, `countryCode`, `commissionPct`, `totalClicks`, `suspiciousClicks`, `conversions`, `revenueUsd`, `isActive`.
    - `affiliate_clicks`: `_id`, `affiliateCode`, `ipHash`, `userAgentHash`, `sessionId`, `isSuspicious` (Boolean — flagged if >5 clicks from same IP hash within 10 mins), `convertedOrderId`, `createdAt`.
19. **`email_campaigns`** & **`email_queue`**
    - `email_campaigns`: `_id`, `name`, `triggerType` (`WELCOME | ABANDONED_CART | ORDER_CONFIRMATION | SEASONAL_PROMO`), `subjectTemplate: { en, vi }`, `preferredLocalHour` (default `9` or `19`), `isActive`.
    - `email_queue`: `_id`, `campaignId`, `recipientEmail`, `recipientLocale`, `recipientTimezone` (e.g. `Europe/Berlin`), `targetLocalHour`, `scheduledAtUtc`, `sentAt`, `openedAt`, `clickedAt`, `status` (`SCHEDULED | SENT | OPENED | CLICKED | FAILED`), `subject`, `htmlPreview`, `metadata`, `createdAt`.
    - Indexes: `{ status: 1, scheduledAtUtc: 1 }`, `{ recipientTimezone: 1, openedAt: 1 }`.

### Domain F — First-Party Behavioral & Traffic Event Logs
20. **`analytics_events`**
    - `_id`, `eventType` (`page_view | product_view | currency_switch | shipping_estimate | add_to_cart | begin_checkout | purchase | cart_abandoned`), `sessionId`, `userId` (nullable), `productId` (nullable), `orderId` (nullable),
    - `locale`, `currency`, `countryCode`, `timezone`, `deviceType` (`desktop | mobile | tablet`),
    - `utmSource`, `utmMedium`, `utmCampaign`, `affiliateCode`,
    - `cartValueUsd`, `estimatedShippingUsd`, `estimatedDutyUsd`, `shippingToCartRatio`,
    - `metadata`, `createdAt`.
    - Indexes: `{ createdAt: -1, eventType: 1 }`, `{ countryCode: 1, eventType: 1, createdAt: -1 }`, `{ utmSource: 1, eventType: 1 }`, `{ sessionId: 1, createdAt: 1 }`.

---

## 2. 6-Month Seed Dataset Statistical Blueprint (`analytics/data-dashboard`)

To satisfy `ĐỒ_ÁN_CUỐI_KỲ_môn_TMĐT.pdf` Section I.2 and guarantee meaningful BI insights on `/admin/analytics`, `apps/server/src/seeds/` must generate deterministic, time-series-coherent data spanning **6 complete months** ending on the current date:

| Dataset Entity | Minimum Required by Rubric | Target Seed Volume | Engineered Business Signals |
| :--- | :--- | :--- | :--- |
| **Products** | 50 – 100 | **72 products** (6 categories × 12 items) | Mix of heavy/compact (`Ceramics`, `Coffee`) and light/bulky (`Rattan & Bamboo` lamps triggering DIM weight) |
| **Countries** | Multi-country | **20 export countries** | Realistic `De Minimis` (US \$800 vs EU €150/VAT vs JP ¥10,000 vs AU AUD 1,000) and Zones 1–5 |
| **Orders** | 200 – 500 across 3–6 mos | **680+ orders** across **180 days** | Upward growth trend + seasonal spikes (Black Friday / Cyber Monday / Holiday gifting); 7 currencies |
| **Customs Docs** | Digital docs with QR | **1,200+ PDFs** (Invoice + Packing List per paid order) | Valid RSA-2048 signatures + verify counts |
| **Analytics Events** | Real-time + simulated logs | **12,500+ events** | **Key Insight**: Countries with high `(Shipping + Duty) / CartValue` (> 35%, e.g., BR/EU bulky rattan orders or DAP barriers) show **58–72% checkout abandonment** right after `shipping_estimate`, vs **22–28%** in SG/US low-ratio carts |
| **Milestones / SLA** | Lead-time tracking | **~4,500 milestone events** | `DHL_EXPRESS` averages ~4.1 days total vs `VNPOST_EMS` ~11.8 days; Germany/France import customs bottleneck visible in breakdown |
| **Email Queue** | Timezone marketing | **900+ queued/sent emails** | Peak open rates clearly clustered at **09:00 and 19:00 local recipient time** across `America/New_York`, `Europe/Berlin`, `Asia/Tokyo` |
| **Security Events** | Operational safety monitoring | **180+ events** | Clustered brute-force attempts, `INVALID_WEBHOOK_SIGNATURE` probes, affiliate click bursts, and suspicious cancellations |
