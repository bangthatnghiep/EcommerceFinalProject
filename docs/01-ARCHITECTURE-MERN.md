# 01 — MERN Stack System Architecture

## 1. High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["apps/client — React 19 + Vite + Tailwind v4 + ECharts"]
        SF["Storefront SPA (/:locale/...)<br/>i18next VI/EN · Multi-currency · JSON-LD"]
        SDK["First-Party Tracker SDK<br/>UTM Capture · Funnel Events"]
        BI["Admin & BI Portal (/admin/*)<br/>ECharts World Map · Cross-Filtering · Security Monitor"]
        VRF["Public Document Verifier (/verify/:code)<br/>RSA-2048 Signature Check"]
    end

    subgraph Server["apps/server — Node.js 22 + Express 4 + TypeScript (ESM)"]
        SEC["Security Layer<br/>Helmet · CORS · NoSQL Sanitizer · Rate Limit · JWT/RBAC"]
        API["REST API v1 (/api/v1/*)<br/>Auth · Catalog · Customs/FX · Orders · Marketing · Analytics"]
        SEO["Express SEO Layer<br/>/robots.txt · /sitemap.xml (xhtml:link)<br/>Dynamic Meta & hreflang Injection (Prod)"]
        SVC["Domain Services<br/>Shipping/DIM Engine · HS Tariff Calculator · FX Lock<br/>PDF + RSA-2048 Signer · Payment HMAC · Timezone Emailer"]
    end

    subgraph Shared["packages/shared (@vietcraft/shared)"]
        SH["TypeScript Types · Zod Schemas<br/>20 Countries · 7 Currencies · 6 HS Categories"]
    end

    subgraph Data["MongoDB 7 (Docker) & External Integrations"]
        MDB[("MongoDB 7 (vietcraft_global)<br/>19 Collections + Aggregation Pipelines")]
        FXAPI["Exchange Rate API<br/>(open.er-api.com + DB fallback)"]
        PAY["Payment Gateways<br/>Stripe / VNPay Sandbox / Local HMAC Simulator"]
        SMTP["SMTP / Resend / Mailtrap<br/>+ Admin Preview Inbox"]
    end

    Client <-->|"JSON / Cookies (HttpOnly)"| SEC
    SEC --> API
    Client -.->|"GET /robots.txt, /sitemap.xml"| SEO
    API --> SVC
    Shared -.->|"Compile-time & runtime contracts"| Client
    Shared -.->|"Compile-time & runtime contracts"| Server
    SVC <--> MDB
    SVC <-->|"Sync + Cache"| FXAPI
    SVC <-->|"Checkout & Signed Webhooks"| PAY
    SVC -->|"Local-time scheduled dispatch"| SMTP
```

---

## 2. Monorepo Workspace Layout

Using npm workspaces keeps shared types, Zod schemas, country tax matrices, and currency metadata synchronized across backend and frontend with zero code duplication:

```text
EcommerceFinalProject/
├── packages/
│   └── shared/                 # @vietcraft/shared
│       └── src/
│           ├── constants/      # currencies.ts, countries.ts, hsCodes.ts
│           ├── schemas/        # common.ts (Zod validation schemas)
│           ├── types/          # domain.ts (Shared DTOs & interfaces)
│           └── index.ts
├── apps/
│   ├── server/                 # @vietcraft/server (Express 4 + Mongoose 8)
│   │   └── src/
│   │       ├── config/         # env.ts, database.ts
│   │       ├── middleware/     # security.ts, errorHandler.ts, auth.ts (backend)
│   │       ├── models/         # Mongoose schemas & indexes (backend)
│   │       ├── services/       # Customs, FX, PDF/RSA, Payment, Email
│   │       ├── modules/        # auth, catalog, customs, orders (backend), marketing (frontend track), analytics
│   │       ├── seeds/          # 6-month deterministic dataset generator (analytics)
│   │       ├── app.ts          # Express app setup, /health, /meta/bootstrap, SEO routes
│   │       └── server.ts       # Boot & graceful DB connection
│   └── client/                 # @vietcraft/client (React 19 + Vite + Tailwind v4)
│       └── src/
│           ├── context/        # LocaleCurrencyContext.tsx (+ AuthContext later)
│           ├── i18n/           # i18next config + en.json / vi.json
│           ├── lib/            # api.ts HTTP client
│           ├── sdk/            # tracker.ts (first-party event & UTM SDK)
│           ├── styles/         # theme.css (Modern Heritage Export tokens)
│           ├── components/     # layout/, storefront/, analytics/
│           └── pages/          # storefront/*, admin/*
└── docs/                       # Complete project plans & architecture specs
```

---

## 3. How MERN Achieves Top Lighthouse SEO (95–100)

Because React + Vite renders on the client by default, international crawlers and social link previews (`og:title`, `hreflang`, `<title>`, JSON-LD) need clean server-delivered HTML metadata in production:

1. **Development (`vite dev`)**: Vite serves `apps/client/index.html` and proxies `/api/*`, `/robots.txt`, and `/sitemap.xml` directly to Express (`http://localhost:5000`). Client routes inject `<html lang>`, `<title>`, `<meta description>`, `<link rel="alternate" hreflang="...">`, and `<script type="application/ld+json">` dynamically.
2. **Production (`npm run build && npm start -w @vietcraft/server`)**: Express serves the compiled Vite static assets from `apps/client/dist`. For page requests (`GET /en`, `GET /vi`, `GET /:locale/products/:slug`, `GET /:locale/campaigns/:slug`), an Express SEO middleware reads `dist/index.html` and injects route-specific `<title>`, `<meta name="description">`, Open Graph tags, `hreflang` `<link>` tags, and `Product`/`BreadcrumbList` JSON-LD before streaming HTML to the client or search bot.
3. **Static & Caching Optimization**: Images use explicit `width`/`height`, lazy-loading below the fold, WebP assets, immutable cache headers on Vite hashed bundles, and compression (`compression` middleware in Phase 5).

---

## 4. Resilience & Offline Defense Strategy

During live thesis defense (`Bảo vệ đồ án`), external APIs or internet access can be flaky:
- **MongoDB**: Local Docker container `mongo:7` (`docker-compose.yml`). Furthermore, the Express app boots cleanly even before MongoDB starts, exposing DB connection state in `/api/v1/health`.
- **FX Exchange Rates**: Server fetches live rates from `FX_API_URL` (`open.er-api.com`), caches them in MongoDB (`exchange_rates`), and automatically falls back to cached/seed rates if offline.
- **Payment Sandbox**: Supports real **Stripe Sandbox** & **VNPay Sandbox** via `.env` keys AND defaults to `PAYMENT_MODE=sandbox_simulator` — a built-in local gateway UI + backend endpoint that signs callbacks with **real HMAC-SHA256** (`PAYMENT_WEBHOOK_SECRET`) so all security checks run genuinely offline.
- **World Map GeoJSON**: Bundled locally in `@vietcraft/client` (`world-atlas/countries-110m.json` + `topojson-client`) so ECharts World Map never breaks due to external CDN blocks.
