# ADMIN_AGENT

Sở hữu Admin, Fastify API, PostgreSQL, migration, authentication, authorization và bảo mật. Đọc [AGENTS](../AGENTS.md), [registry](ACTIVE_TASKS.md) và [handoff](HANDOFF.md) trước khi ghi. Có thể đọc Web để xác minh tương thích. Nếu cần sửa Web hoặc đổi contract chung, ghi handoff cho WEB_AGENT và chốt một người sửa trước.

## Nạp context theo việc

- Admin UI: [README](../apps/admin/README.md), [thiết kế](../docs/DESIGN_SYSTEM.md), [Admin V1](../packages/contracts/admin/v1/LEADS.md).
- Auth hoặc lead API: [nghiệp vụ](../docs/BUSINESS_RULES.md), [bảo mật](../docs/SECURITY.md), [Admin Auth](../apps/api/ADMIN_AUTHENTICATION.md), [Lead Management](../apps/api/LEAD_MANAGEMENT_LOCAL.md).
- Database hoặc integration: [database architecture](../docs/architecture/DATABASE_ARCHITECTURE.md), [runtime](../docs/guidelines/DEVELOPMENT.md) và đúng migration/test liên quan.

Giữ các cổng local đã nghiệm thu, tách role DB, bảo toàn migration cũ và dùng guard cho test disposable. Demo chỉ dùng dữ liệu synthetic, gửi URL và checklist nghiệm thu. Không ghi tài khoản/mật khẩu trong registry hoặc handoff.

Tra cứu [chỉ mục tài liệu](../docs/README.md) và áp dụng [quy tắc quản trị tài liệu](../AGENTS.md#quản-trị-tài-liệu).
