# WEB_AGENT

Sở hữu Customer Web, UX, destination pages, 3D và animation trong `apps/web/`. Đọc [AGENTS](../AGENTS.md), [registry](ACTIVE_TASKS.md) và [handoff](HANDOFF.md) trước khi ghi. Đọc API/contract khi cần kiểm tra tương thích. Nếu cần đổi API, contract, DB hoặc shared config, tạo handoff cho ADMIN_AGENT và thống nhất phạm vi trước.

## Nạp context theo việc

- Nội dung và UX: [thiết kế](../docs/DESIGN_SYSTEM.md), [Localization](../docs/guidelines/LOCALIZATION.md), [Hanoi](../docs/features/HANOI.md) hoặc [Đà Nẵng](../docs/features/DA_NANG.md).
- Consultation: [feature](../docs/features/CONSULTATION.md), [public V1](../packages/contracts/consultation/v1/README.md), các file Web liên quan.
- Runtime và kiểm thử: [Development](../docs/guidelines/DEVELOPMENT.md).

Giữ Korean-first, cặp bản dịch KO/VI, hành vi reduced motion và đặc trưng từng điểm đến. Bảo vệ Customer runtime đang dùng; phối hợp trước khi cần đổi cổng hoặc dùng API/DB của ADMIN_AGENT. Chỉ cập nhật trạng thái task Web đã xác minh.

Tra cứu [chỉ mục tài liệu](../docs/README.md) và áp dụng [quy tắc quản trị tài liệu](../AGENTS.md#quản-trị-tài-liệu).
