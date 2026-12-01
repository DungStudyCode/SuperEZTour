# Report SHOP-01

## Status

**READY_FOR_OWNER_REVIEW** · Customer UI prototype · 2026-11-30.

## Delivered

- Marketplace tái sử dụng Navbar, Footer, LanguageContext, các ID HOME-03, danh sách 10 điểm đến, Commerce fixtures và hàm starting-price hiện có. Tham khảo cách tổ chức điểm đến và danh mục của [BOB Tour](https://www.bobtour.kr/) để xây giao diện riêng của Super EZ Tour.
- 11 mục điều hướng gồm Tất cả và 10 danh mục. 23 thẻ minh họa từ 17 Commerce fixtures và 6 mẫu UI không thương hiệu. Dùng ảnh minh họa HOME-03, không nhân bản dữ liệu Accommodation của WEB_AGENT.
- Search theo tên KO/VI, bộ lọc điểm đến và facet theo danh mục, sắp xếp tên hoặc giá, xóa bộ lọc, Load More, empty state và URL state. Giá chỉ lọc/sắp xếp trong một đơn vị và điều kiện tính giá chung, giá chưa xác định hiển thị yêu cầu báo giá.
- HOME-03 nối 10 thẻ và CTA sang Marketplace trong dev, với link phụ giữ bốn đích cũ. `private-tours` giữ ID ổn định và ánh xạ query `category=tours`. URL hỗ trợ `destination=<stable-id>`.
- Source gồm [Marketplace module](../../../apps/web/src/pages/Marketplace), [App route](../../../apps/web/src/App.jsx), [HOME-03 section](../../../apps/web/src/pages/Home/sections/ProductCollection) và chỉnh đích link Home trong Header, MegaMenu và MobileMenu để dùng lại Navbar từ route mới.

## Verification

- Chromium 1440/820/390 px xác nhận grid 4/3/2 cột và không tràn ngang. Kiểm KO/VI, 11 mục điều hướng, 10 điểm đến, facet lưu trú và xe riêng, giá/đơn vị, drawer mobile, empty/reset, CTA chi tiết prototype, Load More 8→16 và Back/Forward khôi phục filter/sort. Click từ HOME-03 mở đúng Tour riêng, kiểm đủ 10 URL, CTA tất cả và 4 link cũ. Console không ghi nhận lỗi trong lượt kiểm Marketplace.
- Kiểm tra dữ liệu mục tiêu đạt với category mapping, search không dấu, destination, facet, basis/range/sort và quote-only. Web **39/39**, Commerce **31/31**, production build **PASS** với cảnh báo kích thước chunk. Bundle production không chứa route hoặc fixture marker SHOP-01.
- [Desktop](../../../audit-evidence/shop-01-desktop.png) · [Mobile](../../../audit-evidence/shop-01-mobile.png).

## Limitations

Route và entry SHOP-01 chỉ có trong Vite dev. 10 điểm đến đều chọn được trong bộ lọc. Dữ liệu hiện có để demo tập trung vào Đà Nẵng, Hà Nội, Phú Quốc và Hạ Long. Giá và ảnh là minh họa. CTA chi tiết hiển thị thông báo prototype vì cấu hình bán và action của Commerce hiện có gắn với ngữ cảnh khác. Admin, API catalog, đặt chỗ và thanh toán thuộc phạm vi sau.

## Demo

Chạy `npm run dev:web` từ root hoặc dùng Customer dev server hiện tại. Mở [Marketplace](http://127.0.0.1:3000/marketplace) hoặc [HOME-03](http://127.0.0.1:3000/#product-collection) và chọn thẻ.

1. Chọn Tour riêng, Lưu trú, Xe riêng và Golf để kiểm bộ lọc thay đổi theo danh mục.
2. Chọn cơ sở giá, đặt min/max, đổi thứ tự, dùng Back/Forward và đổi KO/VI.
3. Kiểm drawer mobile, kết quả rỗng, xóa bộ lọc, Load More và thông báo chi tiết prototype.

## Handoff / Next Step

[SHOP-01-WEB](../../../.agents/HANDOFF.md#shop-01-web) sẵn sàng Owner Review. HOME-05 và các task trang trí Homepage tạm hoãn. Chờ Product Owner nghiệm thu trước khi mở task tiếp theo.
