# Report HOME-03

## Status

**OWNER_ACCEPTED** · ADMIN_AGENT · Visual Category Collection · 2026-11-30. Product Owner đã nghiệm thu và chấp thuận P01–P06.

## Delivered

- [Product Collection](../../../apps/web/src/pages/Home/sections/ProductCollection/ProductCollection.jsx) nằm ngay dưới Hero, trước Destination Discovery. Desktop 5 cột, tablet 3 cột, mobile 2 cột.
- [Category definitions](../../../apps/web/src/pages/Home/sections/ProductCollection/productCategories.js) là metadata điều hướng song ngữ gồm ID ổn định, nội dung, ảnh, thứ tự, visibility, sale status và navigation target. Commerce Foundation giữ taxonomy và inventory của luồng hiện có.
- **Đã nối nội dung hiện có** — Tour riêng → Signature Journeys, Lưu trú → Showcase Đà Nẵng, Trải nghiệm → Travel Themes, Ẩm thực → Culinary Đà Nẵng.
- **Đang chuẩn bị** — Xe riêng, Golf, Vé tham quan, Du thuyền, Spa & Wellness, Hướng dẫn viên và CTA Khám phá tất cả sản phẩm. Các mục này có trạng thái rõ ràng và không có link giả.
- [10 ảnh JPEG](../../../apps/web/public/assets/home/product-collection) từ công cụ ImageGen tích hợp. Prompt yêu cầu contact sheet 5×2, ảnh editorial Việt Nam, ánh sáng tự nhiên và không có thương hiệu, với 10 chủ thể theo thứ tự cặp khách ở vùng karst, resort nhiệt đới, xe riêng ven biển, sân golf, vé trước cổng cổ, làm đèn lồng, món Việt, du thuyền Hạ Long, spa và hướng dẫn viên xem bản đồ. Section ghi rõ ảnh minh họa.

- Mô tả Lưu trú và Ẩm thực đã chuyển sang phạm vi toàn Việt Nam trong KO/VI. Hai liên kết tạm tiếp tục mở Showcase và Culinary tại Đà Nẵng cho đến khi SHOP-01 sẵn sàng. Layout Visual Category Collection và ảnh minh họa prototype được giữ nguyên.

## Verification

- Web tests **39/39**. Targeted data check xác minh 10 ID và thứ tự duy nhất, song ngữ, 10 file ảnh, 4 navigation targets và trạng thái bán. Production build **PASS**, còn cảnh báo kích thước chunk.
- Chromium 1440/768/390 px xác nhận grid 5/3/2 cột, KO/VI, 4 thẻ có đích và 6 thẻ đang chuẩn bị. Kiểm tra ảnh tải đủ 10. Mô phỏng lỗi ảnh xác nhận fallback giữ nguyên chiều cao khung. Tab đi qua các thẻ có đích và Enter mở đúng Travel Themes. Phần được kiểm không phát sinh overflow, console Home không ghi nhận lỗi.
- [Ảnh desktop](../../../audit-evidence/home-03-desktop.png) · [Ảnh mobile](../../../audit-evidence/home-03-mobile.png).

Kiểm tra closure bằng Node đạt. Đã đối chiếu chính xác bốn chuỗi KO/VI, hai đích điều hướng tạm, đường dẫn ảnh và trạng thái hiển thị của hai danh mục, tổng 10 danh mục, 4 liên kết và CTA Marketplace chưa nối. Ảnh chụp ở trên là bằng chứng trước chỉnh copy.

## Limitations

Các liên kết phục vụ khám phá nội dung hiện hữu. Marketplace và giao dịch thuộc phạm vi sau. Kiểm tra giao diện được thực hiện trên Chromium local. Kiểm tra layout shift tập trung vào khung ảnh và fallback.

## Demo

[Homepage · Product Collection](http://127.0.0.1:3000/#product-collection). Dùng Customer dev server hiện tại hoặc chạy `npm run dev:web` từ root khi cổng 3000 trống.

1. Cuộn từ Hero xuống, xác nhận thứ tự section và 10 thẻ ảnh.
2. Kiểm tra bố cục desktop/tablet/mobile, chuyển KO/VI.
3. Dùng Tab/Enter mở thẻ có đích. Kiểm trạng thái đang chuẩn bị của các danh mục còn lại và CTA cuối section.

## Handoff / Next Step

[HOME-03-WEB](../../../.agents/HANDOFF.md#home-03-web) cung cấp scope và ID điều hướng cho WEB_AGENT, WEB_LEAD và ADMIN_LEAD. HOME-01 ở DEFERRED_POLISH. [HOME-FINAL](../../../.agents/ACTIVE_TASKS.md#home-final) tiếp nhận spacing và visual polish. [SHOP-01](../../../.agents/ACTIVE_TASKS.md#shop-01) tiếp nhận kết nối Marketplace. [ADMIN-CATEGORY-MANAGEMENT](../../../.agents/ACTIVE_TASKS.md#admin-category-management) theo dõi yêu cầu quản trị danh mục với mã đề xuất. HOME-05 chờ giao việc riêng.
