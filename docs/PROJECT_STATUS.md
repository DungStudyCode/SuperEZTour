# Trạng thái dự án

Cập nhật ngày 2026-11-29 theo xác nhận Product Owner và source/verification hiện có.

| Phạm vi | Trạng thái |
|---|---|
| 03.1 và 03.2 | Nền tảng tiếp nhận lead, hợp đồng V1, luồng tư vấn và kiểm thử local đã triển khai. Public intake production vẫn đóng. |
| 03.3A | Auth nhân viên, phiên PostgreSQL, CSRF, RBAC và thao tác nhân viên đã triển khai local. |
| 03.3B | Source có Lead Management API, migrations 003–005 và hợp đồng Admin V1; regression PostgreSQL đã chạy. Báo cáo lịch sử giữ trạng thái PARTIALLY_COMPLETE do integrity anomaly ở lần chạy đó. Nghiệm thu demo 03.3C không tự đổi hồ sơ lịch sử 03.3B. |
| 03.3C | **COMPLETE_WITH_LIMITATIONS**. Product Owner đã nghiệm thu demo Admin Portal local tại http://127.0.0.1:4302/admin/. Report và kiểm thử mô tả phạm vi đã xác minh. |
| 03.4 | **COMPLETE_WITH_LIMITATIONS · OWNER_ACCEPTED**. Product Owner nghiệm thu trực tiếp 12/12 hạng mục demo. Registry **DONE**. Database outage verification, readiness migration 006 ngoài disposable và production readiness thuộc phạm vi 03.5. [Báo cáo 03.4](reports/admin/TASK-03.4_NOTIFICATION-SYSTEM_REPORT.md). |
| 03.5 | **PARTIALLY_COMPLETE · Production NO-GO**. Đã xác minh 005→006, outage/recovery và backup/restore trên PostgreSQL disposable. Các gate còn mở gồm regression browser gộp, ingress/TLS, production grants và privacy/retention. [Báo cáo 03.5](reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md). |
| WEB_AGENT | Da Nang Contextual Commerce: `TASK_01` **DONE**, `TASK_02` **DONE** ([Báo cáo Task 02](../apps/web/src/features/commerce/TASK_02_IMPLEMENTATION_REPORT.md)), `TASK_03` **DONE**, `TASK_04` (Product Interaction) đang ở trạng thái **REVIEW** ([Báo cáo Task 04](reports/web/TASK-DA-NANG-04_PRODUCT-INTERACTION_REPORT.md)), chờ duyệt trước khi mở `TASK_05`. |

Giới hạn đã biết: tra cứu phân công dùng danh sách nhân viên phân trang hiện có; chưa có endpoint eligibility riêng. Production chưa được xác minh. Bằng chứng trình duyệt Admin trên Chromium local, dữ liệu synthetic.

[Registry](../.agents/ACTIVE_TASKS.md) · [Roadmap](ROADMAP.md) · [03.3B lịch sử](reports/backend/TASK-03.3B_LEAD-MANAGEMENT-API_REPORT.md) · [Báo cáo triển khai 03.3C](reports/admin/TASK-03.3C_ADMIN-PORTAL_REPORT.md).

## Điều phối tài liệu

- COORDINATION-V1 thiết lập vai trò, registry, handoff và các mẫu. Lượt thiết lập đã lấy baseline SHA-256 cho 379 đường dẫn ứng dụng và cấu hình. Lỗi khởi tạo shell đã ngăn lần đối chiếu cuối của lượt đó.
- DOC-GOV-V1 chuẩn hóa [chỉ mục tài liệu](README.md) và [quy tắc tài liệu](../AGENTS.md#quản-trị-tài-liệu). Ba tài liệu Hà Nội đã chuyển theo DOC-GOV-V1-WEB. Các tài liệu đang được chuỗi Commerce Đà Nẵng sử dụng tiếp tục ở vị trí hiện tại.
