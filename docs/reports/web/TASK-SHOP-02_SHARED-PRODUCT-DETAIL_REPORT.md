# Report SHOP-02

## Status

**READY_FOR_OWNER_REVIEW** · Customer UI prototype · 2026-11-30.

## Delivered

- Route dev `/marketplace/products/:slug`, stable product ID nội bộ, thẻ Marketplace là link và trang chi tiết dùng chung Navbar/Footer. Link quay lại mang query của danh sách. Session storage giữ vị trí cuộn theo query gần nhất.
- Thành phần dùng chung trong [ProductDetail.jsx](../../../apps/web/src/pages/Marketplace/ProductDetail.jsx) gồm ProductGallery, ConfigurationPanel, DemoDialog và RelatedProducts. CategoryContent dùng [metadata theo 10 danh mục](../../../apps/web/src/pages/Marketplace/productDetailData.js) để chọn trường cấu hình và nội dung riêng. Tour có lịch trình mở rộng, phần bao gồm/không bao gồm đọc fixture khi có.
- Gallery có thumbnail, album dạng modal rộng, điều hướng phím/vuốt khi có hơn một ảnh, lazy thumbnail và fallback. Ảnh lấy từ bộ assets minh họa và Commerce fixtures hiện có. Tham khảo cách bố trí gallery và cấu hình từ [BOB Tour](https://www.bobtour.kr/shop_view/?idx=94) và [Klook](https://www.klook.com/).
- Panel sticky hiển thị ngày, số lượng, tùy chọn, chi phí và tổng KRW. Dùng Commerce Pricing Engine cho fixture tương thích. Các mẫu fixed chỉ minh họa phép tính theo đơn vị, gồm phòng/đêm. Quote-only hiển thị yêu cầu báo giá và tổng trống. Mobile có thanh cố định dẫn đến cấu hình.
- Trường cần Admin quản lý sau này gồm stable ID/slug, trạng thái bán, locale, category, destination, gallery/alt/video, thuộc tính và section theo loại, itinerary, include/exclude, policy/FAQ, package/options, pricing model/basis, điều kiện phụ thu và related IDs.

## Verification

- Kiểm có mục tiêu xác nhận 23 slug duy nhất, đủ 10 cấu hình, tổng tour 4 khách **2.160.000 KRW** và 2 khách **1.320.000 KRW**, mẫu lưu trú **740.000 KRW** cho 2 phòng × 2 đêm, ngày checkout không hợp lệ và quote-only.
- Chromium 1440/820/390 px kiểm bố cục và overflow, KO/VI, mở từ danh sách, gallery và Escape, thay đổi số khách/ngày, refresh, filter và scroll khi quay lại. Back về danh sách trang 2 khôi phục đúng 16 thẻ và scroll 700 px. Đã duyệt 10 nội dung theo danh mục, trạng thái chưa mở bán, quote-only và route thiếu sản phẩm. Không ghi nhận lỗi console Marketplace trong lượt kiểm.
- Commerce **31/31**, Web **39/39**, production build đạt. Đã kiểm bundle để xác nhận route và mẫu SHOP-02 được loại bỏ. Build có cảnh báo kích thước chunk.
- [Desktop](../../../audit-evidence/shop-02-desktop.png) · [Mobile](../../../audit-evidence/shop-02-mobile.png).

## Limitations

Dữ liệu, giá, ảnh và chính sách chỉ phục vụ review. Sản phẩm mẫu chưa mở bán. Hai CTA mở thông báo prototype, không lưu chuyến đi hoặc gửi lead. Gallery chỉ hiển thị số ảnh có nguồn và chưa có nguồn video phù hợp. Lưu trú dùng specimen của SHOP-01. Handoff kỹ thuật với Accommodation do WEB_AGENT sở hữu còn cần xác nhận trước khi tích hợp thật.

## Demo

Dùng Customer dev server hiện hành hoặc chạy `npm run dev:web` từ root. [Marketplace](http://127.0.0.1:3000/marketplace).

| Danh mục | URL demo |
|---|---|
| Tour riêng | [Gói nghỉ dưỡng Đà Nẵng](http://127.0.0.1:3000/marketplace/products/da-nang-private-pool-villa-4n5d) |
| Lưu trú | [Phòng resort](http://127.0.0.1:3000/marketplace/products/demo-resort) |
| Xe riêng | [Đón tiễn sân bay](http://127.0.0.1:3000/marketplace/products/da-nang-private-airport-transfer) |
| Golf | [Lượt golf 18 hố](http://127.0.0.1:3000/marketplace/products/demo-golf) |
| Vé tham quan | [Vé Đà Nẵng](http://127.0.0.1:3000/marketplace/products/da-nang-major-attraction-ticket-pass) |
| Trải nghiệm | [Tour Bà Nà](http://127.0.0.1:3000/marketplace/products/da-nang-ba-na-hills-private-day-tour) |
| Ẩm thực | [Phiếu ẩm thực](http://127.0.0.1:3000/marketplace/products/da-nang-coastal-seafood-dining-voucher) |
| Du thuyền | [Du thuyền Hạ Long](http://127.0.0.1:3000/marketplace/products/demo-cruise) |
| Spa & Wellness | [Phiếu spa](http://127.0.0.1:3000/marketplace/products/da-nang-wellness-aroma-spa-voucher) |
| Hướng dẫn viên | [Hướng dẫn viên tiếng Hàn · báo giá riêng](http://127.0.0.1:3000/marketplace/products/da-nang-korean-speaking-local-guide) |

## Handoff / Next Step

[SHOP-02-WEB](../../../.agents/HANDOFF.md#shop-02-web). Chờ Product Owner nghiệm thu giao diện. Mọi kết nối Accommodation, Trip Builder, Consultation và công việc quản trị chờ phân công và review tương ứng.
