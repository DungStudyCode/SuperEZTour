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
- Đối chiếu 16 ảnh phiếu Customer/Admin KO/VI tại 1920, 1366, 768 và 390px, không tràn ngang theo visual.json. Bốn ảnh dashboard VI bk-board-dashboard-*.jpg và ảnh demo-0.jpg đến demo-7.jpg.

- Cả 24 bộ bằng chứng đã đối chiếu lại theo mã, phiên bản và số tiền. Build test Admin và Customer, typecheck hai dự án đạt. Môi trường cô lập chỉ dùng cổng 3444.

## Kiểm tra bổ sung từ 09e4bfc

Đã đọc và mở SuperEZ-Admin-Bookings.html bằng Chrome. Giữ sidebar, header, modal CRM và thao tác trên báo giá hiện hữu. Bổ sung thẻ tổng quan, tab, lịch khởi hành, lọc, sắp xếp, phân công theo phiên bản Lead, CSV và điều hướng trong chi tiết. Giao diện dùng component dự án nên khác demo ở khung drawer và cách trình bày dịch vụ.

| Phạm vi | Bằng chứng trong Downloads/BOOKING-01 và kết quả |
|---|---|
| Admin | board-{vi,ko}{1920,1366,768,390}.jpg so với ref-admin-* và ref-detail-*. Chiều rộng tài liệu đúng viewport ở 8 lượt. |
| Dữ liệu bảng | 105 bản ghi tổng hợp nạp trực tiếp PostgreSQL cô lập để thử danh sách. Các luồng tài chính bên dưới tạo riêng qua Customer và CRM. |
| Lọc và sắp xếp | Chrome thử tên không dấu, tiền tệ, điểm đến, dịch vụ, trạng thái, nhân viên, từ ngày và đến ngày, 4 mức thu tiền. Thử hai chiều cập nhật, mã, ngày, tổng, đã thu và dư nợ. Tách tiền theo KRW/VND. |
| Phân trang | 15/25/50/100 dòng. CSV toàn bảng 105 dòng, CSV chọn chéo trang 2 dòng ngoài tiêu đề. PostgreSQL xác nhận cả 2 Lead đổi người phụ trách. |
| Thu nhiều lần | booking-multi.json. Thu thiếu, bù cọc, xác nhận, xuất phiếu và thu đủ 30.000 KRW vẫn VOUCHER. Trùng giao dịch 409, thu vượt 422, hủy khi còn tiền 409, hoàn thành trước chuyến 409. |
| Hủy sau thu | booking-cancel.json và finance.json. Khách yêu cầu hủy, Admin đảo 1.000 KRW rồi hủy. RLS bắt buộc cho thấy 0 sự kiện ngoài phạm vi và 8 trong phạm vi. Kiểm tra DB thông báo thấy 8 CHAT và 1 CREATED. |
| Tổng quan | Chrome kiểm tra 5 thẻ và 6 tab, gồm 45 cần xử lý, 15 chờ đối soát, 35 khởi hành trong tuần còn hiệu lực, 15 còn nợ, 75 đang xử lý và 70 chưa phân công. Mở lịch và xuất CSV 15 dòng bằng chọn cả trang. |
| Quá hạn | API từ chối thu trễ 409. Sau EXPIRE trong CRM, ảnh bk-expiry-{a,c}{1920,1366,768,390}.jpg ghi nhận số dư 0 ở hai phía. Giữ nguyên tổng gốc 30.000 KRW. |
| Đồng bộ | booking-settled.json. Mở lại qua mã Booking trong bảng Admin, CRM ghi nhận thu đủ và còn 0. Thay đổi đồng hồ trình duyệt không cho phép hoàn thành sớm trên máy chủ. |
| Kết thúc chuyến | Ngày dịch vụ đã qua, Admin xác nhận riêng. Customer, danh sách Admin và sự kiện COMPLETE khớp nhau. Xem bk-past-complete.jpg và bk-past-board.jpg. |

Build test Admin và Customer đạt. Typecheck Admin và API không báo lỗi. 6/6 kiểm thử Booking đạt, có kiểm tra ngày trả phòng cuối cùng. Đã dừng gateway 3444 và PostgreSQL 55437.

Giới hạn của hồ sơ tổng thể BOOKING-01 gồm thông báo mới chỉ đối chiếu ở DB trong lượt này và chưa chứng minh thay dịch vụ từ Catalog trong báo giá mới. Bảng phân trang phía trình duyệt trên tập đơn được phép đọc, chưa đo tải lớn hơn 105 đơn.
