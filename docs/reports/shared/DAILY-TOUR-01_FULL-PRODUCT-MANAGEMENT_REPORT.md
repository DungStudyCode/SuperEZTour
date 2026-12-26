# DAILY-TOUR-01 · Quản lý sản phẩm Daily Tour

2026-12-13 · WEB_AGENT · main · Bản đầu b5e6adc, cập nhật 658dbec.

## DAILY-TOUR-CATALOG-ENRICHMENT-02

Nhập từng biểu mẫu qua Admin. Cả 6 tour mới Published/Open, chỉ xác nhận qua tư vấn. Danh sách từ 1 lên 7, không sửa tour 4 đảo. Không đặt giá vốn hay nhà cung cấp. Mỗi tour có 2 nhóm giá, 4 vùng đón, vùng chưa rõ cần tư vấn. Tổng mẫu do Backend tính cho 2 người lớn và 1 trẻ em, đón Bắc đảo hoặc Mỹ Khê / Sơn Trà.

| PDP | Ảnh | Hoạt động | KRW | VND |
|---|---:|---:|---:|---:|
| [Vinpearl Safari & Grand World Phú Quốc](https://superez.site/marketplace/products/daily-tour-73d621bb-9093-4157-8e3c-3e090f644c31) | 5 | 7 | 273,000 | 4.720.000 |
| [VinWonders Phú Quốc – Ngày vui chơi gia đình](https://superez.site/marketplace/products/daily-tour-24670ab9-9e12-4f00-bd24-5b2a02186f82) | 5 | 7 | 306,000 | 5.320.000 |
| [Nam đảo Phú Quốc – Bãi Sao & Sunset Town](https://superez.site/marketplace/products/daily-tour-f00d3ed2-e269-4206-8175-38495711e021) | 5 | 7 | 164,000 | 2.820.000 |
| [Bà Nà Hills – Cầu Vàng & Làng Pháp](https://superez.site/marketplace/products/daily-tour-1b255f20-f013-4e5e-8058-81f260e66097) | 4 | 7 | 276,000 | 4.770.000 |
| [Rừng dừa Cẩm Thanh & Hội An lên đèn](https://superez.site/marketplace/products/daily-tour-9e96c60c-916c-45a1-b61f-65979a0eed9d) | 4 | 7 | 142,000 | 2.430.000 |
| [Từ Đà Nẵng khám phá cố đô Huế](https://superez.site/marketplace/products/daily-tour-6f901720-dc5d-4cb2-8adf-32242f9e370b) | 3 | 7 | 221,000 | 3.830.000 |

Đã đọc lại trạng thái, giá và vùng đón trong Admin. Kiểm tra Marketplace theo điểm đến và 24 lượt PDP trên superez.site và localhost:3443, KO 390 px và VI 1366 px. Album, lịch trình, nội dung, tổng mẫu và mở tư vấn đạt sau khi thử lại các lượt tải localhost quá hạn. Không gửi lead. 26 ảnh khớp SHA-256. Gallery công khai không hiện caption nên đặt đầy đủ nguồn và giấy phép trong FAQ. Rút gọn ghi công lặp lại để biểu mẫu đáp ứng giới hạn kích thước. Không thay đổi mã nguồn hay schema.

## DAILY-TOUR-ADMIN · 658dbec

[Admin](https://superez.site/admin/products/daily-tours) · [Customer](https://superez.site/marketplace/products/daily-tour-509fc3e2-bfb3-4a95-87b1-709ff80582f4). Build và deploy API, Web Marketplace và Admin đạt. Không thay đổi schema. Đã triển khai cả giao diện DAILY-TOUR-UX.

Danh sách hỗ trợ lọc, sắp xếp và nhân bản. Editor giữ thay đổi giữa các tab. Lưu tab áp dụng cho sản phẩm đã tạo, Lưu tất cả dùng cho sản phẩm mới và thay đổi liên quan nhiều tab như ảnh và lịch trình. Preview dùng bản đã lưu. Tính thử dùng Pricing Engine và không khẳng định lợi nhuận khi thiếu vốn.

Kiểm tra TypeScript, 15 kiểm thử Admin, 9 API Daily Tour và 39 Web đạt. Chrome kiểm tra component tạo mới qua 8 tab, giữ dữ liệu, tính 135 phút, nhân bản và validation. Runtime canonical đã kiểm tra giá, chi phí, ảnh bổ sung, lọc dữ liệu nội bộ, công khai và ẩn trên bản sao trong transaction rollback. Tour gốc giữ revision 3 Published + Open. Chrome production kiểm tra 7 ảnh, 9 hoạt động, hai vị trí hiển thị, lưu My Trip và mở tư vấn. Không gửi lead. API tính giá nội bộ trả 401 khi chưa đăng nhập. Chưa kiểm tra trọn luồng upload, kéo thả và lưu từng tab qua phiên Admin đã xác thực.

## DAILY-TOUR-UX · Kiểm tra localhost trước phát hành

Renderer chung có gallery responsive, timeline đánh số với ảnh rộng 34% thẻ trên desktop, điều hướng sticky, booking không cuộn riêng và CTA mobile. Với dữ liệu nhập cũ, dòng đầu mô tả nhiều dòng được trình bày như địa điểm. Không đổi dữ liệu hay API. Chrome KO/VI ở 1440, 1280, 820 và 390 px không tràn ngang. Đã kiểm tra mở album, chuyển ảnh, đổi tiền, lưu My Trip và mở form tư vấn. Không gửi lead. Build Web Marketplace và 39/39 kiểm thử đạt. Chưa deploy phần giao diện mới.

## PQ-DAILY-PUBLISH · Revision 3

[Customer công khai](https://superez.site/marketplace/products/daily-tour-509fc3e2-bfb3-4a95-87b1-709ff80582f4) · Published + Open theo chỉ thị Owner. Thay 6 ảnh tham khảo bằng 4 ảnh CC BY-SA 4.0 và 2 minh họa AI từ thư viện Phú Quốc. Giữ ảnh cáp treo, bổ sung ghi công trong FAQ. Đối chiếu dữ liệu và giá trước khi commit giao dịch. Chrome ẩn danh xác nhận cả 7 ảnh HTTP 200, 9 hoạt động, hiển thị Marketplace và Phú Quốc, lưu My Trip và mở form tư vấn trên cả hai origin. Không gửi lead thật. Local truy cập qua mục dịch vụ Phú Quốc.

## PQ-DAILY-DATA · Lịch sử bản nháp trước khi mở bán

[Bản xem localhost](https://localhost:3443/marketplace/admin-preview/daily-tours/509fc3e2-bfb3-4a95-87b1-709ff80582f4?lang=ko) cần đăng nhập Admin. Đã nhập dữ liệu KO/VI vào canonical qua saveDaily, trạng thái draft/closed, 7 ảnh, 9 hoạt động, 2 nhóm giá, 4 vùng đón và 5 chính sách. 6 ảnh tham khảo trả 404 công khai, ảnh cáp treo CC BY-SA có ghi công. Chưa xác nhận giá bán. Không tạo lead hoặc mục My Trip thật.

Backend kiểm tra tổng tiền hai loại tiền và vùng chưa rõ. Chrome kiểm tra renderer ở 1440/820/390 px với DTO đã lưu và ảnh ZIP đối chiếu SHA-256 trong bộ nhớ. Không tràn ngang. URL chưa đăng nhập trả 401 như dự kiến. Chưa kiểm tra trình duyệt với phiên Admin đã đăng nhập. Thay đổi giao diện đợt này chỉ ở workspace localhost.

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
