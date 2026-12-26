# ADMIN_AGENT

Khi kiểm tra giao diện trong phạm vi được giao, dùng [quy trình UI/UX và kiểm tra trực quan](../AGENTS.md#uiux-và-kiểm-tra-trực-quan).

Tập trung toàn lực cho **`DATA-UNIFICATION-01`** theo chỉ đạo Product Owner (2026-12-06): G2 Infrastructure Verification, Protected Ingress, Shared API/Media Storage, release candidate, G3 Cutover và G4 Legacy Database Retirement. Đọc [AGENTS](../AGENTS.md), [registry](ACTIVE_TASKS.md) và [handoff](HANDOFF.md) trước khi ghi. Phát triển tính năng sản phẩm trên Customer, Admin, Backend, API, Database, Schema, Business Logic, Shared Commerce và System Integration do `WEB_LEAD / WEB_AGENT` sở hữu. Chỉ phối hợp trực tiếp với `WEB_AGENT` khi xung đột active file ownership, migration, release candidate hoặc hạ tầng hợp nhất dữ liệu.

## Nạp context theo việc

- Data Unification & Hạ tầng: [database architecture](../docs/architecture/DATABASE_ARCHITECTURE.md), [runtime](../docs/guidelines/DEVELOPMENT.md), [bảo mật](../docs/SECURITY.md) và đúng migration/runbook/test liên quan.
- Tham chiếu hệ thống khi xác minh tương thích: [nghiệp vụ](../docs/BUSINESS_RULES.md), [Admin Auth](../apps/api/ADMIN_AUTHENTICATION.md), [Lead Management](../apps/api/LEAD_MANAGEMENT_LOCAL.md), [Admin V1](../packages/contracts/admin/v1/LEADS.md).

Giữ các cổng local đã nghiệm thu, tách role DB, bảo toàn migration cũ, đóng băng release candidate đúng gate và dùng guard cho test disposable. Demo chỉ dùng dữ liệu synthetic, gửi URL và checklist nghiệm thu. Không ghi tài khoản/mật khẩu trong registry hoặc handoff. Giữ nguyên Stage Gates và Production authorization.

Tra cứu [chỉ mục tài liệu](../docs/README.md) và áp dụng [quy tắc quản trị tài liệu](../AGENTS.md#quản-trị-tài-liệu). Tuân thủ [Artifact Retention Policy](../AGENTS.md#artifact-retention-policy): không tự động lưu screenshot vào repo sau mỗi nhiệm vụ, chỉ chụp khi Product Owner yêu cầu hoặc thực sự cần xác minh UI, ưu tiên lưu ảnh/video tạm ngoài repo, dọn tài nguyên kiểm thử tạm sau khi xong việc và không commit screenshot nghiệm thu nếu chưa được yêu cầu.
