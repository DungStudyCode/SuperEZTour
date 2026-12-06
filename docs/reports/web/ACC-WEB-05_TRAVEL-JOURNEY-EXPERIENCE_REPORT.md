# ACC-WEB-05 — Signature Accommodation: Travel Journey Experience Report

- **Task ID:** `ACC-WEB-05`
- **Owner / Role:** `WEB_AGENT`
- **Date:** 2026-12-06
- **Status:** `READY_FOR_OWNER_SECTION_REVIEW`
- **Test Property:** Hyatt Regency Danang Resort and Spa (`d0accea5-0e38-46b6-bae3-53205d61f02c`, `rev #43`, Draft / Closed)
- **Demo URLs (Local Unified Runtime):**
  - KO: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko`
  - VI: `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi`

---

## 1. Scope & 8-Section Architecture Implemented

Chuyển đổi toàn bộ Accommodation Customer PDP (dùng chung cho Protected Preview và Public PDP tương lai) từ bố cục tìm/đặt phòng kiểu OTA sang trải nghiệm **8 section Travel Journey Experience** mang bản sắc Super EZ Tour, generic cho mọi cơ sở lưu trú trên 10 điểm đến (không hardcode Hyatt):

1. **Header & Gallery:** Kế thừa toàn bộ main Super EZ Tour Navbar + Footer, Protected Preview banner nằm phía trên Navbar, gallery ảnh lớn toàn chiều rộng + album/video.
2. **Signature Overview (`#pdp-overview`):** Bố cục editorial cao cấp kèm điểm nổi bật, nhóm khách phù hợp (`deriveTravelerFits` từ dữ liệu thật) và collage 3 ảnh không gian nghỉ dưỡng từ `product.media`.
3. **Facilities & Experiences (`#pdp-amenities`):** Phân nhóm 6 danh mục tiện ích, ưu tiên tiện ích nổi bật, điều kiện sử dụng và mở rộng tốt cho 30–50 mục.
4. **Accommodation Collection (`#pdp-rooms`):**
   - Showcase 4 thẻ bộ sưu tập trực quan (`Room`, `Suite`, `Residence`, `Villa`) chỉ dùng ảnh phòng thật thuộc đúng nhóm (tuyệt đối không dùng ảnh cơ sở thay thế).
   - Một thanh **Stay Configuration** duy nhất + tìm kiếm + lọc nhiều phòng ngủ.
   - Room Detail Modal rộng rãi + Sticky Journey Selection card (desktop) / Mobile bottom bar với CTA định hướng hành trình (*"Thêm lưu trú vào hành trình / 내 여행에 이 숙소 담기"*).
5. **Location & Discovery (`#pdp-location`):** Section vị trí riêng biệt hiển thị địa chỉ, khu vực, giờ nhận/trả phòng; tự động hiển thị bản đồ OpenStreetMap khi DTO có tọa độ `latitude/longitude`, hoặc thông báo trung thực khi Backend DTO chưa truyền tọa độ.
6. **Policies & FAQ (`#pdp-policies`):** Chính sách lưu trú có cấu trúc + accordion Policy & FAQ.
7. **Complete Your Journey (`#pdp-cross-sell`):** Kết nối `AdminAccommodationPreview` với Shared Commerce Catalog (`useCatalog(catalogPaths.products({ destination }))`) để hiển thị các dịch vụ bổ trợ thật của cùng điểm đến (eSIM, hướng dẫn viên tiếng Hàn, đón tiễn sân bay, spa, fast-track...).
8. **Super EZ Consultation (`#pdp-consultation`):** Tái sử dụng `SignatureConciergeCta` với chế độ preview-safe (không tạo Lead thật trong Protected Preview).

---

## 2. Modified Files

- [`apps/web/src/pages/Marketplace/AdminAccommodationPreview.jsx`](../../../apps/web/src/pages/Marketplace/AdminAccommodationPreview.jsx) — Nối `destinationCatalog` thật từ Shared Commerce Catalog và truyền `relatedPath` vào `ProductDetailFoundation` cho Section 07.
- [`apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx`](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.jsx) — Hoàn thiện 8-section Travel Journey Experience, 4-card Collection Showcase, Editorial Collage, Dedicated Location Section, Consultation preview-safe guard và sửa import `Calendar`.
- [`apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css`](../../../apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css) — Styling responsive cho toàn bộ các section mới (`1440px` / `768px` / `390px`).

---

## 3. Verification Summary

- **Production Build:** `npm run build --workspace @superez/web` — **PASS** (`✓ built in 8.31s`, `0` errors).
- **Unit Tests:** `npm test --workspace @superez/web` — **PASS** (`39/39` tests).
- **Live Browser Verification (Playwright MCP on `http://localhost:3000`):**
  - **KO & VI Desktop (`1440x900`):** Cả 8 section hiển thị đầy đủ, `0` console errors, `0` broken images, `overflowX: false`, Navbar + Footer giữ nguyên.
  - **Interactive Flows:** Click thẻ Collection (`Suite`) chuyển đúng danh sách hạng phòng Suite; mở Room Detail Modal hiển thị chi tiết phòng sạch; Section 07 hiển thị dịch vụ thật của Đà Nẵng; Consultation CTA không tạo Lead thật.
  - **Responsive:** Tablet (`768x1024`, `overflowX: false`) và Mobile (`390x844`, `overflowX: false`, `mobileStickyBar: true`).
- **Evidence Screenshots (`audit-evidence/acc-web-05/`):**
  - `01_ko_desktop_1440_full.png` · `02_ko_header_gallery.png` · `03_ko_overview.png` · `04_ko_collection_rooms.png` · `05_ko_location_policies.png` · `06_ko_complete_journey.png` · `07_ko_consultation.png`
  - `08_vi_desktop_1440_full.png` · `09_vi_tablet_768.png` · `10_vi_mobile_390.png`

---

## 4. Data Gaps & Integration Gaps (For `WEB_LEAD` & `ADMIN_LEAD`)

### A. Backend / DTO Gaps (Wave 01 Preview)
1. **Missing Coordinates in Preview DTO:** `readAccommodationPreview` chưa trả `property.latitude` / `property.longitude` dù đã lưu `16.0149, 108.2627` trong Admin DB → Section 05 phải hiển thị placeholder trung thực thay vì map pin thực.
2. **Missing Amenity Icon Metadata:** `readAccommodationPreview` chưa trả `amenities[].icon` → tiện ích rơi về icon mặc định.
3. **Missing Localized KO Address/District:** `property.address` và `property.district` chưa có trường KO riêng (`addressKo`, `districtKo`) → trang KO fallback về địa chỉ tiếng Việt.

### B. Real-World Content Gaps (Hyatt Draft `rev #43`)
4. **Room Media Coverage (8/22):** 14/22 hạng phòng chưa có ảnh riêng đúng hạng phòng (cần ảnh bản quyền / Hyatt Media Kit; hiện giữ đúng quy tắc không lấy ảnh cơ sở thay thế).
5. **Unverified Child Capacity (15/22):** 15 hạng Suite/Residence/Villa đang có `maxChildren: 0` chưa xác minh (cần cờ `capacityVerified` hoặc dữ liệu xác nhận từ Admin).
6. **Multi-Bedroom Structured Data (10/22):** 10 hạng Residence/Villa nhiều phòng ngủ chưa có cấu trúc `bedrooms[]` chi tiết từng phòng ngủ.

### C. Out-of-Scope / Wave 02 Integration Gaps (`Wave 02 LOCKED · Production NO-GO`)
7. **Public Accommodation Projection & Media Whitelist:** `GET /api/v1/catalog/products/:slug` và `GET /api/v1/catalog/media/:key` cho Accommodation chưa mở public.
8. **Wave 02 Commerce & Trip Builder:** Rate plans/giá động, lưu trữ Trip Builder xuyên trang, và API tiếp nhận Lead tư vấn lưu trú thật vẫn thuộc Wave 02.

---

**STATUS: READY_FOR_OWNER_SECTION_REVIEW**
