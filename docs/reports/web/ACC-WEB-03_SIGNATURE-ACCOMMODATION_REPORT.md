# ACC-WEB-03 — Signature Accommodation (PA4) Report

- **Task ID:** `ACC-WEB-03`
- **Owner:** `WEB_AGENT`
- **Date:** 2026-12-06
- **Owner Decision:** APPROVED — **PA4 Signature Accommodation**
- **Status:** `READY_FOR_OWNER_UI_UX_REVIEW`

## 1. Tóm tắt redesign PA4 Signature Accommodation

- **Header & Gallery toàn chiều rộng (`fullWidthGallery: true`, `singleColumnLayout: true`):** Loại bỏ khung báo giá lớn ở đầu trang; đổi eyebrow riêng cho Lưu trú thành `SUPER EZ · SIGNATURE STAY` (giữ nguyên `SUPER EZ · PRIVATE JOURNEY` cho Private Tour và các PDP khác).
- **Overview & Location phong cách Luxury Resort Editorial:** Thay các thẻ dashboard bằng dải Editorial Metadata Ribbon (hạng sao, loại hình, giờ nhận/trả phòng, bộ sưu tập 22 hạng phòng) + bố cục 2 cột bất đối xứng (mô tả editorial + highlights bên trái, Location & Arrival Card bên phải).
- **Amenities tối ưu mở rộng 30–50 mục:** Ưu tiên tiện ích nổi bật, lọc theo nhóm, thu gọn sau 8 mục kèm nút *"Xem tất cả tiện ích"*.
- **Một Stay Configuration Bar duy nhất:** Gom toàn bộ chọn ngày nhận/trả phòng, số phòng, người lớn, trẻ em và độ tuổi trẻ em vào một thanh duy nhất ở đầu khu vực `#pdp-rooms` (loại bỏ hoàn toàn điều khiển trùng lặp).
- **Room Explorer với Progressive Disclosure:** Phân nhóm rõ 4 loại (`Phòng khách sạn`, `Suite`, `Residence`, `Villa`), mặc định hiển thị 3 phòng/nhóm (11/22 thẻ ban đầu, giảm chiều cao trang từ `~10.400 px` xuống `4.692 px`) kèm nút *"Xem thêm"*; lọc tìm kiếm KO/VI không dấu và lọc riêng các hạng có `bedrooms[]` tường minh (**không suy diễn số phòng ngủ từ tên phòng hay giường**).
- **Room Card thích ứng & dọn sạch chuỗi kỹ thuật:** Loại bỏ hoàn toàn `"QUOTE_REQUIRED"`, nhãn `"Tùy chỉnh"` / `"시그니처"` và mã nội bộ. Phòng có ảnh hiển thị khung 4:3 sang trọng (`Phòng Twin hướng biển`); phòng thiếu ảnh chuyển sang **Compact Editorial Card** gọn gàng (tuyệt đối không lấy ảnh khách sạn thay thế).
- **Contextual Selection Summary & Soft Capacity Guidance:** Sticky Summary chỉ xuất hiện khi khách bước vào khu vực `#pdp-rooms` (desktop cột phải, mobile/tablet dùng bottom bar + drawer). Sức chứa chưa xác minh được trình bày trung tính (`기준 / 참고 정원` + ghi chú mềm, không khóa thao tác hay báo lỗi đỏ).
- **Spacious Room Detail Modal:** Modal rộng `720px` hiển thị gallery riêng của phòng (hoặc trạng thái ảnh đang cập nhật), cấu hình nhiều phòng ngủ (`bedrooms[].configurations[]`), highlights, tiện nghi và chính sách phòng + nguồn giường phụ (`extraBedPolicySource`).

## 2. File thay đổi

- Cập nhật: [ProductDetailFoundation.jsx](../../../apps/web/src/features/commerce/product-detail/ProductDetailFoundation.jsx) (thêm hook `singleColumnLayout` và `eyebrowBrand` mặc định `'SUPER EZ · PRIVATE JOURNEY'`; 0 ảnh hưởng Private Tour).
- Cập nhật: [AccommodationExperience.jsx](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx)
- Cập nhật: [AccommodationExperience.css](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css)

## 3. Kiểm thử & Bằng chứng Screenshot

| Hạng mục | Kết quả | Chi tiết |
|---|---|---|
| Build `@superez/web` (`vite build`) | `PASS` | 0 lỗi (built 9.17s) |
| Unit tests Web | `PASS` | `39/39` PASS (Private Tour & Commerce Foundation giữ nguyên) |
| Desktop `1440px` KO & VI (Hyatt 22 hạng phòng) | `PASS` | 0 console errors, `overflowX: false`, `eyebrow: SUPER EZ · SIGNATURE STAY`, 0 chuỗi `QUOTE_REQUIRED`, `docHeight: 4.692 px`, giữ nguyên phòng đã chọn & trạng thái mở nhóm khi chuyển `KO → VI` |
| Tablet `768px` & Mobile `390px` | `PASS` | `mobileOverflowX: false`, Mobile Selection Bottom Bar hiển thị đúng |

- **Demo URL Localhost (cần phiên Admin):**
  - KO: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko`
  - VI: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi`
- **Screenshots (`audit-evidence/acc-web-03/`):**
  - Toàn trang KO (`1440px`): [01-ko-fullpage-1440.png](../../../audit-evidence/acc-web-03/01-ko-fullpage-1440.png)
  - Hero & Full-width Gallery (KO): [02-ko-hero-gallery-1440.png](../../../audit-evidence/acc-web-03/02-ko-hero-gallery-1440.png)
  - Editorial Overview & Amenities (KO): [03-ko-overview-amenities-1440.png](../../../audit-evidence/acc-web-03/03-ko-overview-amenities-1440.png)
  - Room Explorer & Contextual Sticky Summary (KO): [04-ko-room-explorer-1440.png](../../../audit-evidence/acc-web-03/04-ko-room-explorer-1440.png)
  - Room Detail Modal — Family Suite 2BR (KO): [05-ko-room-detail-modal-fso.png](../../../audit-evidence/acc-web-03/05-ko-room-detail-modal-fso.png)
  - Toàn trang VI (`1440px`): [06-vi-fullpage-1440.png](../../../audit-evidence/acc-web-03/06-vi-fullpage-1440.png)
  - Tablet `768px` (VI): [07-vi-tablet-768.png](../../../audit-evidence/acc-web-03/07-vi-tablet-768.png)
  - Mobile `390px` + Bottom Selection Bar (VI): [08-vi-mobile-390.png](../../../audit-evidence/acc-web-03/08-vi-mobile-390.png)

## 4. Handoff Backend / Data Contract còn tồn tại cho `ADMIN_AGENT`

1. **`amenities[].icon` trong `readAccommodationPreview`:** Bổ sung trường `icon` vào DTO để tiện ích hiển thị đúng biểu tượng (Wi-Fi, Hồ bơi, Spa...) thay vì icon fallback.
2. **Địa chỉ & khu vực song ngữ (`address`, `district` dạng `{ ko, vi }`):** Hiện bản KO đang fallback chuỗi tiếng Việt.
3. **Cờ xác minh sức chứa (`capacityVerified`) & dữ liệu `bedrooms[]`:** Cho 15 hạng Suite/Residence/Villa chưa có `maxChildren` xác minh và 10 hạng nhiều phòng ngủ chưa nhập `bedrooms[]`.
4. **Public Accommodation Projection + Room Media Whitelist + Wave 02 Pricing/Lead:** Giữ nguyên khóa ngoài phạm vi Wave 01 (`Wave 02 LOCKED`, `Production NO-GO`).
