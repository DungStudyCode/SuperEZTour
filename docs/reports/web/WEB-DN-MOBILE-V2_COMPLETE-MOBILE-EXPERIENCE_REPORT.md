# WEB-DN-MOBILE-V2 — Complete Mobile Experience Redesign (Da Nang)

- **Trạng thái:** `WEB_DN_MOBILE_V2_DEPLOYED_READY_FOR_OWNER_REVIEW` (cập nhật release pointer sau khi deploy Production)
- **Phạm vi:** Customer Web — Trang Đà Nẵng Mobile (`<= 767px` & landscape phone), bao gồm SC01–SC07, Mobile Chapter Dock, `/destinations/da-nang/itinerary`, `/destinations/da-nang/blog`.
- **Bảo toàn tuyệt đối:** Desktop (`1280×720` → `2560×1440`), Tablet (`768×1024`, `820×1180`, `1024×1366`), Phú Quốc, Hà Nội, Homepage, API, Admin, Database, media gốc.

## 1. Kiến trúc & Nguyên nhân đã xử lý

Trước V2 trên Mobile `390×844`:
- Bottom dock cũ (`sdf-nav-dock`) rộng **`608px`**, tràn khỏi màn hình điện thoại.
- Floating Actions / bong bóng mascot chồng lên dock và chữ ở SC05/SC06.
- Các màn pinned Desktop (SC02, SC03, SC04, SC07) mở ở `0%` hiển thị ảnh trống hoặc màn sao trống không có tiêu đề/hướng dẫn.
- SC06 cắt ngắn tên món trong pill nhỏ (`"01 Mì Quảng Éch Niêu Đất Trứ D..."`).
- SC01 (đã xử lý nền ở `d8db79b`) trước đây dùng `pin: true` + `scrub: 2` + `clip-path` + blur gây **19 FPS @ CPU 6×** và dải trắng đáy trên Android.

**Kiến trúc V2:**
- **Tách riêng bundle Mobile lazy-loaded (`DaNangMobileDiscovery`, chỉ `11.21 kB` gzip)** thông qua `useIsDaNangMobile()` (`(max-width: 767px), (max-height: 480px) and (pointer: coarse)`). Không render song song bằng `display: none`; Desktop và Tablet hoàn toàn không tải hoặc mount code Mobile.
- Dùng chung **100% canonical data**, nội dung `KO`/`VI`, `da-nang.media.js`, Design tokens, `companyInfo` (không hiển thị hotline chưa xác minh).

## 2. Danh sách Screen / Route đã hoàn thiện

1. **SC01 (`AirplanePortalScene`):** Siết breakpoint `767px` để bảo toàn Tablet `768×1024`; sticky track `440lvh` nền `#061426`, cửa sổ oval `85vw` (`3:4`) viền 3D + tay nắm rèm trên khung bezel, bỏ blur/mây đục, thêm `portal-mobile-champagne-rule`, indicator vuốt dọc và ẩn/hiện Floating Actions theo `p = 0.85`.
2. **SC02 (`DaNangMobileSC02Overview`):** Sticky panorama + monumental `DA NANG` depth title + *Why Da Nang?* + 4 *Holiday Styles* (mở Bottom Sheet) + *Central Vietnam* + *Travel at a Glance*.
3. **SC03 (`DaNangMobileSC03Climate`):** Panorama khí hậu duy nhất không flicker + hạt mưa CSS nhẹ + 3 chỉ số WMO (`1991–2020`) + Month Timeline cuộn ngang tự căn giữa (icon active đảo sáng trắng) + biểu đồ 12 tháng + lưới 2×3 *Perfect Season* + Accordion *Travel Tips*.
4. **SC04 (`DaNangMobileSC04Nature`):** Panorama *Where Mountains Meet the Sea* focus tuần tự từng điểm neo (`01/04` → `04/04` → tiêu đề lớn trên nền sạch) + sticky tab strip 6 yếu tố (**Ocean**: thanh kéo chạm trước/sau; **Mountains**: 4 tầng độ cao; **Rivers**: 4 chặng kèm thanh tiến trình; **Forest/Caves/Waterfalls**: gallery Bottom Sheet).
5. **SC05 (`DaNangMobileSC05Attractions`):** 6 chương điểm đến full-bleed kèm bộ đếm `01/06`–`06/06`, tọa độ/khu vực, nút `Khám phá chi tiết` mở Bottom Sheet kèm gallery ảnh & highlights, dẫn tự nhiên sang `/destinations/da-nang/itinerary`.
6. **SC06 (`DaNangMobileSC06Culinary`):** Tạp chí ẩm thực đổi tông nền theo từng món (`meta.surfaceBg`, `meta.accentColor`), tên món đầy đủ không cắt chữ, mô tả đầy đủ, Bottom Sheet nguyên liệu & flavor notes.
7. **SC07 (`DaNangMobileSC07BrandEnding`):** Màn kết dọc hiển thị ngay (không đen trống), mascot Zizi sắc nét, wordmark `SUPER EZ TOUR` trắng/cam trên 1 dòng, CTA tới dịch vụ Đà Nẵng, bỏ hotline chưa xác minh, không khôi phục Footer cũ.
8. **Mobile Navigation Dock (`DaNangMobileNavDock`):** Pill gọn `01 / 07 · Chương · Progress Bar`, mở Bottom Sheet danh sách 7 chương (`>= 52px` hit target), tự đẩy Floating Actions lên trên dock qua `html[data-dn-mobile-dock-visible="true"]`.
9. **Itinerary & Blog Mobile (`DestinationCommerceHub.css`, `SignatureTravelJournal.css`):** Scoped `@media (max-width: 767px)` sửa ô tìm kiếm cắt placeholder, nút xóa `36px`, safe-area padding đáy & prose `16px`.

## 3. Kết quả kiểm thử & Performance (production build `apps/web/dist`)

| Hạng mục | Kết quả |
|---|---|
| **8 Mobile (`320×568` → `430×932` + `844×390` landscape, KO/VI)** | `8/8` `mountedMobile: true`, `ov: 0` |
| **3 Tablet (`768×1024`, `820×1180`, `1024×1366`)** | `3/3` `mountedMobile: false`, `hasPinSpacer: true`, `ov: 0` |
| **6 Desktop (`1280×720` → `2560×1440`)** | `6/6` `mountedMobile: false`, `hasPinSpacer: true`, `ov: 0` |
| **Mobile SC01–SC07 ảnh & lỗi** | `38/38` ảnh tải tốt (`broken: 0`), `0` console error, `0` page error |
| **CPU 4× SC01 intro (`390×844`)** | **`54 fps` / `18.4 ms` avg** (`2` khung >33.4ms khi nhảy tức thì; Before V1 `19 fps @ CPU 6×`, `37 fps @ CPU 4×`) |
| **Tương tác** | Dock gọn (`fitsViewport: true`), Chapter Drawer mở/đóng OK, Climate 12 tháng + 6 mùa OK |
| **Unit / Governance / Build** | `test:perf` **42/42 PASS** (`GOV-01..12`), `npm test` **41/41 PASS**, ESLint `0` lỗi, dual build `false` & `true` **PASS** |

## 4. Hạn chế còn lại & Lưu ý nghiệm thu
- Kết quả trên được đo trên **Chrome headless giả lập Mobile (`deviceScaleFactor: 2`, CPU `4×`/`6×`)** — cần Product Owner kiểm tra trực tiếp trên điện thoại Android/iOS vật lý sau deploy.
- Trang `/destinations/da-nang/blog` chưa có bài viết `PUBLISHED` trên Production (`24` bài vẫn giữ trạng thái `DRAFT`, không tự publish).
- Bóng thoại mascot (`seza-speech-bubble`) vẫn có thể xuất hiện ngắn trên nền nội dung khi chưa bấm đóng (hành vi có chủ đích theo `EF-04`, đã nâng lên trên dock đáy).
