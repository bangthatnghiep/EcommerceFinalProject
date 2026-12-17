# AGENTS.md — AI Coding Context & Engineering Standards

This file is the primary entry point for any AI coding assistant or developer working on **VietCraft Global** (`ECOM430984` Final Project — Topic F5: Cross-border Micro-export E-Commerce Platform).

## 1. Project Identity & Domain
- **Brand / Storefront**: **VietCraft Global** — Cross-border B2C & Micro-B2B D2C export platform for Vietnamese artisan goods & heritage specialties (`Ceramics`, `Lacquerware`, `Silk`, `Rattan & Bamboo`, `Specialty Coffee`, `Heritage Tea`).
- **Course Code**: `ECOM430984` — Thương mại điện tử (E-Commerce).
- **Topic**: Group F, Topic #5 — *Nền tảng TMĐT Xuất khẩu vi mô xuyên biên giới (Cross-border Micro-export)*.
- **Tech Stack (MERN + TypeScript Monorepo)**:
  - **MongoDB 7** (via Docker Compose) + **Mongoose 8**
  - **Express 4** (Node.js 22, TypeScript ESM with `NodeNext`)
  - **React 19** + **Vite** + **React Router 7** + **i18next** (`VI`/`EN`) + **Tailwind CSS v4** + **Apache ECharts** (BI Dashboard)
  - **Shared Contracts**: `@vietcraft/shared` (`packages/shared`) with TypeScript interfaces, Zod v3 validation schemas, HS code categories, 20 export countries, and 7 currencies.

## 2. Essential Commands
```bash
# 1. Start local MongoDB 7 via Docker
npm run db:up

# 2. Install all workspace dependencies
npm install

# 3. Build shared contract package (required before typecheck or server/client build)
npm run build:shared

# 4. Run full TypeScript check across workspaces
npm run typecheck

# 5. Run full production build (shared + server + client)
npm run build

# 6. Run both Express API (port 5000) and Vite React app (port 5173)
npm run dev

# 7. Seed 6 months of simulated + behavioral data (72 products, 20 countries, 650+ orders, 12,000+ events)
npm run seed
```

## 3. Git & Feature Branch Ownership Rules
> **NEVER run `git push` automatically.** Keep all branches and commits local unless explicitly instructed to push.

### Feature Branch Ownership Matrix
| Branch | Workstream | Primary File Ownership | Shared / Restricted Files |
| :--- | :--- | :--- | :--- |
| `backend/services-security` | **Backend, Export Services & Security** | `apps/server/src/models/*`, `apps/server/src/services/*`, `apps/server/src/middleware/auth.ts`, `apps/server/src/modules/auth/*`, `apps/server/src/modules/catalog/*`, `apps/server/src/modules/customs/*`, `apps/server/src/modules/orders/*`, `apps/client/src/pages/storefront/VerifyDocumentPage.tsx` | Coordinate edits to `packages/shared/` and `apps/server/src/app.ts` via merge to `main`. Do NOT overwrite marketing or analytics modules. |
| `frontend/storefront-marketing` | **Frontend UI/UX, International SEO & Digital Marketing** | `apps/client/src/pages/storefront/*` (except Verify core logic), `apps/client/src/components/*`, `apps/client/src/i18n/*`, `apps/client/src/sdk/*`, `apps/client/src/styles/*`, `apps/server/src/modules/marketing/*`, `apps/server/src/app.ts` SEO (`sitemap.xml`, `robots.txt`, SSR meta) | Coordinate `packages/shared/` edits via `main`. Do NOT modify backend security middleware or BI aggregations. |
| `analytics/data-dashboard` | **Data Engineering, 6-Month Seeder & Interactive BI Dashboard** | `apps/server/src/seeds/*`, `apps/server/src/modules/analytics/*`, `apps/client/src/pages/admin/*`, `apps/client/src/components/analytics/*` | Read Mongoose models to build seeders & aggregation pipelines. Coordinate model index additions cleanly via `main`. |

## 4. Coding & Architecture Standards
1. **ESM Relative Imports (`NodeNext`)**: In `packages/shared/src` and `apps/server/src`, ALL relative imports **must** end with `.js` (e.g., `import { env } from './config/env.js';`).
2. **Build Shared First**: Whenever `packages/shared/src` changes, run `npm run build:shared` before running `npm run typecheck` or `npm run build`.
3. **Security Non-Negotiables**:
   - Never commit `.env` or RSA `.pem` private keys.
   - Always validate request `body`, `query`, `params` with `zod`.
   - Keep `sanitizeNoSqlMiddleware` and `mongoose.set('sanitizeFilter', true)` active to block `$` / `.` MongoDB operator injection.
   - Always recompute prices, duties, FX locked rates, and shipping fees server-side from MongoDB before payment creation.
   - Verify HMAC/Stripe webhook signatures and log anomalies into `security_events` and `audit_logs`.
4. **UI/UX & Aesthetic Standard ("Modern Heritage Export")**:
   - Palette: Deep Jade `#0F3D3E` (primary), Warm Silk Cream `#FAF7F2` (canvas), Pure White `#FFFFFF` (cards), Lacquer Terracotta `#C86D3B` (accent/CTAs), Charcoal Ink `#1A2421`, Muted Slate `#5A6662`.
   - Fonts: `Fraunces` (headings), `Plus Jakarta Sans` (body/UI), `JetBrains Mono` (HS codes, money, SHA-256 hashes, timestamps).
   - Keep layout crisp, editorial, responsive, and high-contrast. Avoid cliché neon glows, purple-on-dark gradients, or cluttered icon bento grids.
5. **Bilingual & Multi-Currency**:
   - Every storefront route uses `/:locale/...` (`en` or `vi`) and renders `<link rel="alternate" hreflang="...">`.
   - All product prices derive from base `priceUsd` converted through active FX rates for `USD`, `EUR`, `GBP`, `JPY`, `AUD`, `SGD`, `VND`.

## 5. Deep Context Documentation Index (`docs/`)
Read the relevant doc before implementing any module:
- [docs/00-PROJECT-REQUIREMENTS.md](./docs/00-PROJECT-REQUIREMENTS.md) — Exact rubric & mandatory requirements from course specification.
- [docs/01-ARCHITECTURE-MERN.md](./docs/01-ARCHITECTURE-MERN.md) — MERN monorepo architecture, SEO strategy, deployment model.
- [docs/02-DATABASE-SCHEMA.md](./docs/02-DATABASE-SCHEMA.md) — MongoDB collections, indexes, and 6-month seed dataset statistical profile.
- [docs/03-API-CONTRACTS.md](./docs/03-API-CONTRACTS.md) — Full `/api/v1/*` REST endpoints, payloads, RBAC permissions.
- [docs/04-SERVICES-AND-SECURITY.md](./docs/04-SERVICES-AND-SECURITY.md) — Shipping/DIM/Tariff/De Minimis math, FX lock, RSA-2048 PDF signing, Payment HMAC, OWASP tests.
- [docs/05-DIGITAL-MARKETING-SEO.md](./docs/05-DIGITAL-MARKETING-SEO.md) — `hreflang`, JSON-LD, UTM landing pages, Timezone-aware email marketing, Affiliate anti-fraud, Event tracking SDK.
- [docs/06-BI-DASHBOARD-SPEC.md](./docs/06-BI-DASHBOARD-SPEC.md) — 6 ECharts visualization clusters, cross-filtering, drill-down, operational security monitoring.
- [docs/07-GIT-BRANCH-WORKFLOW.md](./docs/07-GIT-BRANCH-WORKFLOW.md) — Feature branching, module boundaries, and merge workflow.
- [docs/08-IMPLEMENTATION-ROADMAP.md](./docs/08-IMPLEMENTATION-ROADMAP.md) — Phase 0 → Phase 6 complete engineering checklist.
