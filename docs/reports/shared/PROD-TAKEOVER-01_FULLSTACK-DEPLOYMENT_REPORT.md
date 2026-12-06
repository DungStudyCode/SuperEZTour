# PROD-TAKEOVER-01 — Fullstack Production Deployment Report

- **Task ID:** `PROD-TAKEOVER-01`
- **Executor:** `WEB_AGENT` (Temporary Single Writer theo ủy quyền trực tiếp của Product Owner khi `ADMIN_AGENT` hết token; trả lại ownership theo phân công gốc sau nghiệm thu)
- **Date:** 2026-12-04
- **Target Production Origin:** `https://superez.site` (Customer Website, Marketplace, Admin Portal `/admin/`, Backend API `/api/`)
- **Final State:** `READY_FOR_PRODUCTION_OWNER_ACCEPTANCE`

---

## 1. Source Commit & Release Identifiers

- **Source Git HEAD:** `c93ebaab4f3f006ef126f7c0c5e85d8bcb260ec0` (`c93ebaa`, local commit duy nhất thêm `apps/api/tests/unit/admin-local-session.test.ts` theo D01; chưa push remote).
- **Backend API Release:** `20261204-143651-c93ebaa` (`superez-api:20261204-143651-c93ebaa`, built `linux/amd64` trên VPS theo D03)
  - Previous rollback target: `/opt/superez/api/releases/20261202T003130Z-admin-apex`
- **Admin Portal Release:** `20261204-144008-c93ebaa-1a90d048` (`/var/www/superez-admin/current`)
  - Previous rollback target: `/var/www/superez-admin/releases/20261201-164625-25c264b-c8e23cce`
- **Customer Website Release (`VITE_MARKETPLACE_ENABLED=true`):** `20261204-144039-c93ebaa-689e803f` (`/var/www/superez/current`)
  - Previous rollback target: `/var/www/superez/releases/20261201-165933-edac97f-92211059`

---

## 2. Backup & Rollback Verification

- **Database Backup ID:** `pre-takeover-20261204T073538Z`
  - Path: `/opt/superez/backups/pre-takeover-20261204T073538Z.dump` (106 KB, full 3 schemas: `superez_admin`, `superez_leads`, `superez_catalog`)
  - SHA256: `cd361b0bbb34315e58ece94b27211101ef4d87d22f1315ce3bd904f6ca8bcf99`
  - **Isolated PostgreSQL 17 Restore Test:** PASS (`migrations: 7, employees: 1, leads: 0, categories: 10, products: 12`)
- **Config & Release Snapshot:** `/opt/superez/backups/pre-takeover-20261204T073538Z-config/` (`compose.prod.yml`, `image.txt`, `superez.conf`, `superez-prod01-admin-apex.conf`, `superez-customer-api.conf`, `release-state.txt`).
- **Pre-existing Container Media:** `NO_MEDIA_IN_CONTAINER` (container cũ không chứa tệp media).
- **Rollback Readiness:** Tất cả 3 symlink `previous` (Web, Admin, API) đều trỏ về release ổn định trước triển khai; ảnh Docker cũ giữ nguyên (không chạy `docker system prune`).

---

## 3. Database Migrations (`008`–`025`)

- **Applied:** 18 additive, non-destructive migrations (`008_catalog_admin_drafts.sql` → `025_catalog_hoi_an_secondary.sql`) trong phiên bản API mới.
- **Migration History:** 25/25 bản ghi hợp lệ (`001_lead_foundation.sql` → `025_catalog_hoi_an_secondary.sql`).
- **Least-Privilege Runtime Grants:** Đã cấp đúng bộ quyền tối thiểu cho `superez_api_runtime` khớp `catalog-draft-grants.ts`.
- **Existing Data Integrity:** 10 categories, 12 illustrative products, 1 admin employee, 0 leads được bảo toàn nguyên vẹn.

---

## 4. Persistent Media Infrastructure (D02)

- **Host Volume:** `/opt/superez/media` (`1000:1000` / `node:node`, thư mục `0750`, tệp `0640` — không dùng `777`) mount vào `/var/lib/superez/media:rw` với `SUPEREZ_MEDIA_DIRECTORY=/var/lib/superez/media`.
- **Nginx Upload Limit:** Thêm block riêng `location = /api/v1/admin/catalog/media` với `client_max_body_size 25m;` (giữ nguyên toàn bộ `limit_req`, proxy headers, security headers); mọi route `/api/v1/admin/` khác giữ nguyên `16k`. `nginx -t` PASS & reload thành công.
- **Container Recreate Persistence Drill:** Thực hiện `docker compose up -d --force-recreate` → cả 3 tài sản media vẫn trả về **HTTP 200**:
  - `9c67e015...add89f45` (`image/webp`, 372,642 B)
  - `db33731f...783530a` (`image/jpeg`, 642,716 B)
  - `bf1c8091...d0877e04` (`video/webm`, 22,380 B)

---

## 5. Catalog & Media Synchronization (D04)

- **Validation & Exclusion:**
  - Loại trừ tuyệt đối **37 bản ghi** (`14 archived`, `3 unpublished`, `10 shop03-demo-*`, `10 draft`).
  - Xác minh toàn bộ **27 sản phẩm công khai hợp lệ** (Nhóm 1: 1 Private Tour `DN-HOIAN-BANA-5D4N`; Nhóm 2: 19 Signature Private Tours `sig-tour-*`; Nhóm 3: 7 dịch vụ Đà Nẵng & eSIM): đủ song ngữ VI/KO, giá hợp lệ (`starting: 390,000 KRW` cho G1; `quote-only` cho G2/G3), không chứa `localhost`/Windows path, đủ ảnh/media và placements.
- **Dry-Run Result:** `INSERT: 27, UPDATE: 0, SKIP: 0, CONFLICT: 0, INVALID: 0, MEDIA_MISSING: 0` (rollback sạch).
- **Apply Result (Atomic Transaction):**
  - `products`: +27 (tổng 39 = 27 công khai + 12 illustrative giữ ẩn)
  - `media_assets`: +3 · `product_media`: +105 · `product_content`: +335 · `product_placements`: +32 · `product_styles`: +22 · `product_destinations`: +5 · `private_tour_pricing`: +1 · `private_tour_itinerary`: +1 · `related_products`: +54.

---

## 6. Security Gates & Production Verification

| Kiểm tra | Kết quả | Bằng chứng quan sát trực tiếp |
|---|---|---|
| `CATALOG_ENABLED=true` | PASS | `/api/v1/catalog/categories` → `200` (10), `/api/v1/catalog/products?limit=50` → `200` (27) |
| `CATALOG_PREVIEW_ENABLED=false` | PASS | `/api/v1/catalog/products/shop03-demo-private-tours` → `404` (0 rò rỉ illustrative/demo) |
| `LEAD_INTAKE_ENABLED=false` | PASS | `POST /api/v1/leads` → `503` (đóng) |
| `OPENAPI_ENABLED=false` | PASS | `GET /api/docs` → `404` (đóng) |
| `ADMIN_ENABLED=true` + Auth/TTL | PASS | Pre-flight xác nhận `TTL: 1800 / 28800` (30p/8h); `/api/v1/admin/auth/me` → `401`; `/admin/` redirect → `/admin/login` |
| Admin Catalog Write Routes (`app.ts:104`) | GATED (AS DESIGNED) | `app.ts:104` khóa `catalogDrafts` theo `config.mode !== 'production'`, nên `/api/v1/admin/catalog/*` trả `404` trên production (giữ nguyên gate, không bypass). |
| Homepage (`https://superez.site/`) | PASS | Playwright: 52 ảnh (`0` broken), 27 liên kết Marketplace, `0` console errors, `overflow: false` |
| Marketplace (`https://superez.site/marketplace`) | PASS | Playwright: hiển thị sản phẩm công khai, `hasDanang5N4D: true`, `hasDemoLeak: false`, `0` broken images |
| PDP (`.../tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d`) | PASS | Playwright: đầy đủ 9 section, 18 ảnh (`0` broken), 2 ảnh WebP/JPG + video WebM (`readyState: 4`), KO ↔ VI đổi mượt, Mobile `390x844` `overflow: false`, `0` console errors |
| **ViVu Protection (`api.vivu.site`)** | **PASS** | `vivu-backend` `Up 2 weeks (healthy)`, `https://api.vivu.site/health` → **HTTP 200 OK** xuyên suốt trước/trong/sau mọi bước |
| VPS Resources | PASS | RAM còn `3,010 MB` khả dụng · Disk còn `53 GB` trống (`13%` used) · TLS hạn `17/02/2027` |


---

## 7. Incident Remediation — Production Admin Login `403` (`Request ID: 0bca499f-7c19-4781-bf8d-a3a180d179d4`)

### 7.1 Nguyên nhân gốc (Root Cause)
- Truy vết `Request ID: 0bca499f-7c19-4781-bf8d-a3a180d179d4` trong API logs (`POST /api/v1/admin/auth/login` → `HTTP 403`, `98 bytes`) và bảng `superez_admin.employee_security_audit` xác nhận chính xác mã lỗi: **`event_type: INVALID_ORIGIN`, `outcome: REJECTED`** (`2026-12-04T07:50:40.597Z`).
- **Lý do kỹ thuật:** Origin chính thức của Admin Production là `https://superez.site` (`ADMIN_ORIGIN=https://superez.site`), nhưng vhost cũ `/etc/nginx/sites-available/superez-admin.conf` cho subdomain `https://admin.superez.site` vẫn đang phục vụ trực tiếp Admin SPA và proxy `/api/v1/admin/` (chưa chạy bước `admin-apex.sh canonical`). Khi mở Admin qua subdomain cũ `https://admin.superez.site`, `GET /auth/csrf` trả `200`, nhưng `POST /auth/login` gửi `Origin: https://admin.superez.site` nên bị API từ chối `403 INVALID_ORIGIN` (UI ánh xạ sang *"Bạn không có quyền thực hiện thao tác này."*).
- Tài khoản `adminsupereztour@gmail.com` (`role: ADMIN`, `status: ACTIVE`, `credential_generation: 1`), schema `superez_admin.*`, cookie `__Secure-sez_admin` (`HttpOnly; SameSite=Strict; Secure`, TTL `30p/8h`), và cấu hình Nginx `25m` đều hoàn toàn bình thường (bản thân `adminsupereztour@gmail.com` đã có bản ghi `LOGIN SUCCESS` trên apex tại `2026-12-04T07:55:40.170Z`).

### 7.2 Thay đổi thực tế
- Chạy thủ tục chuẩn đã duyệt `scripts/production/admin-apex.sh canonical` trên VPS (lưu backup vhost cũ tại `/opt/superez/api/current/prod01-legacy-before.conf`):
  - Redirect `302` toàn bộ `https://admin.superez.site/` và `https://admin.superez.site/admin/*` về `https://superez.site/admin/*`.
  - Chặn `404` đối với `https://admin.superez.site/api/v1/admin/*`.
- Không thay đổi mã nguồn API/Admin/Web, không redeploy container, không bypass Auth/RBAC/CSRF/Origin, không chạm `vivu.conf`.

### 7.3 Kết quả kiểm chứng sau khắc phục
- `https://admin.superez.site/`, `/admin/`, `/admin/login` → `HTTP 302` về `https://superez.site/admin/...`
- `https://admin.superez.site/api/v1/admin/auth/me` → `HTTP 404`
- `https://superez.site/api/v1/admin/auth/csrf` → `HTTP 200` (`Path=/api/v1/admin/; Max-Age=300; HttpOnly; SameSite=Strict; Secure`)
- `https://superez.site/api/v1/admin/auth/login` từ `Origin: https://superez.site` (sai mật khẩu thử nghiệm) → `HTTP 401 INVALID_CREDENTIALS` (vượt qua Origin & CSRF hợp lệ)
- `https://superez.site/api/v1/admin/auth/login` từ `Origin: https://evil.example` → `HTTP 403 INVALID_ORIGIN` (bảo vệ Origin còn nguyên vẹn)
- `https://superez.site/api/v1/admin/auth/me` (ẩn danh) → `HTTP 401 AUTH_REQUIRED`
- Customer Website (`/` & `/marketplace`) → `HTTP 200` · ViVu (`https://api.vivu.site/health`) → `HTTP 200 OK`.


---

## 8. Production Admin Catalog Activation (`d7debe2`, `ADMIN_CATALOG_ENABLED=true`)

### 8.1 Thay đổi & Release mới
- **Source Commit (local, chưa push):** `d7debe23960110c19924b1007e206f0ceb167b4f` (`d7debe2`)
  - [env.ts](../../../apps/api/src/config/env.ts): thêm cờ `ADMIN_CATALOG_ENABLED` (mặc định `false` trên `production`, chỉ cho phép bật khi `ADMIN_ENABLED=true && CATALOG_ENABLED=true`; giữ mặc định theo `CATALOG_ENABLED` trên `development`/`test`).
  - [app.ts](../../../apps/api/src/app.ts): thay `config.mode !== 'production' && config.catalogEnabled` bằng `config.adminCatalogEnabled`.
  - [admin-catalog-gate.test.ts](../../../apps/api/tests/unit/admin-catalog-gate.test.ts): unit test bao phủ trạng thái bật/tắt và điều kiện phụ thuộc.
- **Backup trước thay đổi:** `/opt/superez/backups/pre-admin-catalog-20261204T080614Z` (`superez-prod01-admin-apex.conf`, `compose.prod.yml`).
- **Nginx Upload Limit:** Nâng riêng `location = /api/v1/admin/catalog/media` từ `25m` → `36m` (khớp payload base64 JSON tối đa `34,956,629 B` của Fastify cho video `25 MiB`); giữ nguyên `16k` cho mọi route `/api/v1/admin/` khác (`POST /api/v1/admin/catalog/tours` 20 KB bị chặn `413`).
- **API Release mới:** `20261204-150614-d7debe2` (`superez-api:20261204-150614-d7debe2`, chỉ deploy riêng API — không redeploy Web/Admin).
  - Rollback `previous`: `/opt/superez/api/releases/20261204-143651-c93ebaa`.

### 8.2 Dual-Mode Pre-Flight & Kết quả xác minh 20/20 route Admin Catalog
- **Dual-Mode Feature Gate Pre-Flight:**
  - `ADMIN_CATALOG_ENABLED=false` → `/api/v1/admin/catalog/inventory` trả **`404`**.
  - `ADMIN_CATALOG_ENABLED=true` → `/health/ready` `200`, `/api/v1/admin/catalog/inventory` ẩn danh **`401`**, `TTL: 1800s / 28800s`, `pubCount: 27`.
- **Live HTTPS Security Matrix (tất cả 20 route trong nhánh `catalogDrafts`):**
  - 9/9 route `GET` (`/catalog/media`, `/catalog/media/:key`, `/catalog/destinations`, `/catalog/slug-availability`, `/catalog/inventory`, `/catalog/drafts`, `/catalog/drafts/:id`, `/catalog/drafts/:id/preview`, `/catalog/drafts/:id/website-status`): ẩn danh → **`401 AUTH_REQUIRED`**.
  - 11/11 route `POST`/`PATCH` (`/catalog/media`, `/catalog/tours/pricing-preview`, `/catalog/tours`, `/catalog/tours/archive`, `/catalog/tours/:id/duplicate`, `/catalog/tours/:id/sales`, `/catalog/drafts`, `PATCH /catalog/drafts/:id`, `/catalog/drafts/:id/archive`, `/catalog/products/:id/publish`, `/catalog/products/:id/unpublish`): payload `{}` → **`422 VALIDATION_FAILED`** (AJV strict chạy trước handler); sai `Origin` → **`403 INVALID_ORIGIN`**; payload 20 KB trên non-media route → **`413`**.
- **Live Production Runtime Read Verification (`superez_api_runtime` trên DB thật):**
  - `inventoryTotal: 27` (20 `private-tours` + 7 dịch vụ Đà Nẵng/eSIM), tìm kiếm `Bà Nà` trả `2` kết quả, `destinationsCount: 10`, `slugTakenCheck: true`, `slugFreeCheck: true`.
  - Đọc trọn vẹn flagship `tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d`: `pricing: tiered`, `itinerary: 5` ngày, `content: 16`, `videos: 1`, `placements: 3`, `preview: OK`, `websiteStatus: OK`, `mediaAssetsCount: 3`.
  - RLS chặn hoàn toàn `superez_api_runtime` truy cập 12 sản phẩm `illustrative=true` (`illustrativePreserved` nhìn từ runtime = `0`, trên DB gốc vẫn giữ đủ 12).
- **Unit & Integration Tests:** `32/32 PASS` (`admin-catalog-gate`, `admin-local-session`, Pricing Engine, Itinerary, Notification, RBAC/Origin/Rate-Limit).
- **Customer Website & ViVu:** `27` sản phẩm công khai (`0` leak), `3/3` media `200`, `leads=503`, `preview=404`, `docs=404`, ViVu `https://api.vivu.site/health` **`HTTP 200 OK`**, VPS RAM `3,008 MB` trống, Disk `53 GB` trống.

### 8.3 Giới hạn còn tồn tại (đúng thiết kế)
- 8 nhóm sản phẩm chưa có Editor riêng (`private-transport`, `golf`, `attraction-tickets`, `experiences`, `dining`, `cruises`, `spa-wellness`, `local-guides`) và 4 mục `ComingSoon` (`Nhà cung cấp`, `Điểm đến`, `Nội dung website`, `Báo cáo & Thống kê`) giữ nguyên trạng thái `Đang phát triển`.
- Các gate bảo mật đóng giữ nguyên: `LEAD_INTAKE_ENABLED=false`, `CATALOG_PREVIEW_ENABLED=false`, `OPENAPI_ENABLED=false`, không Live Booking/Payment.
- Thao tác ghi thực tế qua UI trình duyệt (tạo/sửa/upload/công khai/ẩn/lưu trữ bằng phiên đăng nhập thật) chờ Owner trực tiếp xác nhận tại `https://superez.site/admin/products` (agent không nắm mật khẩu tài khoản Admin production và không tạo tài khoản thử nghiệm tùy tiện).

## 9. Xác minh lại Production Admin Catalog · 2026-12-05

**BLOCKED.** Đợt nghiệm thu này đang chờ phiên Admin và tài khoản giới hạn quyền. Trạng thái ở đầu báo cáo thuộc lần bàn giao ngày 2026-12-04.

- **Release:** VPS đang chạy API `20261204-150614-d7debe2` từ commit local `d7debe2`. Symlink `previous` trỏ tới `20261204-143651-c93ebaa`, image rollback và backup cấu hình vẫn tồn tại. Đợt xác minh này không redeploy và không ghi production.
- **Cấu hình:** Admin, Admin Catalog và Catalog bật. Lead Intake (`503`), Catalog Preview và OpenAPI đóng. `nginx -t` PASS, `36m` riêng endpoint media và `16k` trên nhóm Admin còn lại. Giới hạn Fastify theo công thức trong source là **34.956.632 byte**, gồm Base64 của 25 MiB và 4.096 byte cho JSON. Build, typecheck và 32/32 unit test PASS (Node chạy với `--test-isolation=none` do sandbox chặn spawn).
- **Route:** 9/9 GET của Admin Catalog trong §8.2 trả `401` khi ẩn danh. 11/11 POST/PATCH trong §8.2 trả `422` với JSON rỗng và trả `403` với Origin không hợp lệ. `422` xác nhận validation, còn xác thực với payload hợp lệ chờ kiểm thử. Source khai báo 20 route Admin Catalog. Kiểm thêm `GET /api/v1/catalog/media/:key` thuộc Public Catalog, trả `200` cho ba media công khai và `404` cho khóa không tồn tại.
- **Catalog, Media, Customer và ViVu:** Public Catalog trả 27 mục, URL demo illustrative mẫu trả `404`. Ba media đúng MIME và kích thước 372.642 byte (WebP), 642.716 byte (JPEG), 22.380 byte (WebM). Homepage, Marketplace và đường dẫn Admin SPA trả `200`. ViVu trả `200` trong mọi lần kiểm tra.
- **Còn thiếu:** Đăng nhập và nghiệm thu UI, tìm kiếm/lọc/sắp xếp/phân trang, Tour riêng và Lưu trú, giá/Pricing Preview, Media Library, nội dung VI/KO, lịch trình, bao gồm/không bao gồm, chính sách/FAQ, placements và vòng đời fixture. Chưa kiểm thử RBAC, CSRF, audit log, chặn chỉnh sửa illustrative, loại trừ dữ liệu nội bộ, media sai định dạng/quá giới hạn, khả năng phục vụ VPS khi upload và thay đổi Admin phản ánh sang Customer. Bằng chứng gate tắt ghi ở §8.2. Đợt này kiểm lại unit test cấu hình và gate bật trên production.
