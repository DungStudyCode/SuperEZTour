# Task 03.5 — Security, Integration QA & Production Readiness

## Executive summary

**COMPLETE_WITH_LIMITATIONS · Local Technical Readiness ACCEPTED · OWNER_ACCEPTED 20/20 · Registry DONE · Remediation CLOSED · Production NO-GO.** Product Owner nghiệm thu luồng Customer → API → PostgreSQL → Admin → Notification, gồm Notification Bell, Employee Creation và Temporary Password Dialog. Task 03 hoàn thành phạm vi local đã duyệt. A–F giữ 32 PASS và 3 BLOCKED. Task 03.4 giữ OWNER_ACCEPTED 12/12.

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
- Q4 · Product Owner nghiệm thu luồng Customer → API → PostgreSQL → Admin → Notification trong checklist S10 20/20. T7 đạt ba lượt Playwright gộp liên tiếp; browser outage vẫn SKIP.
- Q5 · Đã đo baseline API, query plans, concurrent sessions và 32 SSE. Chưa xác lập production capacity.
- Q6 · Đã cập nhật runbook và đánh giá NO-GO. Còn ingress/TLS, provider roles, privacy và observability.


## Traceability

| ID | Hạng mục | Local Status | Production Status | Evidence | Remaining Dependency | Owner |
|---|---|---|---|---|---|---|
| A1 | Authentication & Session Security | PASS | BLOCKED | PostgreSQL auth lifecycle, Argon2id, cookie, rotation, idle/absolute expiry, revoke, last usable ADMIN. | HTTPS cookie và staging identity | ADMIN_AGENT |
| A2 | RBAC, IDOR & Privilege Escalation | PASS | BLOCKED | Lead/notification isolation, restricted and revoked sessions, assignment loss, employee authorization. | Staging identity và provider grants | ADMIN_AGENT |
| A3 | CSRF, XSS, SQL Injection & Validation | PASS | BLOCKED | C2 verified masked/literal rendering, validation, 422 errors and safe navigation. | Staging security regression | ADMIN_AGENT |
| A4 | Rate Limiting & Anti-Spam | PASS | BLOCKED | R3 xác minh 30/actor, 5/actor–Lead, 15/Lead, concurrent requests, 429, Retry-After 60 và reset cửa sổ trên clock của harness. | Trusted hops và rate limiting nhiều instance | ADMIN_AGENT / Vận hành |
| A5 | Secrets & Dependency Security | PASS | BLOCKED | Production npm audit 0 advisory khi chạy; .env tracked chứa biến Mapbox rỗng; scoped secret-pattern scan không phát hiện. | Secret provisioning và advisory review trước launch | ADMIN_AGENT |
| A6 | Security Headers & Reverse Proxy | BLOCKED | BLOCKED | Admin headers, no-store, Origin và trustProxy=false đã đối chiếu. Nginx/TLS staging chưa có bằng chứng. | TLS, headers, ingress và proxy verification | ADMIN_AGENT / Vận hành |
| B1 | PII Leakage Prevention | PASS | BLOCKED | Synthetic markers không xuất hiện trên log, masked DTO, notification và evidence được kiểm tra. SSE chỉ gửi tín hiệu rỗng. | Staging privacy/telemetry review | ADMIN_AGENT |
| B2 | Masking & Reveal Security | PASS | BLOCKED | T3 verified controlled held disclosures across all approved local authorization transitions. | Browser BFCache and cross-engine coverage tracked separately in B5. | ADMIN_AGENT |
| B3 | Sensitive Data Audit Trail | PASS | BLOCKED | S3 technical confidentiality/integrity: controlled marker, validation, scoped audit, masked DTO/SSE/log evidence. Legal retention stays in B4. | Free-text policy, retention và kiểm thử log đầy đủ | ADMIN_AGENT |
| B4 | Consent & Data Retention Review | BLOCKED | BLOCKED | Consent được bảo toàn qua migration/restore; privacy, retention, DSAR và cross-border cần Product Owner/pháp lý duyệt. | Privacy KO/VI, DSAR, retention, cross-border, backup retention | Product Owner / Pháp lý |
| B5 | Browser Storage & Cache Security | PASS | BLOCKED | C3 accepts Chromium security behavior. Frozen logout reached login and API 401; persisted logout unobserved after browser eviction. | Cross-browser launch verification | ADMIN_AGENT |
| C1 | Migration 001–006 Verification | PASS | BLOCKED | Fresh 001–006, upgrade 005→006, checksum, rerun, rollback DDL, grants; managed readiness 503 khi thiếu INSERT. | Migration 006 rollout compatibility trên provider | ADMIN_AGENT |
| C2 | Database Outage & Recovery | PASS | BLOCKED | Outage thực ở 55433, 503 readiness/intake/auth/notification, live 200; SSE reconnect, pending job giao một lần, replay bảo toàn. Browser polling fallback kiểm thử riêng. | Staging outage/recovery rehearsal | ADMIN_AGENT |
| C3 | Backup & Restore | PASS | BLOCKED | Backup/restore synthetic, row digests/count, effective table/column/sequence ACL và session revocation đã qua. | Staging restore và session recovery | ADMIN_AGENT |
| C4 | Transaction, Concurrency & Idempotency | PASS | BLOCKED | Concurrent intake, replay, conflict, rollback, mutation versions, concurrent notes, audit/outbox qua integration. | Representative concurrent workload | ADMIN_AGENT |
| C5 | Database Roles & Connection Pool | PASS | BLOCKED | R7 xác minh quyền hiệu lực của 3 role vật lý phục vụ 5 trách nhiệm. Kế thừa 17 negative checks và pool timeout/release. Không tách pool trong lượt này. | Provider role matrix và pool budget | ADMIN_AGENT / Vận hành |
| C6 | Notification Outbox Recovery | PASS | BLOCKED | Atomic claim, retry, exhausted recovery, worker restart, dedup, recipient eligibility, historical cutover. | Worker activation, recovery và dedup staging | ADMIN_AGENT |
| D1 | Customer → API → Database → Admin | PASS | BLOCKED | Playwright form Hà Nội → API thật → PostgreSQL → worker → Admin. | Staging ingress và smoke | ADMIN_AGENT |
| D2 | ADMIN/CONSULTANT Lifecycle | PASS | BLOCKED | Admin/consultant scope, assign/unassign/reassign, status, notes/activity, reveal, close/reopen. | Staging authorization smoke | ADMIN_AGENT |
| D3 | Notification & Realtime Lifecycle | PASS | BLOCKED | Bell, dropdown, Center, count, mark-one/all, SSE, fallback, reload và đồng bộ tab. | Admin SPA/SSE proxy và smoke | ADMIN_AGENT |
| D4 | Session Revocation & Reconnect | PASS | BLOCKED | Auth lifecycle và SSE revocation qua PostgreSQL; pageshow revalidation và logout liên tab qua ở fixture browser riêng. | Staging revocation/logout | ADMIN_AGENT |
| D5 | Task 03 Regression | PASS | BLOCKED | T7 passed three consecutive combined Chromium runs with all mandatory cases, including cross-tab logout. Browser outage remained skipped. | Staging regression và proxy rate-limit verification | ADMIN_AGENT |
| D6 | Bilingual & Responsive Integration | PASS | BLOCKED | Customer KO/VI, viewport desktop/390px/820px. Admin tiếng Việt, ghi chú tiếng Hàn giữ nguyên và dropdown responsive. | Staging KO/VI smoke | ADMIN_AGENT |
| E1 | API Performance Baseline | PASS | BLOCKED | 16 mẫu/endpoint, concurrency 4; latency/throughput localhost, 0 lỗi trong baseline. | Representative workload và SLA review | ADMIN_AGENT / Vận hành |
| E2 | Concurrent Lead Submissions | PASS | BLOCKED | 1/4/8 concurrent replay baseline và 10 đồng thời tạo cùng key trong integration. | Representative intake concurrency | ADMIN_AGENT / Vận hành |
| E3 | Concurrent Admin Sessions | PASS | BLOCKED | 2 ADMIN, 2 CONSULTANT đồng thời, 48 calls, 0 lỗi. | Representative staff concurrency | ADMIN_AGENT / Vận hành |
| E4 | SSE Connection Stability | PASS | BLOCKED | Cap theo phiên và global. 32 stream, stream tiếp theo 429, heartbeat, resubscribe và API thường hoạt động. | SSE nhiều instance và ingress | ADMIN_AGENT / Vận hành |
| E5 | Database Query Performance | PASS | BLOCKED | Sáu query shapes và 5.002 synthetic Leads; EXPLAIN ANALYZE có evidence. | Representative query plans | ADMIN_AGENT / Vận hành |
| E6 | Resource Leak & Worker Stability | PASS | BLOCKED | Local bounded baseline: pool release, worker restart, SSE cleanup, shutdown và RSS qua bốn kỳ đo. Soak production còn mở. | Soak và shutdown budget | ADMIN_AGENT / Vận hành |
| F1 | Production Configuration | PASS | BLOCKED | Production features gated, config fail closed. Staging secrets và provider credentials chưa provision. | Provider secrets, feature launch authorization | ADMIN_AGENT / Vận hành |
| F2 | Nginx & HTTPS Readiness | BLOCKED | BLOCKED | Review tĩnh Nginx. Thiếu Admin SPA/SSE location, TLS và proxy verification staging. | Isolated Nginx, TLS, Admin SPA/SSE và cache | ADMIN_AGENT / Vận hành |
| F3 | Health Check & Monitoring | PASS | BLOCKED | S6 private logs and aggregates for worker lifecycle/retry/exhaustion, SSE counts and cleanup verified locally. | Worker/backlog/SSE metrics và staging alert delivery | ADMIN_AGENT / Vận hành |
| F4 | Backup & Rollback Runbook | PASS | BLOCKED | Runbook khôi phục, backup/restore và session revocation có evidence. RPO/RTO chưa duyệt. | Staging restore, temporary credentials và duyệt RPO/RTO | Product Owner / Vận hành |
| F5 | Migration Deployment Strategy | PASS | BLOCKED | Preflight, backup, migration/grants, worker activation, smoke và rollback strategy đã ghi. | Provider migration 006 readiness và rollout duyệt | ADMIN_AGENT / Vận hành |
| F6 | Go/No-Go Checklist | PASS | NO-GO | Production NO-GO, điều kiện/chủ sở hữu/cách xác minh đã ghi. | Toàn bộ launch gates còn mở | Product Owner / Vận hành |


## Findings và remediation

### Superseded Checkpoint Targeted Remediation · 2026-11-30

- Đối chiếu checkout `b993828`, source và test session Admin, registry, handoff, evidence Task 03.5, runner local và tệp đính kèm khả dụng. Working tree sạch trước khi ghi checkpoint. Chưa tìm thấy đặc tả R1–R13 hoặc checkpoint có thể gắn các thay đổi và kết quả kiểm thử với từng mục R1–R13.
- Source hiện có vẫn chứa `pageshow` revalidation và kiểm tra phản hồi logout đã ghi ở baseline. Playwright gộp có một lượt đạt và hai lượt lỗi ở logout liên tab. Ca session chạy riêng đạt. Các kết quả này chưa xác lập root cause hoặc xác nhận remediation D5. [Lượt gộp lỗi sau hardening](../../../audit-evidence/task03.5-security-integration-qa/e2e-final.txt) · [Ca session chạy riêng](../../../audit-evidence/task03.5-security-integration-qa/e2e-session.txt).
- **R1–R13 chưa xác minh được trạng thái.** Cần bản đặc tả đã duyệt để đối chiếu từng mục và tiếp tục từ checkpoint hợp lệ. Baseline giữ **24 PASS, 10 BLOCKED, 1 FAIL**. Lượt kiểm tra trạng thái chỉ bổ sung checkpoint vào báo cáo và sử dụng lại evidence hiện có.

| Mức | Finding | Trạng thái |
|---|---|---|
| MEDIUM | Readiness trước đây chỉ kiểm tra bảng intake. Managed routes có thể được coi là ready khi thiếu migration hoặc quyền worker. | Đã thêm kiểm tra schema/grants. Regression xác minh readiness 503 khi thu hồi INSERT và 200 sau khi cấp lại. |
| MEDIUM | Khôi phục Admin từ back/forward cache cần revalidate phiên trước khi dùng state cũ. | Đã thêm pageshow handler cho persisted pages, xóa cache client và xác minh lại phiên. |
| HIGH · production gate | Feature gates hiện khóa production. Chưa có staging ingress/TLS, Admin/SSE routing và cách áp dụng rate limit với proxy hoặc nhiều instance đã được xác minh. | OPEN cho rollout. Source production gate giữ nguyên. |
| MEDIUM | Audit protected explanation cho phép ghi free text. | OPEN. Runbook yêu cầu giữ PII ngoài phần giải thích. Cần duyệt policy vận hành, retention và kiểm tra trước launch. |
| HIGH · recovery | Restore khôi phục cả session digest. Cookie synthetic có thể đăng nhập lại trước khi thu hồi. | Quy trình đã được kiểm thử trên disposable và ghi vào runbook. Cần xác nhận staging trước khi mở ingress. |

**Historical · Superseded.** Hai lượt Playwright baseline lỗi ở logout liên tab, một lượt đạt; BFCache và logout đạt khi chạy riêng. R1 và T7 thay thế kết luận baseline cho D5. Hai timeout lịch sử ở Notification Bell và Temporary Password Dialog thuộc T2; nguyên nhân của chúng vẫn chưa xác định. Giữ toàn bộ evidence.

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

## Approved Targeted Remediation

## 3. Approved Remediation Scope

### R1 — Cross-tab Logout

Mapping: D5, D4, A1.

- Tái hiện lỗi Playwright gộp.
- Xác định root cause thực tế: application race, session synchronization, pending request hoặc test fixture.
- Kiểm tra BroadcastChannel, storage events, query cache, session invalidation và BFCache.
- Sửa nguyên nhân gốc.
- Xác minh logout/revocation tại một tab không cho phép tab khác tiếp tục truy cập protected data.
- Hủy hoặc loại bỏ stale responses sau khi session mất hiệu lực.

Không dùng arbitrary sleep, automatic retry, tăng timeout tùy tiện hoặc bỏ assertion để che lỗi.

Nếu lỗi thuộc test fixture, phải chứng minh application behavior đúng.

### R2 — XSS Coverage

Mapping: A3.

Hoàn thiện reflected/stored XSS coverage trên:
- Lead fields.
- Notes/activity.
- Notifications.
- Search/filter parameters.
- Error responses.
- URL parameters/navigation.

Sử dụng synthetic payloads.

Xác minh không thực thi script/HTML ngoài chủ đích, không unsafe navigation và không bypass validation.

Sửa lỗi trong Admin/API nếu phát hiện.

### R3 — Rate Limit Verification

Mapping: A4.

Kiểm thử sensitive reveal đến threshold thực tế:
- Per-actor.
- Actor/Lead.
- Per-Lead.
- Concurrent requests.
- HTTP 429.
- Retry-After.
- Recovery sau rate-limit window.

Không tự thay đổi threshold nghiệp vụ.

Ghi rõ process-local limitations và giữ multi-instance verification trong production launch gates.

### R4 — PII Lifecycle

Mapping: B2.

Kiểm thử disclosure đang mở khi:
- Lead bị unassign/reassign.
- Employee bị disable.
- Role thay đổi.
- Session hết hạn/revoke.
- Logout tại tab khác.
- Drawer đóng/chuyển Lead.
- Pagehide/pageshow.
- Protected response đến muộn.

Yêu cầu:
- Clear transient PII khi phát hiện mất quyền.
- Cancel hoặc discard stale responses.
- Không khôi phục raw PII từ cache.
- Backend authorization độc lập.
- Không đưa raw PII vào SSE/notifications.

Đo thời gian phát hiện mất quyền thực tế. Không tuyên bố instantaneous revocation nếu chưa được chứng minh.

### R5 — Audit Privacy

Mapping: B3.

Kiểm soát nguy cơ PII trong protected_explanation và audit free text.

- Ưu tiên structured reason codes.
- Validation và giới hạn free text.
- Hướng dẫn không nhập thông tin khách hàng.
- Kiểm tra quyền đọc.
- Không leak qua logs hoặc DTO.
- Bảo toàn audit atomicity và append-only behavior.
- Kiểm chứng bằng synthetic PII markers.

Không sửa/xóa/redact audit history.

Không tự thay đổi ý nghĩa nghiệp vụ của reason codes.

Ghi rõ giới hạn của free-text PII detection.

Privacy và retention policy chưa được duyệt vẫn là launch gate.

### R6 — Browser Storage & Cache

Mapping: B5.

Kiểm tra:
- localStorage.
- sessionStorage.
- IndexedDB.
- HTTP cache.
- Query cache.
- BFCache.
- Browser back/forward.
- Cross-tab session changes.

Xác minh không lưu persistent protected PII, credentials hoặc reveal payload.

Kiểm tra no-store và session revalidation.

Sử dụng browser engines hiện có. Ghi rõ browser coverage và các giới hạn chưa kiểm thử.

Không tự cài shared dependencies/browser packages.

### R7 — Local Database Privileges

Mapping: C5.

Xác minh effective privilege matrix:
- Migrator.
- Public intake runtime.
- Admin authentication runtime.
- Lead management runtime.
- Notification worker/runtime.

Kiểm tra:
- Table/column/sequence privileges.
- Unauthorized SELECT/INSERT/UPDATE/DELETE.
- Schema creation.
- Role escalation.
- Audit immutability.
- Pool exhaustion/timeout/release.
- Rủi ro khi runtime roles hoặc pools được chia sẻ.

Chỉ sửa khi có bằng chứng vi phạm.

Không tự động tách pool hoặc thêm role nếu chưa cần thiết.

Nếu cần schema changes, sử dụng additive migration và disposable database.

Production provider grants vẫn là launch gate riêng.

### R8 — Reverse Proxy Preparation

Mapping: A6, F2.

Chuẩn bị và xác minh trong phạm vi local:
- Customer SPA routing.
- Admin SPA /admin/.
- Public/Admin API proxy.
- SSE buffering/timeouts.
- HTTPS và cookie transport.
- Trusted proxy/client IP.
- Request limits.
- Cache isolation.
- Security headers.

Ưu tiên cập nhật configuration mẫu và runbook hiện có.

Nếu có isolated Nginx environment, chạy syntax/integration verification.

Nếu không có, ghi rõ static review và phần chưa xác minh.

Không thay đổi VPS, DNS, TLS hoặc Nginx đang hoạt động.

Không ảnh hưởng ViVu.

### R9 — Monitoring Readiness

Mapping: F3.

Xác minh observability:
- API liveness/readiness.
- Database availability.
- Worker lifecycle.
- Pending/retry/failed jobs.
- Oldest pending job age.
- Delivery failures.
- Active SSE connections.
- Connection cleanup.
- Request correlation.

Tái sử dụng logging/health infrastructure hiện có.

Bổ sung tín hiệu tối thiểu nếu thiếu.

Không public operational metrics nhạy cảm.

Không log PII/secrets.

Không triển khai external monitoring services.

Staging alert delivery và operational thresholds vẫn là launch gates.

### R10 — Recovery Security

Mapping: C3, F4 và HIGH recovery finding.

Kế thừa backup/restore evidence đã có.

Thực hiện hoặc bổ sung rehearsal trên disposable database:

1. Ingress đóng.
2. Restore database.
3. Revoke restored sessions.
4. Xử lý temporary credentials và anonymous login challenges.
5. Xác minh old cookies không còn hợp lệ.
6. Xác minh employee permissions.
7. Xác minh outbox/notification recovery và deduplication.
8. Smoke tests.
9. Chỉ cho phép mở ingress sau khi security checks đạt.

Không lặp lại backup/restore tests đã có nếu evidence còn hợp lệ và đủ cho yêu cầu.

Cập nhật runbook hiện có.

Không tuyên bố staging/production recovery PASS từ local evidence.

### R11 — Targeted Regression

Mapping: D5 và các hạng mục bị ảnh hưởng.

Bắt buộc:
- API/Admin typecheck.
- API/Admin build.
- Targeted unit tests.
- PostgreSQL integration liên quan.
- Security regression.
- Public Lead contract regression nếu bị ảnh hưởng.
- Playwright combined suite.

D5 acceptance:
- Tối thiểu 3 lượt Playwright gộp liên tiếp PASS.
- Không automatic retry để che flaky tests.
- Có targeted cross-tab logout repetition/stress test.
- Ghi rõ số lượt, kết quả và failure nếu còn.
- Không bỏ assertion hoặc sửa test chỉ để đạt PASS.

Ba lượt PASS là minimum acceptance threshold, không phải bảo đảm tuyệt đối không còn flakiness.

Không chạy lại toàn bộ cinematic/commerce QA.

### R12 — Separate Launch Gates

Tách hai trục độc lập.

Local Technical Readiness:
- D5 được xử lý.
- Không còn CRITICAL/HIGH findings chưa xử lý thuộc local scope.
- Các security boundaries bắt buộc đã được xác minh.
- Regression ổn định.
- Demo sẵn sàng.

Production Launch Readiness:
- Tiếp tục NO-GO.
- Giữ production feature gates đóng.

Launch gates còn mở:
- Staging/production TLS và ingress.
- Admin SPA/SSE proxy.
- Multi-instance rate limiting.
- Provider database role matrix.
- Migration 006 rollout readiness.
- Staging restore/session revocation.
- Monitoring và alert delivery.
- Representative workload/soak test.
- Privacy policy KO/VI.
- Retention, DSAR, cross-border và backup retention.
- Approved RPO/RTO.

Không tự quyết định legal/business policies.

Traceability A1–F6 phải có:
- Local status.
- Production status.
- Evidence.
- Remaining dependency.
- Responsible owner.

Không chuyển BLOCKED thành PASS chỉ vì chuyển sang launch gate.

### R13 — Final Demo & Documentation

Cập nhật duy nhất báo cáo chính hiện có.

Bổ sung:
- Approved R1–R13 specification.
- Progress matrix R1–R13.
- Root cause D5.
- Changes/remediation.
- Evidence references.
- Traceability A1–F6.
- Local Technical Readiness.
- Production NO-GO.
- Remaining limitations.
- Demo instructions.

Cập nhật PROJECT_STATUS.md, ROADMAP.md, SECURITY.md, Task Registry, Documentation Index và runbooks khi cần.

Evidence lưu tại thư mục hiện có:

audit-evidence/task03.5-security-integration-qa/

Chuẩn bị disposable demo:
- Customer Hà Nội.
- Admin CRM.
- Synthetic ADMIN/CONSULTANT.
- Lead receipt và notification realtime.
- Assignment/status/notes.
- Cross-tab logout.
- Assignment loss và PII clearing.
- Session revocation.
- Database recovery evidence.

Cung cấp URL, startup commands, synthetic access và owner checklist.

Không tự đánh dấu OWNER_ACCEPTED.

## 4. Execution Order

Stage R-A:
R1 → R2 → R3 → R4 → R5 → R6.

Stage R-B:
R7 → R8 → R9 → R10.

Stage R-C:
R11 → R12 → R13.

Sau mỗi hạng mục, cập nhật báo cáo chính:
- Status.
- Source changes.
- Test evidence.
- Remaining issue.
- Next action.

Nếu mất context, phiên mới phải đọc báo cáo chính và tiếp tục từ next action.

Không phụ thuộc lịch sử chat.

Không dừng xin duyệt lại từng stage.

## 5. Multi-Agent & Safety Boundaries

- Áp dụng Multi-Agent Workflow V1.
- Không audit lại toàn bộ repository.
- Không tạo báo cáo mới.
- Không ghi đè thay đổi của WEB_AGENT.
- Không sửa Customer Web/public contracts khi chưa phối hợp.
- Không thay đổi shared lockfile/dependencies khi chưa phối hợp.
- Không sửa migration đã áp dụng.
- Không migrate shared database.
- Chỉ sử dụng disposable database/runtime/process do task sở hữu.
- Kiểm tra database identity trước destructive tests.
- Không dừng demo Task 03.4 hoặc shared runtime.
- Không vô hiệu hóa sandbox/security controls.
- Không commit, push, deploy, reset, clean hoặc stash.
- Không thay đổi VPS/DNS/Nginx production.
- Không sử dụng dữ liệu khách hàng thật.

Kế thừa evidence hợp lệ, không chạy lại công việc đã hoàn thành một cách máy móc.

## 6. Final Acceptance Criteria

Chỉ đề xuất READY_FOR_OWNER_REVIEW nếu:
- R1–R13 có traceability đầy đủ.
- D5 được xử lý và regression đạt.
- Không còn local CRITICAL/HIGH findings chưa giải quyết.
- Các local security boundaries bắt buộc đạt.
- Database integrity và recovery được bảo toàn.
- Demo sẵn sàng.
- Production launch gates được ghi rõ.
- WEB_AGENT/shared runtime không bị gián đoạn.

Nếu chưa đạt, giữ PARTIALLY_COMPLETE hoặc BLOCKED và nêu blocker cụ thể.

Nếu local đạt nhưng production gates còn mở, có thể đề xuất COMPLETE_WITH_LIMITATIONS + READY_FOR_OWNER_REVIEW.

Production vẫn NO-GO.

Không tự đóng Task 03.5.

Không mở Task 04.

BẮT ĐẦU NGAY: lưu đặc tả này vào báo cáo chính, sau đó triển khai R1.

## Remediation progress

| ID | Scope | Status | Evidence |
|---|---|---|---|
| R1 | Cross-tab Logout | PASS | 429 từ GET auth/csrf dưới ngân sách Admin chung khiến POST logout chưa gửi. Tách ngân sách 30/phút cho CSRF/logout có cookie phiên, giữ session/Origin/CSRF. 3 ca logout riêng và 3 lượt gộp liên tiếp đạt. Cookie cũ bị từ chối. |
| R2 | XSS Coverage | PASS | C2 verified actual browser rendering, validation, errors and navigation. |
| R3 | Rate Limit Verification | PASS | Disposable HTTP injection với PostgreSQL thật: actor 30, cặp actor–Lead 5, Lead 15; concurrent, 429, Retry-After 60; reset clock harness phục hồi 200. Ngưỡng giữ nguyên. |
| R4 | PII Lifecycle | PASS | T3 verified disable, role change, expiry, revocation, cross-tab logout, closing, switching Lead and assignment changes on disposable Chromium fixtures. |
| R5 | Audit Privacy | PASS | S3 local technical marker required in audit, absent from exposed DTOs, SSE and logs; ACL and limits verified. Free-text policy and B4 stay open. |
| R6 | Browser Storage & Cache | PASS | C3 accepts local Chromium security behavior. Cross-browser launch gate remains open. |
| R7 | Local Database Privileges | PASS | Effective grants trên disposable cho 3 role vật lý phục vụ 5 nhiệm vụ, kế thừa 17 denial checks, audit immutability và pool timeout/release. Provider role matrix còn mở. |
| R8 | Reverse Proxy Preparation | PARTIAL | Runbook bổ sung Admin SPA, cache, SSE, origin, HTTPS, proxy hops và body limit. Static review; không có Nginx cô lập để chạy syntax/TLS/integration. |
| R9 | Monitoring Readiness | PASS | S6 structured lifecycle and failure signals, private queue aggregate, SSE counts and cleanup verified. Staging alert delivery and soak stay open. |
| R10 | Recovery Security | PASS | Kế thừa restore/dedup. Bổ sung trên fixture đã restore với ingress đóng: cookie 401, challenge cũ 403, mật khẩu tạm sau disable 401, admin mới 200, readiness 200. Runbook cập nhật. Staging còn mở. |
| R11 | Targeted Regression | PASS | T7 passed three consecutive combined runs on the final application revision. Retained build, unit and PostgreSQL integration evidence. |
| R12 | Separate Launch Gates | PASS | Ma trận 35 mục có trạng thái local và production, evidence, dependency, owner. Local ACCEPTED theo C1–C7 và Owner 20/20. Production giữ NO-GO với các gate độc lập. |
| R13 | Final Demo & Documentation | PASS | C6 disposable demo is running and verified. Product Owner accepted S10 20/20. |

Historical checkpoint 2026-11-30. Đã sửa nguyên nhân D5 và đạt ba lượt Playwright gộp liên tiếp. Local traceability hiện gồm 27 PASS và 8 BLOCKED. Bước tiếp theo là kiểm tra disclosure đang mở khi mất assignment hoặc nhận response muộn, mở rộng rendering/error coverage và BFCache thực, rồi đánh giá lại readiness/demo. Production giữ NO-GO.

### Root cause D5

Playwright gộp tái hiện hai GET identity trả 200, rồi GET CSRF trước logout trả 429. Client dừng trước khi gửi POST logout, vì yêu cầu lấy CSRF dùng cùng ngân sách IP với traffic Admin. Các ca chạy riêng thường chưa chạm ngân sách này. Giải pháp giữ ngân sách riêng có giới hạn cho luồng CSRF/logout mang cookie phiên, giữ 180/phút cho traffic Admin thông thường và không sửa ngưỡng reveal. Cookie chỉ chọn bucket, thẩm quyền vẫn được kiểm tra server-side. Baseline session revision discards stale responses và cache được clear khi BroadcastChannel thông báo logout. Playwright xác minh trạng thái đăng nhập ở tab thứ hai, protected read bị từ chối và cookie cũ trả 401 độc lập với ngân sách route nghiệp vụ.

### Evidence remediation

- [R1 tái hiện 429 CSRF](../../../audit-evidence/task03.5-security-integration-qa/r11-combined-1.txt) · [Kiểm tra ngân sách session độc lập](../../../audit-evidence/task03.5-security-integration-qa/r1-lifecycle-budget.txt) · [Lặp logout 1](../../../audit-evidence/task03.5-security-integration-qa/r1-targeted-1.txt), [2](../../../audit-evidence/task03.5-security-integration-qa/r1-targeted-2.txt), [3](../../../audit-evidence/task03.5-security-integration-qa/r1-targeted-3.txt).
- [R3 threshold và recovery](../../../audit-evidence/task03.5-security-integration-qa/r3-reveal-limits.txt) · [R5 marker và protected explanation](../../../audit-evidence/task03.5-security-integration-qa/r5-audit-privacy.txt) · [R7 effective grants](../../../audit-evidence/task03.5-security-integration-qa/r7-effective-grants.txt).
- [R9 aggregate private](../../../audit-evidence/task03.5-security-integration-qa/r9-outbox-signals.txt) · [R10 rehearsal fixture đã restore](../../../audit-evidence/task03.5-security-integration-qa/r10-recovery-access.txt).
- [Unit](../../../audit-evidence/task03.5-security-integration-qa/r11-unit.txt) · [Admin auth integration](../../../audit-evidence/task03.5-security-integration-qa/r11-admin-auth.txt) · [Lead Management integration](../../../audit-evidence/task03.5-security-integration-qa/r11-admin-leads.txt). Dùng lại public intake evidence vì public route/contract không thay đổi.

- Playwright gộp trên bản sửa, chạy theo thứ tự [lượt 2](../../../audit-evidence/task03.5-security-integration-qa/r11-final-2.txt), [lượt 3](../../../audit-evidence/task03.5-security-integration-qa/r11-final-3.txt), [lượt 4](../../../audit-evidence/task03.5-security-integration-qa/r11-final-4.txt). Mỗi lượt có ba ca qua và một ca browser outage skip. Lượt 1 của series trước sửa đường dẫn cookie thất bại tại test fixture; lượt quan sát đó được lưu riêng.
- [Chromium storage, cache và back/forward](../../../audit-evidence/task03.5-security-integration-qa/r6-browser-storage.txt) chạy riêng sau bổ sung assertions. Reveal có no-store; IndexedDB và Cache Storage trống trên fixture; marker không xuất hiện sau back/forward.

## Approved Final Remediation

## 3. S1 — Complete PII Lifecycle

Mapping: R4, B2, B5, D4.

Priority: Highest.

Đây là hạng mục bảo mật quan trọng nhất còn tồn đọng.

### S1.1 Assignment loss

Thực hiện kiểm thử thật:

1. ADMIN phân công Lead synthetic cho CONSULTANT A.
2. CONSULTANT A mở Lead drawer.
3. CONSULTANT A reveal contact hoặc special requests.
4. ADMIN unassign Lead hoặc reassign sang CONSULTANT B.
5. Quan sát dữ liệu đã reveal trong phiên CONSULTANT A.

Xác minh:
- Raw PII được xóa khi client phát hiện mất quyền.
- Drawer không tiếp tục hiển thị protected data đã mất authorization.
- Protected query/cache liên quan được invalidate hoặc clear.
- API detail, reveal và mutation tiếp theo bị từ chối đúng authorization contract.
- CONSULTANT B chỉ truy cập theo quyền mới.
- Không đưa raw PII vào SSE hoặc notification payload.

### S1.2 Late response protection

Tạo controlled race condition:

- Bắt đầu reveal request.
- Giữ response trong test harness.
- Thay đổi assignment hoặc revoke session.
- Cho response cũ tiếp tục đến client.

Xác minh response cũ không khôi phục PII vào UI sau khi client đã xác nhận mất quyền hoặc đổi authorization context.

Kiểm tra tương tự khi:
- Đóng drawer.
- Chuyển Lead.
- Logout.
- Employee disable.
- Role change.
- Session expiry.
- Cross-tab logout.

Ưu tiên deterministic synchronization trong test harness, không dùng arbitrary sleep.

### S1.3 Authorization revalidation

Kiểm tra các cơ chế hiện có:
- Query invalidation.
- SSE invalidation.
- Polling fallback.
- Focus revalidation.
- Session revision.
- Request cancellation.
- Disclosure state ownership.

Chỉ bổ sung cơ chế tối thiểu nếu evidence cho thấy còn thiếu.

Không xây dựng lại toàn bộ Admin state management.

Không tạo polling quá mức gây ảnh hưởng API hoặc connection pool.

### S1.4 Acceptance

- Có browser evidence với raw PII synthetic marker.
- Có evidence mất assignment khi disclosure đang mở.
- Có controlled late-response test.
- Có evidence backend fail closed.
- Ghi rõ detection mechanism và độ trễ quan sát được.
- Ghi rõ giới hạn khi browser offline, background hoặc mất kết nối.

Không tuyên bố instantaneous revocation nếu chưa được chứng minh.

Không tuyên bố có thể thu hồi dữ liệu mà người dùng đã nhìn thấy hoặc sao chép trước đó.

Chỉ chuyển R4/B2 sang PASS khi đáp ứng acceptance criteria local.

## 4. S2 — Complete XSS Coverage

Mapping: R2, A3.

Kế thừa evidence CSRF, SQL parameterization, validation và React rendering đã có.

Không audit lại toàn bộ application.

### Required surfaces

Hoàn thiện kiểm thử còn thiếu trên:
- Lead display fields.
- Customer names và text fields.
- Notes.
- Activity.
- Notification title/description.
- Search/filter parameters.
- URL parameters.
- Navigation targets.
- API error messages.
- Validation messages.

Sử dụng synthetic harmless XSS markers và controlled test payloads.

### Verification

Xác minh:
- Untrusted text không được thực thi như script.
- Không tạo unsafe HTML rendering.
- Không tạo unsafe navigation.
- Không bypass request schema.
- Không phản chiếu raw sensitive input qua error responses.
- Không thay đổi dữ liệu nghiệp vụ ngoài test fixture.

Kiểm tra những rendering paths thực sự được sử dụng, không chỉ grep source.

Nếu phát hiện lỗi, sửa tối thiểu trong phạm vi Admin/API.

Không sửa Customer Web ngoài quy trình handoff.

### Acceptance

- Có coverage matrix theo từng surface.
- Có browser hoặc integration evidence phù hợp.
- Không còn local XSS finding chưa xử lý trong phạm vi Task 03.
- Ghi rõ những surfaces không áp dụng và lý do.

Không tuyên bố toàn bộ hệ thống miễn nhiễm XSS.

## 5. S3 — Complete Audit Privacy

Mapping: R5, B3.

Kế thừa:
- Audit atomicity.
- Append-only behavior.
- Protected explanation access restrictions.
- Managed role denial.
- Hướng dẫn không nhập PII vào OTHER explanation.

### Required verification

Sử dụng synthetic PII markers để kiểm tra:
- Protected explanation.
- Audit persistence.
- Application logs.
- Error logs.
- Reveal response.
- Lead detail DTO.
- Activity DTO.
- Notification payload.
- SSE payload.
- Test evidence.

Xác minh protected explanation không xuất hiện ở các bề mặt không được phép.

Kiểm tra validation và length limits của free-text explanation.

Ưu tiên structured reason codes hiện có.

Nếu cần bổ sung validation hoặc warning, giữ nguyên ý nghĩa nghiệp vụ và không tự thay đổi reason taxonomy.

### Restrictions

- Không sửa/xóa/redact audit history hiện có.
- Không tự động từ chối mọi free-text hợp lệ.
- Không xây dựng hệ thống DLP lớn.
- Không tuyên bố regex có thể phát hiện tuyệt đối mọi PII.
- Không tự quyết định retention hoặc legal policy.

### Acceptance

Phân biệt rõ:
1. Technical audit confidentiality và integrity.
2. Operational free-text policy.
3. Legal retention requirements.

Có thể đánh giá phần kỹ thuật local độc lập nếu đạt evidence.

B4 và các quyết định pháp lý chưa được Product Owner duyệt vẫn phải giữ BLOCKED.

## 6. S4 — Complete Browser Storage & Cache

Mapping: R6, B5.

Kế thừa Chromium evidence hiện có:
- localStorage.
- sessionStorage.
- IndexedDB.
- Cache Storage.
- HTTP no-store.
- Back/forward navigation.
- Query clearing.
- Cross-tab synchronization.

### Remaining verification

Tập trung vào BFCache thực tế.

Kiểm tra:
- pagehide.
- pageshow.
- persisted page restoration.
- Browser back/forward sau logout.
- Browser back/forward sau session revoke.
- Browser back/forward sau assignment loss.
- Late responses sau page restoration.

Xác minh protected content không được khôi phục trước khi authorization được revalidate.

Phân biệt:
- Navigation thông thường.
- Synthetic lifecycle event.
- BFCache restore thực sự.

Không dùng synthetic pageshow event làm bằng chứng duy nhất cho real BFCache behavior.

Kiểm tra browser engines đã có sẵn trong môi trường.

Không tự cài thêm browser packages hoặc shared dependencies.

Nếu browser/environment không hỗ trợ BFCache hoặc không có engine khác:
- Ghi rõ lý do.
- Ghi phương pháp kiểm thử đã thử.
- Phân loại coverage limitation.
- Giữ phần chưa xác minh trong browser compatibility/launch gates.

### Acceptance

- Không phát hiện persistent protected PII trong các storage đã kiểm tra.
- Protected HTTP responses sử dụng cache policy phù hợp.
- Restored pages không sử dụng stale authorization state.
- Coverage thực tế được ghi rõ.
- Không đánh dấu PASS giả cho browser chưa kiểm thử.

## 7. S5 — Complete Local Reverse Proxy Preparation

Mapping: R8, A6, F2.

Không truy cập VPS.

Không deploy.

Không thay đổi Nginx đang hoạt động.

Kế thừa runbook reverse proxy hiện có.

### Configuration preparation

Hoàn thiện cấu hình mẫu cho:
- Customer SPA routing.
- Admin SPA /admin/.
- Public API.
- Admin API.
- SSE endpoint.
- API path precedence.
- SPA fallback isolation.
- Static asset caching.
- Protected API no-store.
- SSE buffering.
- SSE connection timeouts.
- HTTPS assumptions.
- Secure cookies.
- Trusted proxy hops.
- Client IP extraction.
- Request body limits.
- Security headers.

Kiểm tra các rủi ro:
- Admin API bị trả về SPA index.html.
- SSE bị proxy buffering.
- Protected API bị cache.
- Forwarded headers không đáng tin.
- Origin validation sai sau reverse proxy.
- Customer/Admin routing xung đột.
- API errors bị chuyển thành HTML fallback.

### Verification

Nếu có Nginx hoặc container runtime cô lập khả dụng:
- Chạy syntax validation.
- Kiểm thử routing.
- Kiểm thử API forwarding.
- Kiểm thử SSE streaming.
- Kiểm thử cache headers.
- Kiểm thử forwarded-header handling.

Chỉ sử dụng task-owned environment và ports.

Nếu không có:
- Hoàn thiện static review.
- Ghi rõ blocker môi trường.
- Cung cấp verification commands trong runbook hiện có.
- Giữ runtime verification trong staging launch gates.

Không cài đặt hạ tầng lớn chỉ để ép hạng mục này thành PASS.

Không thay đổi ViVu, Customer Web deployment hoặc shared reverse proxy.

## 8. S6 — Complete Local Monitoring Readiness

Mapping: R9, F3.

Kế thừa health checks, managed readiness, request correlation và outbox aggregate queries đã có.

### Required operational signals

Xác minh khả năng quan sát:
- API liveness.
- API readiness.
- Database availability.
- Worker running/stopped state.
- Pending outbox jobs.
- Retry jobs.
- Exhausted/failed jobs.
- Oldest pending job age.
- Notification delivery failures.
- Active SSE connections.
- SSE cleanup.
- Graceful shutdown.
- Request correlation.

### Worker failure lifecycle

Trên disposable environment:

1. Tạo synthetic notification job.
2. Gây controlled delivery failure.
3. Xác minh retry state.
4. Xác minh failure signal có thể quan sát.
5. Xác minh recovery hoặc exhausted state theo implementation.
6. Khôi phục điều kiện hoạt động.
7. Xác minh không tạo duplicate notifications.

Tận dụng fixtures và evidence hiện có nếu đáp ứng yêu cầu.

Chỉ bổ sung instrumentation tối thiểu khi thiếu tín hiệu quan trọng.

Không:
- Cài Prometheus/Grafana hoặc external monitoring services.
- Public metrics chứa thông tin vận hành nhạy cảm.
- Log raw PII, secrets hoặc session tokens.
- Tạo high-cardinality labels chứa customer identifiers.
- Tự động replay historical backlog.

### Acceptance

Local operational signals có evidence và được ghi trong runbook.

Staging dashboard, alert delivery, thresholds và representative soak test vẫn là production launch gates.

## 9. S7 — Rate-limit Security Boundary

Mapping: R1, R3, A1, A4, D5.

Kiểm tra có mục tiêu thay đổi mới liên quan D5.

Baseline:
- Admin traffic thông thường: 180/phút.
- CSRF/logout lifecycle bucket: 30/phút.
- Cookie được sử dụng để phân loại lifecycle bucket.
- Authorization vẫn phải được xác minh server-side.
- Sensitive reveal thresholds giữ nguyên.

### Required cases

Kiểm thử:
- Không có session cookie.
- Cookie malformed.
- Cookie synthetic không hợp lệ.
- Cookie hết hạn.
- Cookie đã revoke.
- Cookie thuộc session hợp lệ.
- Invalid Origin.
- Missing hoặc invalid CSRF.
- Concurrent lifecycle requests.
- Lifecycle bucket exhaustion.
- Admin general bucket exhaustion.
- Recovery sau rate-limit window.

### Security properties

Xác minh:
- Cookie presence không cấp authorization.
- Cookie tùy ý không bypass login hoặc CSRF protection.
- Cookie tùy ý không mở rộng quyền truy cập endpoint nghiệp vụ.
- Không thể chuyển arbitrary Admin requests sang lifecycle bucket.
- Không tạo unbounded rate-limit keys bằng cookie rotation.
- Session lifecycle requests vẫn có bounded abuse protection.
- Không làm suy yếu sensitive reveal limits.
- Session revocation vẫn được xác minh server-side.

Kiểm tra logout khi lifecycle bucket bị cạn:
- UI không thông báo server logout thành công nếu server chưa xác nhận.
- Protected UI được khóa hoặc xử lý theo auth contract hiện có.
- Có trạng thái retry/recovery phù hợp.
- Không tuyên bố session đã revoke khi chưa có evidence.

Không tự ý tăng threshold hoặc vô hiệu hóa rate limit.

Nếu phát hiện lỗi security boundary, sửa tối thiểu và chạy regression liên quan.

Multi-instance rate limiting và trusted proxy deployment vẫn là launch gates.

## 10. S8 — Final Targeted Regression

Sau khi hoàn thành các thay đổi S1–S7, chạy targeted regression phù hợp.

### Required

- API typecheck.
- Admin typecheck.
- API build.
- Admin build.
- Targeted unit tests.
- PostgreSQL integration bị ảnh hưởng.
- PII lifecycle regression.
- XSS regression.
- Audit privacy regression.
- Browser cache/session regression.
- Rate-limit boundary regression.
- Notification worker regression nếu có thay đổi.

Public Lead contract regression phải chạy nếu thay đổi middleware, rate-limit configuration hoặc shared API behavior có thể ảnh hưởng public intake.

### Playwright

Nếu có application changes ảnh hưởng authentication, authorization, session, disclosure hoặc notification:
- Chạy lại combined suite.
- Tối thiểu 3 lượt liên tiếp đạt các ca bắt buộc.
- Không dùng automatic retry để che flakiness.
- Không bỏ assertion.
- Không tăng timeout tùy tiện.
- Ghi rõ PASS/FAIL/SKIP từng lượt.

Nếu không có thay đổi ảnh hưởng D5, có thể kế thừa ba lượt PASS trước đó với lý do cụ thể.

Browser outage skip phải được ghi rõ, không chuyển thành PASS. Chỉ kế thừa outage TCP evidence nếu vẫn hợp lệ với thay đổi hiện tại.

Không chạy lại toàn bộ cinematic/commerce QA của WEB_AGENT.

Không restart shared PostgreSQL hoặc demo Task 03.4.

## 11. S9 — Documentation Consistency & Final Traceability

Chỉ cập nhật báo cáo chính và tài liệu hiện có liên quan.

### S9.1 Correct traceability table

Sửa bảng Traceability đang sai số cột và lỗi encoding ở header.

Bảng chuẩn gồm:

| ID | Hạng mục | Local Status | Production Status | Evidence | Remaining Dependency | Owner |

Đảm bảo 35/35 dòng A1–F6 có đúng số cột.

Không tự động đổi encoding toàn repository.

Chỉ sửa nội dung bị lỗi trong phạm vi tài liệu đang cập nhật.

### S9.2 Historical versus current state

Báo cáo hiện có checkpoint cũ:
- 24 PASS, 10 BLOCKED, 1 FAIL.
- D5 chưa xác định root cause.
- R1–R13 chưa tìm thấy đặc tả.

Giữ lại các thông tin này dưới nhãn Historical Baseline hoặc Superseded Checkpoint.

Không để chúng bị hiểu là current status.

Không xóa historical evidence.

Executive Summary phải phản ánh kết quả mới nhất.

### S9.3 Final matrices

Cập nhật đầy đủ:
- Original A1–F6 traceability.
- R1–R13 remediation progress.
- S1–S10 final remediation progress.

Tự đối chiếu số lượng trạng thái từ từng dòng.

Không ghi tổng PASS/PARTIAL/BLOCKED sai với bảng chi tiết.

Mỗi hạng mục phải có:
- Status.
- Evidence.
- Remaining limitation.
- Next action hoặc responsible owner.

### S9.4 Local versus production

Phân biệt ba loại:

1. Local technical requirement đã xác minh.
2. Local technical requirement chưa xác minh.
3. Staging/production/legal dependency.

Không chuyển local security defect thành production gate để đóng task.

Không chuyển BLOCKED thành PASS chỉ vì dependency được chuyển sang roadmap.

Nếu phần local thực sự hoàn thành nhưng còn môi trường chưa xác minh, ghi rõ local coverage và production status độc lập.

### S9.5 Project governance

Cập nhật khi cần:
- docs/PROJECT_STATUS.md.
- docs/ROADMAP.md.
- docs/SECURITY.md.
- .agents/ACTIVE_TASKS.md.
- Existing operations runbook.
- Documentation Index nếu có thay đổi đường dẫn.

Không tạo report mới.

Không tạo audit mới.

Không tạo recovery Markdown mới.

Không mở Task 04.

## 12. S10 — Final Owner Demo

Chỉ chuẩn bị demo nghiệm thu khi local acceptance criteria bắt buộc đã đạt.

### Demo environment

Sử dụng disposable environment riêng Task 03.5.

Ưu tiên tái sử dụng provisioner và ports đã được ghi nhận:
- Customer: 3015.
- API: 3115.
- Admin: 4315.

Phải xác minh port ownership trước khi khởi động.

Nếu port đã được sử dụng bởi task khác, chọn port trống và ghi URL thực tế.

Không dừng demo Task 03.4 hoặc runtime của WEB_AGENT.

Database phải có execution-specific identity và migration readiness phù hợp.

Không migrate shared database.

### Synthetic accounts

Chuẩn bị:
- Một ADMIN.
- CONSULTANT A.
- CONSULTANT B.

Sử dụng synthetic credentials và dữ liệu giả.

Không lưu password vào tracked Markdown, logs hoặc evidence.

Cung cấp thông tin truy cập demo qua kênh local phù hợp.

### Owner acceptance checklist

Product Owner xác nhận **20/20 PASS** trong demo. Notification Bell, Employee Creation và Temporary Password Dialog đều PASS.

1. **PASS** — ADMIN đăng nhập thành công.
2. **PASS** — CONSULTANT đăng nhập thành công.
3. **PASS** — Customer gửi tư vấn thật từ trang Hà Nội.
4. **PASS** — Customer nhận Lead receipt.
5. **PASS** — ADMIN nhận notification realtime.
6. **PASS** — Bell, dropdown và Notification Center hoạt động.
7. **PASS** — ADMIN mở Lead mới.
8. **PASS** — PII được mask mặc định.
9. **PASS** — Reveal yêu cầu reason hợp lệ.
10. **PASS** — ADMIN assign Lead cho CONSULTANT A.
11. **PASS** — CONSULTANT A truy cập đúng Lead được giao.
12. **PASS** — CONSULTANT A không truy cập Lead ngoài phạm vi.
13. **PASS** — CONSULTANT A đang mở disclosure thì ADMIN reassign Lead.
14. **PASS** — Disclosure được xóa theo authorization lifecycle đã xác minh.
15. **PASS** — CONSULTANT B nhận notification và quyền mới.
16. **PASS** — Status, notes và activity hoạt động.
17. **PASS** — Logout liên tab đồng bộ.
18. **PASS** — Session revoke khiến protected access bị từ chối.
19. **PASS** — Browser back/forward không khôi phục disclosure trái phép.
20. **PASS** — Customer KO/VI và Admin responsive flow không regression.

Cung cấp evidence riêng cho:
- Database outage/recovery.
- Backup/restore.
- Migration 001–006.
- Rate-limit security.
- Controlled late-response protection.
- Audit privacy.
- Worker recovery.

Không yêu cầu Product Owner trực tiếp thực hiện destructive database tests trong demo.

### Demo delivery

Cung cấp:
- Customer URL.
- Admin URL.
- API health URL.
- Startup commands.
- Task-owned process information.
- Synthetic account access instructions.
- Owner checklist.
- Remaining limitations.

Xác minh các URL thực sự hoạt động trước khi báo demo sẵn sàng.

Giữ demo task-owned chạy để Product Owner nghiệm thu nếu môi trường cho phép.

Nếu không thể giữ listener hoạt động, cung cấp startup procedure đã kiểm thử.

Không tự đánh dấu OWNER_ACCEPTED.

## 13. Execution Order

### Stage F-A — Security Completion

S1 → S2 → S3 → S4 → S7.

Ưu tiên PII Lifecycle và authorization boundaries.

### Stage F-B — Operational Completion

S5 → S6.

Chỉ hoàn thiện phần local khả thi.

Không kéo dài task để triển khai production infrastructure.

### Stage F-C — Final Verification

S8 → S9 → S10.

Sau mỗi hạng mục:
- Cập nhật progress matrix.
- Ghi evidence.
- Ghi remaining limitation.
- Ghi checkpoint.
- Ghi next action.

Không xin duyệt lại từng stage.

Nếu gặp blocker ở một hạng mục, ghi rõ và tiếp tục các hạng mục độc lập còn khả thi.

Không dừng toàn bộ task chỉ vì một production-only dependency.

## 14. Multi-Agent & Safety Boundaries

Bắt buộc:

- Không audit lại toàn bộ repository.
- Không tạo báo cáo Markdown mới.
- Không ghi đè dirty worktree.
- Không sửa hoặc xóa thay đổi của WEB_AGENT.
- Không sửa Customer Web ngoài handoff đã phối hợp.
- Không thay đổi public contracts khi chưa phối hợp.
- Không thay đổi shared dependencies/lockfile khi chưa phối hợp.
- Không sửa migration đã áp dụng.
- Không migrate shared database.
- Không restart shared PostgreSQL.
- Không dừng shared runtime hoặc demo Task 03.4.
- Không sử dụng dữ liệu khách hàng thật.
- Không truy cập hoặc thay đổi VPS, DNS, TLS, Nginx production.
- Không ảnh hưởng ViVu.
- Không vô hiệu hóa sandbox hoặc security controls.
- Không commit.
- Không push.
- Không deploy.
- Không reset.
- Không clean.
- Không stash.

Chỉ sử dụng task-owned runtime, database, fixtures và processes.

Xác minh disposable database identity trước mọi destructive operation.

Nếu phát hiện lỗi thuộc WEB_AGENT, tạo handoff tối thiểu với reproduction, evidence, expected behavior và contract impact.

Không yêu cầu WEB_AGENT dừng công việc hiện tại.

## 15. Final Acceptance Decision

### Local Technical Readiness

Chỉ đề xuất READY_FOR_OWNER_REVIEW khi:

- S1–S10 có traceability đầy đủ.
- PII lifecycle bắt buộc đã được xác minh.
- Late-response protection đạt yêu cầu.
- XSS coverage còn thiếu đã được xử lý.
- Audit confidentiality và integrity đạt yêu cầu local.
- Browser storage/cache boundaries bắt buộc đạt.
- Rate-limit security boundary đạt.
- Không còn CRITICAL/HIGH findings chưa xử lý thuộc local scope.
- Không còn mandatory local security acceptance criteria bị bỏ qua.
- Regression đạt yêu cầu.
- Documentation nhất quán.
- Demo sẵn sàng.
- Shared runtime và WEB_AGENT không bị gián đoạn.

Nếu local đạt nhưng còn staging/production/legal gates:

Implementation: COMPLETE_WITH_LIMITATIONS.

Registry: READY_FOR_OWNER_REVIEW hoặc trạng thái REVIEW tương ứng với workflow hiện hành.

Owner Acceptance: PENDING.

Production: NO-GO.

Nếu mandatory local criteria chưa đạt:

Implementation: PARTIALLY_COMPLETE hoặc BLOCKED.

Ghi blocker cụ thể, evidence và next action.

Không ép trạng thái COMPLETE.

### Production Launch Readiness

Tiếp tục NO-GO.

Giữ nguyên feature gates.

Không tự quyết định:
- Production deployment.
- Provider database grants.
- Privacy policy.
- Retention/DSAR.
- Cross-border data handling.
- Backup retention.
- RPO/RTO.
- Production SLA.
- Multi-instance capacity.

Các điều kiện này phải được ghi trong Production Launch Gates và có responsible owner.

## 16. Final Response Format

Trả về trong chat:

1. Implementation status.
2. Local Technical Readiness.
3. Production Launch Readiness.
4. A1–F6 status totals.
5. R1–R13 status totals.
6. S1–S10 status totals.
7. Source changes.
8. Security findings đã xử lý.
9. Remaining findings/blockers.
10. Test results và skipped cases.
11. Evidence paths.
12. Demo URLs và startup instructions.
13. Owner acceptance checklist.
14. WEB_AGENT/shared runtime impact.
15. Đường dẫn báo cáo chính đã cập nhật.

Không tạo thêm báo cáo.

Không tự đóng Task 03.5.

Không mở Task 04.

BẮT ĐẦU NGAY:

Lưu S1–S10 vào báo cáo chính, xác minh checkpoint, sau đó triển khai S1 — PII Lifecycle.

## Final remediation progress

| ID | Scope | Status | Evidence | Remaining limitation | Owner |
|---|---|---|---|---|---|
| S1 | Complete PII Lifecycle | PASS | T3 held-response cases passed. Active disclosure cleared after assignment change in about 7.4–7.9 seconds on foreground localhost fixtures; unauthorized detail/reveal/mutations returned 404. | Latency is observed, with no offline/background bound. | ADMIN_AGENT |
| S2 | Complete XSS Coverage | PASS | C2 passed on actual browser rendering, validation, errors and routing. | Scoped markup coverage in current checkpoint. | ADMIN_AGENT |
| S3 | Complete Audit Privacy | PASS | PostgreSQL audit marker lưu đúng một row; 501+ ký tự bị từ chối; marker vắng khỏi response, detail/activity/notifications, SSE và log. Kế thừa ACL, audit rollback và append-only. | Technical local only. B4, free-text operational policy và legal retention vẫn cần owner. | ADMIN_AGENT |
| S4 | Complete Browser Storage & Cache | PASS | C3 accepts verified behavior after restore and frozen logout. | Chromium evicted the page after broadcastchannel-message. Real persisted logout unobserved; other engines remain launch gates. | ADMIN_AGENT |
| S5 | Complete Local Reverse Proxy Preparation | PARTIAL | Runbook bổ sung location mẫu cho Customer/Admin SPA, API precedence, SSE và kiểm tra TLS/cache. | Không có Nginx/container runtime khả dụng tại local. Cần syntax và routing/TLS trong isolated staging. | ADMIN_AGENT |
| S6 | Complete Local Monitoring Readiness | PASS | Worker lifecycle và delivery failure logs, SSE active/cleanup counters; PostgreSQL controlled grant failure cho RETRY và EXHAUSTED rồi recover không duplicate. Kế thừa readiness, liveness, aggregate backlog và shutdown. | Staging alert delivery, thresholds và soak vẫn là launch gates. | ADMIN_AGENT |
| S7 | Rate-limit Security Boundary | PASS | Disposable API và Chromium: cookie thiếu/malformed/synthetic/expired/revoked, Origin/CSRF, concurrent, cả hai bucket exhaustion, response 429 và recovery. UI khóa protected content và chỉ xác nhận sau POST 204. | Backend production multi-instance/trusted-hop chưa xác minh. | ADMIN_AGENT |
| S8 | Final Targeted Regression | PASS | T7 đạt ba lượt gộp, mỗi lượt 3 PASS, 0 FAIL, 1 SKIP. | Browser outage được báo riêng. Hai timeout lịch sử được theo dõi tại T2. | ADMIN_AGENT |
| S9 | Documentation Consistency & Final Traceability | PASS | Khôi phục đặc tả, sửa header 7 cột, cập nhật 35 A–F, 13 R, 10 S và đánh dấu checkpoint cũ. | Local và production đánh giá độc lập; cập nhật lại tổng sau evidence cuối. | ADMIN_AGENT |
| S10 | Final Owner Demo | PASS | C6 demo running; customer receipt, live notification, and both historical UI transitions verified. | Product Owner accepted all 20 cases, including Notification Bell, Employee Creation and Temporary Password Dialog. | ADMIN_AGENT |

Historical checkpoint 2026-11-30. S1 xử lý authorization revalidation trên drawer, S3/S6/S7 đã xác minh local. Kết quả BFCache thực và regression gộp được lưu độc lập. Tiếp theo chốt final series và các coverage gaps, sau đó mới đánh giá mở demo. Production giữ NO-GO.

### Thiết kế phát hiện mất quyền

CONSULTANT mở drawer được kiểm tra lại qua tín hiệu SSE, focus/online và poll notification có sẵn mỗi 30 giây. Thao tác nền GET detail không kéo dài idle session; chỉ revalidate drawer đang hoạt động và trang hiển thị. Detail báo lỗi thì bỏ view cũ và cache notes/activity của Lead. Disclosure unmount hủy request. BFCache pagehide loại session/query state trước snapshot khi persisted, pageshow yêu cầu xác minh lại. Không có bảo đảm thu hồi tức thời: offline/background có thể trì hoãn xác minh; disclosure vẫn có giới hạn 60 giây và đóng khi rời focus. Dữ liệu người dùng đã nhìn thấy hoặc sao chép không thể thu hồi.

### Coverage S2 · Historical baseline, superseded bởi C2

| Surface | Evidence | Giới hạn |
|---|---|---|
| Lead fields và customer text | View mặc định che dữ liệu; browser reveal synthetic text bằng React và literal markup. | Cần hoàn tất các biến thể display field. |
| Notes | Browser thấy nguyên văn marker markup và không tạo thẻ tương ứng. | Phạm vi ghi chú Admin đã chạy. |
| Activity và notification | Activity renderer dùng nhãn sự kiện; integration kiểm tra không chứa marker audit. Notification hiển thị theo enum. | Chưa có ma trận browser đầy đủ từng event. |
| Search/filter, URL và API errors | Có validation schema, opaque IDs và lỗi gọn. Chromium bổ sung marker vô hại cho search và detail URL. | Cần chốt tập case reflected/validation hoàn chỉnh. |
| Nhắm đích điều hướng | Route Lead dùng UUID; notice UNASSIGNED không chứa ID điều hướng. | Case navigation theo mỗi notice chưa chạy đầy đủ. |

### Evidence S1–S7

- [Disclosure đang mở và late response](../../../audit-evidence/task03.5-security-integration-qa/s1-disclosure.txt).
- [Markup và Chromium BFCache thực](../../../audit-evidence/task03.5-security-integration-qa/s2-s4-restore.txt).
- [Audit privacy, worker retry/exhausted và SSE lifecycle](../../../audit-evidence/task03.5-security-integration-qa/s3-s6-integration.txt).
- [Lifecycle API boundary](../../../audit-evidence/task03.5-security-integration-qa/s7-lifecycle-boundary.txt) và [UI logout chưa được xác nhận](../../../audit-evidence/task03.5-security-integration-qa/s7-lifecycle-ui.txt).
- [Ingress và verification commands](../../operations/DEPLOYMENT.md#task-035-ingress-preparation) · [Runbook worker và recovery](../../operations/SUPABASE.md).

### Regression checkpoint S8 · Historical, superseded bởi T7 và Final Acceptance

- [Unit 16/16](../../../audit-evidence/task03.5-security-integration-qa/s8-unit.txt), [Auth/public intake 3/3](../../../audit-evidence/task03.5-security-integration-qa/s8-auth-intake.txt), [Lead/notifications bản cuối 1/1](../../../audit-evidence/task03.5-security-integration-qa/s8-final-leads.txt). Typecheck và build API/Admin đạt.
- [Combined cuối lượt 1](../../../audit-evidence/task03.5-security-integration-qa/s8-final-1.txt), [lượt 2](../../../audit-evidence/task03.5-security-integration-qa/s8-final-2.txt), [lượt 3](../../../audit-evidence/task03.5-security-integration-qa/s8-final-3.txt). Kết quả theo thứ tự PASS/FAIL/SKIP là 2/1/1, 3/0/1 và 2/1/1. Lượt 1 thiếu dialog mật khẩu tạm sau tạo nhân viên. Lượt 3 thiếu notification bell sau login. Logout liên tab qua trong cả ba lượt. Giữ các lượt lỗi và không cộng browser outage skip thành pass. Evidence TCP trước đây vẫn là baseline cho outage PostgreSQL, không phải một lần outage mới trên revision này.
- [Chromium BFCache thực và literal markup](../../../audit-evidence/task03.5-security-integration-qa/s2-s4-final.txt) · [BFCache thực sau thu hồi phiên](../../../audit-evidence/task03.5-security-integration-qa/s4-revoked-restore.txt).
- T7 xác minh ba lượt gộp liên tiếp, mỗi lượt 3 PASS / 0 FAIL / 1 SKIP. Demo riêng đã được Product Owner nghiệm thu 20/20.
- Next Action — Task 03.5 CLOSED, chờ điều phối giai đoạn tiếp theo. Production Launch Gates giữ mở.

## Acceptance closure specification

# TASK 03.5 — ACCEPTANCE CLOSURE & SCOPE FREEZE

Role: ADMIN_AGENT.

Product Owner đã duyệt toàn bộ T1–T10. Tiếp tục Task 03.5 từ checkpoint hiện tại, không tạo task mới.

## 1. Resume Context

Đọc có chọn lọc:
- AGENTS.md.
- .agents/ADMIN_AGENT.md.
- .agents/ACTIVE_TASKS.md.
- .agents/HANDOFF.md.
- docs/reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md.

Tập trung vào Final Remediation Progress, Evidence S1–S7, Regression và Acceptance Checkpoint.

Current baseline:
- A1–F6: 28 PASS, 6 BLOCKED, 1 FAIL.
- R1–R13: 8 PASS, 4 PARTIAL, 1 FAIL.
- S1–S10: 4 PASS, 4 PARTIAL, 1 FAIL, 1 BLOCKED.
- Implementation: PARTIALLY_COMPLETE.
- Owner Acceptance: PENDING.
- Production: NO-GO.

Lưu đặc tả T1–T10 vào báo cáo chính, tạo progress matrix và xác minh checkpoint trước khi tiếp tục.

Không tạo file Markdown mới. Không dừng lại sau bước lưu context.

## 2. T1 — Scope Freeze

Đóng băng phạm vi Task 03.5.

- Không thêm tính năng nghiệp vụ.
- Không mở rộng acceptance criteria đã duyệt.
- Không audit lại repository.
- Không refactor kiến trúc ngoài phạm vi lỗi.
- Kế thừa evidence còn hợp lệ.
- Không triển khai lại S3, S6, S7 và các hạng mục đã PASS nếu không bị ảnh hưởng.

Mục tiêu duy nhất: hoàn thành các local acceptance gates còn thiếu và chuẩn bị owner demo.

## 3. T2 — Regression Root Cause

Ưu tiên xử lý hai lỗi trong Playwright combined suite trên revision mới nhất:

- Lượt 1: không xuất hiện dialog mật khẩu tạm sau khi tạo nhân viên.
- Lượt 3: không xuất hiện notification bell sau login.

Đọc evidence:
- s8-final-1.txt.
- s8-final-2.txt.
- s8-final-3.txt.

Thu thập chẩn đoán có mục tiêu:
- HTTP status và request sequence.
- Safe error response.
- Authentication/session state.
- Rate-limit consumption.
- Polling/SSE/revalidation behavior.
- UI state tại thời điểm failure.
- Test fixture isolation.

Không mặc định nguyên nhân là rate limit hoặc polling khi chưa có evidence.

Xác định root cause của từng lỗi, phân biệt application defect và test fixture defect, sau đó sửa tối thiểu.

Không dùng arbitrary sleep, automatic retry, tăng timeout tùy tiện hoặc bỏ assertion để che lỗi.

Bảo toàn cross-tab logout đã đạt.

## 4. T3 — Complete PII Lifecycle

Mapping: S1, R4, B2.

Kế thừa evidence unassign/reassign, disclosure clearing khoảng 7,4–7,9 giây, backend 404 và controlled late response đã đạt.

Chỉ hoàn thiện các held-response cases còn thiếu theo đặc tả S1:
- Employee disable.
- Role change.
- Session expiry/revocation.
- Cross-tab logout.
- Các trường hợp đóng drawer hoặc đổi Lead nếu chưa có evidence hợp lệ.

Sử dụng deterministic synchronization.

Xác minh stale responses không khôi phục raw PII sau khi authorization context đã thay đổi hoặc client đã phát hiện mất quyền.

Bảo toàn backend authorization, request cancellation, query clearing và giới hạn disclosure.

Ghi rõ detection latency và giới hạn offline/background.

Không xây dựng lại state management hoặc tăng polling tùy tiện.

## 5. T4 — Complete XSS Coverage

Mapping: S2, R2, A3.

Hoàn thiện coverage matrix hiện có, chỉ bổ sung các gaps:
- Lead display fields còn thiếu.
- Activity rendering.
- Notification rendering.
- Notification navigation.
- Search/filter reflected surfaces.
- Validation/error messages.

Sử dụng synthetic harmless markers và rendering paths thực tế.

Xác minh không thực thi script, unsafe HTML, unsafe navigation hoặc phản chiếu raw sensitive input.

Ghi NOT_APPLICABLE kèm lý do nếu surface không nhận untrusted input.

Không tạo audit mới hoặc mở rộng sang cinematic Customer Web.

## 6. T5 — Complete Chromium BFCache

Mapping: S4, R6, B5.

Kế thừa real BFCache evidence với pageshow.persisted=true, session revocation, storage checks và HTTP no-store.

Hoàn thiện các trường hợp còn thiếu:
- Cross-tab logout khi trang đang frozen.
- Assignment loss khi trang đang frozen.
- Late response sau page restoration.

Xác minh protected disclosure không được khôi phục trái phép và authorization được revalidate.

Phân biệt real BFCache với navigation thông thường hoặc synthetic events.

Không cài thêm browser engines hoặc shared dependencies.

## 7. T6 — Environment Limitations

Không tiếp tục mở rộng infrastructure scope.

Giữ các điều kiện chưa thể xác minh trong launch gates phù hợp:
- Isolated Nginx runtime verification.
- TLS và staging ingress.
- Admin SPA/API/SSE proxy.
- Browser compatibility ngoài Chromium.
- Multi-instance rate limiting.
- Provider grants.
- Staging monitoring, alerts và soak.
- Legal/privacy/retention.
- RPO/RTO.

Kế thừa reverse proxy preparation và runbook hiện có.

Không cài Docker, Nginx hoặc browser packages chỉ để ép PASS.

Phân biệt environment limitation với local security defect.

Không chuyển local defect thành production gate để đóng task.

## 8. T7 — Final Regression

Sau khi hoàn thành các bản sửa cuối:

- API/Admin typecheck và build.
- Targeted unit tests.
- PostgreSQL integration bị ảnh hưởng.
- Public Lead contract regression nếu shared middleware bị ảnh hưởng.
- Targeted security regression.
- Playwright combined suite.

Acceptance gate:
- Tối thiểu 3 lượt Playwright gộp liên tiếp đạt tất cả mandatory cases trên cùng revision cuối.
- Không thay đổi application code giữa ba lượt.
- Không automatic retry để che flakiness.
- Không bỏ assertion.
- Ghi PASS/FAIL/SKIP chính xác.
- Browser outage SKIP không được tính là PASS.

Nếu phải sửa application code sau một lượt lỗi, chạy lại các regression bị ảnh hưởng và bắt đầu lại chuỗi ba lượt xác minh.

Nếu tiếp tục FAIL, xác định nguyên nhân thực tế trước khi chạy lại. Không chạy lặp vô hạn để tìm kết quả may mắn.

Không chạy lại toàn bộ cinematic/commerce QA.

## 9. T8 — Documentation Consistency

Chỉ cập nhật báo cáo chính:

docs/reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md

Evidence tiếp tục lưu tại:

audit-evidence/task03.5-security-integration-qa/

Cập nhật:
- Executive Summary.
- A1–F6 traceability.
- R1–R13 progress.
- S1–S10 progress.
- T1–T10 progress.
- Root cause hai regression failures.
- Final test results.
- Local Technical Readiness.
- Production Launch Gates.
- Demo readiness.
- Current checkpoint và next action.

Tính lại status totals từ từng dòng.

Đánh dấu checkpoint 27 PASS/8 BLOCKED và các kết quả regression cũ là historical hoặc superseded khi có evidence mới.

Không xóa historical evidence.

Cập nhật PROJECT_STATUS.md, ROADMAP.md, SECURITY.md và Task Registry khi cần.

Không tạo báo cáo, audit hoặc recovery Markdown mới.

## 10. T9 — Owner Demo

Chỉ khởi động demo nghiệm thu sau khi mandatory local acceptance gates đạt.

Sử dụng disposable environment riêng Task 03.5.

Cổng ưu tiên:
- Customer: 3015.
- API: 3115.
- Admin: 4315.

Xác minh port ownership và database identity trước khi khởi động.

Chuẩn bị:
- Một synthetic ADMIN.
- CONSULTANT A.
- CONSULTANT B.
- Customer Hà Nội với real Lead submission.
- Notification realtime.
- Assignment/reassignment.
- PII masking/reveal/clearing.
- Session revocation và cross-tab logout.

Sử dụng nguyên checklist 20 ca đã lưu trong S10. Không mở rộng checklist.

Cung cấp:
- Customer URL.
- Admin URL.
- API health URL.
- Synthetic account access instructions.
- Startup commands.
- Owner acceptance checklist.
- Evidence database recovery và security tests.
- Remaining limitations.

Kiểm tra URL thực sự hoạt động.

Giữ task-owned demo chạy để Product Owner nghiệm thu nếu môi trường cho phép.

Không sử dụng demo Task 03.4 thay cho demo Task 03.5.

Không ghi passwords vào tracked files hoặc evidence.

## 11. T10 — Acceptance Closure

Dừng remediation khi các tiêu chí local đã duyệt đạt yêu cầu.

Nếu đạt:
- Implementation: COMPLETE_WITH_LIMITATIONS.
- Registry: REVIEW hoặc READY_FOR_OWNER_REVIEW theo workflow.
- Owner Acceptance: PENDING.
- Production: NO-GO.
- Demo: READY.

Nếu mandatory local criteria chưa đạt:
- Giữ PARTIALLY_COMPLETE hoặc BLOCKED.
- Nêu chính xác blocker, root cause, evidence và next action.
- Không tự mở rộng remediation scope.

Không yêu cầu mọi production launch gate phải PASS để nghiệm thu local.

Không tự đánh dấu OWNER_ACCEPTED.

Không tự đóng Task 03.5.

Không mở Task 04.

## 12. Execution Order

T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T9 → T10.

Cập nhật checkpoint sau từng hạng mục.

Không xin duyệt lại từng bước.

Nếu mất context, đọc báo cáo chính và tiếp tục từ checkpoint mới nhất.

## 13. Mandatory Boundaries

- Không ảnh hưởng WEB_AGENT.
- Không ghi đè dirty worktree.
- Không sửa Customer Web/public contracts khi chưa phối hợp.
- Không thay đổi shared dependencies/lockfile khi chưa phối hợp.
- Không sửa migration đã áp dụng.
- Không migrate shared database.
- Không dừng shared runtime hoặc demo Task 03.4.
- Không sử dụng dữ liệu khách hàng thật.
- Không truy cập hoặc thay đổi VPS/DNS/TLS/Nginx production.
- Không ảnh hưởng ViVu.
- Không vô hiệu hóa sandbox/security controls.
- Không commit, push, deploy, reset, clean hoặc stash.

Chỉ sử dụng task-owned runtime, database và fixtures.

## 14. Final Response

Trả kết quả ngắn gọn trong chat:

1. Implementation status.
2. Root cause và cách sửa hai regression failures.
3. A1–F6, R1–R13, S1–S10, T1–T10 totals.
4. Final regression results.
5. Remaining local blockers, nếu có.
6. Production launch gates.
7. Demo URLs và synthetic access.
8. Owner checklist.
9. WEB_AGENT/shared runtime impact.
10. Báo cáo chính đã cập nhật.

BẮT ĐẦU NGAY: lưu T1–T10 vào báo cáo chính, sau đó xử lý root cause của Employee Creation và Notification Bell failures.

## Acceptance closure progress

| ID | Scope | Status | Evidence / next action | Owner |
|---|---|---|---|---|
| T1 | Scope Freeze | PASS | Retained S3/S6/S7 and database evidence. Edits scoped to Admin test harness and existing report. | ADMIN_AGENT |
| T2 | Regression Root Cause | ACCEPTED_LIMITATION | C1 accepts unresolved historical root cause. Preserve timeout and isolated 429 evidence. C6 confirms login 200, create 201 and both UI transitions. | ADMIN_AGENT |
| T3 | Complete PII Lifecycle | PASS | Dedicated held responses discarded for disable, role change, expiry, revocation, cross-tab logout, closing disclosure and switching Lead. Assignment loss and backend deny retained. | ADMIN_AGENT |
| T4 | Complete XSS Coverage | PASS | C2 passed Lead display, literal notes and reveal, filter validation, browser-rendered 422 error and safe navigation. | ADMIN_AGENT |
| T5 | Complete Chromium BFCache | PASS | C3 local Chromium behavior accepted. Actual persisted frozen logout unobserved due to broadcastchannel-message. | ADMIN_AGENT |
| T6 | Environment Limitations | PASS | Retain existing ingress/runbook evidence and staging/legal gates. No infrastructure or browser installation. | ADMIN_AGENT |
| T7 | Final Regression | PASS | Three consecutive combined runs on unchanged application code, each 3 PASS, 0 FAIL and 1 browser outage SKIP. API/Admin typecheck passed. | ADMIN_AGENT |
| T8 | Documentation Consistency | PASS | Approved specification, current matrices, historical checkpoints and evidence links are retained in this report. | ADMIN_AGENT |
| T9 | Owner Demo | PASS | C6 demo verified on 3015, 3115 and 4315 with PostgreSQL disposable migration 006 and three synthetic accounts. | ADMIN_AGENT |
| T10 | Acceptance Closure | PASS | COMPLETE_WITH_LIMITATIONS, Local ACCEPTED, OWNER_ACCEPTED 20/20, Registry DONE, Remediation CLOSED, Production NO-GO. | ADMIN_AGENT |

Historical checkpoint 2026-11-30. Scope frozen. Next action: diagnose both failed UI transitions using sanitized HTTP status and browser lifecycle evidence.

- [T2 fresh-fixture diagnostic](../../../audit-evidence/task03.5-security-integration-qa/t2-diagnostic.txt). Successful login and employee creation assertion confirms HTTP 200/201 in this run. Historical UI timeouts did not capture the corresponding response. The cross-tab fix is retained. No rate threshold or production application code changed in this closure checkpoint.
- [T3/T5 Chromium](../../../audit-evidence/task03.5-security-integration-qa/t3-t5-chromium.txt). Held response discarded after dismissal. Real BFCache restored the page after assignment loss, protected detail returned 404 and the marker was absent. The separate paging/logout case stopped at 429 before logout.
- The approved T specification is retained as supplied. Its R summary says 8 PASS/4 PARTIAL/1 FAIL. Recounting the inherited R matrix gives **7 PASS/5 PARTIAL/1 FAIL**. No item is promoted by summary alone.

### Checkpoint trước C1–C7 · Superseded

- A1–F6 **30 PASS / 5 BLOCKED / 0 FAIL**. R1–R13 **9 PASS / 4 PARTIAL / 0 FAIL**. S1–S10 **6 PASS / 3 PARTIAL / 1 BLOCKED / 0 FAIL**. T1–T10 **5 PASS / 3 PARTIAL / 2 BLOCKED / 0 FAIL**. Các kết quả regression trước T7 là lịch sử; những lần lỗi vẫn được giữ làm bằng chứng.
- T2 chưa tái hiện hai lỗi UI lịch sử. Login HTTP 200 và tạo nhân viên HTTP 201 cùng các UI assertions đều đạt khi có chẩn đoán. Có 429 trong bộ ca lifecycle tùy chọn chạy chung, ở endpoint /auth/me và notifications, trước khi tới logout. Chưa có bằng chứng liên hệ 429 đó với hai lỗi lịch sử. Chưa có bản sửa application cho hai lỗi này. Bước tiếp theo là lấy HTTP status, session và UI state từ lần lỗi thật nếu tái diễn.
- T3 đã qua các ca [disable](../../../audit-evidence/task03.5-security-integration-qa/t3-held-disable.txt), [đổi vai trò](../../../audit-evidence/task03.5-security-integration-qa/t3-held-change-role.txt), [thu hồi phiên](../../../audit-evidence/task03.5-security-integration-qa/t3-held-revoke-sessions.txt), [hết hạn phiên](../../../audit-evidence/task03.5-security-integration-qa/t3-held-expiry.txt), [logout liên tab](../../../audit-evidence/task03.5-security-integration-qa/t3-held-logout.txt) và [đổi Lead](../../../audit-evidence/task03.5-security-integration-qa/t3-held-switch-lead.txt). Ca đóng disclosure và đổi assignment có evidence ở T3/T5. Độ trễ quan sát trên tab foreground khoảng 7,4–7,9 giây. Offline hoặc browser throttling có thể làm chậm detection.
- T4 đã kiểm tra tên được che, literal text trong ghi chú và disclosure, activity thực tế sau khi thêm ghi chú, và API từ chối search/path sai với 422 mà không phản chiếu marker. Activity và notification title/body không nhận free text khách hàng trong các nhánh đã đối chiếu, vì render nhãn cố định từ event/notification kind. Browser kiểm tra thông báo thật dẫn đúng UUID và mở được Lead drawer. Coverage browser với các display field khác và thông báo validation/error vẫn mở. [Literal markup và activity](../../../audit-evidence/task03.5-security-integration-qa/t3-held-switch-lead.txt) · [Notification rendering và link](../../../audit-evidence/task03.5-security-integration-qa/t7-combined-3.txt).
- T5 xác minh real BFCache sau khi mất assignment (404, marker vắng mặt) và bỏ response giữ lại sau BFCache restore khi bị thu hồi phiên. Ca logout liên tab trong lúc tab frozen về login và API trả 401 qua navigation thông thường. Chromium ghi lý do broadcastchannel-message cho lần không khôi phục BFCache. [Assignment loss](../../../audit-evidence/task03.5-security-integration-qa/t3-t5-chromium.txt) · [Late response](../../../audit-evidence/task03.5-security-integration-qa/t3-held-restore.txt) · [Frozen logout](../../../audit-evidence/task03.5-security-integration-qa/t5-frozen-logout.txt) · [Mã lý do Chromium](../../../audit-evidence/task03.5-security-integration-qa/t5-frozen-logout-reasons.txt).
- T7 Playwright gộp đủ ba lượt liên tiếp, mỗi lượt **3 PASS / 0 FAIL / 1 SKIP**, trên cùng mã ứng dụng với retry tắt. Typecheck API/Admin qua. Build, 16 unit và 4 PostgreSQL integration kế thừa từ baseline S8 vì closure chỉ sửa test. Browser outage là SKIP; giữ evidence outage TCP riêng. [Lượt 1](../../../audit-evidence/task03.5-security-integration-qa/t7-combined-1.txt) · [Lượt 2](../../../audit-evidence/task03.5-security-integration-qa/t7-combined-2.txt) · [Lượt 3](../../../audit-evidence/task03.5-security-integration-qa/t7-combined-3.txt).
- **PARTIALLY_COMPLETE · Registry IN_PROGRESS · Owner PENDING · Production NO-GO.** Chưa dựng demo hoặc cấp URL/tài khoản. Giữ [checklist 20 ca và hướng dẫn startup S10](#12-s10--final-owner-demo) và [launch gates](#production-gono-go). Task 03.4 và shared runtime vẫn dùng các process hiện có. Không mở task mới.

## Quyết định nghiệm thu bổ sung C1–C7

# TASK 03.5 — FINAL ACCEPTANCE DECISION

Role: ADMIN_AGENT.

Product Owner đã duyệt C1–C7 để hoàn tất T1–T10. Đây là quyết định nghiệm thu bổ sung cho phạm vi hiện tại, không phải task hoặc remediation phase mới.

## 1. Resume checkpoint

Đọc AGENTS.md, ADMIN_AGENT context, Task Registry và báo cáo chính:

`docs/reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md`

Tập trung vào Acceptance Closure Progress và kết quả hiện hành:

- A1–F6: 30 PASS / 5 BLOCKED.
- R1–R13: 9 PASS / 4 PARTIAL.
- S1–S10: 6 PASS / 3 PARTIAL / 1 BLOCKED.
- T1–T10: 5 PASS / 3 PARTIAL / 2 BLOCKED.
- T7: Ba lượt Playwright gộp liên tiếp đạt.
- Implementation: PARTIALLY_COMPLETE.
- Production: NO-GO.

Lưu quyết định C1–C7 vào báo cáo chính trước khi tiếp tục. Không tạo file Markdown mới.

## 2. C1 — T2 Diagnostic Limitation Accepted

Product Owner chấp nhận giới hạn chẩn đoán hai lỗi lịch sử Employee Creation và Notification Bell.

- Giữ nguyên evidence các lượt lỗi.
- Ghi nhận diagnostic mới đã đạt HTTP 200/201 và UI assertions.
- Kế thừa ba lượt regression T7.
- Không suy diễn root cause khi chưa có evidence.
- Không chạy lặp vô hạn để tái hiện lỗi lịch sử.
- Giữ ghi nhận HTTP 429 và giới hạn chẩn đoán.
- Kiểm tra Employee Creation và Notification Bell trong owner demo.

Đánh dấu tiêu chí nghiệm thu T2 đã được điều chỉnh bởi Product Owner, không tuyên bố root cause đã được xác định.

Nếu lỗi thực tế tái diễn, ghi blocker và evidence tương ứng.

## 3. C2 — Complete Remaining XSS Coverage

Đây là phần kiểm thử kỹ thuật còn thiếu cần ưu tiên hoàn thành.

Chỉ bổ sung các gaps trong coverage matrix T4/S2:

- Lead display fields chưa kiểm tra.
- Browser-rendered validation messages.
- Browser-rendered error messages.
- Các nhánh navigation còn thiếu trong matrix hiện có.

Sử dụng synthetic harmless markers và rendering paths thực tế.

Xác minh không thực thi script, unsafe HTML, unsafe navigation hoặc phản chiếu raw sensitive input.

Đánh dấu NOT_APPLICABLE kèm lý do đối với surface không nhận untrusted input.

Chỉ sửa application nếu phát hiện lỗi thực tế. Không audit lại toàn hệ thống.

Cập nhật T4, S2, R2 và A3 theo evidence.

## 4. C3 — BFCache Acceptance Decision

Product Owner chấp nhận hành vi bảo mật đã xác minh tại T5:

- Real BFCache sau assignment loss.
- Real BFCache sau session revocation.
- Held-response protection sau restore.
- Frozen cross-tab logout trở về login.
- Protected API trả 401.
- Chromium không restore BFCache vì broadcastchannel-message.

Không ép Chromium sử dụng BFCache.

Không sửa application để đạt pageshow.persisted=true trong trường hợp trình duyệt chủ động loại bỏ cache.

Ghi rõ frozen logout đã đạt hành vi bảo mật mong muốn, nhưng real persisted logout chưa được quan sát.

Giữ cross-browser verification trong launch gates.

Cập nhật T5, S4, R6 và B5 theo tiêu chí nghiệm thu đã điều chỉnh, không đánh dấu PASS cho browser hoặc behavior chưa kiểm thử.

## 5. C4 — Retain Final Regression

Kế thừa T7:

- Lượt 1: 3 PASS / 0 FAIL / 1 SKIP.
- Lượt 2: 3 PASS / 0 FAIL / 1 SKIP.
- Lượt 3: 3 PASS / 0 FAIL / 1 SKIP.

Nếu C2 chỉ bổ sung test coverage và không thay đổi application hoặc điều kiện ảnh hưởng regression, không chạy lại ba lượt.

Nếu có application changes ảnh hưởng regression, chạy targeted tests và xác minh lại gate T7 trên revision cuối.

Không tính browser outage SKIP thành PASS.

## 6. C5 — Documentation Closure

Chỉ cập nhật báo cáo chính và governance files hiện có khi cần.

- Lưu quyết định C1–C7.
- Đồng bộ A1–F6, R1–R13, S1–S10, T1–T10.
- Tính lại totals từ từng dòng.
- Phân biệt PASS, accepted limitation và BLOCKED.
- Đánh dấu checkpoint cũ là Historical/Superseded.
- Sửa các mô tả regression, BFCache và next action không còn đúng.
- Giữ toàn bộ historical evidence.
- Tách Local Technical Readiness và Production Launch Readiness.

Không tạo report, audit hoặc recovery document mới.

## 7. C6 — Start Owner Demo

Sau khi các local acceptance gates đã điều chỉnh đạt yêu cầu, khởi động demo riêng Task 03.5.

Cổng ưu tiên:

- Customer: http://127.0.0.1:3015/destinations/ha-noi
- Admin: http://127.0.0.1:4315/admin/
- API: http://127.0.0.1:3115

Xác minh port ownership và disposable database identity trước khi khởi động.

Chuẩn bị:

- Synthetic ADMIN.
- CONSULTANT A.
- CONSULTANT B.
- Real Customer → API → PostgreSQL → Admin → Notification flow.

Sử dụng nguyên checklist 20 ca đã lưu tại S10. Kiểm tra thêm hai UI transitions lịch sử trong các bước nghiệm thu tương ứng, không tạo checklist mới.

Cung cấp URL thực tế, synthetic account access, startup commands và evidence liên quan.

Xác minh URL hoạt động và giữ demo chạy để Product Owner trực tiếp nghiệm thu nếu môi trường cho phép.

Không lưu credentials vào tracked files hoặc evidence.

## 8. C7 — Stop Remediation

Khi đạt các tiêu chí local đã điều chỉnh:

- Implementation: COMPLETE_WITH_LIMITATIONS.
- Registry: READY_FOR_OWNER_REVIEW hoặc REVIEW.
- Owner Acceptance: PENDING.
- Demo: READY.
- Production: NO-GO.

Dừng remediation.

Không bổ sung yêu cầu mới. Không yêu cầu production gates phải PASS để nghiệm thu local.

Nếu còn mandatory local security defect hoặc demo blocker thực tế, giữ trạng thái chưa hoàn thành và báo cáo chính xác nguyên nhân.

Không tự đánh dấu OWNER_ACCEPTED, đóng Task 03.5 hoặc mở Task 04.

## 9. Mandatory boundaries

- Không audit lại repository.
- Không mở remediation phase mới.
- Không ảnh hưởng WEB_AGENT hoặc demo Task 03.4.
- Không ghi đè dirty worktree.
- Không thay đổi Customer Web, shared contracts hoặc dependencies khi chưa phối hợp.
- Không migrate shared database.
- Không thay đổi VPS, DNS, TLS, Nginx hoặc ViVu.
- Không commit, push, deploy, reset, clean hoặc stash.

## 10. Final response

Trả kết quả ngắn gọn:

1. Implementation và Registry status.
2. Kết quả XSS coverage còn thiếu.
3. Accepted limitations của T2 và T5.
4. Regression evidence được kế thừa hoặc chạy mới.
5. Final status totals.
6. Demo URLs và synthetic access.
7. Checklist nghiệm thu 20 ca.
8. Production launch gates.
9. Báo cáo chính đã cập nhật.

BẮT ĐẦU NGAY: lưu C1–C7, hoàn thành C2, đồng bộ các quyết định nghiệm thu và khởi động owner demo khi đủ điều kiện. Không xin duyệt lại từng bước.

## Final Acceptance

**Implementation COMPLETE_WITH_LIMITATIONS · Local Technical Readiness ACCEPTED · OWNER_ACCEPTED 20/20 · Registry DONE · Remediation CLOSED · Production Launch Readiness NO-GO.**

Product Owner xác nhận toàn bộ 20 ca S10 PASS, gồm Notification Bell, Employee Creation và Temporary Password Dialog, và chấp nhận các giới hạn C1–C7. Task 03 hoàn thành phạm vi local đã duyệt. Nghiệm thu giữ nguyên mọi kết quả kỹ thuật PARTIAL, BLOCKED và ACCEPTED_LIMITATION.

| Ma trận | PASS | ACCEPTED_LIMITATION | PARTIAL | BLOCKED | FAIL |
|---|---:|---:|---:|---:|---:|
| A1–F6 · Local | 32 | 0 | 0 | 3 | 0 |
| R1–R13 | 12 | 0 | 1 | 0 | 0 |
| S1–S10 | 9 | 0 | 1 | 0 | 0 |
| T1–T10 | 9 | 1 | 0 | 0 | 0 |

C1 chấp nhận giới hạn chẩn đoán. Giữ bằng chứng hai timeout lịch sử và HTTP 429 của suite riêng. Nguyên nhân lịch sử chưa được xác định. C6 kiểm tra login HTTP 200, chuông thông báo, tạo nhân viên HTTP 201 và hộp thoại mật khẩu tạm. C2 chỉ sửa test. T7 kế thừa ba lượt **3 PASS / 0 FAIL / 1 SKIP**. Browser outage vẫn SKIP. Typecheck Admin qua. [Lượt 1](../../../audit-evidence/task03.5-security-integration-qa/t7-combined-1.txt) · [Lượt 2](../../../audit-evidence/task03.5-security-integration-qa/t7-combined-2.txt) · [Lượt 3](../../../audit-evidence/task03.5-security-integration-qa/t7-combined-3.txt).

| Phạm vi C2 | Kết quả |
|---|---|
| Lead display | Tên synthetic được che, raw name vắng mặt. Sở thích hiển thị đúng từ dữ liệu thật. Ghi chú và disclosure render markup vô hại dạng text, không tạo node HTML từ marker. |
| Validation và error | Alert validation filter hiển thị đúng câu cố định. Query sai trả 422 và render lỗi an toàn; alert và API response không phản chiếu marker. |
| Điều hướng | Notification Center dẫn đúng Lead UUID và mở drawer. Detail path sai mở drawer lỗi an toàn, không phản chiếu marker; path hợp lệ mở lại được. |
| Activity và notification labels | Activity hiển thị nhãn tạo ghi chú, notification hiển thị Lead mới. **NOT_APPLICABLE** với free text ở các nhãn này vì chúng lấy từ ánh xạ cố định theo enum. |

[C2 Chromium](../../../audit-evidence/task03.5-security-integration-qa/c2-browser.txt) · [Notification navigation](../../../audit-evidence/task03.5-security-integration-qa/t7-combined-3.txt).

C3 chấp nhận hành vi an toàn của Chromium. Ca frozen logout về login và API trả 401. Chromium ghi `broadcastchannel-message` và `pageshow.persisted=false`. Real persisted logout chưa được quan sát. Real BFCache sau mất assignment, thu hồi phiên và xử lý held response sau restore đã được kiểm tra. Cross-browser vẫn là launch gate. [Frozen logout](../../../audit-evidence/task03.5-security-integration-qa/t5-frozen-logout-reasons.txt) · [Assignment](../../../audit-evidence/task03.5-security-integration-qa/t3-t5-chromium.txt) · [Revocation](../../../audit-evidence/task03.5-security-integration-qa/s4-revoked-restore.txt) · [Held response](../../../audit-evidence/task03.5-security-integration-qa/t3-held-restore.txt).

### Demo đang chạy

- Customer http://127.0.0.1:3015/destinations/ha-noi
- Admin http://127.0.0.1:4315/admin/
- API readiness http://127.0.0.1:3115/health/ready
- PostgreSQL disposable `superez_it_03_3b_e35a88196920742f` trên 55432. Provisioner xác minh migration 006 và managed role. Customer proxy của demo trỏ tới API 3115. Notification Worker chạy trong API process.
- Chạy `powershell -NoProfile -File .local/task03.5-owner-demo/start.ps1` từ root khi ba cổng demo trống để provision fixture mới. Khi ready, chạy `node .local/task03.5-owner-demo/smoke.mjs` một lần để tạo hai Consultant và kiểm tra flow. Demo hiện tại đã chạy cả hai bước. Access lưu cục bộ ngoài Git.
- [Smoke C6](../../../audit-evidence/task03.5-security-integration-qa/c6-owner-demo.txt) xác minh luồng form Hà Nội, receipt và realtime notification. Product Owner xác nhận [checklist 20 ca S10](#12-s10--final-owner-demo) PASS, gồm chuông sau login, tạo nhân viên và hộp thoại mật khẩu tạm.

**Production Launch Readiness · NO-GO.** Giữ [launch gates](#production-gono-go) cho Nginx/TLS/ingress và proxy Admin/API/SSE; cross-browser; rate limit nhiều instance; provider database grants và migration rollout; staging backup/restore và session recovery; monitoring, alert delivery và representative soak; privacy, retention, DSAR và cross-border; backup retention và RPO/RTO. Demo 03.4 và shared runtime vẫn giữ tiến trình cũ.

**Next Action** — Task 03.5 CLOSED, chờ điều phối giai đoạn tiếp theo.
