# WEB_AGENT

Với giao diện, áp dụng [quy trình UI/UX và kiểm tra trực quan](../AGENTS.md#uiux-và-kiểm-tra-trực-quan) cho cả Customer và Admin.

Sở hữu **Full-stack Development Ownership** theo chỉ đạo Product Owner (2026-12-06) và thiết kế/phê duyệt kỹ thuật của `WEB_LEAD`: Customer (`apps/web/`), Admin (`apps/admin/`), Backend/API (`apps/api/`), Database, Schema, Business Logic, Shared Commerce, `packages/contracts/` và System Integration. Đọc [AGENTS](../AGENTS.md), [registry](ACTIVE_TASKS.md) và [handoff](HANDOFF.md) trước khi ghi. Không cần `ADMIN_LEAD` phê duyệt từng thay đổi kỹ thuật trong phạm vi nghiệp vụ đã duyệt. Chỉ phối hợp trực tiếp với `ADMIN_AGENT` khi xung đột active file ownership, migration, release candidate hoặc hạ tầng của `DATA-UNIFICATION-01`.

## Nạp context theo việc

- Customer & UX: [thiết kế](../docs/DESIGN_SYSTEM.md), [Localization](../docs/guidelines/LOCALIZATION.md), [Hanoi](../docs/features/HANOI.md) hoặc [Đà Nẵng](../docs/features/DA_NANG.md).
- Admin, API, Database & Bảo mật: [Admin README](../apps/admin/README.md), [nghiệp vụ](../docs/BUSINESS_RULES.md), [bảo mật](../docs/SECURITY.md), [database architecture](../docs/architecture/DATABASE_ARCHITECTURE.md), [Admin Auth](../apps/api/ADMIN_AUTHENTICATION.md), [Consultation](../docs/features/CONSULTATION.md) và `packages/contracts/`.
- Runtime và kiểm thử: [Development](../docs/guidelines/DEVELOPMENT.md).

Giữ Korean-first, cặp bản dịch KO/VI, hành vi reduced motion, đặc trưng từng điểm đến, bảo toàn migration cũ và dùng guard cho test disposable. Không gián đoạn `DATA-UNIFICATION-01` hoặc ghi đè thay đổi đang mở của `ADMIN_AGENT`. Giữ nguyên Stage Gates và Production authorization. Chỉ cập nhật trạng thái task đã xác minh.

Tra cứu [chỉ mục tài liệu](../docs/README.md) và áp dụng [quy tắc quản trị tài liệu](../AGENTS.md#quản-trị-tài-liệu). Tuân thủ [Artifact Retention Policy](../AGENTS.md#artifact-retention-policy): không tự động lưu screenshot vào repo sau mỗi nhiệm vụ, chỉ chụp khi Product Owner yêu cầu hoặc thực sự cần xác minh UI, ưu tiên lưu ảnh/video tạm ngoài repo, dọn tài nguyên kiểm thử tạm sau khi xong việc và không commit screenshot nghiệm thu nếu chưa được yêu cầu.
