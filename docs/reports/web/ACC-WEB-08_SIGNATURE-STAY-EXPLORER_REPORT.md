# ACC-WEB-08 — Section 04: PA3 Signature Stay Explorer Report

- **Task ID:** `ACC-WEB-08`
- **Owner / Role:** `WEB_AGENT`
- **Date:** 2026-12-06
- **Status:** `READY_FOR_OWNER_UI_UX_REVIEW`
- **Test Property:** Hyatt Regency Danang Resort and Spa (`d0accea5-0e38-46b6-bae3-53205d61f02c`, `rev #43`, 22 rooms)
- **Demo URLs (Localhost):**
  - KO: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko`
  - VI: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi`

---

## 1. PA3 Signature Stay Explorer Implemented (Section 04 Only)

Redesign toàn bộ Section 04 đồng nhất phong cách Luxury Editorial với Section 01–03, render động hoàn toàn từ dữ liệu Admin (không hardcode Hyatt, không giới hạn số lượng hạng phòng, bảo toàn `ACC-WEB-03/04/05/06/07`, Private Tour, Shared Commerce và `DATA-UNIFICATION-01`):

1. **Compact Visual Category Navigation (`.sig-s04-group-nav`):** Phân loại `Hotel Room (7)` · `Suite (7)` · `Residence (6)` · `Villa (2)` bằng thanh điều hướng hình ảnh compact (ảnh đại diện lấy đúng từ ảnh phòng xác minh thuộc nhóm, tuân thủ PO-D08; hiện monogram khi nhóm không có ảnh).
2. **Full-Width Editorial Room Grid (`.sig-s04-room-grid`):**
   - Loại bỏ hoàn toàn thanh cấu hình ngày lưu trú mặc định (`.sig-stay-bar`), sidebar tóm tắt cố định (`.sig-rooms-aside`) và mobile sticky bar (`.sig-mobile-summary-bar`).
   - Tận dụng toàn bộ chiều ngang màn hình (2 cột Desktop, 1 cột Mobile), kèm thanh tìm kiếm + lọc `2+ phòng ngủ` tinh gọn.
   - Mỗi Room Card hiển thị ảnh thật đúng hạng phòng (không thay bằng ảnh cơ sở), tên phòng, diện tích, cấu hình giường, hướng nhìn, sức chứa đã xác minh và **khối giá nổi bật KRW-first** theo đơn vị `객실 1박 / phòng/đêm` (Room/Suite) hoặc `채 1박 / căn/đêm` (Residence/Villa). Không hardcode hay tạo giá giả khi Backend chưa cấp giá (hiển thị trung thực `맞춤 견적 안내 / Báo giá theo ngày`).
3. **Slide-Over Room Detail Drawer (`.sig-s04-drawer`):**
   - Trình bày gallery ảnh phòng tương tác, khối giá + thông số, mô tả, **cấu trúc nhiều phòng ngủ trực quan** (`VisualBedroomArchitecture` dạng thẻ phòng ngủ `01`, `02`, `03` thay vì bảng dữ liệu Admin), tiện ích phòng và chính sách riêng/giường phụ.
   - **On-Demand Stay Configuration:** Chỉ mở khi khách chủ động chọn phòng và `salesStatus` cho phép (`!isClosed && !preview`).
   - **Published + Sales Closed (`isClosed`):** Vẫn hiển thị đầy đủ thông tin, cấu trúc phòng và giá hợp lệ (nếu có), khóa đặt dịch vụ bằng nút disabled `Tạm ngưng nhận khách / 현재 예약 중단` khớp contract `hyatt-publication.spec.ts`.

---

## 2. Modified Files

- [`apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx`](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx)
- [`apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css`](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css)

---

## 3. Verification & Screenshots

- **Build & Unit Tests:** `galleryOrder.test.js` **5/5 PASS**, `@superez/web` tests **39/39 PASS**, `npm run build --workspace @superez/web` **PASS**.
- **Playwright Live Verification:** Kiểm tra đủ **22/22 hạng phòng** (`7 + 7 + 6 + 2 = 22`), `defaultStayBars: 0`, `fixedSidebars: 0`, Room Detail Drawer mở sạch với `2` thẻ phòng ngủ trực quan, `0` console errors, `overflowX: false` trên Desktop (`1440px`), Tablet (`768px`) và Mobile (`390px`), đồng bộ KO/VI.
- **Screenshots (`audit-evidence/acc-web-08/`):**
  - KO Desktop (`1440px`, Hotel Room): [01_ko_s04_desktop_1440.png](../../../audit-evidence/acc-web-08/01_ko_s04_desktop_1440.png)
  - KO Desktop (`1440px`, Slide-Over Room Detail Drawer & Visual Multi-Bedroom): [02_ko_s04_drawer_1440.png](../../../audit-evidence/acc-web-08/02_ko_s04_drawer_1440.png)
  - VI Desktop (`1440px`, Residence): [03_vi_s04_desktop_1440.png](../../../audit-evidence/acc-web-08/03_vi_s04_desktop_1440.png)
  - VI Tablet (`768px`): [04_vi_s04_tablet_768.png](../../../audit-evidence/acc-web-08/04_vi_s04_tablet_768.png)
  - VI Mobile (`390px`): [05_vi_s04_mobile_390.png](../../../audit-evidence/acc-web-08/05_vi_s04_mobile_390.png)

---

## 4. Dependencies cần `ADMIN_LEAD` xử lý sau

1. **Room Starting Price (`rooms[].startingPrice: { amount, currency: 'KRW', unit }`) trong Projection DTO:** Hiện Backend chưa xuất giá bán theo từng hạng phòng nên UI hiển thị trạng thái trung thực `맞춤 견적 안내 / Báo giá theo ngày` (Wave 02 Pricing Engine vẫn khóa).
2. **Structured `bedrooms[]` cho 10/22 hạng Residence/Villa còn lại:** Hiện mới có các hạng đã nhập `bedrooms[]` (như 2BR Family Suite) hiển thị thẻ cấu trúc nhiều phòng ngủ trực quan.
3. **Cờ `capacityVerified` & ảnh phòng có bản quyền (PO-D08):** 14/22 hạng phòng Hyatt chưa có ảnh riêng và 15/22 chưa xác minh `maxChildren`.

**STATUS: READY_FOR_OWNER_UI_UX_REVIEW**
