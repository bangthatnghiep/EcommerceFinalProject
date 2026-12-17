# 06 — Interactive BI & Operational Security Dashboard Specification

This specification satisfies Syllabus Section I.5 and Topic F5 Dashboard requirements. **Owned by branch `analytics/data-dashboard`**, integrated directly at `/admin/analytics` using **Apache ECharts** + **local World GeoJSON** (`world-atlas` + `topojson-client`) backed by live MongoDB aggregation pipelines.

---

## 1. Global Interactivity Architecture

### Global Filter Bar (Sticky Top Strip)
- **Date Range**: `7D` | `30D` | `90D` | `6M (Full Dataset)` | Custom Start/End
- **Region**: `All` | `NORTH_AMERICA` | `EUROPE` | `APAC` | `MIDDLE_EAST`
- **Country**: Multi-select or clicked from World Map (displays active filter chip)
- **Currency**: `All` | `USD` | `EUR` | `GBP` | `JPY` | `AUD` | `SGD` | `VND`
- **UTM Source**: `All` | `organic_seo` | `pinterest_intl` | `google_ads` | `instagram_kol` | `email_tz` | `direct`
- **Category**: `All` | 6 HS Craft Categories

### Bidirectional Cross-Filtering & Drill-Down
1. **Cross-Filtering**:
   - Clicking a country on the **World Choropleth Map** (e.g., `Germany`) or a bubble in **Shipping vs Abandonment** sets `filters.countryCode = 'DE'`, renders a removable filter chip `Country: Germany ×`, and updates all 6 chart clusters simultaneously.
   - Clicking a currency legend or UTM bar filters the remaining charts to that currency or campaign source.
2. **Drill-Down Drawer**:
   - Clicking **"Inspect Country Orders"** or clicking any data row opens a slide-over drawer fetching `GET /api/v1/analytics/drilldown` showing actual MongoDB orders, signed customs documents, shipment milestone timestamps, and abandoned shipping estimates for that slice.

---

## 2. Six Required Visualization Clusters

### Cluster 1: World Revenue & Currency Choropleth Map *(Topic F5 Mandatory)*
- **Chart Type**: ECharts `geo` + `map` Choropleth (World) overlaid with optional `lines` arcs from Hanoi/HCMC (`[105.8, 21.0]`, `[106.7, 10.8]`) to destination hubs.
- **Metrics in Rich Tooltip**: Country Name, Total Revenue (`USD`), Order Count, Avg Order Value (`AOV`), Top Payment Currency, Customs Avg Hours.
- **Companion Widget**: Currency Revenue Share Donut/Bar (`USD`, `EUR`, `GBP`, `JPY`, `AUD`, `SGD`, `VND`).

### Cluster 2: Shipping Cost & Duty Impact on Cart Abandonment by Country *(Topic F5 Mandatory)*
- **Chart Type A (Scatter / Bubble)**:
  - **X-axis**: Avg `(Estimated Shipping + Estimated Duty) / Cart Value (%)`.
  - **Y-axis**: `Cart Abandonment Rate after Shipping Estimate (%)`.
  - **Bubble Size**: Checkout/Estimate Session Volume.
  - **Color**: World Region (`NA`, `EU`, `APAC`, `ME`).
  - *Visualizes the exact micro-export friction curve*: countries with high shipping/duty ratios (> 35%) cluster in the top-right high-abandonment quadrant, helping management decide where to introduce regional free-shipping vouchers or weight-optimized bundles.
- **Chart Type B (Export Conversion Funnel)**:
  - `Product View` → `Add to Cart` → `Shipping & Duty Estimate` → `Begin Checkout` → `Paid Order` with step-by-step drop-off percentages.

### Cluster 3: Customs Clearance & Delivery Lead-Time vs SLA *(Topic F5 Mandatory)*
- **Chart Type**: Stacked Horizontal Bar Chart by Country / Carrier (`DHL Express`, `FedEx Intl`, `VNPost EMS`, `ePacket`) + vertical SLA target dashed line.
- **5 Stacked Segments (Avg Hours)**:
  1. `Packing in Vietnam`
  2. `Export Customs Clearance (VN)`
  3. `International Air Transit`
  4. `Import Customs Clearance (Dest.)`
  5. `Last-Mile Delivery`
- Reveals import customs bottlenecks (e.g., `DAP` orders or certain EU destinations stalling at `IMPORT_CUSTOMS`).

### Cluster 4: 6-Month Revenue Time-Series & Multi-Currency Mix
- **Chart Type**: Dual-axis Area / Stacked Bar + Trend Line over 180 days (toggleable Daily / Weekly / Monthly granularity), highlighting seasonal campaign spikes and order volume growth.

### Cluster 5: International Marketing Attribution & Timezone Email Heatmap
- **Chart Type A**: Grouped Bar / Treemap comparing `Traffic Sessions`, `Paid Orders`, `Conversion Rate %`, and `Revenue (USD)` across `UTM Sources` & `Affiliate Partners`.
- **Chart Type B (Heatmap)**: **Local Recipient Hour (00:00–23:00) × Timezone Group** showing Email Open Rate `%`, proving empirically that timezone-aware scheduling (09:00 & 19:00 local) outperforms untargeted UTC+7 blasts.

### Cluster 6: Operational Security & Fraud Monitoring *(Syllabus Mandatory)*
Dedicated tab/section inside `/admin/analytics` reading `security_events` & `payments`:
- **KPI Strip**: Payment / HMAC Failure Rate `%`, Blocked Brute-Force Attempts, Flagged Affiliate Bot Clicks, Digital Customs Docs Verified (`VALID` vs `TAMPER_DETECTED`).
- **Trend Chart**: Daily Security Events stacked by severity/type (`INVALID_WEBHOOK_SIGNATURE`, `BRUTE_FORCE_LOCKOUT`, `AFFILIATE_CLICK_FRAUD`, `ABNORMAL_CANCELLATION`).
- **Live Audit & Security Log Table**: Real-time searchable table displaying timestamp, event type, severity badge, masked IP hash, endpoint, and verification status.
