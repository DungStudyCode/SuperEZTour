# WEB-UX-17 — Da Nang Commerce Hub (PA4 — Hybrid Commerce Experience)

- **Task ID:** `WEB-UX-17`
- **Trạng thái:** `WEB-UX-17_COMMERCE_OVERVIEW_READY_FOR_OWNER_UI_UX_REVIEW`
- **Ngày hoàn tất:** `2026-12-13`
- **Route & Demo Localhost:** [`https://localhost:3443/destinations/da-nang/itinerary`](https://localhost:3443/destinations/da-nang/itinerary)
- **Phạm vi:** Customer Web (`apps/web/`), route Khám phá dịch vụ Đà Nẵng (`/destinations/da-nang/itinerary`). Không deploy Production, không commit/push, không mở Accommodation Wave 02, không thay đổi Backend/API/Database hay 7 Screen Discovery.

---

## 1. Tóm tắt kiến trúc & thành phần đã triển khai

Triển khai trực tiếp trải nghiệm **PA4 — Hybrid Commerce Experience** với kiến trúc tái sử dụng cho 10 điểm đến (`CommerceHub/`), kết nối 100% dữ liệu thực từ Shared Catalog canonical API:

1. **Shared Navbar (`DestinationHeader`)**: Giữ nguyên cấu trúc thương hiệu (Logo & Mascot chính thức, điểm đến Đà Nẵng, `Khám phá` / `Khám phá dịch vụ` active / `Blog`, Tài khoản, Chuyến đi, chuyển đổi KO/VI, nút Tư vấn).
2. **Compact Luxury Commerce Hero**:
   - Ảnh panorama Đà Nẵng sáng, rõ nét lấy từ Centralized Image Registry (`city-arrival-panorama`), không pinned scroll.
   - Chiều cao `256–302px` trên desktop (`1366`–`1920`), tiêu đề `Khám phá dịch vụ Đà Nẵng` / `다낭 여행 상품 둘러보기`, slogan chính thức `Tour riêng 100% · Không ghép đoàn.` / `100% 단독 투어 · 다른 팀과 합류 없이`.
   - Thanh tìm kiếm sản phẩm trực tiếp (lọc không dấu VI/KO theo dữ liệu canonical API) và 5 chip gợi ý nhanh dẫn tới danh mục thực tế.
3. **Signature Service Navigation (6 danh mục + Sticky Service Bar)**:
   - 6 thẻ ảnh full-bleed đồng nhất chiều cao (`01 Tour riêng`, `02 Lưu trú`, `03 Tour & Trải nghiệm`, `04 Golf`, `05 Vé & Voucher`, `06 Tiện ích`) kèm Signature SVG Icons (`CommerceHubIcons.jsx`), nhãn số `01`–`06` tương phản cao, viền Champagne Gold active và hover zoom mượt.
   - Khi cuộn qua Hero, tự động kích hoạt **Sticky Service Navigation** nhỏ gọn dưới Navbar có thêm nút **Tổng quan / 전체 보기** để quay lại Commerce Overview mà không cần cuộn về đầu trang.
4. **Commerce Overview (Trạng thái A)**:
   - **A. Signature Private Tours (50% Flagship + 50% 2 Tour bổ sung):** Hiển thị ngay trong viewport đầu tiên trên cả 6 khung hình. Flagship lấy trực tiếp từ canonical API (`tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d`: 5 ngày 4 đêm, 2–12 khách, giá động theo đơn vị & điều kiện nhóm 9–12 khách từ `marketPrice` + `formatCatalogPriceAmount`, 3 CTA: `Xem nhanh`, `Xem chi tiết`, `Thêm vào chuyến đi`). Bên phải là 2 tour riêng đang nhận tư vấn (`sig-tour-luxury-danang-poolvilla`, `sig-tour-family-danang-banahills`) và nút `Xem tất cả Tour riêng`.
   - **B. Signature Golf Collection:** Ưu tiên `ba-na-hills-golf-club` từ canonical API (18 hố, giá tham khảo `Từ 2.950.000 ₫ / người/lượt` không dùng tỷ giá hardcode, CTA `Xem nhanh`, `Xem chi tiết & chọn gói Golf`, `Xem tất cả Golf`).
   - **C. Recommended Itineraries:** Đặt cạnh Golf Collection, tái sử dụng 3 lịch trình editorial (`4N3Đ`, `3N2Đ`, `5N4Đ`) có chuyển đổi ngày, nhãn phân biệt rõ là lịch trình tham khảo (không hiển thị giá/booking) và hộp thoại xem chi tiết.
   - **D. Curated Service Collections:** Tách bạch rõ theo trạng thái nghiệp vụ thực:
     - Nhóm đang nhận tư vấn (`inquiry`): **Vé & Voucher** (`attraction-tickets`, `dining`, `spa-wellness`) và **Tiện ích du lịch** (`private-transport`, `local-guides`, eSIM, Fast Track).
     - Nhóm minh họa / chưa mở bán (`closed` / `illustrative`): **Lưu trú tuyển chọn** (dẫn vào Room Explorer TPMS) và **Tour trong ngày & Du thuyền minh họa**, tuyệt đối **0 nút đặt/thêm vào Chuyến đi**.
   - Bảo toàn `TripBuilderMorph`, `TravelStyleDiscovery`, `DaNangItineraryClosingCta` và `SharedFooter`.
5. **Category Explorer Foundation (Trạng thái B)**:
   - Chuyển đổi không reload giữa Overview và 6 Category Explorer qua URL query `?category=...` (`private-tours`, `accommodation`, `experiences`, `golf`, `tickets-vouchers`, `essentials`), hỗ trợ Browser Back/Forward và các legacy `#hash` deep link (`#private-packages`, `#accommodation`, `#daily-tours`, `#golf`, `#vouchers`, `#essentials`).
   - Tích hợp lại toàn bộ explorer thực hiện hành (`DaNangPrivatePackages`, `Accommodation3DScene` + TPMS grid, `DaNangDailyTours`, Golf canonical explorer, `DaNangVouchers`, `DaNangEssentials`).
6. **Quick Preview Drawer (`CommerceQuickPreviewDrawer.jsx`)**:
   - Lazy-load chi tiết canonical `GET /api/v1/catalog/products/:slug` chỉ khi mở drawer, hiển thị gallery thumbnail, thông tin thời lượng/số khách/giá, danh sách dịch vụ bao gồm & không bao gồm, lọc sạch thẻ HTML/nội dung nghiệm thu nội bộ (`sanitizeCustomerText`), tích hợp `Thêm vào chuyến đi` (gọi `checkProduct` → `createItem` → `saveItemToActiveTrip`) và `Tư vấn 1:1`, đóng bằng `Escape` hoặc backdrop.

---

## 2. Danh sách tệp thay đổi

| Tệp | Hành động | Mô tả |
|---|---|---|
| [`apps/web/src/features/destinations/components/DaNang/Commerce/DaNangCommerceHost.jsx`](../../../apps/web/src/features/destinations/components/DaNang/Commerce/DaNangCommerceHost.jsx) | Cập nhật | Export `useDaNangCommerce()` cung cấp `rawCatalogItems`, `catalogLoading`, `catalogError`, `retryCatalog` từ cùng luồng API canonical. |
| [`apps/web/src/features/destinations/components/CommerceHub/da-nang.commerce-hub.config.js`](../../../apps/web/src/features/destinations/components/CommerceHub/da-nang.commerce-hub.config.js) | Tạo mới | Cấu hình PA4 Commerce Hub Đà Nẵng, 6 danh mục, phân nhóm canonical API, định dạng giá/điều kiện chuẩn, tìm kiếm không dấu, `canAddProductToMyTrip`, `sanitizeCustomerText`. |
| [`apps/web/src/features/destinations/components/CommerceHub/CommerceHubIcons.jsx`](../../../apps/web/src/features/destinations/components/CommerceHub/CommerceHubIcons.jsx) | Tạo mới | Bộ Signature SVG Icons cho Tổng quan và 6 danh mục dịch vụ. |
| [`apps/web/src/features/destinations/components/CommerceHub/CommerceQuickPreviewDrawer.jsx`](../../../apps/web/src/features/destinations/components/CommerceHub/CommerceQuickPreviewDrawer.jsx) | Tạo mới | Quick Preview Drawer lazy-load canonical API + `ItineraryReferenceModal` cho lịch trình đề xuất editorial. |
| [`apps/web/src/features/destinations/components/CommerceHub/DestinationCommerceHub.jsx`](../../../apps/web/src/features/destinations/components/CommerceHub/DestinationCommerceHub.jsx) | Tạo mới | Component chính PA4 Hybrid Commerce Hub (Hero, Search, 6-Category Navigation, Sticky Nav, Overview A–D, 6 Category Explorer, GSAP transitions). |
| [`apps/web/src/features/destinations/components/CommerceHub/DestinationCommerceHub.css`](../../../apps/web/src/features/destinations/components/CommerceHub/DestinationCommerceHub.css) | Tạo mới | Hệ thống giao diện Luxury Travel Editorial (Warm Ivory, Midnight Navy, Champagne Gold, Brand Orange, `var(--font-primary)`), responsive 6 viewport. |
| [`apps/web/src/features/destinations/components/DaNang/DaNangItineraryPage.jsx`](../../../apps/web/src/features/destinations/components/DaNang/DaNangItineraryPage.jsx) | Cập nhật | Kết nối `<DestinationCommerceHub />` bên trong `<DaNangCommerceHost>`, giữ nguyên `DestinationHeader`, `SharedFooter` và `DaNangCommerceOverlay`. |

---

## 3. Kết quả xác minh kỹ thuật & nghiệp vụ

### 3.1. Kiểm thử Chrome thực tế trên 6 viewport (KO & VI)

Chạy kiểm thử trực tiếp tại `https://localhost:3443/destinations/da-nang/itinerary` trên Google Chrome:

| Viewport | `overflowX` | Chiều cao Hero | 6 thẻ đồng đều | Flagship trong viewport đầu | Ảnh lỗi | Nút Add-to-Trip trên mục Closed | Font tính toán |
|---|---:|---:|:---:|:---:|---:|---:|---|
| `1920×1080` | `0` | `302px` | PASS | PASS (`y=648px`) | `0` | `0` | `Times New Roman`, `Noto Serif KR` |
| `1536×864` | `0` | `260px` | PASS | PASS (`y=606px`) | `0` | `0` | `Times New Roman`, `Noto Serif KR` |
| `1440×900` | `0` | `260px` | PASS | PASS (`y=604px`) | `0` | `0` | `Times New Roman`, `Noto Serif KR` |
| `1366×768` | `0` | `256px` | PASS | PASS (`y=586px`) | `0` | `0` | `Times New Roman`, `Noto Serif KR` |
| `768×1024` | `0` | `237px` | PASS | PASS (`y=582px`) | `0` | `0` | `Times New Roman`, `Noto Serif KR` |
| `390×844` | `0` | `292px` | PASS | PASS (`y=638px`) | `0` | `0` | `Times New Roman`, `Noto Serif KR` |

- **Bilingual KO/VI:** Navbar active đúng `여행 상품 둘러보기` (KO) / `Khám phá dịch vụ` (VI); Hero title & slogan chuyển đổi tức thì không lỗi ký tự.
- **Sticky Service Navigation:** Xuất hiện mượt khi cuộn xuống khu vực Golf/Lịch trình (`stickyNavVisibleOnScroll: true`).
- **Quick Preview Drawer & Itinerary Modal:** Mở mượt, ảnh & nội dung sạch (đã khắc phục thẻ `<p>` thô và câu nghiệm thu nội bộ từ API), đóng đúng bằng `Escape` (`quickPreviewOpened: true`, `quickPreviewClosedOnEsc: true`, `itineraryModalOpened: true`).
- **My Trip Integration:** Đã sửa `canAddProductToMyTrip` không phụ thuộc trường `revision` ở list DTO (do `checkProduct()` tải chi tiết canonical khi bấm); click `Thêm vào chuyến đi` trên Flagship chuyển trạng thái sang `Đã thêm Chuyến đi` thành công.
- **Live Search:** Gõ `Golf` trả về đúng 6 sản phẩm Golf Đà Nẵng tức thì (`liveSearchGolfCount: 6`).
- **Category Explorer & History:** Chuyển đủ 6/6 danh mục không reload (`?category=private-tours` → `accommodation` → `experiences` → `golf` → `tickets-vouchers` → `essentials`), Browser Back quay đúng về `tickets-vouchers`, bấm `Quay lại Tổng quan` trả về `overview`, deep link cũ `#accommodation` mở đúng `accommodation` Category Explorer.
- **Shared Footer & Runtime Hygiene:** `hasSharedFooter: true`, `0` `pageErrors`, `0` failed media/assets.

### 3.2. Kiểm thử tự động & Production Build

- **Unit Tests:** `node --test apps/web/src/features/destinations/data/media/da-nang.media.test.js apps/web/src/features/destinations/data/destinationRoutes.test.js` → **7/7 PASS** (`200ms`).
- **Production Build:** `npm --workspace @superez/web run build` → **PASS** (`✓ built in 13.67s`, 0 lỗi).

---

## 4. Điểm lưu ý & phạm vi chưa mở

- **Trạng thái dữ liệu bán hàng hiện tại của Catalog Đà Nẵng:** Hệ thống hiện có 2 sản phẩm `open` có giá công khai (`tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d` và `ba-na-hills-golf-club`), 11 sản phẩm `inquiry` (nhận tư vấn) và 29 hồ sơ `closed` / `illustrative` (gồm nhóm Lưu trú và Tour trong ngày/Du thuyền). Commerce Hub tôn trọng hoàn toàn trạng thái từ API mà không bịa thêm sản phẩm hoặc mở khóa nút đặt trên mục chưa mở bán.
- **Accommodation Wave 02:** Giữ trạng thái khóa theo chỉ đạo Product Owner; phần Lưu trú kết nối tới Explorer & Room Explorer hiện hữu.
- **Phạm vi điểm đến:** Foundation `CommerceHub` sẵn sàng mở rộng cho 10 điểm đến, hiện chỉ kích hoạt trên Đà Nẵng trong phạm vi `WEB-UX-17`.
