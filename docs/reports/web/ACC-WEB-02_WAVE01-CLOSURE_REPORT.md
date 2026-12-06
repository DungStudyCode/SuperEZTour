# ACC-WEB-02 — Wave 01 Foundation Closure Report

- **Task ID:** `ACC-WEB-02`
- **Owner:** `WEB_AGENT`
- **Date:** 2026-12-05
- **Authorization:** Product Owner APPROVED PO01, PO02 (`Wave 02 LOCKED`, `Production NO-GO`)
- **Status:** `READY_FOR_CROSS_LEAD_REVIEW`

## 1. Tóm tắt triển khai

- **Kế thừa & dùng chung một Customer Renderer:** Nâng cấp trực tiếp `AccommodationExperience` + `AccommodationPricingPanel` trên `ProductDetailFoundation` dùng chung cho cả **Public PDP** (`/marketplace/products/:slug`) và **Protected Admin Preview** (`/marketplace/admin-preview/accommodation/:productId`). Không xây lại từ đầu, không đụng Backend/DB/API Contract, bảo toàn 100% Private Tour và Shared Commerce Foundation.
- **Tích hợp Customer DTO thực tế & loại bỏ fixture fallback:** Cập nhật [accommodationDataAdapter.js](../../../apps/web/src/features/commerce/product-detail/accommodation/accommodationDataAdapter.js) đọc chuẩn DTO Wave 01 (`property`, `amenities`, `rooms`, `content`, `relatedProducts`, `ratePlans`, `pricing`), **không bổ sung fixture** vào sản phẩm thật; dữ liệu thiếu được xử lý theo nghiệp vụ (ẩn block trống, hiển thị trạng thái chưa có phòng công khai, `QUOTE_REQUIRED`).
- **Room Explorer cho 22+ hạng phòng:** Bổ sung tìm kiếm KO/VI (hỗ trợ tiếng Việt không dấu), phân nhóm và lọc theo `unitType` (`Hotel Room`, `Suite`, `Residence`, `Villa`), lọc theo số phòng ngủ (`1BR`, `2BR`, `3BR+`), lọc phòng đủ sức chứa theo số khách đang chọn, hiển thị khoảng diện tích (`area: { min, max }` → `54–71㎡`), cấu hình nhiều phòng ngủ & nhiều lựa chọn giường (`bedrooms[].configurations[].beds[]`), `childAgeFrom/To`, `policy` và `extraBedPolicy` kèm nguồn kế thừa `extraBedPolicySource`.
- **An toàn ảnh & Lead:** Tuyệt đối **không dùng ảnh cơ sở thay thế ảnh hạng phòng** (hiển thị placeholder rõ ràng khi `!room.coverUrl`). Wave 01 hiển thị `QUOTE_REQUIRED` khi chưa có giá hợp lệ; Protected Preview gắn `<meta name="robots" content="noindex, nofollow">`, khóa gửi Lead thật và bảo toàn trạng thái lọc/chọn khi chuyển **KO / VI**.

## 2. File tạo mới & cập nhật

- Tạo mới: [AdminAccommodationPreview.jsx](../../../apps/web/src/pages/Marketplace/AdminAccommodationPreview.jsx)
- Cập nhật: [accommodationDataAdapter.js](../../../apps/web/src/features/commerce/product-detail/accommodation/accommodationDataAdapter.js)
- Cập nhật: [accommodationPricingAdapter.js](../../../apps/web/src/features/commerce/product-detail/accommodation/accommodationPricingAdapter.js)
- Cập nhật: [AccommodationExperience.jsx](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx)
- Cập nhật: [AccommodationPricingPanel.jsx](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationPricingPanel.jsx)
- Cập nhật: [AccommodationExperience.css](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css)
- Cập nhật: [App.jsx](../../../apps/web/src/App.jsx) (thêm route `/marketplace/admin-preview/accommodation/:productId` và ẩn `CustomerOverlays` trên route preview)

## 3. Checklist nghiệm thu Wave 01

| Hạng mục | Trạng thái | Bằng chứng |
|---|---|---|
| Build `@superez/web` (`vite build`) | `PASS` | 0 lỗi TypeScript/Vite (built 8.64s) |
| Unit tests Web hiện có (Consultation + Localization) | `PASS` | `39/39` PASS (0 regression trên Private Tour / Commerce Foundation) |
| Wave 01 Customer DTO & Occupancy Assertions (Node ESM) | `PASS` | `ALL_WAVE01_DTO_ASSERTIONS_PASS` (`QUOTE_REQUIRED`, `coverUrl=null` không thay bằng ảnh cơ sở, `54–71㎡`, multi-bedroom configs, zero fixture fallback) |
| Browser Desktop (`1440px`), Tablet (`768px`), Mobile (`390px`) | `PASS` | 0 console errors, `overflowX: false` trên cả 3 kích thước ([desktop](../../../audit-evidence/acc-web-02/pdp-desktop-1440.png), [tablet](../../../audit-evidence/acc-web-02/pdp-tablet-768.png), [mobile](../../../audit-evidence/acc-web-02/pdp-mobile-390.png)) |
| Protected Preview (`noindex`, không tạo Lead thật, KO/VI) | `PASS` | Đã xác minh trên `/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko` (`hasNoindex: true`, preview guard active, 0 console errors) |
| Hyatt `draft/closed` giữ nguyên, không chạm DB/Backend/Production | `PASS` | 0 thay đổi trong `apps/api/`, `apps/admin/`, `packages/contracts/` |
| Public Accommodation Projection (phòng/tiện ích/profile trên Public PDP) | `BLOCKED` | Phụ thuộc Backend mở rộng `GET /api/v1/catalog/products/:slug` và media whitelist (ngoài phạm vi Wave 01) |
| Rate Plans, Seasonal Pricing & Accommodation Lead Intake | `BLOCKED` | `Wave 02 LOCKED` — chờ mở cổng Wave 02 |

## 4. URL Demo Localhost

- **Protected Preview · Hyatt Regency Danang (22 hạng phòng, cần phiên Admin):**
  - KO: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko`
  - VI: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi`
- **Public Accommodation PDP (Golden River Hotel — Real Catalog API, zero fixture, `QUOTE_REQUIRED`):**
  - `http://localhost:3000/marketplace/products/acc-01-golden-river-hotel`
- **Marketplace Lưu trú:**
  - `http://localhost:3000/marketplace?category=accommodation`

## 5. Dependency còn thiếu (ngoài phạm vi Wave 01)

1. `ACC-ADMIN-03` chốt typed contract freeze trong `packages/contracts/` (ADMIN_AGENT đang `IN_PROGRESS`) — adapter hiện đã khớp sát `readAccommodationPreview` và sẵn sàng đồng bộ nếu có chỉnh sửa nhỏ.
2. Public Accommodation Projection & Public Room Media Whitelist (`GET /api/v1/catalog/products/:slug`, `/media/:key`) — chuyển sang giai đoạn Public Rollout sau Wave 01.
3. Wave 02 Pricing Engine, Rate Plans, Trip Builder & Accommodation Lead Intake (`Wave 02 LOCKED`).
