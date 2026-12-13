# DAILY-TOUR-01 · Quản lý sản phẩm Daily Tour

2026-12-13 · WEB_AGENT · main · Đã phát hành b5e6adc.

Customer dùng chung một renderer cho dữ liệu quản trị và tour cũ. Admin tại `/admin/products/daily-tours` quản lý nội dung KO/VI, ảnh, lịch trình, nhóm khách, vùng đón, giá và chi phí, chính sách, hiển thị và trạng thái bán. Không có bản đồ hay lựa chọn xe.

API tính giá KRW/VND, phụ phí và lợi nhuận theo từng dòng. Dữ liệu công khai loại bỏ chi phí và nhà cung cấp. Phần nội dung JSON công khai giới hạn 12.000 ký tự. Khi chưa rõ vùng đón, khách chỉ thấy tạm tính. My Trip và tư vấn kiểm tra lại phiên bản giá trước khi lưu yêu cầu vào CRM.

## Xác minh trước phát hành

- API 63/63, Web 39/39, Admin 15/15. Typecheck API đạt. [Kiểm thử giá](../../../apps/api/tests/unit/daily-tour.test.ts) xác nhận 2 người lớn và 1 trẻ em đón phía Bắc hết 207.000 KRW hoặc 3.580.000 VND.
- [Kiểm thử PostgreSQL](../../../apps/api/tests/integration/daily-tour.test.ts) đạt với migration 001–039, quyền runtime, lưu và ẩn sản phẩm, chống sửa giá, chống gửi trùng và outbox. Dùng cụm riêng cổng 55434 và dữ liệu giả.
- Chrome với API cô lập đạt KO/VI ở 1440, 820 và 390 px, gallery, ảnh lịch trình, giá, My Trip, tư vấn có mã nhận, 8 tab Admin, tạo nháp và sửa tên hiển thị lại trên Customer. Đã thử giảm chuyển động và CPU chậm 6 lần. Cấu hình tài khoản và thông báo Admin trả 404 do tắt trong môi trường thử. Sau lượt Chrome, bổ sung đọc lịch trình cũ và nhận diện trùng khi đổi token, chạy lại Web và PostgreSQL, chưa chạy lại Chrome cho hai trường hợp này.

## Phát hành trên canonical

Đã sao lưu 4 schema ứng dụng, kiểm tra đọc toàn bộ archive bằng pg_restore và xác minh SHA-256 trên máy release. Backup ID `daily-tour-01-20261213T141400Z-M4QIPV6B`. Không tạo DB phụ. Lịch sử trước phát hành đến 035, hàm của 037 và 038 đã tồn tại. Migrator chuẩn chạy 036, 037, 038, [039](../../../apps/api/migrations/039_daily_tour_management.sql) theo thứ tự. Kiểm tra lại lịch sử và quyền INSERT, EXECUTE đạt.

Build và deploy qua scripts/production/deploy.sh all --marketplace từ main sạch. API 20261213-212131-b5e6adc-c73cff91, Web 20261213-212136-b5e6adc-7b2706b5, Admin 20261213-212207-b5e6adc-d9bab100. ViVu HTTP 200 trước và sau. Bản phát hành chỉ gồm Daily Tour trên nền main. Trong workspace chung, dựng lại PhuQuocArrivalScene theo cấu hình SC01, bộ ảnh đã được khôi phục, giữ SC02. Build đầy đủ không loại import và 26/26 kiểm thử hiệu năng đạt. Phần Phú Quốc đang phát triển không nằm trong bundle Production này.

Trong container API đang phục vụ, dùng quyền runtime và giao dịch trên canonical để tạo nháp, sửa, công khai, đọc published_products, xác minh 207.000 KRW và 3.580.000 VND, tạo snapshot My Trip và kiểm tra tư vấn gửi lặp trả cùng mã. Đã rollback và xác minh sản phẩm không tồn tại. Không lưu lead hoặc đưa ảnh mẫu ra công khai.

Chrome trên localhost và superez.site mở My Trip, health 200, Admin chưa đăng nhập 401, tour không tồn tại 404 và tư vấn thiếu dữ liệu 422. Local kiểm tra thêm lịch trình cũ, nhận diện trùng khi đổi token, phân biệt số khách và cuộn tới tiêu đề PHU QUOC. Không có phiên Admin đăng nhập trong trình duyệt kiểm thử và chưa có Daily Tour thật trên canonical. Chưa xác nhận toàn bộ luồng bằng thao tác UI đã đăng nhập trên production.
