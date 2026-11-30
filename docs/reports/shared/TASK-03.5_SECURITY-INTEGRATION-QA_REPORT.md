# Task 03.5 — Security, Integration QA & Production Readiness

## Executive summary

**PARTIALLY_COMPLETE · Production NO-GO.** Task 03.4 giữ OWNER_ACCEPTED 12/12. Task 03.5 đã xác minh local upgrade 005→006, outage/recovery, backup/restore và pipeline thật trên disposable. Các trường hợp chưa đạt được ghi theo từng hạng mục.

## Approved specification

## 4. Q1 — Security Hardening

### A1. Authentication & Session Security

Xác minh:
- Password hashing và credential lifecycle.
- Temporary password, mandatory password change.
- Login, logout, session rotation.
- Idle/absolute expiration.
- Session revocation.
- Cookie flags, scope và transport security.
- Disabled employee và credential generation.
- Last active ADMIN protection.

### A2. RBAC, IDOR & Privilege Escalation

Kiểm thử trực tiếp API với ADMIN, CONSULTANT, anonymous, restricted và revoked sessions.

Xác minh:
- ADMIN chỉ có quyền theo nghiệp vụ hiện hành.
- CONSULTANT chỉ truy cập Lead được phân công.
- Không bypass bằng thay đổi ID, role, recipient hoặc request payload.
- Không truy cập notification của nhân viên khác.
- Không truy cập Lead sau khi mất assignment.
- Không privilege escalation qua employee management.

### A3. CSRF, XSS, SQL Injection & Validation

Kiểm tra:
- CSRF protection cho state-changing requests.
- Origin validation.
- Parameterized SQL.
- Request schema và payload limits.
- Stored/reflected XSS qua Lead, notes và notifications.
- Malformed requests, unsupported content types và unexpected fields.
- Safe error responses.

### A4. Rate Limiting & Anti-Spam

Xác minh:
- Login brute-force protection.
- Public Lead submission rate limits.
- Sensitive reveal rate limits.
- Notification API và SSE connection limits.
- Retry-After behavior.
- Reverse proxy trust configuration.
- Giới hạn của process-local rate limiting khi triển khai nhiều instance.

### A5. Secrets & Dependency Security

Kiểm tra có mục tiêu:
- Tracked secrets và environment configuration.
- Secret exposure qua build output, logs và error responses.
- Runtime credentials và migration credentials.
- Dependency vulnerability reports.
- Production dependency risk.

Không tự động chạy npm audit fix --force.

Không nâng cấp dependency hàng loạt. Nếu cần thay đổi shared lockfile, phối hợp trước theo single-writer rule.

Không đưa secret thực tế vào báo cáo hoặc evidence.

### A6. Security Headers & Reverse Proxy

Xác minh security headers, CORS, trusted proxy, HTTPS assumptions, cache policy và Admin same-origin routing.

Đánh giá cấu hình Nginx dự kiến trên môi trường local/isolated.

Không truy cập hoặc thay đổi VPS production.

## 5. Q2 — Data Privacy

### B1. PII Leakage Prevention

Kiểm tra rò rỉ dữ liệu nhạy cảm qua:
- Public/Admin API.
- Application logs và error responses.
- SSE payload.
- Notification content.
- Audit/activity DTO.
- Browser network responses.
- Test artifacts.

Sử dụng synthetic PII markers để kiểm chứng.

### B2. Masking & Reveal Security

Xác minh masking mặc định, reveal từng trường, reason validation, authorization và no-store responses.

Kiểm tra transient PII được xóa khi đóng drawer, đổi Lead, mất quyền, logout, session expiry hoặc tab lifecycle thay đổi.

### B3. Sensitive Data Audit Trail

Xác minh:
- Reveal chỉ thành công khi audit bắt buộc được ghi nhận.
- Audit failure rollback hoặc fail closed.
- Actor, action, timestamp và target chính xác.
- Runtime không thể sửa hoặc xóa audit trái phép.
- Audit không chứa raw PII hoặc credentials.

### B4. Consent & Data Retention Review

Kiểm tra consent receipt, policy version, thời điểm đồng ý và liên kết với Lead.

Đánh giá khoảng trống về:
- Privacy policy dành cho khách Hàn Quốc.
- Data retention.
- Data deletion/access requests.
- Cross-border data handling.
- Backup retention.

Không tự quyết định thời hạn lưu trữ, nội dung pháp lý hoặc tuyên bố tuân thủ PIPA/GDPR khi chưa có xác minh phù hợp.

Ghi các quyết định cần Product Owner hoặc chuyên gia pháp lý xác nhận vào Go/No-Go checklist.

### B5. Browser Storage & Cache Security

Kiểm tra localStorage, sessionStorage, IndexedDB, query cache, HTTP cache, browser back/forward cache và cross-tab state.

Không lưu protected PII, passwords, session secrets hoặc reveal payload trong persistent storage.

## 6. Q3 — Database Reliability

### C1. Migration 001–006 Verification

Sử dụng database cô lập, có execution-specific identity và destructive-operation guard.

Kiểm thử:
- Fresh installation từ 001 đến 006.
- Upgrade từ migration 005 lên 006 với dữ liệu synthetic hiện có.
- Migration checksum và ordered history.
- Repeated migration execution.
- DDL failure và rollback.
- Compatibility với dữ liệu Lead, auth và audit trước migration.
- Runtime grants sau migration.

Không sửa migration đã áp dụng.

Không áp dụng migration 006 lên shared development database hoặc production database trong task này.

Nếu cần sửa schema, sử dụng additive migration mới và kiểm thử đầy đủ.

### C2. Database Outage & Recovery

Bắt buộc hoàn thành hạng mục còn thiếu của Task 03.4.

Mô phỏng database outage trên PostgreSQL instance do task sở hữu.

Kiểm tra:
- Public Lead submission failure/recovery.
- Authentication và Admin API fail closed.
- Readiness báo unavailable, liveness hoạt động theo thiết kế.
- Worker retry và recovery.
- SSE disconnect/reconnect.
- Polling fallback.
- Không mất committed Lead.
- Không tạo duplicate notifications sau recovery.

Không dừng PostgreSQL hoặc runtime dùng chung.

### C3. Backup & Restore

Tạo backup synthetic trên database cô lập và restore sang database mới.

Xác minh:
- Schema và migration history.
- Row counts và data integrity.
- Lead/private data/consent/idempotency/activity.
- Employee/session/audit.
- Outbox/notification/read state.
- Runtime grants và application compatibility.

Đo thời gian backup/restore thực tế.

Đánh giá rủi ro session resurrection sau restore và quy trình revoke/rotate cần thiết.

Không backup dữ liệu khách hàng thật.

### C4. Transaction, Concurrency & Idempotency

Kiểm tra:
- Concurrent duplicate Lead submissions.
- Same-key/different-payload conflict.
- Lost response và retry.
- Assignment/status/version conflicts.
- Concurrent notes.
- Transaction rollback.
- Audit/activity/outbox atomicity.
- Không tạo event khi replay hoặc no-op.

### C5. Database Roles & Connection Pool

Xác minh least privilege cho:
- Migration role.
- Public Lead runtime.
- Admin authentication runtime.
- Lead management runtime.
- Notification worker/runtime.

Kiểm tra pool exhaustion, timeout, connection release và quyền truy cập schema/table không được phép.

### C6. Notification Outbox Recovery

Kiểm tra:
- Concurrent atomic claim.
- Retry và bounded exponential backoff.
- Worker crash/restart.
- Stale job recovery.
- Failed-job recovery có kiểm soát.
- Recipient eligibility.
- Deduplication.
- Historical backlog cutover.

Không tự động replay toàn bộ historical outbox.

## 7. Q4 — End-to-End Integration QA

### D1. Customer → API → Database → Admin

Thực hiện browser flow thật bằng synthetic data trên trang Hà Nội.

Xác minh Lead receipt, database persistence, notification worker và Admin CRM.

Không mock các thành phần chính của luồng nghiệm thu.

### D2. ADMIN/CONSULTANT Lifecycle

Kiểm thử:
- ADMIN tiếp nhận Lead.
- Assign, unassign, reassign.
- CONSULTANT xem Lead được giao.
- Status progression.
- Notes và activity.
- Sensitive reveal.
- Close và reopen.
- Permission changes.

### D3. Notification & Realtime Lifecycle

Kiểm tra bell, unread count, dropdown, notification center, toast, mark one/all read, Lead navigation, SSE, polling fallback và multi-tab synchronization.

### D4. Session Revocation & Reconnect

Kiểm tra logout, expiry, password reset, role change, employee disable và session revocation khi đang sử dụng Admin hoặc SSE.

Xác minh không còn truy cập protected data sau khi mất quyền.

### D5. Task 03 Regression

Chạy regression phù hợp cho:
- Public Lead contract.
- Lead persistence.
- Customer submission.
- Admin authentication.
- Lead management.
- Notification system.

Chạy typecheck, build, unit, PostgreSQL integration và Playwright cần thiết.

Không đánh dấu PASS đối với test chưa chạy.

### D6. Bilingual & Responsive Integration

Xác minh Customer Web KO/VI và Admin UI tiếng Việt.

Giữ nguyên nội dung khách hàng tiếng Hàn.

Kiểm tra desktop, tablet và mobile trên các luồng liên quan Task 03.

Không redesign Customer Web hoặc sửa cinematic sections ngoài phạm vi.

Nếu phát hiện lỗi thuộc Web, tạo handoff có reproduction steps, evidence, expected behavior và contract impact cho WEB_AGENT.

## 8. Q5 — Performance & Stability

Chỉ kiểm thử trên môi trường cô lập.

### E1. API Performance Baseline

Đo latency p50/p95/p99, throughput, error rate và timeout cho các endpoint quan trọng.

### E2. Concurrent Lead Submissions

Kiểm tra tải đồng thời theo mức tăng dần, idempotency và data integrity.

### E3. Concurrent Admin Sessions

Kiểm tra nhiều ADMIN/CONSULTANT sessions đồng thời, auth, list/detail, mutations và connection pool.

### E4. SSE Connection Stability

Đo số connection, reconnect behavior, heartbeat, cleanup, memory usage và ảnh hưởng đến API thông thường.

### E5. Database Query Performance

Kiểm tra execution plans và indexes cho:
- Lead list/detail.
- Dashboard.
- Notification list.
- Unread count.
- Outbox claim.

Sử dụng synthetic dataset có kích thước được ghi nhận.

Không thêm index tùy tiện nếu chưa có bằng chứng.

### E6. Resource Leak & Worker Stability

Kiểm tra:
- Memory trend.
- Database connection leaks.
- SSE listener leaks.
- Timers và worker lifecycle.
- Graceful shutdown.
- Retry loops.
- Resource recovery sau khi tải giảm.

Ghi hardware, dataset size, concurrency, duration và phương pháp đo.

Thiết lập giới hạn tải an toàn trước khi chạy. Dừng khi vượt resource budget.

Kết quả local chỉ là baseline, không được suy diễn thành production capacity hoặc SLA đã xác minh.

## 9. Q6 — Production Readiness

### F1. Production Configuration

Đánh giá:
- Environment validation.
- Feature gates.
- Secrets management.
- Database credentials.
- Session configuration.
- Worker configuration.
- Fail-closed defaults.

Không bật production Lead intake hoặc Admin access khi chưa được duyệt.

### F2. Nginx & HTTPS Readiness

Đánh giá cấu hình dự kiến:
- Customer SPA routing.
- Admin SPA routing.
- Public/Admin API proxy.
- TLS.
- Trusted proxy.
- Request limits.
- SSE buffering và timeouts.
- Cache isolation.

Chỉ kiểm thử local hoặc isolated staging nếu có.

Không thay đổi Nginx, DNS, TLS hoặc VPS hiện tại.

### F3. Health Check & Monitoring

Xác minh:
- Liveness/readiness.
- Structured logging.
- Request correlation.
- Database availability.
- Worker health.
- Outbox backlog và failed jobs.
- SSE connection metrics.
- Error visibility.

Không log PII hoặc secrets.

Tái sử dụng monitoring infrastructure hiện có. Không thêm hệ thống monitoring lớn ngoài phạm vi.

### F4. Backup & Rollback Runbook

Cập nhật runbook hiện có:
- Backup procedure.
- Restore procedure.
- Application rollback.
- Database compatibility.
- Recovery verification.
- Credential/session recovery.
- RPO/RTO observations và các mục tiêu chưa được duyệt.

Không coi application rollback đồng nghĩa database rollback.

### F5. Migration Deployment Strategy

Xây dựng trình tự dự kiến:
- Preflight.
- Backup.
- Compatibility verification.
- Migration execution.
- Runtime grants.
- Application rollout.
- Worker activation.
- Smoke tests.
- Failure recovery.

Không thực hiện deployment thực tế.

### F6. Go/No-Go Checklist

Phân loại:
- GO.
- CONDITIONAL GO.
- NO-GO.

Đánh giá dựa trên evidence, không dựa trên số lượng test PASS đơn thuần.

NO-GO nếu còn lỗ hổng nghiêm trọng, mất dữ liệu, bypass authorization, migration failure, backup/restore failure hoặc điều kiện bảo mật bắt buộc chưa được xác minh.

CONDITIONAL GO phải nêu điều kiện, người chịu trách nhiệm và cách xác minh trước khi mở production.

Phân biệt rõ local technical readiness và production launch readiness.

Product Owner là người quyết định cuối cùng.


## Acceptance criteria


Task 03.5 chỉ được chuyển READY_FOR_OWNER_REVIEW khi:

- Có traceability đầy đủ cho 35/35 hạng mục A1–F6.
- Mỗi hạng mục có PASS / FAIL / BLOCKED / NOT_APPLICABLE và evidence hoặc lý do tương ứng.
- Không còn CRITICAL/HIGH findings chưa xử lý trong phạm vi nghiệm thu kỹ thuật.
- Database outage/recovery được kiểm thử thực tế.
- Migration 001–006 fresh install và upgrade được xác minh.
- Backup/restore trên database cô lập thành công.
- Customer → API → PostgreSQL → Admin → Notification hoạt động.
- ADMIN/CONSULTANT authorization được xác minh.
- Không phát hiện raw PII leakage trong các bề mặt đã kiểm tra.
- Regression và build cần thiết đạt yêu cầu.
- Có performance baseline với giới hạn rõ ràng.
- Có Go/No-Go assessment và các production prerequisites.
- Shared runtime và WEB_AGENT không bị gián đoạn.

Nếu chưa đạt, báo cáo PARTIALLY_COMPLETE hoặc BLOCKED với nguyên nhân thực tế.

Không đánh đồng COMPLETE_WITH_LIMITATIONS với production GO.


## Tiến độ Q1–Q6

- Q1 · Đã chạy auth, RBAC, CSRF và audit dependency. Còn staging ingress và các bề mặt chưa kiểm tra.
- Q2 · Đã kiểm tra marker synthetic, masking và audit. Còn browser lifecycle, privacy và retention.
- Q3 · Migration, outage/recovery và backup/restore đã xác minh trên 55433. Production grants cần staging.
- Q4 · Customer → Admin, session và responsive đạt khi chạy riêng. Playwright gộp còn không ổn định ở logout liên tab.
- Q5 · Đã đo baseline API, query plans, concurrent sessions và 32 SSE. Chưa xác lập production capacity.
- Q6 · Đã cập nhật runbook và đánh giá NO-GO. Còn ingress/TLS, provider roles, privacy và observability.


## Traceability

| ID | H?ng m?c | Tr?ng th?i | B?ng ch?ng |
|---|---|---|---|
| A1 | Authentication & Session Security | PASS | PostgreSQL auth lifecycle, Argon2id, cookie, rotation, idle/absolute expiry, revoke, last usable ADMIN. |
| A2 | RBAC, IDOR & Privilege Escalation | PASS | Lead/notification isolation, restricted and revoked sessions, assignment loss, employee authorization. |
| A3 | CSRF, XSS, SQL Injection & Validation | BLOCKED | CSRF/origin/schema/parameterization đã đối chiếu. Playwright xác minh markup vô hại hiển thị dạng text; reflected surfaces chưa đủ. |
| A4 | Rate Limiting & Anti-Spam | BLOCKED | Login/intake, Retry-After, SSE cap theo phiên và process đã kiểm tra. Chưa chạy reveal đến ngưỡng; nhiều instance cần staging. |
| A5 | Secrets & Dependency Security | PASS | Production npm audit 0 advisory khi chạy; .env tracked chứa biến Mapbox rỗng; scoped secret-pattern scan không phát hiện. |
| A6 | Security Headers & Reverse Proxy | BLOCKED | Admin headers, no-store, Origin và trustProxy=false đã đối chiếu. Nginx/TLS staging chưa có bằng chứng. |
| B1 | PII Leakage Prevention | PASS | Synthetic markers không xuất hiện trên log, masked DTO, notification và evidence được kiểm tra. SSE chỉ gửi tín hiệu rỗng. |
| B2 | Masking & Reveal Security | BLOCKED | Mask, scoped reveal và rollback audit đã qua. Chưa xác minh mất phân công khi disclosure đang mở ở mọi browser lifecycle. |
| B3 | Sensitive Data Audit Trail | BLOCKED | Authorization, audit atomicity và quyền đã qua. Free-text protected_explanation cần quy tắc nhập liệu và retention. |
| B4 | Consent & Data Retention Review | BLOCKED | Consent được bảo toàn qua migration/restore; privacy, retention, DSAR và cross-border cần Product Owner/pháp lý duyệt. |
| B5 | Browser Storage & Cache Security | BLOCKED | Source không dùng persistent Admin storage; browser kiểm tra local/sessionStorage, pageshow revalidation. Chưa có IndexedDB/HTTP/BFCache evidence đầy đủ đa browser. |
| C1 | Migration 001–006 Verification | PASS | Fresh 001–006, upgrade 005→006, checksum, rerun, rollback DDL, grants; managed readiness 503 khi thiếu INSERT. |
| C2 | Database Outage & Recovery | PASS | Outage thực ở 55433, 503 readiness/intake/auth/notification, live 200; SSE reconnect, pending job giao một lần, replay bảo toàn. Browser polling fallback kiểm thử riêng. |
| C3 | Backup & Restore | PASS | Backup/restore synthetic, row digests/count, effective table/column/sequence ACL và session revocation đã qua. |
| C4 | Transaction, Concurrency & Idempotency | PASS | Concurrent intake, replay, conflict, rollback, mutation versions, concurrent notes, audit/outbox qua integration. |
| C5 | Database Roles & Connection Pool | BLOCKED | 17 negative privileges và pool exhaustion/release đã kiểm tra. Intake/Auth và managed Lead/worker hiện chia pool theo cặp. Production role matrix cần staging. |
| C6 | Notification Outbox Recovery | PASS | Atomic claim, retry, exhausted recovery, worker restart, dedup, recipient eligibility, historical cutover. |
| D1 | Customer → API → Database → Admin | PASS | Playwright form Hà Nội → API thật → PostgreSQL → worker → Admin. |
| D2 | ADMIN/CONSULTANT Lifecycle | PASS | Admin/consultant scope, assign/unassign/reassign, status, notes/activity, reveal, close/reopen. |
| D3 | Notification & Realtime Lifecycle | PASS | Bell, dropdown, Center, count, mark-one/all, SSE, fallback, reload và đồng bộ tab. |
| D4 | Session Revocation & Reconnect | PASS | Auth lifecycle và SSE revocation qua PostgreSQL; pageshow revalidation và logout liên tab qua ở fixture browser riêng. |
| D5 | Task 03 Regression | FAIL | Typecheck/build, 16 unit, 4 PostgreSQL integration qua. Hai lượt Playwright gộp không ổn định tại logout liên tab; ca này qua khi chạy riêng. |
| D6 | Bilingual & Responsive Integration | PASS | Customer KO/VI, viewport desktop/390px/820px. Admin tiếng Việt, ghi chú tiếng Hàn giữ nguyên và dropdown responsive. |
| E1 | API Performance Baseline | PASS | 16 mẫu/endpoint, concurrency 4; latency/throughput localhost, 0 lỗi trong baseline. |
| E2 | Concurrent Lead Submissions | PASS | 1/4/8 concurrent replay baseline và 10 đồng thời tạo cùng key trong integration. |
| E3 | Concurrent Admin Sessions | PASS | 2 ADMIN, 2 CONSULTANT đồng thời, 48 calls, 0 lỗi. |
| E4 | SSE Connection Stability | PASS | Cap theo phiên và global. 32 stream, stream tiếp theo 429, heartbeat, resubscribe và API thường hoạt động. |
| E5 | Database Query Performance | PASS | Sáu query shapes và 5.002 synthetic Leads; EXPLAIN ANALYZE có evidence. |
| E6 | Resource Leak & Worker Stability | PASS | Local bounded baseline: pool release, worker restart, SSE cleanup, shutdown và RSS qua bốn kỳ đo. Soak production còn mở. |
| F1 | Production Configuration | PASS | Production features gated, config fail closed. Staging secrets và provider credentials chưa provision. |
| F2 | Nginx & HTTPS Readiness | BLOCKED | Review tĩnh Nginx. Thiếu Admin SPA/SSE location, TLS và proxy verification staging. |
| F3 | Health Check & Monitoring | BLOCKED | Health/correlation và managed readiness đã xác minh. Chưa có staging worker/backlog/SSE alerts và metrics. |
| F4 | Backup & Rollback Runbook | PASS | Runbook khôi phục, backup/restore và session revocation có evidence. RPO/RTO chưa duyệt. |
| F5 | Migration Deployment Strategy | PASS | Preflight, backup, migration/grants, worker activation, smoke và rollback strategy đã ghi. |
| F6 | Go/No-Go Checklist | PASS | Production NO-GO, điều kiện/chủ sở hữu/cách xác minh đã ghi. |


## Findings và remediation

| Mức | Finding | Trạng thái |
|---|---|---|
| MEDIUM | Readiness trước đây chỉ kiểm tra bảng intake. Managed routes có thể được coi là ready khi thiếu migration hoặc quyền worker. | Đã thêm kiểm tra schema/grants. Regression xác minh readiness 503 khi thu hồi INSERT và 200 sau khi cấp lại. |
| MEDIUM | Khôi phục Admin từ back/forward cache cần revalidate phiên trước khi dùng state cũ. | Đã thêm pageshow handler cho persisted pages, xóa cache client và xác minh lại phiên. |
| HIGH · production gate | Feature gates hiện khóa production. Chưa có staging ingress/TLS, Admin/SSE routing và cách áp dụng rate limit với proxy hoặc nhiều instance đã được xác minh. | OPEN cho rollout. Source production gate giữ nguyên. |
| MEDIUM | Audit protected explanation cho phép ghi free text. | OPEN. Runbook yêu cầu giữ PII ngoài phần giải thích. Cần duyệt policy vận hành, retention và kiểm tra trước launch. |
| HIGH · recovery | Restore khôi phục cả session digest. Cookie synthetic có thể đăng nhập lại trước khi thu hồi. | Quy trình đã được kiểm thử trên disposable và ghi vào runbook. Cần xác nhận staging trước khi mở ingress. |

Hai lượt Playwright gộp thất bại ở bước logout liên tab, một lượt gộp đạt. Ca BFCache và logout sau hardening đạt khi chạy riêng. Nguyên nhân của tính không ổn định còn mở. Mỗi lượt có evidence riêng.

## Test results và database reliability

- [Customer KO/VI responsive và notification](../../../audit-evidence/task03.5-security-integration-qa/e2e-responsive.txt) đạt khi chạy độc lập. API/Admin typecheck và build đạt.

- [Unit](../../../audit-evidence/task03.5-security-integration-qa/unit.txt), [PostgreSQL intake/auth](../../../audit-evidence/task03.5-security-integration-qa/intake-auth.txt), [PostgreSQL lead/notification](../../../audit-evidence/task03.5-security-integration-qa/admin-leads.txt), [Playwright gộp sau hardening](../../../audit-evidence/task03.5-security-integration-qa/e2e-final.txt), [session/BFCache chạy riêng](../../../audit-evidence/task03.5-security-integration-qa/e2e-session.txt), [Customer KO/VI](../../../audit-evidence/task03.5-security-integration-qa/e2e-locales.txt), [npm audit production](../../../audit-evidence/task03.5-security-integration-qa/npm-audit-production.txt).
- [Migration, outage và timing baseline](../../../audit-evidence/task03.5-security-integration-qa/database-summary.txt). 55433 là instance riêng do Task 03.5 sở hữu. 55432 và các listener demo 03.4 không restart. Trạng thái HTTP khi outage theo thứ tự readiness/liveness/auth/notifications/intake là 503/200/503/503/503. Sau restart, SSE reconnect và worker giao đúng một thông báo cho job đang chờ. Không replay historical backlog.
- [Backup/restore](../../../audit-evidence/task03.5-security-integration-qa/backup-restore.txt). Dump 64.967 byte, 149 ms, restore 163 ms trên hai Lead synthetic. So sánh digest dòng, count và quyền hiệu lực của table/column/sequence. Một lần so sánh chuỗi ACL thô khác do PostgreSQL materialize quyền mặc định. Kiểm tra lại quyền hiệu lực đã khớp.
- Fixture và dump ở thư mục ignored `.local/`. Runner local gồm `task03.5-dbqa.mjs`, `task03.5-backup.mjs`, `task03.5-plans.mjs`, `task03.5-sessions.mjs` và `task03.5-sse.mjs`. Kiểm tra lại process owner và marker disposable trước khi chạy lại. Evidence chỉ lưu kết quả kiểm thử và số liệu tổng hợp.

## Performance baseline

Windows, Ryzen 7 7435HS, 16 logical cores, 24 GiB. API HTTP loopback với hai Lead, 16 mẫu trên mỗi endpoint, 4 request đồng thời, 0 lỗi. Hạn mức chạy gồm 8 HTTP requests đồng thời và 4 SSE đang mở. Các số dưới đây là baseline local ngắn.

| Endpoint | p50 ms | p95 ms | p99 ms | req/s quan sát |
|---|---:|---:|---:|---:|
| Readiness trước hardening | 2,87 | 3,52 | 3,52 | 1117 |
| Admin leads | 6,31 | 52,64 | 52,64 | 213 |
| Notifications | 5,27 | 6,89 | 6,89 | 637 |
| Auth identity | 3,94 | 4,79 | 4,79 | 852 |

[Admin concurrency](../../../audit-evidence/task03.5-security-integration-qa/admin-concurrency.txt) đo 48 requests qua injection với DB thật, p50/p95/p99 3,48/50,84/143,29 ms. [Query plans](../../../audit-evidence/task03.5-security-integration-qa/query-plans.txt) có 5.002 Lead và 5.001 notification. Query dashboard và unread count chọn sequential scan trong dataset này. Cần workload staging đại diện trước khi chọn index mới hoặc xác lập SLA. [SSE stability](../../../audit-evidence/task03.5-security-integration-qa/sse-stability.txt) đo 32 kết nối, 9 phiên, 4 lần lấy notification trong tải SSE (5,33–9,54 ms) và graceful shutdown hoàn tất. Tổng harness 102 giây bao gồm shutdown; bốn kỳ đo tải cách nhau 8 giây.

## Production Go/No-Go

**NO-GO.** Local disposable đã chứng minh các đường chạy chính và khả năng phục hồi. Điều kiện còn mở cho production:

| Điều kiện trước launch | Owner | Cách xác minh |
|---|---|---|
| TLS, Admin SPA và SSE proxy, cache isolation, client-IP/rate limit nhiều instance | ADMIN_AGENT và vận hành | Kiểm tra local/staging config, TLS và routing/browser, chạy test nhiều replica bên sau ingress trước khi bật feature gates. |
| Supabase role matrix, pool budget, credential/session recovery, 006 rollout readiness | ADMIN_AGENT và vận hành | Xác minh grants/runtime với provider staging, restore rehearsal, migration smoke và thu hồi cookie cũ. |
| Privacy KO/VI, retention, access/deletion, backup retention và cross-border | Product Owner và chuyên gia pháp lý | Duyệt policy và quy trình, đối chiếu bằng staging checklist. |
| Monitoring worker/outbox/SSE, soak test và RPO/RTO | Vận hành và Product Owner | Thiết lập alert và dashboard theo baseline staging, xác minh outage/restore ở tải đại diện. |

[Runbook rollout, backup và rollback](../../operations/SUPABASE.md).

## Demo và owner checklist

Sau khi các gate nghiệm thu kỹ thuật còn mở được xác minh, dùng fixture mới từ provisioner đã có và chạy Playwright với các cổng độc lập. QA dùng Admin 4315, Customer 3015 và API 3115; các listener Playwright tự tắt sau test. Demo 03.4 vẫn sử dụng cổng riêng của nó. Xem [quy trình fixture và demo synthetic](../admin/TASK-03.4_NOTIFICATION-SYSTEM_REPORT.md#demo). Owner kiểm tra Customer receipt, ADMIN/CONSULTANT assignment và scope, notification realtime/read state, session revocation và chứng cứ database recovery. Không ghi credentials vào báo cáo.

## WEB_AGENT

Không sửa Customer Web hoặc public contracts. Không có handoff code Web cần mở từ các ca đã xác minh.
