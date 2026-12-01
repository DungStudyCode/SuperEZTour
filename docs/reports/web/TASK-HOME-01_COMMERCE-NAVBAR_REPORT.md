# Report HOME-01

## Status

**READY_FOR_OWNER_REVIEW** · ADMIN_AGENT · Fast UI Mode · 2026-11-30.

## Delivered

- Homepage Navbar giữ logo, Search, KO/VI và tư vấn. Nhóm điều hướng gồm Điểm đến, Khám phá sản phẩm và Về chúng tôi. Chuyến đi của tôi dẫn đến Trip Builder hiện có tại Đà Nẵng.
- Mega Menu điểm đến giữ 10 mục Bắc–Trung–Nam và CTA đến section Điểm đến. Điểm đến published mở route hiện có, các điểm đến khác mở tư vấn theo điểm đến.
- Mega Menu sản phẩm hiển thị 9 danh mục KO/VI. Tour riêng tới Signature Journeys, Lưu trú và Ẩm thực tới section Đà Nẵng tương ứng, CTA chung tới phần Dịch vụ trên Home. Desktop dùng disclosure, tablet/mobile dùng drawer.
- Source thay đổi trong [Header.jsx](../../../apps/web/src/components/layout/Header/Header.jsx), [MegaMenu.jsx](../../../apps/web/src/components/layout/MegaMenu/MegaMenu.jsx), [MegaMenu.css](../../../apps/web/src/components/layout/MegaMenu/MegaMenu.css), [MobileMenu.jsx](../../../apps/web/src/components/layout/MobileMenu/MobileMenu.jsx).

## Verification

- Web tests 39/39 và locale parity PASS. Vite production build PASS, có cảnh báo kích thước chunk.
- Chromium 1440, 1024, 768, 390 và 320 px: kiểm hai Mega Menu, KO/VI, nội dung/destinations, Search, CTA tư vấn, Enter/Tab/Escape, click outside, focus return và overflow. Console Home không ghi nhận lỗi trong lượt kiểm. Route Đà Nẵng có đủ anchor cho Trip Builder, Lưu trú và Ẩm thực. Đã mở Trip Builder từ Navbar và xác nhận deep link cuộn tới section. Route Hà Nội mở từ drawer mobile.
- [Desktop · Product Mega Menu](../../../audit-evidence/home-01-products-desktop.png) · [Mobile · Destination drawer](../../../audit-evidence/home-01-destinations-mobile.png).

## Limitations

Phương tiện riêng, Golf, Vé & Trải nghiệm, Du thuyền, Spa & Wellness và Hướng dẫn viên hiện là danh mục đang chuẩn bị. CTA chung dùng section Dịch vụ hiện có. Chuyến đi của tôi mở Trip Builder Đà Nẵng theo route hiện hữu, không có giỏ hàng hoặc màn hình tổng hợp chuyến đi. Báo cáo kiểm thử áp dụng cho Chromium local.

## Demo

Mở [Homepage local](http://127.0.0.1:3000/). Dùng runtime dev hiện tại hoặc chạy `npm run dev:web` từ root khi cổng 3000 trống.

1. Mở Điểm đến, kiểm 10 mục và CTA toàn bộ điểm đến. Thử một điểm đến đã mở và một điểm đến dẫn vào tư vấn.
2. Mở Khám phá sản phẩm, kiểm ba nhóm có đích hiện có, sáu nhóm đang chuẩn bị và CTA tới Dịch vụ.
3. Đổi KO/VI, tìm kiếm, mở tư vấn và Chuyến đi của tôi. Thử Tab/Escape và bấm ngoài ở desktop, sau đó lặp lại trong drawer mobile.

## Handoff / Next Step

[HOME-01-WEB](../../../.agents/HANDOFF.md#home-01-web) sẵn sàng cho Owner Review. Phân công tạm ACC-W02 đã được thay bằng HOME-01. Thiết kế ACC-W02 được bàn giao, checkout chưa có source Explorer. HOME-02 chờ giao việc riêng.
