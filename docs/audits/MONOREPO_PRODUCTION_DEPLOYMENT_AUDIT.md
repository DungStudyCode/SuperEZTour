# DEPLOY-AUDIT · Audit production và Implementation Plan

Ngày 2026-12-01 · REVIEW · Production **NO-GO**. Phạm vi ghi là báo cáo audit. Đầu mối đề xuất là ADMIN_AGENT, WEB_AGENT review phần Customer và Admin/API ingress liên quan Customer. Chỉ khảo sát source, triển khai hiện có và hạ tầng. Mốc Git quan sát được là `b993828`; working tree có thay đổi và file chưa theo dõi của các task đang chạy. Kết quả đọc source mô tả working tree, chưa định danh release candidate.

## 1. Current Architecture

**Đã xác minh từ repo.** Root dùng Node 24, npm Workspaces `apps/*` và `packages/*`, một root lockfile. Node local là 24.11.0. Cả ba app phụ thuộc `@superez/contracts`, package xuất JS, types và schemas trực tiếp, không có bước compile riêng. Admin còn đọc schema notification trực tiếp từ `apps/api/src/modules/notifications/response.json` tại build. Cần giữ source này trong build context Admin. Admin không cần API đã compile để build. Root `npm run build` chỉ chạy Web và API. [Workspace](../../package.json) · [Lockfile](../../package-lock.json) · [Contracts](../../packages/contracts/package.json) · [Admin build](../../apps/admin/vite.config.ts).

| App | Build và đầu ra theo cấu hình | Runtime và ingress |
|---|---|---|
| Customer | `npm run build:web` → `apps/web/dist/`; Vite React SPA tại `/` | Nginx static. Consultation gọi `/api/v1/leads` cùng origin. Synthetic intake dùng `VITE_HANOI_SYNTHETIC_*` và điều kiện `DEV`. Catalog client trong working tree gọi `/api/v1/catalog`; xác nhận route được đưa vào release và hành vi khi catalog đóng. |
| API | `npm run build:api` → `apps/api/dist/`; entry `dist/server.js` | Node 24, Fastify, rate-limit, PostgreSQL client `pg`, contracts, SQL migrations và dependencies runtime từ lockfile. Swagger packages nằm trong dependency tree; docs bị chặn trong production. Dockerfile build từ root, chạy user `node`, port container 3103. |
| Admin | `npm run build --workspace @superez/admin` → `apps/admin/dist/`; typecheck trước Vite | Nginx static. Vite base `/admin/`, Router basename `/admin`, API client tương đối `/api/v1/admin` với credentials cùng origin. |

Dev proxy Vite phục vụ Web/Admin local. Production cần Nginx định tuyến riêng cho SPA, API và assets. API có cấu hình `NODE_ENV`, `HOST`, `PORT`, `DATABASE_URL`, `MIGRATION_DATABASE_URL`, `DATABASE_SSL_MODE`, `DATABASE_CA_FILE`, pool, body và rate limits. `ALLOWED_ORIGINS` kiểm tra origin hợp lệ và HTTPS trong production. Cần xác minh từng route khi mở tính năng. Biến này không cấu hình một lớp CORS toàn cục; Admin kiểm tra chính xác `ADMIN_ORIGIN` và dùng CSRF. Production bắt buộc DB TLS `verify-full`. Admin, intake, OpenAPI và catalog demo có guard production theo source hiện tại. Giữ các gate đóng cho tới khi có phê duyệt và kiểm chứng tương ứng. [Web Vite](../../apps/web/vite.config.js) · [API config](../../apps/api/src/config/env.ts) · [API app](../../apps/api/src/app.ts) · [Admin auth](../../apps/api/src/modules/admin/routes.ts).

## 2. Existing Deployment Audit

| Thành phần | Đã xác minh ở repo và hướng xử lý |
|---|---|
| PowerShell deploy | Đã hỗ trợ monorepo Web: build, kiểm tra HTML/assets/GLB, SCP, gọi remote activation, health HTTPS/SPA/ViVu, thử rollback khi health fail. Dùng lại pipeline. Hiện chỉ có Web, mặc định root, preflight `accept-new`, dry-run có thể xóa/rebuild dist local, `SkipBuild` thiếu provenance, kiểm tra file count và kích cỡ GLB chưa bảo đảm toàn vẹn nội dung. Kiểm tra release tồn tại và tạo thư mục là hai thao tác; cần khóa và atomic staging phía server. |
| PowerShell rollback | Dùng current/previous, hỏi xác nhận, có dry-run và kiểm tra symlink sau thao tác. Chỉ ghi mã HTTP của Web/ViVu sau rollback; cần kiểm tra bắt buộc và exit khác 0 nếu trạng thái sai. |
| Runbook và Nginx | Runbook mô tả Web atomic symlink, API tương lai và ingress thử nghiệm Admin/SSE. Nginx sample cùng origin chỉ là template. Quy tắc immutable cho cả `/assets/` cần thu hẹp về file content-hashed. Health và fallback riêng theo namespace. |
| Dockerfile và Compose | API Dockerfile multi-stage, prune dev deps, copy contracts và migration. `compose.dev.yml` và `compose.test.yml` chạy PostgreSQL 17.7 với volume riêng và port loopback 55431/55432. Cần cấu hình production riêng trong cùng hệ deployment. Kiểm chứng image Linux, workspace symlink và dependency resolution bằng cold build. |
| Shell trên VPS | Hai file `/opt/superez/scripts/{deploy,rollback}.sh` là root:root, mode 750. Đã đọc các nhánh kiểm tra và đổi pointer qua SSH. Deploy kiểm regex release ID, thư mục, HTML và assets; cập nhật previous rồi current bằng `mv -Tf`. Rollback resolve previous và đổi current rồi previous. Giữ atomic rename cho từng pointer; cả cặp chưa atomic, tên symlink tạm cố định và đoạn logic đã đọc thiếu khóa, checksum và xác minh target nằm trong release root. SHA-256 deploy `23c680d9e951b6f8a4102eda70726b69f22a3e10ea1cd1d80166c129456cdc1a`, rollback `bcc159ec77c8d9c70ae84f5fb805c1fb9ac8096fd9a27fcdef6a5234a0a00756`. |

[Deploy](../../scripts/deployment/deploy.ps1) · [Rollback](../../scripts/deployment/rollback.ps1) · [Deployment](../operations/DEPLOYMENT.md) · [Development](../guidelines/DEVELOPMENT.md) · [Dockerfile](../../apps/api/Dockerfile) · [Docker context](../../apps/api/Dockerfile.dockerignore) · [Compose dev](../../infrastructure/docker/compose.dev.yml) · [Compose test](../../infrastructure/docker/compose.test.yml) · [Nginx sample](../../infrastructure/nginx/superez.site.conf.example).

## 3. VPS Resource Assessment

**Đã xác minh qua SSH chỉ đọc, khoảng 13:15 UTC+7.** Host key khớp `known_hosts`. Truy cập SSH agent từ sandbox thất bại ở lần đầu; lượt được phép truy cập agent hoàn tất kiểm kê.

| Nhóm | Kết quả tại thời điểm đo |
|---|---|
| Tài nguyên | 2 vCPU; RAM 3.915 MiB tổng, 3.177 MiB available; swap 0; load average 0.00/0.00/0.00. Filesystem chung cho root/releases/Docker 60 GiB, 55 GiB available, 10% sử dụng; inode 1%. |
| Listener | TCP 80/443 Nginx, 24700 SSH trên IPv4/IPv6. Loopback 3000 ViVu, 8429 và 9099 monitoring agents; local resolver port 53. Không thấy listener TCP 3103 hoặc 5432. Node không có trên PATH của phiên khảo sát. Không thấy PostgreSQL/MongoDB systemd unit trong inventory và không có DB container đang chạy; DB từ xa của ViVu nằm ngoài phạm vi kiểm tra. |
| Docker / ViVu | Container đang chạy `vivu-backend:1.0.0`, bind `127.0.0.1:3000`, snapshot 0,46% CPU và 137,8 MiB / 1 GiB. Có `vivu-network` và hai named volumes ViVu. Chỉ lấy metadata. |
| Web | Root `/var/www/superez/current`, SPA fallback; GLB/GLTF cache 1 giờ, `/assets/` cache 1 năm, index buộc revalidate. Hai releases, current `20261123-232737` (40 MiB), previous `20261119-01` (15 MiB). Runbook yêu cầu giữ ít nhất năm khi đã tích lũy đủ. Live vhost chưa có ingress Super EZ Tour API/Admin trong cấu hình đã đối chiếu. |
| DNS/TLS | Local DNS trả IP của VPS cho `superez.site` và `api.vivu.site`; A/AAAA/CNAME của hai subdomain đề xuất trả NXDOMAIN. Cert Customer phủ apex và www, hết hạn 17/02/2027; cert ViVu phủ api.vivu.site, hết hạn 10/02/2027; certbot.timer đã được lên lịch. Từ VPS, HTTPS Customer root, deep link Hà Nội và ViVu health đều trả 200, TLS verify result 0. |

**Đánh giá có điều kiện.** Snapshot cho thấy còn dư RAM và đĩa để cân nhắc hai static site và một API nhỏ; CPU chỉ có 2 vCPU và không có swap. Chưa đủ bằng chứng phê duyệt chạy đồng thời cả ba app với ViVu hoặc đặt PostgreSQL trên cùng máy. Cần chuỗi số liệu giờ cao điểm, kiểm chứng renew thực tế, quota runtime và staging soak. Dùng kết quả D0/D5 để chọn DB và quyết định cutover.

**Đề xuất đo và ra quyết định.** Đo peak/p95 CPU, RAM, swap, I/O, dung lượng file, requests, SSE concurrency, pool connections và log growth. Tính thêm dung lượng để giữ hai API image đang hoạt động/rollback, ít nhất năm static releases, assets cũ và backup staging. Build ngoài VPS. Nếu workload Super EZ Tour gây swap, tranh chấp disk/CPU hoặc làm ViVu vượt ngưỡng đã duyệt, chuyển DB ra managed/private hoặc tách host. Chốt ngân sách theo số đo và thử tải cô lập trước cutover.

## 4. Production Architecture Proposal

**Đề xuất để duyệt.** Customer tiếp tục `superez.site`. Admin ở `admin.superez.site/admin/`, redirect từ `/` tới `/admin/`, giữ nguyên base Vite và router. Nginx serve hai static roots riêng. Customer vhost proxy các public paths cần thiết cùng origin. Admin vhost proxy đúng namespace Admin, gồm SSE, về cùng Fastify upstream. `api.superez.site` là hostname ứng viên cho public API có allowlist hoặc tích hợp đối tác. Admin browser tiếp tục dùng API cùng origin trên Admin vhost. Có thể trì hoãn public API hostname trong lần đầu nếu chưa có consumer được phê duyệt.

Provision DNS A và AAAA khi IPv6 listener được xác minh, kiểm tra cả authoritative và public resolver. TLS SAN phải phủ hostname thực tế, có chuyển HTTP→HTTPS, renewal rehearsal và expiry alert. Đánh giá ACME challenge phù hợp từng vhost, review diff và lệnh reload có phê duyệt riêng do Nginx dùng chung. Xác nhận không trùng listen/server_name với ViVu. Customer SPA fallback chỉ áp dụng HTML navigation, API lỗi JSON hoặc access denial phù hợp, asset thiếu trả 404.

API image theo digest trên project/network Super EZ Tour, publish tới host loopback trên port đã xác minh trống. Mô hình hai slot để kiểm tra candidate rồi đổi upstream trong maintenance window đã duyệt. Việc chạy song song cần kiểm chứng worker/outbox và tổng pool; nếu chưa an toàn, candidate readiness ở staging và chuyển một instance trong cửa sổ outage đã duyệt. PostgreSQL riêng, qua private network hoặc private endpoint managed, xác minh CA và hostname. Giới hạn CPU/RAM/PID/log/pool, graceful shutdown và timeouts. Health nội bộ `/health/live` và `/health/ready`; probe bên ngoài phân biệt TLS, route, app và dependency. Theo dõi latency, 5xx, readiness, SSE count, backlog, cạn tài nguyên, backup và alert delivery.

## 5. Deployment Directory Structure

| Đường dẫn đề xuất | Nội dung |
|---|---|
| `/var/www/superez/{releases/<id>,current,previous}` | Giữ layout Web hiện tại theo runbook. |
| `/var/www/superez-admin/{releases/<id>,current,previous}` | Static Admin releases độc lập. |
| `/var/www/{superez,superez-admin}/asset-store/` | Asset hashed theo app, giữ qua rollback và tab cũ; verify byte parity khi trùng tên. |
| `/opt/superez/{scripts,api/releases,api/current,api/previous,staging}` | Helper hiện có được nâng cấp, metadata digest và cấu hình slot theo release, staging riêng trước activation. |
| `/etc/superez/`, `/run/lock/superez/` | Cấu hình runtime và secrets bảo vệ ngoài release; lock scoped Super EZ Tour. |
| Volume hoặc private provider riêng | Dữ liệu PostgreSQL nằm ngoài release, backup mã hóa lưu ngoài host. |

## 6. Deployment CLI Design

Giữ hai entry point hiện có trong `scripts/deployment/`. CLI đề xuất nhận `deploy.ps1 -Target Web|API|Admin|All [-DryRun]` và `rollback.ps1 -Target Web|API|Admin`. Giữ `npm run deploy:dry-run` cho Web. Chạy từ thư mục script hoặc dùng đường dẫn đầy đủ tương đối từ root. Dùng cú pháp PowerShell 5.1/7, đối chiếu quoting OpenSSH, UTF-8/LF manifest, native exit codes, và exit khác 0 cho lỗi. Giữ tham số mặc định Web cho tương thích sau khi xác nhận caller.

1. Preflight xác minh Node/npm/lockfile, host-key pin, danh tính SSH, cổng, quyền, disk headroom và compatibility. Build từ commit sạch được duyệt. Từ chối tracked/untracked thay đổi liên quan build; artifact sẵn có phải khớp commit, lockfile, build inputs và digest đã duyệt. Dry-run in target, order, compatibility và hành động dự kiến; không gọi SSH/SCP hoặc ghi server. Build kiểm tra nếu được chọn chỉ ghi thư mục tạm riêng.
2. Build/Web/Admin/API có thể chạy độc lập từ cùng snapshot sau install/contract checks. Staging cả bộ trước khi sửa state. Manifest SHA-256 từ danh sách file chuẩn hóa, kích cỡ, commit, contract version và image digest. Verify manifest và provenance server-side; chống path traversal/symlink thoát release. Stage khác tên, hoàn tất rồi rename cùng filesystem. Release pointer chỉ tới thư mục đã verify.
3. Một server-side lock bao trùm activate, health và rollback; `All` giữ lock xuyên chuỗi. Dùng file lock và kiểm tra expected current, journal release trước/sau, xử lý retry khi mất SSH hoặc interrupted activation. Staging upload có ID duy nhất; reject duplicate hoặc xác minh manifest trùng byte.
4. `All`: verify API tương thích hai UI cũ, kích hoạt API trước, rồi Admin và Web theo dependency matrix. Health API liveness/readiness + JSON và expected flags, Admin deep link/login/CSRF/SSE với tài khoản synthetic staging, Web HTML/release ID/deep links, MIME và lazy assets. Check baseline ViVu theo endpoint đã duyệt, độc lập với health từng app.
5. Stale tabs cần cả entry và lazy chunks của release cũ. Giữ index revalidate, file hashed immutable và fallback vào asset store khi asset cũ chưa hết thời hạn. Không coi media filename không hash là immutable. Retain tối thiểu năm releases và mọi pointer/asset còn tham chiếu. Cleanup là thao tác riêng có duyệt.
6. Nếu `All` fail, dừng activation còn lại, ghi per-target success/failed/skipped và exit fail. Roll back target vừa lỗi nếu đã switch và có bản tương thích. Mặc định giữ các target healthy đã chuyển nếu compatibility matrix cho phép. Nếu cần phục hồi bộ release, đảo thứ tự theo journal và kiểm tra schema, API/UI trước mỗi switch. Nếu trạng thái không rõ, đối chiếu current/digest và health trước khi retry. First deploy thiếu previous thì rút route mới về trạng thái đã chuẩn bị hoặc giữ candidate cô lập.

## 7. Database Migration Strategy

**Đã xác minh.** PostgreSQL qua `pg`, SQL runner tự viết trong `migrate.ts`; không dùng ORM migration framework. Lịch sử tên/checksum SHA-256 trong `superez_leads.migration_history`, kiểm tra prefix bất biến, transaction và advisory lock. Tracked migrations 001–006; 007 catalog hiện chưa tracked. CLI mặc định xem toàn bộ file hợp lệ trong artifact. `npm run migrate:api` chạy source, production script `npm run migrate:api:prod` chạy output compile, cả hai dùng `MIGRATION_DATABASE_URL`. Kiểm tra danh sách migration của image đã duyệt trước chạy. [Runner](../../apps/api/src/database/migrate.ts) · [SQL](../../apps/api/migrations/) · [Provider runbook](../operations/SUPABASE.md).

**Đề xuất.** ADMIN_AGENT provision prod riêng, phân quyền migration/schema owner, intake/runtime, admin managed role và backup/read theo nhu cầu; kiểm chứng grants thực tế trên provider staging. Backup trước migration và kiểm tra restore thử, checkpoint LSN/PITR nếu có, mã hóa và giới hạn quyền; xác nhận RPO/RTO và retention. Migration là job one-shot do operator có quyền riêng phê duyệt, dùng đúng image digest và danh sách checksum, chạy expand → deploy tương thích → backfill nếu cần → contract trong đợt sau. Đo thời gian khóa và dung lượng, verify kết quả và readiness trước mở vhost. Chỉ provision tài khoản bootstrap hoặc catalog đã duyệt theo runbook idempotent và có audit. Seed synthetic dành cho dev/test/staging cô lập.

Nếu migration fail trong transaction, xác minh lịch sử và trạng thái DB trước rerun. Nếu release fail sau migration đã commit, rollback binary chỉ sau khi xác nhận schema tương thích. Dùng forward fix khi phù hợp. Restore/PITR vào DB cô lập, kiểm tra dữ liệu, quyền, session lifecycle và chấp nhận mất dữ liệu theo RPO trước khi chuyển endpoint. Không thay volume hay tự downgrade DB trong CLI.

## 8. Security Assessment

- Dùng deploy user riêng, key riêng và known_hosts đã pin. Giới hạn ghi vào staging/release Super EZ Tour. Helper root-owned với thao tác cố định và validation. Tránh quyền nhóm Docker cho user deploy vì phạm vi điều khiển host/ViVu. Không dùng shell root cho automation. Cấp quyền TLS/Nginx và migration theo từng nhiệm vụ.
- Duy trì cookie host-only, Secure bắt buộc khi HTTPS, HttpOnly, SameSite=Strict, Path `/api/v1/admin/`, CSRF, origin checks, role/session revocation và no-store. Cân nhắc access policy Admin theo quyết định PO. SSE HTTP/1.1, tắt buffering/cache, timeout lớn hơn heartbeat; kiểm tra revoke/logout và reconnect.
- Nginx áp body limit phù hợp Fastify. Kiểm chứng ingress/client-IP và rate limit sau proxy, code hiện `trustProxy: false`. Chỉ tin proxy đã định danh; nếu public API thực sự cần truy cập cross-origin thì exact allowlist theo route, preflight/credentials có test. Bảo vệ secrets và CA ngoài image/release, giới hạn egress và log an toàn cho PII/session. Theo dõi quyền/grants, image provenance và runtime updates.
- Gate 03.5 còn yêu cầu TLS/SSE, cross-browser, multi-instance rate limit, DB grants và rollout, restore/session recovery, alerts/soak, privacy/retention/DSAR/cross-border và RPO/RTO. [Final Acceptance 03.5](../reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md#final-acceptance).

## 9. Risk Register

| Mức | Phát hiện và bằng chứng | Điều kiện xử lý |
|---|---|---|
| CRITICAL | Production Admin, intake và catalog phụ thuộc guard đang đóng; 03.5 xác lập NO-GO. | PO duyệt phạm vi tính năng, ADMIN_AGENT hoàn thành launch gates. |
| HIGH | VPS 2 vCPU, không swap. ViVu và Nginx dùng chung host. Snapshot chưa định lượng tải đồng thời. | Baseline giờ cao điểm, resource limits và isolation rehearsal. |
| HIGH | CLI root/Web-only và live helper dùng tên pointer tạm cố định. Thiếu cơ chế khóa, integrity đầy đủ và recovery cho kết quả một phần. | Least privilege, staging/lock/journal, manifest, failure injection. |
| HIGH | Migration CLI chạy mọi file trong artifact; working tree có 007 và thay đổi đang phát triển. | Release commit sạch, migration allowlist, backup/restore và compatibility rehearsal. |
| HIGH | Admin subdomain root khác base hiện tại; nếu chuyển browser trực tiếp sang API hostname, credentials và origin policy cần thiết kế lại. | Giữ `/admin/` và same-origin proxy, kiểm thử TLS/session/SSE. |
| MEDIUM | Asset cache immutable rộng và Web health chủ yếu kiểm entry. | Content-hashed retention, stale-tab/lazy-chunk test, explicit 404. |
| MEDIUM | Rollback Web ghi status HTTP nhưng có thể kết thúc thành công dù probe lỗi. | Probe bắt buộc, failure exit và recovery journal. |
| LOW | Dev docs mô tả build tổng hợp rộng hơn script root; Admin build cần source API. | Sửa runbook build matrix và verify clean checkout. |

## 10. Implementation Plan có checkpoint

| Task / owner đề xuất | Công việc | Checkpoint |
|---|---|---|
| D0 · Ops + ADMIN_AGENT | Đối chiếu inventory đã chụp, bổ sung baseline giờ cao điểm/renewal và quota, quyết định domain/DB/phạm vi. | VPS evidence và quyết định PO ghi vào báo cáo này. |
| D1 · ADMIN_AGENT + WEB_AGENT | Chốt SHA và feature gates, validate contracts, cold builds ba app/API image, kiểm schema dependency Admin và feature fallback Web. | Artifact manifests, image digest và runtime smoke từ clean snapshot. |
| D2 · Ops + ADMIN_AGENT | Staging riêng, ingress SPA/API/SSE, TLS staging, deploy user, config/limits và logs. | Test config và policy routing; ViVu project/ports/volumes ngoài phạm vi. |
| D3 · ADMIN_AGENT | Provision staging DB, grants, backup/restore drill, migration version + compatibility qua hai release, session recovery. | Restore đạt RPO/RTO và schema/privileges phù hợp. |
| D4 · Single writer hạ tầng do PO chỉ định | Nâng cấp CLI và remote helper hiện có, locks, manifest, target rollback, diagnostics. | Windows PS 5.1/7, dry-run, parallel requests, bad digest, partial `All`, first deploy và stale tabs PASS. |
| D5 · Hai nhóm và Ops | Staging rehearsal hai release và rollback, test tải/alerts, review 03.5 và ViVu baseline. | Evidence pack và quyết định GO/NO-GO cho từng target/tính năng. |
| D6 · Ops sau phê duyệt riêng | Cutover có timebox và rollback owner; migration là gate riêng. | Health, expected release IDs, baseline ViVu và theo dõi sau cutover. |

## 11. File dự kiến sửa hoặc tạo sau khi duyệt

- Sửa `scripts/deployment/deploy.ps1`, `scripts/deployment/rollback.ps1`, `docs/operations/DEPLOYMENT.md` và Nginx template hiện có. Cập nhật `package.json` chỉ nếu cần thêm wrapper tương thích. Đưa hai helper VPS vào source quản lý dưới `scripts/deployment/` khi đã đối chiếu bản đang chạy.
- Tạo `infrastructure/docker/compose.prod.yml` hoặc cấu hình runtime tương ứng sau khi chốt DB/provider/slot; thêm vhost templates Admin/API nếu hostname được duyệt. Sửa `apps/api/Dockerfile` và ignore nếu cold build hoặc pinning yêu cầu.
- Task production enablement riêng có thể cần `apps/api/src/config/env.ts`, ingress/auth runtime và Web intake/catalog; thay đổi Admin base/router chỉ nếu PO chọn root Admin. Migration bổ sung theo sequence và review owner. Giữ shared contract ownership và chốt single writer.

## 12. Acceptance Criteria

- Ba artifact từ cùng source được duyệt, hash/digest khớp, runtime đúng phiên bản và không lộ secrets. Web/Admin deep links, missing asset, stale tab, proxy/API JSON, ready/live và TLS pass.
- Deploy, dry-run và rollback theo target chạy trong PS 5.1/7. Lỗi manifest, đồng thời, upload gián đoạn, health fail, partial `All` và first deploy được kiểm chứng. Pointer, API slot và compatibility được ghi rõ.
- DB riêng, private, TLS verify-full, grants tối thiểu; backup restore đã diễn tập và có RPO/RTO. Rollback app với schema hiện tại được xác minh. Production gate 03.5 sign-off theo tính năng.
- VPS headroom và ViVu latency/health đạt baseline và ngưỡng đã duyệt trong rehearsal và cutover window. ViVu container, network, volume và site config giữ trạng thái đã kiểm chứng.

## 13. Product Owner cần quyết định

1. Release đầu gồm static Web, API gated và/hoặc Admin; tính năng lead, notification, catalog nào được đưa vào launch scope.
2. Dùng Admin `/admin/` trên subdomain hay cấp task đổi base về root; thời điểm mở `api.superez.site` và consumer nào được dùng.
3. DB managed/private hay dedicated local container, data region, ngân sách VPS, RPO/RTO, backup retention, privacy/DSAR và nội dung được seed.
4. Deploy user, owner cho shared config, maintenance window Nginx, ngưỡng ViVu/capacity và thẩm quyền abort/rollback.
5. Chính sách `All` khi thành công một phần, release retention và quyền duyệt migration/cutover riêng.

## Verification và handoff

Build cục bộ với dependencies đã cài: Web, API và Admin đều exit 0, output vào thư mục riêng; Web cảnh báo chunk trên 500 kB. Vite Web/Admin cần chạy ngoài sandbox do lỗi `spawn EPERM`; API compile trong sandbox. Kết quả này thuộc working tree đang có thay đổi. Cold build từ clean checkout, Docker image build/smoke, PowerShell 7 và staging rehearsal thuộc D1–D5.

Chờ Product Owner review. Workspace `.agents/` chỉ đọc theo quyền phiên. Tài liệu index và Project Status có thay đổi đang phối hợp, cần single writer cập nhật liên kết và registry sau khi nhận handoff. D0 là checkpoint bắt buộc trước mọi thao tác hạ tầng. Audit không kích hoạt release, sửa source/script/config, chạy migration/seed hoặc thay đổi ViVu.
