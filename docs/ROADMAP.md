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


## Discovery Đà Nẵng — Lộ trình 7 Screen (Product Owner Approved)

Discovery Đà Nẵng (`/destinations/da-nang`) chính thức gồm **7 Screen**:

1. **Screen 01 — Arrival** (`#hero`) · Airplane Window Portal.
2. **Screen 02 — Discover Da Nang** (`#discover`) · Signature Destination Film (`WEB-UX-10`).
3. **Screen 03 — Climate Explorer** (`#climate`) · Signature Climate Explorer (`WEB-UX-11`, OWNER APPROVED).
4. **Screen 04 — Nature & Landscapes** (`#nature`) · The Elements of Da Nang (`WEB-UX-12`).
5. **Screen 05 — Signature Attractions Explorer** (`#attractions`) · PA3 — Cinematic Spotlight & Destination Collection (`WEB-UX-13 V3`, đang triển khai), gồm:
   - **Scene 01 — Iconic Destinations:** Cinematic spotlight toàn màn hình cho 6 địa danh nổi bật (Bà Nà Hills & Cầu Vàng, Chùa Linh Ứng Sơn Trà, Cầu Rồng, Ngũ Hành Sơn, Phố cổ Hội An, Cố đô Huế) kết hợp Scroll + Click và dải 6 thumbnail ngang.
   - **Scene 02 — Explore All:** Luxury Travel Magazine trên nền Warm Ivory với bộ lọc 6 nhóm (Signature SVG Icons), bố cục editorial bất đối xứng và Xem thêm/Thu gọn.
   - **Shared Immersive Quick View:** Trải nghiệm xem chi tiết địa danh dùng chung (gallery, lightbox zoom, swipe, keyboard, câu chuyện đa dạng, địa danh liên quan), giữ nguyên vị trí cuộn trang nền.
   *(Đã hủy phương án cũ Cable Car 3D / Hybrid Cable Car / 4 Scene độc lập / Animated Travel Map).*
6. **Screen 06 — Culinary Journey** (`#culinary`) · Hành trình ẩm thực Đà Nẵng.
7. **Screen 07 — Super EZ Tour Signature Ending** (`#final-cta`) · Thay thế Footer độc lập trên Discovery Đà Nẵng khi đến giai đoạn triển khai tương ứng.

## Accommodation V1 · cấu trúc tám tab

1. **Đợt 01 — READY_FOR_OWNER_REVIEW.** Admin/API/PostgreSQL cho thông tin, media, phòng, tiện ích, chính sách và nhà cung cấp; sáu cơ sở local gồm năm mẫu có 16 hạng phòng.
2. **Đợt 02** — Bảng giá, Rate Plan, phụ thu và Pricing Engine.
3. **Đợt 03** — Customer Website, PDP, chọn phòng và hiển thị website.
4. **Đợt 04** — Trip Builder, Consultation, CRM và nghiệm thu tổng thể.

Mỗi đợt có demo local và Owner Acceptance trước khi chuyển tiếp. Xem [Master Spec](architecture/ACCOMMODATION_MASTER_SPEC.md#acc-02--accommodation-business-spec--2026-12-05).

[Trạng thái hiện tại](PROJECT_STATUS.md) · [Task Registry](../.agents/ACTIVE_TASKS.md).
