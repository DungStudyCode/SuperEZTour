# Super EZ Tour · Hướng dẫn phối hợp

Dùng chung workspace Enterprise Monorepo hiện tại. Chỉ sửa phạm vi đã được giao.

| Phạm vi | Chủ sở hữu |
|---|---|
| `apps/admin/`, `apps/api/`, PostgreSQL, migration, auth và security | ADMIN_AGENT |
| `apps/web/`, Customer UI/UX, destination, 3D và animation | WEB_AGENT |
| `packages/contracts/` | ADMIN_AGENT, phối hợp WEB_AGENT trước khi thay đổi |
| Root config, manifest, lockfile, infrastructure | Phối hợp và chỉ định một người sửa |
| Tài liệu dùng chung | Phối hợp theo phần phụ trách |

## Bắt đầu task

1. Đọc tài liệu vai trò của mình, [registry](.agents/ACTIVE_TASKS.md) và [handoff](.agents/HANDOFF.md).
2. Đăng ký mục tiêu, phạm vi ghi và shared resources. Nếu trùng phạm vi, chốt thứ tự hoặc người sửa trước khi ghi. Registry là cơ chế trao đổi, không phải khóa filesystem.
3. Chỉ đọc tài liệu và source liên quan. Source, migration và contracts xác minh trạng thái kỹ thuật. Quyết định Product Owner xác định yêu cầu sản phẩm. Ghi nhận chênh lệch bằng bằng chứng.
4. Kiểm thử đúng phạm vi, cập nhật mục do mình phụ trách và handoff khi cần. Đọc lại bản mới nhất trước khi sửa một mục. Dùng [mẫu task](.agents/templates/TASK.md) và [mẫu báo cáo](.agents/templates/REPORT.md).

Không ghi đè công việc của agent khác. Tiếp tục phần độc lập khi xung đột chỉ ảnh hưởng một phần. Tự xử lý lỗi kỹ thuật thông thường trong phạm vi đã duyệt. Không đọc toàn bộ lịch sử hoặc tạo báo cáo trùng lặp.

## Hai cấp AI

| Cấp | Admin/Backend | Customer Experience |
|---|---|---|
| ChatGPT Lead | [ADMIN_LEAD](.agents/CHATGPT_ADMIN_LEAD_CONTEXT.md) | [WEB_LEAD](.agents/CHATGPT_WEB_LEAD_CONTEXT.md) |
| Antigravity triển khai | [ADMIN_AGENT](.agents/ADMIN_AGENT.md) | [WEB_AGENT](.agents/WEB_AGENT.md) |

ChatGPT Lead phân tích, lên kế hoạch, giao việc và review. Antigravity triển khai và xác minh trong repo. Product Owner phê duyệt quyết định sản phẩm và nghiệm thu demo. Hai ChatGPT Web chỉ dùng context được cung cấp; không giả định tự đọc repo hoặc cuộc trò chuyện của phiên kia. Dùng [PROJECT_SYNC_SUMMARY](.agents/templates/PROJECT_SYNC_SUMMARY.md) cho thay đổi ảnh hưởng liên nhóm. Không chuyển tiếp mọi báo cáo hoặc sao chép nguyên tài liệu repo vào context.

## Tài liệu chính

Entry point development dùng chung là `http://localhost:3000/`. Customer, Marketplace, Admin và API dùng cùng origin. Khởi động bằng `./scripts/local/start-development.ps1`. Cổng nội bộ thuộc runtime dùng chung, chỉ mở thêm listener cho kiểm thử cô lập có phạm vi và không dùng làm URL demo. Dùng PostgreSQL development đã xác minh cho runtime. Giữ test và disposable databases riêng.

Trước khi phát hành tính năng, kiểm thử production build với cấu hình phát hành thực tế. Nếu có feature flag, kiểm tra cả trạng thái bật và tắt. Dùng `./scripts/production/deploy.sh` trên máy release và chỉ triển khai khi được Owner cấp quyền.

- [Chỉ mục tài liệu](docs/README.md)
- [ADMIN_AGENT](.agents/ADMIN_AGENT.md) · [WEB_AGENT](.agents/WEB_AGENT.md)
- [Kiến trúc](docs/architecture/SYSTEM_ARCHITECTURE.md) · [Database](docs/architecture/DATABASE_ARCHITECTURE.md) · [Nghiệp vụ](docs/BUSINESS_RULES.md)
- [Bảo mật](docs/SECURITY.md) · [Thiết kế](docs/DESIGN_SYSTEM.md) · [Phát triển và runtime](docs/guidelines/DEVELOPMENT.md)
- [Quyết định](docs/decisions/ADR.md) · [Trạng thái](docs/PROJECT_STATUS.md) · [Roadmap](docs/ROADMAP.md)

## Quản trị tài liệu

Áp dụng cho ADMIN_AGENT và WEB_AGENT.

1. Không tạo báo cáo task, audit hoặc recovery tại root.
2. Mỗi task có tối đa một báo cáo triển khai chính.
3. Ghi resume, recovery và remediation vào báo cáo hiện có.
4. Chỉ tạo audit riêng khi cần hồ sơ phát hiện, bằng chứng hoặc quyết định độc lập.
5. Ưu tiên cập nhật tài liệu hiện có trước khi tạo tệp mới.
6. Lưu báo cáo theo nhóm trong `docs/reports/admin/`, `backend/`, `web/` hoặc `shared/`.
7. Đặt tên theo `TASK-ID_SHORT-NAME_REPORT.md`.
8. Khi hoàn thành task, cập nhật [Project Status](docs/PROJECT_STATUS.md) và [Task Registry](.agents/ACTIVE_TASKS.md).
9. Khi thay thế tài liệu, đối chiếu nội dung độc nhất, task đang dùng, bằng chứng và quyết định trước khi loại bỏ bản thừa.
10. Khi thêm, di chuyển, thay thế hoặc xóa tài liệu, cập nhật [Documentation Index](docs/README.md) nếu mục tra cứu thay đổi. Cập nhật các tham chiếu liên quan và kiểm tra đích liên kết.
11. Ghi kết quả thao tác nhỏ trong chat hoặc mục task hiện có.
12. Tóm tắt kết quả xác minh và dẫn đến bằng chứng. Không sao chép toàn bộ source, log hoặc test output vào Markdown.
13. Phối hợp theo ownership và chốt single writer trước khi sửa tài liệu chung. Dùng [PROJECT_SYNC_SUMMARY](.agents/templates/PROJECT_SYNC_SUMMARY.md) cho thay đổi đường dẫn hoặc quy tắc ảnh hưởng liên nhóm.

Kiểm tra chủ process và cổng trước khi khởi động, dừng hoặc restart. Không dừng runtime của agent khác và không kill hàng loạt. Phối hợp nếu cần outage trên runtime dùng chung. ADMIN_AGENT quản lý database. Chỉ dùng dữ liệu synthetic và disposable database đã xác minh cho kiểm thử phá hủy. Giữ secrets, credentials và PII ngoài tài liệu. Commit, push, deploy, production access và chuyển worktree cần chỉ thị riêng.
