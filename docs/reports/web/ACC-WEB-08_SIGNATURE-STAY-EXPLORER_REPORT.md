# ACC-WEB-08 — Section 04: PA3 Signature Stay Explorer Report

- **Task ID:** `ACC-WEB-08`
- **Owner / Role:** `WEB_AGENT`
- **Date:** 2026-12-06
- **Status:** `READY_FOR_OWNER_REVIEW_WITH_MEDIA_PARTIAL` (`22/22` hạng phòng có Reference Price KRW trên Admin & Protected Preview · `18/22` hạng phòng có ảnh riêng PO-D08 · `4/22` Suite đặc thù chờ Hyatt Media Kit)
- **Test Property:** Hyatt Regency Danang Resort and Spa (`d0accea5-0e38-46b6-bae3-53205d61f02c`, `rev #48`, `Draft / Sales Closed`, 22 rooms)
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

## 4. Hyatt 22-Room Content & Media Completion (`rev #43` → `rev #47` · `PARTIAL 18/22`)

Đã cập nhật trực tiếp qua Admin Media Upload API (`POST /api/v1/admin/catalog/media`) và Admin Draft API (`PATCH /api/v1/admin/catalog/accommodation/drafts/d0accea5-0e38-46b6-bae3-53205d61f02c`), giữ nguyên `Draft / Sales Closed`, 22 Room UUIDs và `DATA-UNIFICATION-01` (**0 hardcode** ảnh hay giá trong Customer Renderer):

1. **Làm sạch 22/22 mô tả khách hàng (KO & VI):** Xóa toàn bộ ghi chú kiểm thử/nội bộ trên cả 22 hạng phòng (`remainingTestWords: 0`).
2. **Hoàn thiện cấu trúc nhiều phòng ngủ (`bedrooms[]`) & `unitType`:** Chuẩn hóa `unitType` và hoàn thiện `bedrooms[]` cho **11/11** hạng Residence, Villa và Suite 2 phòng ngủ.
3. **Mở rộng nguồn ảnh ngoài Hyatt.com & Upload qua Admin Portal (`rev #45`–`rev #47`):**
   - **Nguồn đã đối chiếu (không vượt anti-bot):** Agoda public property room galleries (`agoda.com/hyatt-regency-danang-resort-and-spa/hotel/da-nang-vn.html`, CDN `pix8.agoda.net/hotelImages/288263/<roomId>/...` & `q-xx.bstatic.com/xdata/images/hotel/max1024x768/...`) đối chiếu khớp tên phòng, diện tích, hướng nhìn và giường.
   - **Trạng thái bản quyền (PO-D08):** Toàn bộ **60 ảnh mới tải lên** (tổng **69 ảnh phòng**) mang trạng thái `UNVERIFIED_KEEP_IN_BACKUP` — **chỉ sử dụng trong Protected Preview (`Draft / Sales Closed`)**, không công khai Production khi chưa có Hyatt Media Kit / cấp quyền thương mại.
   - **Độ phủ thực tế: 18/22 hạng phòng có ảnh riêng (69 ảnh):**
     - **Hotel Room: 7/7 (100%)** (`2–5 ảnh/hạng`)
     - **Residence: 6/6 (100%)** (`3–5 ảnh/hạng`)
     - **Villa: 2/2 (100%)** (`4–5 ảnh/hạng`)
     - **Suite: 3/7** (`4–5 ảnh/hạng` cho `AUD-SG`, `AUD-SO`, `AUD-ES`)
   - **4/22 hạng phòng vẫn thiếu ảnh (`0 ảnh`, chưa thể đánh dấu `COMPLETE`):** `AUD-FSG` (2BR Family Suite Garden), `AUD-FSO` (2BR Family Suite Ocean), `AUD-ES2` (2BR Executive Suite), `AUD-PS` (Panorama Suite) — đây là 4 hạng Suite nối cửa/đặc thù bán trực tiếp trên Hyatt, không có bộ ảnh riêng trên các OTA công khai ngoài `hyatt.com`; giữ nguyên `0 ảnh`, tuyệt đối không lấy ảnh hạng phòng khác thay thế.
4. **Cải tiến Customer Renderer (`accommodationDataAdapter.js`, `AccommodationExperience.jsx`, `AccommodationExperience.css`):**
   - **Thu gọn placeholder cho phòng chưa có ảnh:** `.sig-s04-card.no-photo .sig-s04-card-media` thu gọn thành dải editorial cao `68px` thay cho khung rỗng `16:10`.
   - **Ẩn sức chứa tối đa khi chưa xác minh:** Chỉ hiển thị `최대 X인 / Tối đa X khách` khi `room.capacity.verified === true`; khi chưa xác minh chỉ hiển thị sức chứa tiêu chuẩn (`기준 X인 / Tiêu chuẩn X người lớn`).
5. **Khảo sát giá tham khảo thị trường (KRW — đối chiếu Preview, không hardcode):** Ngày khảo sát `2026-12-06` từ Hyatt.com, Booking.com, Expedia, Kayak, Trip.com (giá động chưa gồm thuế/phí). `RoomTypeItem` trong Admin chưa có trường `startingPrice` / `referencePrice`.

### Bảng kết quả thực tế 22 hạng phòng Hyatt (`rev #47`)

| Mã | Nhóm | Tên hạng phòng (KO / VI) | Diện tích | Số ảnh (PO-D08) | Nguồn ảnh đã đối chiếu | `bedrooms[]` | Giá tham khảo KRW (2026-12-06) |
|---|---|---|---|---:|---|---:|---|
| `AUD-KING` | Hotel Room | 1 King Bed / Phòng 1 Giường King | 40 m² | **3** | Agoda `3127055` + Booking CDN (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩200,000 – ₩260,000 / phòng·đêm |
| `AUD-TWIN` | Hotel Room | 2 Twin Beds / Phòng 2 Giường Đơn | 40 m² | **2** | Agoda `7442378` (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩200,000 – ₩260,000 / phòng·đêm |
| `AUD-OVK` | Hotel Room | 1 King Bed Ocean View | 40 m² | **5** | Booking + Agoda `3127057` (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩240,000 – ₩310,000 / phòng·đêm |
| `AUD-OVT` | Hotel Room | 2 Twin Beds Ocean View | 40 m² | **3** | Booking + Agoda `3127058` (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩240,000 – ₩310,000 / phòng·đêm |
| `AUD-OCK` | Hotel Room | 1 King Bed Ocean View w/ Club | 40 m² | **4** | Agoda `3127060` + Booking CDN (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩290,000 – ₩360,000 / phòng·đêm |
| `AUD-OCT` | Hotel Room | 2 Twin Beds Ocean View w/ Club | 40 m² | **3** | Agoda `9535493` + Booking CDN (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩290,000 – ₩360,000 / phòng·đêm |
| `AUD-GDT` | Hotel Room | 2 Twin Beds Garden Access | 40 m² | **4** | Agoda `1023250235` + Booking CDN (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩230,000 – ₩290,000 / phòng·đêm |
| `AUD-SG` | Suite | Regency Suite (Garden View) | 80 m² | **4** | Booking + Agoda `9535498` (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩480,000 – ₩580,000 / phòng·đêm |
| `AUD-SO` | Suite | Regency Suite Ocean View | 80 m² | **4** | Agoda `689448318` + Booking CDN (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩520,000 – ₩640,000 / phòng·đêm |
| `AUD-ES` | Suite | Regency Executive Suite | 120 m² | **5** | Booking + Agoda `570891443` (`UNVERIFIED_KEEP_IN_BACKUP`) | — | ₩620,000 – ₩760,000 / phòng·đêm |
| `AUD-FSG` | Suite | 2BR Family Suite (Garden View) | 120 m² | **0** | Thiếu trên OTA công khai — chờ Hyatt Media Kit (placeholder gọn `68px`) | 2 BR | ₩580,000 – ₩720,000 / phòng·đêm |
| `AUD-FSO` | Suite | 2BR Family Suite Ocean View | 120 m² | **0** | Thiếu trên OTA công khai — chờ Hyatt Media Kit (placeholder gọn `68px`) | 2 BR | ₩620,000 – ₩780,000 / phòng·đêm |
| `AUD-ES2` | Suite | 2BR Executive Suite | 160 m² | **0** | Thiếu trên OTA công khai — chờ Hyatt Media Kit (placeholder gọn `68px`) | 2 BR | ₩750,000 – ₩950,000 / phòng·đêm |
| `AUD-PS` | Suite | Panorama Suite | 168 m² | **0** | Thiếu trên OTA công khai — chờ Hyatt Media Kit (placeholder gọn `68px`) | — | ₩850,000 – ₩1,150,000 / phòng·đêm |
| `AUD-R1G` | Residence | 1BR Residence Garden View | 54–71 m² | **3** | Agoda `3127062` (`UNVERIFIED_KEEP_IN_BACKUP`) | 1 BR | ₩340,000 – ₩460,000 / căn·đêm |
| `AUD-R1O` | Residence | 1BR Residence Ocean View | 54–71 m² | **4** | Agoda `689454831` + Booking CDN (`UNVERIFIED_KEEP_IN_BACKUP`) | 1 BR | ₩400,000 – ₩550,000 / căn·đêm |
| `AUD-R2G` | Residence | 2BR Residence Garden View | 108 m² | **4** | Booking + Agoda `9535494` (`UNVERIFIED_KEEP_IN_BACKUP`) | 2 BR | ₩560,000 – ₩720,000 / căn·đêm |
| `AUD-R2O` | Residence | 2BR Residence Ocean View | 108 m² | **3** | Agoda `689454830` + Booking CDN (`UNVERIFIED_KEEP_IN_BACKUP`) | 2 BR | ₩640,000 – ₩820,000 / căn·đêm |
| `AUD-R3G` | Residence | 3BR Residence Garden View | 108–113 m² | **4** | Booking + Agoda `9535496` (`UNVERIFIED_KEEP_IN_BACKUP`) | 3 BR | ₩720,000 – ₩920,000 / căn·đêm |
| `AUD-R3O` | Residence | 3BR Residence Ocean View | 165–224 m² | **5** | Booking + Agoda `10488203` (`UNVERIFIED_KEEP_IN_BACKUP`) | 3 BR | ₩850,000 – ₩1,100,000 / căn·đêm |
| `AUD-VPO` | Villa | 3BR Pool Villa Ocean View | 307 m² | **4** | Agoda `9535499` + Booking CDN (`UNVERIFIED_KEEP_IN_BACKUP`) | 3 BR | ₩950,000 – ₩1,350,000 / căn·đêm |
| `AUD-VPB` | Villa | 3BR Pool Villa Beachfront | 307 m² | **5** | Booking + Agoda `9535497` (`UNVERIFIED_KEEP_IN_BACKUP`) | 3 BR | ₩1,150,000 – ₩1,650,000 / căn·đêm |

- **Xác minh trực quan & Build sau `rev #47` (`audit-evidence/acc-web-08/`):**
  - `@superez/web` unit tests **39/39 PASS**, `vite build` **PASS (`8.77s`)**.
  - Playwright KO & VI: `unverifiedMaxCapMentions: 0`, 4 Suite thiếu ảnh có chiều cao placeholder `68px`, Villa Drawer (`AUD-VPB`) hiển thị đủ `5` ảnh thumbnail + 3 phòng ngủ trực quan, `0` console errors, `overflowX: false`.
  - KO Hotel Rooms (`7/7` đủ ảnh, ẩn sức chứa tối đa chưa xác minh): [08_ko_s04_hotel_rooms_photos.png](../../../audit-evidence/acc-web-08/08_ko_s04_hotel_rooms_photos.png)
  - VI Suites (ảnh thật + placeholder gọn `68px` cho 4 Suite thiếu ảnh): [09_vi_s04_suites_compact_placeholder.png](../../../audit-evidence/acc-web-08/09_vi_s04_suites_compact_placeholder.png)
  - KO Villa 5-Photo Gallery & 3-Bedroom Drawer (`AUD-VPB`): [10_ko_s04_villa_multiphoto_drawer.png](../../../audit-evidence/acc-web-08/10_ko_s04_villa_multiphoto_drawer.png)

---

## 5. Final Room Experience Integration (`rev #48` — Reference Price E2E + Horizontal Editorial Cards + Drawer Gallery)

Tiếp nhận trực tiếp gói Reference Price `READY_FOR_WEB_INTEGRATION` (`packages/contracts/accommodation/v1/{customer.d.ts,FIELD_MAPPING.md}` & API `apps/api/src/modules/admin/accommodation.ts` — **0 ghi đè** file đang mở của `ADMIN_AGENT`):

1. **Admin → Save → Reload → API (`rev #48`):** Đã nhập và lưu **22/22 giá tham khảo KRW** (`ROOM_PER_NIGHT` cho 14 Hotel Room/Suite, `UNIT_PER_NIGHT` cho 8 Residence/Villa; nguồn khảo sát `2026-12-06`: Agoda, Booking.com, Expedia, Kayak, Hyatt.com; điều kiện giá động chưa gồm thuế/phí, chỉ phục vụ Protected Preview). Xác minh reload từ Admin Draft (`22/22`) và Protected Preview API (`/api/v1/admin/catalog/accommodation/drafts/d0accea5-0e38-46b6-bae3-53205d61f02c/preview`, `22/22`).
2. **Customer Rendering (`accommodationDataAdapter.js`, `AccommodationExperience.jsx`, `AccommodationExperience.css`):**
   - **Reference Price nổi bật (KO/VI, chỉ Protected Preview):** Hiển thị `₩200,000 / 객실 1박` (`참고 요금 (미리보기)`) · `₩200.000 / phòng/đêm` (`Giá tham khảo (Preview)`) trên Room Card và Room Detail Drawer kèm ghi chú điều kiện giá trong Drawer; tuyệt đối **không** dùng `referencePrice` để tính Estimate hoặc Trip Builder.
   - **Horizontal Luxury Editorial Room Cards:** Nâng cấp bố cục desktop thành thẻ ngang `310px` ảnh trái + nội dung & giá phải (kèm badge số lượng ảnh `3–5 ảnh`), responsive xếp dọc trên mobile (`< 860px`); thu gọn placeholder 4 hạng Suite chưa có ảnh xuống dải cao `46px`.
   - **Room Detail Drawer Gallery hoàn chỉnh:** Bổ sung nút điều hướng `Trước / Sau`, bộ đếm `01 / 05` và dải thumbnail tương tác.
   - **Ẩn sức chứa tối đa chưa xác minh & ghi chú nội bộ:** `unverifiedMaxCap: 0`, `testWords: 0` trên toàn bộ 22/22 phòng.
3. **Kiểm thử & Screenshots mới (`audit-evidence/acc-web-08/`):**
   - `@superez/web` tests **39/39 PASS**, `vite build` **PASS (`7.98s`)**.
   - Playwright E2E KO & VI: `totalCards: 22`, `cardsWithKrwPrice: 22`, `isHorizontalDesktop: true`, `noPhotoHeights: [46, 46, 46, 46]`, Drawer gallery `01 / 05` → `02 / 05`, Mobile `390px` `overflowX: false`, `0` console errors.
   - KO Horizontal Room Cards + KRW Reference Price: [11_ko_s04_horizontal_refprice_desktop.png](../../../audit-evidence/acc-web-08/11_ko_s04_horizontal_refprice_desktop.png)
   - KO Villa Drawer Gallery (`02 / 05`) + KRW Reference Price (`₩1,150,000 / 채 1박`): [12_ko_s04_drawer_gallery_refprice.png](../../../audit-evidence/acc-web-08/12_ko_s04_drawer_gallery_refprice.png)
   - VI Horizontal Suite Cards + Compact `46px` Placeholder + KRW Reference Price: [13_vi_s04_horizontal_suites.png](../../../audit-evidence/acc-web-08/13_vi_s04_horizontal_suites.png)

## 6. Hạng mục còn lại (không đánh dấu `COMPLETE` khi thiếu ảnh 4 Suite)

1. **Bộ ảnh gốc Hyatt Media Kit (PO-D08):** Bổ sung ảnh cho **4 Suite đặc thù** (`AUD-FSG`, `AUD-FSO`, `AUD-ES2`, `AUD-PS`) và thay thế 69 ảnh `UNVERIFIED_KEEP_IN_BACKUP` trước khi mở bán.
2. **Xác minh `capacityVerified`:** Cập nhật cờ xác minh sức chứa tối đa (thuộc quyền full-stack của `WEB_LEAD / WEB_AGENT` theo PO Directive 2026-12-06).

**STATUS: READY_FOR_OWNER_REVIEW (`22/22` có Reference Price KRW · `18/22` có ảnh riêng · `4/22` Suite chờ Hyatt Media Kit)**
