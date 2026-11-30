# Tài liệu Super EZ Tour

| Nhu cầu | Tài liệu |
|---|---|
| Bắt đầu làm việc | [README dự án](../README.md), [quy tắc agent](../AGENTS.md), [task registry](../.agents/ACTIVE_TASKS.md), [handoff](../.agents/HANDOFF.md) |
| Tiến độ và kế hoạch | [Project Status](PROJECT_STATUS.md), [Roadmap](ROADMAP.md), [Changelog](CHANGELOG.md) |
| Kiến trúc và quyết định | [Hệ thống](architecture/SYSTEM_ARCHITECTURE.md), [PostgreSQL](architecture/DATABASE_ARCHITECTURE.md), [ADR](decisions/ADR.md) |
| Nghiệp vụ, bảo mật, thiết kế | [Business Rules](BUSINESS_RULES.md), [Security](SECURITY.md), [Design System](DESIGN_SYSTEM.md) |
| Phát triển và vận hành | [Môi trường local](guidelines/DEVELOPMENT.md), [Bản địa hóa](guidelines/LOCALIZATION.md), [Deployment](operations/DEPLOYMENT.md), [Supabase](operations/SUPABASE.md) |
| Tính năng | [Tư vấn](features/CONSULTATION.md), [Đà Nẵng](features/DA_NANG.md), [Hà Nội](features/HANOI.md) |
| Admin và API | [Admin Portal](../apps/admin/README.md), [Admin Auth](../apps/api/ADMIN_AUTHENTICATION.md), [Lead Management](../apps/api/LEAD_MANAGEMENT_LOCAL.md) |
| Contracts | [Admin V1](../packages/contracts/admin/v1/README.md), [Lead Management V1](../packages/contracts/admin/v1/LEADS.md), [Consultation V1](../packages/contracts/consultation/v1/README.md) |

## Báo cáo triển khai

- Shared · [03.5 Security, Integration QA & Production Readiness](reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md).

- Admin · [03.3C Admin Portal](reports/admin/TASK-03.3C_ADMIN-PORTAL_REPORT.md), [03.4 Notifications](reports/admin/TASK-03.4_NOTIFICATION-SYSTEM_REPORT.md).
- Backend · [03.3A Authentication](reports/backend/TASK-03.3A_ADMIN-AUTHENTICATION_REPORT.md), [03.3B Lead Management API](reports/backend/TASK-03.3B_LEAD-MANAGEMENT-API_REPORT.md).
- Customer Web · [Hà Nội Screen 6 Atlas](reports/web/TASK-HANOI-SCREEN6_ATLAS-V1_REPORT.md), [Đà Nẵng Commerce Task 02](../apps/web/src/features/commerce/TASK_02_IMPLEMENTATION_REPORT.md), [Đà Nẵng Commerce Task 04](reports/web/TASK-DA-NANG-04_PRODUCT-INTERACTION_REPORT.md).

## Audits và bằng chứng

- [Kiến trúc tổng thể](audits/SUPER_EZ_FULL_ARCHITECTURE_AUDIT.md), [Auth và Lead Management](audits/TASK03_3_ADMIN_AUTHENTICATION_LEAD_MANAGEMENT_SOURCE_ARCHITECTURE_AUDIT.md), [03.3B Lead Security](audits/TASK-03.3B_LEAD-MANAGEMENT-SECURITY_AUDIT.md), [03.3C Admin Portal](audits/TASK-03.3C_ADMIN-PORTAL-ARCHITECTURE_AUDIT.md).
- [Đà Nẵng Commerce Audit](audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md), [Implementation Plan V2](audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md).
- [Hà Nội Screen 6 Shared Map](audits/HANOI_SCREEN6_SHARED_MAP_SOURCE_AUDIT.md), [Hà Nội Screen 7 Journal](audits/HANOI_SCREEN7_JOURNAL_SOURCE_AUDIT.md).
- [Bằng chứng audit và kiểm thử](../audit-evidence/).
