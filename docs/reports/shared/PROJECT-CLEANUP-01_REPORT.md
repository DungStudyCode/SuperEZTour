# PROJECT-CLEANUP-01 — Repository Cleanup & Optimization

ADMIN_AGENT · 2026-12-06 · **READY_FOR_ADMIN_LEAD_REVIEW** với các giới hạn xác minh bên dưới · **Production NO-GO**

## Đã triển khai

- Xóa 17 tệp legacy và backup, giảm 7.676 dòng source. Root Vite cũng như source SPA cũ đã được thay bằng các workspace. Các lệnh ở root, launcher và pipeline release trỏ tới workspace, và không có entry HTML cho SPA ở root.
- Xóa bốn snapshot Playwright rỗng khỏi thư mục ignored. Dung lượng thu hồi từ snapshot là 0 byte.
- Đồng bộ hai allowlist của bộ cấp PostgreSQL disposable với migration hiện hành 026/027. Giữ so khớp danh sách SQL chính xác và các kiểm tra định danh database. Thay đổi chỉ nằm ở bộ hỗ trợ test.

## Số đo trước và sau

Số byte là tổng kích thước tệp, không phải dung lượng block trên đĩa. Working tree gồm tệp tracked hiện diện và tệp untracked không bị ignore, kể cả phần bàn giao ACC-WEB-03 đã có từ đầu. Cột sau ghi tại thời điểm sau cleanup và trước khi ghi báo cáo, index và mục trạng thái. Dòng source là số dòng tệp JS, TS, JSX, TSX, MJS, CJS, CSS và SCSS.

| Chỉ số | Trước | Sau |
|---|---:|---:|
| Tệp working tree | 1.035 | 1.018 |
| Byte working tree | 68.847.919 | 68.572.074 |
| Tệp source | 449 | 432 |
| Dòng source | 143.173 | 135.497 |
| Ảnh, video, 3D, font và SVG kiểm kê | 177 tệp / 59.625.782 B | 177 tệp / 59.625.782 B |
| Markdown | 1.737.844 B | 1.737.842 B |

Working tree sau khi tính cả báo cáo và cập nhật tài liệu có 1.019 tệp, 68.581.024 B, trong đó Markdown chiếm 1.746.792 B. Không xóa tệp Markdown. Sai biệt 2 byte trong số đo Markdown thuộc tệp điều phối, không tính là dung lượng thu hồi. Ba thư mục cài đặt có tổng 256.613.112 B, lịch sử Git 171.583.301 B và thư mục browser artifact 20.112 B. `.local` đo 2.976.488.871 B trước và 3.039.109.989 B ở lần đo sau có chạy test disposable và runtime đang hoạt động. Các số liệu này được hạch toán riêng với source.

| Artifact build | Tổng byte trước → sau, cấu hình mặc định | JS/MJS/CSS trước → sau |
|---|---:|---:|
| Customer Web | 39.846.789 → 39.846.789 | 4.595.163 → 4.595.163 |
| Admin Portal | 3.382.043 → 3.382.043 | 2.507.336 → 2.507.336 |
| API | 269.195 → 269.195 | 268.270 → 268.270 |

Web với cờ release `VITE_MARKETPLACE_ENABLED=false` build ra 39.818.845 B (JS/MJS/CSS 4.567.219 B); `true` build ra 39.846.165 B (JS/MJS/CSS 4.594.539 B). Cả hai lần đều có cảnh báo chunk lớn hiện diện từ baseline.

## Danh sách tệp đã xóa

| Tệp | Lý do |
|---|---|
| `scratch/backup_hanoi_screen2/HanoiOldQuarterWalk.css` | Bản backup Screen 2 ngoài entry point. |
| `scratch/backup_hanoi_screen2/HanoiOldQuarterWalk.jsx` | Bản backup Screen 2 ngoài entry point. |
| `scratch/backup_hanoi_screen2/hanoiStreetAssets.js` | Bản backup Screen 2 ngoài entry point. |
| `scratch/verify_acc_showcase.mjs` | Script demo một lần, dùng đường dẫn kết quả gắn với máy và phiên cũ. |
| `src/App.jsx` | Source SPA đời trước, Web build qua apps/web. |
| `src/components/common/QuoteModal/QuoteModal.jsx` | Source SPA đời trước, Web build qua apps/web. |
| `src/context/ConsultationContext.jsx` | Source SPA đời trước, Web build qua apps/web. |
| `src/features/destinations/components/DestinationHeader/DestinationHeader.css` | Source SPA đời trước, Web build qua apps/web. |
| `src/features/destinations/components/DestinationHeader/DestinationHeader.jsx` | Source SPA đời trước, Web build qua apps/web. |
| `src/features/destinations/components/Hanoi/HanoiAwakeningHero/HanoiAwakeningHero.css` | Source SPA đời trước, Web build qua apps/web. |
| `src/features/destinations/components/Hanoi/HanoiAwakeningHero/HanoiAwakeningHero.jsx` | Source SPA đời trước, Web build qua apps/web. |
| `src/features/destinations/components/Hanoi/HanoiAwakeningHero/buildHanoiHeroTimeline.js` | Source SPA đời trước, Web build qua apps/web. |
| `src/features/destinations/components/Hanoi/HanoiAwakeningHero/hanoiHeroManifest.js` | Source SPA đời trước, Web build qua apps/web. |
| `src/features/destinations/components/Hanoi/HanoiExperiencePage.jsx` | Source SPA đời trước, Web build qua apps/web. |
| `src/features/destinations/components/TripBuilderMorph/TripBuilderMorph.jsx` | Source SPA đời trước, Web build qua apps/web. |
| `src/features/destinations/context/TripBuilderContext.jsx` | Source SPA đời trước, Web build qua apps/web. |
| `vite.config.js` | Cấu hình SPA đời trước, build chạy qua cấu hình Vite trong workspace. |

Snapshot rỗng đã xóa từ `.playwright-mcp/` gồm `page-2026-12-05T13-31-37-104Z.yml`, `page-2026-12-05T13-33-39-773Z.yml`, `page-2026-12-06T02-24-29-913Z.yml` và `page-2026-12-06T02-35-04-576Z.yml`. Trình duyệt có thể tạo lại snapshot mới khi kiểm thử.

## Xác minh

| Hạng mục | Kết quả |
|---|---|
| Baseline và regression build | Web, Admin và API đạt. Sandbox mặc định trả `spawn EPERM` với esbuild, build chạy thành công bằng quyền thực thi được duyệt. |
| Type check | API và Admin đạt. Web là JavaScript và chưa có script typecheck riêng. |
| Locale và contract | KO/VI global 477 key và Đà Nẵng 484 key đạt. Validator consultation xác minh bốn artifact V1. |
| Unit | Sau cleanup Web 70/70 (toàn bộ năm file test, kể cả Commerce), Admin 15/15, API 37/37. Baseline script mặc định Web 39/39, Admin 15/15, API 37/37. |
| PostgreSQL integration | Admin và PostgreSQL 4/4, Lead Management 1/1 trên hai target disposable được xác minh riêng. Provisioning ban đầu lỗi allowlist 025 trước khi có thể chạy suite. |
| Catalog integration lịch sử | 0/2 với đúng target nâng cấp từ 006. Case config vướng guard Intake/docs. Case upgrade trả `INTERNAL_ERROR` HTTP 500 ở kiểm tra kỳ vọng 200. Đây là lỗi trên suite và runtime source hiện hành của Catalog. Chưa xác minh nguyên nhân HTTP 500; nhánh tạo target nâng cấp không đổi trong cleanup. |
| API smoke và routing | HTTP 200 cho `/`, `/admin/`, `/marketplace`, `/api/health/ready` và `/api/v1/catalog/products?limit=1`. |
| Chrome desktop/mobile | 1.440 px và 390 px qua Home, Hà Nội, Đà Nẵng, Marketplace và Admin login. HTTP 200 cả 10 lượt, không thấy response lỗi cho ảnh/script/CSS/font/media được tải trong các lượt này. Trên desktop khi chuyển Đà Nẵng → Marketplace, thấy lỗi DOM của `FlyThroughScene` / GSAP. Admin trả 401 khi trang đăng nhập kiểm tra phiên ẩn danh. |
| Lint và luồng nghiệp vụ qua UI | Repo chưa có cấu hình/script lint. Browser smoke là kiểm tra route công khai và màn hình đăng nhập; chưa nghiệm thu luồng có phiên Admin, gửi tư vấn, notification hoặc Hyatt Preview KO/VI bằng UI trong lượt này. |

## Phạm vi cần review

- **Review required** · Giữ logo backup, favicon cũ và media public có thể được gọi theo URL. SHA-256 của 177 tệp không có nhóm trùng trong tập đã đo. Chưa đối soát toàn bộ tham chiếu runtime, dữ liệu PostgreSQL và media storage đủ để xóa media. Giữ bộ cài theo workspace, log PostgreSQL, và các regression artifact còn có người dùng hoặc chưa xác định vòng đời.
- **Protected** · Giữ cặp Markdown trùng hash của Task 03.3A vì cả hai đường dẫn có giá trị forensic và được hồ sơ 03.3B đánh dấu Preserve. Giữ các đặc tả, quyết định, registry, handoff, contracts và bằng chứng nghiệm thu. Kiểm kê không tìm được dependency đủ điều kiện gỡ; `@tiptap/pm` là peer dependency mặc dù không có import trực tiếp trong Admin. Không đổi manifest hay lockfile.
- **ADMIN_LEAD** · Điều tra hai case Catalog lịch sử và đối chiếu vòng đời logs, test cluster, evidence cùng tham chiếu media. Bộ cấp role development có allowlist riêng và thuộc runtime ownership đang hoạt động.
- **WEB_LEAD** · Điều tra lỗi DOM của FlyThroughScene khi điều hướng, xác nhận ownership trước khi tiếp tục các ứng viên trong source Web. Giữ phạm vi đang bàn giao ACC-WEB-03 và các tính năng đang tắt theo roadmap.

## Demo

Dùng [Home](http://localhost:3000/), [Đà Nẵng](http://localhost:3000/destinations/da-nang), [Marketplace](http://localhost:3000/marketplace) và [Admin](http://localhost:3000/admin/). Khi cần khởi động từ repo, dùng `./scripts/local/start-development.ps1` sau khi kiểm tra runtime hiện tại. Dùng phiên Admin dành cho kiểm thử khi mở [Hyatt Preview VI](http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi) và [KO](http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko). Kiểm tra hạng phòng, đổi ngôn ngữ và trạng thái báo giá trong Draft theo báo cáo Hyatt hiện có.

## Phase 2 · Deep Cleanup & Verification

ADMIN_LEAD đã chấp nhận loại bỏ legacy source ở Phase 1. Phase 2 xử lý ứng viên có đủ bằng chứng và bàn giao **READY_FOR_ADMIN_LEAD_REVIEW**. Production **NO-GO**. Các kết quả Phase 1 phía trên là hồ sơ lịch sử.

### Dung lượng và vòng đời

| Chỉ số | Đầu Phase 2 | Sau cleanup, trước cập nhật báo cáo |
|---|---:|---:|
| Working tree gồm tracked hiện diện và untracked không bị ignore | 1.019 tệp / 68.581.024 B | 1.017 tệp / 67.338.486 B |
| Source tính theo cùng định nghĩa Phase 1 | 432 tệp / 135.497 dòng | 432 tệp / 135.496 dòng |
| Media | 177 tệp / 59.625.782 B | 175 tệp / 58.382.956 B |
| Markdown | 1.746.792 B | 1.746.792 B |
| `.local`, tổng kích thước tệp | 3.039.352.841 B | 3.133.543.387 B tại lần đo regression |

Working tree giảm 1.242.538 B tại mốc đo, gồm 1.242.826 B từ hai media gốc. Cache và bản trích kiểm thử đã xóa riêng 100 tệp / 596.158 B. Bản trích 97 tệp được tạo trong chính Phase 2. Mức tăng của `.local` chủ yếu thuộc test PostgreSQL phát sinh khi chạy regression. Bundle Web với Marketplace bật là 39.846.099 B, giảm 66 B so với cùng cấu hình Phase 1. Admin (3.382.043 B) và API (269.195 B) giữ nguyên.

| Khu vực `.local` | Byte khi kiểm kê đầu Phase 2 | Quyết định theo vòng đời |
|---|---:|---|
| `postgres/dev-data` | 70.926.793 | Development active ở 55431, PID 32472. Bảo vệ. |
| `postgres/test-data` | 1.348.334.521 | Test cluster active ở 55432, PID 13316. Đọc định danh cluster và thống kê thấy 133 database theo mẫu disposable, 4 database khác tại mốc truy vấn. Tổng logical size của nhóm disposable là 1.270.052.835 B. Tên database và tuổi đăng ký không đủ chứng minh hết vòng đời evidence hoặc rollback. Không drop database. |
| `postgres/distribution-17.12-2` | 1.007.692.593 | Hai PID PostgreSQL cùng dùng executable trong thư mục này. |
| `postgres/downloads` | 386.262.342 | ZIP EDB được runbook Auth yêu cầu kiểm hash và hồ sơ forensic tham chiếu. |
| Các tệp trực tiếp trong `postgres` | 559.377 | Đăng ký disposable, bootstrap/env, log thiết lập và bằng chứng cũ. Chưa có quyết định retention theo từng hồ sơ. |
| `task03.5-pg` | 143.784.490 | Cluster lịch sử cổng 55433, không có listener hoặc postmaster PID tại thời điểm kiểm tra. Giữ vì chưa xác nhận vòng đời dữ liệu với hồ sơ 03.5. |
| `media-storage` | 7.060.986 | Media hiện hành, gồm bản original và display. |
| `tour-media-*` | 1.995.088 | Hai thư mục fixture media có đăng ký riêng. Chưa xác nhận vòng đời đủ để xóa. |
| `runtime` | 84.649 | Web/API/Admin đang listen 3000/3103/4302 (PID 27140/26244/30244). Giữ log và lock đang dùng. Xóa cache release cũ gồm 3 tệp, 1.018 B, không có tham chiếu trong script hiện tại. |
| `phase01`, `phase02`, `phase03`, `phase05-1` đến `phase05-6`, `phase06` | 45.307.890 | Ảnh, log và fixture kiểm thử của các phase. Giữ evidence khi chưa truy được hồ sơ nghiệm thu tương ứng. |
| `apm-01`, `apm-01-redesign` | 3.569.590 | Evidence Admin Tour riêng. |
| `admin-playwright-results` | 14.897 | Output tái tạo khi chạy Playwright. Giữ kết quả còn liên quan đến các case lỗi. |
| `task03.4-demo`, `task03.5-owner-demo` | 23.424.517 | Demo lịch sử, fixture và script có runbook tham chiếu. |
| Tệp trực tiếp trong `.local` | 335.108 | Backup, log, cấu hình và fixture. Giữ tệp chưa phân định retention, secrets và backup. |

Bản trích baseline tạm có 97 tệp / 595.140 B. Đã xóa sau khi hoàn thành đối chiếu. Không dừng runtime, không xóa volume hoặc uploaded media.

### Source, media và tài liệu

- Bỏ import không dùng trong hai module Admin Product Editor và trong Destination Search Modal của Web. Bỏ local biến trạng thái không được đọc và hàm Chevron không có caller trong modal. TypeScript với `noUnusedLocals`/ `noUnusedParameters` đạt cho Admin và API. Quét JavaScript Web phát hiện thêm ứng viên Private Tour và animation. Giữ các mục gắn với roadmap, CSS gắn theo lớp động, exports của contracts và vùng ACC-WEB-03; chưa chứng minh toàn bộ các selector/exports đó không có consumer.
- Xóa `public/favicon.svg` (383 B) và `src/assets/logo_backup_original.png` (1.242.443 B). Tham chiếu trực tiếp tìm được là manifest/hash forensic. Hai URL cũ trả HTML fallback trên localhost, còn `/logo.png` trả đúng PNG. Không thấy basename của hai tệp trong 17 bảng PostgreSQL Catalog đọc ở chế độ read-only. Không có bản trùng hash trong upload storage được kiểm kê. Bản hash và metadata forensic được giữ nguyên.
- Quét lại 175 tệp còn lại với 467 tệp source/config, 123 tệp khớp qua tên. Tập 177 tệp ban đầu có 11 tệp khớp basename trong dữ liệu Catalog, và storage Catalog có 21 bản ghi media. Tập 175 tệp sau cleanup không có SHA-256 trùng. Xác minh HTTP HEAD 130/130 tệp Web public, kiểm tra content type để phát hiện HTML fallback. Logo/asset prototype trong phần chưa có đối chiếu đầy đủ, URL động hoặc phụ thuộc storage được giữ.
- Rà tên, hash, tham chiếu và vai trò của Markdown cùng các hồ sơ superseded. Giữ các bản forensic được chỉ định Preserve, các report nghiệm thu có bằng chứng riêng, bản đề xuất và contract freeze. Không có tài liệu nào đủ căn cứ hợp nhất hoặc xóa trong lượt này. Link tương đối của docs index và Project Status có đích hợp lệ.

### Hai lỗi Catalog

- Tái hiện **0/2** trên bản trích API từ commit `4cae658`, chỉ chỉnh đường dẫn guard của harness để trỏ đến test cluster đã xác minh. Working tree hiện hành không bị thay thế. Mỗi lượt dùng database disposable riêng với `--catalog-upgrade`.
- Case production kế thừa cấu hình Intake/docs và policy synthetic từ fixture test. Sửa fixture production của riêng case Catalog để test đúng guard Catalog trên cấu hình production hợp lệ.
- Case HTTP 500 xảy ra ở `GET /products?limit=3&page=1` sau khi chỉ nâng cấp DB đến 007. Router hiện tại đọc thêm các cột phân loại và view public pricing/secondary destinations có ở các migration sau. Giữ các assertion bảo toàn intake và Admin, seed và quyền ở 007. Sau đó áp migration hiện hành và cấp SELECT cho các public view trên đúng role disposable trước khi kiểm tra các route. Suite chạy lại **2/2**. Không thay đổi quy tắc production, migration đã version, schema hay API contract.

### Regression và nghiệm thu còn mở

| Hạng mục | Kết quả Phase 2 |
|---|---|
| Build / type check | Web Marketplace bật và tắt, Admin, API đạt. Admin/API kiểm tra cả unused symbols đạt. Web vẫn có cảnh báo chunk lớn hiện hữu. |
| Unit / locale / contract | Web 70/70, Admin 15/15, API 37/37. KO/VI và validator consultation đạt. |
| PostgreSQL integration | Admin/PostgreSQL 4/4, Lead Management 1/1, Catalog 2/2. |
| Admin / Hyatt trên localhost | Đăng nhập trong Chrome đạt, mở CRM, Notifications, Private Tour, Accommodation, Hyatt editor và Hyatt Preview VI/KO. Cả hai Preview tải đúng tên theo ngôn ngữ và API HTTP 200. Không ghi chỉnh sửa vào hồ sơ Hyatt. |
| Consultation và Notification | Playwright trên target riêng đạt luồng gửi Customer Consultation từ Hà Nội, hiển thị thông báo Admin liên tab, kiểm tra fallback SSE. |
| Bộ Playwright Admin | Lượt đầu 4 đạt, 3 lỗi, 1 bỏ qua theo guard outage. CRM workflow, Notification, Private Tour destinations/retry và lưu pricing đạt. Đã giới hạn locator của case Catalog draft vào dialog và nav. Rerun qua bước tạo nháp nhưng còn timeout tại field Tên tiếng Việt, nên chưa xác minh lưu/reload/archive trong case này. Hai lỗi khác là trạng thái khi mở lại lead và publish fixture Tour Media trả 422. |
| Lint và FlyThroughScene | Repo chưa có lint script. FlyThroughScene/GSAP chuyển WEB_LEAD theo ownership. |

ADMIN_LEAD tiếp nhận quyết định retention của database/backup cũ và ba case E2E Catalog draft, CRM reopen, Tour Media publish. WEB_LEAD tiếp nhận các ứng viên Web ngoài chỉnh sửa modal và lỗi điều hướng GSAP. Không mở Wave 02 hoặc triển khai ACC-ADMIN-03.

## Phase 3 · Storage retention và regression cuối

**READY_FOR_FINAL_ADMIN_LEAD_REVIEW** · Production **NO-GO** · 2026-12-06. Phase 1 bỏ SPA legacy, Phase 2 bỏ media gốc không được sử dụng và sửa fixture Catalog, Phase 3 thu hồi storage cục bộ và bổ sung teardown cho integration. Các phần trước ghi kết quả ở từng mốc.

### Đã xóa và đã giữ

- **Bộ cài đã tải xuống** · Xóa `.local/postgres/downloads/postgresql-17.12-2-windows-x64-binaries.zip` (386.262.342 B). SHA-256 trùng hồ sơ kiểm chứng 03.3A. Có thể tải lại đúng bản và kiểm hash theo [runbook Auth](../../../apps/api/ADMIN_AUTHENTICATION.md). PostgreSQL distribution đang được hai cluster sử dụng.
- **Ảnh evidence** · Xóa 8 PNG, 1.297.824 B. Sáu cặp đầu trùng SHA-256, giữ bản đích. Hai ảnh sau ghi bố cục cũ, giữ desktop/mobile sau chỉnh và mô tả kỹ thuật trong [APM-01](../admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md). Đã cập nhật ba đường dẫn sang bản trùng còn giữ và bỏ hai liên kết ảnh trước.
- **Browser artifacts** · Xóa bốn snapshot rỗng `page-2026-12-06T02-49-37-422Z.yml`, `page-2026-12-06T02-50-49-737Z.yml`, `page-2026-12-06T02-51-58-573Z.yml`, `page-2026-12-06T03-00-16-877Z.yml`. Giữ output lỗi, video còn bằng chứng và forensic. Không tìm thấy trace ZIP trong tập evidence quét.
- **Tài liệu và source** · Giữ các báo cáo lịch sử có nội dung hoặc bằng chứng riêng, gồm SHOP-04 đang chờ Owner Review. Cập nhật trực tiếp APM-01, runbook development và disposable test. Không xóa tài liệu chính, không thay đổi UI/API production, không gỡ dependency. Không sửa source WEB-FIX-01, ACC-WEB-03/04 hoặc ảnh của các task đó.
- **Review required** · Historical cluster 55433 không có listener và không có postmaster PID, nhưng chưa có bằng chứng hết vòng đời forensic của toàn cụm. Giữ backup, demo scripts cũ và fixture media chưa có chứng cứ hết vòng đời. Giữ ảnh chụp các lỗi chưa được xử lý và các cặp Web desktop/mobile có vai trò khác nhau. Hai nhóm trùng hash từ thư mục original/display của media được phân loại storage và loại khỏi danh sách xóa ảnh báo cáo.

| Đường dẫn ảnh đã xóa | Bản giữ / căn cứ |
|---|---|
| `.local/phase05-2/01-admin-base.png` | `.local/phase01/12-tinh-thu-4-khach.png` |
| `.local/phase03/W08-admin-price.png` | `.local/phase02/03-child-season-package-surcharge.png` |
| `.local/phase02/09-clone-placement.png` | `.local/phase01/09-truoc-cong-khai.png` |
| `.local/phase02/09-restored-admin.png` | `.local/phase01/10-admin-cong-khai.png` |
| `.local/phase02/02-classification-retest-fail.png` | `.local/phase02/02-classification-fail.png` |
| `.local/phase02/04-video-order.png` | `.local/phase02/04-media-delete.png` |
| `.local/phase05-3/compact-before-desktop.png` | `.local/phase05-3/compact-after-desktop.png`, bố cục cũ đã thay thế |
| `.local/phase05-3/compact-before-mobile.png` | `.local/phase05-3/compact-after-mobile.png`, bố cục cũ đã thay thế |

Xóa thêm hai tệp fixture media synthetic (230.268 B) trong `.local/cleanup-phase3-test-media-c35d94821fbd93d4/` sau khi Catalog Draft đạt và database của nó đã được teardown. File xóa trực tiếp giải phóng **387.790.434 byte kích thước tệp**. Không đo allocation unit thực tế của volume. Dung lượng PostgreSQL logical được tính riêng.

### PostgreSQL disposable lifecycle

Đã kiểm kê 139 disposable databases trên cluster 55432, 1.333.785.785 B logical. Kiểm tra OID, owner, marker, connection count và thời gian đăng ký nếu có. 119 khớp registry, 20 không khớp hoặc thiếu đăng ký, 0 kết nối tại mốc inventory. Bảy target có tham chiếu trực tiếp theo tên trong tài liệu/evidence. Các target lịch sử còn lại chưa có chuỗi bằng chứng đồng thời về task đã hoàn tất, thời hạn rollback và quyền sở hữu lượt chạy. Giữ các target đó. Bảng chi tiết không chứa mật khẩu ở `.local/cleanup-phase3-db-inventory.json`.

[Runner integration](../../../apps/api/tests/support/run-disposable-integration.ts) chỉ dùng target tạo trong lần gọi đó. Sau PASS, kiểm lại system ID, port, data directory, thời điểm khởi động, database OID, owner, marker và số kết nối. Dùng DROP DATABASE thường, dọn role và registration của lượt đó. Khi FAIL giữ target. Ba suite tạo rồi xóa đúng ba database, thay đổi ròng **0 database** cho chính ba lượt này.

| Database đã xóa | Suite | Byte logical trước DROP |
|---|---|---:|
| `superez_it_03_3b_48a59a220d524962` | Catalog 2/2 | 10.630.835 |
| `superez_it_03_3b_101004531f7c228f` | Admin/PostgreSQL 4/4 | 10.778.291 |
| `superez_it_03_3b_ab93dd27366660a6` | Lead Management 1/1 | 10.606.259 |
| `superez_it_03_3b_c35d94821fbd93d4` | Catalog Draft E2E 1/1, teardown thủ công sau khi xác minh fixture archive và receipt PASS | 10.458.803 |

**42.474.188 B logical** được xóa từ bốn database tạo trong Phase 3. Ba database đầu được dọn tự động; database E2E cuối được dọn sau khi đối chiếu receipt, fixture lưu trữ và manifest. Không ghi hoặc DROP trên 55431, không dừng cluster hoặc runtime. Hyatt được đọc ở revision 40 rồi 41 trong lúc runtime chia sẻ hoạt động. Không có thao tác ghi Hyatt trong cleanup. Giữ Draft/Closed và hash của 22 room UUID. Media tăng từ 42 lên 84 file, và checksum tập 42 file ban đầu vẫn khớp. Thay đổi đồng thời về revision/media được bàn giao để xác nhận provenance.

### Admin E2E và kiểm tra runtime

| Case | Kết quả và nguyên nhân |
|---|---|
| B01 · Catalog Draft | Lỗi Phase 2 thuộc locator lỗi thời. Nhãn classification, vị trí Marketplace (đã chuyển vào tab Hiển thị website), nhãn accessible có bộ đếm ký tự, và thư viện ảnh đều được đối chiếu với UI hiện hành. Target disposable đã tạo nháp, lưu pricing/placement và xác nhận sau reload. Rerun cuối **PASS** toàn bộ create, lưu, reload và archive. Kiểm URL video canonical trong draft đã lưu cùng nút preview hiện hành thay cho link đã bị thay thế. |
| B02 · CRM Lead Reopen | **PASS** cho thao tác reopen. Playwright xác minh POST 200, response `CONTACTED`, GET đọc lại `CONTACTED` và drawer hiển thị “Đã liên hệ”. Case tổng hợp còn **FAIL** ở bước thao tác nhân viên sau khi sửa tên, ảnh lỗi cho thấy thông báo “Không thể xác minh phiên đăng nhập”. Nguyên nhân của lỗi phiên đó chưa được xác định. |
| B03 · Tour Media Publish | Lỗi 422 Phase 2 thuộc fixture thiếu pricing. Readiness thực tế báo `pricing`. Thêm cấu hình báo giá hợp lệ và kiểm checklist rỗng trước publish. **PASS** đến publish, duplicate và thay cover. Case đầy đủ vẫn **FAIL** ở thứ tự projection công khai, nhận video trước ảnh trong khi assertion yêu cầu ảnh trước. View hiện hành chỉ `ORDER BY position`, không tách loại hoặc xử lý giá trị trùng. Kết quả thứ tự cần ADMIN_LEAD xác nhận trước khi thay đổi contract, truy vấn hoặc assertion. |

Lượt Playwright đầy đủ 4 PASS, 3 FAIL, 1 NOT_RUN theo guard outage. Các rerun dùng riêng các target disposable và output ignored. Các lỗi ban đầu của cả ba case đã xuất hiện từ Phase 2 trước phần dọn storage. B02 không tái hiện ở bước reopen. B03 lộ lỗi thứ tự sau khi đã qua publish. Chưa tuyên bố đã tái hiện lỗi thứ tự trên bản baseline tách biệt. Không sửa business logic hoặc validation.

| Xác minh | Kết quả |
|---|---|
| Build Web Marketplace bật/tắt, Admin và API | PASS, Web và Admin còn cảnh báo chunk lớn từ baseline. |
| Type check và unused symbols Admin/API | PASS. |
| Unit, locale KO/VI, validator consultation | PASS · 70 Web + 15 Admin + 37 API. |
| Integration | PASS · 4 Admin/PostgreSQL + 1 Lead Management + 2 Catalog. |
| API smoke, Customer routing, missing assets | PASS ở các route kiểm tra Home, Đà Nẵng, Hà Nội, Marketplace, Admin, health và Catalog. 130/130 tài nguyên Web public trả đúng loại tài nguyên, không rơi vào HTML fallback. |
| Admin có phiên | PASS ở login, Private Tour list, CRM, Notification Center, Hyatt Editor và Preview VI/KO. Portal E2E Admin/Consultant và Notification E2E đạt. Consultation tạo lead synthetic trong portal/API. Kiểm thử submit từ UI Customer đầy đủ đã đạt ở Phase 2 và không chạy lại trong Phase 3. |
| Browser desktop/mobile | Chrome 1.440/390 px mở được các route và không ghi nhận pageerror. Lượt bắt `console.error` riêng cho Đà Nẵng → Marketplace cũng không tái hiện. WEB-FIX-01 giữ bằng chứng lỗi gián đoạn đã thấy ở Phase 1. |
| Tài liệu | Kiểm tra đích link tương đối của docs index, Project Status, APM-01 và runbook Lead Management đạt. |
| Outage và lint | Outage NOT_RUN vì cluster 55432 đang dùng chung. Lint NOT_APPLICABLE vì repo chưa có script/cấu hình lint. |

### PROJECT_SYNC_SUMMARY · ADMIN_AGENT → ADMIN_LEAD / WEB_LEAD

- **Completed Tasks** · Dọn tám screenshot lịch sử và bốn snapshot rỗng, cập nhật link APM-01. Ảnh WEB-FIX-01, ACC-WEB-03/04, forensic và nghiệm thu còn giá trị được giữ.
- **New Decisions** · [Development runbook](../../guidelines/DEVELOPMENT.md) ghi retention theo mục đích và yêu cầu giữ bằng chứng tối thiểu. [Disposable runbook](../../../apps/api/LEAD_MANAGEMENT_LOCAL.md) mô tả lệnh chạy có teardown sau PASS. Dữ liệu hoặc ảnh sản phẩm không thuộc chính sách dọn screenshot.
- **Pending Handoffs** · WEB-FIX-01 · WEB_LEAD. Baseline Phase 1, Chrome 1440 px dùng một page đi qua Home → Hà Nội → Đà Nẵng → Marketplace. Khi đổi route sau khoảng 1,2 giây, React báo `NotFoundError insertBefore/removeChild`, stack đi qua `FlyThroughScene.jsx:26` và có `TypeError` tại GSAP `_swapPinIn2` → `ScrollTrigger.init`. Lượt Phase 3 không tái hiện, cần chẩn đoán thêm khi có lỗi. Không chỉnh lifecycle trong task này.
- **Next Steps** · ADMIN_LEAD review vòng đời các DB thiếu bằng chứng, kết quả suite CI/E2E, thứ tự mixed media và tình trạng phiên trong case nhân viên. WEB_LEAD xác nhận provenance của thay đổi đồng thời trên Hyatt trước khi nghiệm thu snapshot dữ liệu. Demo [localhost](http://localhost:3000/), [Admin](http://localhost:3000/admin/) và [Hyatt Preview VI](http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi) / [KO](http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko). Dùng phiên demo synthetic và launcher chuẩn nếu cần khởi động.

### Bảng số đo tổng hợp

Số đo working tree gồm tracked đang hiện diện và untracked không bị ignore. Mốc Phase 3 là lần đo sau cleanup, sau khi kết thúc rerun cuối và dọn target E2E thành công, trước khi cập nhật số đo ở bảng này. Các ảnh ACC-WEB-04 mới của WEB_AGENT nằm trong working tree và không phải sản phẩm phát sinh của cleanup. `NOT_MEASURED` chỉ chỉ số không có số đo tương đương ở mốc đó.

| Chỉ số | Baseline | Sau Phase 1 | Sau Phase 2 | Mốc Phase 3 | Thay đổi / thu hồi |
|---|---:|---:|---:|---:|---|
| Working tree, byte | 68.847.919 | 68.581.024 | 67.338.486 | 73.363.600 | Tăng ròng 4.515.681 B, gồm evidence mới và tài liệu |
| Tổng tệp working tree | 1.035 | 1.019 | 1.017 | 1.032 | Giảm 3 tệp |
| Tệp source | 449 | 432 | 432 | 433 | Giảm 16 |
| Dòng source | 143.173 | 135.497 | 135.496 | 135.604 | Giảm 7.569 |
| Media trong working tree gồm evidence | 59.625.782 | 59.625.782 | 58.382.956 | 64.363.491 | Phase 2 xóa 1.242.826 B media gốc |
| Media ứng dụng, không gồm screenshot báo cáo | NOT_MEASURED | NOT_MEASURED | NOT_MEASURED | 127 tệp / 35.231.702 B | Phase 3 không xóa media ứng dụng |
| Screenshot báo cáo, tách fixture media | NOT_MEASURED | NOT_MEASURED | NOT_MEASURED | 233 → 225 | Giảm 8 |
| Screenshot báo cáo, byte | NOT_MEASURED | NOT_MEASURED | NOT_MEASURED | 75.541.130 → 74.243.306 | Giảm 1.297.824 B |
| Video evidence | NOT_MEASURED | NOT_MEASURED | NOT_MEASURED | 1 WebM / 22.380 B | Giữ |
| Playwright artifacts, riêng tệp trực tiếp | NOT_MEASURED | 25 / 20.112 B | 27 / 21.388 B | 37 / 30.036 B đầu phase; xóa 4 tệp rỗng | Log/snapshot mới tiếp tục phát sinh, không tính 26 ảnh sản phẩm được phát hiện ở thư mục con vào screenshot |
| Markdown, byte | 1.737.844 | 1.746.792 | 1.746.792 | 1.784.847 | Tăng do báo cáo và runbook, không xóa Markdown |
| Disposable databases | NOT_MEASURED | NOT_MEASURED | 133 tại lần đo Phase 2 | 139 đầu phase, 143 tại checkpoint sau regression | 3/3 target integration và 1 target E2E thành công đã xóa. Failed/retest targets được giữ |
| Disposable logical, byte | NOT_MEASURED | NOT_MEASURED | 1.270.052.835 | 1.333.785.785 đầu phase, 1.375.673.057 sau regression | DROP 42.474.188 B gồm runner và E2E đạt |
| PostgreSQL storage, thư mục `.local/postgres` | NOT_MEASURED | NOT_MEASURED | 2.907.982.087 | 2.595.430.446 | Giảm ròng 312.551.641 B so với mốc Phase 2 |
| `.local` storage | 2.976.488.871 | 3.039.109.989 | 3.133.543.387 | 2.830.062.793 | Giảm 303.480.594 B so với mốc Phase 2 |
| Cache/temporary file đã xóa | NOT_MEASURED | 4 snapshot rỗng | 596.158 B | 386.262.342 B ZIP và 4 snapshot rỗng | Tách khỏi bundle |
| Bundle Web Marketplace bật / Admin / API, byte | 39.846.789 mặc định / 3.382.043 / 269.195 | 39.846.165 / 3.382.043 / 269.195 | 39.846.099 / 3.382.043 / 269.195 | 39.846.099 / 3.382.043 / 269.195 | Phase 3 giữ cùng kích thước |
