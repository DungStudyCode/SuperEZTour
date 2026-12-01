# Report TASK-DANANG-ACCOMMODATION-SHOWCASE-V2

## Status
- **Task ID:** `DANANG_ACCOMMODATION_SHOWCASE_V2` (Fast UI Revision)
- **Owner:** `WEB_AGENT` · **Authorization:** `CUSTOMER_UI_PROTOTYPE_ONLY`
- **Status:** `REVIEW` (`READY_FOR_OWNER_REVIEW`)
- **Last Updated:** 2026-11-30

## Delivered
1. **Luxury Editorial Layout & Champagne Gold (`#D4BE91`):** Bỏ hoàn toàn card xanh bên phải tại [Accommodation3DScene.jsx](../../../apps/web/src/features/destinations/components/Accommodation3D/Accommodation3DScene.jsx) và [Accommodation3DScene.css](../../../apps/web/src/features/destinations/components/Accommodation3D/Accommodation3DScene.css), giữ nền cinematic crossfade, thay toàn bộ cam rực bằng `#D4BE91`.
2. **Tinh gọn nội dung & hình ảnh:** Bỏ slogan đè trên ảnh hero và danh sách tiện nghi trùng lặp; chỉ giữ mô tả ngắn (`summary`) cùng 3–4 tiện nghi nổi bật đã xác minh.
3. **Thứ bậc CTA & dòng giá nhẹ nhàng:** Bỏ khung giá nặng nề; hiển thị `Liên hệ báo giá` / `별도 문의` khi chưa có giá xác minh. Đổi CTA chính thành **Khám phá khách sạn** (`숙소 살펴보기`), giữ hành động phụ **Thêm vào lịch trình** bảo toàn `accommodationPropertyId` và Trip Builder.
4. **Nâng cấp Filmstrip & Portal Modal:** Mở rộng kích thước thẻ thumbnail filmstrip kèm tên khách sạn và thanh active indicator `#D4BE91`. Chuyển modal sang `createPortal(..., document.body)` kết hợp khóa cuộn Lenis (`getLenis`), sửa triệt để lỗi clipping bởi GSAP `ScrollTrigger` pin, thanh cuộn và đồng bộ KO/VI tại [da-nang.config.js](../../../apps/web/src/features/destinations/data/da-nang.config.js), [ko.json](../../../apps/web/src/locales/destinations/da-nang/ko.json), [vi.json](../../../apps/web/src/locales/destinations/da-nang/vi.json).

## Verification
- **Production Build (`npm run build:web`):** **PASS** (`vite build` hoàn tất trong `8.96s`, 0 lỗi).
- **Playwright / Full Regression:** Không chạy theo chỉ thị Fast UI Revision.

## Limitations
- Dữ liệu hoạt động ở chế độ `CUSTOMER_UI_PROTOTYPE_ONLY` (không tự điền giá, diện tích phòng hay chính sách chưa xác minh).

## Demo
- **URL kiểm tra trực tiếp:** http://127.0.0.1:3000/destinations/da-nang#accommodation

## Handoff / Next Step
- Dừng tại `READY_FOR_OWNER_REVIEW` chờ Product Owner kiểm tra trực tiếp trên trình duyệt.
