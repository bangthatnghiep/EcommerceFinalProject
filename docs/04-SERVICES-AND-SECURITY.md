# 04 — Cross-Border Export Services, Algorithms & Security Matrix

This document defines the exact business algorithms (for Report Chapter 4) and security controls (for Report Chapters 4 & 7). **Owned by branch `backend/services-security`**.

---

## 1. International Shipping & Dimensional Weight Algorithm

International air express carriers (DHL, FedEx, EMS) bill by **Chargeable Weight**, whichever is greater between actual gross weight and volumetric (DIM) weight:

```text
For each cart item i with quantity q_i:
  actualWeightKg += (item.grossWeightGrams * q_i) / 1000
  volumetricWeightKg += ((item.lengthCm * item.widthCm * item.heightCm) / 5000) * q_i

chargeableKg = max(actualWeightKg, volumetricWeightKg)
billedBracketKg = ceil(chargeableKg * 2) / 2   // Rounded up to nearest 0.5 kg bracket (minimum 0.5 kg)

Lookup ShippingRateCard(carrierCode, country.shippingZone):
  extraBrackets = max(0, (billedBracketKg - 0.5) / 0.5)
  baseShipping = rateCard.baseRateUsd + extraBrackets * rateCard.perHalfKgUsd
  shippingUsd = round(baseShipping * (1 + rateCard.fuelSurchargePct / 100), 2)
```

### Weight Bracket Optimizer (Signature Feature)
Because carriers bill in discrete `0.5 kg` brackets:
```text
spareGrams = round((billedBracketKg - chargeableKg) * 1000)
if spareGrams >= 120:
  Query active lightweight products where:
    product.grossWeightGrams <= spareGrams
    AND (L * W * H / 5000) * 1000 <= spareGrams
  Return top 3 recommendations labeled: "Add up to {spareGrams}g with $0 extra shipping!"
```

---

## 2. Customs Duty, De Minimis & Import VAT/GST Algorithm

```text
cifValueUsd = subtotalAfterDiscountUsd + shippingUsd
country = Countries[destinationCountryCode]

1. Check De Minimis Duty-Free Threshold:
   - If cifValueUsd <= country.deMinimisUsd:
       importDutyUsd = 0
       deMinimisApplied = true
   - Else:
       For each line item i:
         tariffPct = HsCountryTariff(item.hsCode, country.iso2)?.dutyRatePct ?? item.categoryBaseDutyPct
         lineShare = (item.lineTotalUsd / subtotalUsd) * cifValueUsd
         importDutyUsd += lineShare * (tariffPct / 100)

2. Compute Import VAT / GST:
   - Note: EU IOSS applies VAT even below €150 de minimis (vatRate ~ 19% DE, 20% FR, 21% NL).
   - US has 0% federal import VAT.
   - importVatUsd = (cifValueUsd + importDutyUsd) * (country.vatRate / 100)

3. Incoterms Mode:
   - DDP (Delivered Duty Paid): Customer pays (subtotal + shipping + importDutyUsd + importVatUsd) upfront.
     Customs clearance is fast-tracked; zero surprise fees on arrival.
   - DAP (Delivered At Place): Customer pays (subtotal + shipping) now; receives clear estimate of
     (importDutyUsd + importVatUsd) payable to carrier on import customs arrival.
```

---

## 3. Dynamic Exchange Rate & Checkout Lock

- `CurrencyService.syncRates()`: Fetches `https://open.er-api.com/v6/latest/USD` (cached in MongoDB `exchange_rates` with 6-hour TTL). If external network fails, seamlessly falls back to the latest DB snapshot or `@vietcraft/shared` fallback constants.
- **Checkout Rate Lock**: When creating an order or payment session, the active rate `lockedFxRate` for the buyer's currency is saved directly into `orders.lockedFxRate` so subsequent market FX fluctuations never alter an invoice or refund amount.

---

## 4. Digital Customs Documents (PDF + RSA-2048 Signature + QR Verify)

Triggered automatically when an order transitions to `PAID`:

1. Build **canonical JSON payloads** for:
   - **Commercial Invoice (`INV-YYYY-NNNN`)**: Exporter (`VietCraft Global Co., Ltd., Hanoi, VN`), Consignee, Invoice Date, Incoterms (`DDP`/`DAP`), Currency, Line Items (`SKU`, `Description EN`, `HS Code`, `Origin: VN`, `Qty`, `Unit Value`, `Line Total`), Freight, Insurance/Duty/VAT, Grand Total.
   - **Packing List (`PKL-YYYY-NNNN`)**: Package count, SKU list, Net Weight (`kg`), Gross Weight (`kg`), Dimensions (`L×W×H cm`), Cubic Volume (`m³`).
2. **Cryptographic Signing**:
   - Load RSA-2048 keypair (`RSA_PRIVATE_KEY_PATH` / auto-generate local dev keys into `./keys/` if missing).
   - `canonicalStr = JSON.stringify(sortKeysDeep(canonicalPayload))`
   - `sha256Hash = crypto.createHash('sha256').update(canonicalStr).digest('hex')`
   - `rsaSignature = crypto.sign('sha256', Buffer.from(canonicalStr), privateKey).toString('base64')`
3. **PDF Rendering & QR Embedding**:
   - Generate clean multi-line PDF using `pdf-lib` + `qrcode`.
   - Embed QR code pointing to `${CLIENT_URL}/verify/${verifyCode}` alongside the printed `Document ID`, `SHA-256 Fingerprint` (first 16 chars), and digital seal stamp.
4. **Public Verification (`/verify/:verifyCode`)**:
   - Re-serializes `canonicalPayload`, checks `SHA-256` match, and calls `crypto.verify('sha256', Buffer.from(canonicalStr), publicKey, Buffer.from(rsaSignature, 'base64'))`.
   - Supports an interactive **"Simulate Tamper Test"** toggle during thesis defense that alters 1 unit price in memory to demonstrate immediate `TAMPERED / INVALID SIGNATURE` rejection!

---

## 5. Payment Gateway & Webhook Integrity

- Server **never trusts client totals**: `/api/v1/orders/checkout` recomputes subtotal, voucher, shipping, duty, VAT, and local FX amount directly from MongoDB.
- Webhooks require `x-vietcraft-signature: hmac_sha256(rawBody, PAYMENT_WEBHOOK_SECRET)` (or Stripe signature in Stripe mode).
- Requests failing signature check return `401 Unauthorized` and write a `HIGH` severity `INVALID_WEBHOOK_SIGNATURE` entry to `security_events`.
- Duplicate webhooks with the same `idempotencyKey` return `200 OK` idempotently without double-generating invoices or double-deducting inventory.

---

## 6. Security Implementation & Test Matrix (for Report Chapter 7)

| Attack / Control | Implementation Detail | Verification Test Case |
| :--- | :--- | :--- |
| **Password Security** | `bcryptjs` (salt rounds = 12) + Zod min length/complexity | Inspect DB document → only `$2b$12$...` stored |
| **Session & Token Auth** | 15m Access JWT + 7d Refresh Token in `HttpOnly`, `SameSite=Lax` cookie + family rotation | Tampered JWT or expired token → `401`; reused refresh token revokes token family |
| **RBAC & Anti-IDOR** | `requireRole(['ADMIN'])` middleware + order ownership check `order.userId === req.user.id` | `CUSTOMER` accessing `/api/v1/analytics/*` → `403`; accessing another user's order → `403` |
| **NoSQL Injection** | Custom recursive middleware stripping `$` & `.` keys + `mongoose.set('sanitizeFilter', true)` + Zod | `POST /auth/login` with `{"email": {"$ne": null}}` → sanitized/rejected `400` |
| **XSS & Security Headers** | `helmet()` CSP headers + React automatic JSX escaping + HTML sanitizer on reviews | Submit `<script>alert(1)</script>` in product review → neutralized, never executes |
| **CSRF Protection** | Strict CORS `origin: CLIENT_URL` + `SameSite=Lax` cookies + custom header check on mutations | Cross-origin form POST from untrusted origin → blocked |
| **Brute-Force & Rate Limit** | `express-rate-limit` on auth/tracking + 5-fail account lock + `security_events` alert | 6 rapid failed logins → `429 Too Many Requests` + `BRUTE_FORCE_LOCKOUT` visible on BI Security Panel |
