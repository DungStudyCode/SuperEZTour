# ACC-WEB-06 — Section 02: Signature Stay Overview Report

- **Task ID:** `ACC-WEB-06`
- **Owner / Role:** `WEB_AGENT`
- **Date:** 2026-12-06
- **Status:** `READY_FOR_OWNER_UI_REVIEW`
- **Test Property:** Hyatt Regency Danang Resort and Spa (`d0accea5-0e38-46b6-bae3-53205d61f02c`, `rev #43`, Draft / Closed)
- **Demo URLs (Localhost):**
  - KO: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko`
  - VI: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi`

---

## 1. Scope & Changes Implemented

Chỉ chỉnh sửa **icon thanh điều hướng 6 mục** và **Section 02 (`SignatureOverviewSection`)**; giữ nguyên Section 01, Section 03–08, Private Tour, Backend/API/Database/Contracts.

1. **Thanh điều hướng 6 mục — 6 icon đặc trưng không trùng lặp (`ProductSectionNav.jsx`):**
   - `pdp-overview` (`개요 / Tổng quan`): `NavCompassIcon`
   - `pdp-amenities` (`편의시설 / Tiện ích`): `Sparkles`
   - `pdp-rooms` (`객실 컬렉션 / Hạng phòng`): `BedDouble`
   - `pdp-location` (`위치 / Vị trí`): `MapPin`
   - `pdp-policies` (`정책 · FAQ / Chính sách & FAQ`): `NavShieldDocIcon`
   - `pdp-cross-sell` (`관련 상품 / Sản phẩm liên quan`): `Layers`
2. **Xóa toàn bộ Metadata Ribbon trùng lặp** (`.sig-meta-ribbon`) ngay dưới thanh điều hướng.
3. **Bố cục Premium Editorial 2 cột (`AccommodationExperience.jsx` + `.css`):**
   - **Cột trái:** Eyebrow `02 · SIGNATURE STAY OVERVIEW`, tiêu đề và mô tả tập trung vào trải nghiệm đặc trưng của chính cơ sở lưu trú (sinh động từ `product.name`, `property.type`, `product.overview` thật — không hardcode Hyatt), các điểm nổi bật từ Admin `highlights`.
   - **Khối “Phù hợp với chuyến đi của bạn” (`당신의 여행에 어울리는 스타일`):** Thay thế hoàn toàn “Lý do lựa chọn” bằng lưới thẻ trải nghiệm (Du lịch gia đình, Kỳ nghỉ cặp đôi, Nghỉ dưỡng riêng tư, Nghỉ dưỡng trọn ngày tại chỗ) suy diễn chặt chẽ từ dữ liệu xác minh (tiện ích gia đình, số hạng Suite/Residence/Villa, tiện ích nghỉ dưỡng & ẩm thực).
   - **Khối giới thiệu vai trò Super EZ Tour:** Thẻ editorial `SUPER EZ TOUR · PRIVATE STAY CURATION` giải thích vai trò chọn lọc cơ sở lưu trú và hạng phòng phù hợp hành trình riêng (đồng bộ KO/VI, ưu tiên trải nghiệm khách Hàn).
   - **Cột phải:** Collage 3 ảnh không gian nghỉ dưỡng thật từ `product.media` (không trùng ảnh cover và không trùng 4 ảnh Hero Gallery ở Section 01).

---

## 2. Modified Files

- [`apps/web/src/features/commerce/product-detail/ProductSectionNav.jsx`](../../../apps/web/src/features/commerce/product-detail/ProductSectionNav.jsx)
- [`apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx`](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx)
- [`apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css`](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css)

---

## 3. Verification & Screenshots

- **Build & Unit Tests:** `npm run build --workspace @superez/web` **PASS** (`✓ built in 8.40s`); `npm test --workspace @superez/web` **PASS** (`39/39`).
- **Playwright Live Verification:** `0` console errors, `0` broken images, `overflowX: false`, `uniqueNavIcons: 6/6`, `metaRibbonCount: 0`.
- **Screenshots (`audit-evidence/acc-web-06/`):**
  - KO Desktop (`1440px`): [01_ko_s02_desktop_1440.png](../../../audit-evidence/acc-web-06/01_ko_s02_desktop_1440.png)
  - VI Desktop (`1440px`): [02_vi_s02_desktop_1440.png](../../../audit-evidence/acc-web-06/02_vi_s02_desktop_1440.png)
  - VI Mobile (`390px`): [03_vi_s02_mobile_390.png](../../../audit-evidence/acc-web-06/03_vi_s02_mobile_390.png)
  - KO Mobile (`390px`): [04_ko_s02_mobile_390.png](../../../audit-evidence/acc-web-06/04_ko_s02_mobile_390.png)

---

## 4. Trường dữ liệu cần bổ sung (Gửi `ADMIN_LEAD`)

1. **`overviewHeadline: { ko, vi }`** (tiêu đề editorial riêng của cơ sở lưu trú): Hiện UI phải ghép động từ `name` + `property.type` vì Admin chưa có trường tiêu đề editorial riêng cho Section 02.
2. **`travelerFits[]` có cấu trúc** (ví dụ: `[{ code: 'family' | 'couple' | 'private' | 'wellness' | 'golf' | 'honeymoon', note: { ko, vi } }]`): Hiện UI chỉ suy diễn thận trọng từ tiện ích và loại phòng có sẵn; khi Admin cho phép chọn trực tiếp nhóm khách phù hợp kèm mô tả ngắn KO/VI sẽ chính xác hơn cho mọi khách sạn/resort.
3. **`editorialMediaIds[]` hoặc `media[].slot = 'editorial'`** để Admin chủ động chọn 2–3 ảnh không gian nghỉ dưỡng hiển thị ở cột phải Section 02 thay vì lấy tự động theo thứ tự sau Hero Gallery.
4. **`curatorNote?: { ko, vi }`** (tùy chọn ghi chú chuyên gia Super EZ Tour cho từng cơ sở lưu trú đặc biệt, fallback về thông điệp thương hiệu chung khi để trống).

---

**STATUS: READY_FOR_OWNER_UI_REVIEW**


---

## 5. PA1 — Final Refinement: Luxury Editorial (`READY_FOR_OWNER_UI_REVIEW`)

### Các tinh chỉnh hoàn thiện theo PA1 (chỉ phạm vi Section 02)
1. **Bỏ số thứ tự section (`02 · ...`), tiêu đề dài lặp tên khách sạn và 3 dòng checklist dư thừa.**
2. **Tiêu đề trải nghiệm ngắn, typography lớn (`clamp(1.85rem, 2.9vw, 2.5rem)`):** `바다와 함께 머무는 프라이빗 휴양` (KO) / `Nghỉ dưỡng riêng tư bên bờ biển` (VI) — sinh động theo loại hình & đặc điểm vị trí xác minh, không hardcode Hyatt.
3. **Lưới 4 nhóm trải nghiệm 2×2 không nền, không khung viền, không shadow** (`background: transparent`, `border: 0`, `box-shadow: none`), ngăn cách tinh tế bằng 1 đường hairline.
4. **Bộ 4 Signature SVG Line Icons riêng** (`28×28px`, nét mảnh đồng nhất `1.35px`, màu Champagne Gold `#B89352`, không đặt trong ô vuông/tròn, không dùng emoji): `FamilyEscapeIcon`, `RomanticRetreatIcon`, `PrivateSanctuaryIcon`, `ResortLivingIcon`.
5. **Editorial Signature Super EZ Tour:** Bỏ hoàn toàn dạng hộp thông báo, chuyển thành chữ ký biên tập tinh tế kèm đường kẻ champagne gold (`— SUPER EZ TOUR · CURATED PRIVATE STAY`).
6. **3 ảnh bên phải ưu tiên không gian phòng, trải nghiệm nghỉ dưỡng/gia đình và villa** (`ov_king_1.jpg`, `09_dining_bar_lounge.jpg`, `03_beachfront_villa_exterior.jpg`) thay vì lặp ảnh toàn cảnh Hero.
7. **Build & Verification:** `npm run build --workspace @superez/web` PASS (`8.31s`), `39/39` unit tests PASS, Playwright KO/VI Desktop & Mobile `0` console errors, `overflowX: false`.

### Screenshots PA1 (`audit-evidence/acc-web-06/`)
- KO Desktop (`1440px`): [pa1_01_ko_desktop_1440.png](../../../audit-evidence/acc-web-06/pa1_01_ko_desktop_1440.png)
- VI Desktop (`1440px`): [pa1_02_vi_desktop_1440.png](../../../audit-evidence/acc-web-06/pa1_02_vi_desktop_1440.png)
- VI Mobile (`390px`): [pa1_03_vi_mobile_390.png](../../../audit-evidence/acc-web-06/pa1_03_vi_mobile_390.png)
- KO Mobile (`390px`): [pa1_04_ko_mobile_390.png](../../../audit-evidence/acc-web-06/pa1_04_ko_mobile_390.png)

**STATUS: READY_FOR_OWNER_UI_REVIEW**
