# MEDIA-LIBRARY · Thư viện dùng chung

## Phạm vi

Admin dùng MediaLibraryPicker và MediaBrowser tại /admin/media, trong sản phẩm, lịch trình, lưu trú và hạng phòng, nội dung và Blog. Bộ chọn lọc theo loại tệp của vị trí đích. Cấu hình ảnh trang chủ, ảnh điểm đến trên trang chủ và tìm kiếm, ảnh chia sẻ mặc định nằm tại Thư viện Media. Ảnh chia sẻ được thiết lập khi JavaScript chạy, chưa xác minh trình thu thập dữ liệu mạng xã hội.

## Lưu trữ

Migration 044 sau 043 bổ sung metadata, vị trí website và view tra cứu tham chiếu. Giữ SHA-256 và đường dẫn gốc, cache WebP cho ảnh mới và tạo theo yêu cầu với ảnh cũ. Video dùng xem trước trong trình duyệt. Gỡ khỏi sản phẩm chỉ thay liên kết. Thùng rác có khôi phục và không cho chuyển tài nguyên đang dùng vào thùng rác. Không có thao tác xóa vật lý.

## Xác minh

Build API, Admin, Customer bật Marketplace đạt. 67 test API, 15 Admin, 39 Customer đạt. Vite cảnh báo kích thước chunk. Kiểm thử riêng tại apps/api/tests/integration/media-library.test.ts chạy sau khi build Admin và Customer bằng Node với MEDIA_DISPOSABLE_PORT của PostgreSQL 17 cô lập, user và database dual_test. Chrome headless dùng Fastify inject, PostgreSQL và thư mục tạm, không qua gateway.

Chrome xác nhận kéo thả ba PNG gồm một bản trùng cho hai ID, xem lớn, lưu mô tả KO/VI và thẻ, tìm kiếm, lọc, thumbnail, upload WebM, từ chối và thử lại PNG lỗi. Đã kiểm tra thùng rác, khôi phục, ảnh bìa Homepage và thẻ og:image trong DOM Customer. Trên Tour riêng, chọn nhiều qua tìm kiếm, kéo đổi thứ tự, chọn đại diện và lưu. Sau tải lại, DB giữ thứ tự, bìa và trạng thái draft ban đầu. API trả 409 khi gỡ tài nguyên đang được tham chiếu khỏi thư viện. Đã đo cửa sổ ở 1280 và vị trí nút xác nhận ở 390 px. Đã dọn container và thư mục tạm.

## MEDIA-FILTER · Tương thích Shared API

Log gateway localhost trước sửa ghi nhận GET media với q rỗng, page=1 và kind=image trả 200. Thêm destination=phu-quoc trả 422. Các tham số category, from, to, place và trash cũng bị từ chối. Chưa xác định mã build của Shared API. Admin dùng phản hồi trang đầu để nhận biết filtersVersion. API cũ chỉ nhận page và kind từ bộ chọn, Admin lọc danh sách trước khi chia trang và ưu tiên điểm đến. API mới xử lý lọc và sắp xếp trong SQL. Không chuyển đổi dữ liệu cũ.

Phiên Chrome có đăng nhập tại localhost:3443 xác nhận 338 tệp, 336 ảnh, 31 ảnh Phú Quốc, 3 ảnh khi kết hợp Tour riêng và từ khóa Phú Quốc. Chọn hai ảnh qua tìm kiếm và phân trang, đặt bìa, gắn ảnh vào ngày trong lịch trình, đóng và mở lại vẫn giữ tên tour sửa thử. Không lưu. Khoảng 2020–2028 trả 338 tệp, từ 2030 trả 0. Đảo ngày có cảnh báo, sau đó đã sửa phần số đếm cũ. Log sau sửa có 200 và 499 khi hủy request, không ghi nhận thêm 422 Media trong lượt thử.

Kiểm thử apps/admin/tests/media-query.test.ts và apps/api/tests/integration/media-library.test.ts với MEDIA_API_ONLY=true trên PostgreSQL tạm kiểm tra upload, checksum, ảnh không có metadata, tìm kiếm và phân trang. Không upload lên canonical. API cũ thiếu dữ liệu phân loại nên dùng tên tệp, ảnh bìa trong danh mục và liên kết của sản phẩm đang chỉnh sửa. Tệp thiếu mọi dấu hiệu phân loại vẫn có trong danh sách đầy đủ. Chưa xác minh giao diện từng phân hệ. Chưa deploy.

## Giới hạn

Chưa đo tải với kho lớn. Tìm kiếm và tra cứu nơi dùng trong JSON có thể quét nhiều dữ liệu và nhận nhầm chuỗi 64 ký tự hex. Chưa chạy lưu và tải lại riêng từng loại sản phẩm, hạng phòng và Blog. Chưa chạy migration trên canonical, chưa deploy, chưa kiểm tra đồng bộ giữa hai môi trường đang chạy. Không đổi cấu hình kho dùng chung hoặc trạng thái kinh doanh.
