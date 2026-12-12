# Production Full Project Sync

Ngày 2026-12-08 · **PRODUCTION_RELEASE_READY_FOR_OWNER_REVIEW** · Business Launch **NO-GO**

Commit phát hành `c7063e8c2de52b86629dc771f7d124233d2d44fd` được tạo trong bản sao phát hành, từ 72 tệp đã đối chiếu theo phạm vi và ownership. Nhánh làm việc giữ commit ban đầu.

| Thành phần | Bản đang hoạt động |
|---|---|
| Shared API | `20261208-210137-c7063e8-ce6b5620` |
| Customer | `20261208-210156-c7063e8-f6a50bf6` |
| Admin | `20261208-210226-c7063e8-6ed3cd2b` |

Customer gồm Homepage, Đà Nẵng, Hà Nội, Marketplace, Private Tour PDP, Accommodation Wave 01, Hyatt và My Trip. Admin gồm cập nhật Lưu trú và hiển thị ngữ cảnh My Trip trong CRM. Shared API và Contracts đồng bộ Catalog, Protected Preview Đà Nẵng và payload Consultation v2. Hai migration canonical là `028_closed_accommodation_publication.sql` và `029_my_trip_consultation.sql`. Cả hai được kiểm thử trên bản restore cô lập trước khi áp dụng cùng giao dịch có advisory lock và ghi ledger.

## Kiểm thử và vận hành

- Build Customer, Admin và typecheck API đạt. 97 unit test và 9 integration test core, Catalog, Leads đạt. Luồng My Trip vào CRM được kiểm thử bằng dữ liệu cô lập. Dry run Target All với Marketplace đạt.
- Chrome Production đạt 14/14 lượt KO/VI trên Homepage, Đà Nẵng, Hà Nội, Marketplace, Private Tour, Hyatt và My Trip. Admin ẩn danh chuyển về trang đăng nhập. Phiên Chrome đã đăng nhập được API xác nhận có role ADMIN. API Admin và Protected Preview từ chối truy cập ẩn danh. Chưa có kết quả smoke đầy đủ từng màn Admin KO/VI hoặc xác nhận lại đủ 42 thẻ trong phiên preview sau release.
- Local và Production cùng trả 28 UUID công khai như trước release, cùng phiên bản Hyatt với 22 hạng phòng Closed và cùng SHA-256 ảnh Hyatt. Cả hai trả 404 cho 29 slug Draft và 24 hash ảnh draft. Shared API mount Shared Media tại `/opt/superez/media`. ViVu healthy và trả HTTPS 200, container giữ nguyên thời điểm khởi động.
- Backup canonical tại `/opt/superez/backups/full-project-sync-d4uo3mof` gồm DB, Shared Media và release pointers, có kiểm tra SHA-256 và phục hồi thử DB. Release pointers trước đó được lưu để rollback theo runbook. Lần gọi wrapper bằng Git Bash dừng ở bước đóng gói cục bộ do GNU tar diễn giải ổ đĩa Windows như host từ xa. Phát hành thành công bằng PowerShell workflow chính thức. Không cần rollback Production.

## Phạm vi nghiệm thu

Public intake và mở bán giữ đóng. Preview minh họa giới hạn ở localhost với phiên Admin hợp lệ. G4 và Accommodation Wave 02 giữ khóa. Cover Hyatt và Bảo tàng Đà Nẵng còn chờ ảnh đúng địa điểm đủ quyền và kích thước.

- [Customer Production](https://superez.site/)
- [Admin Production](https://superez.site/admin/)
- [Đà Nẵng Protected Preview](https://localhost:3443/destinations/da-nang)
