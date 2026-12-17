# VietCraft Global — Cross-Border Micro-Export E-Commerce Platform

> **Đồ án cuối kỳ môn Thương mại điện tử (`ECOM430984`)**  
> **Đề tài (Nhóm F — Số 5):** Nền tảng TMĐT Xuất khẩu vi mô xuyên biên giới (*Cross-border Micro-export*)  
> **Kiến trúc:** **MERN Stack** (`MongoDB 7` + `Express 4` + `React 19 / Vite` + `Node.js 22` + `TypeScript` Monorepo)

---

## Tổng quan dự án (Vietnamese)

**VietCraft Global** là nền tảng xuất khẩu vi mô (B2C & Micro-B2B) đưa các sản phẩm thủ công mỹ nghệ và đặc sản chuẩn xuất khẩu của Việt Nam (Gốm sứ, Sơn mài, Lụa tơ tằm, Mây tre đan, Cà phê đặc sản, Trà cổ thụ) trực tiếp tới khách hàng tại 20 quốc gia mục tiêu.

### Các trụ cột kỹ thuật đáp ứng yêu cầu môn học
1. **Dịch vụ TMĐT xuyên biên giới (`backend/services-security`)**:
   - Hỗ trợ đa ngôn ngữ (`VI`/`EN`) và đa tiền tệ (`USD`, `EUR`, `GBP`, `JPY`, `AUD`, `SGD`, `VND`) qua Exchange Rate API + khóa tỷ giá checkout.
   - Tự động ước tính **cước vận chuyển quốc tế** (so sánh `Actual Weight` vs `Dimensional Weight L×W×H/5000`, làm tròn nấc `0.5 kg`) & **thuế hải quan** theo `HS Code × Quốc gia × Ngưỡng De Minimis × VAT/GST` (hỗ trợ `DDP` & `DAP`) + gợi ý tối ưu cân nặng **Weight Bracket Optimizer**.
   - Tự động phát hành **Commercial Invoice** & **Packing List** PDF có **chữ ký số RSA-2048 + SHA-256** và **QR Code** xác thực công khai tại `/verify/:code`.
   - Thanh toán Sandbox (`Stripe` / `VNPay` / `Local HMAC Simulator`) kèm bảo mật toàn diện (JWT + HttpOnly Refresh Cookie, RBAC, NoSQLi sanitizer, XSS/CSRF/Rate Limit, Audit & Security Logs).
2. **Tiếp thị số & Phát triển Traffic quốc tế (`frontend/storefront-marketing`)**:
   - **International SEO**: URL đa ngôn ngữ `/en/...` & `/vi/...`, thẻ `hreflang`, `sitemap.xml` hỗ trợ `xhtml:link`, `robots.txt`, JSON-LD (`Product`, `Offer`, `AggregateRating`, `BreadcrumbList`).
   - **3+ cơ chế Marketing**: Landing page chiến dịch quốc tế gắn tham số `UTM`, **Email Marketing tự động theo múi giờ khách hàng mục tiêu** (gửi vào khung giờ vàng 09:00/19:00 địa phương + Admin Email Queue), Voucher/Freeship theo vùng & Affiliate tracking chống click ảo.
   - **First-party Event Tracking SDK**: Ghi nhận real-time `page_view`, `product_view`, `currency_switch`, `shipping_estimate`, `add_to_cart`, `begin_checkout`, `purchase`.
3. **Dữ liệu & Dashboard Phân tích Tương tác (`analytics/data-dashboard`)**:
   - Bộ dữ liệu chuẩn hóa **6 tháng**: 72 sản phẩm, 20 quốc gia, 680+ đơn hàng theo xu hướng mùa vụ, 12.500+ log hành vi và 180+ sự kiện bảo mật.
   - **Interactive BI Dashboard (Apache ECharts)**: Bản đồ thế giới doanh thu theo quốc gia & tiền tệ, phân tích **tác động phí ship/thuế đến tỷ lệ bỏ giỏ hàng (Cart Abandonment by Country)**, thời gian thông quan & giao hàng theo SLA, phân bổ UTM & Heatmap giờ mở email, và bảng **Giám sát an toàn vận hành**. Có đầy đủ Bộ lọc động, **Cross-filtering** và **Drill-down**.

---

## Quick Start (MERN Monorepo)

```bash
# 1. Copy environment template
cp .env.example .env

# 2. Start MongoDB 7 container
npm run db:up

# 3. Install dependencies across workspaces
npm install

# 4. Build shared constants, types, and schemas
npm run build:shared

# 5. Start Express API (http://localhost:5000) & React Vite UI (http://localhost:5173)
npm run dev
```

### Verification Commands
```bash
npm run typecheck   # Build shared + strict TypeScript check for server & client
npm run build       # Full production build for @vietcraft/shared, @vietcraft/server, @vietcraft/client
npm run seed        # Seed MongoDB with 6 months of structured dataset
```

---

## Project Structure & Feature Branches

```text
EcommerceFinalProject/
├── AGENTS.md                   # Master context & rules for AI assistants
├── README.md                   # Project overview & quickstart
├── docker-compose.yml          # MongoDB 7 + optional Mongo Express
├── package.json                # npm workspaces root
├── tsconfig.base.json          # Strict shared TS compiler base
├── docs/                       # Full architecture, schema, API, BI & branch plans
├── packages/
│   └── shared/                 # @vietcraft/shared — Types, Zod schemas, 20 countries, 7 currencies, HS codes
└── apps/
    ├── server/                 # @vietcraft/server — Express 4 + Mongoose 8 API & Services
    └── client/                 # @vietcraft/client — React 19 + Vite + Tailwind v4 + i18next + ECharts
```

### Git Branches (Local Modular Tracks)
- `main` — Base runnable scaffold & verified integration branch.
- `backend/services-security` — Mongoose schemas, Auth/RBAC, Shipping/HS Duty engine, FX API, Payment Sandbox, PDF + RSA-2048 Signature.
- `frontend/storefront-marketing` — Bilingual Storefront UI/UX, International SEO, UTM Campaigns, Timezone Email, Affiliate/Voucher, Tracking SDK.
- `analytics/data-dashboard` — 6-month Seed Pipeline, MongoDB BI Aggregations, Interactive ECharts Analytics & Security Monitor Dashboard.

Detailed branching & merge workflow instructions are in [docs/07-GIT-BRANCH-WORKFLOW.md](./docs/07-GIT-BRANCH-WORKFLOW.md).
