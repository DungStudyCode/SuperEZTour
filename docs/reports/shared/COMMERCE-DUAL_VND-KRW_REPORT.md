# COMMERCE-DUAL · READY_FOR_OWNER_REVIEW

## Thay đổi

[Shared Commerce](../../../packages/contracts/marketplace.js) phân biệt giá thủ công với giá nguồn KRW hoặc VND. API xác thực đơn vị, số nguyên và giới hạn trước khi tính giá. Dùng tỷ giá và bước làm tròn hiện có trên từng đơn vị trước khi nhân số lượng. Các engine hiện có giữ quy tắc riêng về đoàn, trẻ em, mùa, phụ phí, lượt chơi, vé và số khách trên du thuyền.

Admin tại /admin/products/prices liên kết đến màn hình chuyên biệt và quản lý các giá cơ sở đã công khai. Tour riêng dùng hai ô, nhập cả hai để đặt giá riêng, xóa một ô để tự quy đổi. Golf quản lý từng gói. Daily Tour quản lý từng nhóm khách và vùng đón. Honeymoon cho phép bật giá cho hai khách tại Cấu hình tư vấn. Gói chưa thiết lập tiếp tục báo giá. Bốn nhóm Lưu trú, Xe, Spa và Hướng dẫn viên tiếp tục tư vấn.

[Migration 043](../../../apps/api/migrations/043_commerce_dual.sql) chạy sau [042](../../../apps/api/migrations/042_private_tour_prices.sql). Thêm đơn vị nguồn, giá VND và lịch sử thay đổi cấu hình kể từ lúc nâng cấp. Giữ bản ghi và lịch sử cũ, không cập nhật hàng loạt sản phẩm. Bảng lịch sử chỉ dành cho nội bộ.

Khi thêm danh mục, đăng ký khả năng định giá trong marketCategories và đơn vị tính trong hợp đồng, dùng salePrices, validateSale và trường MarketFields. Nối quy tắc số lượng của sản phẩm với ước tính API và xác minh My Trip. Chỉ đưa vào dữ liệu công khai các trường giá bán đã kiểm tra. Thêm trường hợp vào kiểm thử liên thông.

## Xác minh cô lập

Build API, Admin và Web với Marketplace bật đạt. Kiểm tra kiểu API đạt. 67 test API, 15 Admin, 39 Web và 3 kiểm thử tiền tệ Web đạt. Vite cảnh báo kích thước chunk.

[Kiểm thử liên thông](../../../apps/api/tests/integration/commerce-dual.test.ts) chạy trên PostgreSQL 17 tạm, migration 001–043. Chrome nhập và lưu lại giá KRW qua Admin đã đăng nhập với CSRF. Trình duyệt gọi Fastify qua bộ điều phối Playwright, không giả lập số tiền. Đối chiếu UUID và trạng thái bán, kiểm tra PDP tiếng Việt và tiếng Hàn, chuyển tiền tệ, gọi createItem và refreshItem thật trong trình duyệt. Test gửi yêu cầu tư vấn qua /api/v2/leads, đối chiếu bản ghi PostgreSQL và đọc API chi tiết CRM cho từng loại tiền.

| Sản phẩm và lựa chọn | VND | KRW |
|---|---:|---:|
| Tour riêng 2 khách | 1.000.000 | 64.000 |
| Golf 2 người | 1.000.000 | 64.000 |
| Daily Tour 2 người lớn, 1 trẻ em và phí đón | 3.580.000 | 211.000 |
| Honeymoon 1 gói | 500.000 | 32.000 |
| Vé tham quan 2 vé | 1.000.000 | 64.000 |
| Du thuyền 1 cabin, 2 khách | 1.000.000 | 64.000 |

Kiểm tra danh sách sáu sản phẩm, dữ liệu thẻ Tour riêng cho Homepage, Marketplace và Destination, bốn nhóm chỉ tư vấn và các trường nội bộ cần loại khỏi API công khai. Đổi tỷ giá sang 19 cho vé tự quy đổi 25.000 KRW thành 475.000 VND, giá thủ công du thuyền giữ nguyên. Đã dọn PostgreSQL tạm.

## Giới hạn và bàn giao

Kiểm tra thẻ danh sách và CRM ở lớp API. Chưa thao tác từng trang đích, từng nút My Trip và màn hình CRM bằng trình duyệt. Chưa chạy trên dữ liệu canonical hoặc deploy. Kiểm thử dùng dữ liệu tổng hợp, không đánh giá số lượng bản ghi cũ thiếu đơn vị tiền. Chạy lại bằng node apps/api/tests/integration/commerce-dual.test.ts sau build với COMMERCE_BROWSER=true và COMMERCE_DISPOSABLE_PORT trỏ tới PostgreSQL cô lập trên loopback theo điều kiện đầu tệp test.
