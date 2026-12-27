# BOOKING-01 · Quản lý đặt dịch vụ

## CONSULTATION-04 · Kiểm tra bổ sung từ 70d51dda

### Kết quả mới

- Đã mở 6 demo trong Downloads bằng Chrome, gồm SuperEZ-Admin-CRM/SuperEZ-Admin-CRM.html. CRM dùng lại khung Admin, bổ sung bốn thẻ theo phạm vi được cấp, lọc quá hẹn, tách tab hội thoại và bổ sung thông tin chuyến đi, nguồn, giá tạm tính. Chrome KO và VI kiểm tra 1920, 1366, 768, 390px không tràn ngang. Chuyển bốn thẻ trả số dòng đúng với dữ liệu thử và mở được hộp thư. Ảnh trước crm-before-*.jpg, sau crm4-*.jpg và tham chiếu demo-final-*.jpg ở Downloads/BOOKING-01. CRM vẫn hiển thị thông tin đã che, chưa đối chiếu mọi trạng thái của drawer với demo.
- Chat Customer và Admin nhận tín hiệu SSE từ PostgreSQL LISTEN/NOTIFY. Server chỉ phát tín hiệu thay đổi, dữ liệu vẫn qua API kiểm quyền. Đo Chrome 3444 khi ép gián đoạn stream, phía khách vẫn nhận tin qua dự phòng. Sau khi SSE nối lại, 0 lần đồng bộ dư trong 4,3 giây. Stream có thời hạn 60 giây, trình duyệt đăng ký lại sau khi đóng.
- Tin chưa gửi được mã hóa AES-GCM trong IndexedDB. Khóa phụ thuộc phiên và hội thoại, chỉ trả sau khi kiểm quyền. Bản ghi hết hạn sau 24 giờ và được dọn khi khôi phục. Chrome xác minh đóng tab offline và mở lại đúng hội thoại, tải lại cùng hai tab, 2 lượt gửi chỉ có 2 dòng DB. Khi xóa cookie, ô gửi bị khóa và không có dòng mới. Khi chuyển A → B, hàng đợi A không gửi và DB vẫn 0. Khôi phục đúng phiên A ghi 1 tin, hàng đợi về 0. Chưa kiểm tra đầy dung lượng IndexedDB. Nếu trình duyệt chặn lưu trữ, không bảo đảm khôi phục sau đóng tab. Phiên mới không giải mã được tin của phiên cũ.
- Tài chính qua UI Chrome và API cô lập. Từ chối báo chuyển sai, nhận lại, thu thiếu 1.000 KRW, khóa xác nhận, giao dịch trùng 409, thu vượt 422, hủy khi còn tiền 409. Khách yêu cầu hủy, Admin đảo bút toán, số dư đã thu về 0 và hủy thành công. RLS thấy 0/10 sự kiện khi thiếu/có scope. Xem booking-finance4.json và finance4.json. Thêm regression cho báo chuyển chờ xử lý lúc quá hạn, quyền thu tiền và đảo từng khoản sau xuất phiếu. 17/17 kiểm thử đạt. Typecheck Admin/API không báo lỗi và build test hai ứng dụng đạt. Vite vẫn cảnh báo kích thước chunk.

### Hiệu năng QA

Chrome Customer và Admin, đo 10 giây chờ sau khi mở hội thoại. CPU là thời gian tiến trình Node chia thời gian thực, RSS là ảnh chụp tiến trình gồm cả công cụ kiểm thử. Mỗi lượt gửi 6 tin hai chiều. p95 theo thứ hạng gần nhất bằng giá trị lớn nhất ở mẫu nhỏ này.

| Chỉ số | Trước | Sau |
|---|---:|---:|
| Request API mỗi giây khi chờ | 5,30 | 0 |
| CPU theo một lõi | 7,04% | 2,98% |
| RSS MiB | 217,18 | 233,27 |
| Trung vị gửi tới hiển thị | 872,5 ms | 252,5 ms |
| p95 | 908 ms | 271 ms |

Nguồn crm-before.json và crm-final.json. RSS tăng 16,09 MiB. Chưa đủ dữ liệu để kết luận xu hướng bộ nhớ dài hạn.

### Tải và tình trạng phát hành

Mạng Docker nội bộ, Nginx → Fastify với role superez_consultation_runtime → PostgreSQL 17 và worker riêng dùng superez_admin_leads. Áp dụng schema cùng script cấp quyền. Tạo sẵn hội thoại tổng hợp, mỗi phiên HTTP độc lập đăng ký SSE, gửi một tin và đọc lại khi nhận sự kiện. RPS gồm cả thời gian chờ. Đỉnh kết nối tính cả truy vấn đo.

| Phiên | Đọc lại đúng | Lỗi | p95 | Tối đa | RPS | Kết nối DB |
|---:|---:|---:|---:|---:|---:|---:|
| 10 | 10 | 0 | 118 ms | 118 ms | 4,8 | 13 |
| 30 | 30 | 0 | 256 ms | 260 ms | 14,1 | 15 |
| 50 | 50 | 0 | 393 ms | 395 ms | 23,0 | 17 |

90 mã thao tác riêng trên 90 Lead, 90 outbox DELIVERED, 90 thông báo CHAT. Sau tải còn 3 kết nối gồm truy vấn đo. API 81,35 MiB, worker 32,61 MiB, PostgreSQL 99,02 MiB, Nginx 13,48 MiB sau tải. Đã dừng container, xóa mạng, cụm tmpfs, build tạm, media thử và dừng 3444/4437/55437.

**Production readiness chưa xác nhận.** Docker chạy mã nguồn chế độ test với dependency gắn chỉ đọc và HTTP nội bộ. Chưa thử artifact phát hành, TLS đích, tải kéo dài hoặc 50 phiên Chrome thao tác toàn bộ hành trình. Trước phát hành cần kiểm tra proxy không buffer SSE, giới hạn kết nối, grants đích, backup/restore, worker và quan sát tài nguyên dài hạn. Không bật nghiệp vụ thật.

## CONSULTATION-E2E-FINAL · 27/12/2026 · PARTIALLY_VERIFIED

Nền 1816ba9. Hai phiên Chrome độc lập, nginx https://localhost:3444, Fastify 4437, PostgreSQL 55437. Đã dừng QA. Đường dẫn đã kiểm tra gồm /consultation, /marketplace/products/:slug, /my-trip, /consultation/chat, /admin/notifications, /admin/leads/:id và /admin/bookings. Bằng chứng nằm ở Downloads/BOOKING-01.

Mỗi dòng dưới đây đã gửi từ form, mở thông báo để vào đúng Lead, tiếp nhận, chat hai chiều, gửi V1, yêu cầu sửa, đồng ý V2, tạo đơn, xác nhận dịch vụ, đối soát cọc, phát phiếu và thu đủ. Sau thu đủ vẫn là VOUCHER. Chỉ khi nhân viên xác nhận riêng, Customer và sự kiện DB mới cho thấy chuyến đã hoàn thành. Đã đối chiếu các tệp ui-<mã>.json, booking-<mã>.json, ảnh ui-<mã>-crm.jpg và bk-<mã>-complete.jpg.

| Luồng | Mã bằng chứng | Chiều rộng | Tiền | Kết quả |
|---|---|---:|---|---|
| Tour riêng | closure-guest-vi-0 | 1366 | VND | COMPLETE |
| Daily Tour | closure-guest-vi-1 | 1920 | VND | COMPLETE |
| Honeymoon | closure-guest-vi-2 | 768 | VND | COMPLETE |
| Golf | closure-guest-vi-3 | 390 | VND | COMPLETE |
| Vé tham quan | closure-guest-vi-4 | 1366 | VND | COMPLETE |
| Du thuyền | closure-guest-vi-5 | 1920 | VND | COMPLETE |
| Lưu trú | closure-account-ko-6 | 1366 | KRW | COMPLETE |
| Xe riêng | closure-account-ko-7 | 1920 | KRW | COMPLETE |
| Spa | closure-account-ko-8 | 768 | KRW | COMPLETE |
| HDV | closure-account-ko-9 | 390 | KRW | COMPLETE |
| My Trip gồm Vé và Spa | closure-account-ko-trip | 1366 | KRW | COMPLETE |
| Tư vấn chung | closure-guest-vi-general | 768 | VND | COMPLETE |

Tài khoản thử được chuẩn bị bằng HTTP. Form tư vấn, Chat, báo giá và Booking dùng UI. Worker được gọi trực tiếp với outbox thật trong DB thử, không gửi ra ngoài. Nhân viên nhập giá thử và đổi ngày dịch vụ trên báo giá về ngày trước đó để kiểm tra kết thúc chuyến. Trường hợp chuyến tương lai xem booking-settled.json. Không suy rộng 12 lượt thành mọi tổ hợp tài khoản, ngôn ngữ và tiền tệ. Dữ liệu nhà cung cấp là tổng hợp.

### Lỗi và kiểm tra lại

- CONSULTATION-01/02 và 05. Lead của Daily Tour và Honeymoon có thể mang mã lưu trữ experiences. Lead Tour riêng và Lưu trú có cấu trúc khác My Trip. Chuẩn hóa loại khi tạo dòng báo giá từ CRM và dùng marketCategory khi chọn Catalog. Bốn lần chạy lại tới COMPLETE ghi nhận private-tours, daily-tours, honeymoon và accommodation trong booking-verified-guest-vi-{0,1,2,6}.json. Không sửa snapshot đã phát hành.
- CONSULTATION-03/03A. Trước đây khi gateway lỗi mà trình duyệt vẫn online, Chat đợi thao tác thủ công. Đã bổ sung tối đa 3 lần thử sau đồng bộ thành công, giữ nguyên mã thao tác và cảnh báo khi tải lại lúc đang gửi. Chrome ngắt một request, thử offline, reconnect, hai tab, reload, gửi PNG và PDF. retry-final.json ghi đúng 2 tin văn bản và mỗi tệp 1 lần. Xem final-retry.jpg và final-retry-admin.jpg. Hàng đợi tại mốc này chỉ ở bộ nhớ, đã được thay thế ở lượt 04.
- CONSULTATION-04. Thử trực tiếp chức năng realtime hiện hữu và mở Lead từ Notification, xem final-notif.jpg. 24 lần đo từ bấm gửi đến khi phía kia thấy tin có trung vị 870,5 ms, p95 893 ms, cao nhất 894 ms. Xem kết quả 04 mới ở đầu báo cáo.
- CONSULTATION-05 và BOOKING-01. Chuyển Tour riêng hết chỗ sang REQUOTE, tìm và thay bằng Golf từ Catalog thật của môi trường thử. V1/V2 giữ UUID ban đầu, V3 có UUID Golf mới và khách chấp nhận. Xem booking-replacement.json và bk-replacement-replacement.jpg.
- BOOKING-01A. Chạy lại 105 dòng tổng hợp, 5 thẻ, 6 tab, lọc, 6 khóa sắp xếp hai chiều, chọn theo trang và chéo trang, phân công 2 Lead và CSV 105/15/2 dòng. DB còn 70 chưa phân công vì hai Lead đã có người phụ trách. Phân trang phía trình duyệt.
- Security. Script cấp quyền cho role tạo sau migration thiếu quyền 052/053. Đã cập nhật hai script grants và thêm rollback 051 chặn sai thứ tự, dữ liệu Chat và outbox. Cụm riêng 55439 đã chạy 050 → 051 → 052 → 053, rollback ngược khi rỗng, áp dụng lại và chạy lặp. Kiểm tra SET ROLE và quyền của 4 role. Customer không có SELECT trên booking_internal, quotation_internal. Chưa chạy trọn ma trận Chrome với cấu hình role riêng của môi trường triển khai.
- Build test hai giao diện, typecheck Admin/API, 15/15 kiểm thử liên quan đạt. Vite còn cảnh báo chunk lớn. So sánh Chrome với 5 demo có sẵn, ảnh demo-final-*.jpg. Đã đối chiếu bổ sung demo CRM ở lượt 04. Chưa xác nhận đồng nhất mọi trạng thái giao diện.

### Bằng chứng hồi quy được đọc lại

Trong Downloads, CONSULTATION-03/edges.json, files.json và roles.json ghi nhận truy cập chéo 404, CSRF 403, ẩn ghi chú và chặn tệp khác phiên. CONSULTATION-05/controls.json, ui-controls.json và BOOKING-01/negative.json ghi nhận thao tác đồng thời 200/409, snapshot không đổi, media bị thu hồi trả 404, đổi nhân viên và chặn chấp nhận báo giá hết hạn. Các phép thử này không phải toàn bộ lượt chạy mới. Đọc lại bằng PyMuPDF hai báo giá multi-KRW/VND và hai voucher-multi/vi-many. Mỗi PDF 2 trang, ảnh 10+10 hoặc 9+6, không thấy chuỗi nội bộ đã đánh dấu hoặc chữ vượt khung trang. PDF Hàn có Malgun Gothic.

### Trước khi phát hành

- [ ] Xác nhận lại trạng thái lỗi, loading, empty và quyền trong môi trường tương đương đích.
- [ ] Xác minh backup, restore, pool riêng, grants và RLS. Chạy 051 sau 050, tiếp theo 052 và 053. Khi đã có dữ liệu, bảo toàn lịch sử và dùng quy trình khôi phục đã duyệt.
- [ ] Kiểm tra worker chạy nền và SSE khi chịu tải kéo dài ở staging. Giữ Live Intake, Live Booking, Payment tắt cho tới khi được duyệt riêng. Không triển khai trong lượt này.

## BOOKING-01 · Bằng chứng trước lượt tổng hợp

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