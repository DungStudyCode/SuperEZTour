# Trạng thái dự án

Cập nhật ngày 2026-11-30 theo xác nhận Product Owner và source/verification hiện có.

| Phạm vi | Trạng thái |
|---|---|
| 03.1 và 03.2 | Nền tảng tiếp nhận lead, hợp đồng V1, luồng tư vấn và kiểm thử local đã triển khai. Public intake production vẫn đóng. |
| 03.3A | Auth nhân viên, phiên PostgreSQL, CSRF, RBAC và thao tác nhân viên đã triển khai local. |
| 03.3B | Source có Lead Management API, migrations 003–005 và hợp đồng Admin V1; regression PostgreSQL đã chạy. Báo cáo lịch sử giữ trạng thái PARTIALLY_COMPLETE do integrity anomaly ở lần chạy đó. Nghiệm thu demo 03.3C không tự đổi hồ sơ lịch sử 03.3B. |
| 03.3C | **COMPLETE_WITH_LIMITATIONS**. Product Owner đã nghiệm thu demo Admin Portal local tại http://127.0.0.1:4302/admin/. Report và kiểm thử mô tả phạm vi đã xác minh. |
| 03.4 | **COMPLETE_WITH_LIMITATIONS · OWNER_ACCEPTED**. Product Owner nghiệm thu trực tiếp 12/12 hạng mục demo. Registry **DONE**. Database outage verification, readiness migration 006 ngoài disposable và production readiness thuộc phạm vi 03.5. [Báo cáo 03.4](reports/admin/TASK-03.4_NOTIFICATION-SYSTEM_REPORT.md). |
| 03.5 | **COMPLETE_WITH_LIMITATIONS · Local ACCEPTED · OWNER_ACCEPTED 20/20 · DONE · Remediation CLOSED · Production NO-GO**. A–F local giữ 32 PASS và 3 BLOCKED. [Báo cáo 03.5](reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md#final-acceptance). |
| Task 03 · Real Lead Reception & Management | **Hoàn thành phạm vi local đã duyệt**. Product Owner nghiệm thu luồng Customer → API → PostgreSQL → Admin → Notification. Production launch gates còn mở. |
| WEB_AGENT | Da Nang Contextual Commerce: `TASK_01`–`TASK_05` **DONE** ([Báo cáo Task 04](reports/web/TASK-DA-NANG-04_PRODUCT-INTERACTION_REPORT.md), [Báo cáo Task 05](reports/web/TASK-DA-NANG-05_PAGE-INTEGRATION_REPORT.md)), `TASK_05_1` (Compact Navbar 4 mục & Section 11 Travel Journal — 13 sections) đang ở trạng thái **REVIEW** ([Báo cáo Task 05.1](reports/web/TASK-DA-NANG-05.1_COMPACT-NAV-JOURNAL_REPORT.md)), chờ duyệt trước khi mở `TASK_06`. TPMS Accommodation: `TPMS_ACC_STAGE_00_WEB_DISCOVERY` đang ở trạng thái **REVIEW** ([Báo cáo Stage 00 Web Discovery](reports/web/TASK-TPMS-ACC-00_WEB-DISCOVERY_REPORT.md), handoff [ACC-00-WEB](../.agents/HANDOFF.md#acc-00-web) **READY**); `DANANG_ACCOMMODATION_SHOWCASE_V2` (`ACC-W01` Featured Resort Prototype) ở trạng thái **REVIEW / READY_FOR_OWNER_REVIEW** ([Báo cáo Showcase V2](reports/web/TASK-DANANG-ACCOMMODATION-SHOWCASE-V2_REPORT.md)). Lộ trình `Task 07.1–07.3` đã ghi nhận vào [Roadmap](ROADMAP.md). |

Giới hạn đã biết: tra cứu phân công dùng danh sách nhân viên phân trang hiện có; chưa có endpoint eligibility riêng. Production chưa được xác minh. Bằng chứng trình duyệt Admin trên Chromium local, dữ liệu synthetic.

[Registry](../.agents/ACTIVE_TASKS.md) · [Roadmap](ROADMAP.md) · [03.3B lịch sử](reports/backend/TASK-03.3B_LEAD-MANAGEMENT-API_REPORT.md) · [Báo cáo triển khai 03.3C](reports/admin/TASK-03.3C_ADMIN-PORTAL_REPORT.md).

## Deployment

- Release production `25c264b` (2026-12-01, tiếp quản tạm thời theo quyền Owner) · `Target All` đã cập nhật đồng bộ API (`20261201-164601-25c264b-67cdddb7`), Web (`20261201-164610-25c264b-b2b82a01`) và Admin (`20261201-164625-25c264b-c8e23cce`) với `VITE_MARKETPLACE_ENABLED=False`. Xác minh live: API `/health/live` & `/health/ready` HTTP 200, Web/Admin/Brand Assets HTTP 200, Catalog gate đóng 404, Admin auth/CRM/SSE từ chối ẩn danh 401, ViVu HTTP 200 (`healthy`). PostgreSQL giữ `001–006` (chưa chạy `007`), giữ nguyên feature gates và ingress. Quyền tiếp quản tạm thời đã kết thúc, bàn giao lại cho `ADMIN_AGENT`.

- PROD-01 · **REMEDIATION_REQUIRED (2026-12-02)**. Backup `20261201T095533Z-VYtLeDDo` đã được restore thử trước migration `007` trong rollout trước. Lượt remediation giữ Catalog bật, tắt preview và giữ Consultation đóng. API công khai trả 10 danh mục, 0 sản phẩm, cả ba featured placement trống và detail/related của 10 slug minh họa trả 404. Giữ dữ liệu minh họa trong PostgreSQL. Chrome xác minh 10 link Homepage và Marketplace empty state.
- Admin production đã chuyển sang `https://superez.site/admin/`, profile `20261202T003130Z-admin-apex` dùng image `fae0040`. Xác minh đúng Admin bundle trên direct route, health apex, cookie challenge bảo mật, từ chối legacy Origin và bảo vệ route Admin ẩn danh. Còn chờ smoke Chrome bằng tài khoản ADMIN cho CRM, nhân viên, SSE và logout trước khi redirect subdomain. Web `edac97f`, Admin `25c264b`; source Web/Admin bằng các đường dẫn tương ứng ở `fae0040`. ViVu HTTP 200. [Runbook triển khai](operations/DEPLOYMENT.md).

- Release production `c311c73` · Target All đã cập nhật Web, API và Admin sau khi kiểm thử Docker/SSH cô lập đạt. Production xác minh API live/ready, Web/Admin HTTP 200, CRM/SSE từ chối truy cập ẩn danh và ViVu HTTP 200. PostgreSQL giữ `001–006` và các feature gate giữ nguyên.

- UNIFIED-APPLICATION-RUNTIME · API development chính đã đọc Catalog từ PostgreSQL cùng CRM và Notification. Launcher và cấu hình apex đã chuẩn bị. Phần Web proxy và route Marketplace chờ [bàn giao WEB_AGENT](../.agents/HANDOFF.md#unified-runtime-web). Production giữ cấu hình đang chạy.

- DEPLOY-02 · **DONE trong phạm vi Owner duyệt.** Customer Web và API production hoạt động. Admin public mở sau phê duyệt ngày 2026-12-01. Chrome từ Internet tải form đăng nhập qua TLS 1.3. API trả `401` cho truy cập ẩn danh vào identity, nhân viên, Lead và SSE. Login, Lead và Notification đã được kiểm thử với phiên ADMIN qua tunnel. Trusted proxy giới hạn ở một gateway và Nginx giới hạn login theo IP. Owner hoãn Consultation production và xác nhận Supabase Data API đã tắt. Database giữ migration `001–006`. [Cấu hình và rollback Admin](../apps/api/ADMIN_AUTHENTICATION.md) · [Consent KO/VI dự thảo](features/CONSULTATION.md).

## Điều phối tài liệu

- COORDINATION-V1 thiết lập vai trò, registry, handoff và các mẫu. Lượt thiết lập đã lấy baseline SHA-256 cho 379 đường dẫn ứng dụng và cấu hình. Lỗi khởi tạo shell đã ngăn lần đối chiếu cuối của lượt đó.
- DOC-GOV-V1 chuẩn hóa [chỉ mục tài liệu](README.md) và [quy tắc tài liệu](../AGENTS.md#quản-trị-tài-liệu). Ba tài liệu Hà Nội đã chuyển theo DOC-GOV-V1-WEB. Các tài liệu đang được chuỗi Commerce Đà Nẵng sử dụng tiếp tục ở vị trí hiện tại.

## Admin UI Foundation

- APM-01 · **IN_PROGRESS**. Tour riêng V2 đã có drawer tạo nháp, màn Thông tin & phân loại riêng, nhân bản và điều khiển trạng thái kinh doanh. Nhân bản và tạm ngừng/mở lại đạt kiểm thử trên PostgreSQL disposable. Editor, đồng bộ Customer và nghiệm thu Chrome có phiên Admin còn mở. [Báo cáo APM-01](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md).

## TPMS Accommodation V1

- ACC-00 · **WAITING_FOR_WEB_HANDOFF**. P01–P17, Admin/API discovery và draft đặc tả/RTM đã được ghi vào [Master Specification](architecture/ACCOMMODATION_MASTER_SPEC.md). Chờ [ACC-00-WEB](../.agents/HANDOFF.md#acc-00-web), review hai Lead và quyết định Product Owner. Roadmap draft ưu tiên Đà Nẵng. Stage 01 chưa mở và production vẫn **NO-GO**.

## Home First

- HOME-01 · **DEFERRED_POLISH**. Homepage Navbar và hai Mega Menu đã có demo local. Xem [báo cáo HOME-01](reports/web/TASK-HOME-01_COMMERCE-NAVBAR_REPORT.md) và [handoff HOME-01-WEB](../.agents/HANDOFF.md#home-01-web).
- HOME-03 · **OWNER_ACCEPTED**. Product Owner đã chấp thuận P01–P06. Spacing và visual polish chuyển sang HOME-FINAL. [Báo cáo và ảnh](reports/web/TASK-HOME-03_VISUAL-PRODUCT-COLLECTION_REPORT.md).
- SHOP-01 · **READY_FOR_OWNER_REVIEW**. Marketplace prototype chỉ phục vụ dev. [Báo cáo và demo](reports/web/TASK-SHOP-01_MARKETPLACE-PROTOTYPE_REPORT.md). HOME-05 và trang trí Homepage tạm hoãn.
- SHOP-02 · **READY_FOR_OWNER_REVIEW**. Shared Product Detail prototype cho 10 danh mục. [Báo cáo và demo](reports/web/TASK-SHOP-02_SHARED-PRODUCT-DETAIL_REPORT.md).
- SHOP-03 · **TECHNICAL_OWNER_ACCEPTED**. PostgreSQL Product Catalog và API read-only có demo loopback. [Báo cáo](reports/backend/TASK-SHOP-03_PRODUCT-CATALOG-FOUNDATION_REPORT.md). SHOP-04 được giao với I01–I06.
- SHOP-04 · **READY_FOR_OWNER_REVIEW**. Marketplace và Product Detail đọc Catalog API. [Demo, mutation evidence và giới hạn](reports/web/TASK-SHOP-04_CUSTOMER-CATALOG-INTEGRATION_REPORT.md).

## Product Detail V2

- PDP-00 · **REVIEW**. ADMIN_AGENT đã đối chiếu source Product Detail, Marketplace, Commerce và các điểm giao Accommodation. Hai Lead review mapping và quyền ghi qua [PDP-00-WEB](../.agents/HANDOFF.md#pdp-00-web). PDP-01–07 chờ cấp quyền từng checkpoint. [Báo cáo discovery](reports/web/TASK-PDP-00_TARGETED-SOURCE-DISCOVERY_REPORT.md).
- PDP-01 · **READY_FOR_OWNER_REVIEW** sau Owner Authorization và kiểm kỹ thuật. [Foundation checkpoint](reports/web/TASK-PDP-01_SHARED-PRODUCT-DETAIL-FOUNDATION_REPORT.md).
- PDP-02 · **BLOCKED** tại route integration. WEB_AGENT đã bàn giao adapter cho ADMIN_AGENT đăng ký và xác minh trên canonical route. [Handoff Private Tour](../.agents/HANDOFF.md#pdp-02-private-tour). Production NO-GO.
