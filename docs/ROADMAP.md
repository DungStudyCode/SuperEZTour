# Lộ trình

1. Giữ ổn định nền tảng đã giao 03.1, 03.2 và Admin 03.3; quản lý bugfix và thay đổi qua registry.
2. Task 03.4 đã được Product Owner nghiệm thu demo local 12/12 với trạng thái triển khai COMPLETE_WITH_LIMITATIONS.
3. Task 03 — Real Lead Reception & Management hoàn thành phạm vi local đã duyệt. Task 03.5 **DONE · OWNER_ACCEPTED 20/20 · COMPLETE_WITH_LIMITATIONS**. Production còn **NO-GO**; theo dõi [launch gates](reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md#production-gono-go). Giai đoạn tiếp theo chờ điều phối.
4. Nhánh công việc Customer Web (`WEB_AGENT`):
   - Chuỗi Da Nang Contextual Commerce (`TASK_01`–`TASK_05`: `DONE`; `TASK_05_1`: nâng cấp Compact Navbar 4 mục và Section 11 Travel Journal mở rộng lên 13 sections trước khi sang `TASK_06` Final QA & Release Gate).
   - Lộ trình mở rộng hệ thống tư vấn tiếp theo (chưa triển khai ở `TASK_05_1`; bắt buộc đánh giá kiến trúc và phối hợp `ADMIN_LEAD` trước khi thay đổi API, contracts hoặc lead lifecycle):
     - **Task 07.1 — Shared Consultation System:** Chuẩn hóa kiến trúc form/draft tư vấn dùng chung cho toàn bộ các điểm đến (tách phần phụ thuộc riêng Hà Nội trong `QuickConsultationForm` / `consultationModel`).
     - **Task 07.2 — Dedicated `/consultation` Page:** Trang tư vấn hành trình riêng độc lập cho khách muốn gửi yêu cầu chi tiết trực tiếp.
     - **Task 07.3 — Website-wide Consultation Integration:** Đồng bộ điểm chạm tư vấn xuyên suốt Homepage, Destination Pages, Travel Journal và Contextual Commerce.

[Trạng thái hiện tại](PROJECT_STATUS.md) · [Task Registry](../.agents/ACTIVE_TASKS.md).
