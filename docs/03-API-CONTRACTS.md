# 03 — REST API Contracts (`/api/v1/*`)

All JSON responses follow the shared envelope defined in `@vietcraft/shared`:

```json
// Success
{ "success": true, "data": { ... }, "meta": { "page": 1, "limit": 20, "total": 72 } }

// Error
{ "success": false, "error": { "code": "UNAUTHORIZED", "message": "...", "details": {} } }
```

---

## 1. System & SEO Endpoints (Scaffold Ready)
| Method | Path | Auth | Track | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Core | Returns API status, MongoDB state (`connected` \| `disconnected`), payment mode |
| `GET` | `/api/v1/meta/bootstrap` | Public | Core | Returns 20 countries, 7 currencies, 6 HS categories |
| `GET` | `/robots.txt` | Public | Frontend/SEO | SEO robots rules + Sitemap URL |
| `GET` | `/sitemap.xml` | Public | Frontend/SEO | Dynamic XML sitemap with `xhtml:link hreflang` for all localized routes & products |

---

## 2. Authentication & Security (`backend/services-security`) — `/api/v1/auth`
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public (Rate Limited) | Create `CUSTOMER` account, bcrypt hash, set HttpOnly refresh cookie |
| `POST` | `/api/v1/auth/login` | Public (Rate Limited) | Issue 15m Access JWT + 7d HttpOnly Refresh Cookie; locks after 5 failures & logs `BRUTE_FORCE_LOCKOUT` |
| `POST` | `/api/v1/auth/refresh` | Cookie | Rotate refresh token family; detect token reuse |
| `POST` | `/api/v1/auth/logout` | Cookie / Auth | Revoke refresh token & clear cookie |
| `GET` | `/api/v1/auth/me` | `CUSTOMER+` | Return user profile & locale/currency/timezone preferences |

---

## 3. Catalog & Reviews (`backend/services-security`) — `/api/v1/catalog`
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/catalog/categories` | Public | List 6 craft categories with HS prefixes & localized names |
| `GET` | `/api/v1/catalog/products` | Public | Multi-criteria search/filter (`q`, `category`, `minUsd`, `maxUsd`, `maxWeightGrams`, `locale`, `sort`, `page`, `limit`) |
| `GET` | `/api/v1/catalog/products/:slug` | Public | Fetch single product by `en` or `vi` slug + HS tariff hint + reviews |
| `POST` | `/api/v1/catalog/products/:id/reviews` | `CUSTOMER+` | Submit sanitized review (XSS-safe) |
| `POST` | `/api/v1/catalog/products` | `STAFF \| ADMIN` | Create product + Audit log |
| `PATCH` | `/api/v1/catalog/products/:id` | `STAFF \| ADMIN` | Update inventory/pricing/dimensions + Audit log |

---

## 4. FX, International Shipping, Customs Duty & Digital Signing (`backend/services-security`) — `/api/v1/customs`
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/customs/fx/rates` | Public | Get latest live or cached USD-base rates for 7 currencies |
| `POST` | `/api/v1/customs/shipping/estimate` | Public | Input: `{ countryCode, carrierCode, incoterm, items: [{ productId, quantity }] }`. Returns chargeable weight (`actual` vs `DIM`), shipping fee, HS import duty, De Minimis status, VAT/GST, total DDP/DAP, and **Weight Bracket Optimizer** recommendations! |
| `GET` | `/api/v1/customs/documents/verify/:verifyCode` | Public | Verifies `sha256Hash` + `rsaSignature` against `canonicalPayload` using RSA public key; increments `verifiedCount`; optional `?simulateTamper=true` query flag for defense demo |
| `GET` | `/api/v1/customs/documents/:id/pdf` | `OWNER \| STAFF \| ADMIN` | Streams signed Commercial Invoice or Packing List PDF with embedded QR code |

---

## 5. Cart, Checkout, Orders & Payments (`backend/services-security`) — `/api/v1/orders`
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/orders/cart` | Session / Auth | Retrieve active cart with live weight & pricing summary |
| `PUT` | `/api/v1/orders/cart/items` | Session / Auth | Add/update/remove cart items & recalculate |
| `POST` | `/api/v1/orders/checkout` | Session / Auth | Server-side recompute of FX lock, shipping, HS duty, voucher; creates `Order` (`PENDING_PAYMENT`) + `Payment` session |
| `POST` | `/api/v1/orders/payments/simulator/confirm` | Public (Signed Token) | Local Sandbox Simulator endpoint firing signed HMAC-SHA256 webhook to complete or fail payment |
| `POST` | `/api/v1/orders/payments/webhook` | HMAC / Stripe Signature | Verifies `x-vietcraft-signature` or `stripe-signature` + idempotency key; marks order `PAID`; auto-generates signed Invoice & Packing List PDFs + schedules timezone confirmation email; logs invalid signatures to `security_events` |
| `GET` | `/api/v1/orders/my` | `CUSTOMER+` | List current user's orders (anti-IDOR enforced) |
| `GET` | `/api/v1/orders/:orderNumber` | `OWNER \| STAFF \| ADMIN` | Order details, shipment milestones, and customs document links |
| `PATCH` | `/api/v1/orders/:orderNumber/milestones` | `STAFF \| ADMIN` | Advance customs/logistics milestone (`EXPORT_CUSTOMS`, `IN_TRANSIT`, `IMPORT_CUSTOMS`, `DELIVERED`) |

---

## 6. Digital Marketing, Timezone Emails & Event Tracking (`frontend/storefront-marketing`) — `/api/v1/marketing`
| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/marketing/campaigns/:slug` | Public | Fetch UTM campaign landing page data & featured export products |
| `POST` | `/api/v1/marketing/vouchers/validate` | Public | Validate regional voucher code against cart subtotal & destination country |
| `POST` | `/api/v1/marketing/affiliates/click` | Public | Record affiliate referral click; flags IP/UA spam into `security_events` |
| `GET` | `/api/v1/marketing/email/queue` | `STAFF \| ADMIN` | View timezone-scheduled emails (`recipientTimezone`, `targetLocalHour`, `scheduledAtUtc`, `status`) |
| `POST` | `/api/v1/marketing/email/queue/:id/dispatch` | `STAFF \| ADMIN` | Manually dispatch a scheduled email now (for live demo) + preview |
| `GET` | `/api/v1/marketing/email/track/open/:id` | Public | Updates `openedAt` & `status = OPENED` |
| `POST` | `/api/v1/marketing/events/track` | Public (Rate Limited) | Accepts single or batch behavioral events (`page_view`, `product_view`, `currency_switch`, `shipping_estimate`, `add_to_cart`, `begin_checkout`, `purchase`, `cart_abandoned`) |

---

## 7. BI Analytics & Operational Security (`analytics/data-dashboard`) — `/api/v1/analytics`
All `/api/v1/analytics/*` routes require `ADMIN` (or `STAFF` read-only) and accept unified filter query params:
`?startDate=...&endDate=...&region=...&countryCode=...&currency=...&utmSource=...&category=...`

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/analytics/overview` | Top KPI cards: Gross Revenue (USD), Orders, AOV, Checkout Abandonment Rate, Avg Customs Lead-time, Security Alert Count |
| `GET` | `/api/v1/analytics/world-map` | Country-level revenue, orders, AOV, currency breakdown, and VN hub coordinates for Geo Choropleth & Routes |
| `GET` | `/api/v1/analytics/cart-abandonment` | Country shipping+duty-to-cart ratio vs abandonment %, plus 5-step conversion funnel counts |
| `GET` | `/api/v1/analytics/customs-sla` | Stage-by-stage hours (`Packing → Export Customs → Transit → Import Customs → Delivery`) by Country & Carrier vs SLA target |
| `GET` | `/api/v1/analytics/time-series` | Daily/Weekly revenue & order count across 6 months stacked by currency (`USD`, `EUR`, `GBP`, `JPY`, `AUD`, `SGD`, `VND`) |
| `GET` | `/api/v1/analytics/marketing-attribution` | UTM source/campaign conversion & ROI + Affiliate fraud stats + **Timezone Email Open-Rate Heatmap (Hour × Region)** |
| `GET` | `/api/v1/analytics/security` | Payment/HMAC failure timeline, brute-force alerts, abnormal cancellations, live `security_events` & `audit_logs` feed |
| `GET` | `/api/v1/analytics/drilldown` | Paginated orders / abandoned checkout sessions / customs docs matching active cross-filters |
