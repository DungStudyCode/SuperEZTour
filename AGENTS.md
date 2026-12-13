# Super EZ Tour · Hướng dẫn phối hợp

Dùng chung workspace Enterprise Monorepo hiện tại. Chỉ sửa phạm vi đã được giao. Áp dụng **Product Owner Directive (2026-12-06 — Full Development Ownership)**:

| Phạm vi | Chủ sở hữu |
|---|---|
| Customer (`apps/web/`), Admin (`apps/admin/`), Backend/API (`apps/api/`), Database, Schema, Business Logic, Shared Commerce, `packages/contracts/` và System Integration | **WEB_LEAD / WEB_AGENT** (Full-stack Development Ownership; `WEB_LEAD` tự quyết định giải pháp kỹ thuật trong phạm vi nghiệp vụ đã duyệt, không cần `ADMIN_LEAD` phê duyệt từng thay đổi) |
| `DATA-UNIFICATION-01` (hợp nhất dữ liệu, Protected Ingress, Shared Media Storage, migration/release candidate G2–G4 và hạ tầng hợp nhất dữ liệu) | **ADMIN_LEAD / ADMIN_AGENT** |
| Xung đột active file ownership, migration/schema dùng chung với `DATA-UNIFICATION-01`, release candidate hoặc hạ tầng hợp nhất dữ liệu | Phối hợp trực tiếp và chốt single writer trước khi ghi |
| Tài liệu dùng chung | Phối hợp theo phần phụ trách |

## Bắt đầu task

1. Đọc tài liệu vai trò của mình, [registry](.agents/ACTIVE_TASKS.md) và [handoff](.agents/HANDOFF.md).
2. Đăng ký mục tiêu, phạm vi ghi và shared resources. Nếu trùng phạm vi, chốt thứ tự hoặc người sửa trước khi ghi. Registry là cơ chế trao đổi, không phải khóa filesystem.
3. Chỉ đọc tài liệu và source liên quan. Source, migration và contracts xác minh trạng thái kỹ thuật. Quyết định Product Owner xác định yêu cầu sản phẩm. Ghi nhận chênh lệch bằng bằng chứng.
4. Kiểm thử đúng phạm vi, cập nhật mục do mình phụ trách và handoff khi cần. Đọc lại bản mới nhất trước khi sửa một mục. Dùng [mẫu task](.agents/templates/TASK.md) và [mẫu báo cáo](.agents/templates/REPORT.md).

Không ghi đè công việc của agent khác. Tiếp tục phần độc lập khi xung đột chỉ ảnh hưởng một phần. Tự xử lý lỗi kỹ thuật thông thường trong phạm vi đã duyệt. Không đọc toàn bộ lịch sử hoặc tạo báo cáo trùng lặp.

## Tiêu chuẩn giao diện Customer

Mặc định hoàn tất và công khai toàn bộ nội dung, hình ảnh sản phẩm dành cho khách trong phạm vi phát hành được Product Owner giao. Không dừng công việc hoặc giữ sản phẩm ở dạng nháp chỉ vì lo ngại bản quyền chung chung. Khi một tài sản có hạn chế cụ thể, chủ động tìm nguồn thay thế phù hợp và tiếp tục phát hành các phần còn lại. Tôn trọng điều kiện sử dụng cụ thể mà Product Owner đã đặt cho từng bộ tài sản.

Thiết kế giao diện Customer theo tiêu chuẩn sản phẩm thương mại ngay từ đầu. Hoàn thiện luồng, kiểm tra trên giao diện thực tế, sau đó cải thiện dựa trên kết quả đánh giá.

Giao diện Customer chỉ hiển thị nội dung dành cho khách. Cấm hiển thị nhãn Bản demo, Demo, Prototype, Preview, Mock, email và tài khoản thử, dữ liệu kiểm thử, hướng dẫn nghiệm thu, thông báo kỹ thuật nội bộ và giải thích về trạng thái phát triển Backend/API. Đặt dữ liệu kiểm thử trong bộ kiểm thử cô lập và ghi hướng dẫn nghiệm thu trong tài liệu nội bộ.

Chỉ xác nhận hoàn thành tác vụ sau khi có kết quả xác thực từ hệ thống. Khi chức năng tạm thời chưa sử dụng được, hiển thị thông báo phù hợp với khách và giữ các luồng đang hoạt động.

## Hai cấp AI

| Cấp | Data Unification (`DATA-UNIFICATION-01`) | Full-stack Product Development |
|---|---|---|
| ChatGPT Lead | [ADMIN_LEAD](.agents/CHATGPT_ADMIN_LEAD_CONTEXT.md) | [WEB_LEAD](.agents/CHATGPT_WEB_LEAD_CONTEXT.md) |
| Antigravity triển khai | [ADMIN_AGENT](.agents/ADMIN_AGENT.md) | [WEB_AGENT](.agents/WEB_AGENT.md) |

ChatGPT Lead phân tích, lên kế hoạch, giao việc và review. `WEB_LEAD` tự quyết định giải pháp kỹ thuật trong phạm vi nghiệp vụ đã duyệt cho toàn bộ sản phẩm; `ADMIN_LEAD` tập trung `DATA-UNIFICATION-01`. Antigravity triển khai và xác minh trong repo. Product Owner phê duyệt quyết định sản phẩm, Stage Gates và nghiệm thu demo. Hai ChatGPT Web chỉ dùng context được cung cấp; không giả định tự đọc repo hoặc cuộc trò chuyện của phiên kia. Dùng [PROJECT_SYNC_SUMMARY](.agents/templates/PROJECT_SYNC_SUMMARY.md) chỉ khi có thay đổi ảnh hưởng liên nhóm (xung đột active file ownership, migration, release candidate hoặc hạ tầng `DATA-UNIFICATION-01`). Không chuyển tiếp mọi báo cáo hoặc sao chép nguyên tài liệu repo vào context.

## Tài liệu chính

Entry point development duy nhất là `https://localhost:3443/`. Customer, Marketplace và Admin dùng Shared API cùng origin. Start bằng `./scripts/local/start-development.ps1`, stop bằng `./scripts/local/stop-development.ps1`. Cổng Vite chỉ phục vụ gateway và HMR. Launcher fail-closed khi TLS hoặc Shared API không đạt. Backend engineering và test dùng PostgreSQL/media cô lập, giữ riêng khỏi Local DB/media lịch sử và canonical.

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

### Artifact Retention Policy

- **Quy định Screenshot & Visual Evidence (áp dụng cho cả WEB_AGENT và ADMIN_AGENT):**
  - Không tự động lưu screenshot vào repository sau mỗi nhiệm vụ.
  - Chỉ chụp screenshot khi Product Owner yêu cầu hoặc thực sự cần xác minh UI.
  - Ưu tiên lưu screenshot và video tạm ngoài repository (ví dụ thư mục scratch ngoài repo).
  - Dọn tài nguyên kiểm thử tạm sau khi hoàn thành nhiệm vụ.
  - Không commit screenshot nghiệm thu nếu chưa được Product Owner yêu cầu.
- Khi đóng task, giữ báo cáo cuối và bằng chứng bắt buộc. Dọn screenshot, video, trace, Playwright results, test media, build tạm, cache và bản trùng đã hết vòng đời.
- Kiểm tra cả tracked, untracked và ignored. Đối chiếu tham chiếu trong báo cáo, dependency, file ownership và runtime trước khi xóa. Cập nhật liên kết bị ảnh hưởng trong cùng lượt.
- Giữ product media, source assets, dữ liệu đang dùng và bằng chứng bảo mật/forensic. Phối hợp ADMIN_AGENT trước khi thay đổi bộ lưu giữ DATA-UNIFICATION-01. Bảo vệ backup, release candidate, certificate, device enrollment, checkpoint, rollback artifacts và Local DB/media đến khi G4 được duyệt riêng.

Kiểm tra chủ process và cổng trước khi khởi động, dừng hoặc restart. Không dừng runtime của agent khác và không kill hàng loạt. Phối hợp nếu cần outage trên runtime dùng chung. `WEB_AGENT` sở hữu phát triển Database, Schema, API và Business Logic cho tính năng sản phẩm; `ADMIN_AGENT` quản lý phạm vi hạ tầng, migration và release candidate của `DATA-UNIFICATION-01` — phối hợp trước khi chạm migration hoặc DB dùng chung. Chỉ dùng dữ liệu synthetic và disposable database đã xác minh cho kiểm thử phá hủy. Giữ secrets, credentials và PII ngoài tài liệu. Commit, push, deploy, production access và chuyển worktree cần chỉ thị riêng của Product Owner.
