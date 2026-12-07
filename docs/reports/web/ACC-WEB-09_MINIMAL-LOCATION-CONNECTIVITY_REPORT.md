# ACC-WEB-09 — Section 05: Minimal Location & Connectivity (PA1)

- **Task ID:** `ACC-WEB-09`
- **Owner:** `WEB_AGENT` (Full Development Ownership — PO Directive 2026-12-06)
- **Status:** `REVIEW` (`READY_FOR_OWNER_ACCEPTANCE`)
- **Date:** `2026-12-06`
- **Gates:** Wave 02 LOCKED · Production NO-GO · `DATA-UNIFICATION-01` protected · Hyatt kept `Draft/Closed`

---

## 1. Tóm tắt triển khai

1. **Admin / API / Contract (Additive, 0 SQL migration mới — tương thích ngược 100%):**
   - `packages/contracts/accommodation/v1/customer.d.ts`: bổ sung kiểu `AccommodationCoordinates`, `AccommodationNearbyPlace` (`category`, `distanceKm`, `travelMinutes`, `travelMode`, `coordinates`) và các trường tùy chọn `coordinates`, `nearbyPlaces` trên `AccommodationCustomerProperty`.
   - `apps/api/src/modules/admin/accommodation.ts`: mở rộng `accommodationSchema.profile` (tùy chọn `districtKo`, `addressKo`, `nearbyPlaces` tối đa 20 mục) và kiểm tra tính hợp lệ cặp `latitude`/`longitude` của từng địa điểm lân cận khi lưu.
   - `apps/api/src/modules/admin/catalog-drafts.ts`: `readAccommodationPreview` xuất `coordinates`, `latitude`, `longitude`, `nearbyPlaces` cùng `address`/`district` song ngữ `{ ko, vi }` vào Customer Projection DTO.
   - `apps/admin/src/features/products/accommodation/{AccommodationModules.tsx,AccommodationWorkspace.tsx,AccommodationWorkspace.module.css}`: bổ sung ô `Khu vực (KO)`, `Địa chỉ chi tiết (KO)` và trình quản lý **Địa điểm lân cận & kết nối** (tên VI/KO, phân loại, khoảng cách km, thời gian phút, phương thức ô tô/đi bộ, tọa độ tùy chọn).
   - Lưu dữ liệu vị trí & 5 địa điểm lân cận xác thực cho Hyatt Regency Danang (`rev #50`, giữ nguyên `Draft/Closed` & 22 UUID phòng) qua Admin Portal.

2. **Customer UI — Section 05 PA1 Minimal Location & Connectivity:**
   - `apps/web/src/features/commerce/product-detail/accommodation/AccommodationLocationMap.jsx`: tái sử dụng `maplibre-gl` hiện có theo bản đồ 2D phẳng tối giản (không 3D, không nghiêng camera, không animation phức tạp, tôn trọng `prefers-reduced-motion`), dùng nền bản đồ sáng Esri nhẹ, marker khách sạn Navy + Champagne Gold nổi bật, marker số cho các địa điểm lân cận có tọa độ, hỗ trợ zoom/pan, chọn điểm để focus và nút `Vị trí khách sạn / 숙소 위치`, kèm fallback thanh lịch khi thiếu tọa độ/WebGL (không còn thông báo kỹ thuật Backend/DTO).
   - `apps/web/src/features/commerce/product-detail/accommodation/{AccommodationExperience.jsx,AccommodationExperience.css,accommodationDataAdapter.js}`:
     - Eyebrow: `VỊ TRÍ & KẾT NỐI` (VI) / `LOCATION & CONNECTIVITY` (KO), bỏ số thứ tự section.
     - Desktop: bố cục 2 cột trái 40% (thông tin, khu vực, tên khách sạn, địa chỉ, danh sách địa điểm lân cận, nút `Chỉ đường Google Maps / Google 지도 길찾기`) / phải 60% (MapLibre).
     - Chỉ hiển thị khoảng cách/thời gian di chuyển khi có dữ liệu xác thực từ Admin/API; không hardcode dữ liệu Hyatt trong source.
     - Bỏ giờ check-in/check-out khỏi Section 05; giữ hiển thị rõ ràng tại Section 06 (`Nhận phòng từ 15:00 · Trả phòng trước 11:00`).
     - Responsive Desktop (`1440px`), Tablet (`768px`), Mobile (`390px`) với `overflowX: false`.

---

## 2. Kết quả kiểm thử & bằng chứng trực quan

- `npm run build:web`: **PASS** (`vite build` sạch, đóng gói sẵn `maplibre-gl-worker`).
- `npm run test --workspace @superez/web`: **PASS (39/39)**.
- `npm run typecheck --workspace @superez/api`: **PASS**.
- `node --test apps/api/tests/unit/accommodation.test.ts`: **PASS (7/7)** — gồm 2 test mới kiểm chứng projection `coordinates`/`nearbyPlaces`/`districtKo`/`addressKo` và chặn tọa độ lân cận thiếu.
- `npm run build --workspace @superez/admin`: **PASS (`tsc --noEmit && vite build`)**.
- Kiểm tra trình duyệt trực tiếp trên `http://localhost:3000/` (**0 console errors**, `overflowX: false`, bảo toàn Section 01–04 & Shared Commerce):
  - VI Desktop 1440px: `audit-evidence/acc-web-09/01_vi_s05_desktop_1440.png`
  - KO Desktop 1440px: `audit-evidence/acc-web-09/02_ko_s05_desktop_1440.png`
  - Chọn địa điểm lân cận & pan bản đồ: `audit-evidence/acc-web-09/02_vi_s05_nearby_selected.png`
  - Section 06 Check-in/Check-out: `audit-evidence/acc-web-09/04_vi_s06_checkin_desktop.png`
  - KO Tablet 768px: `audit-evidence/acc-web-09/05_ko_s05_tablet_768.png`
  - VI Mobile 390px: `audit-evidence/acc-web-09/06_vi_s05_mobile_390.png`

---

## 3. Demo localhost nghiệm thu

- **Customer Preview (VI):** `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi#pdp-location`
- **Customer Preview (KO):** `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko#pdp-location`
- **Admin Editor (quản lý địa chỉ KO/VI, tọa độ & địa điểm lân cận):** `http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c`

---

## 4. Cập nhật: Google Maps Replacement (2026-12-06)

- **Phạm vi thay đổi:** Chỉ thay thế bản đồ trong `apps/web/src/features/commerce/product-detail/accommodation/AccommodationLocationMap.jsx` (cùng rule `.sig-s05-map-iframe` trong `AccommodationExperience.css` và khai báo mẫu `VITE_GOOGLE_MAPS_API_KEY=` trong `apps/web/.env.example`). Giữ nguyên toàn bộ bố cục 40/60, danh sách địa điểm lân cận, Section 01–04, Section 06, Backend, Database và Contracts.
- **Kiến trúc Google Maps 2 chế độ (tự động nâng cấp khi có API Key):**
  1. **Google Maps JavaScript API (khi cấu hình `VITE_GOOGLE_MAPS_API_KEY`):** giao diện roadmap hiện đại mặc định (`mapTypeId: 'roadmap'`), marker khách sạn nổi bật + toàn bộ marker địa điểm lân cận đánh số đồng thời trên bản đồ, zoom/pan, click marker hoặc danh sách để focus, nút `Vị trí khách sạn / 숙소 위치` và `Chỉ đường Google Maps / Google 지도 길찾기`.
  2. **Google Maps Embed chính thức (khi chưa có `VITE_GOOGLE_MAPS_API_KEY` hoặc lỗi billing/auth):** hiển thị Google Maps chính thức (`maps.google.com/maps?q=...&hl=ko|vi&output=embed`) với zoom/pan, tự động focus bản đồ sang tọa độ địa điểm lân cận khi người dùng chọn trong danh sách bên trái, và quay về khách sạn qua nút `Vị trí khách sạn / 숙소 위치`.
- **Trạng thái API Key hiện tại (cần Product Owner cấu hình nếu muốn bật đa marker đồng thời):**
  - Đã kiểm tra toàn repo (`.env`, `apps/web/.env*`, `package.json`): dự án **chưa có** `VITE_GOOGLE_MAPS_API_KEY` và **chưa bật** Google Maps JavaScript API / Billing. Không tự kích hoạt dịch vụ trả phí.
  - Để kích hoạt đầy đủ đa marker đồng thời (marker khách sạn + tất cả marker địa điểm lân cận cùng lúc), Product Owner chỉ cần cấu hình `VITE_GOOGLE_MAPS_API_KEY=<key>` (đã bật Maps JavaScript API + giới hạn HTTP referrer) trong `apps/web/.env.development.local` (hoặc biến môi trường build khi phát hành).
- **Xác minh sau thay thế:**
  - `npm run build:web`: **PASS (`8.11s`)**
  - `npm run test --workspace @superez/web`: **PASS (39/39)**
  - Kiểm tra Chrome trực quan KO/VI (**0 console errors**, `overflowX: false`):
    - VI Desktop 1440px (Google Maps): `audit-evidence/acc-web-09/07_vi_s05_gmaps_desktop_1440.png`
    - VI Desktop chọn địa điểm lân cận (focus Ngũ Hành Sơn): `audit-evidence/acc-web-09/08_vi_s05_gmaps_nearby_selected.png`
    - KO Desktop 1440px (Google Maps tiếng Hàn): `audit-evidence/acc-web-09/09_ko_s05_gmaps_desktop_1440.png`

---

## 5. Cập nhật: Smooth Cinematic Map Transition (2026-12-06)

- **Triển khai:**
  - `apps/web/src/features/commerce/product-detail/accommodation/googleMapCamera.js`: bộ điều khiển camera mượt cho Google Maps Camera API (`map.moveCamera`) với:
    - Khoảng cách gần (`<= 2.5 km`): pan mượt trực tiếp (`850 ms`, `easeInOutCubic`).
    - Khoảng cách xa (`> 2.5 km`): zoom-out nhẹ theo cung `sin(πt)` → di chuyển camera → zoom-in vào điểm đến (`1050–1450 ms`).
    - Hủy animation cũ tức thì (`cancelAnimationFrame`) khi nhấn liên tục nhiều địa điểm và tiếp tục từ tọa độ/zoom thực tế hiện tại của camera.
    - Tôn trọng `prefers-reduced-motion` (snap 1 frame `0 ms`).
  - `apps/web/src/features/commerce/product-detail/accommodation/AccommodationLocationMap.jsx`:
    - Khởi tạo **duy nhất 1 Google Maps JS API instance** cho toàn bộ vòng đời Section 05; tách riêng effect đồng bộ marker và effect chuyển động camera để không bao giờ remount/reload.
    - Nút `Vị trí khách sạn / 숙소 위치` và click marker khách sạn dùng chung cơ chế chuyển động camera qua `recenterNonce`.
    - Chế độ fallback khi thiếu `VITE_GOOGLE_MAPS_API_KEY` cố định 1 iframe tĩnh không đổi `key`/`src` khi nhấn chọn địa điểm (`sameDomNode: true`, `sameSrc: true`, 0 nhấp nháy).
  - `apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.css`: hiệu ứng scale nhẹ (`1.18x`) + nhãn tên địa điểm cho marker đang chọn.
- **Kiểm thử:**
  - `node --test apps/web/src/features/commerce/product-detail/accommodation/googleMapCamera.test.js`: **PASS (4/4)** (gần, xa, nhấn liên tục hủy animation cũ, `prefers-reduced-motion`).
  - `npm run test --workspace @superez/web`: **PASS (39/39)**.
  - `npm run build:web`: **PASS (`7.79s`)**.
  - Chrome localhost: xác nhận `sameDomNode: true`, `sameSrc: true`, `0 console errors`, `overflowX: false`.
- **Điều kiện quay video nghiệm thu trực tiếp Desktop/Mobile:**
  - `VITE_GOOGLE_MAPS_API_KEY` hiện **chưa được cấu hình** trong `.env` / `apps/web/.env.development.local` (chưa bật Google Maps JavaScript API & Billing). Do Google Maps Camera API (`google.maps.Map` + `moveCamera`) yêu cầu API Key hợp lệ để khởi chạy trên trình duyệt thật, việc quay video chuyển động mượt trên Google Maps JS API đang chờ Product Owner cấu hình `VITE_GOOGLE_MAPS_API_KEY`. Ngay sau khi có key, có thể quay video Desktop/Mobile trực tiếp trên `http://localhost:3000/` mà không cần sửa code.

---

## 6. Cập nhật: Free Modern Map Replacement — MapLibre + OpenFreeMap (2026-12-06)

- **Chuyển đổi bản đồ miễn phí (0 API Key, 0 dịch vụ trả phí):**
  - Loại bỏ hoàn toàn Google Maps iframe, logic API Key (`googleMapCamera.js`, `googleMapCamera.test.js`, biến mẫu `VITE_GOOGLE_MAPS_API_KEY` khỏi `.env.example`) trong Section 05.
  - Thay bằng **MapLibre GL + OpenFreeMap** trong `apps/web/src/features/commerce/product-detail/accommodation/AccommodationLocationMap.jsx`, giữ nguyên 100% bố cục 40/60, dữ liệu Admin/API, KO/VI, Section 01–04, Section 06, Backend, Database và Contracts.
- **So sánh trực tiếp 3 style OpenFreeMap (cùng tọa độ `16.0149, 108.2627`, kích thước `1440×900`, zoom `13.8`):**
  1. `https://tiles.openfreemap.org/styles/liberty` (`audit-evidence/acc-web-09/compare_01_liberty.png`): màu nước xanh dương đậm hơn Google Maps hiện tại.
  2. `https://tiles.openfreemap.org/styles/bright` (`audit-evidence/acc-web-09/compare_02_bright.png`): **PHƯƠNG ÁN ĐƯỢC CHỌN** — màu biển xanh sáng tự nhiên, đường trục vàng nhạt, đường nội đô trắng sạch, công viên xanh mát, nhãn đường/khu vực rõ nét và gần Google Maps hiện đại nhất.
  3. `https://tiles.openfreemap.org/styles/positron` (`audit-evidence/acc-web-09/compare_03_positron.png`): đơn sắc xám nhạt, thiếu phân tách màu biển/công viên/đường trục.
  - Đã tinh chỉnh nhẹ các layer vector của `bright` khi `style.load` (màu nước `#A3D9F5`, công viên `#CBEAD0`, công trình `#E9E6E0`, viền chữ halo trắng `0.94`) và giữ nguyên attribution bắt buộc (`MapLibre | OpenFreeMap © OpenMapTiles Data from OpenStreetMap`) cùng fallback khi tải tiles lỗi.
- **Chuyển động camera thực tế trên 1 MapLibre instance duy nhất:**
  - `map.stop()` hủy tức thì animation cũ khi nhấn liên tục nhiều địa điểm, tiếp tục từ vị trí camera thực tế hiện tại.
  - Khoảng cách gần (`<= 2.5 km`): `map.easeTo()` (`900 ms`, `easeInOutCubic`).
  - Khoảng cách xa (`> 2.5 km`): `map.flyTo()` (`1050–1450 ms`, `curve: 1.35`, `easeInOutCubic`, zoom out → lướt → zoom in tự nhiên).
  - Tôn trọng `prefers-reduced-motion` (`map.jumpTo()`).
  - Nút `Vị trí khách sạn / 숙소 위치` và click marker khách sạn dùng chung cơ chế chuyển động camera.
- **Xác minh thực tế trên Chrome Desktop & Mobile:**
  - `npm run build:web`: **PASS (`7.52s`)** · `npm run test --workspace @superez/web`: **PASS (39/39)**.
  - Desktop `1280×720` (VI) & Mobile `390×844` (KO): `sameCanvasInstance: true` (0 reload/remount/flicker), `hasAttribution: true`, `overflowX: false`, `0 pageErrors` / `0 console errors`.
  - **Bằng chứng hình ảnh & video chuyển động:**
    - So sánh 3 style: `audit-evidence/acc-web-09/compare_01_liberty.png`, `compare_02_bright.png`, `compare_03_positron.png`
    - Bản cuối (`bright` tinh chỉnh) VI/KO: `audit-evidence/acc-web-09/final_bright_vi_desktop.png`, `final_bright_ko_desktop.png`
    - Video chuyển động Desktop (VI): `audit-evidence/acc-web-09/demo_s05_camera_desktop.webm`
    - Video chuyển động Mobile (KO): `audit-evidence/acc-web-09/demo_s05_camera_mobile.webm`
