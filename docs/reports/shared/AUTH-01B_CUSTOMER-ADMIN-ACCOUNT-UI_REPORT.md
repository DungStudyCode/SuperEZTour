# AUTH-01B · Customer và Admin Account UI

## Trạng thái

AUTH-01 và AUTH-01B đã được Product Owner nghiệm thu. UI FREEZE · 2026-12-12.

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

