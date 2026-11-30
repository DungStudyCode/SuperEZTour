# Thiết kế theo ứng dụng

| Ranh giới | Admin CRM | Customer Experience |
|---|---|---|
| Mục tiêu | Xử lý lead nội bộ hiệu quả, dễ kiểm tra quyền | Giới thiệu tour riêng và hỗ trợ khách gửi yêu cầu tư vấn |
| Ngôn ngữ | Tiếng Việt, giữ nguyên nội dung khách hàng tiếng Hàn | Korean-first, tiếng Việt phục vụ bản dịch và rà soát |
| Hình thức | Light mode, sidebar/header, bảng dữ liệu, drawer, form và trạng thái rõ | Editorial/cinematic có palette theo điểm đến và 3D/motion theo ngữ cảnh |
| Khả dụng | Desktop-first, tablet/mobile, keyboard/focus, loading/empty/error/permission | Đáp ứng nhiều màn hình, reduced motion, bảo vệ hiệu năng canvas và khả năng đọc |

Admin dùng token và CSS Modules nội bộ. Nền #F6F8FB, surface #FFFFFF, text #182230, accent #1D4ED8. Sidebar 248/72 px, header 64 px, drawer tối đa khoảng 820 px. Không đưa motion/3D của customer vào CRM. Customer giữ token thương hiệu và palette riêng cho từng điểm đến, chỉ dùng thông tin đã xác minh. Chưa tách shared UI package.

Nguồn [Admin tokens](../apps/admin/src/app/styles.css), [Customer tokens](../apps/web/src/styles/variables.css), [Localization](guidelines/LOCALIZATION.md), [Hanoi](features/HANOI.md), [Đà Nẵng](features/DA_NANG.md).
