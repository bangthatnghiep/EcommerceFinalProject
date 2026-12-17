# 00 — Project Requirements & Syllabus Alignment (`ECOM430984`)

Tài liệu này tổng hợp đầy đủ 100% yêu cầu bắt buộc cho đề tài môn **Thương mại điện tử (`ECOM430984`)** — **Nhóm F, Đề tài 5: Nền tảng TMĐT Xuất khẩu vi mô xuyên biên giới (Cross-border Micro-export)**.

---

## 1. Bảng định nghĩa hệ thống (System Definition Table — dùng cho Chương 1 Báo cáo)

| Thành phần | Nội dung triển khai cho **VietCraft Global** |
| :--- | :--- |
| **Tên đề tài** | **Nhóm F5: Nền tảng TMĐT Xuất khẩu vi mô xuyên biên giới (Cross-border Micro-export)** |
| **Mô hình TMĐT** | **Cross-border B2C & Micro-B2B (D2C Micro-export)** — xuất khẩu đơn lẻ và đơn lô nhỏ (trị giá < \$2,500) trực tiếp từ xưởng/làng nghề Việt Nam tới người tiêu dùng và boutique tại 20 thị trường quốc tế |
| **Đối tượng người dùng** | 1. **Khách hàng quốc tế (`CUSTOMER`)**: Cá nhân, du học sinh, kiều bào, chủ cửa hàng nhỏ đặt mẫu<br>2. **Nhân viên xuất khẩu & chứng từ (`STAFF`)**: Duyệt đơn, phát hành/kiểm tra chứng từ hải quan, cập nhật mốc thông quan<br>3. **Quản trị viên & Phân tích BI (`ADMIN`)**: Quản trị danh mục, HS Code, chiến dịch, xem Dashboard BI & giám sát an toàn vận hành |
| **Dịch vụ TMĐT tích hợp (≥ 3–4 dịch vụ)** | 1. **Đa ngôn ngữ (`VI/EN`) & Đa tiền tệ**: Tỷ giá động qua Exchange Rate API + khóa tỷ giá tại checkout<br>2. **Ước tính Thuế & Phí vận chuyển quốc tế**: Trọng lượng thực vs thể tích (`DIM weight`), mã `HS Code × Quốc gia`, ngưỡng `De Minimis`, `VAT/GST`, `DDP/DAP` + **Weight Bracket Optimizer**<br>3. **Chứng từ Hải quan điện tử ký số + QR**: Sinh PDF **Commercial Invoice** & **Packing List** có chữ ký số **RSA-2048/SHA-256** & **QR Code** xác thực tại `/verify/:code`<br>4. **Thanh toán điện tử Sandbox**: **Stripe Sandbox** (đa tiền tệ) + **VNPay/VietQR** (VND) + **Local HMAC Sandbox Simulator** |
| **Kênh Tiếp thị số (≥ 2 cơ chế + SEO + Tracking)** | 1. **International SEO**: URL `/en/...` & `/vi/...`, thẻ `hreflang`, `sitemap.xml` đa ngôn ngữ, JSON-LD `Product/Offer/Review/Breadcrumb`, Lighthouse SEO ≥ 95<br>2. **International UTM Landing Pages**: Trang đích theo chiến dịch quốc tế bắt tham số UTM<br>3. **Email Marketing theo múi giờ khách hàng**: Tự động tính giờ gửi tối ưu (09:00 / 19:00 local time) cho Abandoned Cart, Welcome, Order + Invoice PDF<br>4. **Voucher/Freeship theo vùng & Affiliate quốc tế** + **First-party Event Tracking SDK** |
| **Bài toán Trực quan hóa (BI Dashboard)** | 1. **World Map**: Doanh thu theo quốc gia & tỷ trọng tiền tệ + tuyến bay xuất khẩu<br>2. **Cart Abandonment by Country**: Tác động của `(Phí ship + Thuế)/Giá trị giỏ` tới tỷ lệ bỏ giỏ hàng<br>3. **Customs & Delivery Lead-time**: Thời gian thông quan & giao hàng trung bình theo từng chặng so với SLA<br>4. **Time-Series & Currency Mix**, **UTM Attribution & Timezone Email Heatmap**<br>5. **Giám sát an toàn vận hành**: Lỗi thanh toán/HMAC, brute-force login, click ảo Affiliate, đơn hủy bất thường |

---

## 2. Chuỗi giá trị & Quy trình giao dịch cốt lõi

```text
[1. Thu hút Traffic quốc tế]
   International SEO (hreflang, JSON-LD) / UTM Landing Page / Affiliate / Timezone Email
         │
         ▼
[2. Khám phá & Cá nhân hóa bản địa]
   Chuyển đổi VI ↔ EN + Đổi tiền tệ (USD/EUR/GBP/JPY/AUD/SGD/VND) + Xem HS Code & Trọng lượng
         │
         ▼
[3. Tối ưu giỏ & Minh bạch chi phí xuất khẩu]
   Chọn quốc gia đích → Tính Actual vs DIM Weight → Áp HS Tariff & De Minimis (DDP/DAP)
   → Weight Bracket Optimizer gợi ý mua thêm tận dụng cước + Áp Regional Voucher
         │
         ▼
[4. Thanh toán Sandbox an toàn]
   Khóa tỷ giá 15 phút → Recompute giá server-side → Stripe / VNPay / Local Simulator
   → Xác thực chữ ký HMAC-SHA256 Webhook + Idempotency Key
         │
         ▼
[5. Phát hành Chứng từ Hải quan ký số & Thông quan]
   Tự động sinh Commercial Invoice PDF + Packing List PDF (ký số RSA-2048 + QR Verify)
   → Theo dõi 8 chặng từ Đóng gói VN → Thông quan XK → Bay quốc tế → Thông quan NK → Giao hàng
         │
         ▼
[6. Hậu mãi theo múi giờ & Phân tích BI]
   Xếp lịch Email đánh giá/mua lại theo giờ địa phương khách hàng
   → Đổ toàn bộ giao dịch, event log & security log real-time về Admin BI Dashboard
```

---

## 3. Checklist Tiêu chí Bắt buộc

### A. Dữ liệu nghiệp vụ & hành vi
- [ ] Tối thiểu **50–100 sản phẩm** → Kế hoạch: **72 sản phẩm** (6 danh mục × 12 SP) song ngữ VI/EN, có HS Code, khối lượng, kích thước `L×W×H`.
- [ ] Tối thiểu **200–500 đơn hàng** theo chuỗi thời gian **3–6 tháng** → Kế hoạch: **680+ đơn hàng** trong **6 tháng liên tiếp** trải đều qua **20 quốc gia** & **7 tiền tệ**.
- [ ] **Event & Traffic Logs** ghi nhận thực tế từ web (`page_view`, `product_view`, `currency_switch`, `shipping_estimate`, `add_to_cart`, `begin_checkout`, `purchase`, `utm_source`, `utm_campaign`, `device_type`) + **12.500+ log lịch sử** đồng bộ logic với 680+ đơn hàng.
- [ ] Mô tả dữ liệu trong báo cáo: Sơ đồ cấu trúc Collection (NoSQL), nguồn dữ liệu, bảng thống kê mô tả (số bản ghi, khoảng thời gian, phân bố theo danh mục/trạng thái/quốc gia).

### B. Website TMĐT, Dịch vụ hỗ trợ & Bảo mật
- [ ] Nghiệp vụ đầy đủ: Đăng ký/Đăng nhập, Tìm kiếm & lọc đa tiêu chí, Giỏ hàng, Checkout, Quản lý trạng thái đơn hàng, Quản trị kho/chứng từ, Responsive mobile.
- [ ] Tích hợp thực tế 4+ dịch vụ TMĐT đặc thù đề tài F5.
- [ ] Bảo mật cài đặt thực tế & kiểm chứng được: Hash mật khẩu (`bcryptjs`), JWT + Refresh Token `HttpOnly` cookie, RBAC (`CUSTOMER`/`STAFF`/`ADMIN`), chống NoSQL Injection / XSS / CSRF, kiểm tra toàn vẹn thanh toán (server-side recompute + HMAC webhook), Rate Limiting, Audit Logs & Security Events.

### C. Tiếp thị số & Phát triển Traffic
- [ ] Technical SEO & On-page SEO: URL thân thiện, Meta Title/Description, Open Graph, `robots.txt`, `sitemap.xml`, `hreflang`, JSON-LD (`Product/Review/Breadcrumb`), kiểm tra bằng Google Lighthouse.
- [ ] Tối thiểu 2 cơ chế Tiếp thị số đặc thù (hệ thống triển khai **3 cơ chế**: UTM Landing Page, Email Marketing theo múi giờ, Voucher/Affiliate tracking).
- [ ] Đo lường & Tracking nguồn traffic tạo đơn hàng.

### D. Dashboard Tương tác Dữ liệu Trực quan
- [ ] Tích hợp trực tiếp tại `/admin/analytics` bằng **Apache ECharts** đọc trực tiếp từ MongoDB.
- [ ] Tối thiểu 4–5 biểu đồ đa dạng đúng ngữ nghĩa (kế hoạch: **6 cụm biểu đồ** bao gồm World Map, Shipping vs Cart Abandonment Bubble/Funnel, Customs/Delivery SLA, Time-series, Marketing/Timezone Heatmap).
- [ ] Bắt buộc có **Bộ lọc động**, **Cross-filtering**, **Drill-down**, và **Tooltip đa chiều**.
- [ ] Có khu vực **Giám sát an toàn vận hành** (lỗi thanh toán, login bất thường, hủy đơn bất thường, click ảo).

### E. Báo cáo Khoa học & Demo Bảo vệ
- [ ] Báo cáo ≥ **40 trang** (không tính mục lục & phụ lục code), **8 chương đúng quy định**, trích dẫn **chuẩn IEEE**, tuân thủ QĐ `1047/QĐ-ĐHCNKT`.
- [ ] **Demo End-to-End 7 bước** trực tiếp từ Link UTM → Xem/Lọc SP → Tính Thuế/Ship + Optimizer → Thanh toán Sandbox → Tải PDF & Quét QR Verify → Xem Email Queue theo múi giờ → Xem dữ liệu đổ về Interactive BI Dashboard.
- [ ] **1 Video Demo HD dự phòng** có thuyết minh/phụ đề rõ ràng.
