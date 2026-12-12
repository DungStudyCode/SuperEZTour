# Trạng thái dự án

Cập nhật ngày 2026-11-30 theo xác nhận Product Owner và source/verification hiện có.

| Phạm vi | Trạng thái |
|---|---|
| AUTH-01 và AUTH-01B | **ACCEPTED** · UI FREEZE |
| AUTH-02/03/04 | **CUSTOMER_ACCOUNT_SYSTEM_READY_FOR_OWNER_REVIEW** · Phạm vi cô lập. Kakao và email thật BLOCKED. Migration canonical và Production chờ phê duyệt riêng. [Báo cáo](reports/shared/AUTH-01B_CUSTOMER-ADMIN-ACCOUNT-UI_REPORT.md). |
| WEB-UX-12 · Screen 04 Signature Nature & Landscapes | **READY_FOR_OWNER_UI_UX_REVIEW** · PA4 3 phân cảnh (`#nature`, thay thế Discovery Atlas trên Discovery Đà Nẵng, 0 MapLibre load): Where Mountains Meet the Sea, Explore the Elements (6 yếu tố thiên nhiên + 2D Canvas khí quyển riêng + 18 ảnh thực địa + âm thanh tùy chọn mặc định tắt), A Closer Look (Warm Ivory Fine Art Magazine + Lightbox), 25 ảnh WebP Wikimedia Commons xác minh bản quyền, KO/VI, 6 viewport & không hồi quy Hà Nội. Chưa triển khai Screen 05. [Demo](https://localhost:3443/destinations/da-nang#nature) · [Báo cáo](reports/web/WEB-UX-12_SIGNATURE-NATURE-LANDSCAPES_REPORT.md). |
| WEB-UX-11 · Screen 03 Signature Climate Explorer | **DONE · OWNER_APPROVED (2026-12-12)** · PA4 + V2 Premium Travel Editorial 4 phân cảnh (`760vh`, 60%+ reading/interaction hold), dữ liệu 12 tháng WMO 1991–2020, panorama thời tiết động 2D Canvas tự nhiên + biểu đồ khí hậu tương tác + 12-month weather icon timeline, 6 thẻ ảnh trải nghiệm mùa (`3×2`) + dải tháng Champagne nối liền, Travel Tips 38/62 Premium Accordion + Custom Month Selector `4×3`, KO/VI, 6 viewport & reduced-motion trên Chrome localhost. Chuyển sang chuẩn bị thiết kế Screen 04. [Demo](https://localhost:3443/destinations/da-nang#climate) · [Báo cáo](reports/web/WEB-UX-11_SIGNATURE-CLIMATE-EXPLORER_REPORT.md). |
| WEB-UX-10 V2 · Screen 02 Signature Immersive Storytelling | **READY_FOR_OWNER_UI_UX_REVIEW** · PA4 5 phân cảnh liên tục (`980vh`, 60% reading hold), depth masking Sơn Trà, 3-layer collage, 4 khung kỳ nghỉ tương tác, cuộn ngang miền Trung, nền trắng ngà tạp chí + 6 Signature SVG Icons, KO/VI, 6 viewport/mode & video Chrome localhost. Chưa triển khai Screen 03. [Demo](https://localhost:3443/destinations/da-nang) · [Báo cáo](reports/web/WEB-UX-10_SIGNATURE-DESTINATION-FILM_REPORT.md). |
| NAVBAR-01 · Shared Customer Navbar | **NAVBAR01_READY_FOR_OWNER_REVIEW** · Bố cục KO/VI, 6 viewport và Playwright localhost. [Báo cáo](reports/web/NAVBAR-01_CUSTOMER-NAVBAR-LAYOUT_REPORT.md). |
| AUTH-01 · Customer Account | **AUTH01_UI_REFINED_READY_FOR_OWNER_REVIEW** · Giao diện KO/VI, validation và kiểm tra sáu cấu hình Playwright. [Báo cáo](reports/web/AUTH-01_CUSTOMER-AUTHENTICATION-UIUX_REPORT.md). |
| MT-04 · My Trip | **MT04_UIUX_READY_FOR_OWNER_REVIEW** · Giao diện KO/VI và Playwright localhost. [Báo cáo](reports/web/MT-04_MY-TRIP-PREMIUM-UIUX_REPORT.md). |
| DA-NANG · Catalog Demo Data | **DANANG_DEMO_DATA_IMPLEMENTED_AND_VERIFIED** · 42 UUID, 10 danh mục, 29 Draft/Closed và 4 placement bổ sung. Nghiệm thu Chrome Admin KO/VI, 29 slug mẫu và 10 ảnh trả 404 trên Production Public. [URL nghiệm thu duy nhất](https://localhost:3443/destinations/da-nang) · [Báo cáo](reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md). |
| DA-NANG · Demo Media Quality | **40/42 cover** · Đổi 39 và giữ 1 cover đạt. Hyatt và Bảo tàng Đà Nẵng chờ ảnh đúng địa điểm đủ quyền và kích thước. Public Catalog không lộ draft hay cover draft. [Báo cáo và provenance](reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md#media-quality-improvement). |
| 03.1 và 03.2 | Nền tảng tiếp nhận lead, hợp đồng V1, luồng tư vấn và kiểm thử local đã triển khai. Public intake production vẫn đóng. |
| 03.3A | Auth nhân viên, phiên PostgreSQL, CSRF, RBAC và thao tác nhân viên đã triển khai local. |
| 03.3B | Source có Lead Management API, migrations 003–005 và hợp đồng Admin V1; regression PostgreSQL đã chạy. Báo cáo lịch sử giữ trạng thái PARTIALLY_COMPLETE do integrity anomaly ở lần chạy đó. Nghiệm thu demo 03.3C không tự đổi hồ sơ lịch sử 03.3B. |
| 03.3C | **COMPLETE_WITH_LIMITATIONS**. Product Owner đã nghiệm thu demo Admin Portal local tại http://127.0.0.1:4302/admin/. Report và kiểm thử mô tả phạm vi đã xác minh. |
| 03.4 | **COMPLETE_WITH_LIMITATIONS · OWNER_ACCEPTED**. Product Owner nghiệm thu trực tiếp 12/12 hạng mục demo. Registry **DONE**. Database outage verification, readiness migration 006 ngoài disposable và production readiness thuộc phạm vi 03.5. [Báo cáo 03.4](reports/admin/TASK-03.4_NOTIFICATION-SYSTEM_REPORT.md). |
| 03.5 | **COMPLETE_WITH_LIMITATIONS · Local ACCEPTED · OWNER_ACCEPTED 20/20 · DONE · Remediation CLOSED · Production NO-GO**. A–F local giữ 32 PASS và 3 BLOCKED. [Báo cáo 03.5](reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md#final-acceptance). |
| Task 03 · Real Lead Reception & Management | **Hoàn thành phạm vi local đã duyệt**. Product Owner nghiệm thu luồng Customer → API → PostgreSQL → Admin → Notification. Production launch gates còn mở. |
| WEB_AGENT | Da Nang Contextual Commerce: `TASK_01`–`TASK_05` **DONE** ([Báo cáo Task 04](reports/web/TASK-DA-NANG-04_PRODUCT-INTERACTION_REPORT.md), [Báo cáo Task 05](reports/web/TASK-DA-NANG-05_PAGE-INTEGRATION_REPORT.md)), `TASK_05_1` (Compact Navbar 4 mục & Section 11 Travel Journal — 13 sections) đang ở trạng thái **REVIEW** ([Báo cáo Task 05.1](reports/web/TASK-DA-NANG-05.1_COMPACT-NAV-JOURNAL_REPORT.md)), `WEB-UX-02` (Responsive Viewport, Adaptive Layout & Global Scroll Hold Experience) ở trạng thái **REVIEW / READY_FOR_OWNER_REVIEW** ([Báo cáo WEB-UX-02](reports/web/WEB-UX-02_RESPONSIVE-VIEWPORT-SCROLL-HOLD_REPORT.md)), `WEB-UX-04` (Experience Collection PA1 & tách eSIM/Fast Track về Travel Essentials) ở trạng thái **REVIEW / READY_FOR_OWNER_REVIEW** ([Báo cáo WEB-UX-04](reports/web/WEB-UX-04_EXPERIENCE-COLLECTION_REPORT.md)), `WEB-UX-05` (Travel Lifestyle Explorer PA3 — 3 tab Vé tham quan / Ẩm thực / Spa & Wellness) ở trạng thái **REVIEW / READY_FOR_OWNER_REVIEW** ([Báo cáo WEB-UX-05](reports/web/WEB-UX-05_TRAVEL-LIFESTYLE-EXPLORER_REPORT.md)), `WEB-UX-06` (Travel Essentials Scroll-driven Sequential Reveal) ở trạng thái **REVIEW / READY_FOR_OWNER_REVIEW** ([Báo cáo WEB-UX-06](reports/web/WEB-UX-06_TRAVEL-ESSENTIALS-SCROLL-REVEAL_REPORT.md)), `WEB-UX-07` (Compact Trip Designer PA1 — 4 bước) ở trạng thái **REVIEW / READY_FOR_OWNER_REVIEW** ([Báo cáo WEB-UX-07](reports/web/WEB-UX-07_COMPACT-TRIP-DESIGNER_REPORT.md)). TPMS Accommodation: `TPMS_ACC_STAGE_00_WEB_DISCOVERY` đang ở trạng thái **REVIEW** ([Báo cáo Stage 00 Web Discovery](reports/web/TASK-TPMS-ACC-00_WEB-DISCOVERY_REPORT.md), handoff [ACC-00-WEB](../.agents/HANDOFF.md#acc-00-web) **READY**); `DANANG_ACCOMMODATION_SHOWCASE_V2` (`ACC-W01` Featured Resort Prototype) ở trạng thái **REVIEW / READY_FOR_OWNER_REVIEW** ([Báo cáo Showcase V2](reports/web/TASK-DANANG-ACCOMMODATION-SHOWCASE-V2_REPORT.md)). Lộ trình `Task 07.1–07.3` đã ghi nhận vào [Roadmap](ROADMAP.md). |

Giới hạn đã biết: tra cứu phân công dùng danh sách nhân viên phân trang hiện có; chưa có endpoint eligibility riêng. Production chưa được xác minh. Bằng chứng trình duyệt Admin trên Chromium local, dữ liệu synthetic.

[Registry](../.agents/ACTIVE_TASKS.md) · [Roadmap](ROADMAP.md) · [03.3B lịch sử](reports/backend/TASK-03.3B_LEAD-MANAGEMENT-API_REPORT.md) · [Báo cáo triển khai 03.3C](reports/admin/TASK-03.3C_ADMIN-PORTAL_REPORT.md).

## Deployment

- 2026-12-08 · **PROD-DEMO-DATA · 41/42 công khai**. Migration 030, API `e0ca5df` và Customer `a4d3a68` phục vụ 13 hồ sơ hiện hữu và 28 minh họa Sales Closed. Vé Bảo tàng Đà Nẵng giữ Draft/Closed do thiếu ảnh đúng cơ sở đủ quyền. Business Launch NO-GO. [Báo cáo phát hành](reports/shared/PROD-DEMO-DATA_CATALOG-PUBLICATION_REPORT.md).

- 2026-12-08 · **PRODUCTION_RELEASE_READY_FOR_OWNER_REVIEW**. Customer, Admin và Shared API chạy commit `c7063e8`. Migration 028/029 đã áp dụng sau khi xác minh backup và restore. Business Launch **NO-GO**. [Báo cáo phát hành](reports/shared/PROD-FULL-SYNC_RELEASE_REPORT.md).

- ACC-01 · **READY_FOR_OWNER_REVIEW (2026-12-05)**. Đã khảo sát hiện trạng Lưu trú A01–A08 và W01–W04, đối chiếu Catalog/Tour riêng, xác định quyết định còn mở và trình tự ACC-02–08. [Phụ lục hiện trạng và URL local](architecture/ACCOMMODATION_MASTER_SPEC.md#acc-01--khảo-sát-hiện-trạng-lưu-trú-v1--2026-12-05).
- ACC-02 / ACC-V1-01 · **READY_FOR_OWNER_REVIEW (2026-12-05)**. Quyết định giữ tám tab. Đợt 01 đã kết nối Admin/API/PostgreSQL local, giữ sáu cơ sở và ghi 16 hạng phòng trên năm cơ sở mẫu. [Đặc tả, demo và kết quả](architecture/ACCOMMODATION_MASTER_SPEC.md#acc-02--accommodation-business-spec--2026-12-05). Đã sửa lỗi rung sticky header Golden River và xác minh cuộn hai chiều cả tám tab bằng Chrome local.
- ACC-AUDIT-01 · **NOT_READY cho Owner Acceptance Wave 01 (2026-12-05)**. Đã kiểm thử tám tab bằng Draft Hyatt Regency Danang trên localhost, có 22 hạng phòng. Còn lỗi cover khi thay ảnh hạng phòng và quyết định về phạm vi tiện ích lưu thật/preview. Pricing chỉ kiểm thử prototype. [Báo cáo audit](reports/admin/ACC-AUDIT-01_REAL_WORLD_ACCOMMODATION_REPORT.md).
- ACC-ADMIN-02 · **READY_FOR_OWNER_REVIEW (2026-12-05)**. Wave 01 đã sửa cover, lưu tiện ích, mở rộng cấu hình phòng và có protected preview KO/VI. Hyatt giữ 22 hạng ở draft/closed. Customer contract chờ WEB_AGENT review; chưa mở Wave 02. [Báo cáo và demo](reports/admin/ACC-ADMIN-02_ACCOMMODATION_FOUNDATION_REPORT.md).
- ACC-ADMIN-USABILITY-01 · **READY_FOR_CUSTOMER_EXPERIENCE_REVIEW**. Hyatt draft/closed giữ 22 hạng; Chrome xác minh lưu và Preview KO/VI. [Báo cáo và demo](reports/admin/ACC-ADMIN-USABILITY-01_HYATT_REAL_WORLD_REPORT.md).
- PROD-TAKEOVER-01 · **READY_FOR_PRODUCTION_OWNER_ACCEPTANCE (2026-12-04, `WEB_AGENT` Temporary Single Writer theo ủy quyền Owner)**. Triển khai fullstack: Web `20261204-144039-c93ebaa-689e803f` (`VITE_MARKETPLACE_ENABLED=true`), Admin `20261204-144008-c93ebaa-1a90d048`, API `20261204-150614-d7debe2` (`d7debe2`, local chưa push, bật opt-in `ADMIN_CATALOG_ENABLED=true`). Backup `pre-takeover-20261204T073538Z` đã restore thử trên PostgreSQL 17 cô lập; áp dụng 18 migration `008–025` (25/25); persistent media `/opt/superez/media` (`1000:1000`, `0750`/`0640`) + Nginx `36m` riêng `/api/v1/admin/catalog/media` (`16k` cho các route `/api/v1/admin/` khác) + canonical redirect `admin.superez.site` → `superez.site/admin/`; đồng bộ an toàn 27 sản phẩm công khai + 3 media assets (giữ ẩn 12 sản phẩm illustrative, 0 leak). Toàn bộ Security Gates giữ nguyên (`CATALOG_ENABLED=true`, `ADMIN_CATALOG_ENABLED=true`, `CATALOG_PREVIEW_ENABLED=false`, `LEAD_INTAKE_ENABLED=false`, `OPENAPI_ENABLED=false`, TTL `30p/8h`), ViVu `https://api.vivu.site/health` HTTP 200 xuyên suốt. [Báo cáo PROD-TAKEOVER-01](reports/shared/PROD-TAKEOVER-01_FULLSTACK-DEPLOYMENT_REPORT.md).
- PROD-TAKEOVER-01 · **BLOCKED cho đợt xác minh 2026-12-05**. Đã xác minh lại release API, 27 sản phẩm, 3 media, Customer và ViVu. Đang chờ phiên Admin và tài khoản giới hạn quyền. [Báo cáo](reports/shared/PROD-TAKEOVER-01_FULLSTACK-DEPLOYMENT_REPORT.md).

- Release production `25c264b` (2026-12-01, tiếp quản tạm thời theo quyền Owner) · `Target All` đã cập nhật đồng bộ API (`20261201-164601-25c264b-67cdddb7`), Web (`20261201-164610-25c264b-b2b82a01`) và Admin (`20261201-164625-25c264b-c8e23cce`) với `VITE_MARKETPLACE_ENABLED=False`. Xác minh live: API `/health/live` & `/health/ready` HTTP 200, Web/Admin/Brand Assets HTTP 200, Catalog gate đóng 404, Admin auth/CRM/SSE từ chối ẩn danh 401, ViVu HTTP 200 (`healthy`). PostgreSQL giữ `001–006` (chưa chạy `007`), giữ nguyên feature gates và ingress. Quyền tiếp quản tạm thời đã kết thúc, bàn giao lại cho `ADMIN_AGENT`.

- PROD-01 · **REMEDIATION_REQUIRED (2026-12-02)**. Backup `20261201T095533Z-VYtLeDDo` đã được restore thử trước migration `007` trong rollout trước. Lượt remediation giữ Catalog bật, tắt preview và giữ Consultation đóng. API công khai trả 10 danh mục, 0 sản phẩm, cả ba featured placement trống và detail/related của 10 slug minh họa trả 404. Giữ dữ liệu minh họa trong PostgreSQL. Chrome xác minh 10 link Homepage và Marketplace empty state.
- Admin production đã chuyển sang `https://superez.site/admin/`, profile `20261202T003130Z-admin-apex` dùng image `fae0040`. Xác minh đúng Admin bundle trên direct route, health apex, cookie challenge bảo mật, từ chối legacy Origin và bảo vệ route Admin ẩn danh. Còn chờ smoke Chrome bằng tài khoản ADMIN cho CRM, nhân viên, SSE và logout trước khi redirect subdomain. Web `edac97f`, Admin `25c264b`; source Web/Admin bằng các đường dẫn tương ứng ở `fae0040`. ViVu HTTP 200. [Runbook triển khai](operations/DEPLOYMENT.md).

- Release production `c311c73` · Target All đã cập nhật Web, API và Admin sau khi kiểm thử Docker/SSH cô lập đạt. Production xác minh API live/ready, Web/Admin HTTP 200, CRM/SSE từ chối truy cập ẩn danh và ViVu HTTP 200. PostgreSQL giữ `001–006` và các feature gate giữ nguyên.

- UNIFIED-APPLICATION-RUNTIME · API development chính đã đọc Catalog từ PostgreSQL cùng CRM và Notification. Launcher và cấu hình apex đã chuẩn bị. Phần Web proxy và route Marketplace chờ [bàn giao WEB_AGENT](../.agents/HANDOFF.md#unified-runtime-web). Production giữ cấu hình đang chạy.

- DEPLOY-02 · **DONE trong phạm vi Owner duyệt.** Customer Web và API production hoạt động. Admin public mở sau phê duyệt ngày 2026-12-01. Chrome từ Internet tải form đăng nhập qua TLS 1.3. API trả `401` cho truy cập ẩn danh vào identity, nhân viên, Lead và SSE. Login, Lead và Notification đã được kiểm thử với phiên ADMIN qua tunnel. Trusted proxy giới hạn ở một gateway và Nginx giới hạn login theo IP. Owner hoãn Consultation production và xác nhận Supabase Data API đã tắt. Database giữ migration `001–006`. [Cấu hình và rollback Admin](../apps/api/ADMIN_AUTHENTICATION.md) · [Consent KO/VI dự thảo](features/CONSULTATION.md).

## Điều phối tài liệu

- MY-TRIP-01 · **MT03_UIUX_READY_FOR_OWNER_REVIEW (2026-12-08)**. Hoàn tất Premium Private Travel Workspace (`/my-trip`), gỡ nút nổi góc trái chuyển vào Navbar Quick Trip Drawer, đồng bộ Shared Header/Footer, KO/VI và responsive trên nền Functional Implementation (`store.js`, `catalog.js`, Consultation V2/CRM) đã nghiệm thu. G4, Wave 02, live intake và production deploy LOCKED. [Bằng chứng và checklist](features/MY_TRIP.md#mt-03--customer-uiux-finalization--mt03_uiux_ready_for_owner_review-2026-12-08).

- COORDINATION-V1 thiết lập vai trò, registry, handoff và các mẫu. Lượt thiết lập đã lấy baseline SHA-256 cho 379 đường dẫn ứng dụng và cấu hình. Lỗi khởi tạo shell đã ngăn lần đối chiếu cuối của lượt đó.
- DOC-GOV-V1 chuẩn hóa [chỉ mục tài liệu](README.md) và [quy tắc tài liệu](../AGENTS.md#quản-trị-tài-liệu). Ba tài liệu Hà Nội đã chuyển theo DOC-GOV-V1-WEB. Các tài liệu đang được chuỗi Commerce Đà Nẵng sử dụng tiếp tục ở vị trí hiện tại.

## Admin UI Foundation

- APM-01 · **IN_PROGRESS**. Tour riêng V2 đã có drawer tạo nháp, màn Thông tin & phân loại riêng, nhân bản và điều khiển trạng thái kinh doanh. Nhân bản và tạm ngừng/mở lại đạt kiểm thử trên PostgreSQL disposable. Chrome trên PostgreSQL disposable đã xác minh chọn, lưu, tải lại điểm đến, chuyển VI/KO và thử lại sau lỗi 500. Runtime development trả đúng 10 điểm đến với phiên Admin. Editor, đồng bộ Customer và nghiệm thu Chrome có phiên Admin còn mở. [Báo cáo APM-01](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md).

- Quản lý giá Tour riêng · API development hiện nhận payload V2. Chrome và PostgreSQL disposable đã xác minh lưu, đọc lại 5 nhóm cấu hình và mở đúng trường bị lỗi. [Báo cáo APM-01](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#lưu-cấu-hình-quản-lý-giá-tour-riêng).

- APM-01-INTRO-SAVE · **REVIEW**. Chrome localhost:3000 xác minh lưu điểm nổi bật VI/KO, phục hồi sau lỗi lưu và Customer PDP hiển thị nội dung mới. [Kết quả kiểm thử](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#sửa-lưu-nội-dung-giới-thiệu-tour-riêng--2026-12-04).

- APM-01-EDITOR-FINAL · **READY_FOR_OWNER_REVIEW**. Bốn tab Lịch trình, Bao gồm/Không gồm, Chính sách/FAQ và Hiển thị website dùng chung luồng lưu Editor. [Báo cáo APM-01](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md).

- TRAVEL-STYLE-SYNC · Taxonomy KO/VI đồng bộ từ Admin/Catalog đến Marketplace, Travel Your Way, Signature Journeys, điểm đến và PDP. [Kiểm thử](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đồng-bộ-phong-cách-du-lịch--2026-12-04).

- PRIVATE-TOUR-PHASE-01 · **READY_FOR_OWNER_REVIEW**. Tour mẫu 5N4Đ đã công khai tại localhost và xác minh bằng Chrome. [Admin](http://localhost:3000/admin/products/private-tours/7b4d34bf-d926-5906-a864-e9ab9240e84f) · [Customer PDP](http://localhost:3000/marketplace/products/tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d).

- PRIVATE-TOUR-PHASE-02 · **READY_FOR_OWNER_REVIEW**. Đã kiểm thử chín màn qua Chrome, ghi lỗi chấp nhận số đêm sai và xung đột revision khi lưu media liên tiếp. Tour mẫu đã khôi phục và công khai. [Kết quả Giai đoạn 02](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#giai-đoạn-02--kiểm-tra-admin-tour-riêng--2026-12-04).

- PRIVATE-TOUR-PHASE-03 · **READY_FOR_OWNER_REVIEW**. Kiểm thử W01–W12 trên Chrome. Đã ghi nhận khoảng trống giá và CTA, placement điểm đến và trạng thái kinh doanh. Tour mẫu đã khôi phục. [APM-01](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#giai-đoạn-03--kiểm-tra-customer-website--2026-12-04).

- PRIVATE-TOUR-05-1 · **READY_FOR_OWNER_REVIEW**. F06/F07 đạt các phép thử chức năng trên Chrome và PostgreSQL disposable. [Kết quả và ảnh](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-051--ổn-định-admin-tour-riêng--2026-12-04).

- PRIVATE-TOUR-05-2 · **READY_FOR_OWNER_REVIEW**. Admin/Public cùng Pricing Engine, hai tình huống mẫu và ranh giới bậc giá đạt. [Hợp đồng 05.3 và kết quả](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-052--shared-pricing-engine-f01--2026-12-04).

- PRIVATE-TOUR-05-3 · **READY_FOR_OWNER_REVIEW**. Pricing Panel Tour riêng dùng Public Pricing API. Bản tinh giản giảm chiều cao mặc định 43% desktop và 45% mobile trên Chrome. [Kết quả và ảnh](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-053--customer-pdp-pricing--2026-12-04).

- PRIVATE-TOUR-05-4 · **READY_FOR_OWNER_REVIEW**. Ba placement Tour riêng và khoảng giá trên thẻ đã được kiểm tra qua Admin và Customer localhost. [Kết quả F05](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-054--product-placement-f05--2026-12-04).

- PRIVATE-TOUR-05-5 · **READY_FOR_OWNER_REVIEW**. PDP/Trip Builder → Shared Consultation → CRM/Notification đã xác minh với synthetic intake local và snapshot giá do Backend tính. [Kết quả F03 và F04](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-055--commerce-conversion-f03--xác-minh-f04--2026-12-04).

- PRIVATE-TOUR-05-6 · **READY_FOR_OWNER_REVIEW**. Preview Admin, checklist/placement thực tế và Hội An phụ thuộc Đà Nẵng đã đạt Chrome localhost. [Kết quả F08](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-056--product-management-finalization-f08--2026-12-04).

- PRIVATE-TOUR-06 · **READY_FOR_FINAL_OWNER_ACCEPTANCE**. Vòng đời synthetic và test Admin ingress đạt. F09–F10 chờ ánh xạ tiêu chí. [Đối chiếu V1, demo và backlog bundle](reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#giai-đoạn-06--final-acceptance-private-tour-v1--2026-12-04).

## TPMS Accommodation V1

- ACC-WEB-08 · **READY_FOR_WEB_INTEGRATION** cho dependency Room Reference Price. Admin và Protected Preview đã xác minh trên PostgreSQL disposable. [Handoff](../.agents/HANDOFF.md#acc-web-08--section-04-signature-stay-explorer-pa3).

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

## PROJECT-CLEANUP-01

2026-12-06 · **READY_FOR_FINAL_ADMIN_LEAD_REVIEW**. Phase 3 thu hồi 387.790.434 B tệp cục bộ, xác minh tự teardown ba database integration và dọn thêm một target E2E đã đạt. Build, unit và integration đạt. Các giới hạn Admin E2E, retention và WEB-FIX-01 được bàn giao. Production NO-GO. [Báo cáo cleanup](reports/shared/PROJECT-CLEANUP-01_REPORT.md#phase-3--storage-retention-và-regression-cuối).

## DATA-UNIFICATION-01

2026-12-07 · **G0/G1/G2/G3 CLOSED · STABILIZATION_ACCEPTED**. Shared API/Protected Ingress active. G4 LOCKED · Wave 02 LOCKED · Business Launch NO-GO. [Stabilization](architecture/DATABASE_ARCHITECTURE.md#post-cutover-stabilization).
