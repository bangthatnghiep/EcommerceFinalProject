# 07 — Feature Branch Workflow & Module Ownership Guide

## 1. Branch Topology (Local First)

All feature development happens across **3 dedicated domain branches** created from `main`, kept local until explicitly ready to push to GitHub.

```text
main (verified base scaffold + docs + integration merges)
 ├── backend/services-security        (Mongoose models, Auth/RBAC, Export Services, Payment, PDF/RSA)
 ├── frontend/storefront-marketing    (Storefront UI/UX, i18n, International SEO, Campaigns, TZ Email, SDK)
 └── analytics/data-dashboard         (6-Month Seed Generator, BI Aggregation API, ECharts Dashboard)
```

---

## 2. File Ownership & Conflict Prevention Matrix

To allow parallel development across tracks without merge conflicts:

| Directory / File | Primary Branch | Rule for Other Branches |
| :--- | :--- | :--- |
| `packages/shared/src/**` | `main` (shared) | Add constants/types cleanly; merge into `main` first if shared across tracks |
| `apps/server/src/models/**` | `backend/services-security` | Other tracks read models cleanly; coordinate index additions via `main` |
| `apps/server/src/middleware/**` | `backend/services-security` | Do not disable or bypass security middlewares |
| `apps/server/src/services/**` | `backend/services-security` | Email/marketing helpers live under `modules/marketing/` |
| `apps/server/src/modules/{auth,catalog,customs,orders}/**` | `backend/services-security` | Exclusive to Backend & Security |
| `apps/server/src/modules/marketing/**` | `frontend/storefront-marketing` | Exclusive to Frontend & Marketing |
| `apps/server/src/modules/analytics/**` | `analytics/data-dashboard` | Exclusive to Data & Analytics |
| `apps/server/src/seeds/**` | `analytics/data-dashboard` | Exclusive to Data & Analytics |
| `apps/client/src/pages/storefront/*` (except `VerifyDocumentPage`) | `frontend/storefront-marketing` | Exclusive to Frontend & Marketing |
| `apps/client/src/pages/storefront/VerifyDocumentPage.tsx` | `backend/services-security` | Backend wires RSA verify UX; keep theme tokens consistent |
| `apps/client/src/i18n/**`, `src/sdk/**`, `src/components/layout/**` | `frontend/storefront-marketing` | Exclusive to Frontend & Marketing |
| `apps/client/src/pages/admin/**`, `src/components/analytics/**` | `analytics/data-dashboard` | Exclusive to Data & Analytics |

---

## 3. Commit Conventions

Use scoped conventional commit prefixes aligned with each branch:
- `feat(backend): implement RSA-2048 customs PDF signing and verify endpoint`
- `feat(frontend): build bilingual catalog page with hreflang and JSON-LD schema`
- `feat(analytics): create 6-month deterministic seed generator with shipping abandonment correlation`

---

## 4. Integration Cadence (Merging into `main`)

Recommended order when integrating completed feature branches into `main`:
1. Merge `backend/services-security` → `main` first (establishes Mongoose models, auth, customs math, payment & verify APIs).
2. Rebase/merge `main` into `frontend/storefront-marketing` and `analytics/data-dashboard` so those branches build against real models and APIs.
3. Merge `frontend/storefront-marketing` → `main`.
4. Merge `analytics/data-dashboard` → `main`.
5. Run full `npm run typecheck && npm run build && npm run seed` on `main`.
