# WEB-UX-26 — Signature Travel Journal (Full-Stack Implementation Report)

- **Task ID:** `WEB-UX-26`
- **Trạng thái:** `WEB-UX-26_READY_FOR_OWNER_UI_UX_AND_CONTENT_REVIEW`
- **Ngày hoàn tất:** `2026-12-13`
- **Trạng thái xuất bản bài viết:** Toàn bộ **24/24 bài giữ nguyên `DRAFT`, `publishedAt = null`** (không tự xuất bản, không tạo ngày xuất bản giả, không deploy Production).
- **Localhost Demo URLs:**
  - Destination Blog Đà Nẵng (Listing): [`https://localhost:3443/destinations/da-nang/blog`](https://localhost:3443/destinations/da-nang/blog)
  - Destination Article Detail mẫu (Private Tours): [`https://localhost:3443/destinations/da-nang/blog/lan-dau-den-da-nang`](https://localhost:3443/destinations/da-nang/blog/lan-dau-den-da-nang)
  - Destination Article Detail mẫu (Golf): [`https://localhost:3443/destinations/da-nang/blog/ba-na-hills-golf`](https://localhost:3443/destinations/da-nang/blog/ba-na-hills-golf)
  - Global Travel Journal (10 điểm đến): [`https://localhost:3443/blog`](https://localhost:3443/blog)
  - Empty State điểm đến chưa có bài: [`https://localhost:3443/destinations/ha-noi/blog`](https://localhost:3443/destinations/ha-noi/blog)
  - Admin Blog CMS: [`https://localhost:3443/admin/blog`](https://localhost:3443/admin/blog)

---

## 1. Kiến trúc Full-Stack đã triển khai

### 1.1. Database & Idempotent Importer (`@superez/api`)
- **Migration [`036_blog_journal_cms.sql`](../../../apps/api/migrations/036_blog_journal_cms.sql):** Khởi tạo schema `superez_blog` với 9 bảng quan hệ chuẩn hóa (`categories`, `category_translations`, `articles`, `article_translations`, `article_destinations`, `article_categories`, `article_media`, `article_product_links`, `audit_events`) và view fail-closed `superez_blog.public_articles` (`WHERE status = 'PUBLISHED' AND published_at IS NOT NULL`), ràng buộc `CHECK (status <> 'PUBLISHED' OR published_at IS NOT NULL)`, chỉ mục partial cho public listing, chỉ mục FK lookup, `REVOKE ALL FROM PUBLIC`, cấp quyền chọn lọc cho `superez_api_runtime`.
- **Idempotent Importer ([`importer.ts`](../../../apps/api/src/modules/blog/importer.ts), [`import-cli.ts`](../../../apps/api/src/modules/blog/import-cli.ts)):** Import toàn bộ 8 chuyên mục + 24 bài viết KO/VI từ [`apps/api/data/blog/da-nang-articles.json`](../../../apps/api/data/blog/da-nang-articles.json) theo khóa ổn định `external_key` / `slug`; mọi bài nhập đều ở `DRAFT` với `published_at = NULL`, tự tính `reading_minutes` từ nội dung thực tế, chạy lặp nhiều lần không nhân bản và không ghi đè bài tạo ngoài gói.
- **Sanitizer ([`sanitizer.ts`](../../../apps/api/src/modules/blog/sanitizer.ts)):** Loại bỏ `<script>`, HTML không an toàn, chặn `javascript:`, `data:`, `http://`, localhost/private IP trong nguồn tham khảo và chỉ cho phép YouTube/Vimeo HTTPS cho video embed.

### 1.2. Backend API (`@superez/api`)
- **Public Blog API ([`routes.ts`](../../../apps/api/src/modules/blog/routes.ts), gắn trong [`app.ts`](../../../apps/api/src/app.ts)):**
  - `GET /api/v1/blog/categories` (lọc theo `destination`)
  - `GET /api/v1/blog/articles` (lọc `destination`, `category`, `q`, `sort`, `page`, `limit` — chỉ trả bài `PUBLISHED`)
  - `GET /api/v1/blog/articles/:slug` (trả bài `PUBLISHED`, bài liên quan, sản phẩm liên quan thực tế từ `superez_catalog.public_products`)
- **Admin Blog CMS API (gắn trong [`admin/routes.ts`](../../../apps/api/src/modules/admin/routes.ts), bảo vệ đầy đủ session + RBAC `ADMIN` + CSRF + Origin + `audit_events`):**
  - `GET /api/v1/admin/blog/categories`
  - `GET /api/v1/admin/blog/articles`, `GET /api/v1/admin/blog/articles/:articleId`
  - `POST /api/v1/admin/blog/articles` (tạo bản nháp, `409 DUPLICATE_SLUG` khi trùng slug)
  - `PATCH /api/v1/admin/blog/articles/:articleId` (optimistic concurrency `revision` → `409 STALE_REVISION`)
  - `POST /api/v1/admin/blog/articles/:articleId/{publish|unpublish|archive}` (chuyển trạng thái transactional, bắt buộc đủ tiêu đề/mô tả/nội dung KO & VI trước khi xuất bản)
  - `GET /api/v1/admin/blog/articles/:articleId/preview` & `GET /api/v1/admin/blog/preview/articles` (`X-Robots-Tag: noindex, nofollow`)
  - `POST /api/v1/admin/blog/import`

### 1.3. Admin Blog CMS (`@superez/admin`)
- Tạo mới [`BlogCms.tsx`](../../../apps/admin/src/features/blog/BlogCms.tsx) + [`blog.css`](../../../apps/admin/src/features/blog/blog.css), tích hợp mục **Blog & Travel Journal** (`/blog`, `/blog/new`, `/blog/:articleId`) vào [`navigation.ts`](../../../apps/admin/src/app/navigation.ts), [`main.tsx`](../../../apps/admin/src/main.tsx) (`<AdminOnly>`) và schema validator `blog` trong [`apps/admin/vite.config.ts`](../../../apps/admin/vite.config.ts).
- Hỗ trợ lọc theo trạng thái (`ALL`/`DRAFT`/`PUBLISHED`/`ARCHIVED`), 10 điểm đến, 8 chuyên mục, tìm kiếm, chỉ báo đủ bản dịch `KO ✓ · VI ✓`, trình soạn thảo theo mục cấu trúc (Structured Sections & TOC), SEO KO/VI, liên kết nhóm dịch vụ Shared Catalog, nguồn tham khảo HTTPS, xem trước bản nháp tại chỗ và kiểm soát vòng đời xuất bản.

### 1.4. Customer Signature Travel Journal (`@superez/web`)
- Các tệp chính: [`SignatureTravelJournal.jsx`](../../../apps/web/src/features/blog/SignatureTravelJournal.jsx), [`SignatureTravelJournal.css`](../../../apps/web/src/features/blog/SignatureTravelJournal.css), [`blogApi.js`](../../../apps/web/src/features/blog/blogApi.js), [`blogMedia.js`](../../../apps/web/src/features/blog/blogMedia.js), [`useBlogSeo.js`](../../../apps/web/src/features/blog/useBlogSeo.js), [`BlogIcons.jsx`](../../../apps/web/src/features/blog/BlogIcons.jsx).
- Route dùng chung cho 10 điểm đến trong [`App.jsx`](../../../apps/web/src/App.jsx): `/blog`, `/blog/:slug`, `/destinations/:slug/blog`, `/destinations/:slug/blog/:articleSlug`.
- Cập nhật [`destinationNav.config.js`](../../../apps/web/src/features/destinations/data/destinationNav.config.js) và [`destinationRoutes.config.js`](../../../apps/web/src/features/destinations/data/destinationRoutes.config.js): mục `Blog` / `트래블 저널` trỏ thẳng tới `/destinations/da-nang/blog` (active cả listing và detail), redirect legacy `#journal` → `/destinations/da-nang/blog`.
- **Tách bạch Production & Local Dev Review:** Bản build Production (`apps/web/dist`) **không đóng gói 1 byte static JSON nào** và chỉ đọc từ canonical `/api/v1/blog/*`. Trên localhost dev review (khi Shared API remote chưa deploy migration `036`), middleware dev-only `/__dev/blog-draft-preview.json` trong [`apps/web/vite.config.js`](../../../apps/web/vite.config.js) cung cấp đúng 24 bài `DRAFT` để PO nghiệm thu UI/UX và nội dung kèm nhãn `Bản duyệt nội dung · Chưa xuất bản` và `noindex, nofollow`.

---

## 2. Khác biệt so với bản HTML demo (`SuperEZ-DaNang-Blog.html`)

| Thành phần | Bản HTML demo | Bản triển khai React chính thức |
|---|---|---|
| Header & Thương hiệu | Text brand tĩnh, chưa có logo/mascot/My Trip/Account | Dùng `<DestinationHeader>` (Destination Blog) & `<Header>` (Global `/blog`) với Logo, Mascot, Tài khoản, Chuyến đi, KO/VI, Tư vấn chính thức |
| Footer / Màn kết | Khối footer tĩnh đơn giản | **Blog Navigation Refinement (2026-12-13):** Gỡ bỏ hoàn toàn `SharedSignatureBrandEnding` và Footer truyền thống trên cả Blog Listing và Article Detail (0 pin-spacer, 0 khoảng trống thừa; giữ nguyên màn kết thương hiệu trên đủ 10 trang Discovery) |
| Sub-Navbar chuyên mục | Dải nút chip gọn | **Blog Navigation Refinement:** Thanh sticky 9 chuyên mục nền Warm Ivory, Signature SVG Icons đồng nhất `24×24px`, chia đều toàn chiều rộng desktop (`grid-template-columns: repeat(9, 1fr)`), Sliding Active Indicator Deep Navy + Champagne Gold, hover micro-animation, horizontal swipe trên mobile, GSAP stagger reveal khi chuyển chuyên mục và căn cuộn sạch dưới sticky bar |
| Định tuyến | Hash SPA `#article/<slug>` | Canonical URL routes `/destinations/:slug/blog/:articleSlug` & `/blog/:slug` hỗ trợ direct URL, SEO & Back/Forward giữ filter/scroll/locale |
| Sản phẩm liên quan | Card minh họa cố định trỏ về `/itinerary` | Gọi trực tiếp Shared Catalog API `/api/v1/catalog/products` phân giải sản phẩm thật đang mở bán/tư vấn (`tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d`, `ba-na-hills-golf-club`...) kèm giá & điều kiện thật; nếu nhóm chưa mở bán chỉ liên kết về `/destinations/da-nang/itinerary?category=...` |
| Nguồn dữ liệu | Embedded JSON cố định trong HTML | PostgreSQL canonical (`superez_blog`) + Fastify API + Admin Blog CMS |

---

## 3. Mapping 8 ảnh minh họa AI & đề xuất thay thế từ Image Registry

Tuân thủ `WEB-ASSET-01` (1 thư mục phẳng `apps/web/public/assets/destinations/da-nang/`, không tạo thư mục con theo screen). Toàn bộ 8 ảnh WebP từ gói được gắn cờ `aiArtwork: true` và hiển thị chú thích minh họa AI rõ ràng trên bài viết; PO cần duyệt hoặc thay bằng ảnh thực trước khi xuất bản:

| Media ID trong `articles.json` | Tệp WebP AI (demo) trong `da-nang/` | Đề xuất ảnh tư liệu thay thế có sẵn trong `DA_NANG_MEDIA_REGISTRY` |
|---|---|---|
| `journal-coast` | `da-nang-journal-coast-ai.webp` | `city-arrival-panorama` hoặc `beach-my-khe-morning` |
| `journal-ba-na` | `da-nang-journal-ba-na-ai.webp` | `attraction-ba-na-hills-golden-bridge` |
| `journal-food` | `da-nang-journal-food-ai.webp` | `culinary-mi-quang` / `culinary-banh-xeo-nem-lui` |
| `journal-resort` | `da-nang-journal-resort-ai.webp` | `holiday-family-resort` |
| `journal-golf` | `da-nang-journal-golf-ai.webp` | Ảnh canonical từ sản phẩm `ba-na-hills-golf-club` (`/api/v1/catalog/media/...`) |
| `journal-hoi-an` | `da-nang-journal-hoi-an-ai.webp` | `heritage-hoi-an-lanterns` |
| `journal-culture` | `da-nang-journal-culture-ai.webp` | `attraction-linh-ung-son-tra` / `attraction-ngu-hanh-son` |
| `journal-transport` | `da-nang-journal-transport-ai.webp` | `city-han-dragon-bridge` / `mountain-hai-van-road` |

---

## 4. Danh sách 24/24 bài viết đã import (toàn bộ `DRAFT`, `publishedAt = null`)

| # | Slug | Chuyên mục | Spotlight | Media ID | Nhóm dịch vụ liên kết | Trạng thái |
|---|---|---|---:|---|---|---|
| 01 | `lan-dau-den-da-nang` | `guide` | `#1` | `journal-coast` | `private-tours` | `DRAFT` |
| 02 | `mua-dep-nhat` | `guide` | — | `journal-coast` | `accommodation` | `DRAFT` |
| 03 | `chuan-bi-truoc-chuyen-di` | `guide` | — | `journal-transport` | `essentials` | `DRAFT` |
| 04 | `ba-na-hills-cau-vang` | `places` | `#2` | `journal-ba-na` | `private-tours` | `DRAFT` |
| 05 | `mot-ngay-hoi-an` | `places` | — | `journal-hoi-an` | `tours-experiences` | `DRAFT` |
| 06 | `son-tra-ngu-hanh-son` | `places` | — | `journal-culture` | `tours-experiences` | `DRAFT` |
| 07 | `10-mon-an-da-nang` | `food` | `#3` | `journal-food` | `tickets-vouchers` | `DRAFT` |
| 08 | `van-hoa-hai-san` | `food` | — | `journal-food` | `tickets-vouchers` | `DRAFT` |
| 09 | `ca-phe-da-nang` | `food` | — | `journal-food` | `tickets-vouchers` | `DRAFT` |
| 10 | `khach-san-hay-resort` | `stay` | — | `journal-resort` | `accommodation` | `DRAFT` |
| 11 | `villa-gia-dinh` | `stay` | — | `journal-resort` | `accommodation` | `DRAFT` |
| 12 | `chon-phong-khach-san` | `stay` | — | `journal-resort` | `accommodation` | `DRAFT` |
| 13 | `cam-nang-golf` | `golf` | — | `journal-golf` | `golf` | `DRAFT` |
| 14 | `ba-na-hills-golf` | `golf` | — | `journal-golf` | `golf` | `DRAFT` |
| 15 | `du-lich-ket-hop-golf` | `golf` | — | `journal-golf` | `golf` | `DRAFT` |
| 16 | `da-nang-3n2d` | `itinerary` | — | `journal-coast` | `private-tours` | `DRAFT` |
| 17 | `da-nang-hoi-an-4n3d` | `itinerary` | — | `journal-hoi-an` | `private-tours` | `DRAFT` |
| 18 | `da-nang-hoi-an-ba-na-5n4d` | `itinerary` | — | `journal-ba-na` | `private-tours` | `DRAFT` |
| 19 | `van-hoa-doi-song` | `culture` | — | `journal-culture` | `tours-experiences` | `DRAFT` |
| 20 | `den-long-hoi-an` | `culture` | — | `journal-hoi-an` | `tours-experiences` | `DRAFT` |
| 21 | `tham-quan-chua` | `culture` | — | `journal-culture` | `tours-experiences` | `DRAFT` |
| 22 | `di-chuyen-da-nang` | `tips` | — | `journal-transport` | `essentials` | `DRAFT` |
| 23 | `du-lich-cung-tre-nho` | `tips` | — | `journal-resort` | `accommodation` | `DRAFT` |
| 24 | `gia-dinh-nguoi-lon-tuoi` | `tips` | — | `journal-coast` | `private-tours` | `DRAFT` |

---

## 5. Kết quả kiểm thử thực tế

- **PostgreSQL 17 Integration Test ([`apps/api/tests/integration/blog.test.ts`](../../../apps/api/tests/integration/blog.test.ts)):** **PASS** trên container PostgreSQL 17 cô lập — xác nhận migration `001–036`, import idempotent 2 lần (24 bài, 0 trùng, bài ngoài gói nguyên vẹn), public API trả `0` bài & `404` khi `DRAFT`, Admin RBAC `401`, duplicate slug `409`, revision conflict `409 STALE_REVISION`, sanitize XSS, draft preview `X-Robots-Tag: noindex, nofollow`, publish (`200` + `publishedAt` thật, hiện ở public API) và archive (`404` ở public API).
- **Unit Tests (9/9 PASS):** `da-nang.media.test.js` (66/66 ảnh phẳng 1-1), `destinationRoutes.test.js`, `blog-sanitizer.test.ts` (24/24 bài, 8 chuyên mục, XSS & URL).
- **Production Builds (3/3 PASS):** `@superez/api` (`tsc`), `@superez/admin` (`tsc --noEmit && vite build`), `@superez/web` (`vite build`, `4.56s`, 0 byte static JSON trong bundle).
- **Chrome thực tế trên 6 viewport (`1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844`) + KO/VI:**
  - `0` `overflowX`, `0` ảnh lỗi, `0` `pageErrors`, `0` failed assets, font chuẩn `Times New Roman` + `Noto Serif KR`.
  - Đã kiểm tra Load More (`9` → `18`) / Thu gọn (`9`), lọc danh mục (`Golf` → 3 bài), tìm kiếm (`Bà Nà` → 7 bài), bài chi tiết trực tiếp, TOC active (`#section-3`), Reading Progress (`66.5%`), Lightbox mở & đóng bằng `Escape`, sản phẩm Shared Catalog thật (`tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d`, `sig-tour-luxury-danang-poolvilla`, `Ba Na Hills Golf Club`), `robots="noindex, nofollow"`, không phát JSON-LD khi `DRAFT`, không có traditional footer ở Destination Blog, Empty State thật ở `/destinations/ha-noi/blog`, và Global Blog `/blog`.

---

## 6. Giới hạn còn lại trước khi phát hành Production

1. **Shared API Remote chưa áp dụng migration `036_blog_journal_cms.sql`:** Do chưa được cấp quyền deploy Production, Admin Blog CMS và Public Blog API chạy đầy đủ trên PostgreSQL cô lập và sẵn sàng phát hành khi PO phê duyệt migration & release API. Trên localhost review hiện tại, giao diện Customer Blog sử dụng dev-only draft preview endpoint (`/__dev/blog-draft-preview.json`) kết hợp Live Shared Catalog API.
2. **Duyệt nội dung & bản quyền ảnh:** 24 bài viết dạng cẩm nang ngắn đang ở trạng thái `DRAFT`, và 8 ảnh minh họa AI cần PO rà soát bản Hàn/Việt cũng như phê duyệt media trước khi chuyển sang `PUBLISHED`.
3. **Điểm đến khác ngoài Đà Nẵng:** Foundation đã kích hoạt đủ 10 điểm đến (`/destinations/:slug/blog`) với Empty State thật; chưa khởi tạo nội dung cho 9 điểm đến còn lại.
