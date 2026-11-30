# Active Tasks

Mỗi task một mục. Owner đọc lại file trước khi cập nhật và chỉ sửa mục mình phụ trách. Giá trị trạng thái: PLANNED / IN_PROGRESS / BLOCKED / REVIEW / DONE. Trước khi ghi shared resources, chốt single writer. Bộ registry chỉ hỗ trợ phối hợp.

### COORDINATION-V1

| Trường | Giá trị |
|---|---|
| Task ID | COORDINATION-V1 |
| Owner | ADMIN_AGENT |
| Objective | Hợp nhất ngữ cảnh và thiết lập quy trình hai agent |
| Status | DONE |
| Write Scope | AGENTS.md, .agents/, tài liệu kiến trúc/phối hợp, báo cáo tổng kết |
| Shared Resources | Registry/handoff và tài liệu chung trong phạm vi ủy quyền của Product Owner |
| Dependencies | Xác nhận nghiệm thu demo 03.3C |
| Blockers | Không ghi nhận |
| Last Updated | 2026-11-29 |

### 03.3C

| Trường | Giá trị |
|---|---|
| Task ID | 03.3C |
| Owner | ADMIN_AGENT |
| Objective | Admin Portal local và demo nghiệm thu |
| Status | DONE |
| Write Scope | Lịch sử trong [báo cáo 03.3C](../docs/reports/admin/TASK-03.3C_ADMIN-PORTAL_REPORT.md); không đăng ký ghi tiếp |
| Shared Resources | Demo dùng Admin Vite, API và PostgreSQL development |
| Dependencies | Auth và Lead Management API |
| Blockers | Không có blocker nghiệm thu local; giới hạn production giữ nguyên |
| Last Updated | 2026-11-29 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_01

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_01 |
| Owner | WEB_AGENT |
| Objective | Pre-Implementation Source Code Audit và Implementation Plan V2 cho `/destinations/da-nang` |
| Status | DONE |
| Write Scope | `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md`, `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md` (đã hoàn tất, không ghi tiếp) |
| Shared Resources | Chỉ đọc `@superez/contracts` và tài liệu chung; không tác động runtime hay DB của ADMIN_AGENT |
| Dependencies | Không có |
| Blockers | Không ghi nhận (đã được phê duyệt kèm điều kiện để triển khai Task 02) |
| Last Updated | 2026-11-29 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_02

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_02 |
| Owner | WEB_AGENT |
| Objective | Xây dựng Shared Commerce Foundation độc lập framework trong `apps/web/src/features/commerce/` (schema, fail-closed publication policy, catalog repository, Da Nang & cross-destination fixtures, integer KRW pricing engine, KO/VI formatter, booking capability resolver, routing policy và `node:test`) |
| Status | DONE |
| Write Scope | `apps/web/src/features/commerce/` (11 file đã nghiệm thu, không đăng ký ghi tiếp) |
| Shared Resources | Chỉ đọc `@superez/contracts` (`KNOWN_DESTINATIONS`, `isValidCalendarDate`); không chạm `package.json`, `package-lock.json`, `apps/api/`, `apps/admin/` |
| Dependencies | `DA_NANG_CONTEXTUAL_COMMERCE_TASK_01` (`DONE`) |
| Blockers | Không ghi nhận (Product Owner đã nghiệm thu Task 02) |
| Last Updated | 2026-11-29 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_03

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_03 |
| Owner | WEB_AGENT |
| Objective | Xây dựng 4 Contextual Commerce UI components (`DaNangPrivatePackages`, `DaNangDailyTours`, `DaNangVouchers`, `DaNangEssentials`) và CSS scoped cho `/destinations/da-nang` theo Implementation Plan V2 |
| Status | DONE |
| Write Scope | `apps/web/src/features/destinations/components/DaNang/Commerce/` (8 file đã nghiệm thu kỹ thuật, không đăng ký ghi tiếp) |
| Shared Resources | Kế thừa read-only từ `apps/web/src/features/commerce/`, `LanguageContext`, và tokens trong `destination-theme.css` |
| Dependencies | `DA_NANG_CONTEXTUAL_COMMERCE_TASK_02` (`DONE`) |
| Blockers | Không ghi nhận (đã nghiệm thu kỹ thuật) |
| Last Updated | 2026-11-29 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_04

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_04 |
| Owner | WEB_AGENT |
| Objective | Triển khai Product Interaction dùng chung cho Commerce (`ProductQuickPreview.jsx` + `.css`, `useCommerceQuickPreview.js`, `commerceConsultationAdapter.js`, `commerceInteraction.test.js` và prefill `departureDate` trong `ConsultationContext.jsx`) |
| Status | IN_PROGRESS |
| Write Scope | `apps/web/src/features/commerce/`, chỉnh sửa có mục tiêu `departureDate` trong `apps/web/src/context/ConsultationContext.jsx`, báo cáo chính tại `docs/reports/web/DA_NANG_CONTEXTUAL_COMMERCE_TASK_04_PRODUCT-INTERACTION_REPORT.md` và mục của `WEB_AGENT` trong `.agents/ACTIVE_TASKS.md` / `docs/PROJECT_STATUS.md` |
| Shared Resources | Chỉ đọc `@superez/contracts` (`ENTRY_SOURCES`, `KNOWN_DESTINATIONS`, `isValidCalendarDate`, `seoulToday`), `lenisManager.js` (`getLenis`), `LanguageContext`; không sửa Backend, Admin, contracts hay trang Đà Nẵng |
| Dependencies | `DA_NANG_CONTEXTUAL_COMMERCE_TASK_02` (`DONE`), `DA_NANG_CONTEXTUAL_COMMERCE_TASK_03` (`DONE`); không yêu cầu Backend Handoff |
| Blockers | Không ghi nhận |
| Last Updated | 2026-11-29 |

### 03.4

| Trường | Giá trị |
|---|---|
| Task ID | 03.4 |
| Owner | ADMIN_AGENT |
| Objective | Thông báo nội bộ realtime từ lead đến Admin Portal |
| Status | DONE |
| Write Scope | `apps/admin/`, `apps/api/`, migrations, Admin API contracts, tài liệu và test liên quan. [Báo cáo 03.4](../docs/reports/admin/TASK-03.4_NOTIFICATION-SYSTEM_REPORT.md). |
| Shared Resources | Giữ nguyên Customer Web và runtime hiện tại. Phối hợp WEB_AGENT trước khi sửa contract dùng chung. |
| Dependencies | 03.3C đã nghiệm thu local, PostgreSQL outbox và Admin authentication |
| Blockers | COMPLETE_WITH_LIMITATIONS · OWNER_ACCEPTED 12/12 demo. Database outage verification, migration 006 readiness và production readiness chuyển sang phạm vi 03.5. |
| Last Updated | 2026-11-29 |

WEB_AGENT đã xác nhận trạng thái các task Da Nang Contextual Commerce ở trên (`TASK_01`: DONE, `TASK_02`: DONE, `TASK_03`: DONE, `TASK_04`: REVIEW; `TASK_05` chưa mở).

Khi thêm task, dùng các trường trong [mẫu task](templates/TASK.md).

### DOC-GOV-V1

| Trường | Giá trị |
|---|---|
| Task ID | DOC-GOV-V1 |
| Owner | ADMIN_AGENT |
| Objective | Kiểm kê, dọn Markdown và chuẩn hóa tài liệu |
| Status | DONE |
| Write Scope | Markdown quản trị và ba tài liệu Hà Nội tại root đã thống nhất trong DOC-GOV-V1-WEB |
| Shared Resources | ADMIN_AGENT là single writer cho cleanup, index và policy. Tài liệu Đà Nẵng đang dùng được giữ tại chỗ. |
| Dependencies | DOC-GOV-V1-WEB đã ACCEPTED. Product Owner đã giao lượt cleanup. |
| Blockers | Không ghi nhận |
| Last Updated | 2026-11-29 |

### 03.5

| Trường | Giá trị |
|---|---|
| Task ID | 03.5 |
| Owner | ADMIN_AGENT |
| Objective | Security, integration QA và production readiness theo A1–F6 |
| Status | IN_PROGRESS |
| Write Scope | Admin/API, tests, additive migrations nếu cần, tài liệu liên quan và audit-evidence/task03.5-security-integration-qa. [Báo cáo duy nhất](../docs/reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md). |
| Shared Resources | Không thay đổi Customer Web, contracts, lockfile hay infrastructure khi chưa phối hợp. Giữ demo 03.4 và shared runtime. |
| Dependencies | Task 03.4 OWNER_ACCEPTED; PostgreSQL disposable và runtime riêng |
| Blockers | PARTIALLY_COMPLETE. Local database reliability đã xác minh. Còn staging ingress/TLS, production grants, privacy/retention và các ca regression ghi trong báo cáo. |
| Last Updated | 2026-11-29 |
