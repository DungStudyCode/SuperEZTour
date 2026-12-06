# ACC-WEB-07 — Section 03: Signature Experience & Facilities (PA3 Hybrid) Report

- **Task ID:** `ACC-WEB-07` (`ACC-WEB — Signature Experience & Facilities`)
- **Owner / Role:** `WEB_AGENT`
- **Date:** 2026-12-06
- **Status:** `READY_FOR_OWNER_UI_UX_REVIEW`
- **Test Property:** Hyatt Regency Danang Resort and Spa (`d0accea5-0e38-46b6-bae3-53205d61f02c`, `rev #43`, Draft / Closed)
- **Demo URLs (Localhost):**
  - KO: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko`
  - VI: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi`

---

## 1. PA3 Hybrid Architecture Implemented (Section 03 Only)

Redesign toàn bộ Section 03 đồng nhất với PA1 Luxury Editorial ở Section 02, render động từ dữ liệu sản phẩm thật (không hardcode Hyatt, không đụng Section 01, 02, 04–08 hay Private Tour):

1. **Lớp 1 — Signature Experiences (Editorial Photo Showcase):**
   - Ưu tiên các trải nghiệm nổi bật có ảnh thật khớp ngữ cảnh từ `product.media` (Hồ bơi, Bãi biển, Spa, Ẩm thực, Gia đình); tuyệt đối không gán ảnh sai ngữ cảnh (ví dụ `Camp Hyatt` chưa có ảnh kids club riêng nên không bị gán ảnh khác, nằm gọn ở Facilities Directory).
   - Trên dữ liệu Hyatt `rev #43`, tự động trình bày 4 trải nghiệm khớp ảnh thật: **Hồ bơi ngoài trời** (`06_tropical_courtyard_pool.jpg`), **Bãi biển riêng Non Nước** (`04_resort_beach_panorama.jpg`), **VIE Spa** (`08_vie_spa_outdoor_tub.jpg`), **Osteria al Mare** (`11_osteria_al_mare_dining.jpg`).
2. **Lớp 2 — Facilities Directory (Compact, Không Trùng Lặp):**
   - Bỏ hoàn toàn lưới card nền kem, border dày và pill badge cồng kềnh; thay bằng bố cục 2 cột hairline tinh gọn, dễ tra cứu.
   - Chế độ mặc định (`Tất cả`) hiển thị đúng 10 tiện ích còn lại không trùng với 4 Signature Experiences phía trên (`4 + 10 = 14/14`, `overlap: 0`), giữ thanh lọc 6 nhóm và nút mở rộng (`+2`).
   - **Hệ thống Semantic SVG Line Icons riêng (`SemanticFacilitySvg`):** Thay toàn bộ icon sparkle lặp lại bằng 12+ SVG nét mảnh đồng nhất (`1.45px`, Champagne Gold `#B89352`) theo ngữ nghĩa từng tiện ích (Wi-Fi, Pool, Beach, Spa, Gym/Tennis, Dining, Lounge, Kids Club, Baby Crib, Airport Transfer, Luggage/Shower, Wheelchair).
   - **Phân biệt điều kiện sử dụng bằng typography tinh tế:** `Miễn phí` (`#2B6D54`), `Có tính phí` (`#9E6B2C`), `Theo gói giá` (`#365C82`), `Theo yêu cầu` (`#6B7B8C`).

---

## 2. Modified Files

- [`apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx`](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx)
- [`apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css`](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css)

---

## 3. Verification & Screenshots

- **Build & Unit Tests:** `npm run build --workspace @superez/web` **PASS** (`✓ built in 8.48s`); `npm test --workspace @superez/web` **PASS** (`39/39`).
- **Playwright Live Verification:** `0` console errors, `0` broken images, `overflowX: false` trên Desktop (`1440px`), Tablet (`768px`), Mobile (`390px`), đồng bộ KO/VI; kiểm tra đủ 14/14 tiện ích, lọc nhóm `Dining (4)`, mở rộng `+2`, `overlap: []`, `uniqueDirSvgs: 10/10`.
- **Screenshots (`audit-evidence/acc-web-07/`):**
  - KO Desktop (`1440px`): [01_ko_s03_desktop_1440.png](../../../audit-evidence/acc-web-07/01_ko_s03_desktop_1440.png)
  - VI Desktop (`1440px`): [02_vi_s03_desktop_1440.png](../../../audit-evidence/acc-web-07/02_vi_s03_desktop_1440.png)
  - VI Tablet (`768px`): [03_vi_s03_tablet_768.png](../../../audit-evidence/acc-web-07/03_vi_s03_tablet_768.png)
  - VI Mobile (`390px`): [04_vi_s03_mobile_390.png](../../../audit-evidence/acc-web-07/04_vi_s03_mobile_390.png)

---

## 4. Dependencies & Handoff cho `ADMIN_LEAD`

1. **`amenities[].icon` trong `readAccommodationPreview` & Public Projection:** Hiện Backend trả `icon: null` cho cả 14 tiện ích; UI đang suy diễn an toàn bằng `SemanticFacilitySvg` theo tên/nhóm, nhưng cần Backend xuất trực tiếp mã `icon` đã lưu trong Admin để đảm bảo tất định trên mọi cơ sở lưu trú.
2. **`amenities[].mediaId` (hoặc `amenities[].imageUrl`):** Cho phép Admin gắn trực tiếp ảnh đại diện cho các tiện ích nổi bật (`featured: true`) như Camp Hyatt, VIE Spa, Osteria al Mare để Layer 1 Signature Experiences hiển thị ảnh chính xác 100% mà không phụ thuộc vào đối chiếu tên file.

---

**STATUS: READY_FOR_OWNER_UI_UX_REVIEW**


---

## 5. PA3 Refinement — Interactive Signature Experience Gallery

### Các tinh chỉnh đã hoàn thiện (chỉ cụm Signature Experiences trong Section 03; bảo toàn Facilities Directory, các section khác và G1 Shared Media Foundation)
1. **Interactive Signature Experience Gallery:** Thay cụm 4 card tĩnh bằng gallery tương tác:
   - **Desktop:** Ảnh lớn bên trái (`aspect-ratio: 16 / 10`), nội dung editorial bên phải (nhóm tiện ích · điều kiện sử dụng · tên trải nghiệm · mô tả đầy đủ · bộ đếm `01 / 07` · nút điều hướng Prev/Next), thanh thumbnail điều hướng phía dưới.
   - **Mobile:** Bố cục dọc (`aspect-ratio: 4 / 3`), hỗ trợ vuốt cảm ứng (touch swipe) và thanh thumbnail cuộn ngang mượt (`scroll-snap-type: x proximity`).
2. **Không autoplay, không layout shift:** Đã xác minh chiều cao khung sân khấu giữ cố định `484px` (`h0 = h1 = h2 = 484`, `zeroLayoutShift: true`) khi chuyển đổi giữa các trải nghiệm; tôn trọng `prefers-reduced-motion` và hỗ trợ điều hướng bàn phím `ArrowLeft` / `ArrowRight`.
3. **Render động không giới hạn cứng 4 mục, tuân thủ PO-D08:** Tự động khớp toàn bộ tiện ích có ảnh thật đúng ngữ cảnh trong `product.media` (ưu tiên `amenity.mediaId` khi có trong DTO tương lai; tuyệt đối không gán ảnh sai nội dung). Trên Hyatt `rev #43` hiển thị **7 trải nghiệm khớp ảnh thật** (Hồ bơi ngoài trời, Bãi biển riêng Non Nước, VIE Spa, Osteria al Mare, Vive Océane Beach Club, Regency Club Lounge, Gym 24/7 & Sân Tennis) + **7 tiện ích còn lại** ở Facilities Directory (`7 + 7 = 14/14`, lọc nhóm phủ đủ toàn bộ 14 tiện ích).
4. **Build & Tests:** `galleryOrder.test.js` `5/5` PASS, `@superez/web` tests `39/39` PASS, `vite build` PASS (`9.56s`), `0` console errors, `overflowX: false`.

### Screenshots PA3 Gallery (`audit-evidence/acc-web-07/`)
- KO Desktop (`1440px`): [pa3_gallery_01_ko_desktop_1440.png](../../../audit-evidence/acc-web-07/pa3_gallery_01_ko_desktop_1440.png)
- VI Desktop (`1440px`): [pa3_gallery_02_vi_desktop_1440.png](../../../audit-evidence/acc-web-07/pa3_gallery_02_vi_desktop_1440.png)
- VI Mobile (`390px`): [pa3_gallery_03_vi_mobile_390.png](../../../audit-evidence/acc-web-07/pa3_gallery_03_vi_mobile_390.png)
- KO Mobile (`390px`): [pa3_gallery_04_ko_mobile_390.png](../../../audit-evidence/acc-web-07/pa3_gallery_04_ko_mobile_390.png)

**STATUS: READY_FOR_OWNER_UI_UX_REVIEW**
