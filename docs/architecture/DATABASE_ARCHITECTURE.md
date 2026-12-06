# Database Architecture — Super EZ Tour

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
