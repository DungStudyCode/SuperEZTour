# PRODUCTION-STABILIZATION-01 · 28/12/2026

**PRODUCTION_DEPLOYED_WITH_LIMITATIONS** · [Customer](https://superez.site/) · [Admin](https://superez.site/admin/) · Môi trường đánh giá trực tuyến. Chưa mở kinh doanh.

## Phiên bản và dữ liệu

- Ban đầu main và GitHub cùng ở `1331986`, Web `048082b`, API và Admin `f3228a4`. GitHub trả 0 workflow, webhook và deployment trước push. Đã push `3fa32ee`, `31d7f67`, `42b30fc`, `c9edf61` không force. All chạy hai lần tại `31d7f67` và `42b30fc`. Bản cuối của task có API `20261228-161104-42b30fc-8c03e92f`, Admin `20261228-161144-42b30fc-c4b1b6a9`, Web `20261228-161112-42b30fc-96fa6c46`. Worker chạy trong API, có log khởi động. ViVu 200 trước/sau.
- Phiên khác tiếp tục phát hành riêng Web sau All. Đã thấy `48cfb5f`, `4b3537a` rồi `f5dab64`. Admin vẫn dùng `index-ChziOZJi.js`. Các thay đổi Navbar đang ghi dở nằm ngoài bản đã kiểm thử.
- Backup VPS `/opt/superez/backups/ps01-1331986-hbUyWo` gồm dump 5 schema ứng dụng không kèm owner/ACL, media, release, cấu hình, environment, image và checksum. 479 MB trước khi bổ sung archive migration. Restore PostgreSQL 17 tách mạng. Lịch sử 049 khớp, áp dụng 050 → 051 → 052 → 053 bằng migrator, đối chiếu checksum chuẩn LF với bản diễn tập. 44 sản phẩm khớp bản xuất JSON trước/sau, 43 ảnh bìa riêng biệt khớp HTTP, MIME và dung lượng.
- Rollback ứng dụng bằng release trước của từng dịch vụ sau khi kiểm tra symlink `previous`. Giữ schema và dữ liệu mới. Không phục hồi dump đè canonical. Chưa thực hiện rollback trực tuyến. Giữ nguyên Live Intake tắt và Catalog Preview tắt, không kích hoạt Live Booking, Payment hay gửi thông báo thật.

## Kiểm tra và sửa lỗi

| Phạm vi | Kết quả |
|---|---|
| Source | Build sạch, Marketplace bật/tắt, Admin, API Docker, typecheck, DryRun, contracts và locale đạt. 164 kiểm thử đạt gồm 2 UTF-8, 42 Web, 32 Admin, 88 API. Nâng Swiper, React Router và Swagger UI, npm audit 7 → 0. Không có script lint cấp root. |
| API và CRM | Sửa heartbeat Chat từ 15 xuống 10 giây, đóng luồng nghẽn. Cấp SELECT source, entry_route cho Admin Leads và id, public_reference, received_at cho API. Lỗi danh sách Chat 500 → 200, SSE 200 có heartbeat. Kiểm tra lại grants trên bản restore, API không đọc booking_internal. Không sửa checksum migration cũ. |
| PostgreSQL cô lập | Core 4/4, Catalog 2/2, Leads 3/3, Customer API 1/1. Đã sửa cấp quyền trước khi có bảng Chat, cập nhật fixture Daily Tour, My Trip và counts. Kiểm tra RBAC, idempotency, rollback, tranh chấp, outbox, Worker và SSE. |
| Chrome cô lập | 1/1 tài khoản, hồ sơ, xác minh qua mail giả lập, My Trip hai thiết bị, khóa/mở tài khoản. Dùng bản sao harness với artifact cục bộ, API in-process, đóng SSE sau frame đầu và đóng trình duyệt trước pool. Không kiểm tra đường truyền SSE bằng bài này. |
| Customer | Swiper chuyển slide trên 8 tổ hợp KO/VI. Phú Quốc sửa vị trí thẻ khi Back, giới hạn thử lại, dock, nhãn bản đồ và cấu hình cuộn. Lần cuối Back ở 390 px lệch VI 0 px, KO −4 px. Kiểm tra noindex tài khoản, My Trip, tư vấn, Admin. Marketplace dùng registry để hiển thị danh mục ngay, tải trước chunk theo route và giữ chỗ khi chờ kết quả. |
| Chrome online | Sau sửa Chat, 72 lượt trên Web `48cfb5f` gồm 27 URL mỗi cấu hình VI 390 và KO 1366, 9 URL mỗi cấu hình KO 768 và VI 1920. Có 10 điểm đến, hai lịch trình, 7 URL PDP, Blog, tài khoản, tư vấn, My Trip, Chat, Marketplace và đăng nhập Admin. Không thấy tràn ngang, ảnh đã tải bị hỏng, ngoại lệ JS hoặc HTTP lỗi ngoài 401 kiểm tra phiên khách. Đây là kiểm tra trang, chưa xác nhận mọi thao tác. |

## Hiệu năng

| Marketplace mobile, Lighthouse 12.8.2 | Trước | Sau |
|---|---:|---:|
| Performance | 34 | 36 |
| LCP | 10,14 s | 12,56 s |
| CLS | 0,550 | 0,023 |
| TBT | 434 ms | 2.107 ms |

Một lượt lab mỗi bản. LCP sau là ảnh thẻ đầu tiên. GSAP và React chiếm nhiều thời gian main thread. Chưa đạt mục tiêu tốc độ, chưa có INP thực địa. Không bỏ 3D.

Tải riêng Fastify và PostgreSQL qua loopback với khách chưa có hội thoại. p95 mở SSE/đọc danh sách rỗng ở 10, 30, 50, 100 phiên lần lượt 86/34, 58/56, 69/76, 132/141 ms. Chạy thêm 15 đợt 100 kết nối, mỗi đợt 4 heartbeat, khoảng 10 phút, p95 176–264/129–209 ms, RSS Node 112–139 MiB. Không đo gửi tin hai chiều hoặc p95 toàn API bằng bài này.

## Giám sát và bằng chứng

- 16:33:29–17:03:29 giờ Bangkok sau sửa quyền, 31 mẫu cách nhau một phút. Readiness 30 HTTP 200 và 1 HTTP 503 lúc 16:45:29, p95 419 ms. Lần đó kết nối DB đo riêng cũng thất bại, log có 3 DATABASE_UNAVAILABLE. Mẫu kế tiếp phục hồi, chưa xác định nguyên nhân sâu hơn. Container API 0 restart, CPU 0,01–5,34%, RAM 65,32–69,35 MiB trên 384 MiB. VPS còn ít nhất 2.566 MiB RAM khả dụng và 38.050 MiB đĩa, 16–20 kết nối khi đọc được pg_stat_activity.
- SSH đo bổ sung bị ngắt sau 17:03:43. Kết nối lại xác nhận ViVu 200 và không thêm lỗi DB/INTERNAL_ERROR từ 16:47 đến lúc kiểm tra. Phiên Navbar chuyển Web từ `f5dab64` sang `4e93015` lúc 17:05, sau cửa sổ giám sát. Không suy rộng 30 phút cho riêng bản Navbar. API, Admin và packages không đổi từ `42b30fc`.
- Web `f5dab64` dùng `index-DEsOXvcA.js`, kiểm tra lại 54 lượt VI 390 và KO 1366 không thấy lỗi trang, ảnh hoặc tràn ngang. Lighthouse sau đo trên bản này. Chỉ số có thể biến động giữa các lượt. Hồ sơ cục bộ ở `%TEMP%\PRODUCTION-STABILIZATION-01-evidence` gồm ảnh Chrome, Lighthouse, kết quả test và số liệu giám sát. Không commit ảnh hay thông tin xác thực.

- Web `4e93015` (`index-C7C595OH.js`) đã kiểm tra 72 lượt theo cùng ma trận. Không có lỗi JS, ảnh hỏng hay tràn ngang theo các phép đo. Hai phản hồi 503 ở `/api/v1/catalog/site-media` trong lượt KO 1366. Đọc lại trực tiếp 200 trong 157 ms, cả 9 URL thử lại không còn 503. Log từ 17:05:35 ghi ba DATABASE_UNAVAILABLE, chưa chứng minh đã hết gián đoạn. Hình xem lại ở `nav390_marketplace.jpg`, `nav390_destinations_phu-quoc.jpg`, `nav1366_admin_.jpg`. Chưa thay node_modules của runtime localhost dùng chung, kiểm thử bản vá dependency bằng npm ci trong snapshot riêng.

## Giới hạn

Chưa nghiệm thu toàn bộ editor và CRUD 10 loại, ba luồng tư vấn, Chat → Báo giá → Booking → Cọc → Voucher → Hoàn thành trên artifact mới, toàn bộ phân quyền và xuất tệp, SEO, cache, mạng yếu hoặc rò bộ nhớ. [Bằng chứng Booking trước đó](BOOKING-01_SERVICE-CONFIRMATION_REPORT.md) chỉ dùng tham khảo. Chưa có cơ sở kết luận hết P0/P1. Không cần Owner cấp thêm quyền nghiệp vụ.
