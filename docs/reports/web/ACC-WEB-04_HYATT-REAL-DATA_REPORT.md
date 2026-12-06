# ACC-WEB-04 — Real World Accommodation Data (Hyatt Regency Danang)

- **Task ID:** `ACC-WEB-04`
- **Owner:** `WEB_AGENT` (với vai trò nhân viên nghiên cứu & quản lý sản phẩm lưu trú)
- **Date:** 2026-12-06
- **Product UUID:** `d0accea5-0e38-46b6-bae3-53205d61f02c` (giữ nguyên **22/22 UUID hạng phòng**, trạng thái **Draft / Closed**)
- **Method:** Nhập liệu trực tiếp qua giao diện Admin Portal (`http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c`), lưu & reload kiểm tra persistence. Không dùng seed, API ghi trực tiếp, DB hay sửa source code.
- **Status:** `PARTIAL` (`rev #43` · Cover & 16 ảnh Gallery cơ sở **COMPLETED**, 0 ảnh kiểm thử `ACC-AUDIT-01` còn lại; **8/22 hạng phòng** đại diện đủ 4 nhóm Hotel Room / Suite / Residence / Villa đã có ảnh thật đúng hạng; **14/22 hạng phòng còn lại** chưa có ảnh phân loại riêng từ nguồn công khai không watermark — giữ trạng thái chờ ảnh, không lấy ảnh phòng khác thay thế).

> **Cập nhật Media Collection (`rev #43`, 2026-12-06):**
> - **Nguồn đã dùng cho Demo nội bộ (`Draft / Closed`):** Wikimedia Commons (`CC BY-SA 3.0`: `Hyatt_Regency_Danang,_Beach_View,_March_2014.jpg`, `1280×1024`) và trang công khai Booking.com (`cf.bstatic.com/xdata/images/hotel/max1024x768/...`, không watermark, **chỉ dùng cho Preview nội bộ**, cần Hyatt Media Kit / văn bản cấp quyền trước khi công khai Production). Không vượt anti-bot HTTP 429 trên `hyatt.com`.
> - **Ảnh cấp cơ sở (COMPLETED):** Đã upload trực tiếp qua Admin UI **16 ảnh thật** (`01_cover_aerial_beach_ocean.jpg` làm Cover + 15 ảnh Gallery: toàn cảnh biển Non Nước, hồ bơi, villa sát biển, VIE Spa, Osteria al Mare, Vive Océane, Pool House, sân tennis, buổi tối, Wikimedia beach view) và **xóa toàn bộ 7 ảnh kiểm thử `ACC-AUDIT-01`**.
> - **Ảnh hạng phòng (8/22 hạng có ảnh thật, phủ đủ 4 nhóm):**
>   - Hotel Room: `Phòng King hướng biển` (2 ảnh), `Phòng Twin hướng biển` (1 ảnh — đã xóa ảnh kiểm thử cũ)
>   - Suite: `Regency Suite hướng vườn` (1 ảnh), `Regency Executive Suite` (1 ảnh)
>   - Residence: `Residence 2 phòng ngủ hướng vườn` (1 ảnh), `Residence 3 phòng ngủ hướng vườn` (1 ảnh), `Residence 3 phòng ngủ hướng biển` (1 ảnh)
>   - Villa: `Villa hồ bơi 3 phòng ngủ sát biển` (1 ảnh)
> - **Screenshots Customer Preview có ảnh thật (`audit-evidence/acc-web-04/`):**
>   - Hero & Full-width Gallery thật (KO): [real-01-ko-hero-gallery-1440.png](../../../audit-evidence/acc-web-04/real-01-ko-hero-gallery-1440.png)
>   - Toàn trang KO (`1440px`): [real-02-ko-fullpage-1440.png](../../../audit-evidence/acc-web-04/real-02-ko-fullpage-1440.png)
>   - Room Explorer với 8 hạng phòng có ảnh thật (KO): [real-03-ko-rooms-with-photos-1440.png](../../../audit-evidence/acc-web-04/real-03-ko-rooms-with-photos-1440.png)
>   - Toàn trang VI (`1440px`): [real-04-vi-fullpage-1440.png](../../../audit-evidence/acc-web-04/real-04-vi-fullpage-1440.png)

---

## 1. Thống kê dữ liệu & hình ảnh Trước / Sau

| Hạng mục | Trước (`rev #35`) | Sau (`rev #40`) | Trạng thái |
|---|---|---|---|
| **Tên thương mại VI / KO** | Có đuôi `· Hồ sơ kiểm thử` / `· 테스트` | `Hyatt Regency Danang Resort and Spa` / `하얏트 리젠시 다낭 리조트 앤 스파` | Đã chuẩn hóa thương mại |
| **Tóm tắt VI / KO** | Bản nháp kiểm thử | Bản editorial tự nhiên chuẩn khách Hàn & Việt | Đã cập nhật & lưu |
| **Địa chỉ & Tọa độ GPS** | Thiếu phường Hòa Hải; `lat/lng` trống | `5 Trường Sa, phường Hòa Hải, quận Ngũ Hành Sơn, Đà Nẵng 550000, Việt Nam`; `16.0149`, `108.2627` | Đã lưu DB (`lat/lng` chưa xuất ra Preview DTO — xem mục 4) |
| **Tiện ích cơ sở (`propertyAmenities`)** | **2 mục** (1 nhóm `leisure`) | **14 mục** phủ đủ **6/6 nhóm** (`Nghỉ dưỡng`, `Ẩm thực`, `Gia đình`, `Di chuyển`, `Dịch vụ chung`, `Khả năng tiếp cận`) gồm Bãi biển Non Nước, VIE Spa, Osteria al Mare, Vive Océane, Pool House, Regency Club, Camp Hyatt, phòng tắm sau trả phòng… | Đã lưu & hiển thị đủ 6 tab trên Customer Preview |
| **22 hạng phòng** | 22 UUID; chỉ 1 Residence có khoảng diện tích (`54–71㎡`) | Giữ nguyên 22 UUID; bổ sung khoảng diện tích chính thức Hyatt cho **Residence 3BR hướng vườn (`108–113㎡`)** và **Residence 3BR hướng biển (`165–224㎡`)** | Đã lưu & hiển thị đúng `165–224㎡` trên Preview |
| **Nhà cung cấp (công khai)** | Chỉ có SĐT `+84 236 398 1234` | Bổ sung email công khai `danang.regency@hyatt.com` (giữ ghi chú hợp đồng `NOT_VERIFIED`, không bịa giá NET/hoa hồng) | Đã lưu & ẩn khỏi Customer |
| **Media cơ sở & 22 hạng phòng** | 7 ảnh + 1 video kiểm thử; 1/22 phòng có ảnh (`OVT`) | **Giữ nguyên media kiểm thử an toàn** — ảnh chính thức trên `hyatt.com` thuộc bản quyền Hyatt Corporation, chưa có văn bản cấp quyền sử dụng cho Super EZ Tour | `PENDING_IMAGE_LICENSE_APPROVAL` (không cào/vượt cơ chế bảo vệ nguồn) |

---

## 2. Nguồn dữ liệu & Quyền sử dụng hình ảnh

| Nguồn chính thức | Dữ liệu đã đối chiếu | Quyền sử dụng hình ảnh |
|---|---|---|
| [Hyatt Regency Danang — Rooms & Suites](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/rooms) | Phân loại 22 hạng, diện tích `40㎡` / `54–71㎡` / `105㎡` / `108–113㎡` / `165–224㎡` / `120㎡` / `307㎡`, cấu hình giường King/Twin | `PENDING_IMAGE_LICENSE_APPROVAL` (bản quyền Hyatt Corp; chưa có phép tải/nhúng thương mại) |
| [Hyatt — Dining, VIE Spa & Camp Hyatt](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/dining) | Osteria al Mare, Vive Océane, Pool House, Regency Club, VIE Spa, Camp Hyatt & Junior Cafe, 5 hồ bơi ngoài trời | `PENDING_IMAGE_LICENSE_APPROVAL` |
| [Hyatt — Hotel Info & FAQs](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/faqs) | Check-in `15:00` / Check-out `11:00`, không hút thuốc trong phòng, không nhận vật nuôi, gửi hành lý & dùng hồ bơi/phòng tắm sau trả phòng, SĐT `+84 236 398 1234`, email `danang.regency@hyatt.com` | Không áp dụng |
| Maptons / Hyatt Location | Tọa độ `16.0149, 108.2627` (5 Trường Sa, Hòa Hải, Ngũ Hành Sơn, Đà Nẵng) | Không áp dụng |

---

## 3. Ma trận dữ liệu Admin → Customer Preview (PA4)

| Trường dữ liệu đã nhập trong Admin | Hiển thị trên Customer Preview PA4 | Đánh giá |
|---|---|---|
| Tên thương mại VI/KO, Tóm tắt VI/KO, Overview, 3 Highlights | Đúng tại Header & `#pdp-overview` (cả KO & VI) | **ĐÚNG** |
| Loại hình (`Resort`), Hạng sao (`5`), Check-in/out (`15:00 / 11:00`) | Đúng tại Editorial Metadata Ribbon & Location Card | **ĐÚNG** |
| Địa chỉ chi tiết & Khu vực | Hiển thị đúng bản VI; bản KO vẫn fallback chuỗi VI | **THIẾU KO RIÊNG** (Admin chưa có ô `addressKo` / `districtKo`) |
| Tọa độ GPS (`16.0149`, `108.2627`) | **Không hiện nút "Xem trên bản đồ"** vì `readAccommodationPreview` chưa trả `latitude`/`longitude` | **LỖI THIẾU FIELD TRONG BACKEND DTO** |
| 14 Tiện ích cơ sở (6/6 nhóm) + ghi chú KO/VI + cờ nổi bật | Hiển thị đủ 6 tab lọc nhóm, ưu tiên 8 mục nổi bật + nút *"Xem tất cả (+6)"* | **ĐÚNG** (thiếu `icon` riêng do Backend DTO bỏ sót trường `icon`) |
| 22 Hạng phòng (7 Hotel Room, 7 Suite, 6 Residence, 2 Villa) + khoảng diện tích `54–71㎡`, `108–113㎡`, `165–224㎡`, `307㎡` | Hiển thị đầy đủ qua Progressive Disclosure, Room Explorer & Room Detail Modal | **ĐÚNG** |
| Media cơ sở & Media hạng phòng | 1 phòng (`OVT`) hiện ảnh riêng, 21 phòng hiện Compact Card (*Ảnh đang cập nhật*) — không lấy ảnh khách sạn thay thế | **ĐÚNG QUY TẮC** (chờ bộ ảnh chính thức có bản quyền) |
| Chính sách & FAQ (2 Policy, 4 FAQ + 4 thẻ cấu trúc) | Hiển thị đúng tại `#pdp-policies` | **ĐÚNG** |
| Nhà cung cấp (`+84 236 398 1234`, `danang.regency@hyatt.com`, ghi chú nội bộ) | Không lộ ra Customer Preview | **ĐẠT BẢO MẬT** |

---

## 4. Bất tiện khi nhập liệu & Blocker bàn giao `ADMIN_LEAD`

1. **BLOCKER-1 (`readAccommodationPreview` thiếu `latitude`/`longitude` và `amenities[].icon`):** Nhân viên nhập tọa độ và chọn icon tiện ích hợp lệ trong Admin nhưng Customer Preview không nhận được 2 trường này từ API.
2. **BLOCKER-2 (Thiếu ô địa chỉ/khu vực tiếng Hàn `addressKo`, `districtKo`):** Trang Korean-first vẫn phải hiển thị địa chỉ tiếng Việt.
3. **BLOCKER-3 (Bản quyền ảnh thật Hyatt):** Cần Product Owner / đối tác khách sạn cung cấp bộ ảnh chính thức có quyền sử dụng (Media Kit Hyatt) cho cơ sở (15–25 ảnh) và 22 hạng phòng (3–6 ảnh/hạng).
4. **UX nhập liệu Admin (Tab 6 Chính sách & FAQ):** Khi bấm *"Thêm mục"* tạo Policy/FAQ mới, nếu bấm *Lưu thay đổi* khi còn ô trống ở ngôn ngữ còn lại thì trả lỗi chung `422` mà không cuộn tới ô lỗi cụ thể.
5. **UX nhập liệu Admin (Tab 3 Hạng phòng — nhiều phòng ngủ):** Nhập chi tiết `bedrooms[]` cho 10 hạng Residence/Villa cần nhiều thao tác mở Drawer → Áp dụng → Lưu header; nên hỗ trợ nhân bản cấu hình phòng ngủ giữa các hạng cùng nhóm.

---

## 5. URL Demo Localhost & Screenshots bàn giao

- **Admin Hyatt:** `http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c`
- **Customer Preview PA4 (KO):** `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko`
- **Customer Preview PA4 (VI):** `http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi`

**Screenshots (`audit-evidence/acc-web-04/`, 0 console errors):**
- Toàn trang KO (`1440px`): [01-ko-fullpage-1440.png](../../../audit-evidence/acc-web-04/01-ko-fullpage-1440.png)
- Hero & Editorial Overview (KO): [02-ko-hero-overview-1440.png](../../../audit-evidence/acc-web-04/02-ko-hero-overview-1440.png)
- 14 Tiện ích · 6 nhóm lọc (KO): [03-ko-amenities-1440.png](../../../audit-evidence/acc-web-04/03-ko-amenities-1440.png)
- Chi tiết **Hotel Room** (`오션뷰 트윈` có ảnh thật): [04-detail-hotel-room-ovt.png](../../../audit-evidence/acc-web-04/04-detail-hotel-room-ovt.png)
- Chi tiết **Suite** (`2 베드룸 오션뷰 패밀리 스위트`, 2 phòng ngủ): [05-detail-suite-fso.png](../../../audit-evidence/acc-web-04/05-detail-suite-fso.png)
- Chi tiết **Residence** (`3 베드룸 오션뷰 레지던스`, `165–224㎡`): [06-detail-residence-r3o.png](../../../audit-evidence/acc-web-04/06-detail-residence-r3o.png)
- Chi tiết **Villa** (`3 베드룸 비치프런트 풀 빌라`, `307㎡`): [07-detail-villa-bfv.png](../../../audit-evidence/acc-web-04/07-detail-villa-bfv.png)
- Toàn trang VI (`1440px`): [08-vi-fullpage-1440.png](../../../audit-evidence/acc-web-04/08-vi-fullpage-1440.png)
- Tablet `768px` (VI): [09-vi-tablet-768.png](../../../audit-evidence/acc-web-04/09-vi-tablet-768.png)
- Mobile `390px` (VI): [10-vi-mobile-390.png](../../../audit-evidence/acc-web-04/10-vi-mobile-390.png)
