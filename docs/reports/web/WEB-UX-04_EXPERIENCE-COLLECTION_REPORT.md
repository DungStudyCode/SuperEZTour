# WEB-UX-04 — Experience Collection (PA1) Report

- **Task ID:** `WEB-UX-04`
- **Owner:** `WEB_AGENT` (Full-stack Development Ownership — PO Directive 2026-12-06)
- **Date:** 2026-12-08
- **Status:** `READY_FOR_OWNER_REVIEW`
- **Scope:** Thiết kế lại section `#daily-tours` trên `/destinations/da-nang` theo PA1 **Experience Collection** (Luxury Editorial) và sửa mapping danh mục Shared Catalog (tách **eSIM** và **Fast Track** về **Travel Essentials** `#essentials`).
- **Constraints Preserved:** Bảo toàn toàn bộ Section 01–05 & 07 (`ACC-WEB-10`, `WEB-PERF-01`, `WEB-UX-02`, `WEB-UX-03`), `DATA-UNIFICATION-01`, `Wave 02 LOCKED`. Không sửa Backend, Database, Contracts hay Local Runtime launcher.

## 1. Thay đổi triển khai

| Phạm vi | File | Nội dung chính |
|---|---|---|
| Shared Catalog Category Mapping | [catalogApiAdapter.js](../../../apps/web/src/features/destinations/components/DaNang/Commerce/catalogApiAdapter.js) | Thêm `isTravelEssentialProduct(dto)` để định tuyến `vietnam-travel-data-esim` và `da-nang-airport-fast-track-assistance` (cùng nhóm `private-transport`, `local-guides`, `e-sim`, `sim card`, `fast-track`, `airport-transfer`, `visa`) nghiêm ngặt vào `#essentials` (`ESIM` / `FAST_TRACK`), loại hoàn toàn khỏi `#daily-tours`. Thêm `inferExperienceSubtype(dto)` phân loại `DAILY_TOUR`, `GOLF`, `CRUISE`, `LOCAL_EXPERIENCE`. |
| Experience Collection UI | [DaNangDailyTours.jsx](../../../apps/web/src/features/destinations/components/DaNang/Commerce/DaNangDailyTours.jsx) | Bỏ số thứ tự `02`, dùng eyebrow `EXPERIENCE COLLECTION`, đổi tiêu đề sang `"Trải nghiệm Đà Nẵng theo cách của bạn"` (KO: `"나만의 방식으로 즐기는 다낭 체험"`). Bổ sung 5 bộ lọc (`Tất cả`, `Tour trong ngày`, `Golf`, `Du thuyền`, `Trải nghiệm bản địa`) kèm bộ đếm động. Hỗ trợ adaptive layout (`0` = empty-state consultation card nối Shared Consultation System, `1` = Featured Showcase ngang, `2` = Grid 2 cột, `3` = Grid 3 cột, `4+` = Carousel ngang). Sản phẩm `Published / Closed` không bị làm mờ toàn card và vẫn giữ liên kết PDP (`Khám phá chi tiết`); chỉ vô hiệu hóa đặt dịch vụ. Ẩn footer trùng lặp khi ở empty state. |
| Luxury Editorial Styling | [DaNangDailyTours.css](../../../apps/web/src/features/destinations/components/DaNang/Commerce/DaNangDailyTours.css) | Nền sáng `#FDFCF9 → #F7F4EC`, typography Navy (`#173C62`), điểm nhấn Champagne Gold (`#B89352` / `#D4B478`), ảnh card tỷ lệ `4:3`, hiệu ứng hover/filter/reveal mượt mà. Responsive: Desktop adaptive, Tablet `2` cột, Mobile stack / touch carousel, `0` horizontal overflow. |

## 2. Xác minh kỹ thuật & kiểm thử

- **Production Build (`VITE_MARKETPLACE_ENABLED=true npm run build:web`):** **PASS** (`7.46s`).
- **Unit Tests (`npm run test --workspace @superez/web`):** **39/39 PASS**.
- **Shared Catalog Mapping (Live API `GET /api/v1/catalog/products?destination=da-nang`):**
  - `vietnam-travel-data-esim` và `da-nang-airport-fast-track-assistance` không còn xuất hiện trong `#daily-tours` (`esimInExperience: false`, `fastTrackInExperience: false`) và hiển thị đúng tại `#essentials` (`Travel Essentials`).
  - Không tạo sản phẩm giả hoặc hardcode giá: khi Shared Catalog Đà Nẵng chưa có sản phẩm trải nghiệm công khai phù hợp (`0` sản phẩm), section hiển thị thẻ **Tư vấn trải nghiệm riêng** kết nối trực tiếp `QuoteModal` (Shared Consultation System, pre-fill `Điểm đến: Đà Nẵng`).
- **Playwright Visual & Functional Verification (Desktop `1440×900` VI/KO, Tablet `768×1024`, Mobile `390×844`):**
  - Không còn số `02` ở tiêu đề (`has02: false`), đủ 5 nút lọc hoạt động đúng trạng thái `aria-pressed`, `0` console/page errors, `overflowX: false` ở mọi viewport.

## 3. Bằng chứng trực quan

- [Desktop 1440×900 (VI)](../../../audit-evidence/web-ux-04/exp-desktop-1440-vi.png)
- [Desktop 1440×900 (KO)](../../../audit-evidence/web-ux-04/exp-desktop-1440-ko.png)
- [Tablet 768×1024 (VI)](../../../audit-evidence/web-ux-04/exp-tablet-768x1024.png)
- [Mobile 390×844 (VI)](../../../audit-evidence/web-ux-04/exp-mobile-390x844.png)

## 4. Demo URL

- `https://localhost:3443/destinations/da-nang#daily-tours` (khởi động bằng `./scripts/local/start-development.ps1` nếu local Vite đã dừng).
