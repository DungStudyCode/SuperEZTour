# AUTH-01B · Customer và Admin Account UI

## Trạng thái

AUTH-01 và AUTH-01B đã được Product Owner nghiệm thu. UI FREEZE · 2026-12-12.

## AUTH-06 · PUBLIC_REGISTRATION_DEPLOYED · 13/12/2026

51cca50 · API 20261213-084802-51cca50-99372424 và Web 20261213-084855-51cca50-1d0bc200. Đăng ký public-password tạo phiên tiêu chuẩn cùng transaction, gửi cookie sau commit. Header đọc lại session, đồng bộ My Trip và đóng modal tại trang hiện tại. Bỏ màn hình thành công. Email giữ trạng thái chưa xác minh.

Typecheck và 45/45 unit test API đạt. Hai suite tích hợp đạt với Chrome và PostgreSQL cô lập sau một lần timeout khi tìm nút tạo chuyến trước đăng ký. Kiểm tra modal, Header, URL, vị trí cuộn, cookie, tách origin, logout và phiên sau thu hồi. Sau phát hành trên hai origin, Chrome mở form, ready và Accommodation 200, đăng ký rỗng 422, phiên khách và Admin Customers 401. Không tạo tài khoản kỹ thuật trên production.

### Lần phát hành trước

Main 3b4ccda. Web Marketplace 20261213-083547-3b4ccda-9dd5e726 và Shared API 20261213-083647-3b4ccda-75c6a7b6. Hai trang [điều khoản](https://superez.site/terms) và [quyền riêng tư](https://superez.site/privacy) KO/VI khớp bản công bố ACCOUNT-2026-12-13-v1. Runtime public-password đã bỏ danh sách email. Email vẫn chưa xác minh, không ghép lịch sử theo địa chỉ. Không bật email, Kakao hay Live Intake.

155 kiểm thử và hai suite tích hợp trên PostgreSQL cô lập đạt. Chrome truy cập thẳng localhost và apex, config cho đăng ký, mở được form và chặn mật khẩu yếu. Request rỗng đăng ký và đăng nhập trả 422, logout khách 200, session khách và Admin Customers 401, ready và Accommodation 200. API không restart sau phát hành. Kiểm duyệt tự động từ chối tạo tài khoản kỹ thuật trên canonical vì dữ liệu sẽ tồn tại sau đăng xuất. Chưa kiểm chứng đăng ký thành công và phiên đăng nhập thực trên production ở chế độ mới.

Backup auth06-live-eGy6M1cA đã kiểm tra checksum. Khi cần rollback, tắt đăng ký, dùng cấu hình tương thích và bản API 40be323, Web a4d3a68. Giữ văn bản công khai cho người đã đồng ý, bảo toàn tài khoản, media và lịch sử consent. Không chạy lại migration.

## AUTH-06 · Lịch sử PUBLIC_REGISTRATION_PENDING_POLICY · 13/12/2026

Đã push main 40be323 và phát hành Shared API 20261213-015007-40be323-98169b09. Backup auth06-public-ZU4j7syR gồm image, cấu hình và trang consent cũ. Gate B controlled vẫn hoạt động. Không dùng nội dung nội bộ cho khách thật. Chưa mở đăng ký công khai. Chưa phát hành Web mới trên apex. Web hiện hành chưa có nút tài khoản.

- Chế độ public-password không đọc danh sách email nghiệm thu. Cấu hình yêu cầu gỡ CUSTOMER_REVIEW_EMAILS, dùng URL chính thức, phiên bản mới và CUSTOMER_PUBLIC_POLICY_APPROVED=true. Chỉ kích hoạt sau khi đã công bố văn bản được duyệt. Chưa có pháp nhân, liên hệ quyền riêng tư và quy định lưu giữ đã xác nhận trong cấu hình thương hiệu.
- Đăng ký tạo UUID, consent và dấu nguồn gốc riêng. verified_at giữ NULL. Chỉ đăng nhập bằng mật khẩu với tài khoản đã tạo ở chế độ tương ứng. Tách digest phiên theo origin và chế độ. Không dùng email để ghép hồ sơ, chuyến đi hoặc CRM. Giữ lớp bảo vệ CSRF, scrypt, giới hạn tần suất và RLS. Các phiên controlled không dùng được khi chuyển chế độ. Chưa kích hoạt gửi thư, Kakao hoặc Live Intake.
- 155/155 test, typecheck API/Admin và hai suite tích hợp đạt trên môi trường cô lập. Đã kiểm tra hai origin ở API, Playwright đăng ký, sửa hồ sơ, đồng bộ, đăng xuất và Admin. Web Marketplace build từ Git archive 40be323 đạt, còn cảnh báo kích thước chunk. Sau phát hành, hai origin trả 200 cho ready, config và Accommodation, Admin Customers trả 401 khi chưa đăng nhập. Chưa thử đăng ký công khai trên production.
- Khi đã có chính sách, phát hành Web với Marketplace và hai văn bản KO/VI, kiểm tra nội dung trước bật. Kiểm tra cả hai origin bằng Chrome, đối chiếu Admin, email chưa xác minh và phiên sau đăng xuất. Rollback API về 4e7fad1 với cấu hình controlled, dùng backup mới nhất. Không chạy lại migration.

## AUTH-06 · Lịch sử nghiệm thu controlled · 13/12/2026

Owner duyệt phát hành trực tiếp trên main. Commit 4e7fad1 đã push. Shared API chạy release 20261213-013541-4e7fad1-37b41c13. Chỉ phát hành API, ingress Customer trên apex và hai trang nội bộ. Giữ nguyên bridge mTLS, Web và Admin production. Không thay đổi giao diện đã nghiệm thu. Không chạy lại migration.

### Kết quả thực tế

- Chrome qua https://localhost:3443/ bằng TLS máy chủ đã tin cậy, không chuyển hướng request hoặc giả lập API. Config 200 và registrationEnabled=true. Đăng ký 201, login 200, session và trips 200, cập nhật tên 200, tải lại đúng hồ sơ. Đăng xuất từ Header, session 401, xác nhận không còn phiên cho tài khoản này. Ngoài danh sách trả 403. Địa chỉ riêng dành cho Owner còn trống tại thời điểm kiểm tra.
- Chrome đã đăng nhập Admin và hiển thị đúng tên hồ sơ vừa lưu tại /admin/customers. Customers, CRM Leads, Notification và Stream trả 200, nhận được dữ liệu đầu tiên từ stream. Chưa đo độ ổn định dài hạn. Truy vấn danh sách bằng pool runtime chỉ đọc trả đúng một tài khoản vừa tạo, chưa xác minh, có mốc đăng nhập và một consent AUTH06-2026-12-13.
- Apex trả registrationEnabled=false. Hai origin đều tắt email và Kakao. Live Intake tắt. Nginx kiểm tra cấu hình thành công. https://superez.site/terms và https://superez.site/privacy trả 200, đúng bản KO/VI nội bộ. Hai URL dùng chung phiên bản consent.
- Health ready, Catalog categories, danh sách và chi tiết Accommodation đạt 200. Admin CSRF 200, các API Customers, CRM, Notification và Stream trả 401 khi chưa đăng nhập. Kiểm tra sau phát hành ghi nhận 0 restart, 0 lỗi máy chủ trong log đã lọc.

### Kiểm tra trước phát hành

- [Điều khoản KO/VI](../../../infrastructure/nginx/auth06/terms.html) và [bảo mật KO/VI](../../../infrastructure/nginx/auth06/privacy.html) chỉ dành cho nghiệm thu. [Location](../../../infrastructure/nginx/auth06/consent.locations.conf) đạt nginx -t, hai GET trả 200 và khớp byte trong Nginx cô lập. Chưa công bố trên apex.
- [Cấu hình](../../../infrastructure/docker/auth06.env.example) đã thử trên image controlled. Mặc định tắt, từ chối danh sách trống khi bật. Với địa chỉ tổng hợp cô lập, nhận đúng hai URL và mã consent, không có provider hay Kakao. Không đưa secret hoặc địa chỉ thật vào mẫu.
- Chạy lại 155/155 test và typecheck API/Admin đạt. Hai suite AUTH-05 và Playwright controlled đạt trên Fastify và PostgreSQL cô lập, gồm đăng ký, đăng xuất, My Trip và cùng UUID chưa xác minh trong Admin. CRM và Notification có kiểm tra tích hợp, stream chỉ kiểm tra sự kiện đầu. Catalog và Accommodation mới có hồi quy cục bộ. Chưa kiểm thử sau triển khai.
- deploy.sh api build từ Git HEAD. Kiểm tra thay đổi và git archive dùng cùng phạm vi API và contracts. Không đưa thay đổi WEB-UX vào artifact. Trên máy Windows đặt Windows OpenSSH và System32 trước bộ công cụ Git Bash để dùng đúng ssh.exe và tar.exe.

Canonical đã commit 031/032 và grants trong một transaction REPEATABLE READ có release lock và advisory lock. Trước ghi, 30 checksum khớp và hai file mới khớp image controlled. Backup mới auth06-k6DYX05A đã restore thử ở 030 với 278 file. Manifest media khớp trước và sau. Giữ cả hai bản backup.

Trong cùng snapshot, số hàng và dấu kiểm tra nội dung 31 bảng cũ ngoài migration_history khớp trước và sau DDL. Kết nối độc lập qua TLS verify-full xác nhận 32/32 checksum, 12/12 bảng Customer có RLS và policy service, grants đúng danh sách, không cấp quyền bảng cho PUBLIC, anon hoặc authenticated. Không có index Customer lỗi hoặc constraint chưa validate trong bốn schema. Customer không đọc được bảng nhân viên theo ACL. Không có tài khoản Customer. Role Consultation chưa tồn tại nên bỏ qua grants tùy chọn.

Role superez_customer_runtime đã LOGIN thành công. Đã nạp secret riêng vào API. Không lưu thông tin xác thực trong Git.

Công cụ auth06-verify.py trên VPS đạt 6/6 kiểm tra trong phiên chỉ đọc qua TLS verify-full. Đúng session_user và current_user, đích khớp API và migrator, không có membership hay đặc quyền quản trị. Quyền bảng khớp grants, chỉ đọc năm cột leads, row_security_active đúng trên 12/12 bảng. Câu SELECT không lấy hàng trên bảng nhân viên bị từ chối tại schema Admin. Công cụ tra ACL theo OID để không cần USAGE trên Admin. Không cấp thêm quyền.

Kiểm thử customer.test.ts với hai khách trên PostgreSQL cô lập đạt. Khách thứ hai không thấy chuyến hoặc yêu cầu khách đầu. RLS giới hạn theo role dịch vụ. API kiểm tra chủ sở hữu theo phiên. Không tạo dữ liệu nghiệm thu trên canonical.

### Cấu hình phát hành

- CUSTOMER_AUTH_MODE=controlled và CUSTOMER_AUTH_ORIGIN=https://superez.site. CUSTOMER_AUTH_ENABLED bật sau kiểm tra khi tắt. CUSTOMER_REVIEW_EMAILS chỉ chứa hai địa chỉ tổng hợp cấp riêng. Không nhập dữ liệu khách thật.
- Dùng hai URL và mã consent đã chốt ở trên. Giữ yêu cầu đồng ý. Tắt Live Intake, Kakao, xóa tài khoản, thay đổi email và các luồng gửi thư. Chỉ nhập dữ liệu tổng hợp, kể cả avatar.
- Localhost qua bridge mTLS mới cho đăng ký. Apex và localhost đăng nhập riêng với cùng UUID trên Shared API, cùng canonical và media. Phiên tách theo origin và mode. Login controlled yêu cầu email trong danh sách và dấu đăng ký controlled trong activity. Không thay đổi verified_at. Gỡ địa chỉ khỏi danh sách sẽ từ chối phiên tại lần kiểm tra tiếp theo sau khi nạp cấu hình. Thu hồi phiên trước khi cấp lại quyền. Không tự xóa dữ liệu.

### Kiểm thử phạm vi mới

- 155/155 test, typecheck API và Admin, build Web Marketplace bật, hai suite tích hợp AUTH-05 đạt. Vite cảnh báo kích thước chunk.
- [Playwright](../../../apps/api/tests/integration/customer-browser.test.ts) với AUTH_CONTROLLED_TEST=1 chạy riêng qua Fastify và PostgreSQL disposable. Đạt đăng ký KO, đăng nhập, hợp nhất chuyến khách, điện thoại và avatar, thiết bị VI, tải lại hồ sơ, đăng xuất từ Header, phiên trả 401 và Admin thấy đúng UUID chưa xác minh. Ngoài danh sách 403, trùng 409, quên mật khẩu 404. Có lượt timeout ở bước tạo hoặc hợp nhất chuyến đi. Đã chuyển sang điều hướng qua Header và chạy lại thành công. Cần đối chiếu trên Chrome thật sau phát hành.
- Image controlled trên PostgreSQL 17 không mạng đạt 031/032, 12 bảng RLS, grants khi thiếu role Consultation, từ chối đọc nhân viên. Kiểm tra qua Fastify inject với proof cô lập đạt flag tắt 404, bật 200, thiếu consent 422, apex từ chối đăng ký, localhost 201, không có challenge, đăng nhập hai origin cùng UUID chưa xác minh.

### Gate và rollback

1. Gate A đã hoàn tất. Bản dự phòng auth06b-1iI4lORL lưu image, Compose, env, snippet và con trỏ release. SHA-256 đạt. Đã đối chiếu previous khớp 20261208-213851-e0ca5df-28a058a1.
   Giữ các bản backup trước 031 cho khôi phục có đối soát. Không dùng backup DB để rollback ứng dụng.
2. Khi cần rollback, kiểm tra checksum và con trỏ previous, khôi phục api.env đã tắt từ backup, chạy scripts/production/deploy.sh rollback api trên máy release. Khôi phục snippet superez-customer-api.conf, chạy nginx -t rồi reload và xác minh health, Admin, Catalog, media và trạng thái đăng ký. Bảo toàn dữ liệu Customer.
3. Owner dùng Chrome tại [localhost](https://localhost:3443/), đăng ký địa chỉ được cấp, đăng nhập, sửa [Hồ sơ](https://localhost:3443/account/profile), kiểm tra [My Trip](https://localhost:3443/my-trip), đăng xuất. ADMIN tra cứu tại [Khách hàng](https://localhost:3443/admin/customers).
4. Khi gặp lỗi, tắt flag, quay lại image, cấu hình và snippet đã lưu. Bảo toàn DB và media, không DROP. Restore riêng và đối soát dữ liệu phát sinh trước khi xin duyệt chuyển đích.

## AUTH-06 · Lịch sử phương án xác minh qua thư đã hoãn · 13/12/2026

Đăng ký email trên localhost thông thường còn chờ migration và phát hành Shared API. Các mục AUTH-05 trở về trước ghi lại lịch sử. UI FREEZE. Kakao và Live Intake tắt trong phương án phát hành email.

### Kết quả trước gate

| Hạng mục | Bằng chứng |
|---|---|
| Backup và diễn tập | [Script](../../../scripts/production/customer-backup.sh) tạo bản auth06-1tbt2g07 trong thư mục backup hạn chế quyền trên VPS. Đọc canonical bằng TLS verify-full và default_transaction_read_only. Dump logic các schema superez_admin, superez_leads, superez_catalog và lưu media. Hai manifest media trước và sau khớp. PostgreSQL 17 tạm không mạng đã restore ở mốc 030 và kiểm tra các quan hệ chính. 278 file media khớp SHA-256 sau giải nén. Đã dọn container restore. |
| Phạm vi backup | Bản lưu theo schema ứng dụng. Rehearsal bỏ owner và ACL, không khôi phục role cấp cluster. Cần lưu cấu hình quyền riêng khi release. DB và file được chụp tuần tự, manifest bảo vệ tính ổn định file trong khoảng dump. Làm mới backup trước migration nếu có ghi mới. |
| Database | Image cục bộ chạy từ 030 lên [031](../../../apps/api/migrations/031_customer_accounts.sql) và [032](../../../apps/api/migrations/032_customer_delivery.sql) trong PostgreSQL disposable. Chạy lại không phát sinh migration. 12 bảng bật RLS. [Role](../../../scripts/deployment/customer-runtime-role.sql) và [grants](../../../scripts/deployment/customer-runtime-grants.sql) chạy khi thiếu role Consultation. Role Customer ghi được hồ sơ và bị từ chối đọc nhân viên. Grants Consultation chỉ áp dụng khi role tồn tại. |
| API | Image cục bộ superez-api:auth06-review, image ID sha256:d888644aae906303c8516f340776cccea500d9e2be0d8908b05d47bf6e2fb6e7. Cấu hình production trong lab, flag tắt trả 404 và bật trả 200. Thiếu consent trả 422. Đăng ký 202, đăng nhập trước xác minh 403, xác minh 200, đăng nhập lại hai origin cùng UUID. Thư nhận nội bộ. |
| Ingress | [Location apex](../../../infrastructure/nginx/superez-public-api.locations.example) qua nginx -t và probe cục bộ, ghi đè origin/proof phía client. Localhost dùng bridge mTLS hiện có. Chưa thay đổi Nginx thật. |
| Regression | 154/154 test, typecheck API và Admin, Playwright KO/VI với My Trip, CRM, Admin, Notification và sự kiện SSE đầu tiên PASS. npm audit API --omit=dev báo 0. Nhóm dev có 1 high và 3 moderate liên quan static, swagger-ui, glob, minimatch. Cần rà trước release. |
| Email | [Adapter](../../../apps/api/src/modules/customer/options.ts) và [test](../../../apps/api/tests/unit/customer-resend.test.ts) kiểm tra endpoint cố định, sender, idempotency, HTTP 429 và thiếu receipt. Chưa gửi email thật. |

### Resend và consent

1. Thêm superez.site trong [Resend Domains](https://resend.com/domains). Nhập chính xác bản ghi DKIM, SPF và MX theo tên, giá trị và priority Resend hiển thị. Giữ MX nhận thư hiện tại. Chọn Verify và đợi Verified. Tắt click tracking cho liên kết xác minh, thử cả link có fragment trên thiết bị nhận thư. [Hướng dẫn domain](https://resend.com/docs/dashboard/domains/introduction).
2. Tạo khóa Sending access giới hạn superez.site ở [Resend API Keys](https://resend.com/api-keys). Đưa RESEND_API_KEY qua kho bí mật cho API. Không đưa giá trị vào chat, Git, frontend hoặc log. Đặt CUSTOMER_EMAIL_PROVIDER=resend, CUSTOMER_EMAIL_FROM=noreply@superez.site, bỏ CUSTOMER_EMAIL_ENDPOINT. Vận hành cấp CUSTOMER_MAIL_ENCRYPTION_KEY độc lập 32 byte hex và lưu an toàn cho khôi phục. [Send Email](https://resend.com/docs/api-reference/emails/send-email) và [idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys).
3. Owner duyệt sender, CUSTOMER_TERMS_URL, CUSTOMER_PRIVACY_URL, CUSTOMER_CONSENT_VERSION và địa chỉ nhận nghiệm thu. Cần duyệt chính sách xử lý dữ liệu trước khi nhận thông tin thực. Giữ CUSTOMER_DELETION_POLICY_APPROVED tắt và chưa đặt CUSTOMER_AVATAR_RETENTION_DAYS tới khi có quyết định riêng. Xác nhận thời hạn thư chờ gửi tối đa 24 giờ đang có trong 032.

### Phê duyệt và rollback

1. **Gate A — canonical.** Sau khi Owner duyệt, chốt single writer với DATA-UNIFICATION-01. Kiểm tra lại checksum, mốc 030, backup và quyền, tạo role NOLOGIN, áp dụng đúng 031/032 bằng migrator, cấp grants, cấp LOGIN và mật khẩu qua kênh quản trị bí mật. Xác minh bằng kết nối thực đúng role, TLS, quyền tối thiểu và RLS. Dừng nếu có sai lệch.
2. **Gate B — triển khai.** Sau phê duyệt deploy riêng, lưu image, cấu hình và snippet cũ. Đối chiếu image phát hành với bản đã thử. CUSTOMER_DATABASE_URL cùng target với Shared API. CUSTOMER_AUTH_ORIGIN=https://superez.site. Áp dụng riêng location Customer trong server apex đã duyệt. Kiểm tra nginx -t trước reload. API khởi động với flag tắt, xác minh Admin, CRM, Catalog, Accommodation, Notification và SSE trước khi bật CUSTOMER_AUTH_ENABLED. Giữ LEAD_INTAKE_ENABLED=false. Không mở Business Launch.
3. **Nghiệm thu thật.** Với cấu hình email và consent đã duyệt, dùng trình duyệt thông thường tại https://localhost:3443/. Kiểm tra config 200, registrationEnabled=true, nhận thư, verify một lần, login và session sau tải lại, cùng UUID trên apex, đồng bộ My Trip, Drawer và kết nối SSE dài hạn. Chỉ xác nhận CUSTOMER_EMAIL_AUTH_LIVE_READY_FOR_OWNER_REVIEW sau các bước này.
4. **Rollback.** Tắt flag và dừng worker theo vòng đời API, phục hồi image và snippet cũ nếu cần. Bảo toàn bảng, media và hàng đợi. Bản backup trước 031 không chứa tài khoản mới. Khi cần khôi phục, restore vào đích độc lập, đối soát ghi mới và chỉ chuyển sau duyệt riêng. Không DROP schema trên canonical.

## AUTH-05 · Đăng ký trên localhost thông thường · BLOCKED

Ngày 12/12/2026, bridge trả GET /api/health/ready 200 ready, GET /api/v1/customer/config 404 NOT_FOUND (requestId cf631504-250a-4acf-bd24-d62ba22ba28a), GET /api/v1/customer/session 404. Log gateway trong 45 phút có 48 GET config 404, 35 GET config 499 và không thấy POST register. Chromium dùng phản hồi GET thực, chặn ghi để bảo vệ canonical. Khi bấm đăng ký không có sự kiện request POST. Vì config trống, CustomerAccount không cấp actions.authenticate và AccountDialog trả unavailable. Đã kiểm tra lại sau khi thêm tải lại config lúc mở modal. GET vẫn trả 404.

Ở source hiện tại, route chỉ đăng ký khi CUSTOMER_AUTH_ENABLED=true. Thiếu mail hoặc consent khi đã có route sẽ cho config 200 với registrationEnabled=false. Cần đối chiếu log Fastify theo requestId, image đang chạy, biến môi trường đã che giá trị, migration_history, quyền runtime và DB target trên Shared API bằng quyền đọc được duyệt. Chỉ xác nhận 031/032 và quyền ghi accounts, challenges, delivery trên PostgreSQL disposable. Hộp thư cô lập chưa xác nhận nhà cung cấp thật.

Đường nghiệm thu thông thường đi qua bridge hiện có đến Shared API. Sau kiểm tra chỉ đọc, báo Owner các thay đổi cần thiết trước migration hoặc deploy. Sau khi được duyệt, áp dụng các bước release bên dưới cho phần còn thiếu. Kiểm tra config 200 và registrationEnabled=true, POST register 202, nhận thư thật tại địa chỉ Owner cho phép, verify 200, login 200 và session 200 sau tải lại. Dùng cùng UUID để đối chiếu Admin. Không phụ thuộc Kakao cho luồng email.

## AUTH-05 · READY_FOR_OWNER_REVIEW · 12/12/2026

Phạm vi nghiệm thu là Chromium cô lập. Các phần AUTH-01B và AUTH-02/03/04 bên dưới ghi lại mốc trước. Thông tin AUTH-05 thay thế các ghi chú cũ về một origin, gửi thư, dọn avatar và Notification.

### Nghiệm thu tại localhost

1. Dùng cửa sổ Chromium do bộ nghiệm thu mở. Tab [Customer](https://localhost:3443/) gọi Fastify thực qua Playwright, PostgreSQL 17 disposable và media riêng. Trình duyệt mở bên ngoài cửa sổ này vẫn dùng Shared API bình thường. Dùng thông tin synthetic và mật khẩu riêng cho lượt thử.
2. Tạo chuyến khách, đăng ký và chọn liên kết verify ở tab AUTH-05 Inbox. Đăng nhập, chọn hợp nhất trong [Hồ sơ](https://localhost:3443/account/profile), thử sửa avatar, đổi email và mở liên kết xác minh mới. Kiểm tra [Bảo mật](https://localhost:3443/account/security), quên mật khẩu và thư reset.
3. Trong tab [Admin](https://localhost:3443/admin/customers) đã đăng nhập bằng nhân viên cô lập, tải lại danh sách và tìm khách vừa tạo. Kiểm tra Drawer, khóa, đăng nhập lại sau mở khóa, thu hồi phiên và đối chiếu CRM. Hộp thư nội bộ chỉ nhận thư của tiến trình. Callback Kakao thật cần credentials.
4. Đóng cửa sổ để kết thúc phiên. Để mở lại, dùng launcher chính thức, PostgreSQL disposable đúng marker và cổng theo [bộ nghiệm thu](../../../apps/api/tests/integration/customer-browser.test.ts), đặt AUTH_ISOLATED_TEST_URL qua môi trường riêng, AUTH_CHROMIUM_PATH trỏ tới Chromium và AUTH_OWNER_REVIEW=1, chạy node --test --test-isolation=none apps/api/tests/integration/customer-browser.test.ts. Bỏ AUTH_OWNER_REVIEW khi chạy tự động. Dữ liệu thử và media riêng chỉ phục vụ thời gian nghiệm thu.

### Kết quả

| Hạng mục | Kết quả |
|---|---|
| Regression | PASS 153/153 và typecheck API, Admin. Hai suite tích hợp PASS. UI giữ nguyên. |
| Hai origin | PASS Fastify cô lập với proof test và cùng UUID. Từ chối thiếu proof, origin sai và cookie của origin khác. Chưa chạy qua proxy production. |
| Email | PASS đăng ký, reset, đổi email, vô hiệu phiên và token dùng một lần. Đã buộc lỗi gửi, đối chiếu ciphertext, chạy lại và kiểm tra hàng đợi rỗng. |
| Avatar và xóa | PASS thao tác Customer, quyền Admin, gỡ liên kết, dọn bản đã nghỉ với thời hạn 0 ngày ở test, bảo toàn liên kết CRM. |
| My Trip, CRM | PASS merge có xác nhận, retry, 409 revision, hai browser context, hai khách, Lead → Drawer và CRM trả đúng UUID. |
| Notification và SSE | PASS thông báo chứa đúng leadId và sự kiện update đầu tiên từ Fastify qua HTTP loopback. Playwright chuyển tiếp sự kiện đầu rồi đóng stream. Chưa đo kết nối dài qua proxy thật. |
| Kakao | PASS mô phỏng nhà cung cấp, đăng nhập không email, hủy, liên kết, kiểm tra subject khi xóa. BLOCKED kiểm thử live. |
| Restore | PASS pg_dump -Fc và pg_restore một transaction vào DB cô lập khác. Bản trước nâng cấp có 30 migration, chưa có schema Customer. Bản 032 khớp 17 tài khoản, 6 quan hệ CRM, 146 audit và 5 thông báo. Đây là đối chiếu số lượng trên dữ liệu synthetic. |

### Cấu hình và quyết định cần chốt

- Owner cung cấp qua kho bí mật thông tin ứng dụng Kakao, CUSTOMER_KAKAO_CLIENT_ID và CUSTOMER_KAKAO_SECRET nếu ứng dụng bật secret. Đăng ký hai callback https://localhost:3443/api/v1/customer/kakao/callback và https://superez.site/api/v1/customer/kakao/callback.
- Chọn sender đã xác minh và nhà cung cấp hỗ trợ HTTPS, Bearer và Idempotency-Key. Cầu nối nhận to, subject, text và locale. Cần CUSTOMER_EMAIL_ENDPOINT và CUSTOMER_EMAIL_TOKEN. Vận hành tạo CUSTOMER_MAIL_ENCRYPTION_KEY độc lập 32 byte dạng hex, bảo quản cùng kế hoạch restore. Retry tăng dần tới một giờ, thư hết hạn sau tối đa 24 giờ hoặc khi challenge bị xóa. Trước xoay khóa cần xử lý hết thư còn chờ.
- Owner duyệt URL điều khoản, bảo mật, phiên bản consent, thời gian lưu avatar sau thay thế và xóa, thời hạn lưu CRM, audit, consent và backup. Điền CUSTOMER_TERMS_URL, CUSTOMER_PRIVACY_URL, CUSTOMER_CONSENT_VERSION, CUSTOMER_AVATAR_RETENTION_DAYS. Chỉ bật CUSTOMER_DELETION_POLICY_APPROVED sau duyệt. CRM, audit và consent đang được bảo toàn. Cần kiểm kê file mồ côi nếu ghi file thành công nhưng transaction hồ sơ thất bại.

### Trình tự canonical và rollback

1. Giữ CUSTOMER_AUTH_ENABLED tắt. Chốt single writer và cửa sổ phát hành với DATA-UNIFICATION-01. Đối chiếu checksum tới 030, số migration tiếp theo, TLS, role, quyền media và target của CUSTOMER_DATABASE_URL. Xác nhận proof từ proxy đã được lọc và chuyển đúng cho hai origin. Kiểm tra redaction callback.
2. Sau phê duyệt riêng, tạo backup DB và snapshot media nhất quán, ghi checksum và mốc phục hồi. Restore vào đích độc lập, kiểm tra quyền, quan hệ, file và phiên bản. Dừng phát hành khi có sai lệch.
3. Áp dụng [031](../../../apps/api/migrations/031_customer_accounts.sql), [032](../../../apps/api/migrations/032_customer_delivery.sql) và [grants](../../../scripts/deployment/customer-runtime-grants.sql) theo thứ tự. Xác minh RLS, role Customer, Consultation, Admin và chạy lại kiểm thử cấu hình phát hành trên môi trường staging. CUSTOMER_AUTH_ORIGIN dùng apex cho cấu hình production, ingress xác định origin thực tế từng request.
4. Sau duyệt deploy, phát hành với flag tắt, kiểm tra hồi quy rồi bật có giám sát. Kiểm tra hai origin, Kakao và thư thật được phép, CRM, media, SSE dài hạn và hàng đợi. Live intake cần quyết định riêng.
5. Khi có lỗi, tắt feature và dừng worker qua vòng đời API, quay lại phiên bản ứng dụng tương thích, bảo toàn bảng và media. Nếu cần restore, phục hồi DB và media sang đích riêng, đối soát các ghi mới, chỉ chuyển lưu lượng sau quyết định của Owner. Không chạy DROP trên canonical.

## AUTH-02/03/04 · CUSTOMER_ACCOUNT_SYSTEM_READY_FOR_OWNER_REVIEW

Nghiệm thu trong môi trường cô lập. Playwright mở [localhost](https://localhost:3443/) và chuyển các request API v1/v2 của từng browser context đến Fastify trong tiến trình test với PostgreSQL 17 riêng. Chromium dùng cookie thực, hộp thư bộ nhớ và media riêng. Các URL dưới đây chỉ sử dụng nghiệp vụ mới khi có runtime đã cấu hình. Truy cập localhost thông thường vẫn qua Shared API hiện hành. Các lệnh fixture AUTH-01B ở phần cũ chỉ phục vụ đối chiếu UI.

### Đường dẫn và hợp đồng

| Cách kiểm tra | API và dữ liệu |
|---|---|
| [Trang chủ](https://localhost:3443/) → tài khoản → đăng ký, mở thư, đăng nhập | Dưới /api/v1/customer, GET config, session. POST register, resend, verify, login, logout, forgot, reset, change-email. Email về /account/action với token một lần trong fragment. Phiên 1 ngày hoặc 30 ngày khi ghi nhớ. |
| [Hồ sơ](https://localhost:3443/account/profile) → sửa tên, điện thoại, ảnh, email | GET account, avatar. POST profile có revision, locale, avatar base64 JPG/PNG/WebP tối đa 5 MB. Xác minh địa chỉ mới trước khi thay thế. |
| [Bảo mật](https://localhost:3443/account/security) → mật khẩu, thiết bị, xóa | POST password, sessions/revoke với id hoặc all, delete với confirm và mật khẩu. POST kakao cho đăng nhập, liên kết hoặc xóa. GET kakao/callback. |
| [My Trip](https://localhost:3443/my-trip) → tạo bản khách → đăng nhập → chọn hợp nhất trong Hồ sơ → mở thiết bị thứ hai | GET/PUT trips sử dụng schemaVersion 1, revision, activeTripId, trips và legacyImport. Revision cũ trả 409. POST trips/merge yêu cầu confirm và trả acceptedIds. Bản khách giữ hạn 30 ngày. |
| [Yêu cầu](https://localhost:3443/account/requests) → chọn mã yêu cầu | Intake Lead hiện có giữ snapshot, idempotency theo khách. Quan hệ UUID chỉ phát sinh lúc gửi. GET account trả mã công khai, thời gian, trạng thái và điểm đến. |
| [Admin](https://localhost:3443/admin/customers) → tìm kiếm, chọn khách, mở các tab | ADMIN dùng GET /api/v1/admin/customers với search, method, status, verification, page, 25 dòng mỗi trang. GET /:customerId và /:customerId/avatar. POST /:customerId/action với kind lock, unlock hoặc revoke và lý do bắt buộc khi khóa. CRM trả customerId cho ADMIN có liên kết. |

[Schema và RLS](../../../apps/api/migrations/031_customer_accounts.sql) · [Quyền](../../../scripts/deployment/customer-runtime-grants.sql) · [Contract Admin](../../../packages/contracts/admin/v1/customer-schemas.json) · [API test](../../../apps/api/tests/integration/customer.test.ts) · [Playwright](../../../apps/api/tests/integration/customer-browser.test.ts)

### Ma trận kiểm thử ngày 12/12/2026

| ID | Kết quả | Bằng chứng và phạm vi |
|---|---|---|
| 01 | PASS | Form đăng ký KO, link trong inbox cô lập, xác minh, đăng nhập |
| 02 | PASS | Email trùng trả cùng 202, không tạo thư mới |
| 03 | PASS | Sai mật khẩu 401, lần thứ chín 429 |
| 04 | PASS | Forgot, reset, chống dùng lại token, thu hồi phiên |
| 05 | PASS | Form hồ sơ và ảnh, tải ảnh qua guard, từ chối revision cũ |
| 06 | PASS | Đổi mật khẩu, vô hiệu thiết bị khác, đăng xuất tất cả |
| 07 | PASS | Tạo chuyến khách bằng UI |
| 08 | PASS | Chọn và xác nhận nhập, kiểm tra retry và conflict trên API |
| 09 | PASS | Hai browser context và đối chiếu trực tiếp snapshot PostgreSQL |
| 10 | PASS | UUID thứ hai không thấy trips và yêu cầu khách đầu |
| 11 | PASS | Browser gửi Lead synthetic qua API, kiểm tra lịch sử Customer và Drawer Admin. Live intake vẫn khóa. |
| 12 | PASS | Tìm bằng API từ browser, mở Drawer thật, tab tư vấn và ảnh |
| 13 | PASS | Khóa và vô hiệu phiên, Customer bị từ chối API Admin |
| 14 | PASS | Mở khóa và đăng nhập mới |
| 15 | PASS | Xóa synthetic, kiểm tra thu hồi phiên và bảo toàn liên kết CRM |
| 16 | PASS cô lập / BLOCKED live | Thay thế token endpoint và user endpoint trong test. Xác minh state, replay, hủy, thiếu email, liên kết, từ chối sai subject và xóa sau xác thực lại. |
| 17 | PASS | KO desktop 1440×900, VI mobile 390×844 và Admin 1366×768 |
| 18 | PASS theo phạm vi | 153 test API, Web, Admin gồm auth, My Trip, tour, accommodation và consultation. Typecheck API/Admin và build Admin, Web Marketplace bật/tắt qua. |

Hai suite tích hợp PASS. Các bước 02–04, 06, 10–15 có sử dụng fetch từ Chromium và kiểm tra Fastify trực tiếp. Chưa thao tác từng nút cho mọi biến thể. Hai endpoint notifications và stream trả 404 do cấu hình cô lập tắt module này. Playwright dùng role superez_customer_runtime cho Customer, pool test riêng cho intake và Admin. Đã thử migration, replay và rollback thao tác gỡ schema trong transaction. Chưa diễn tập restore canonical.

[Hồ sơ KO](../../../audit-evidence/auth-full/profile-desktop-ko.png) · [My Trip VI](../../../audit-evidence/auth-full/synced-trip-mobile-vi.png) · [Drawer Admin](../../../audit-evidence/auth-full/admin-requests.png)

### Cấu hình và điều kiện phát hành

- Bật CUSTOMER_AUTH_ENABLED sau khi duyệt migration, backup, quyền runtime và CUSTOMER_DATABASE_URL cùng target. CUSTOMER_AUTH_ORIGIN nhận một origin cho mỗi cấu hình, https://localhost:3443 hoặc https://superez.site. Cần xác minh định tuyến hai origin qua Protected Ingress trước khi bật dùng chung.
- Cung cấp CUSTOMER_TERMS_URL, CUSTOMER_PRIVACY_URL, CUSTOMER_CONSENT_VERSION. Xác nhận retention cho CRM, audit và vòng đời file avatar trước khi bật CUSTOMER_DELETION_POLICY_APPROVED. Luồng xóa hiện gỡ tham chiếu ảnh, chưa dọn vật lý.
- Cấu hình CUSTOMER_EMAIL_ENDPOINT và CUSTOMER_EMAIL_TOKEN cho cầu nối HTTPS nhận to, subject, text và locale. Cần sender đã xác minh, giám sát lỗi gửi, kiểm tra phát thư KO/VI và phương án retry khi gián đoạn. Chưa có hàng đợi gửi bền vững.
- Cấu hình CUSTOMER_KAKAO_CLIENT_ID, CUSTOMER_KAKAO_SECRET theo ứng dụng, đăng ký /api/v1/customer/kakao/callback trên hai origin và thử với tài khoản được phép. [Tài liệu Kakao](https://developers.kakao.com/docs/en/kakaologin/rest-api).
- Xác minh quyền intake thật, media, TLS, log che token trên proxy và regression cấu hình phát hành. Canonical migration, bật intake và deploy cần phê duyệt riêng.

## Hồ sơ nghiệm thu UI AUTH-01B

## Màn hình và truy cập

| Màn hình | Điểm truy cập |
|---|---|
| Đăng nhập, đăng ký, quên mật khẩu | [Homepage](https://localhost:3443/), chọn Đăng nhập trên Header. Dùng lại form AUTH-01. |
| Đặt lại, xác minh, gửi lại xác minh và xác nhận đặt lại | Tab Customer của phiên kiểm thử. Gọi `window.auth01bCustomer.screen('reset')`, `'verify'`, `'recovery'` hoặc `'resetDone'`. |
| Menu tài khoản và hồ sơ | [Tài khoản](https://localhost:3443/account/profile). Phiên xác thực có menu Thông tin cá nhân, Chuyến đi của tôi, Yêu cầu tư vấn, Bảo mật, Đăng xuất. Hồ sơ có tên, avatar, email và điện thoại. |
| Danh sách và chi tiết tư vấn | [Yêu cầu tư vấn](https://localhost:3443/account/requests), chọn yêu cầu để mở chi tiết. |
| Bảo mật | [Bảo mật](https://localhost:3443/account/security). Đổi mật khẩu, xem thiết bị, thu hồi một phiên, đăng xuất tất cả thiết bị, xác nhận xóa tài khoản. |
| Hợp nhất bản nháp | Thẻ chuyến đi ở [Tài khoản](https://localhost:3443/account) khi adapter xác nhận các ID đủ điều kiện. Quản lý chuyến đi vẫn ở [My Trip](https://localhost:3443/my-trip). |
| Khóa, hết phiên, không có quyền | Tab Customer, gọi `window.auth01bCustomer.state('locked')`, `'expired'` hoặc `'forbidden'`. Dùng `'ready'` để trở về. |
| Admin Khách hàng | [Admin Portal](https://localhost:3443/admin/customers), dùng luồng đăng nhập hiện có và vai trò ADMIN. Danh sách có tìm kiếm, bộ lọc, phân trang và mở chi tiết. |
| Admin Drawer | Tuyến /admin/customers/:customerId. Tab Thông tin cá nhân, Chuyến đi, Yêu cầu tư vấn, Lịch sử hoạt động. Khóa có lý do, mở khóa và thu hồi phiên đều qua xác nhận. |
| CRM | Drawer yêu cầu tư vấn có liên kết hồ sơ cho ADMIN khi dữ liệu cung cấp customerId. Tab tư vấn của khách hàng liên kết CRM khi có leadId. |

## Xem dữ liệu cô lập

Script mở hai tab trong browser context riêng. Các component dùng adapter trong bộ nhớ. Tab Admin kiểm tra module độc lập, còn tuyến thật vẫn nằm sau Admin Guard.

```powershell
$env:PWTEST_DAEMON_SESSION_DIR = "$PWD/.local/auth01b-owner"
playwright-cli -s=auth01b-owner open https://localhost:3443/ --headed
playwright-cli -s=auth01b-owner run-code --filename=scripts/local/auth01b-review.js
```

- Customer bắt đầu ở Hồ sơ. Đổi ngôn ngữ qua Header. Gọi `window.auth01bCustomer.confirmProfile(true)` trong tab kiểm thử để quan sát phản hồi lưu thành công từ adapter cô lập.
- Admin bắt đầu ở Danh sách khách hàng. Trang đầu có quyền khóa/mở khóa, trang sau chỉ đọc. Thu hồi phiên kiểm tra phản hồi lỗi. Đổi KO/VI bằng nút đầu trang.

## Checklist

- Customer · Chuyển form AUTH-01, rà validation, thử gửi lại xác minh, chỉnh hồ sơ, xem danh sách và mở chi tiết tư vấn.
- Customer · Kiểm tra mật khẩu không khớp, xác nhận/hủy thu hồi phiên và xóa tài khoản, trạng thái khóa và hết phiên.
- Customer · Chọn bản nháp, xác nhận hợp nhất, kiểm tra lỗi adapter và tiếp tục quản lý trong My Trip.
- Admin · Tìm kiếm, lọc phương thức/trạng thái/xác minh, phân trang, mở đủ bốn tab, thử tài khoản chỉ đọc, khóa có lý do, mở khóa và xử lý lỗi thu hồi phiên.

## Field mapping và dependency Backend

| Bề mặt | Dữ liệu hoặc giao diện adapter | Backend còn thiếu |
|---|---|---|
| Đăng nhập, đăng ký và email | Email, mật khẩu tạm thời, remember, token xác minh/đặt lại và kết quả gửi lại | Identity, OAuth, gửi email và giới hạn gửi lại, token có thời hạn. |
| Hồ sơ Customer | `read(signal)` trả guest/ready/locked/expired/forbidden/error và `profile{name,email,phone,avatarUrl,revision}`. `perform('profile', FormData)` | Phiên xác thực, kiểm tra quyền, lưu avatar và xác minh email mới. |
| Bảo mật | `sessions[{id,device,lastActiveAt,current}]` và lệnh password/revoke/revokeAll/remove | Xác minh mật khẩu hiện tại, thu hồi phiên, xóa an toàn và audit. |
| Tư vấn | `requests[{id,title,createdAt,statusLabel,summary}]` | Kiểm tra chủ sở hữu, trạng thái theo locale và chi tiết từ CRM. |
| Hợp nhất | `mergeEligibleIds` và `perform('merge',{trips})`. UI đọc lại snapshot từ My Trip Store khi xác nhận | Sau đăng nhập, xác định bản nháp hợp lệ, chống trùng, bảo đảm ghi nguyên tử và xử lý retry. |
| Admin danh sách | `list(filters,signal)` với search, method, status, verification, page. Kết quả `items,hasNext` | Truy vấn, phân trang, giới hạn dữ liệu liên hệ và cache theo phiên quản trị. |
| Admin Drawer và CRM | `detail(id,signal)` trả hồ sơ, canManage, trips, consultationRequests, history. `perform(id,action)` nhận lock(reason), unlock, revoke. | RBAC, phiên bản dữ liệu, audit. CRM cần contract có customerId và leadId xác thực. |

## Xác minh

- Playwright kiểm tra KO/VI trên desktop và mobile với dữ liệu cô lập. Đã kiểm tra 18 màn hình xác thực, hồ sơ và bảo mật Customer, Drawer Admin, phân trang, khóa/mở khóa và lỗi thu hồi phiên. Quan sát 0 request ghi trong luồng thử. Kiểm tra bố cục 1440, 1366, 820 và 390 px, và ba bộ lọc danh sách Admin.
- Tuyến /account hiển thị trạng thái khách. Tuyến /admin/customers chuyển đến đăng nhập Admin với khách chưa xác thực. Build Web Marketplace bật/tắt và build Admin cục bộ đạt.
- [Customer desktop KO](../../../audit-evidence/auth-01b/customer-profile-desktop.png) · [Customer mobile VI](../../../audit-evidence/auth-01b/customer-profile-mobile.png)
- [Danh sách Admin KO](../../../audit-evidence/auth-01b/admin-list-ko.png) · [Danh sách Admin mobile VI](../../../audit-evidence/auth-01b/admin-list-vi.png) · [Drawer Admin KO](../../../audit-evidence/auth-01b/admin-ko.png) · [Drawer Admin mobile VI](../../../audit-evidence/auth-01b/admin-vi.png)

Chưa kết nối Backend, OAuth hoặc Database. Không triển khai Production.

