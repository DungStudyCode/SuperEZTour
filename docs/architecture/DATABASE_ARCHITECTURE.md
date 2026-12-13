# Database Architecture — Super EZ Tour

## AUTH-05 · migration 032

[032_customer_delivery.sql](../../apps/api/migrations/032_customer_delivery.sql) nối tiếp 031. delivery giữ payload mã hóa AES-256-GCM, liên kết challenge bằng digest và hủy theo challenge. Worker nhận việc bằng SKIP LOCKED, dùng UUID làm khóa idempotency, xóa sau gửi. retired_avatars ghi khóa file đã thay thế hoặc gỡ khi xóa hồ sơ. Dọn theo thời gian phê duyệt sau khi khóa dòng tài khoản và kiểm tra tham chiếu hiện tại. Cả hai bảng dùng RLS cho superez_customer_runtime.

## AUTH-02/03/04 · migration 031 · kiểm thử cô lập

[031_customer_accounts.sql](../../apps/api/migrations/031_customer_accounts.sql) tạo schema riêng superez_customer trong PostgreSQL hiện hành. accounts.id là UUID ổn định. identities duy nhất theo provider và subject. sessions và challenges chỉ lưu digest. login_attempts giới hạn đăng nhập. consents và activity lưu lịch sử. trips khóa theo customer_id và id, trip_imports lưu digest chống nhập lại. consultations liên kết lead_id với UUID khi gửi. Trạng thái deleted giữ quan hệ CRM và audit, xóa phiên, danh tính, chuyến đi và thông tin trực tiếp trên hồ sơ.

RLS, thu hồi PUBLIC và [grants](../../scripts/deployment/customer-runtime-grants.sql) áp dụng cho role máy chủ. Kiểm tra role thực, TLS, backup và quyền đọc cột CRM trước phát hành. Rollback đã kiểm tra ở mức transaction trên PostgreSQL disposable. Khi đã có tài khoản thực, tắt feature và bảo toàn dữ liệu để phục hồi theo kế hoạch được duyệt.

## 1. Provider & Environment Isolation

Super EZ Tour uses **PostgreSQL 17** via `pg` (`node-postgres`) with reviewed, versioned SQL migrations.

| Environment | Host / Binding | Database Name | TLS Policy | Role Separation |
|---|---|---|---|---|
| **Local Development** | `127.0.0.1:55431` (`infrastructure/docker/compose.dev.yml`) | `superez_lead_dev` | `disable` (loopback only) | Dedicated dev owner (`superez_dev`) |
| **Integration Testing** | `127.0.0.1:55432` (`infrastructure/docker/compose.test.yml`) | `superez_lead_test` | `disable` (loopback only) | Disposable test DB (`superez_test`) |
| **Production (Target)** | **Supabase Managed PostgreSQL** | Dedicated production DB (forbids `superez_lead_dev`/`test`) | **`verify-full` mandatory** (+ optional `DATABASE_CA_FILE`) | Separate `MIGRATION_DATABASE_URL` (DDL owner) vs `DATABASE_URL` (least-privilege runtime role) |

### Non-Negotiable Database Boundaries
- **Fastify Owns All Access:** Only `apps/api/src/database/*` and module repositories query PostgreSQL.
- **No Browser DB Access:** Supabase Data API (PostgREST) must remain disabled or unexposed for `superez_leads`. Supabase Auth is **not** used.
- **Strict ViVu Isolation:** Super EZ Tour never shares databases, roles, containers, or credentials with the ViVu MongoDB/backend stack.

---

## 2. Schema `superez_leads` (`001_lead_foundation.sql`)

All privileges on schema `superez_leads`, its tables, and its sequences are explicitly revoked from `PUBLIC`.

```mermaid
erDiagram
    LEADS ||--|| LEAD_PRIVATE : "lead_id (1:1 CASCADE)"
    LEADS ||--|| CONSENT_RECEIPTS : "lead_id (1:1 CASCADE)"
    LEADS ||--|| LEAD_IDEMPOTENCY : "lead_id (1:1 CASCADE)"
    LEADS ||--o{ LEAD_ACTIVITY : "lead_id (1:N CASCADE)"
    LEADS ||--o{ NOTIFICATION_OUTBOX : "lead_id (1:N CASCADE)"
```

### Table Inventory

| Table | Primary Key | Purpose & Key Constraints |
|---|---|---|
| `superez_leads.migration_history` | `name` (`text`) | Tracks applied SQL files, normalized-LF SHA-256 `checksum`, and `applied_at`. |
| `superez_leads.leads` | `id` (`uuid`) | Core inquiry metadata: `public_reference` (`UNIQUE`, `^SEZ-[A-F0-9]{32}$`), `schema_version = 1`, `market = 'KR'`, `locale` (`ko`/`vi`), `destination_id`, `source`, `entry_route`, `departure_status`/`departure_date`, `duration_status`/`duration_days`, `adults` (`1..999`), `children` (`0..999`), `itinerary_id`, `preferences` (`jsonb` object), `status` (`NEW`, `CONTACTED`, `CONSULTING`, `QUOTED`, `CONFIRMED`, `CLOSED`), `closure_reason`, `assignee_id`, `record_version` (`> 0`). |
| `superez_leads.lead_private` | `lead_id` (`uuid`) | Isolated PII record (`customer_name` 1..100 chars, `contact_method` `phone`/`email`/`kakao`, `contact_value` 1..254 chars, `special_requests` <=1000 chars) enabling narrow RBAC reveal and future retention anonymization without losing aggregate lead metrics. |
| `superez_leads.consent_receipts` | `lead_id` (`uuid`) | Auditable privacy consent proof (`policy_version`, `accepted = true`, `accepted_at`, `locale`). |
| `superez_leads.lead_idempotency` | `(scope, attempt_key)` | Replay & conflict ledger storing HMAC-SHA-256 `payload_digest` (`^[a-f0-9]{64}$`) and `UNIQUE` `lead_id`. |
| `superez_leads.lead_activity` | `id` (`bigint IDENTITY`) | Append-only lifecycle audit log (`event_type`, `actor_id`, `from_status`, `to_status`, `created_at`). |
| `superez_leads.notification_outbox` | `id` (`bigint IDENTITY`) | Transactional outbox queue (`event_type`, `event_version`, `event_key UNIQUE`, `status` in `PENDING`/`PROCESSING`/`DELIVERED`/`RETRY`/`EXHAUSTED`, `next_attempt_at`, `attempt_count`, `last_error_code`). Contains zero customer PII. |

### Indexes
- `leads_status_recent`: `(status, received_at DESC, id)`
- `leads_assignee_recent`: `(assignee_id, status, received_at DESC)`
- `leads_destination_recent`: `(destination_id, received_at DESC)`
- `lead_activity_history`: `(lead_id, created_at, id)`
- `outbox_ready`: `(next_attempt_at, id) WHERE status IN ('PENDING', 'RETRY')`

---

## 3. Transaction, Idempotency & Migration Rules

1. **Atomic Six-Table Intake (`persistLead`):**
   - Runs inside a single `BEGIN ISOLATION LEVEL READ COMMITTED` transaction.
   - Acquires a transaction-scoped advisory lock `pg_advisory_xact_lock(hashtextextended('public-consultation-v1:' || attempt_key, 0))` to serialize concurrent identical `Idempotency-Key` retries without blocking unrelated leads.
   - Commits `leads`, `lead_private`, `consent_receipts`, `lead_idempotency`, `lead_activity`, and `notification_outbox` atomically, or rolls back all six on any error.
2. **Explicit Checksummed Migrations (`apps/api/src/database/migrate.ts`):**
   - Never executed automatically during Fastify server startup.
   - Executed explicitly via `npm run migrate:api` (dev) or `node dist/database/migrate.js` (compiled production image).
   - Serialized by `pg_advisory_xact_lock`, enforcing immutable prefix order and LF-normalized SHA-256 checksum verification.
3. **Connection Pool Bounds (`apps/api/src/database/pool.ts`):**
   - `max`: default `5` (configurable `1..30` via `DATABASE_POOL_MAX`).
   - `connectionTimeoutMillis`: default `2000ms` (`1..15000ms`).
   - `idleTimeoutMillis`: `10000ms`; `statement_timeout`: `5000ms`; `query_timeout`: `6500ms`.
   - Failed `ROLLBACK` automatically evicts the broken client (`client.release(true)`).

## 4. DATA-UNIFICATION-01 · Thiết kế chờ phê duyệt

**G0_READY_FOR_REVIEW · G1 PREPARED** · 2026-12-06. Product Owner xác nhận dự án chưa vận hành kinh doanh chính thức. `superez.site` hiện phục vụ phát triển, demo và kiểm tra. Kiến trúc mục tiêu bắt buộc là localhost mặc định dùng cùng Shared API, Supabase PostgreSQL canonical và Shared Media Storage với `superez.site`. Backend development/test dùng runtime, DB và media cô lập. DATA-UNIFICATION-01 giữ nguyên các Stage Gates. Mục 1 mô tả runtime hiện hành trước cutover.

### Kiến trúc hiện tại và xác minh

| Môi trường | Đường kết nối | Bằng chứng và giới hạn |
|---|---|---|
| Local Development | Browser cùng origin `localhost:3000` → Vite Web/Admin → Fastify loopback `:3103` → PostgreSQL `127.0.0.1:55431/superez_lead_dev`. Media ở `.local/media-storage`. | SQL read-only xác nhận cluster `7713212690896838592`, schema `superez_catalog`, `superez_admin`, `superez_leads`, 27 migration. DATA-ENV-AUDIT-01 quan sát socket từ API PID 26244 tới 55431. |
| Local Testing | API và test runner cô lập → PostgreSQL `127.0.0.1:55432`, DB nền `superez_lead_test` và các DB disposable. | DATA-ENV-AUDIT-01 xác nhận system ID `7713212815598785284`, khác Development. Chạy test bằng guard cluster/DB/role/marker. |
| Production | Browser cùng origin `superez.site` → Nginx → Fastify `:3103` → Supabase PostgreSQL, target cấu hình `aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres`, TLS `verify-full`. | Public API live trả 27 sản phẩm, readiness 200 trong DATA-ENV-AUDIT-01. Hồ sơ release ghi 3 schema và migration đến 025, mount `/opt/superez/media` → `/var/lib/superez/media`. Đã xác minh trực tiếp trong mục Kết quả xác minh G0 bên dưới. |

Entry point frontend dùng API tương đối `/api/v1/catalog`, `/api/v1/leads` và `/api/v1/admin`. Dev proxy hiện về loopback. Compose Production đọc cấu hình server-side. Source giữ guard database theo chế độ chạy, Origin chính xác cho Admin mutation, cookie bảo mật, session, CSRF và RBAC. Deploy ứng dụng chuẩn đóng gói Web/Admin/API, còn migration, backup và data transfer là thao tác riêng. Hồ sơ Production ghi một lần nhập chọn lọc 27 sản phẩm và 3 media. [Launcher local](../../scripts/local/start-development.ps1) · [Guard API](../../apps/api/src/config/env.ts) · [Compose Production](../../infrastructure/docker/compose.prod.yml) · [Runbook deploy](../operations/DEPLOYMENT.md) · [Hồ sơ nhập Production](../reports/shared/PROD-TAKEOVER-01_FULLSTACK-DEPLOYMENT_REPORT.md)

### Kiểm kê dữ liệu và xung đột

SQL Local ở chế độ read-only và Public API cùng ngày. Hai listing đều đã đọc hết trang. Revision, price, itinerary, placements và media trong detail của 27 UUID chung đều khớp khi đối chiếu. Public DTO không cung cấp đủ quan hệ nội bộ, lịch sử hoặc trường private. Số đo Public API là lớp bằng chứng ban đầu. Inventory nội bộ và manifest cập nhật ở kết quả G0 bên dưới.

Endpoint `/related` khớp về danh sách có thứ tự ở 24/27 mục. Ba tour `sig-tour-discovery-hue-imperial`, `sig-tour-discovery-saigon-mekong` và `sig-tour-discovery-sapa-highland` trả thêm `shop03-demo-private-tours` ở Local. Sau khi bỏ mục demo, danh sách còn lại khớp. Đây là chênh lệch visibility quan sát qua API; cần đối chiếu foreign key thật để biết hai DB có cùng liên kết ẩn hay không. [Mẫu related Production](https://superez.site/api/v1/catalog/products/sig-tour-discovery-hue-imperial/related)

| Phạm vi | Quan sát | Quyết định đề xuất |
|---|---|---|
| Catalog | Local 70 tổng / 39 công khai. Production 27 công khai. Có 27 UUID/slug chung, 12 mục chỉ thấy công khai ở Local, 0 mục chỉ thấy công khai ở Production, 0 xung đột UUID/slug trong tập công khai. 12 mục gồm 10 `shop03-demo-*` và 2 hồ sơ Golden River, Ocean Pearl. | Giữ canonical Production cho bản ghi đã có. Đưa hai hồ sơ lưu trú vào hàng review nguồn gốc, quyền ảnh và publication. Fixture demo bị loại theo mặc định. |
| Accommodation / Hyatt | Local 7 sản phẩm, 6 profile, 38 room. Hyatt `d0accea5-0e38-46b6-bae3-53205d61f02c`, revision 43, Draft/Closed, 22 room UUID. Public slug trả 404 ở cả hai phía. | Tra cứu UUID, slug và room UUID trực tiếp ở Production, bảo vệ Draft/Closed và toàn bộ dependency. Không suy từ 404 rằng Draft chưa tồn tại. |
| Private Tour / Pricing | Local 48 tour, 21 public, 11 cấu hình pricing, 10 itinerary, 45 source-review. Production Public API 20 tour. | So sánh trường nghiệp vụ, pricing tiers/conditions, itinerary và source review theo UUID, tách phần chỉ public và phần nội bộ. Không so revision đơn thuần để chọn phiên bản thắng. |
| Quan hệ và media | Local 45 asset, 176 media links, 589 content blocks, 79 placements, 63 related links, 53 style links, 5 destination links. | Kiểm kê phụ thuộc tới room, itinerary, rich content, cover, attachment và media asset theo hash. Kiểm URL ngoài và nguồn/quyền tái sử dụng ảnh. |
| CRM, Leads và nhân viên | Local 23 leads, 23 private records, 23 consent receipts, 2 nhân viên. Xem số Production live trong kết quả G0 bên dưới. Số dùng cho báo cáo chỉ là count. | Production giữ quyền sở hữu Leads, CRM, employees, consent, sessions, audit và outbox. Loại Local synthetic khỏi import. Nếu phát hiện dữ liệu khách thật ở Local, xử lý qua quyết định riêng về nguồn gốc, consent và retention. |

**Phương pháp xác minh và chốt manifest.** Dùng phiên Production do Owner cấp có quyền giới hạn, hoặc nhận kết quả truy vấn từ operator được ủy quyền. Ghi identity từ chính kết nối API/DB live, database/tenant, server version, migration name và checksum, quyền runtime, effective image/env keys/Nginx upstream, volume mount và owner của worker. Audit DB bằng snapshot read-only nhất quán, chỉ xuất số đếm, UUID Catalog, slug, revision, digest/quan hệ và metadata media. Với CRM/User chỉ xuất aggregate hoặc digest đối chiếu theo yêu cầu đã duyệt, giữ PII ở nguồn. Bảng field-level conflict phải có UUID va chạm, slug va chạm, quan hệ thiếu, digest khác, media thiếu, phiên bản/revision quan sát ở cả hai phía và quyết định từng bản ghi. Manifest G0 phục vụ review. Manifest áp dụng cần dữ liệu rehearsal và phê duyệt.

**Manifest G0 sơ bộ.** Lần kiểm tra lại thấy 70 Local và 27 Production public trùng UUID/slug; 43 Local chưa thấy trong listing Production. Cụ thể 12 published, 14 draft, 14 archived, 3 unpublished. Hai mục được gắn `illustrative` thuộc draft và archived. Mười slug demo công khai nằm trong nhóm 12 published, nên cờ `illustrative` riêng lẻ không xác định đủ synthetic. Readiness online trả 200, inventory Admin ẩn danh 401 và Hyatt public 404. Đây là số đo public ban đầu; xem kết quả SQL và container trực tiếp ở phần G0 bên dưới.

| Nhóm | Trạng thái manifest | Quy tắc áp dụng sau phê duyệt |
|---|---|---|
| 27 UUID trùng công khai | `MATCH_PUBLIC_PENDING_INTERNAL` | Đối chiếu bản ghi gốc, relation và asset trước khi quyết định bỏ qua hoặc field-level merge. |
| 10 slug `shop03-demo-*` công khai ở Local, hai nhãn `illustrative` ngoài listing | `EXCLUDE_UNAPPROVED_SYNTHETIC` | Loại khỏi proposed import. Kiểm kê synthetic đã nằm trong canonical và mọi quan hệ trỏ tới chúng; chỉ xử lý theo danh sách được duyệt. |
| Golden River, Ocean Pearl và hồ sơ nghiệp vụ chỉ thấy ở Local | `REVIEW_REQUIRED` | Lập allowlist từ provenance, trạng thái xuất bản, quyền media, giá và toàn bộ dependency. Không tự nâng Draft. |
| Hyatt revision 43, Draft/Closed, 22 phòng | `PRESERVE_LOCAL_PENDING_PRODUCTION_MATCH` | Đọc UUID/slug, danh sách room UUID, pricing, ảnh/asset links và digest hai phía. Giữ tất cả khóa gốc, trạng thái và revision history có thể kiểm chứng. |
| Production Draft, CRM, Leads, employees và media nội bộ | `PENDING_PRODUCTION_READ` | Đối chiếu riêng; không thay dữ liệu Production bằng fixture Local. |

Mỗi row áp dụng cần có batch ID, bảng/UUID, slug nếu có, expected revision và digest hai phía, dependency UUID/media keys, publication trước/sau, quyết định Owner, thao tác và dữ liệu undo. Dùng một manifest chuyển đổi một lần. Hệ thống vận hành sau cutover trực tiếp trên cùng API và kho canonical.

### Kiến trúc mục tiêu đề xuất

| Lựa chọn | Bảo mật, hiệu năng và vận hành | Đánh giá |
|---|---|---|
| Local API và Production API dùng cùng DB | Local giữ runtime và kết nối trực tiếp đến dữ liệu thật; cần quyền/role, TLS, pool, kiểm soát egress, cùng version/schema, feature flags và đường media từ xa. Round trip DB qua mạng ở từng truy vấn. Hai runtime dễ lệch logic và tranh xử lý outbox, notifications hoặc external jobs. | Chỉ xem xét nếu có yêu cầu chạy chính backend local trên dữ liệu thật và thiết kế riêng quyền sở hữu job, schema compatibility và bề mặt truy cập. |
| Local Web/Admin và superez.site dùng cùng Shared API | Browser local dùng đường HTTPS được bảo vệ. API hiện có kiểm soát nghiệp vụ, auth, ACL, media và session. DB dùng pool server-side hiện có. Độ trễ thêm chủ yếu ở HTTP từ máy phát triển. Local UI tương thích với Shared API; thử API mới trên runtime cô lập. | **Thiết kế chọn cho rehearsal.** Dùng Supabase hiện tại làm canonical sau khi duyệt cutover, một deployment API giữ quyền xử lý jobs, một kho media qua API. |

```mermaid
flowchart LR
    L["localhost · Web/Admin mặc định"] --> G["Ingress HTTPS được bảo vệ"]
    P["superez.site · Customer & Admin"] --> A["Production Fastify API"]
    G --> A
    A --> D["Supabase PostgreSQL · dữ liệu nghiệp vụ"]
    A --> M["Shared Media Storage"]
    T["Local dev/test · synthetic"] --> I["API, DB và media cô lập"]
```

Giữ relative API URLs. Trong rehearsal, thử Web/Admin tại `https://localhost:3000` với chứng chỉ được máy phát triển tin cậy, listener chỉ bind loopback và một proxy cùng origin chuyển `/api/` qua ingress riêng đã xác thực tới Shared API. Tái sử dụng tunnel có kiểm soát nếu đạt yêu cầu về danh tính thiết bị/phiên, TLS, thu hồi quyền, chống truy cập thẳng và giới hạn đường dẫn. Proxy không tự mượn quyền Admin. Guard hiện hành chỉ chấp nhận origin Production đã cấu hình. Nếu cần hỗ trợ origin loopback mới, thiết kế phải chỉ chấp nhận exact origin trên ingress loopback đã xác thực, giữ nguyên guard của `superez.site`, xác minh session host-only, Secure/HttpOnly/SameSite, CSRF, RBAC và Origin thật do browser gửi. Không rewrite Origin, dùng wildcard CORS hoặc sao chép token/cookie vào frontend. Chặn cutover nếu browser hoặc ingress chưa đáp ứng yêu cầu. Rehearsal có negative cases cho origin sai, truy cập bypass ingress, session/CSRF hết hạn, unauthenticated Draft, upload/download và SSE.

### Shared Media và an toàn phát triển

- Tái sử dụng volume Production hiện có nếu operator xác minh mount hiện hành, backup và quyền ghi. Web từ cả hai origin đọc URL media qua API, Admin upload vào cùng API canonical. Giữ ACL Admin/Public, token scope, URLs nội bộ và khóa định danh asset. Khi nhập, kiểm digest, MIME, size, duplicate, quota, original/display, thumbnail và các URL nhúng. Tải file theo cơ chế staging chỉ đọc cho app đến khi manifest được áp dụng, xác minh đủ file trước khi công khai reference, và lập danh sách cleanup theo batch. Không ghi đè một key đã có nội dung khác. Nếu chuyển sang nhiều replica, đánh giá storage chia sẻ trước rollout.
- Launcher localhost mặc định chỉ khởi động frontend và đường kết nối Shared API đã được duyệt, kiểm readiness và dừng nếu không xác minh được upstream. Launcher không khởi động PostgreSQL/Fastify local, chạy seed, chọn nguồn khác hoặc tự fallback. Admin hiển thị nhãn nguồn dữ liệu dùng chung để người vận hành nhận biết. Không có Live Data Mode, công tắc dữ liệu, Data Promotion hay synchronization engine. Dùng entry point backend development/test riêng, cổng, API base URL và media riêng, dữ liệu synthetic và guard riêng. Launcher, env config và security guards chỉ được triển khai ở stage đã phê duyệt.
- CI/E2E chỉ chạy với test DB, test media, test base URL và guard xác minh host, DB name, cluster, role và disposable marker. Cho phép thử trên synthetic snapshot theo contract, cấm seed/reset/fixture vào canonical và chặn test runner gọi origin Production. Báo lỗi khi môi trường hoặc khả năng kết nối không khớp; không tự fallback. Duy trì chỉ một quyền sở hữu outbox/worker/notifications; integration external thử bằng stub hoặc môi trường cô lập.

### Roadmap, hợp nhất, cutover và rollback

1. **G0 · Xác minh và phê duyệt.** Quyết định kiến trúc đã rõ. Đã xác minh trực tiếp inventory nội bộ Production và lập manifest phân loại cho review. ADMIN_LEAD review phương án ingress, runbook và owner; Product Owner duyệt bản ghi canonical, cửa sổ cutover, chính sách media và tiêu chí rollback. WEB_LEAD review origin/preview và thống nhất riêng lịch đổi launcher Web để tránh ảnh hưởng active tasks.
2. **G1 · Rehearsal cô lập.** Đã chuẩn bị checklist bên dưới; chưa chạy rehearsal. Sau G0 và phê duyệt backup, tạo bản sao PostgreSQL với migration history, grants, schema và snapshot media nhất quán. Restore vào target riêng với external egress và worker thật bị chặn. Kiểm migration checksum trên SQL live; nếu Production còn 025, rehearsal 026/027 và mọi migration thực tế còn thiếu trên bản restore. Xác minh API cũ/mới, RLS và grants. DDL Production là thao tác riêng sau phê duyệt.
3. **G2 · Chuẩn bị import.** Phân loại UUID+digest giống thì bỏ qua, UUID giống nhưng nội dung khác thì review từng trường và giữ ý định publication, cùng slug khác UUID thì giải quyết bằng mapping hoặc slug được duyệt, nguồn chỉ Local thì allowlist cụ thể, nguồn chỉ Production thì giữ. Bảo toàn product UUID, 22 room UUID Hyatt, các khóa FK, pricing/itinerary, media origin cùng quan hệ. Đặt revision có kiểm tra kỳ vọng từ Production và tăng theo quy tắc hiện hành khi nhập thay đổi. Không copy số revision hoặc private/derived data một cách mù. Manifest immutable, preconditions, idempotency/batch ID, dry-run chỉ đọc và nhật ký chi tiết theo nhóm bản ghi.
4. **G3 · Cutover có cổng dừng.** Chụp backup mới và kiểm restore evidence. Tạm ngừng ghi các bản ghi Catalog thuộc đợt chuyển ở hai phía với owner phối hợp. So lại revision/digest và giải quyết lệch trước khi staging asset, xác minh hash/reference, rồi áp manifest đã duyệt bằng giao dịch có audit. Sau smoke, cấu hình launcher localhost mặc định đi qua Shared API. Giữ DB cũ làm snapshot chỉ đọc theo retention. Deploy code sau cutover không cần bước chuyển dữ liệu.
5. **G4 · Rollback.** Dừng rollout nếu thiếu asset/FK, lệch count/hash, sai visibility/RBAC, ingress lỗi, drift hoặc xuất hiện worker thứ hai. Thu hồi ingress localhost nếu bị ảnh hưởng; `superez.site` giữ endpoint canonical. Backend dev/test vẫn chạy ở entry point riêng. Giữ các ghi nghiệp vụ sau cutover. Với batch dữ liệu, dùng undo có kiểm revision chỉ trên row do batch chạm và reconcile media; restore toàn bộ chỉ theo runbook được cấp quyền. Đề xuất xóa Local DB cũ sau khi kết thúc cửa sổ rollback, kiểm chứng backup/restore, xác nhận không còn consumer và được Owner duyệt riêng.

### Acceptance criteria

**Checklist G1 đã chuẩn bị.** Ghi source identity và snapshot time. Tạo backup nhất quán DB/media và kiểm SHA-256. Khôi phục trên DB và media disposable với credentials riêng, default-deny egress, worker và external integration tắt. Đối chiếu snapshot trước thay đổi → dry-run manifest → apply thử → undo thử, lưu counts, room UUID, FK, checksum/media, quyền runtime và RTO/RPO đo thực tế. Kiểm tra launcher HTTPS bằng target rehearsal, cả happy path lẫn fail-closed. Điều kiện dừng gồm thiếu restore evidence, khác manifest, sai role/origin hoặc bất kỳ đường ghi tới canonical. Chưa có backup mới hoặc kết quả restore trong lượt này.

- Định danh SQL và media mount Production đã xác nhận, inventory đối chiếu đầy đủ Catalog/Accommodation/Private Tour/CRM/users/media và mọi conflict có quyết định.
- Dry-run có danh sách tạo/cập nhật/bỏ qua cùng expected revisions; rehearsal và rollback chạy trên isolated restore. Mọi FK, ảnh cover, asset, itinerary và 22 room UUID Hyatt được đối chiếu, Hyatt vẫn Draft/Closed và chỉ đọc qua protected preview khi chưa publish.
- Sau cutover, localhost mặc định tới Shared API qua ingress được xác thực. Một bản ghi kiểm chứng đã được Owner duyệt tạo/sửa/lưu trữ qua Local Admin xuất hiện ở Admin online với cùng UUID/revision/audit event, và upload ở hai origin đi vào cùng kho. Draft và feature flags giữ hệ thống ở phạm vi demo, không kích hoạt kinh doanh công khai. Xác minh từ chối origin/role sai, không có browser DB secrets, không có công tắc nguồn dữ liệu và deploy code giữ nguyên dữ liệu canonical.
- Kiểm thử Private Tour, Accommodation, Pricing, CRM, Leads, Admin/RBAC/CSRF, Notification/SSE, Consultation, Marketplace, Hyatt VI/KO và upload/download; kiểm negative cases cho test safeguards và job ownership. Xác nhận zero mất dữ liệu và mọi drift đã giải thích trước khi nghiệm thu.

### Kết quả xác minh trực tiếp G0

**G0_READY_FOR_REVIEW.** Đường SSH đã dùng được qua Windows SSH agent khi chạy với quyền được duyệt. Host key pinned khớp, identity deploy hiện có được server chấp nhận. Phiên sandbox thường kết nối được nhưng không truy cập được agent để ký. Audit VPS chỉ chạy metadata Docker và SQL `BEGIN … READ ONLY`. Lượt thu thập payload rộng đã bị auto-review từ chối vì phạm vi dữ liệu vượt mức cần thiết; không chạy lượt đó. Audit thành công dùng số đếm, digest migration và cờ đối chiếu theo hàng Local, giữ dữ liệu Production ở server.

| Phạm vi | Bằng chứng trực tiếp |
|---|---|
| VPS và worker | Một container Compose `superez-api/api` đang chạy image `superez-api:20261204-150614-d7debe2`, một process chính. Flags Admin, Admin Leads, Notifications và Catalog bật; public Lead Intake tắt. Log của đúng container có 1 marker worker started, 0 stopped. Không kiểm kê các scheduler ngoài deployment này. |
| Supabase và schema | Kết nối server-side tới pooler `aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres`, PostgreSQL 17.12, TLS `verify-full`, system ID `7709921036448056681`. Ba schema `superez_admin`, `superez_catalog`, `superez_leads`. Tách biệt Local system ID `7713212690896838592`. |
| Migrations | Production **001–025**, 25/25 checksum khớp SQL trong image đang chạy. SHA-256 chuỗi `name:checksum` theo thứ tự migration là `6d3af485639834e7c92bce1982761cf438b1e05992658df8407e5175082cde9f`, trùng 25 migration đầu của Local DB. Local có thêm 026/027; bảng phòng chưa tồn tại trên Production. |
| Media | Effective mount `/opt/superez/media` → `/var/lib/superez/media`, RW cho API. Có 3 asset DB, 3 original và 3 display, 117 liên kết media tổng. Role API thấy 105 liên kết và 27 sản phẩm qua quyền runtime, nên số 27 không phải tổng inventory trên owner snapshot. |
| Inventory có xác thực | 39 sản phẩm gồm 27 non-illustrative published và 12 illustrative. Nhóm 12 gồm 10 published, 1 draft, 1 archived. Có 0 leads, 1 employee, 1 pricing, 1 itinerary, 57 related links. Chỉ xuất aggregate CRM/nhân viên. |

**Đối chiếu 70/70 UUID Local với 39/39 hồ sơ online.** Có 39 UUID chung, 31 chỉ Local, 0 chỉ online, 0 slug trùng khác UUID, 0 đổi slug hoặc publication ở 39 UUID chung. 27 hồ sơ nghiệp vụ chung khớp revision/illustrative. Cả 12 demo chung lệch revision, 10 trong số đó Local đã bỏ cờ illustrative. Giữ trạng thái ẩn của demo online và loại toàn bộ 12 demo khỏi đề xuất nhập theo provenance. Việc gỡ demo đang có trên canonical cần manifest riêng được duyệt ở cùng đợt, kiểm cả related links, placement và rollback. Không suy từ số lượng quan hệ bằng nhau rằng payload nội bộ giống hệt. Lệch `V` là source review chưa có hoặc khác số hàng ở online, cần review nghiệp vụ riêng trước khi nhập metadata.

**Hyatt.** Production owner snapshot trả 0 theo UUID, 0 theo slug chính xác và 0 slug chứa Hyatt. Local giữ revision 43 Draft/Closed, 1 profile, 22 room UUID, 42 audit event, 9 content blocks, 17 product-media links, 3 placements, 0 related edges đi/về. Digest SHA-256 của mảng UUID phòng đã sắp xếp là `69700acf9014d7a0687950714ea1530352171b995ad64b0e4de5435af7da3cb3`. Đã tìm 25 asset keys phân biệt trong media links và nội dung/profile/phòng, đủ file original/display trên Local. G1 phải đối chiếu byte-level, quyền sử dụng ảnh và toàn bộ quan hệ sau isolated restore trước khi tạo import transaction.

#### Consolidation manifest G0 để review

Đây là manifest phân loại, chưa phải lệnh import. Mỗi hàng là định danh Local đã kiểm, cột lệch đối chiếu theo UUID. `C` content, `M` media links, `D` destinations, `S` styles, `P` placements, `R` related, `G` pricing, `I` itinerary, `V` source review. Ký hiệu thể hiện chênh lệch **số hàng** trên bảng quan hệ. `KEEP_ONLINE` giữ bản online, đưa lệch quan hệ vào G1. `REVIEW_IMPORT` cần Owner duyệt nguồn gốc, nội dung, quyền media và publication. `REVIEW_HISTORY` giữ snapshot, mặc định không đưa archived/unpublished vào batch. `PRESERVE_HYATT` đưa dependency graph vào rehearsal, giữ Draft/Closed, UUID và liên kết. `EXCLUDE_DEMO` loại khỏi import.

| Slug Local | UUID | Revision / publication Local | Online theo UUID | Lệch | Quyết định đề xuất |
|---|---|---|---|---|---|
| `acc-01-blue-ocean-private-villa` | `a006544e-f804-4070-99f0-3835d8188ee0` | 2 / draft | Vắng | — | REVIEW_IMPORT |
| `acc-01-golden-river-hotel` | `19066045-3420-45db-a542-0bdbf9c26c1c` | 19 / published | Vắng | — | REVIEW_IMPORT |
| `acc-01-heritage-garden-homestay` | `369cac81-f359-4794-b67c-102aa7b55f9e` | 2 / draft | Vắng | — | REVIEW_IMPORT |
| `acc-01-ocean-pearl-beach-resort` | `1c413b75-30a6-499e-ad76-31e78567be02` | 8 / published | Vắng | — | REVIEW_IMPORT |
| `acc-01-sunrise-serviced-apartment` | `40ba18b4-5ebc-4b10-ac80-b5887a385eaa` | 2 / draft | Vắng | — | REVIEW_IMPORT |
| `acc-audit-01-hyatt-regency-danang` | `d0accea5-0e38-46b6-bae3-53205d61f02c` | 43 / draft | Vắng | — | PRESERVE_HYATT |
| `da-nang-airport-fast-track-assistance` | `a3681d34-7962-5448-a9d6-cdbe0297c776` | 2 / published | Có | V | KEEP_ONLINE |
| `da-nang-ba-na-hills-private-day-tour` | `539c680f-7db5-5920-a9bd-d32ef3e6e210` | 1 / draft | Vắng | — | REVIEW_IMPORT |
| `da-nang-coastal-seafood-dining-voucher` | `b8d223f8-925f-54d6-ab18-a0f5c539670f` | 2 / published | Có | V | KEEP_ONLINE |
| `da-nang-hoi-an-evening-private-tour` | `c2c1eac0-c81d-5ea9-add1-fce03c98ce0b` | 1 / draft | Vắng | — | REVIEW_IMPORT |
| `da-nang-hue-imperial-heritage-day-tour` | `05e24813-6465-5012-ad85-013449164c54` | 1 / draft | Vắng | — | REVIEW_IMPORT |
| `da-nang-korean-speaking-local-guide` | `391e88dd-d3b1-5577-a615-1c47bf59f352` | 2 / published | Có | V | KEEP_ONLINE |
| `da-nang-last-day-checkout-healing-tour` | `c33a4059-69c9-527e-ae3d-8f6a956ce42e` | 1 / draft | Vắng | — | REVIEW_IMPORT |
| `da-nang-major-attraction-ticket-pass` | `f07c56dc-f04b-5b9a-a168-e0bae21841ad` | 2 / published | Có | V | KEEP_ONLINE |
| `da-nang-morning-arrival-private-tour` | `a9ba619a-ded5-5b63-ad97-68a00d719609` | 1 / draft | Vắng | — | REVIEW_IMPORT |
| `da-nang-private-airport-transfer` | `4281d584-c3ea-5c5b-a782-5dc45a1f026f` | 2 / published | Có | V | KEEP_ONLINE |
| `da-nang-private-family-journey-3n4d` | `e2aa77e6-49e5-54e3-adba-4e62496ff986` | 1 / draft | Vắng | — | REVIEW_IMPORT |
| `da-nang-private-golf-leisure-3n4d` | `df2539d2-37d6-55dc-a9da-cead792a2827` | 1 / draft | Vắng | — | REVIEW_IMPORT |
| `da-nang-private-honeymoon-couples-4n5d` | `e9e1019f-b82f-58f5-a137-d7b550d71c62` | 1 / draft | Vắng | — | REVIEW_IMPORT |
| `da-nang-private-pool-villa-4n5d` | `cc204cbd-793e-57ff-ab89-65a64f6f9491` | 1 / draft | Vắng | — | REVIEW_IMPORT |
| `da-nang-wellness-aroma-spa-voucher` | `8ce98df7-73b0-5081-a4fb-26895947e506` | 2 / published | Có | V | KEEP_ONLINE |
| `shop03-demo-accommodation` | `00f7e3bf-c1e8-53e2-ac85-6c303b6a6eaa` | 3 / published | Có | rev; illustrative; V | EXCLUDE_DEMO |
| `shop03-demo-archived` | `b41874d7-4f10-516e-ae36-72114c788308` | 1 / archived | Có | rev | EXCLUDE_DEMO |
| `shop03-demo-attraction-tickets` | `10c24ec0-7f29-5de0-ac7a-89b37314c4dd` | 3 / published | Có | rev; illustrative; V | EXCLUDE_DEMO |
| `shop03-demo-cruises` | `680ebe40-61bc-5d04-a7da-b67b90554fa0` | 3 / published | Có | rev; illustrative; V | EXCLUDE_DEMO |
| `shop03-demo-dining` | `ffac3fad-659d-5b68-a5f2-3fdae748e07d` | 3 / published | Có | rev; illustrative; V | EXCLUDE_DEMO |
| `shop03-demo-draft` | `366402f1-4b28-5f39-aafe-f0e4c49f4b0f` | 1 / draft | Có | rev | EXCLUDE_DEMO |
| `shop03-demo-experiences` | `9e8709b2-2379-5ee4-aa67-849f899312a6` | 3 / published | Có | rev; illustrative; V | EXCLUDE_DEMO |
| `shop03-demo-golf` | `58076e32-ae84-5c72-ad55-96ef94999c0b` | 3 / published | Có | rev; illustrative; V | EXCLUDE_DEMO |
| `shop03-demo-local-guides` | `e5ef7907-9021-5d3c-a2bc-6ab1e3f10a5f` | 3 / published | Có | rev; illustrative; V | EXCLUDE_DEMO |
| `shop03-demo-private-tours` | `f4d9f319-049c-5427-adaa-25ba49cfdcac` | 16 / published | Có | rev; illustrative; C, M, D, S, R, G, V | EXCLUDE_DEMO |
| `shop03-demo-private-transport` | `7531dd56-f98e-5c7d-a62e-66a6a4b5e7c5` | 3 / published | Có | rev; illustrative; V | EXCLUDE_DEMO |
| `shop03-demo-spa-wellness` | `42d264d9-148d-52dd-acb8-426a103fb561` | 3 / published | Có | rev; illustrative; V | EXCLUDE_DEMO |
| `sig-tour-discovery-hanoi-ninhbinh` | `c1894bd7-6edb-582a-a64a-bb62e8a17910` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-discovery-hue-imperial` | `29e1f7a1-8195-5e12-a1b9-6951154db8c5` | 5 / published | Có | R, V | KEEP_ONLINE |
| `sig-tour-discovery-saigon-mekong` | `b9d98ebe-f052-59ff-a802-3ec1fb00186a` | 5 / published | Có | R, V | KEEP_ONLINE |
| `sig-tour-discovery-sapa-highland` | `f31b9f4c-3d92-598c-ab70-f70a794f7067` | 5 / published | Có | R, V | KEEP_ONLINE |
| `sig-tour-family-danang-banahills` | `6146130e-1456-50f7-a5ad-8d43d7c2960a` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-family-nhatrang-beach` | `a7218307-278e-5785-aa8b-c3e189ff7fab` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-family-phuquoc-resort` | `455491c0-e76f-55a3-a97c-b34a64062cde` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-golf-danang-championship` | `c611eed5-3bbb-5917-a374-8fa1a004061d` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-golf-hanoi-halong` | `4a802e35-a43f-5997-aa7e-6e60f0633a21` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-golf-nhatrang-dalat` | `27c944de-a606-55c0-a450-8f5771d62143` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-golf-saigon-phuquoc` | `8ad1f220-6d32-54e5-ac57-1c5a617551d4` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-honeymoon-dalat-pine` | `2445f3b3-6868-50f3-a8b1-d634f8921551` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-honeymoon-danang-hoian` | `b937e417-8429-5c94-a92c-309c3b31aa59` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-honeymoon-phuquoc-sunset` | `cc8bc6a9-0efb-5a5b-a689-1761383203d9` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-honeymoon-sapa-clouds` | `292e90f1-6979-552b-a683-fa0fbeefcce6` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-luxury-danang-poolvilla` | `48929e01-328c-5bd4-adfd-2761889b4381` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-luxury-halong-yacht` | `091762be-0230-527c-afb1-0aa82cde58cb` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-luxury-nhatrang-bay` | `49faa809-4c2e-5240-aff3-7d4e519cc949` | 5 / published | Có | V | KEEP_ONLINE |
| `sig-tour-luxury-phuquoc-island` | `df0f01ce-5552-582b-ac1e-310cde9ec49c` | 5 / published | Có | V | KEEP_ONLINE |
| `tour-2a3e4388-0b5b-492e-9b43-707036ac18a7` | `2a3e4388-0b5b-492e-9b43-707036ac18a7` | 10 / unpublished | Vắng | — | REVIEW_HISTORY |
| `tour-4b5a650d-b2bd-45e7-8196-113be22bed3f` | `4b5a650d-b2bd-45e7-8196-113be22bed3f` | 36 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-71fd6dd1-f241-4a41-bfb1-1c090ee2c36c` | `71fd6dd1-f241-4a41-bfb1-1c090ee2c36c` | 6 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-96f16996-1ed8-40f7-816d-75154af1e34a` | `96f16996-1ed8-40f7-816d-75154af1e34a` | 5 / unpublished | Vắng | — | REVIEW_HISTORY |
| `tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d` | `7b4d34bf-d926-5906-a864-e9ab9240e84f` | 53 / published | Có | — | KEEP_ONLINE |
| `tour-synthetic-editor-ui-verification-083991d329f67ae02be88f79` | `083991d3-29f6-5ae0-abe8-8f7980e1a848` | 6 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-editor-ui-verification-48d2f7a177b1aef3ca9bb509` | `48d2f7a1-77b1-5ef3-aa9b-b5092a2e9f41` | 4 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-editor-ui-verification-4eaf5cc910896dbf7c606ae0` | `4eaf5cc9-1089-5dbf-ac60-6ae0fc69a4d3` | 4 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-editor-ui-verification-9b4760f23af8dd57d449a206` | `9b4760f2-3af8-5d57-a449-a2069571d24b` | 4 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-intro-regression-13cb721e437857cbbf7c9e42` | `13cb721e-4378-57cb-af7c-9e4221dfd3e9` | 5 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-intro-regression-673e7441db8bb904336dee6f` | `673e7441-db8b-5904-a36d-ee6f651808f3` | 2 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-intro-regression-a01fc2c76c343df664ed3d64` | `a01fc2c7-6c34-5df6-a4ed-3d64d235b307` | 2 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-intro-regression-cd42493e999a20ac21eb02b7` | `cd42493e-999a-50ac-a1eb-02b7bf1812bb` | 9 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-nghiem-thu-v1-da-nang-mot-ngay-05777dedeff0756c50c80481` | `05777ded-eff0-556c-a0c8-0481b14b1d47` | 10 / unpublished | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-style-sync-vi-2f9d084acce0fd5a8edf2e66` | `2f9d084a-cce0-5d5a-aedf-2e666b427f23` | 7 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-style-sync-vi-d7057c170ec8b3a4f03d7cce` | `d7057c17-0ec8-53a4-a03d-7ccee5e493de` | 7 / archived | Vắng | — | REVIEW_HISTORY |
| `tour-synthetic-style-sync-vi-f9506b74f65b3c8914e21824` | `f9506b74-f65b-5c89-a4e2-18246f9786b3` | 7 / archived | Vắng | — | REVIEW_HISTORY |
| `vietnam-travel-data-esim` | `2c2b3365-22aa-5505-a980-7ada4546eed8` | 2 / published | Có | V | KEEP_ONLINE |

ADMIN_LEAD review G0 để mở G1. Điều kiện vào rehearsal là snapshot DB/media nhất quán và bản phục hồi được duyệt. Trước cutover, khóa manifest với expected Production revision/digest, field-level decisions và dependency/media checks đầy đủ. Chưa chạy backup mới, restore, migration, import hay đổi runtime.

### G1 · Backup và isolated rehearsal

**G1_CLOSED** · 2026-12-06 · ADMIN_LEAD và WEB_LEAD xác nhận Cross-Lead Acceptance. Evidence G1 ở mục final integration & recovery. **G2_READY_FOR_FINAL_REVIEW · G3/G4 LOCKED · Production Business Launch NO-GO.** Các thử nghiệm đã thực hiện giữ nguyên kiến trúc mục tiêu. Mục này cập nhật checkpoint G0 lịch sử ở trên.

#### Backup, restore và migration

| Bằng chứng | Production snapshot | Local snapshot |
|---|---|---|
| Backup ID và phạm vi | `data-unification-g1-gDZFT7R2` dưới `/opt/superez/backups`, thư mục 0700 trên VPS. Ba schema PostgreSQL và original/display. DB read-only. | `data-unification-g1-1b6dda9ba14342a68bfc3b97bd7e91dc` dưới `.local`, ACL riêng. Ba schema và 90 file media. |
| Kích thước / SHA-256 DB | 206.669 B / `b50fcd46abd6a33bb5124fd1f452686c086c060824a2082f88742022e35bba45` | 307.872 B / `dc360b22767c10b8de19436958268fb555f96464ed6df0e4d04793ef606f57e7` |
| Kích thước / SHA-256 media | 2.088.960 B / `01ec88fb29b40ab2ab272f04353f18e4a373299e7d54500c1f35973ee9870f58` | 14.887.936 B / `22ebbd318f719f4fb83031f652dd6dd42b720a3635da6e248f21bd4518c6c205` |
| Cửa sổ quan sát / thời gian restore | Backup 03:40:47–03:40:55 UTC, **8 giây**. Restore thử **5 giây**. Manifest SHA-256 6 file media trước/sau backup trùng, 6 file restore kiểm lại đạt. | Backup bắt đầu 03:41:00.927 UTC, khoảng **1 giây**. Restore thử **3 giây**. Sau restore, 90/90 file khớp hash với nguồn Local tại lần kiểm tra. |

RTO đo ở đây là thời gian phục hồi DB và media vào đích rehearsal. Chưa đo RTO toàn dịch vụ. Điểm phục hồi là snapshot giao dịch của `pg_dump` trong cửa sổ ghi trên; media được đối chiếu bằng manifest trước/sau cửa sổ. Chưa đo RPO end-to-end dưới tải ghi và chưa xác minh checkpoint atomic chung giữa DB và media. Backup lúc cutover cần khóa ghi phạm vi đã duyệt và đối chiếu lại manifest tại cửa sổ đó.

- Production restore ở VPS trong container PostgreSQL 17 riêng, `network=none`, không publish cổng hoặc chạy API/worker trên bản restore. System ID rehearsal `7716031129782657067` khác canonical. Đã phục hồi 39 sản phẩm, 3 asset DB, 1 employee, 0 lead và 25 migration. Bản Production dump ở lại VPS. Container rehearsal đã dừng sau kiểm thử; API online giữ image hiện hành và vẫn chạy.
- Local restore vào cluster riêng loopback `55435`, system ID `7716031233952126252`, xác nhận 70 sản phẩm, 27 migration và 22 phòng Hyatt. Cluster rehearsal chỉ bật khi cần kiểm tra. Production dump có 139 mục ACL, Local có 128. Các restore dùng `--no-owner --no-acl` để cô lập quyền; đã thử mô hình least-privilege bằng role giả lập. Chưa xác minh restore đầy đủ grant/owner thật với buổi diễn tập tài khoản triển khai.
- Áp 026/027 trên đúng Production restore sau khi kiểm system ID và network. Sau apply có 27 migration, 2 bảng Accommodation bật RLS, 7 constraints, trong đó có 2 FK. Digest 39 sản phẩm trước/sau migration khớp. Kiểm role không có quyền ghi phòng, không có quyền vào schema CRM, có thể đọc 22 phòng qua RLS khi được cấp quyền, và Hyatt Draft không xuất hiện trong view public. Source SQL dùng trong rehearsal là đúng hai file migration đang version; không có DDL trên Production thật.

#### Final Proposed Manifest và dry-run

| Nhóm G0 | Kết quả rehearsal / quyết định đề xuất |
|---|---|
| **27 KEEP_ONLINE** | Giữ bản online. So field-level toàn bộ Public PDP DTO theo từng UUID sau khi chuẩn hóa thứ tự key: 27/27 khớp. Khác biệt endpoint related và các cờ/số hàng nội bộ ở bảng G0 vẫn cần xử lý theo quyền sở hữu Production. Không kết luận payload private giống nhau. |
| **14 REVIEW_IMPORT** | Gồm 5 Accommodation và 9 Private Tour. 14/14 có tên và overview KO/VI, nhãn giá và media links; 9 tour có source-review row, 0/14 có cấu hình Private Tour pricing; 5 Accommodation chưa có source-review row theo bảng chung. Số đếm không chứng minh giá đã duyệt hoặc quyền ảnh. Tạm giữ 14/14 ngoài batch tới khi Owner xác nhận provenance, pricing, media rights và dependency từng hồ sơ. |
| **1 PRESERVE_HYATT** | Dry-run trong transaction rồi rollback đạt. Apply vào Production clone đạt, so sánh typed payload theo từng bảng và undo chọn lọc đạt. Giữ UUID, revision 43, Draft/Closed, 22 phòng, 1 profile, 9 content blocks, 17 product-media links, 3 placements, 42 audit revisions và 25 asset keys. Đã stage đủ 50 file original/display và kiểm SHA-256 bundle. Actor của audit/media được ánh xạ chỉ trong rehearsal để thỏa FK. Backup Local giữ actor gốc; cần phê duyệt mapping/provenance trước cutover. Hyatt không public. |
| **16 REVIEW_HISTORY** | Giữ trong backup. Không đưa archived/unpublished hoặc synthetic vào apply. |
| **12 EXCLUDE_DEMO** | Rehearsal xác nhận 12 demo online, mô phỏng archive 11 bản chưa archive, gỡ 3 related links và 12 placements trong transaction. Public vẫn 27. Rollback trả lại 39 products, 57 related links và 3 media assets. Không xóa dữ liệu ngoài clone. |

Không nhập Local Leads, CRM records, test users, session hay outbox. Chưa phê duyệt quyền phát hành ảnh hoặc promotion dữ liệu. Các restore và undo không đụng Production API database/runtime/media.

#### Kết nối, security và regression

- Probe HTTPS thực ở `https://localhost:24443` dùng CA tạm được client kiểm, API guard hiện hành và DB disposable riêng. PASS exact Origin từ chối origin khác, thiếu CSRF bị từ chối, anonymous 401, login/session hợp lệ, cookie Secure/HttpOnly/SameSite Strict/host-only, upstream tắt trả 503. Probe chỉ có cùng origin loopback, chưa phải controlled remote ingress end-to-end với hai frontend. Không đổi launcher hoặc cài CA vào máy.
- Catalog/PostgreSQL/Lead Management integration **7/7**, có auth/RBAC, synthetic intake, idempotency, outbox, SSE, Catalog/Marketplace DTO và guards. Chạy test bằng runner có teardown sau PASS; không trỏ test runner sang canonical.
- Playwright synthetic **5/6**. PASS tạo/lưu/archive Tour Draft, Notification/SSE cùng Customer Consultation từ Hà Nội, Admin/Consultant CRM, chọn điểm đến và lưu pricing. Tour Media vẫn FAIL ở thứ tự ảnh/video trong Public DTO sau publish/reload. Không nới assertion. Trao đổi lại contract thứ tự và chạy lại test.
- Đọc DTO từ Local clone ở chế độ SQL read-only xác nhận tên Hyatt KO/VI và 22 phòng. Chrome/Vite trên cổng riêng render cả VI và KO, 0 uncaught page errors, có 18 phản hồi media từ bản restore và hiển thị luồng 401 với fixture. Renderer dùng fixture phiên qua ingress cục bộ; kiểm auth thật ở probe HTTPS riêng. RLS/no public Draft chứng minh bằng SQL trên Production clone.
- API Production vẫn do deployment hiện tại sở hữu worker. Kiểm tên systemd timer và tên file cron có chữ `superez` trên VPS thấy 0; chưa kiểm kê được scheduler bên ngoài VPS hoặc job có tên khác. Worker synthetic của E2E thuộc DB disposable, Production clone không chạy worker.

#### Cutover và rollback và mục cần duyệt

1. **ADMIN_LEAD và Product Owner** đối chiếu từng hồ sơ theo PO-D01–D05 ở phần quyết định bên dưới. Chỉ trình riêng các quyền media, ngoại lệ và actor mapping chưa giải quyết. Chưa cấp quyền xử lý dữ liệu ở G2/G3.
2. **ADMIN_LEAD và WEB_LEAD** chốt hợp đồng mixed media và chọn disposable HTTPS ingress chạy qua hai frontend tới cùng API. Chạy e2e với exact origin/CSRF/session, negative cases, upload/download, protected media, SSE và readiness fail-closed. Launcher mặc định chỉ chuyển sau khi môi trường rehearsal vượt tiêu chí này.
3. Khi được duyệt riêng, freeze ghi Catalog trong scope, chụp lại backup/checksum nhất quán, so expected revisions, áp migration bằng runbook riêng và stage file trước khi áp manifest. Verify Hyatt Draft/Closed, UUIDs, RLS, FK, 27 KEEP_ONLINE và dữ liệu mới. Ghi điểm phục hồi và số đo RTO/RPO đã duyệt trước khi bật ingress. Rollback bằng tắt ingress, undo batch có guard revision và giữ mọi ghi sau cutover. Restore toàn bộ chỉ theo runbook sự cố có phê duyệt.

#### G1 remediation · 2026-12-06

Chỉ kiểm tra các mục còn mở. **G2/G3 LOCKED · Production Business Launch NO-GO.**

**Mixed Media.** `product_media.position` đã dùng một trục vị trí theo sản phẩm. Projection public dùng `ORDER BY m.position`. Admin V1 hiện gửi ảnh mới qua `attachAssetIds` và `galleryOrder`, video mới qua `addVideos`. Khi lưu hai batch trong cùng PATCH, code cũ gắn video trước ảnh dù regression UI thêm ảnh trước. Kết quả sai thứ tự đã được lưu từ Admin API. Bản sửa giữ nguyên schema và payload V1, giữ các slot đã có, gắn ảnh mới trước video mới trong cùng payload legacy và tính cả video mới trong kiểm tra giới hạn media. Không sort theo media type trong Public API. Assertion thứ tự cũ được giữ. Targeted Playwright Tour Media đạt 1/1 sau sửa và đạt 1/1 khi bổ sung kiểm sau unpublish/republish; API typecheck đạt. Các test chạy trên PostgreSQL và media disposable.

Quy tắc ordered gallery tổng quát vẫn cần WEB_LEAD review. Admin hiện reorder ảnh và video trong hai tập riêng, không biểu diễn được mọi thứ tự xen kẽ trong một lần save. Customer `ProductMediaGallery` hiện đưa cover lên đầu danh sách hiển thị nếu hợp lệ. Cần thống nhất cách tách hero cover khỏi album order, cách nhận một chuỗi ID có thể chứa cả ảnh/video, tương thích với payload legacy và bảo toàn thứ tự qua media filtering. Không sửa shared contract, Customer renderer hoặc vùng ACC-WEB-03/04/05 ở lượt này.

**Controlled ingress.** Probe HTTPS dùng hai origin loopback riêng (`localhost:24443` và `127.0.0.1:24444`), CA tạm được client kiểm, cùng API và DB synthetic. Readiness đạt ở hai phía, upstream tắt thì cả hai trả 503; origin Admin thứ nhất đạt login/CSRF/session và cookie Secure/HttpOnly/SameSite Strict/host-only. Origin thứ hai bị từ chối chính xác với 403. Guard hiện tại có một `ADMIN_ORIGIN` cho mỗi API. Kết quả này chưa đạt end-to-end Admin hai origin. WEB_LEAD và ADMIN_LEAD cần chốt ingress cùng origin cho Admin hoặc thiết kế exact allowlist có xác thực, sau đó chạy cả hai frontend, upload/download, Protected Preview KO/VI và Notification/SSE dưới đường ingress đó. Không rewrite Origin, dùng wildcard hoặc làm yếu guard để đổi kết quả.

**Ownership/grants.** Restore thêm vào DB `g1_ownership` bên trong container rehearsal `network=none`, gồm owner và ACL trong archive. Ba role phụ thuộc được tái tạo dạng NOLOGIN; 29 bảng thuộc migrator. Runtime đọc được 27 mục public, có SELECT trên published view và không có CREATE trên schema Catalog, không đọc `lead_private`, không bypass RLS. Role Leads không đọc `employees.password_hash`. Restore owner/ACL mất 2 giây. Đã khởi động API image hiện hành trên DB clone và media mount chỉ đọc trong cùng network namespace cô lập, tắt worker/Lead Intake. Readiness và Public Catalog trả 200, 27 sản phẩm, backend recovery 6 giây. Số này chưa gồm phục hồi Nginx, hai frontend và phiên Admin. DB/media cutover vẫn cần khóa ghi theo scope, kiểm hash/điểm phục hồi chung và đo RTO/RPO trong diễn tập toàn đường truy cập.

**Product Owner Decision Sheet · 14 REVIEW_IMPORT.** Các giá là quan sát Local, không phải giá đã được duyệt cho canonical. UUID/revision từ manifest G0 giữ làm khóa đối chiếu. Dữ liệu phụ thuộc ghi số hiện diện, cần đối chiếu lại ownership và media rights khi duyệt.

| Tên và slug | Loại | Provenance | Pricing | Media rights | Dependencies | Publication đề xuất |
|---|---|---|---|---|---|---|
| Blue Ocean Private Villa · `acc-01-blue-ocean-private-villa` | Lưu trú | Hồ sơ mẫu ACC-01 ở Local; quyền và nguồn cần xác nhận | Báo giá theo yêu cầu · chưa duyệt cho batch | 2 liên kết; quyền chưa xác minh | 1 profile, 1 phòng, 4 mục nội dung | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Golden River Hotel · `acc-01-golden-river-hotel` | Lưu trú | Hồ sơ mẫu ACC-01 ở Local; quyền và nguồn cần xác nhận | Giá từ 90.000 KRW ở Local · chưa duyệt cho batch | 4 liên kết; quyền chưa xác minh | 1 profile, 4 phòng, 4 mục nội dung | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Heritage Garden Homestay · `acc-01-heritage-garden-homestay` | Lưu trú | Hồ sơ mẫu ACC-01 ở Local; quyền và nguồn cần xác nhận | Giá từ 55.000 KRW ở Local · chưa duyệt cho batch | 2 liên kết; quyền chưa xác minh | 1 profile, 3 phòng, 4 mục nội dung | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Ocean Pearl Beach Resort · `acc-01-ocean-pearl-beach-resort` | Lưu trú | Hồ sơ mẫu ACC-01 ở Local; quyền và nguồn cần xác nhận | Giá từ 150.000 KRW ở Local · chưa duyệt cho batch | 2 liên kết; quyền chưa xác minh | 1 profile, 4 phòng, 4 mục nội dung | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Sunrise Serviced Apartment · `acc-01-sunrise-serviced-apartment` | Lưu trú | Hồ sơ mẫu ACC-01 ở Local; quyền và nguồn cần xác nhận | Báo giá theo yêu cầu · chưa duyệt cho batch | 2 liên kết; quyền chưa xác minh | 1 profile, 4 phòng, 4 mục nội dung | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Tour Riêng Bà Nà Hills & Cầu Vàng Trong Ngày · `da-nang-ba-na-hills-private-day-tour` | Tour riêng | Local Draft, có 1 source-review row; chờ xác nhận nhà cung cấp | Báo giá theo yêu cầu · chưa duyệt cho batch | 1 liên kết; quyền chưa xác minh | 7 mục nội dung, chưa có pricing/itinerary có cấu trúc | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Tour Riêng Nửa Ngày Phố Cổ Hội An Đêm Đèn Lồng · `da-nang-hoi-an-evening-private-tour` | Tour riêng | Local Draft, có 1 source-review row; chờ xác nhận nhà cung cấp | Báo giá theo yêu cầu · chưa duyệt cho batch | 1 liên kết; quyền chưa xác minh | 7 mục nội dung, chưa có pricing/itinerary có cấu trúc | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Tour Riêng Cố Đô Huế Trong Ngày Từ Đà Nẵng · `da-nang-hue-imperial-heritage-day-tour` | Tour riêng | Local Draft, có 1 source-review row; chờ xác nhận nhà cung cấp | Báo giá theo yêu cầu · chưa duyệt cho batch | 1 liên kết; quyền chưa xác minh | 8 mục nội dung, chưa có pricing/itinerary có cấu trúc | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Tour Ngày Cuối Trả Phòng, Thư Giãn Spa & Tiễn Sân Bay · `da-nang-last-day-checkout-healing-tour` | Tour riêng | Local Draft, có 1 source-review row; chờ xác nhận nhà cung cấp | Báo giá theo yêu cầu · chưa duyệt cho batch | 1 liên kết; quyền chưa xác minh | 7 mục nội dung, chưa có pricing/itinerary có cấu trúc | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Tour Sáng Đón Sân Bay & Khám Phá Đà Nẵng · `da-nang-morning-arrival-private-tour` | Tour riêng | Local Draft, có 1 source-review row; chờ xác nhận nhà cung cấp | Báo giá theo yêu cầu · chưa duyệt cho batch | 1 liên kết; quyền chưa xác minh | 6 mục nội dung, chưa có pricing/itinerary có cấu trúc | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Gói Du Lịch Gia Đình Đà Nẵng Riêng Tư · `da-nang-private-family-journey-3n4d` | Tour riêng | Local Draft, có 1 source-review row; chờ xác nhận nhà cung cấp | Báo giá theo yêu cầu · chưa duyệt cho batch | 1 liên kết; quyền chưa xác minh | 8 mục nội dung, chưa có pricing/itinerary có cấu trúc | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Tour Golf & Nghỉ Dưỡng Đà Nẵng Riêng Tư · `da-nang-private-golf-leisure-3n4d` | Tour riêng | Local Draft, có 1 source-review row; chờ xác nhận nhà cung cấp | Báo giá theo yêu cầu · chưa duyệt cho batch | 1 liên kết; quyền chưa xác minh | 7 mục nội dung, chưa có pricing/itinerary có cấu trúc | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Hành Trình Trăng Mật & Cặp Đôi Đà Nẵng · `da-nang-private-honeymoon-couples-4n5d` | Tour riêng | Local Draft, có 1 source-review row; chờ xác nhận nhà cung cấp | Báo giá theo yêu cầu · chưa duyệt cho batch | 1 liên kết; quyền chưa xác minh | 8 mục nội dung, chưa có pricing/itinerary có cấu trúc | Draft/Closed nếu Owner duyệt; hiện **HOLD** |
| Gói Nghỉ Dưỡng Đà Nẵng Riêng Tư · `da-nang-private-pool-villa-4n5d` | Tour riêng | Local Draft, có 1 source-review row; chờ xác nhận nhà cung cấp | Báo giá theo yêu cầu · chưa duyệt cho batch | 1 liên kết; quyền chưa xác minh | 8 mục nội dung, chưa có pricing/itinerary có cấu trúc | Draft/Closed nếu Owner duyệt; hiện **HOLD** |

**Hyatt actor mapping.** Giữ UUID, revision 43, 22 Room UUID, 25 asset keys và Draft/Closed. Giữ 42 audit revisions và actor gốc trong chứng cứ nguồn được bảo vệ. Chỉ ánh xạ actor lịch sử sang account canonical khi có bằng chứng định danh do Owner duyệt. Nếu thiếu bằng chứng, giữ lịch sử trong archive với provenance nguồn, không tạo audit event giả dưới tên operator hiện tại. Khi nhập được phê duyệt, ghi riêng người thực sự thực hiện import, batch ID, timestamps và digest snapshot. Với media, nếu trường FK bắt buộc trỏ về người nhập, dùng actor nhập thật và ghi provenance gốc riêng. Mapping dùng để thỏa FK trong rehearsal trước chưa phải quyết định nhập thật.

**Điều kiện còn lại.** Owner duyệt từng hàng HOLD và quyền media/actor, chốt archive 12 demo (không hard-delete) và giữ 16 hồ sơ lịch sử trong backup. WEB_LEAD cùng ADMIN_LEAD chốt ordered gallery toàn luồng và ingress trước khi chạy lại acceptance tương ứng. Cutover vẫn cần checkpoint DB/media có freeze và diễn tập toàn dịch vụ. Không migration, import, đổi runtime/launcher, deploy hoặc xóa Local DB.

#### Quyết định Product Owner · PO-D01–D05

Đã duyệt định hướng manifest, không cần duyệt lại PO-D01–D05. **G2/G3 LOCKED · Production Cutover NOT_AUTHORIZED · Production Business Launch NO-GO.**

| Quyết định | Phân loại chính thức |
|---|---|
| **PO-D01** | Giữ nguyên 27 sản phẩm nghiệp vụ online. Không ghi đè payload, UUID, revision, publication hoặc quan hệ giữa các sản phẩm nghiệp vụ. |
| **PO-D02** | Nhập 14 REVIEW_IMPORT dưới dạng Draft nếu từng hồ sơ vượt kiểm tra provenance, giá, media và dependency. Hồ sơ chưa đạt giữ ngoài batch. |
| **PO-D03** | Nhập đầy đủ Hyatt, giữ Draft/Closed, UUID hồ sơ, revision 43, 22 Room UUID, 25 asset keys và bằng chứng audit có thể kiểm chứng. |
| **PO-D04** | Archive đủ 12 sản phẩm demo online; giữ các record và bằng chứng. Không hard-delete. |
| **PO-D05** | Giữ 16 hồ sơ lịch sử trong backup; loại khỏi batch canonical. |

**Inventory đích có điều kiện là 54** gồm 27 online giữ nguyên, 15 Draft (14 + Hyatt) và 12 Archived. Đây là số dự kiến nếu các hàng đáp ứng điều kiện, chưa phải số nghiệm thu. Với các HOLD hiện tại, không dùng 54 làm assertion cho một batch thiếu hồ sơ.

**Kiểm tra từng hồ sơ PO-D02.** Áp dụng Decision Sheet giá và số lượng room/content ở trên cùng bảng evidence dưới đây. Không thấy phê duyệt quyền media cho các hồ sơ này trong bằng chứng kiểm tra. Với 5 Lưu trú, Master Spec gọi đây là dữ liệu synthetic; cờ verified và giá bắt đầu của Golden River/Ocean Pearl trong Local không xác lập giá nghiệp vụ hoặc quyền ảnh. Với 9 Tour, source-key là provenance của fixture, không phải quyết định của nhà cung cấp. Cả 9 đang quote-only. Cần Owner xác nhận chấp nhận hồ sơ mẫu làm Draft nghiệp vụ, nhận nguồn và quyền ảnh theo hồ sơ, hoặc yêu cầu thay asset trước khi đưa vào batch. Draft/Closed là publication đề xuất cho hồ sơ vượt điều kiện. [Nguồn nhóm ACC-01](ACCOMMODATION_MASTER_SPEC.md#đối-chiếu-dữ-liệu-nghiệp-vụ-synthetic-acc-001acc-005) · [Nguồn fixture Đà Nẵng](../../apps/web/src/features/commerce/catalog/fixtures/daNangCatalog.fixtures.js)

| Hồ sơ | Revision Local | Nguồn xác minh | Media | Dependency bổ sung | Trạng thái nhập |
|---|---:|---|---|---|---|
| `acc-01-blue-ocean-private-villa` | 2 | Mẫu synthetic ACC-01; không có source-review | 2 ảnh dùng chung, file hiện diện, quyền chưa xác minh | 0 placement, 0 related; profile/phòng theo Decision Sheet | HOLD |
| `acc-01-golden-river-hotel` | 19 | Mẫu synthetic ACC-01; không có source-review | 2 ảnh dùng chung + 2 asset có đủ original/display, quyền chưa xác minh | 0 placement, 0 related; profile/phòng theo Decision Sheet | HOLD |
| `acc-01-heritage-garden-homestay` | 2 | Mẫu synthetic ACC-01; không có source-review | 2 ảnh dùng chung, file hiện diện, quyền chưa xác minh | 0 placement, 0 related; profile/phòng theo Decision Sheet | HOLD |
| `acc-01-ocean-pearl-beach-resort` | 8 | Mẫu synthetic ACC-01; không có source-review | 2 ảnh dùng chung, file hiện diện, quyền chưa xác minh | 0 placement, 0 related; profile/phòng theo Decision Sheet | HOLD |
| `acc-01-sunrise-serviced-apartment` | 2 | Mẫu synthetic ACC-01; không có source-review | 2 ảnh dùng chung, file hiện diện, quyền chưa xác minh | 0 placement, 0 related; profile/phòng theo Decision Sheet | HOLD |
| `da-nang-ba-na-hills-private-day-tour` | 1 | Fixture `da-nang:dn-day-bana-hills-private`; khóa tồn tại trong source | 1 ảnh Unsplash ngoài hệ thống, quyền chưa xác minh | 1 placement, 0 related; chưa có pricing/itinerary có cấu trúc | HOLD |
| `da-nang-hoi-an-evening-private-tour` | 1 | Fixture `da-nang:dn-day-hoian-evening-halfday`; khóa tồn tại trong source | 1 ảnh Unsplash ngoài hệ thống, quyền chưa xác minh | 1 placement, 0 related; chưa có pricing/itinerary có cấu trúc | HOLD |
| `da-nang-hue-imperial-heritage-day-tour` | 1 | Fixture `da-nang:dn-day-hue-imperial-heritage`; khóa tồn tại trong source | 1 ảnh Unsplash ngoài hệ thống, quyền chưa xác minh | 1 placement, 0 related; chưa có pricing/itinerary có cấu trúc | HOLD |
| `da-nang-last-day-checkout-healing-tour` | 1 | Fixture `da-nang:dn-day-checkout-healing-tour`; khóa tồn tại trong source | 1 ảnh Unsplash ngoài hệ thống, quyền chưa xác minh | 1 placement, 0 related; chưa có pricing/itinerary có cấu trúc | HOLD |
| `da-nang-morning-arrival-private-tour` | 1 | Fixture `da-nang:dn-day-morning-arrival-tour`; khóa tồn tại trong source | 1 ảnh Unsplash ngoài hệ thống, quyền chưa xác minh | 1 placement, 0 related; chưa có pricing/itinerary có cấu trúc | HOLD |
| `da-nang-private-family-journey-3n4d` | 1 | Fixture `da-nang:dn-pkg-family-3gen-3n4d`; khóa tồn tại trong source | 1 ảnh Unsplash ngoài hệ thống, quyền chưa xác minh | 1 placement, 0 related; chưa có pricing/itinerary có cấu trúc | HOLD |
| `da-nang-private-golf-leisure-3n4d` | 1 | Fixture `da-nang:dn-pkg-golf-leisure-3n4d`; khóa tồn tại trong source | 1 ảnh Unsplash ngoài hệ thống, quyền chưa xác minh | 1 placement, 0 related; chưa có pricing/itinerary có cấu trúc | HOLD |
| `da-nang-private-honeymoon-couples-4n5d` | 1 | Fixture `da-nang:dn-pkg-honeymoon-couples-4n5d`; khóa tồn tại trong source | 1 ảnh Unsplash ngoài hệ thống, quyền chưa xác minh | 1 placement, 0 related; chưa có pricing/itinerary có cấu trúc | HOLD |
| `da-nang-private-pool-villa-4n5d` | 1 | Fixture `da-nang:dn-pkg-pool-villa-4n5d`; khóa tồn tại trong source | 1 ảnh Unsplash ngoài hệ thống, quyền chưa xác minh | 1 placement, 0 related; chưa có pricing/itinerary có cấu trúc | HOLD |

**Ngoại lệ PO-D03 · provenance actor.** Đọc lại Hyatt Local xác nhận revision 43, Draft/Closed, 22 UUID có digest trùng với G0 và 25 asset keys. Có 42 audit records từ revision 1 đến 43, thiếu audit row tại **revision 11**. Tập actor của audit và 25 asset keys quy về một UUID Local. Đối chiếu fingerprint UUID với roster của bản restore online cho **0 khớp**. Đề xuất giữ archive audit nguyên bản bằng snapshot có hash, giữ khoảng trống revision 11, và dùng audit event mới cho đúng actor thật thực hiện import. Nếu lược đồ đích bắt buộc actor FK cho media, dùng actor thật của thao tác nhập và provenance gốc kèm batch riêng khi Owner chấp nhận. Cần quyết định cho trường hợp không có canonical identity: duyệt giữ audit lịch sử trong archive hay cung cấp ánh xạ danh tính có bằng chứng. Không gán 42 hành động lịch sử cho actor mới.

**Xác minh PO-D04.** Rehearsal lặp lại chỉ phần archive trên bản restore ownership, network=none, trong transaction rollback. Xác nhận scope 12 demo, archive 11 mục chưa archive, bỏ 12 placements và 3 related edges. Không có edge đi từ nghiệp vụ tới demo hoặc chiều ngược lại. Payload JSONB của 27 record nghiệp vụ, toàn bộ public projection, placements và related edges giữa sản phẩm nghiệp vụ đều khớp trước/sau. Public vẫn 27. Rollback trả 39 products và 57 related links. Không thay đổi canonical.

**G1 còn mở.** Restore ownership/grants và backend smoke của bản restore đã đạt ở lượt remediation, không lặp restore toàn bộ. Bản sửa mixed-media legacy và E2E publish/unpublish giữ kết quả PASS; phần ordered gallery cho phép kéo xen kẽ và cover độc lập vẫn cần WEB_AGENT/WEB_LEAD nhận handoff trước khi đổi contract/renderer. Probe hai HTTPS origin chứng minh Admin origin thứ hai bị từ chối với guard hiện tại. Cần WEB_AGENT/WEB_LEAD cùng ADMIN_LEAD chốt ingress Admin hợp lệ và chạy E2E trên hai frontend; chưa có bằng chứng completion cho tiêu chí này. Không đổi code Web/guard/launcher trong lượt quyết định. G1 chưa đạt G1_READY_FOR_FINAL_REVIEW.

#### G1 final remediation · 2026-12-06

**BLOCKED_WITH_ACTIONABLE_REQUIREMENTS.** ADMIN_LEAD đã nghiệm thu Archive Demo, Legacy Media Fix, Restore Ownership/Grants và Hyatt Data Integrity. Dùng lại các kết quả đó cho lần review này.

| Manifest đợt đầu trình Owner | Số lượng | Phạm vi đề xuất |
|---|---:|---|
| KEEP_ONLINE | 27 | Giữ nguyên bản ghi nghiệp vụ online và relationships hiện hành. |
| PRESERVE_HYATT | 1 | Nhập đủ revision 43, giữ Draft/Closed, 22 Room UUID và 25 asset keys sau khi Owner duyệt provenance và quyền media. |
| ARCHIVED_DEMO | 12 | Giữ bản ghi ở trạng thái Archived theo PO-D04. |
| HOLD | 14 | Giữ trong backup. Xem xét từng hồ sơ khi có đủ provenance, pricing, quyền media và dependencies. |
| HISTORY | 16 | Giữ trong backup theo PO-D05. |

Đợt đầu dự kiến **40 sản phẩm** gồm 27 online, 1 Draft/Closed và 12 Archived. PO-D06 chốt phạm vi đợt đầu có điều kiện. Xem PO-D07–D08 về archive audit và phân loại media ở Final Manifest.

**Hyatt audit archive.** `hyatt-audit-source-r43.json` và checksum đi kèm nằm trong thư mục backup Local G1 có ACL riêng. Đọc từ isolated Local restore. Kiểm tra được 42 bản ghi gốc và khoảng trống revision 11; SHA-256 `033f44e92315edb932a8edb90f00c92e79dd5a5ae9fa987fb0b48f2b138ba481` khớp. Giữ actor gốc trong archive. Khi được phép nhập, audit event mới dùng principal thực hiện import. Batch provenance ghi product UUID, revision nguồn, backup ID, checksum archive, import actor thực tế và media manifest. Giữ revision 11 trống. Actor nguồn chưa có UUID khớp canonical. PO-D07 duyệt lưu actor gốc trong archive và ghi riêng actor import thật.

**Unified Mixed Media Gallery.** Hai Lead đã chốt hành vi. WEB_AGENT và ADMIN_AGENT cần xác nhận wire contract và người ghi từng phần trong Handoff trước khi sửa shared contract hoặc Customer Renderer. Đề xuất API biểu diễn một danh sách mục định danh ổn định, bám thứ tự lưu bền vững. Cover tham chiếu riêng. Payload legacy giữ semantics hiện có khi chỉ gửi các trường cũ; cần chốt rõ quy tắc tương thích khi legacy client lưu lại một draft đã reorder. Targeted E2E phải đối chiếu thứ tự ảnh/video xen kẽ qua save, reload, publish, unpublish và republish, thứ tự tương đối sau public filtering và cover độc lập.

**Controlled Ingress.** Phần xác minh hai origin vẫn mở. Handoff cần WEB_AGENT xác nhận hai frontend rehearsal và protected ingress, ADMIN_AGENT xác nhận exact allowlist, origin binding của session và CSRF/RBAC. Evidence cần có session riêng theo origin với Secure/HttpOnly, từ chối origin ngoài allowlist và truy cập trực tiếp ngoài ingress, từ chối session chéo origin/CSRF sai/RBAC thiếu quyền, media upload/download, SSE, Protected Preview KO/VI và readiness fail-closed. Dùng guard hiện hành làm mốc so sánh, với origin Admin thứ hai đã trả 403 trong probe trước.

**Full-service recovery.** Đã kiểm lại hash Local DB dump và media tar, trùng giá trị ở bảng Backup, restore và migration. Cả 90/90 file trong thư mục restored media khớp từng byte với tar. Đây là kiểm tra tính toàn vẹn artifact. Checkpoint DB/media dưới tải ghi, RTO toàn dịch vụ qua ingress và RPO đo theo giao dịch cuối cùng vẫn cần rehearsal cô lập. Khi hai frontend và protected ingress sẵn sàng, ghi mốc giao dịch gắn media trước/sau checkpoint, restore đúng cặp snapshot, kiểm liên kết và hash hai biến thể, rồi đo từ lúc bắt đầu phục hồi đến khi readiness và các luồng đăng nhập, preview, media và SSE đều đạt. Ghi độ lệch giữa lần ghi hợp lệ cuối trước sự cố mô phỏng và lần ghi cuối có thể phục hồi.

**G2/G3 LOCKED · Production Cutover NOT_AUTHORIZED · Production Business Launch NO-GO.**

#### G1 execution closure · 2026-12-06

| Hạng mục | Bằng chứng lượt triển khai |
|---|---|
| Controlled Ingress API | Thêm profile `NODE_ENV=test` với hai HTTPS origin loopback chính xác, ingress proof riêng và listener loopback. Challenge, token digest và cookie name được gắn với origin đã xác minh. Giữ CSRF, RBAC, SameSite=Strict, Secure và HttpOnly. Production profile giữ điều kiện cũ. |
| HTTPS proxy rehearsal | `apps/api/tests/support/controlled-ingress.ts` chuyển /api và health đến cùng API. Hai HTTPS listener 3443/3444 trả về hai frontend stub riêng, kiểm TLS bằng CA rehearsal. Cả hai đi đến cùng API (live 200, Admin chưa đăng nhập 401). Origin chéo, Host ngoài allowlist và truy cập Admin trực tiếp trả 403. Readiness với DB không sẵn sàng và proxy khi API dừng trả 503. Kết thúc probe đã giải phóng listener. |
| API regression | Build và typecheck đạt. 40/40 unit tests với `node --test --test-isolation=none apps/api/tests/unit/*.test.ts`. Profile mặc định của Node test runner gặp spawn EPERM trong sandbox. Test API với fixture xác minh cookie token đổi sang tên cookie của origin thứ hai vẫn bị từ chối, consultant bị chặn ở endpoint Admin và CSRF sai bị từ chối. Probe HTTPS dùng stub frontend và DB không sẵn sàng, chưa chứng minh đăng nhập hoặc chức năng trình duyệt với DB thật. |
| Unified Gallery | Đã gửi đề xuất wire và phân công file trong Handoff. Chờ WEB_AGENT xác nhận quy tắc legacy save và phía renderer trước khi đổi shared contract; chưa có E2E. |
| Full-service recovery | Bắt đầu sau khi Controlled Ingress đạt trên hai frontend thật. Chưa đo checkpoint DB/media, RTO hoặc RPO trong lượt này. |

**Bàn giao runtime rehearsal.** WEB_AGENT cung cấp hai frontend upstream loopback độc lập và Admin upstream cho từng origin nếu chạy riêng. Dùng `node apps/api/tests/support/controlled-ingress.ts <origin> <webPort> <sharedApiPort> <certPem> <keyPem> [adminPort]` cho từng origin 3443/3444 với cùng `sharedApiPort`. Dùng hostname `127.0.0.1` và cert rehearsal có SAN tương ứng. Launcher rehearsal truyền `NODE_ENV=test`, `ADMIN_REHEARSAL_ORIGINS` và cùng ingress proof cho proxy/API. Proof là 32 byte ngẫu nhiên, chỉ ở backend và proxy. API dùng `ADMIN_ORIGIN` là một trong hai origin, security key riêng và test DB đã xác minh. Kiểm theo checklist phiên đăng nhập, media, SSE và preview KO/VI trong mục Controlled Ingress ở trên. Runtime smoke đã dừng, công cụ và thông số ở đây để dựng lại trên target cô lập cùng WEB_AGENT.

**G1 BLOCKED_WITH_ACTIONABLE_REQUIREMENTS.** Chờ phối hợp WEB_AGENT cho wire contract và E2E hai frontend, sau đó thực hiện recovery. Checkpoint trước PO-D06–D08. Xem Final Manifest bên dưới. **G2/G3 LOCKED · Production Cutover NOT_AUTHORIZED · Production Business Launch NO-GO.**

#### Final Manifest · PO-D06–D08

| Quyết định | Phạm vi đã duyệt |
|---|---|
| PO-D06 | Đợt đầu **40 sản phẩm có điều kiện** gồm 27 KEEP_ONLINE, 1 PRESERVE_HYATT (Draft/Closed) và 12 ARCHIVED_DEMO. Giữ 14 HOLD và 16 HISTORY trong backup. |
| PO-D07 | Giữ nguyên 42 bản ghi audit Hyatt trong archive có checksum, bảo toàn actor nguồn và khoảng trống revision 11. Khi import được cấp quyền, ghi principal thực hiện import trong batch provenance riêng. |
| PO-D08 | Chỉ stage media có bằng chứng quyền sử dụng theo asset key. Giữ media chưa xác minh trong backup. Dùng placeholder hợp lệ khi cần. |

**Phân loại Hyatt.** 0/25 asset keys đủ bằng chứng quyền sử dụng trong hồ sơ hiện có; 25/25 ở trạng thái `UNVERIFIED_KEEP_IN_BACKUP`. Manifest nội bộ `hyatt-po-d08-media-manifest.json` lưu khóa nguồn, vị trí tham chiếu cùng checksum original/display của cả 25 keys. SHA-256 manifest `15372d5c7f0fe5521cd7691843880b0b6d67d432d0824059455f11248558294d`. Audit archive giữ SHA-256 đã ghi ở trên. Quy tắc PO-D08 đã được duyệt; phân loại từng asset dựa trên chứng cứ quyền sử dụng.

**Rehearsal riêng PO-D08.** Restore Local backup vào PostgreSQL disposable loopback 55437. Trong transaction, thay graph Hyatt scoped bằng typed inserts và đọc lại qua chính hàm Protected Preview. **Đã insert 0 media nguồn và 0 product media links**. Bản chiếu bỏ 17 link sản phẩm, 9 mục gallery phòng và cover liên quan tới media chưa xác minh. Dùng trạng thái cover trống và gallery rỗng mà Customer adapter hỗ trợ, giữ vị trí room UUID và nội dung. Kiểm UUID Hyatt, revision 43, Draft/Closed, đủ 22 Room UUID, tên KO/VI và 0 URL media Catalog trong DTO sau apply. Adapter Customer đọc DTO từ DB thành công; kiểm thử browser renderer qua hai origin còn thuộc Controlled Ingress. Rollback trả lại 17 product media links gốc; đã dừng PostgreSQL disposable. 42 audit rows ở archive, không ghi đè actor và không tạo bản ghi revision 11. Transaction rehearsal không chạy batch production.

**Gate.** PO-D01–D08 đã chốt. Chờ WEB_AGENT xác nhận wire contract và ownership Customer Renderer, chạy Gallery E2E và Controlled Ingress với hai frontend thật, sau đó chạy full-service recovery đo checkpoint DB/media và RTO/RPO. **G1 BLOCKED_WITH_ACTIONABLE_REQUIREMENTS · G2/G3 LOCKED · Production Cutover NOT_AUTHORIZED · Production Business Launch NO-GO.**

#### G1 final integration & recovery · 2026-12-06

**G1_READY_FOR_FINAL_REVIEW.** Tiếp nhận Customer Implementation đã được WEB_LEAD nghiệm thu có điều kiện. ADMIN_AGENT triển khai Admin/API và kiểm thử tích hợp với renderer do WEB_AGENT bàn giao.

| Tiêu chí | Kết quả |
|---|---|
| Unified Admin Media Order | Admin Tour và Accommodation dùng cùng danh sách kéo thả ảnh/video và nút đổi vị trí. PATCH `mediaOrder` là hoán vị đầy đủ sau edit; UUID ổn định với mục đã lưu, asset key hoặc `video:<URL>` với mục mới. API lưu thứ tự ở `product_media.position`, trả `mediaOrder` theo UUID và projection Preview theo thứ tự lưu. Public DTO dùng thứ tự position sẵn có. PATCH thiếu mục trả 422 và giữ revision; cover giữ riêng. Legacy `galleryOrder/addVideos` tiếp tục đi qua đường cũ, giữ vị trí xen kẽ đã lưu và nối video mới cuối album. |
| Browser gallery | Drag ảnh/video xen kẽ hai chiều, save/reload, publish/unpublish/republish qua HTTPS. Đối chiếu Admin UUID/position, Public DTO và Customer Gallery trên origin còn lại. Regression riêng xác nhận DOM Customer khớp từng UUID của Public DTO và legacy addVideos nối cuối. Evidence run `final-integration-439f2ef333`. Phần Customer filtering giữ thứ tự tương đối theo test WEB_AGENT đã bàn giao. |
| Two-Origin Controlled Ingress | Hai Vite Customer upstream và Admin thực qua HTTPS 3443/3444 dùng chung API/DB/media disposable. Browser xác minh tạo từ A, sửa từ B và đọc cùng UUID/revision; upload từ B, download cùng bytes từ A/B. Session riêng theo origin, Secure/HttpOnly/SameSite=Strict. Negative cases nhận 403 cho Origin ngoài allowlist, truy cập Admin trực tiếp, CSRF sai và role thiếu quyền; token origin A phát lại ở B trả 401. Media và Hyatt Preview ẩn danh bị từ chối. SSE hoạt động ở cả hai origin, với session digest gắn đúng origin khi truy vấn Leads/Notifications. |
| Protected Preview Hyatt PO-D08 | KO ở 3443 và VI ở 3444 hiển thị qua frontend thật; DTO revision 43, 22 phòng, cover trống và gallery rỗng. Giữ Draft/Closed và quyền media theo manifest. |
| Regression | API build và 40/40 unit test; Admin typecheck và Vite production build đạt. Playwright qua HTTPS thực đạt 2/2 trước recovery và 1/1 sau restore. Admin build còn cảnh báo kích thước chunk của Vite. Web source ACC-WEB-03/04/05/06/07 và Shared Commerce được giữ theo handoff. |

**Checkpoint DB/media và recovery.** Dùng API ghi một tour synthetic có media rồi quiesce API trong khi chụp cặp snapshot. Ghi thêm revision/media sau checkpoint, mô phỏng mất API/DB, restore cặp snapshot đã hash vào cluster/mount mới và xác minh qua cả hai origin. `pg_restore --exit-on-error` áp các FK của snapshot; kiểm thêm link của tour scoped, mã revision, download bytes và ảnh sau checkpoint trả 404. Khớp hash **94/94 file**, gồm original/display. Ready trả 503 khi Shared API dừng. Browser sau restore xác minh hai origin, login, auth/CSRF, replay, Hyatt Preview KO/VI, SSE và media.

- **RTO toàn dịch vụ rehearsal: 11,875 giây** từ lúc bắt đầu mô phỏng sự cố đến khi browser smoke hai origin sau restore hoàn tất. Web/ingress vẫn chạy trong diễn tập; PostgreSQL và media được phục hồi vào đích mới.
- **RPO quan sát: 1,633 giây**, chênh giữa commit synthetic cuối (**revision 3**) và commit phục hồi được (**revision 2**), mất một thay đổi synthetic được đặt sau checkpoint.
- Snapshot DB **282.871 B**, SHA-256 `1f9d50cfb5af6e2b49b51fbb420a28c11cfe613697eb59c645b7bbef6afb2be3`. Media tar **15.810.560 B**, SHA-256 `b8bd30027842dc97d4a5d570685941449d8bc114005871c0e5e95ab3585ec246`. Bằng chứng `final-integration-3f933cbe83/recovery-result.json` trong thư mục backup ACL riêng. Số đo chỉ áp dụng cho tải synthetic và topology loopback; browser test dùng SPKI rehearsal, Lead/SSE có role riêng, Catalog API fixture dùng owner của clone.

**Runbook cutover/rollback cho review.** Sau khi mở gate và cấp quyền riêng, kiểm manifest 27 KEEP_ONLINE + 1 PRESERVE_HYATT + 12 ARCHIVED_DEMO, xác minh 14 HOLD/16 HISTORY còn trong backup. Đóng ghi scoped và ghi lại revision/transaction marker. Chụp DB và media trong cùng cửa sổ quiesce, khóa checksum và giữ cặp snapshot. Xác minh source/target identity, grant và rehearsal report trước khi cập nhật ingress. Dùng smoke hai origin với RBAC, media, Hyatt KO/VI và SSE để quyết định mở lại ghi. Khi bất kỳ tiêu chí nào fail, đóng ingress ghi, giữ dữ liệu phát sinh từ sau cutover, kiểm revision trước khi undo batch hoặc restore đúng cặp snapshot theo quyết định sự cố. Chạy lại readiness, auth, media, preview và SSE trước khi mở ghi. Chỉ cân nhắc loại bỏ Local DB theo phê duyệt riêng sau kỳ rollback.

**Demo cô lập và Owner Acceptance.** Từ repo root trên workspace này, chạy `python .local/data-unification-g1-1b6dda9ba14342a68bfc3b97bd7e91dc/final-integration-rehearsal.py --serve`. Launcher yêu cầu mật khẩu synthetic mới trong terminal, tạo DB disposable trên 55438 và dừng khi nhấn Enter. Dùng cert rehearsal `dual-cert.pem` cho đúng hai endpoint loopback. Khi launcher báo ready:

1. Mở `https://127.0.0.1:3443/admin/` và `https://127.0.0.1:3444/admin/`, đăng nhập riêng bằng tài khoản synthetic `g1-admin@example.test`. Tạo/sửa cùng tour từ hai origin, đối chiếu UUID/revision, đổi vị trí video giữa hai ảnh và xác nhận cover độc lập.
2. Mở Customer PDP trên origin còn lại. Kiểm thứ tự album qua publish, unpublish và republish, và xác nhận file upload từ origin kia đọc được theo quyền.
3. Mở `/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko` trên 3443, tương tự `?lang=vi` trên 3444. Kiểm 22 phòng, cover/gallery trống theo PO-D08 và xác minh preview ẩn danh bị chặn.
4. Đối chiếu `recovery-result.json` và manifest PO-D01–D08. Launcher mặc định khi bỏ `--serve` chạy hai E2E, sau đó chạy recovery nếu E2E đạt. Runtime lượt đo đã dừng; cổng demo chỉ hoạt động trong phiên launcher.

**PROJECT_SYNC_SUMMARY.** Gallery Admin/API, Customer handoff, HTTPS hai origin và recovery cô lập đã đủ evidence để ADMIN_LEAD review. Manifest đợt đầu **40** giữ điều kiện PO-D01–D08. Hyatt giữ revision 43, 22 Room UUID, 42 audit rows trong archive và 25 asset keys với provenance, **0 media nguồn đủ điều kiện trong rehearsal**. **G2/G3 LOCKED · Wave 02 LOCKED · Production Cutover NOT_AUTHORIZED · Production Business Launch NO-GO.**

#### Hyatt publication validation · Request 3c1bb960-a522-499b-b083-7e7e367b9af7

**Trace.** Log Local `.local/runtime/api.out` ghi nhận POST `/api/v1/admin/catalog/products/:productId/publish` trả **422** trong 5 ms. Logger ghi metadata, không lưu raw request body/response. Admin gửi `{ revision: record.revision }`; `publishSchema` yêu cầu revision nguyên dương và cho phép bỏ qua `salesStatus`. Read-only Local snapshot của đúng UUID cho thấy revision **43**, Draft/Closed, đủ tên, tóm tắt, giới thiệu, cover và alt KO/VI. Ba giá trị thực tế `price_mode`, `price_amount`, `price_unit` đều **NULL**. Tái hiện mã **PRODUCT_NOT_READY_TO_PUBLISH** tại check **pricing**, trước UPDATE. Check cũ đòi `quote-only` hoặc `fixed/starting` với số nguyên dương và đơn vị giá. Constraint 008 cũng đòi `price_mode` cho mọi bản ghi Published. Quy tắc mặc định cũ có thể chuyển sales sang open/inquiry khi Admin chỉ yêu cầu xuất bản.

**Thay đổi.** Publish Accommodation giữ Sales Status hiện tại khi request bỏ qua trường đó. Với Closed, cover và mô hình giá có thể để trống; Publish Open vẫn kiểm tra giá, cover và nội dung. Migration 028 chỉ nới completeness cho Published/Closed Accommodation và thêm view security-barrier cho projection editorial. View dùng output allowlist, chỉ trả phòng `visible`; publish sản phẩm không tự đổi trạng thái phòng. Public DTO dùng fallback hình trống của Catalog, không yêu cầu Rate Plan. Endpoint estimate của Private Tour không nhận Hyatt. UI Closed chặn hành động thương mại theo sản phẩm. Homepage và Đà Nẵng lấy Accommodation Closed qua Shared Catalog featured placements, giữ nguyên các module Private Tour và scene hiện có. Marketplace dùng listing và featured hiện hành.

**PO-D08.** Guard chặn publish bản Hyatt còn media, đồng thời chặn gắn lại media vào Hyatt đang Published. Rehearsal dùng API Admin trên clone để bỏ liên kết giữ lại trong backup và đặt 22 phòng được duyệt cho demo thành `visible`. UUID, nội dung và dữ liệu nguồn bảo toàn; **0 media nguồn và 0 Rate Plan** trong public projection. Public asset request đối với key đã cách ly trả 404 trên fixture. 25 keys và 42 audit records nguồn giữ trong archive checksum theo G1. Các media định dùng sau này cần xác minh quyền trước khi đưa vào projection.

**Kết quả.** Playwright HTTPS 2/2 PASS gồm Hyatt và regression Private Tour. Browser Hyatt KO/VI kiểm Public Detail, empty cover/gallery, CTA Closed và card trên Homepage, Marketplace, trang Đà Nẵng. API xác minh Draft 404 công khai, Open thiếu giá trả 422 ở pricing, media chưa xác minh trả 422 ở media, Published/Closed giữ 22 UUID, estimate trả 404 và unpublish trả lại public 404. Audit clone ghi `44:updated`, `45:published`, `46:unpublished`. Bằng chứng trong `final-integration-2e94de75af` thuộc backup ACL riêng. API build + 40 unit test, Admin typecheck, Web build + 70 unit test PASS.

**Files changed.** Phần API gồm `catalog-drafts.ts`, `catalog/routes.ts`, `catalog-draft-grants.ts`, migration `028_closed_accommodation_publication.sql` và disposable provisioning. Admin gồm `AccommodationWorkspace.tsx` và `hyatt-publication.spec.ts`. Web gồm `FeaturedAccommodationPlacement.jsx` + CSS module, điểm gắn trong `Home.jsx` và `DaNangExperiencePage.jsx`, cùng guard trong `SignatureConciergeCta.jsx`.

**Demo.** Từ repo root, chạy `python .local/data-unification-g1-1b6dda9ba14342a68bfc3b97bd7e91dc/hyatt-publication-rehearsal.py --published-demo`. Chế độ này dùng mật khẩu synthetic nhập trong terminal, restore DB mới, áp migration trên clone và publish sau khi kiểm tra guard qua API. Mở `https://127.0.0.1:3443/marketplace/products/acc-audit-01-hyatt-regency-danang` sau khi launcher báo ready. Homepage `https://127.0.0.1:3443/`, Marketplace `https://127.0.0.1:3443/marketplace` và Đà Nẵng `https://127.0.0.1:3443/destinations/da-nang`. Dùng cert rehearsal có SAN loopback. Nhấn Enter để dừng. Chế độ mặc định chạy regression và unpublish trên clone. Chế độ demo đã được chạy và kiểm API trả Published/Closed revision 45, đủ 22 phòng, trước khi dừng listener. Local Development gốc vẫn revision 43 Draft/Closed, 22 phòng và 17 media links; migration 028 chưa có trên DB gốc.

**PROJECT_SYNC_SUMMARY.** Scoped fix cho Hyatt presentation-only publication. Không đổi target architecture hay kết quả G1 recovery. ADMIN_AGENT bàn giao WEB_AGENT review điểm gắn placement và guard CTA theo Closed; giữ nguyên các tệp ACC-WEB đang có ownership. G2/G3 và Wave 02 LOCKED · Production Cutover NOT_AUTHORIZED · Production Business Launch NO-GO.

#### Final Acceptance và chuẩn bị Consolidation

**G1 technical acceptance do ADMIN_LEAD xác nhận.** WEB_AGENT đã xác nhận Customer regression trong Handoff, gồm Homepage, Marketplace, Private Tour PDP, Hyatt Preview KO/VI và gallery order. WEB-FIX-01 vẫn theo luồng Web riêng. Tài liệu hiện có ghi bốn bước Owner Acceptance và các assertion trong browser specs. Chưa tìm thấy một danh sách chính thức đánh số tám tiêu chí. Bảng dưới ánh xạ tám nhóm kiểm từ các bằng chứng hiện có để hai Lead xác nhận khi đóng G1.

| Nhóm acceptance | Kết quả browser trên rehearsal mới |
|---|---|
| 1. Hai frontend độc lập | HTTPS 3443 và 3444 phục vụ frontend thật và cùng Shared API; đăng nhập trên cả hai origin đạt. |
| 2. Shared data | Tạo Private Tour synthetic ở A, sửa ở B; A thấy cùng UUID và revision mới. |
| 3. Mixed gallery và cover | Kéo ảnh/video xen kẽ hai chiều; save/reload giữ stable UUIDs; DOM Customer khớp Public DTO; cover giữ riêng. |
| 4. Vòng đời và legacy | Publish/unpublish/republish giữ order và public 404 trong lúc ẩn. Hoán vị thiếu bị từ chối; legacy `galleryOrder/addVideos` giữ order đã lưu. |
| 5. Auth và negative cases | Cookie Secure/HttpOnly/SameSite, replay chéo origin 401, Origin ngoài allowlist, direct bypass, CSRF sai và consultant vượt quyền 403. |
| 6. Shared media | Upload từ B, đọc cùng bytes từ A/B; media protected từ chối anonymous. |
| 7. Hyatt Draft/Closed và KO/VI | Revision 43, đủ 22 phòng, cover/gallery trống theo PO-D08; hai trình duyệt thấy preview qua auth, anonymous 401. |
| 8. Notifications và operational evidence | SSE stream có dữ liệu trên cả hai origin trong lượt này. Fail-closed và post-restore browser smoke lấy từ G1 recovery đã nghiệm thu, giữ RTO/RPO và checksum cặp snapshot cũ. |

Playwright đạt **2/2 specs, không skip, không flaky** trong 23,5 giây. Evidence `final-integration-f18b167ab7/owner-acceptance-browser.json` trong backup ACL riêng, SHA-256 `df0d3d56aa86784b444baba094595e2ed3918942fbcca4c4a277495f623dc77e`. Không chạy lại recovery hoặc Hyatt Publication. Cần WEB_LEAD xác nhận chính thức tám nhóm và chốt cùng ADMIN_LEAD để ghi `G1_CLOSED`.

##### Manifest G2

Tệp nội bộ `g2-consolidation-manifest.json`, SHA-256 `731fd3f215e70f23bf5d8067ca1ac125707de44a182179e1e8e0d9696adc88cb`. Đối chiếu 70 UUID duy nhất với bảng G0 và PO-D01–D08:

- **40 canonical có điều kiện** gồm 27 KEEP_ONLINE giữ nguyên, 1 PRESERVE_HYATT revision 43 Draft/Closed và 12 ARCHIVED_DEMO. Archive 11 bản chưa Archived, giữ nguyên bản đã Archived. Phạm vi xử lý links và placements lấy từ G1; kiểm lại trên snapshot khóa ghi.
- **30 giữ trong backup** gồm 14 HOLD và 16 HISTORY. Hyatt có 22 Room UUID, archive 42 audit gốc giữ actor nguồn, revision 11 trống, còn 25 media keys ở HOLD. Import batch ghi actor thực riêng. Số media đủ điều kiện ở checkpoint chuẩn bị là 0.
- Keep rows ghi revision lịch sử G0. Demos ghi `bind_at_frozen_checkpoint` vì revision Local và online khác nhau. Hyatt yêu cầu UUID và slug vắng ở đích. Không lấy revision Local làm expected revision của demo online hoặc chạy import nếu có drift. Request Published/Closed `3c1bb960-a522-499b-b083-7e7e367b9af7` đã có evidence riêng, migration 028 và publication tách khỏi manifest G2.

##### Candidate Shared API, frontend và protected ingress

`scripts/local/start-shared-frontend.ps1` là ứng viên cho launcher mặc định sau cutover. Nó chỉ khởi chạy Vite Web và Admin, yêu cầu bridge HTTPS loopback riêng và origin trình duyệt HTTPS, kiểm chứng status `ready`, marker canonical và auth 401 tại exact origin trước khi spawn. Admin Vite nhận cùng HTTPS bridge qua `SUPEREZ_ADMIN_API_ORIGIN`. Không có fallback trong ứng viên. PowerShell parse, Admin Vite validate HTTPS origin và reject URL rỗng/HTTP/có path, bridge HTTP bị từ chối và bridge không khả dụng bị từ chối trước khi spawn. Launcher hiện hành và runtime dev/test vẫn nằm ngoài cutover.

Protected bridge cần owner cấp endpoint, cert/CA chain được tin cậy bởi Windows và Node, một tunnel/transport được xác thực đến private ingress, và browser edge giữ nguyên Origin với hai origin chính xác đã đăng ký. API Production hiện chỉ có guard một origin; `ADMIN_REHEARSAL_ORIGINS` dành cho test. Candidate production cần review và rehearsal riêng cho route qua pinned proxy, proof của ingress theo sang trust boundary Production, TLS, cookie/session riêng theo origin, CSRF, RBAC và đường chặn truy cập trực tiếp. Marker read-only phải được bridge xác thực gắn sau khi đối chiếu upstream, không dùng thay authentication. Confirm one worker và đường media đúng mount. Chưa có cầu nối canonical được duyệt hoặc phiên kiểm thử thực tế, vì vậy chưa đổi launcher mặc định. Khi đã có bridge, ví dụ khởi động ứng viên:

```powershell
./scripts/local/start-shared-frontend.ps1 -ProtectedBridge https://localhost:4443 -BrowserOrigin https://localhost:3443
```

##### Checkpoint commands cho G3/G4 review

Artifact `g2-canonical-preflight.sql` ở backup ACL riêng, SHA-256 `338297b1ca06819513c960c3b102e1d04fc06c4ce81679985e82dc8aae782cbd`. Script chạy `BEGIN READ ONLY`, pin system ID, database, migration digest 001–025, 39 row scope, 27 KEEP_ONLINE revision và Hyatt absent. Output snapshot scope theo UUID/revision/digest dùng để khóa expected revisions của 12 demo. Chưa chạy trên canonical. Digest migration 001–025 khớp offline với file hiện tại. Backup mới phải giữ ACL/ownership và media originals/display trong cùng cửa sổ quiesce, chỉ thực hiện khi thao tác release được cấp quyền.

```bash
set -euo pipefail
# Release operator supplies protected libpq service definitions and an empty checkpoint directory.
umask 077
psql 'service=superez_canonical_review' -X -v ON_ERROR_STOP=1 \
  -f "$G2_ARTIFACTS/g2-canonical-preflight.sql" > "$CHECKPOINT/catalog-preflight.txt"
pg_dump 'service=superez_canonical_backup' --format=custom \
  --schema=superez_catalog --schema=superez_admin --schema=superez_leads \
  --file="$CHECKPOINT/database.dump"
tar -C /opt/superez/media -cf "$CHECKPOINT/media.tar" original display
(cd "$CHECKPOINT" && sha256sum database.dump media.tar catalog-preflight.txt > SHA256SUMS)
(cd "$CHECKPOINT" && sha256sum -c SHA256SUMS)
pg_restore --list "$CHECKPOINT/database.dump" > "$CHECKPOINT/database.toc"
# Restore validation target is new, isolated and pre-creates approved rehearsal roles.
test -n "${ISOLATED_EXPECTED_SYSTEM_ID:?pin the disposable cluster identity}"
test "$ISOLATED_EXPECTED_SYSTEM_ID" != 7709921036448056681
test "$(psql 'service=superez_isolated_recovery' -XAt -v ON_ERROR_STOP=1 -c 'SELECT current_database() || chr(58) || (pg_control_system()).system_identifier::text')" \
  = "superez_isolated_recovery:$ISOLATED_EXPECTED_SYSTEM_ID"
pg_restore --exit-on-error --single-transaction --dbname='service=superez_isolated_recovery' "$CHECKPOINT/database.dump"
```

Runbook sau khi có quyền cutover riêng:

1. Chặn ghi Catalog scoped và xác minh log ghi đã quiesce. Đối chiếu mount, cluster, checksums, target schema và release image. Lưu preimage của 12 demo và liên kết/placement, actor thực, snapshot marker và grants/role ownership. Dừng nếu UUID/slug, revision, digest, media hoặc grant lệch.
2. Dùng release image đã duyệt, backend server-side env và migration command giới hạn `migrate(pool, '027_accommodation_wave01_metadata.sql')`. Helper `deploy.sh database migrate` hiện pin **007** nên không dùng cho đợt này. Verify 026/027 checksum/ownership/RLS, API runtime privilege và worker đơn trước bước ghi. Dừng nếu thấy migration ngoài phạm vi (gồm 028).
3. Import graph Hyatt PO-D08 với actor import đã xác minh, không chèn audit lịch sử giả; archive demo theo expected revision đã bind; giữ nguyên 27 online. Apply cần transaction và journal preimage/payload version để selective undo. Kiểm FK, 40 canonical/27 visible, 22 Room UUID, no media leak, zero ghi HOLD/HISTORY trước bước ingress.
4. Xác minh `nginx -t`, Compose config, pinned proxy và mounts trước bật ingress. Chạy đúng browser smoke hai origin, kiểm product UUID/revision, gallery, upload/download, Preview KO/VI, RBAC và SSE. Chỉ đổi launcher mặc định trong bước cutover đã duyệt; giữ launcher dev/test cô lập.
5. Nếu fail, đóng ghi trước, chụp delta sau checkpoint, dùng release rollback đã duyệt để quay về revision API/ingress trước đó và verify readiness. Rollback app dùng `scripts/production/deploy.sh rollback api --dry-run` để review target, sau đó bỏ `--dry-run` chỉ khi operator được cấp quyền. Undo data theo batch và expected revisions; nếu không thể selective undo, restore đúng cặp DB/media trên target mới rồi verify và chuyển pointer theo quyết định sự cố. Giữ nguyên Local DB cho đến khi retention và Owner cho phép xóa.

Ví dụ lệnh migration dùng trong API release đã duyệt, chỉ chạy sau khi có approval ID thật, checkpoint đã ký và preflight đạt. Chạy trong môi trường release server đã nạp `MIGRATION_DATABASE_URL`, TLS CA và role migrator riêng. Không xuất DSN ra log.

```bash
set -euo pipefail
test -n "${CUTOVER_APPROVAL_ID:?approval required}"
(cd "$CHECKPOINT" && sha256sum -c SHA256SUMS)
node --input-type=module <<'NODE'
import assert from 'node:assert/strict';
import { loadConfig } from './dist/config/env.js';
import { createPool } from './dist/database/pool.js';
import { migrate } from './dist/database/migrate.js';

assert.ok(process.env.CUTOVER_APPROVAL_ID);
const config = loadConfig(process.env, true);
assert.equal(config.mode, 'production');
assert.ok(config.database.ssl && config.database.ssl.rejectUnauthorized);
const pool = createPool(config, () => {});
try {
  const { rows: [target] } = await pool.query(
    'SELECT current_database() AS name, (pg_control_system()).system_identifier::text AS system_id'
  );
  assert.deepEqual(target, { name: 'postgres', system_id: '7709921036448056681' });
  const { rows: [history] } = await pool.query(
    'SELECT count(*)::int AS count, max(name) AS latest FROM superez_leads.migration_history'
  );
  assert.deepEqual(history, { count: 25, latest: '025_catalog_hoi_an_secondary.sql' });
  assert.deepEqual(await migrate(pool, '027_accommodation_wave01_metadata.sql'), [
    '026_accommodation_admin_foundation.sql',
    '027_accommodation_wave01_metadata.sql',
  ]);
} finally {
  await pool.end();
}
NODE
```

**Điều kiện G2 còn thiếu.** Release operator cần bind revision/digest 12 demo tại checkpoint và chốt actor journal/preimage để sinh lệnh import/archive/selective undo đúng đích. Protected ingress production, grant manifest của release candidate và lệnh chuyển pointer phải được ADMIN_LEAD duyệt và rehearsal cùng checkpoint mới. Không dùng lệnh placeholder để áp Production hoặc xem snapshot G1 là backup cutover mới.

**PROJECT_SYNC_SUMMARY.** Browser evidence cho tám nhóm đã có, WEB_AGENT xác nhận Customer regression. Chờ WEB_LEAD final acceptance và ADMIN_LEAD chốt đóng G1. Manifest 40, SQL preflight, launcher ứng viên và runbook đã chuẩn bị. G2 còn checkpoint, ingress production và apply/undo artifacts gắn với release được duyệt. **G3/G4 execution locked · Production Cutover NOT_AUTHORIZED · Wave 02 LOCKED · Production Business Launch NO-GO.**

#### G1 Closure và G2 release readiness

**G1_CLOSED · Cross-Lead Acceptance.** ADMIN_LEAD và WEB_LEAD xác nhận Final Acceptance 8/8 PASS, Customer Regression và Shared Commerce Integrity ACCEPTED, Hyatt Published/Closed ACCEPTED_IN_REHEARSAL. G2 Preparation AUTHORIZED. Giữ evidence G1 cũ. Quyết định Accommodation Pricing Simplification đã nằm trong Master Spec, RTM và quy trình Wave 02 hiện có. Wave 02 tiếp tục LOCKED.

| Hạng mục G2 | Kết quả |
|---|---|
| Protected ingress candidate | Bổ sung profile Production riêng với `ADMIN_SHARED_INGRESS_KEY`, chỉ bật cùng public Admin tại apex và pinned private proxy. API kiểm peer socket, ingress proof và exact browser origin `https://superez.site` hoặc `https://localhost:3443`. Proxy gắn origin theo listener sau khi xác thực, giữ nguyên header Origin do browser gửi. Namespace cookie, digest session và login challenge gắn origin. RBAC, CSRF và Secure/HttpOnly/SameSite tiếp tục áp dụng. Hội đủ trust boundary mà không dùng biến `ADMIN_REHEARSAL_*`. |
| Rehearsal Production profile | Node TLS loopback dùng CA/device cert disposable thật; client thiếu cert bị từ chối, client có cert đến đúng origin nhận 401 và origin chéo nhận 403. Handoff sang Fastify mô phỏng private proxy peer, API chạy `NODE_ENV=production`; không nối DB. Unit kiểm peer giả, proof thiếu, replay cookie chéo origin, CSRF và RBAC. Typecheck và 41/41 API unit tests PASS. |
| Release components | Hai template Nginx cho edge mTLS và bridge localhost, Compose overlay một instance API và mount `/opt/superez/media:/var/lib/superez/media`, runtime grants 026/027. `docker compose config --quiet` đạt với cấu hình fixture. Checksum scope `g2-release-components.sha256` trong backup ACL riêng, SHA-256 `84baa64ec95e4493db89967b1dbfe4f33e8eecf25e7ecbdeae19b40ee23fe7e7`. Docker Linux engine chưa sẵn ở workspace; chưa build image đã cô lập scope, chạy Nginx thật hoặc chứng minh xuyên đầy đủ bridge → Nginx → container. |
| Checkpoint và apply/undo | Có script capture read-only, bind 39 online rows với UUID/revision/digest, 12 demo và preimage links, actor ADMIN active, backup ID và scope manifest. Bộ sinh local tạo `apply.sql`, `undo.sql`, `journal.json` gắn SHA manifest/checkpoint/graph. SQL mặc định rollback; commit cần hai cờ riêng sau gate G3. Git/artifacts không chứa connection string hay quyền ghi Production. |
| PostgreSQL disposable | Áp 001–027 và runtime-grant scope 026/027 trên synthetic checkpoint 39 hồ sơ, 12 placements và 3 related links. Rollback mặc định giữ 39. Apply đạt 40 hồ sơ/27 public, Hyatt revision 43 Draft/Closed và 22 Room UUID. Undo giữ bản Hyatt Archived revision 44, bỏ placement Hyatt, khôi phục 12 placements và 3 related links của demo, public vẫn 27. Dùng identity pin của chính cluster disposable trong bản test, không đổi production pin trong generator. |
| Launcher và isolation | Candidate launcher frontend-only dùng bridge đã xác thực, fail-closed evidence cũ còn giá trị. Vite không tự khởi động backend hoặc database. Entry point Local đang dùng chỉ đổi khi G3 được duyệt. Chưa nghiệm thu startup dương tính với bridge Nginx mTLS thực trong topology release. Backend development/test vẫn cô lập. |

**Rollback semantics.** Selective undo khôi phục trạng thái và quan hệ demo, giữ revision tăng và journal actor riêng. Hyatt mới nhập được archive có audit, giữ dữ liệu phòng và lịch sử, không hard-delete. Nếu đã có ghi mới, phát hiện lệch revision hoặc graph thì dừng undo để hòa giải. Cần quay về đúng 39 row vật lý thì dùng cặp DB/media checkpoint đã duyệt, giữ delta và phục hồi qua đích mới theo runbook. Không dùng migration 028 hoặc logic Hyatt Published/Closed trong batch 026/027; build release phải được khóa từ tập thay đổi đã review, không đóng gói nguyên working tree đang có cả hai scope.

**Lệnh chuẩn bị artifact tại checkpoint G3 đã cấp quyền** dùng credential service đã duyệt, terminal và thư mục ACL riêng:

```bash
set -euo pipefail
umask 077
psql 'service=superez_canonical_review' -XqAt -v ON_ERROR_STOP=1 \
  -v batch_id="$BATCH_ID" -v actor_id="$VERIFIED_ADMIN_ID" -v backup_id="$VERIFIED_BACKUP_ID" \
  -f scripts/production/capture-g2-checkpoint.sql > "$CHECKPOINT/g2-checkpoint.json"
python scripts/production/prepare-g2-batch.py "$G2_ARTIFACTS/g2-consolidation-manifest.json" \
  "$CHECKPOINT/g2-checkpoint.json" "$G2_ARTIFACTS/hyatt-po-d08-projected-graph.json" "$SEALED_BATCH"
```

Sau khi preflight/backup/026–027 và grant check đều đạt, operator review `journal.json`, dùng `psql 'service=superez_g3_migrator' -X -v ON_ERROR_STOP=1 -v g3_authorized=true -f "$SEALED_BATCH/apply.sql"` để rehearsal transaction mặc định rollback trên đích được phê duyệt. Chỉ dùng thêm `-v g3_commit=true` khi có phê duyệt commit riêng. Undo dùng cùng artifact `undo.sql`, checkpoint và guard tương ứng. Scope mode vẫn cần phê duyệt rollback khi chạm canonical.

**Còn phải hoàn tất ở G2 trước final review:** Chạy Compose/Nginx cô lập với image tách scope 028, biết private proxy peer thực, thi hành mTLS và browser validation qua cả apex mô phỏng lẫn localhost, kiểm launcher startup/failure, worker và media mount trong runtime candidate. Không thay profile đó bằng cấu hình test-only. Sau khi chạy được, cập nhật image digest và kết quả ingress end-to-end.

**Chỉ bind ở checkpoint G3:** phê duyệt cutover, DNS/device CA và certs thật, private peer pin thật, release/runtime role identity, owner/grants và worker uniqueness, canonical mount và cặp backup DB/media khóa ghi, expected revision/digest 12 demo, actor và journal/preimages ký duyệt. Giữ Hyatt trong batch ở Draft/Closed, 22 Room UUID và 0 media nguồn trong lần chuẩn bị.

**PROJECT_SYNC_SUMMARY.** G1_CLOSED theo xác nhận của ADMIN_LEAD và WEB_LEAD. G2 có candidate ingress và artifacts apply/undo đã kiểm ở phạm vi cô lập nêu trên. Chưa đủ `G2_READY_FOR_FINAL_REVIEW` vì còn full-stack ingress/container/launcher rehearsal của release tách scope. **G3/G4 execution locked · Production Cutover NOT_AUTHORIZED · Wave 02 LOCKED · Production Business Launch NO-GO.**

#### G2 Final Readiness · Cross-Lead Closure

**G1_CLOSED · G2_READY_FOR_FINAL_REVIEW.** ADMIN_LEAD và WEB_LEAD xác nhận Final Acceptance 8/8, Customer Regression và Shared Commerce Integrity. Hyatt Published/Closed đạt trong rehearsal riêng. G2 Preparation AUTHORIZED. Không chạy lại G1 hoặc đưa scope 028 vào batch 026/027.

| Điều kiện G2 | Evidence |
|---|---|
| Release candidate tách scope | Export commit `3a8e41eb08d85c0c8b9e50c69c247241ca63b608` vào build context API riêng. Scope patch bỏ đường đọc/publication phụ thuộc 028 trong bản build và chặn publish Hyatt trong candidate. Image local `superez-api:g2-3a8e41e` có ID `sha256:254f0cc121e84d0f3141b6442d3b20be23af7c99bfce76d70972a1ce7d2c9aff`. Kiểm trong image không network xác nhận đúng migration 001–027 và guard Hyatt. Manifest build inputs SHA-256 `075d895b2dc00bc3eca55b2087d2170400ea2dfe6dbc444fd84e8a8ffe0fb275`. Runtime dependency audit báo 0 advisory tại lượt chạy. Image chỉ ở Docker local. |
| Release topology và ingress | Docker Compose riêng chạy image candidate và PostgreSQL synthetic TLS với runtime/lead role riêng, một container API và một worker start. `nginx -t` đạt cho hai listener. Browser apex mô phỏng đi qua proxy test chỉ định tuyến loopback; localhost đi qua thiết bị mTLS thật trong rehearsal. TLS, pinned peer, exact Origin và production profile được giữ. Client thiếu cert và Origin chéo bị từ chối. |
| Browser smoke G2 | Hai Admin frontend trên apex mô phỏng và localhost đăng nhập được. Cookie Secure/HttpOnly được scope theo origin; replay token chéo origin trả 401, CSRF thiếu trả 403. Media upload/read trên cả hai origin và SSE đạt; xác minh một original và một display trong mount của API. Xác minh session PostgreSQL của runtime roles đi qua TLS. Web/Admin build dùng để smoke cô lập; source ACC-WEB-03/04/05/06/07/08, Private Tour và Shared Commerce không bị sửa trong lượt này. |
| Launcher frontend-only | Chạy `start-shared-frontend.ps1 -VerifyOnly` qua Nginx mTLS thật với Vite Web/Admin loopback, CA rehearsal được chỉ định và TLS vẫn kiểm. Browser ingress trả frontend readiness trên `https://localhost:3443`. Khi bridge dừng hoặc Node TLS verification bị tắt, launcher từ chối trước khi spawn frontend. Candidate dùng cùng Shared API, không khởi động DB hoặc backend; launcher mặc định thực tế chờ chuyển ở G3. |
| Consolidation, rollback | Dùng evidence G2 đã đạt cho checkpoint binding, actor journal, default rollback, apply 40/27 public, selective undo restore 12 placements và 3 related links trên PostgreSQL disposable. Không chạy lại apply/undo ở lượt ingress này. |

Evidence tổng hợp `set-g2-dab4e80e/g2-readiness-evidence.json` nằm trong backup ACL riêng. SHA-256 `ace9cb38dfa7f39547fbd70e89f6043cabad3fcbcfd4ac9e0743b028faf29f4a`. Compose project, network, volumes disposable và listener đã dừng; giữ image candidate local để review. Cổng 443 đang được service khác sử dụng, nên apex mô phỏng dùng đường CONNECT loopback riêng tới 24443 với browser origin vẫn là `https://superez.site`.

**Điều kiện bắt buộc tại G3.** Cần phê duyệt cutover riêng; xác nhận digest image được dùng thực tế, device CA/cert và private proxy peer thật, runtime grants/worker duy nhất, canonical media mount và bản checkpoint DB/media cùng cửa sổ khóa ghi. Bind expected revision/digest của 12 demo và signer/actor journal trên checkpoint đã ký; chỉ chạy apply khi preflight sạch. Manifest vẫn 27 KEEP_ONLINE, 1 Hyatt revision 43 Draft/Closed với 22 Room UUID và 0 media được duyệt trong scope hiện tại, 12 ARCHIVED_DEMO; 14 HOLD và 16 HISTORY giữ trong backup. Giữ 028 và Hyatt Published/Closed cho release riêng theo Owner. G4 rollback cần preserve delta và đúng cặp snapshot đã xác minh từ G3.

**PROJECT_SYNC_SUMMARY.** `G1_CLOSED` · `G2_READY_FOR_FINAL_REVIEW`. Không migration, import, deploy, cutover hay xóa Local DB trên Production hoặc runtime đang dùng. **G3/G4 LOCKED · Production Cutover NOT_AUTHORIZED · Production Business Launch NO-GO · Wave 02 LOCKED.**

#### Product Owner Focus · G2 Infrastructure Verification

2026-12-06 · ADMIN_LEAD/ADMIN_AGENT phụ trách Protected Ingress, Shared API và Shared Media Storage trong DATA-UNIFICATION-01. WEB_LEAD/WEB_AGENT tiếp nhận phát triển tính năng Admin, Backend, API, Database và Customer. Chốt người ghi khi phạm vi trùng trước khi đụng tệp dùng chung. Candidate G2 tiếp tục dùng staged build inputs; thay đổi tính năng trong working tree không được đưa vào candidate đang review.

| Gate | Bằng chứng và điều kiện |
|---|---|
| **G2 · Infrastructure Verification** | Đã đọc trực tiếp Docker metadata: image ID khớp `sha256:254f0cc121e84d0f3141b6442d3b20be23af7c99bfce76d70972a1ce7d2c9aff`, không còn container từ image candidate. Đã kiểm 81 file trong source manifest, 0 sai lệch; scope patch và SHA-256 của manifest/evidence khớp checkpoint trên. Dùng lại evidence production-profile Protected Ingress, Shared API, media mount và launcher đã đạt. Chờ ADMIN_LEAD final review. Image ID cục bộ khác với định danh registry cần kiểm trên release host. |
| **G3 · Cutover preparation** | Khi được cấp quyền cutover: ghi release identity thực tế và đối chiếu candidate đã duyệt; xác nhận private peer, TLS/device CA và exact Origin, runtime grants và worker duy nhất, media mount, test isolation. Quiesce đường ghi liên quan và chốt cùng một checkpoint DB/media, bind actor, UUID/revision/digest và preimages trước migration 026/027 và apply manifest 40. Dừng khi preflight có drift; giữ launcher và release rollback theo runbook phía trên. |
| **G4 · Legacy Database Retirement preparation** | Sau G3, ghi thời điểm bắt đầu/kết thúc cửa sổ rollback được Owner duyệt. Xác minh launcher thật, backend dev/test, scheduler, service và worker không còn consumer nghiệp vụ trỏ Local DB cũ. Xác nhận bản backup Local DB/media đọc được, SHA-256 và isolated restore đạt, giữ 14 HOLD, 16 HISTORY, Hyatt audit archive và media chưa xác minh đúng retention. Sau khi hết cửa sổ rollback, ADMIN_LEAD review evidence và Product Owner duyệt riêng đúng cluster/database sẽ retire. Nếu còn consumer, thiếu bằng chứng restore hoặc còn khả năng cần rollback thì giữ nguyên DB. |

**2026-12-06 · G1_CLOSED · G2_CLOSED · G3_AUTHORIZED · G4 LOCKED.** Product Owner nghiệm thu G2 và phê duyệt G3 Production Cutover. Preflight và checkpoint bắt buộc quyết định có thể tiến hành bước ghi hay không.

#### G3 Production Cutover · Preflight

**G3_BLOCKED_AT_PREFLIGHT.** SSH dùng deploy identity và strict host-key checking thành công. Production đang chạy `superez-api:20261204-150614-d7debe2`, mount media đúng `/opt/superez/media` → `/var/lib/superez/media` và có quyền ghi. Chỉ đọc metadata.

| Điều kiện chưa đạt | Hành động để tiếp tục |
|---|---|
| Image G2 được duyệt vắng trên VPS theo cả tag và image ID | Release operator cung cấp đường chuyển image đã đóng băng hoặc registry reference đã duyệt. Sau khi stage, đối chiếu image ID thực tế với G2 và ghi registry digest nếu dùng registry. |
| `shared-admin.superez.site` chưa resolve từ VPS; `fullchain.pem`, `privkey.pem` và `device-ca.pem` vắng ở đường dẫn `/etc/superez/shared-edge/` | DNS/PKI operator provision đúng hostname, TLS chain/key và device CA theo ingress profile. Cấp device certificate bằng kênh bảo mật cho máy localhost được duyệt. Sau đó xác minh private proxy peer, exact Origin và mTLS. |
| Checkpoint chưa được tạo hoặc ký | Chỉ định approval reference, actor Admin đang active cho batch và người ký checkpoint. Khi hai điều kiện hạ tầng đạt, xử lý theo trình tự runbook: preflight canonical, khóa ghi scoped, backup DB/media cùng checkpoint, verify restore và bind preimages trước migration 026/027 hoặc apply. |

Chưa khóa ghi, tạo backup cutover, chạy migration, nhập dữ liệu, bật ingress hoặc chuyển launcher. G4 LOCKED.

##### G3 blocker resolution · PO-DU-G3-001

- **Release staged.** `docker save` → SCP theo SSH đã pin host key → `sha256sum -c` → `docker load`. VPS stage `/opt/superez/backups/g3-release-BZMNwlrN`, archive SHA-256 `0a240df83ec074d92c63f17e9e1ee831085e03f200ca4efd16bb0c52aed83634`. Image ID khớp G2 `sha256:254f0cc121e84d0f3141b6442d3b20be23af7c99bfce76d70972a1ce7d2c9aff`. API đang chạy vẫn là image trước G3.
- **DNS cần thao tác ngoài VPS.** Zone `superez.site` dùng `laocai.vclouddns.com` và `sapa.vclouddns.com`. Truy vấn A chưa có kết quả cho protected host. Tạo **Name `shared-admin`, Type `A`, Value `103.75.187.40`, TTL `300`** trong zone. Giữ nguyên record apex, Admin và ViVu. Chứng chỉ hiện có trên VPS không cover protected hostname.
- **PKI staged.** Đã tạo Device CA, server key/CSR với SAN `shared-admin.superez.site` và chứng chỉ probe clientAuth một ngày trong `/opt/superez/backups/g3-pki-ws4D7GuV` (0700, private keys 0600). Nginx syntax đạt; listener loopback dùng chứng chỉ thử trả 400 khi thiếu device cert và 404 với device cert hợp lệ, upstream ngắt khỏi API. Listener đã dừng. Sau DNS, xin public certificate theo quy trình ACME đã duyệt; nếu cần DNS-01, thêm TXT theo giá trị challenge thực tế. Cấp device cert cho CSR của máy đã duyệt. Docker gateway hiện hành `172.19.0.1` là ứng viên pin; xác minh peer quan sát từ release topology trước kích hoạt. Chưa cài TLS hoặc reload ingress thật.
- **Runtime.** API hiện hành dùng `superez_api_runtime`, không superuser/bypass RLS. Socket ứng dụng đến pooler có TLS và xác minh CA. `pg_stat_ssl` ở phía PostgreSQL báo false cho phiên sau pooler, nên chưa dùng làm bằng chứng TLS cho hop pooler → PostgreSQL. Media mount giữ nguyên.
- **Checkpoint/signature.** Dùng `capture-g2-checkpoint.sql`, `prepare-g2-batch.py` và `g2-accommodation-runtime-grants.sql` hiện có. Giữ 27 KEEP_ONLINE theo expected revision G0, bind revision/digest 12 demo và cặp DB/media backup khi checkpoint khóa ghi được duyệt, yêu cầu Hyatt UUID/slug chưa tồn tại. Manifest SHA-256 `731fd3f215e70f23bf5d8067ca1ac125707de44a182179e1e8e0d9696adc88cb`. Hyatt projected graph SHA-256 `1ba65123e0c417298c681fe034064dbab3d158ec6fe31a624b24b694651109fa`. Xác nhận duy nhất một Admin active qua runtime; Owner/ADMIN_LEAD chỉ định người thực sự thực hiện import và signer.
- **Canonical preflight read-only PASS.** One-shot dùng image đã duyệt và credential operator server-side xác minh đúng cluster/database/migrator, checksum migration 001–025, 39 sản phẩm với 27 KEEP_ONLINE khớp UUID/slug/revision và 12 demo khớp UUID/slug/flag. Hyatt UUID/slug vắng, một Admin active. Đây là kiểm tra trước freeze. Expected revisions/digests cuối gắn với checkpoint DB/media sau khi được nghiệm thu.

Đề xuất dùng chữ ký SSH tách rời. Operator đưa approval reference, image ID, batch ID, actor ID, backup ID và SHA-256 của checkpoint, manifest, graph, paired backup, SQL apply/undo và journal vào tệp bind. Signer dùng key được Owner công nhận, operator dùng public key đã pin trong allowed signers để verify. Không dùng deploy key thay signer.

```bash
ssh-keygen -Y sign -f "$APPROVED_SIGNER_KEY" -n superez-g3-checkpoint checkpoint-binding.txt
ssh-keygen -Y verify -f "$APPROVED_ALLOWED_SIGNERS" -I "$APPROVED_SIGNER_ID" \
  -n superez-g3-checkpoint -s checkpoint-binding.txt.sig < checkpoint-binding.txt
```

##### G3 preflight resumed · PO-DU-G3-001

**G3_PREFLIGHT_READY_FOR_REVIEW.** DNS authoritative `laocai.vclouddns.com`, `sapa.vclouddns.com`, resolver 1.1.1.1 và VPS đều trả A `103.75.187.40`; authoritative AAAA không có. HTTP-01 đi tới đúng VPS. Không có quyền xem toggle OneShield trực tiếp.

- **Public TLS và device.** Let's Encrypt phát hành cert đúng hostname, verify chain/hostname đạt, hết hạn 2027-03-06. Chỉ dùng vhost HTTP-01 tạm; HTTPS protected chưa kích hoạt public. Cert dùng CSR nên cần operator gia hạn thủ công trước hạn. Device workstation được cấp qua CSR, clientAuth verify đạt, hết hạn 2027-01-05. Private key ở lại workstation với ACL giới hạn.
- **Protected transport staged PASS.** Nginx syntax đạt. Public cert + staged mTLS qua loopback và Docker publish trên bridge Production quan sát peer `172.19.0.1`: origin hợp lệ 204, origin khác 403, thiếu device cert 400 và POST 405. Upstream chỉ là probe không có DB credentials. Kiểm tra cuối với Shared API thật, session/RBAC và hai frontend thuộc bước kích hoạt được duyệt; bộ probe này xác minh TLS, origin forwarding và peer binding.
- **Actor và signer chờ xác nhận.** Canonical có một Admin active, UUID kết thúc `97d08`; full UUID giữ trong output operator. Product Owner/ADMIN_LEAD xác nhận người thực hiện batch có đúng account đó. Signer ứng viên Ed25519 `SHA256:qz3i/zI0uePMxHa8Z7MpayEwcmx25I8Qo8Y8MUZITiI`, key riêng 0600 ở staging root-only. Xác nhận người giữ quyền ký và pin public key vào allowed signers trước ký checkpoint. Chưa ký checkpoint thật.
- **Sau review.** Dùng manifest, grants và checkpoint template đã kiểm. Tạo checkpoint thực sau freeze được duyệt, bind expected revisions/digests và backup DB/media, rồi mới xem xét migration/import. G4 LOCKED.

**Technical Review ACCEPTED · Owner Identity Confirmation Pending.** Admin UUID kết thúc `97d08` đã được đối chiếu trực tiếp, với role `ADMIN` và status `ACTIVE`. Fingerprint public key khớp với fingerprint dẫn xuất từ private key. VPS giữ khóa dưới `root:root` với quyền file 0600 và thư mục 0700. Chưa có cá nhân được xác nhận làm signer hoặc public key được Product Owner pin vào allowed signers. Batch import yêu cầu cả actor active được chỉ định và phiên `superez_migrator` được cấp quyền. Sau xác nhận, thực hiện checkpoint theo runbook, rồi kiểm Shared API Production từ hai frontend, TLS/mTLS và authorization trước nghiệm thu G3. G4 LOCKED.

##### G3 execution · PO-DU-G3-001

**G3_PREFLIGHT_ACCEPTED · G3_EXECUTION_AUTHORIZED.** Product Owner xác nhận actor Admin UUID kết thúc `97d08`, execution role `superez_migrator` và ủy quyền ADMIN_AGENT import và ký checkpoint bằng khóa Ed25519 `SHA256:qz3i/zI0uePMxHa8Z7MpayEwcmx25I8Qo8Y8MUZITiI`. Chữ ký là của ADMIN_AGENT theo ủy quyền. G4 LOCKED · Business Launch NO-GO.

- **Backup/restore checkpoint PASS.** Chụp cặp DB/media dưới freeze của Superez API, backup tại `g3-checkpoint-ekWTHsjN` trong backup root hạn chế. API cũ đã mở lại. Isolated PostgreSQL network-none restore đủ 39 products, 25 migrations, 3 media assets, runtime schema USAGE và 6/6 file media khớp. Capture đầu dừng trước khi ghép media, không dùng. Restore TCP loopback chạy lại sau khi probe Unix socket bắt nhầm giai đoạn init.
- **Bind/sign PASS.** Manifest 40, apply/undo và actor journal được sinh offline. Chữ ký SSH namespace `superez-g3-checkpoint` xác minh đúng `ADMIN_AGENT` và fingerprint được duyệt. SHA-256 `checkpoint-binding.txt`: `be0e3753b1f6ac3e04a9fd7f329f14c3f36ba18b5e2f12e79e888f2c06afa4ed`. Check lại revision/digest, demo relationships và SHA-256 media sau khi API cũ mở lại không thấy drift. Checkpoint đã thaw, cần kiểm lại dưới freeze trước apply.
- **G3_EXECUTION_PAUSED_FOR_AUTHENTICATED_E2E.** Browser kiểm thử chưa có phiên Admin Production, `/admin/` chuyển về login và API phiên trả 401. Cần người dùng được duyệt đăng nhập trực tiếp, giữ phiên riêng khi kiểm localhost qua Protected Ingress. Không dùng session fake hoặc reset account. Chưa migration 026/027, import, kích hoạt RC/Ingress hoặc chuyển launcher. API trước G3 trả apex 200; ViVu trả HTTP 404 tại root với TLS verify thành công.

**Frozen recheck · G3_STOPPED_CHECKPOINT_DRIFT.** Sau khi Product Owner báo đã đăng nhập, đã freeze đúng Superez API và xác minh lại chữ ký, Catalog UUID/revision/digest/relationships và media SHA-256, tất cả khớp. Đối chiếu dữ liệu ba schema với backup đã ký phát hiện drift ở `superez_admin.employee_security_audit`, `superez_admin.employee_sessions` và `superez_admin.login_challenges`. Kết quả chỉ ghi tên bảng. Browser điều khiển vẫn ở `/admin/login`, `auth/me` trả 401; không kết luận login cụ thể gây drift. Dừng trước apply và mở lại release cũ. Lần tiếp theo cần xác nhận đúng phiên browser và tạo, kiểm restore, bind, ký checkpoint mới dưới freeze trước migration/import. G4 LOCKED.

**Drift resolution · approval PO-DU-G3-001 giữ hiệu lực.** Đối chiếu hai dump tại VPS cho thấy một `LOGIN/SUCCESS` đúng actor đã duyệt, một phiên mới cùng actor, một login challenge bị loại và đã hết hạn tại mốc capture. Audit và session mới nằm trong cửa sổ so sánh. Không có audit/session bị xóa hoặc chỉnh trong bộ diff. Kết quả phù hợp với login thành công và vòng đời challenge trong API. Không dùng kết quả này để suy ra browser nào có session hợp lệ.

Cửa sổ kiểm thử dùng Chrome local với profile `Default` trong `.local/g3-auth-browser-PO-DU-G3-001`, khác với trình duyệt điều khiển từ xa. Tab login được đánh dấu `G3 PO-DU-G3-001 | Local Chrome verification`. Sau khi `auth/me` của đúng tab trả 200 với Admin actor đã duyệt, freeze Superez API và các writer liên quan, capture DB/media, restore cô lập, bind và ký bằng khóa ADMIN_AGENT. Giữ freeze xuyên suốt checkpoint và apply. Chỉ mở lại release cũ khi dừng trước apply hoặc rollback theo runbook. Sau activation, xác minh session theo origin và đăng nhập lại qua flow chuẩn nếu cần. Giữ nguyên lịch sử audit/session.

**G3_ROLLED_BACK_AT_PRODUCTION_SMOKE · PO-DU-G3-001.** Browser Chrome local xác nhận `auth/me` 200 với đúng actor ADMIN trước freeze và sau rollback. Freeze Superez API được giữ từ capture đến apply. Checkpoint thay thế tại `g3-exec-YT3BxCPR` restore 39 products, 25 migrations, 3 media assets và 6 file media khớp. ADMIN_AGENT signature verify PASS, SHA-256 binding `e1ef80b32a69458ebf25de93b8e0b02aa52d43dace7bbddf7e17acb93a0578ed`. Đối chiếu Catalog và media trong freeze đạt trước migration.

- Migration 026/027, runtime grants và manifest apply đã commit. Sau apply có 40 products và 22 Hyatt Room UUID. Lượt production smoke thất bại sau khi candidate start. Script ghi phase `production_smoke` nhưng chưa lưu giá trị của từng assertion, nên chưa cô lập được điều kiện hỏng. Không tính authenticated E2E hai frontend đạt.
- Rollback app khôi phục image `superez-api:20261204-150614-d7debe2`, release pointer và apex snippet; Protected Ingress public đã tắt. Readiness 200 và phiên Admin 200. ViVu giữ container và TLS thành công. Launcher chưa chuyển.
- Selective undo đã commit: 12 demo placements và 3 links được khôi phục, 27 sản phẩm nghiệp vụ vẫn public. Undo giữ Hyatt trong canonical ở **Archived/Closed revision 44**, 22 rooms, 0 placements. Tổng vẫn 40 products; schema giữ **001–027**. Không có 028. Checksum media khớp; audit giữ provenance import/undo.
- Trước lượt kế tiếp, thu bằng chứng riêng cho apex readiness, Protected Ingress có/không có device cert, image ID và worker. Chuẩn bị bản resume từ trạng thái sau undo đã xác minh. Apply gốc yêu cầu 25 migration và Hyatt UUID/slug vắng; không chạy lại nó trên canonical hiện tại. G4 LOCKED · Business Launch NO-GO.

##### G3 smoke diagnosis và resume · PO-DU-G3-001

**G3_RESUME_READY_FOR_REVIEW.** Lượt retry Production chờ ADMIN_LEAD nghiệm thu.

| Hạng mục | Evidence |
|---|---|
| Smoke assertion thất bại | 20:14:16 ngày 2026-12-06: apex readiness 200, Protected Ingress có device cert 502, thiếu device cert 400. Lỗi là cặp expected `200/400` nhận `502/400`. Nginx ghi `upstream prematurely closed connection while reading response header from upstream`. TLS/mTLS đã đi qua; request có cert mới tới upstream. Docker ghi candidate start và sau đó bị dừng trong rollback, exit 137 sau khoảng stop grace 20 giây. Log ứng dụng của container đã bị Docker xóa khi recreate, nên chưa đủ bằng chứng xác định nguyên nhân khiến upstream đóng kết nối ban đầu. |
| Sửa smoke và regression | [Smoke runner](../../scripts/production/g3-resume-smoke.mjs) ghi JSON per attempt với expected, actual, HTTP status, request ID và reason. Nhánh protected gắn edge request ID cả khi Nginx sinh 502. Bounded retry chỉ áp dụng cho readiness và các lỗi transport/gateway đã liệt kê; readiness vẫn cần payload `ready` và canonical marker; thiếu cert phải 400. Unit 2/2. Targeted production-profile `g3-smoke-f8c47847` dùng đúng G2 image, PostgreSQL TLS, mTLS Nginx, runtime grants và một worker. Healthy 200/200/400. Mô phỏng upstream đóng kết nối cho protected request đầu, thu được 502 có edge ID, sau đó 200 có API request ID; negative mTLS vẫn 400. Đây là tái hiện chế độ lỗi, không chứng minh nguồn phát sinh disconnect lần trước. |
| Release/Production hiện tại | Giữ image ID G2 `sha256:254f0cc121e84d0f3141b6442d3b20be23af7c99bfce76d70972a1ce7d2c9aff`; không có build input delta. Chỉ đổi smoke tool và protected Nginx template ngoài image. Old API trên schema 027 đang running exit 0, readiness/apex 200, một worker marker, mount `/opt/superez/media` đúng. TLS verify thành công trên apex và ViVu; root ViVu trả 404. Production config giữ `verify-full`, Admin/notifications bật và pin `172.19.0.1`. Không retry Production. |
| Resume manifest | [Capture](../../scripts/production/capture-g3-resume.sql) và [generator](../../scripts/production/prepare-g3-resume.py) bind 40 UUID/revision/digest, 27 KEEP_ONLINE, đúng 12 demo, Hyatt revision 44 Archived/Closed và 12 demo placements/3 related links. SQL guard pin DB/system ID, migrator, actor và migration 027; lock graph, kiểm payload Hyatt và không có Product Media/link/placement ngoài scope. Apply đổi Hyatt Archived → Draft qua UPDATE và trigger revision, giữ Closed. Audit dùng actor thật. Restore riêng từ canonical sau rollback: dry-run giữ 44; apply **45 Draft/Closed**, 22 rooms, demo placements/links 0/0; undo **46 Archived/Closed**, 22 rooms, 12/3. Không import lại hay apply migration. |

Artifacts review và restore evidence nằm ở `g3-resume-rehearsal-KeOrjtAt` trong backup root hạn chế. Canonical review artifacts được sinh từ đọc trực tiếp để review. Tại lần thực thi đã duyệt, chụp lại DB/media sau khi freeze writer, verify restore, bind checkpoint mới và ký với signer đã duyệt. Dùng SQL mặc định rollback nếu thiếu `g3_commit`. Giữ app rollout log, log Nginx tương ứng request ID, `docker inspect` trạng thái/start/exit và worker marker **trước khi recreate container trong rollback**. Khi smoke thất bại, giữ batch undo có revision/digest guards; dừng nếu phát hiện phát sinh ghi. G4 LOCKED · Business Launch NO-GO.

##### G3 conditional retry · PO-DU-G3-001

**G3_RETRY_ROLLED_BACK_AT_APEX_READINESS.** Admin xác thực 200 đúng actor trước freeze và sau rollback. Image G2, system identity, baseline rev44/027 và 40 UUID/revisions/digests đạt. Freeze liên tục qua backup, restore, bind/sign và apply. Checkpoint `g3-retry-n8atPqrN` restore 40 products, 27 migrations, runtime schema USAGE, 3 media assets và 6 file media. Chữ ký ADMIN_AGENT verify đạt; binding SHA-256 `3e7c3261055f747e1a8e38d05511b3a3e3ee32e09716a2584400fba4599847cb`. Resume apply giữ 001–027, đưa Hyatt rev44 → Draft/Closed rev45, giữ 22 Room UUID.

| Gate | Evidence |
|---|---|
| Protected readiness và mTLS | Startup attempts 502, 502, 200; Nginx ghi upstream TCP connection reset tại hai request đầu. Negative mTLS 400 và không có upstream request. Candidate trước khi stop ở running, restart count 0, OOM false, image ID đúng, một worker start. Lỗi 502 hết trong bounded startup window. Chưa chạy steady window do apex gate thất bại. |
| Gate làm rollback | `https://superez.site/health/ready` trả 200 `text/html` từ SPA fallback; direct backend `127.0.0.1:3103/health/ready` trả 200 JSON. Vhost apex không có exact readiness location. Smoke từ chối payload HTML dù status 200. |
| Evidence giữ trước rollback | `candidate.log`, `candidate-state.txt`, `startup-smoke.jsonl`, `protected-access.log`, `protected-error.log`, `nginx-service.log` tại backup root `g3-retry-n8atPqrN`. Log protected có edge request ID và upstream status/timing. |
| Trạng thái sau rollback | API cũ, pointer cũ, apex config trước G3 và Protected Ingress tắt. Manifest undo đã commit. Canonical 40, 27 nghiệp vụ public, Hyatt **Archived/Closed rev46**, 22 rooms, 12 demo placements và 3 links. Media checksum khớp. ViVu container giữ nguyên và TLS verify thành công. Launcher mặc định chưa đổi. |
| Sửa đã thử cô lập | [Apex Nginx template](../../infrastructure/nginx/superez.site.conf.example) thêm exact `/health/ready` tới API. Production profile cô lập `g3-smoke-2625e789` tái hiện HTML 200 bị từ chối; thêm route thì apex JSON 200, Protected 200 và thiếu device cert 400. Fault-injection 502→200 vẫn đạt. Smoke bổ sung MIME vào JSON diagnostics. Không sửa release image hoặc deploy config. |

Batch đã duyệt pin rev44 nên không chạy lại sau undo. Lượt kế tiếp cần review exact readiness location và tạo resume checkpoint cùng batch mới từ rev46; tiếp tục giữ revision monotonic, schema 027 và PO-D08. G4 LOCKED · Business Launch NO-GO.

##### G3 infrastructure-first execution · PO-DU-G3-001

**G3_READY_FOR_FINAL_ACCEPTANCE · 2026-12-07.**

- **Phase A PASS.** Canonical readiness là `/api/health/ready`; upstream API dùng `/health/ready`. Apex legacy path trả 308 về canonical. Smoke kiểm MIME JSON, payload readiness và canonical marker trên protected host. Candidate trên PostgreSQL TLS schema 027 cô lập đạt ba vòng liên tiếp, exact Origin, mTLS, pinned ingress, session isolation, CSRF, media và SSE; diagnostics `g3-phase-a-ab09f944`. One-shot read-only trên canonical khớp checksum 001–027, TLS, runtime grants và RLS.
- **Phase B PASS.** Isolated restore từ rev46 chạy dry-run, apply rev47 Draft/Closed, undo rev48 Archived/Closed; giữ 22 UUID, undo khôi phục 12 placements và 3 links. Evidence `g3-rev46-qmKiVDc1`.
- **Phase C PASS.** Freeze liên tục, restore 40 products/27 migrations/3 assets và 6 file media. Checkpoint `g3-final-Wngf6vzM`, ADMIN_AGENT verify signature, binding SHA-256 `0e72a611d9d40052a9e61e820c6a147af1af5fc28c08c2f91ccf6dfe7465f3a1`. Apply giữ schema 027, 40 products, Hyatt rev47 Draft/Closed và 22 rooms. Candidate ID G2 giữ nguyên, startup 502 hồi phục trong cửa sổ retry; steady smoke ba vòng 200/200/400, một worker, 0 restarts/OOM. Diagnostics giữ trong checkpoint. ViVu container healthy và TLS verify thành công.
- **Local và browser.** Launcher mặc định frontend-only qua mTLS Shared API tại `https://localhost:3443`; dev/test backend riêng qua `-IsolatedBackend`. Bridge xác minh chuỗi Let’s Encrypt với depth 3, giữ verify và chứng chỉ localhost. Browser hai origin đã xác thực đúng Admin, đọc cùng Hyatt UUID/rev47, 22 Room UUID, preview KO/VI payload, cùng page Private Tour, SHA-256 cùng file media, CSRF 403 và SSE 200 có event. Browser Production E2E xác minh shared data/media bằng read-only; ghi media và session replay được kiểm trên Phase A cô lập.

G4 LOCKED · Production Business Launch NO-GO. Local DB cũ còn nguyên.

##### Post-Cutover Stabilization

**G3_ACCEPTED · PO-DU-G3-001 · 2026-12-07.** ADMIN_LEAD nghiệm thu G3. Shared API và Protected Ingress phục vụ Local và apex. Launcher mặc định dùng Shared API; phát triển backend riêng dùng `-IsolatedBackend`. G4 LOCKED · Production Business Launch NO-GO.

- Kiểm tra hậu cutover: 3 vòng apex/protected JSON readiness đạt 200/200 và thiếu device cert trả 400. Protected access log hiện có không ghi 502. Candidate có 0 restart/OOM, một worker start và 0 unavailable marker; canonical media mount đúng và RW. ViVu healthy.
- Freeze đã giải phóng ở tầng vận hành: release lock tự do, không có lock chờ trên bảng Catalog, không có override read-only cho runtime. Quyền UPDATE Catalog theo cột và quyền INSERT audit vẫn có, dưới RLS hiện hành. Xác minh ghi end-to-end đang chờ Product Owner chỉ định một thay đổi nghiệp vụ thật; lượt này không tạo fixture canonical.
- Backup DB/media, chữ ký, manifest, apply/undo SQL và actor journal được kiểm checksum tại `g3-final-Wngf6vzM`. Launcher mặc định fail-closed khi TLS verification bị tắt và không đi vào nhánh backend cô lập.

**STABILIZATION_ACCEPTED · G0/G1/G2/G3 CLOSED.** ADMIN_LEAD chấp thuận kết quả hậu cutover. Shared API ACTIVE. Phép xác minh ghi/đọc hai origin chờ một thay đổi nghiệp vụ do Product Owner xác nhận. Giữ backup, rollback artifacts, Local DB và media cũ.

**Rollback window đã chốt:** tối thiểu 7 ngày, sớm nhất 2026-12-14 cùng giờ nghiệm thu (Asia/Bangkok). Chỉ đề xuất G4 khi đã hết cửa sổ rollback, readiness ổn định, không có 502 ngoài startup hoặc lỗi bảo mật/worker, thay đổi nghiệp vụ đã xác nhận đọc được từ cả hai origin, backup DB/media cùng chữ ký và undo kiểm được, có kế hoạch giữ post-cutover writes và không còn consumer trỏ Local DB/media cũ. Product Owner phê duyệt G4 riêng.

##### Local Runtime Simplification Audit

**LOCAL_RUNTIME_SIMPLIFICATION_READY_FOR_REVIEW · 2026-12-07.** Audit chỉ đọc. Phân loại dưới đây áp dụng cho đề xuất, chưa triển khai.

**Runtime quan sát.** Web 3000, Admin 4302, HTTPS gateway 3443, bridge 4443 và dev PostgreSQL 55431 đều có listener loopback. Không thấy API 3103 hoặc test PostgreSQL 55432 lắng nghe. GET Catalog tại 3000 và 3443 trả JSON 200, mỗi trang đầu 20 mục. HTTPS kiểm bằng trust leaf workstation. Bridge readiness trả 200 và canonical marker. Admin `auth/me` trả 403 `INVALID_ORIGIN` với HTTP 3000 và 401 `AUTH_REQUIRED` với HTTPS 3443 khi chưa có session.

**Chẩn đoán 3000.** Khi chạy trực tiếp `npm run dev:web` mà thiếu cấu hình launcher, Vite mặc định proxy API đến 3103. Cổng này không có listener trong Shared runtime, nên cấu hình đó có thể làm Catalog lỗi. Vite đang chạy hiện trả GET Catalog 200, vì vậy chưa tái hiện được lỗi đọc Catalog từng báo. Đã tái hiện lỗi origin Admin 403. Tài liệu hiện hành còn hướng người dùng vào 3000, dễ chạy nhầm workflow.

| Đường dẫn / thành phần | Phân loại | Chức năng, dependency và điều kiện |
|---|---|---|
| `scripts/local/start-development.ps1` mặc định | SIMPLIFY | Start Docker bridge, probe TLS/canonical rồi gọi launcher frontend. Giữ làm entry command duy nhất; thêm lifecycle record, kiểm owner và readiness trước reuse. |
| `start-development.ps1 -IsolatedBackend` | REMOVE khỏi workflow thường | Nhánh cũ khởi động PostgreSQL/API, chuẩn bị Catalog và phục vụ UI HTTP. Tách công cụ engineering opt-in với DB/media riêng trước khi bỏ switch. |
| `scripts/local/{start-shared-frontend.ps1,shared-frontend-probe.mjs}` | INTERNAL_ONLY | Hai Vite child, TLS/ready/auth probe. Shutdown hiện dựa vào finally. Bổ sung lifecycle quản lý được từ terminal khác và recovery khi launcher bị ngắt. |
| `apps/web/vite.config.js`, `apps/admin/vite.config.ts` | INTERNAL_ONLY / SIMPLIFY | Vite loopback 3000/4302, strict ports. Profile thường yêu cầu HTTPS bridge, bỏ mặc định 3103 và nghiệm thu WebSocket HMR cho cả hai app. |
| `infrastructure/nginx/superez-local-shared-bridge.conf.example` | KEEP / INTERNAL_ONLY | 3443 là browser origin, 4443 dùng nội bộ. Giữ TLS SNI, chain validation, mTLS, exact Origin, SSE streaming và upload limits. Bổ sung WebSocket upgrade qua gateway; nghiệm thu HMR thực tế trước rollout. |
| `.local/g3-device-po-du-g3-001/`, G3 browser profiles, runtime logs/lock | PROTECTED_UNTIL_G4 / INTERNAL_ONLY | Device enrollment, trust leaf và evidence. Giữ ACL, key ngoài Git, quản lý expiry/rotation. Chỉ dọn log khi owner xác minh hết retention. |
| Root `.env`, `apps/web/.env*`, `apps/api/.env.example` và `SUPEREZ_*_ORIGIN` | SIMPLIFY / TEST_ONLY | Kiểm tên biến, không xuất giá trị. Có biến Mapbox frontend và cờ synthetic intake. Chuyển cờ synthetic về test profile sau khi đối chiếu caller. Launcher cấp proxy HTTPS loopback; API URL tương đối, DB secrets chỉ server/test. |
| Root/workspace `package.json`, `.vscode/settings.json` | SIMPLIFY | Root `dev:web` chạy Vite riêng, `dev:api` chạy backend. Đổi alias mặc định sau review, giữ lệnh cấp thấp cho tooling. IDE hiện có settings, không có launch/tasks; IDE task tương lai gọi lệnh chính thức. |
| `infrastructure/docker/compose.dev.yml`, DB dev `.local/postgres/dev-data`, media `.local/media-storage`, API 3103 | PROTECTED_UNTIL_G4 / NEEDS_DECISION | DB 71.300.717 B, media 26.119.810 B. Launcher Shared không cần chúng. Xác minh owner, consumer và rollback trước mọi thay đổi legacy runtime. |
| `infrastructure/docker/compose.test.yml`, `.local/postgres/test-data`, `apps/api/tests/support/` | TEST_ONLY | Test cluster 55432, 1.569.137.837 B. Giữ database-target guard, disposable config/provision/runner, registration và cluster system ID/start epoch/role checks. |
| `apps/admin/playwright.config.ts`, `apps/admin/tests/server.ts`, workspace test scripts | TEST_ONLY / SIMPLIFY | E2E mặc định 4302/3103 dễ trùng runtime và có external override. Dành port riêng, yêu cầu chứng minh mục tiêu disposable trước mutating specs, dùng media và credentials riêng. |
| `README.md`, `AGENTS.md`, `.agents/*CONTEXT.md`, Registry/Handoff, `docs/guidelines/DEVELOPMENT.md` và runbook | SIMPLIFY | README còn hướng dẫn Vite 3000, AGENTS và Development còn ghi HTTP 3000 là entry point. Thay hướng dẫn hiện hành sau nghiệm thu launcher. Giữ URL trong evidence lịch sử. |
| `apps/{web,admin,api}/dist`, Vite cache/browser outputs | REMOVE có điều kiện | Dist lần lượt 39.919.780 / 3.457.118 / 276.134 B. Xác minh preview/API process và task owner không còn dùng trước khi dọn, giữ evidence cần thiết theo retention. |
| `.local/g2-rc-*`, `.local/g3-release-*`, `.local/data-unification-*`, checkpoint/rollback | PROTECTED_UNTIL_G4 | Frozen build inputs, backup, certificate và signed journal. Giữ nguyên để có thể rollback. |

**Workflow đề xuất.** Start bằng `./scripts/local/start-development.ps1`; stop bằng `./scripts/local/stop-development.ps1` (chưa tồn tại). Start chỉ quản lý gateway/bridge và Vite thuộc lượt launch. Ghi PID kèm thời điểm start và container ID; stop kiểm ownership trước khi dừng đúng workload. Không stop PostgreSQL, Docker engine hoặc process của agent khác.

Customer và Admin dùng `https://localhost:3443/` và `/admin/`. HMR dùng `wss` trên 3443 với đường dẫn WebSocket riêng cho Web/Admin. Relative API qua mTLS bridge, session riêng theo exact Origin với Secure/HttpOnly, CSRF và RBAC. Media đi qua canonical API, giữ Range, SSE streaming và upload limit. Nếu TLS, Origin, canonical marker hoặc upstream không đạt, fail-closed và báo lỗi rõ ràng. Không fallback 3103 hoặc Local DB. Phối hợp WEB_AGENT trước khi sửa Vite, package/IDE hoặc test runner.

**Engineering/test.** Backend riêng chạy trên DB disposable đã đăng ký. Xác minh server identity, database/role marker trước migration, fixture, mutation và teardown. Dùng credentials riêng theo vai trò, media root theo run ID, port riêng và test-only session. External override của mutating E2E phải fail-closed nếu chưa chứng minh mục tiêu disposable; read-only checks có thể trỏ endpoint review theo phạm vi được duyệt. Kiểm HMR, startup/shutdown, hai origin và fail-closed trước khi bỏ launcher cũ khỏi workflow thường. G4 LOCKED.

##### Local Runtime Simplification Implementation

Launcher mặc định chỉ start gateway Docker và Vite loopback. Đường 4443 nằm trong container. Vite chạy với wrapper đọc cấu hình app hiện có, vô hiệu proxy API của Vite cho workflow Shared, từ chối HTTP trực tiếp (403) nếu thiếu header do gateway cấp, và quảng bá WSS qua 3443. Gateway chấm dứt TLS browser, giữ mTLS upstream và kiểm JSON canonical trước khi spawn frontend. Lệnh stop gửi tín hiệu cho lượt start đang giữ lock; launcher tự đóng đúng child process và container do mình tạo. Khi record stale, lệnh stop yêu cầu đối chiếu owner.

Kiểm thử trên gateway loopback cô lập: Customer/Admin/Marketplace, canonical readiness và Catalog trả 200; Admin không session trả 401; gọi Vite trực tiếp trả 403; handshake WSS hai app trả 101. PowerShell parse đạt, TLS verification tắt bị từ chối và start trên cổng 3443 đang dùng bị từ chối. Cổng chính thức vẫn do runtime trước thay đổi sử dụng; giữ nguyên để bảo vệ công việc Hyatt của WEB_AGENT. Cần xác minh start/stop/restart trên 3443, Admin session và media trên launcher mới sau khi owner giải phóng cổng. Không sửa canonical, Production runtime, Local DB/media hoặc rollback artifacts. G4 LOCKED.

**RUNTIME_SWITCH_ACCEPTED · LOCAL_RUNTIME_SIMPLIFICATION_READY_FOR_ACCEPTANCE.** Product Owner cho phép chuyển và WEB_AGENT đã bàn giao checkpoint Hyatt. Khi kiểm tra, launcher mới từ demo Home đã giữ các cổng. Đối chiếu container label với run ID, dùng stop chính thức, xác nhận 4/4 cổng trống và start lại đúng 3443. Customer, Admin, Marketplace, canonical readiness và WSS Web/Admin đạt. Phiên ADMIN trả 200, Hyatt Shared rev48 với 22 phòng và 5 địa điểm trong preview; file Shared Media trả 200 và có dữ liệu. Chỉ publish cổng 3443, 4443 nội bộ container. Để launcher mới chạy và bàn giao WEB_AGENT qua Handoff. Local DB/media và rollback artifacts giữ nguyên. G4 LOCKED.
