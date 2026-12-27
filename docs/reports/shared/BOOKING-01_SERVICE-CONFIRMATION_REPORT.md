# BOOKING-01 · Quản lý đặt dịch vụ

## PARTIALLY_VERIFIED

Nền main bd4e4f3. Chỉ cho phép Booking ở chế độ test. Không triển khai, không thay đổi canonical, không phát sinh thanh toán hoặc liên hệ nhà cung cấp. Môi trường thử dùng hai phiên Chrome độc lập, nginx https://localhost:3444, Fastify 4437 và PostgreSQL disposable 55437. API và DB của từng kịch bản đã đóng. Đã dừng nginx QA và cụm PostgreSQL thử.

## Luồng đã kiểm tra

Form Customer → Chat và Lead Detail → gửi V1 → yêu cầu sửa → đồng ý V2 → gửi hồ sơ đoàn → kiểm tra từng dịch vụ → yêu cầu cọc → báo chuyển → đối soát → đặt dịch vụ → xác nhận đơn → phát hành phiếu → thu phần còn lại. Xác minh 24 mã riêng và thứ tự sự kiện trong PostgreSQL. Mỗi hàng là cấu hình thử đại diện. Các lượt chạy trong quá trình tích hợp, chưa chạy lại toàn bộ trên bản cuối.

| Luồng | Guest VI · VND | Account KO · KRW |
|---|---|---|
| Tour riêng | BK-540FE445B7B84EF1 | BK-475AD79570C343E4 |
| Daily Tour | BK-FBDE3C7A6CD94C9F | BK-2752DEA1F2EA47B6 |
| Honeymoon | BK-5AE823BD11284491 | BK-527CC764658A4CA7 |
| Golf | BK-20E0882ADDF84963 | BK-BE8AB7F1D6C1433D |
| Vé tham quan | BK-53D8F31EA2FA4D47 | BK-0885CBAB07594100 |
| Du thuyền | BK-BB64ADF5BFDD40B3 | BK-46726C0589BC4B9E |
| Lưu trú | BK-9A43E7AD8FFF45BB | BK-AA0B8048663F4E24 |
| Xe riêng | BK-3EBF56E189594957 | BK-A905A49E72184173 |
| Spa | BK-64C40795F9D04079 | BK-62A630F250094F7A |
| HDV | BK-F9CEC8A951314977 | BK-865B01FE44F94412 |
| My Trip | BK-A8E7CFFC8D184EEB | BK-85F74EB0AC3140A6 |
| Tư vấn chung | BK-A97E4EF4A53444EC | BK-922B814438BF4A6F |

Các bằng chứng nằm tại Downloads/BOOKING-01 của máy kiểm thử. Đối chiếu booking-{guest-vi hoặc account-ko}-{0…9, trip, general}.json theo thứ tự bảng và ảnh bk-…-0.jpg đến bk-…-7.jpg. Trạng thái 2 hết chỗ được thử trên My Trip gồm Vé và Spa. Tám ảnh demo-0.jpg đến demo-7.jpg là mẫu tham chiếu. Phiếu voucher-account-ko-trip.pdf và voucher-guest-vi-trip.pdf mỗi tệp một trang. Đã đọc được chữ Hàn, Malgun Gothic, số tiền và không thấy dấu hiệu chi phí hay ghi chú thử nội bộ.

- negative.json ghi nhận chưa có Booking khi mới đồng ý, retry 200, đổi nội dung cùng khóa và tạo trùng 409, hai cập nhật đồng thời 200/409, truy cập chéo 404, khách chốt đơn 403 và yêu cầu cọc sớm 422. V2 hết chỗ, đề nghị báo giá lại, đồng ý V3, tạo đơn mới, yêu cầu hủy rồi hủy thành công.
- staff.json ghi nhận thay đổi quyền giữa hai chuyên viên qua API thật. Người cũ nhận 404, người mới nhận 200 và không thấy giá vốn.
- migration.json ghi nhận 052 → 053, chạy lặp không đổi, rollback 053 lúc chưa có đơn và áp dụng lại. Không xóa lịch sử khi rollback có đơn.
- Build Admin và Customer test, typecheck API và Admin, lint AccountWorkspace, 75 kiểm thử đạt. Hết hạn, cọc cố định, thanh toán thiếu, điều chỉnh và thời hạn giữ chỗ đã kiểm tra ở tầng nghiệp vụ.

## BOOKING-01A và nghiệm thu bổ sung

- Sửa thời điểm mở phiếu khi Lead Detail vừa gắn vào DOM. Chrome mở đúng mã từ danh sách Admin và Account, tải lại đường dẫn trực tiếp vẫn đúng đơn. Dùng drawer Lead Detail ngay trên /admin/bookings. Bằng chứng board.json, bk-board-drawer.jpg và bk-account-ko-trip-account.jpg.
- Dashboard tách KRW/VND, loại đơn hủy, hết hạn và thay báo giá khỏi công nợ. Kiểm tra tìm mã, trạng thái, địa điểm, loại, nhân viên, sắp xếp công nợ và CSV theo bộ lọc bằng tài khoản Admin. Đã chuyển chuyên viên qua UI trong CRM. Hai lần PATCH 200, quyền truy cập hai phiên đổi từ 200/404 sang 404/200. Xem bk-board-assign-0.jpg và bk-board-assign-1.jpg.
- Phiếu 15 dịch vụ KO và VI có 2 trang, lần lượt 9 và 6 dòng cùng ảnh. Tổng 464.000 KRW, đã thu 116.000 và 348.000 KRW. Kiểm tra chữ Hàn Malgun Gothic, tiếng Việt, giới hạn trang và chuỗi đánh dấu nội bộ. Xem voucher-multi.pdf và voucher-vi-many.pdf.
- Đối chiếu 16 ảnh phiếu Customer/Admin KO/VI tại 1920, 1366, 768 và 390px, không tràn ngang theo visual.json. Bốn ảnh dashboard VI bk-board-dashboard-*.jpg và ảnh demo-0.jpg đến demo-7.jpg. Chưa có SuperEZ-Admin-Bookings.html để đối chiếu riêng BOOKING-01A. Dashboard hiện dựa vào yêu cầu văn bản và component Admin.
- Cả 24 bộ bằng chứng đã đối chiếu lại theo mã, phiên bản và số tiền. Build test Admin và Customer, typecheck hai dự án đạt. Môi trường cô lập chỉ dùng cổng 3444.

## Cần xác minh tiếp

- Đối chiếu demo Admin khi có file, chạy bảng nhiều trang, lọc ngày, kiểm tra dashboard KO và công nợ trên tập dữ liệu nhiều trạng thái.
- Kiểm tra E2E hết hạn, thu thiếu, điều chỉnh, RLS theo vai trò và thông báo nhận ở đầu cuối. Kiểm tra thay dịch vụ từ Catalog trong báo giá mới. Lệnh Chrome kiểm thử tài chính bổ sung bị hệ thống duyệt quyền tự động từ chối do hết tín dụng workspace. Chưa xác nhận toàn bộ trên bản cuối.
