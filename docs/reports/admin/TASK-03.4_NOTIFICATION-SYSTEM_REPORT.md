# Task 03.4 — Notification System

## Status

**COMPLETE_WITH_LIMITATIONS · OWNER_ACCEPTED · Registry DONE.** Product Owner nghiệm thu trực tiếp 12/12 hạng mục demo trên fixture disposable.

## Delivered

- **N1** · Migration 006 bổ sung cutover cho outbox và bảng thông báo riêng theo người nhận. Lead intake giữ idempotency hiện có. Assign, unassign, reassign, đổi trạng thái, đóng và mở lại ghi sự kiện cùng transaction với Lead. Replay, no-op và rollback không ghi sự kiện mới.
- **N2** · Worker dùng khóa hàng `FOR UPDATE SKIP LOCKED`. Claim, ghi recipient và chuyển trạng thái chia sẻ một transaction. Retry có giới hạn và backoff, exhausted job có thể được requeue theo ID bằng migration owner. Event key và cặp outbox/recipient chống trùng. Worker lọc account đang hoạt động, consultant còn phù hợp và actor.
- **N3** · Admin V1 có danh sách cursor, lọc all/unread, count theo phạm vi hiện tại, mark-one/all và SSE. [Contract và runbook](../../../apps/api/LEAD_MANAGEMENT_LOCAL.md#admin-v1-notifications).
- **N4** · SSE gửi tín hiệu cập nhật rỗng. Browser reconcile khi mở lại stream, polling mỗi 30 giây và dùng BroadcastChannel để đồng bộ trạng thái đọc. Toast mới chỉ dành cho tab đang focus, dùng Web Locks và mốc in-memory để phối hợp các tab.
- **N5** · Bell có badge 99+, dropdown, Notification Center, trạng thái loading/empty/error/reconnect và link tới Lead Detail. UI notification tiếng Việt, với layout phù hợp viewport nhỏ.

## Verification

- API và Admin typecheck, build đều pass. Vite/esbuild chạy với quyền thực thi tiến trình con do sandbox mặc định trả `spawn EPERM`.
- 16/16 unit test pass với `node --test --test-isolation=none apps/api/tests/unit/*.test.ts apps/admin/tests/*.test.ts`, gồm ca guard dành riêng cho Notification API.
- PostgreSQL 17.12 disposable · public intake và auth 3/3, Lead Management + notification 1/1. Xác minh intake replay, rollback, concurrent claims, recipient isolation, retry, exhausted recovery, worker restart, reassign, thu hồi quyền, session revocation và SSE đóng stream.
- Playwright Chromium · 3 pass, 1 skip. Luồng form Customer Hà Nội trả biên nhận từ API thật, worker giao thông báo và Admin hiển thị trên hai tab. Đã xác minh reload, mark-all, SSE fallback/reconnect và dropdown trong viewport desktop, tablet và mobile. Hai regression Admin dùng PostgreSQL thật pass. Ca outage không chạy trong lượt nghiệm thu này.
- Captures synthetic · [Header](../../../audit-evidence/task03.4-notifications/header.png), [Dropdown](../../../audit-evidence/task03.4-notifications/dropdown.png), [Notification Center](../../../audit-evidence/task03.4-notifications/center.png).

## Security và giới hạn

- Endpoint dựa vào session server, origin guard và CSRF cho mutation. Query kiểm tra role, account, session và quyền Lead hiện hành. Thông báo thu hồi chỉ chứa loại sự kiện và thời gian, không có Lead link.
- Payload và log worker dùng metadata tối thiểu. Browser không ghi nội dung notification vào persistent storage. Polling và SSE không kéo dài idle timeout.
- Migration 006 và grants đã được xác minh trên database disposable. Database outage verification chưa chạy. Readiness của migration 006 ngoài disposable và production readiness chưa được xác minh. Ba hạng mục thuộc phạm vi Task 03.5 trong [Roadmap](../../ROADMAP.md).

## Demo

- Admin disposable · `http://127.0.0.1:4314/admin/notifications`.
- Customer synthetic · `http://127.0.0.1:3014/destinations/ha-noi`.
- API disposable · `http://127.0.0.1:3114`. Playwright chuyển POST từ form Customer đến đúng API disposable, sau đó Admin đọc kết quả qua proxy same-origin.
- Khi chạy môi trường local chuẩn đã áp dụng migration/grants, xem [Admin README](../../../apps/admin/README.md#local-use) và [hướng dẫn Customer synthetic](../../features/CONSULTATION.md). URL chuẩn là Admin `http://127.0.0.1:4302/admin/notifications` và Customer `http://127.0.0.1:3000/destinations/ha-noi`.

Chạy demo tự động từ root sau khi xác nhận PostgreSQL test riêng trên 55432 và các cổng 3014, 3114, 4314 khả dụng.

Nếu listener 55432 chưa chạy, khởi động PostgreSQL test riêng đã provision bằng lệnh dưới đây. Dùng `pg_ctl status` trên đúng `test-data` và đối chiếu PID với listener trước khi quản lý tiến trình.

```powershell
& .\.local\postgres\distribution-17.12-2\pgsql\bin\pg_ctl.exe -D .\.local\postgres\test-data -l .\.local\postgres\task03.4-test.log -o '-p 55432 -h 127.0.0.1' -w start
```

```powershell
$fixture = node apps/api/tests/support/provision-disposable.ts | ConvertFrom-Json
node "--env-file=$($fixture.envFile)" apps/api/tests/support/provision-managed-lead-role.ts
$env:SUPEREZ_ADMIN_E2E_ENV = $fixture.envFile
$env:SUPEREZ_ADMIN_E2E_PORT = '4314'
$env:SUPEREZ_ADMIN_API_PORT = '3114'
$env:SUPEREZ_NOTIFICATION_CUSTOMER_URL = 'http://127.0.0.1:3014/destinations/ha-noi'
$env:SUPEREZ_ADMIN_E2E_EMAIL = 'notifications-admin@example.test'
$env:SUPEREZ_ADMIN_E2E_PASSWORD = 'Synthetic ' + [Guid]::NewGuid().ToString()
npm run e2e --workspace @superez/admin -- notifications.spec.ts --headed
```

Fixture tự tạo ADMIN synthetic từ biến process. Khi nghiệm thu tương tác với một fixture đang chạy, dùng tài khoản ADMIN synthetic do người vận hành provision. Tạo CONSULTANT synthetic từ mục Nhân viên, dùng mật khẩu tạm một lần và đổi ở phiên browser riêng. Giữ credentials trong phiên cục bộ hoặc kênh bảo mật đã thống nhất.

### Checklist

1. Mở Customer Hà Nội, dùng CTA Thiết kế chuyến đi và gửi form với dữ liệu synthetic. Xác nhận biên nhận `SEZ-…`.
2. Kiểm tra chuông Admin, badge, toast, dropdown và mục Lead mới ở Notification Center. Mở Lead Detail từ notification.
3. Giao Lead cho CONSULTANT synthetic. Kiểm tra mục nhận phân công ở phiên consultant. Đổi trạng thái, đóng và mở lại; xác nhận người nhận phù hợp.
4. Chuyển hoặc thu hồi phân công. Kiểm tra thông báo tối thiểu và đường dẫn cũ trả về trạng thái không có quyền.
5. Mở hai tab Admin, đánh dấu một mục hoặc tất cả đã đọc, rồi reload. Kiểm tra badge và lọc Chưa đọc đồng nhất. Dùng Playwright để kiểm tra fallback và reconnect.

## Handoff

ADMIN_AGENT giữ phạm vi Admin/API. Luồng Customer dùng hợp đồng public hiện có.
