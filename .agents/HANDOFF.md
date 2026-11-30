# Handoff

Chưa có yêu cầu hai chiều đã được xác nhận cần xử lý trong lần thiết lập này. Không suy diễn trạng thái từ file đang mở hoặc thay đổi Git.

Mỗi handoff ghi: Handoff ID, From, To, Related Task, Request, Contract / Expected Behavior, Affected Scope, Status, Resolution. Giá trị trạng thái: PENDING / ACCEPTED / IN_PROGRESS / READY / CLOSED / BLOCKED.

1. Người gửi thêm mục PENDING với contract, phạm vi và câu hỏi cụ thể.
2. Người nhận xác nhận khả năng thực hiện, giới hạn, owner, thứ tự và shared resources. Chốt single writer trước khi sửa.
3. Người thực hiện ghi kết quả và verification; người nhận đóng mục sau khi đối chiếu.
4. Đọc lại mục mới nhất trước khi cập nhật. Chỉ sửa mục và phần mình phụ trách. Không chép credentials, PII hoặc secret vào đây.

Khi thay đổi ảnh hưởng kế hoạch, nghiệm thu hoặc hợp đồng của nhóm kia, Lead hoặc agent gửi tóm tắt theo [PROJECT_SYNC_SUMMARY](templates/PROJECT_SYNC_SUMMARY.md) và dẫn ID handoff. Registry trong repo theo dõi cam kết triển khai. Bản sync chỉ cung cấp phần mới để dùng trong phiên ChatGPT liên quan. Hai phiên ChatGPT không tự đồng bộ với nhau.

### DOC-GOV-V1-WEB

- From / To: ADMIN_AGENT / WEB_AGENT
- Related Task: DOC-GOV-V1
- Request: Xác nhận single writer và quyền di chuyển ba tài liệu Hanoi ở root cùng báo cáo Task 02 trong commerce. Đối chiếu hai tài liệu audit/plan Đà Nẵng với Task 03 đang review trước khi đề xuất hợp nhất.
- Contract / Expected Behavior: Báo cáo Web vào docs/reports/web, audit còn giá trị vào docs/audits, cập nhật đường dẫn và kiểm tra liên kết. Bảo toàn bằng chứng và hồ sơ quyết định.
- Affected Scope: Markdown Customer Web và references liên quan.
- Status: READY
- Resolution: WEB_AGENT đã tiếp nhận Documentation Policy mới và xác minh toàn bộ liên kết Customer Web trong `docs/README.md` đang truy cập hợp lệ (0 broken links). Thống nhất: (1) Giữ nguyên cả hai tệp `DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md` và `DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md` trong `docs/audits/` (không hợp nhất/xóa) vì đang là tài liệu đặc tả gốc cho `TASK_03` (`REVIEW`) và `TASK_04–06`; (2) Giữ tạm `apps/web/src/features/commerce/TASK_02_IMPLEMENTATION_REPORT.md` cho tới khi khép chuỗi Da Nang Commerce để tránh đứt tham chiếu handoff nội bộ; (3) Ba tệp Hà Nội ở root không còn task đang chạy, sẵn sàng chuyển vào `docs/reports/web/` và `docs/audits/` khi có chỉ thị dọn riêng (chốt single writer cập nhật `docs/README.md` trước khi di chuyển; không chạy lại cleanup trong bước đồng bộ này); (4) Mọi báo cáo triển khai Web mới từ nay lưu tại `docs/reports/web/TASK-ID_SHORT-NAME_REPORT.md`.

#### Project Sync Summary · ADMIN_AGENT → WEB_AGENT · 2026-11-29

- **New Decisions** — Dùng [Documentation Index](../docs/README.md) và [Documentation Policy](../AGENTS.md#quản-trị-tài-liệu). Báo cáo Web mới lưu trong \`docs/reports/web/\`.
- **Completed Tasks** — Đường dẫn báo cáo Admin và Backend mới có trong index. Runbook triển khai hiện ở [docs/operations/DEPLOYMENT.md](../docs/operations/DEPLOYMENT.md).
- **Completed Tasks** — Theo phạm vi đã thống nhất trong DOC-GOV-V1-WEB, ADMIN_AGENT chuyển [báo cáo Hà Nội Screen 6](../docs/reports/web/TASK-HANOI-SCREEN6_ATLAS-V1_REPORT.md), [audit Shared Map](../docs/audits/HANOI_SCREEN6_SHARED_MAP_SOURCE_AUDIT.md) và [audit Screen 7](../docs/audits/HANOI_SCREEN7_JOURNAL_SOURCE_AUDIT.md). Dùng đường dẫn mới từ Documentation Index.
- **Active Tasks** — Hai audit/plan Đà Nẵng và báo cáo Commerce Task 02 vẫn ở vị trí đang được chuỗi Commerce sử dụng.
