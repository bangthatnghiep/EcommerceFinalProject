# 08 — Implementation Roadmap (Phase 0 → Phase 6)

Track project execution across the three domain feature branches and final integration phases.

---

## Phase 0 — Monorepo Scaffold, AI Context Docs & Feature Branches (`main`)
- [x] Root npm workspace (`package.json`, `tsconfig.base.json`, `docker-compose.yml`, `.env.example`, `.gitignore`)
- [x] `AGENTS.md`, `README.md`, and complete `docs/00`–`docs/08` specifications
- [x] `@vietcraft/shared`: 20 export countries, 7 currencies, 6 HS craft categories, shared TS types & Zod schemas
- [x] `@vietcraft/server`: Express 4 + Mongoose 8 setup, security middleware (Helmet, CORS, NoSQLi sanitizer, Rate Limit), `/api/v1/health`, `/api/v1/meta/bootstrap`, `/robots.txt`, `/sitemap.xml`, module stubs
- [x] `@vietcraft/client`: React 19 + Vite + Tailwind v4 + `i18next` (`VI`/`EN`) + Currency switcher + Timezone badge + Storefront & BI shell pages
- [x] Local branches created from `main`: `backend/services-security`, `frontend/storefront-marketing`, `analytics/data-dashboard`

---

## Phase 1 — Backend Models, Core Export Services & Security (`backend/services-security`)
- [ ] Mongoose schemas & indexes for all 19+ collections (`apps/server/src/models/`)
- [ ] Auth & Security: `bcryptjs` hashing, JWT Access + HttpOnly Refresh Cookie rotation, RBAC (`CUSTOMER`/`STAFF`/`ADMIN`), anti-IDOR, account lockout + `security_events` logging, Audit logging
- [ ] Catalog & Reviews API with multi-criteria search, pagination, and XSS sanitization
- [ ] Dynamic FX Service (`open.er-api.com` + MongoDB cache + checkout FX rate lock)
- [ ] Customs & Shipping Estimator: `Actual vs DIM weight`, `0.5 kg` brackets, `HS Code × Country × De Minimis × VAT/GST` (`DDP`/`DAP`), and **Weight Bracket Optimizer**
- [ ] Payment Sandbox (`Stripe` / `VNPay` / `Local HMAC-SHA256 Simulator`) + server-side recompute + idempotent webhook handler
- [ ] `CustomsDocumentService`: PDF generation (`Commercial Invoice` + `Packing List`) + **RSA-2048/SHA-256** signing + QR code + public `/api/v1/customs/documents/verify/:code` & `VerifyDocumentPage.tsx` tamper demo

---

## Phase 2 — 6-Month Deterministic Seed & BI Aggregation APIs (`analytics/data-dashboard` — Part 1)
- [ ] Idempotent seed generator (`npm run seed`):
  - 72 bilingual products across 6 HS categories
  - 20 countries, tariffs, carrier rate cards, users, campaigns, vouchers, affiliates
  - 680+ realistic orders across 180 days (seasonal curve, 7 currencies, shipment milestones)
  - 12,500+ event logs with explicit shipping-cost-vs-abandonment correlation
  - 900+ timezone email queue logs & 180+ security events
- [ ] MongoDB aggregation endpoints under `/api/v1/analytics/*` supporting global filters & drill-down

---

## Phase 3 — Storefront UI/UX, International SEO & Digital Marketing (`frontend/storefront-marketing`)
- [ ] Full Catalog Page with multi-criteria filtering (`category`, price range, weight, search) & localized slugs
- [ ] Product Detail Page with HS Code badge, net/gross dimensions, quick country duty/ship estimator, JSON-LD `Product` + `AggregateRating`, reviews
- [ ] Interactive Cart & Checkout Page: destination selector, `DDP`/`DAP` toggle, carrier selector, **Weight Bracket Optimizer** upsell, Regional Voucher, Free-Shipping progress bar, Payment Sandbox flow, and instant PDF Invoice/Packing List download
- [ ] Order History & Shipment Milestone Tracker (`/en/orders/:orderNumber`)
- [ ] International SEO: Dynamic `sitemap.xml` from MongoDB products, `hreflang` alternates on all pages, Express SSR metadata injection for production builds
- [ ] Digital Marketing Backend & UI:
  - 3 UTM Campaign Landing Pages (`/en/campaigns/:slug`)
  - Timezone-Aware Email Marketing Queue & Admin Preview/Dispatch (`/admin/marketing/emails`)
  - Affiliate link generator + IP/UA click-fraud detection
  - First-party Event Tracking SDK capturing full buyer funnel live into MongoDB

---

## Phase 4 — Interactive Analytics & Security Dashboard (`analytics/data-dashboard` — Part 2)
- [ ] Install `echarts`, `world-atlas`, `topojson-client` in `apps/client`
- [ ] Build 6 ECharts clusters in `/admin/analytics`:
  1. World Revenue & Currency Choropleth Map + VN Export Route Lines
  2. Shipping+Duty Ratio vs Cart Abandonment Bubble Chart + Export Conversion Funnel
  3. Customs & Delivery Lead-Time Breakdown vs SLA Bar Chart
  4. 6-Month Revenue Time-Series & Currency Mix
  5. UTM Attribution Comparison & Timezone Email Open-Rate Heatmap
  6. Operational Security & Fraud Monitor (live alerts, HMAC/login error trends, audit logs)
- [ ] Global Filter Bar + Bidirectional Cross-filtering + Order/Session Drill-down Drawer

---

## Phase 5 — Integration, Automated Security/Functional Tests & Lighthouse
- [ ] Merge `backend/services-security`, `frontend/storefront-marketing`, and `analytics/data-dashboard` into `main` cleanly
- [ ] Execute & capture test logs for OWASP security matrix (NoSQLi, XSS, RBAC, IDOR, Brute-Force 429, Tampered Webhook 401, Tampered Customs PDF)
- [ ] Run Google Lighthouse audit (Target: SEO ≥ 95, Performance/Accessibility/Best Practices ≥ 90)
- [ ] Rehearse 7-step End-to-End Defense Demo & record HD backup demo video

---

## Phase 6 — Scientific Report Package (8 Chapters, ≥ 40 Pages, IEEE References)
- [ ] Export descriptive dataset statistics tables & charts from MongoDB
- [ ] Generate final architecture, ERD, sequence, and algorithm diagrams
- [ ] Compile experimental evaluation tables (Lighthouse scores, API latency, security test results, BI business insights) for the 8-chapter report under QĐ `1047/QĐ-ĐHCNKT`
