# Nghiệp vụ đã duyệt

- Customer Web hướng tới khách Hàn Quốc đặt tour riêng tại Việt Nam. Luồng tư vấn Hanoi có dữ liệu chuyến đi, kênh liên hệ và consent. Public consultation V1 trả biên nhận tối giản. Cùng idempotency key và payload hợp lệ phải trả lại biên nhận ban đầu. Public intake vẫn có cổng chặn production.
- ADMIN xem toàn bộ lead và quản lý nhân viên. CONSULTANT chỉ xem lead đang được giao. ADMIN phân công thủ công cho CONSULTANT đang hoạt động. Lead đóng không đổi phân công. Khi vô hiệu hóa nhân viên, giữ nguyên phân công để ADMIN xử lý tiếp.
- Vòng đời là NEW → CONTACTED → CONSULTING → QUOTED → CONFIRMED. Đi từng bước. Có luồng đóng với lý do và ADMIN mở lại về trạng thái trước. CONFIRMED chỉ thể hiện xác nhận ở khâu tư vấn. Không có xóa lead vĩnh viễn.
- Thay đổi trạng thái, đóng/mở và phân công dùng version precondition. Ghi chú append-only, tối đa 2.000 ký tự, retry cùng operation UUID. Lead đóng chỉ đọc ghi chú. Tách lịch sử thao tác và audit bảo mật.
- Dashboard tính từ PostgreSQL theo vai trò và kỳ Asia/Seoul. Mặc định 30 ngày, tối đa 90 ngày. Admin UI tiếng Việt, giữ nguyên nội dung khách hàng tiếng Hàn.
- PII mặc định được che. Mở tên/điện thoại/email hoặc yêu cầu đặc biệt cần lý do, CSRF, thẩm quyền và audit đã commit. Giữ luồng yêu cầu đặc biệt riêng. Kakao reveal chưa bật.

Nguồn xác minh [luồng tư vấn](features/CONSULTATION.md), [hợp đồng public](../packages/contracts/consultation/v1/README.md), [hợp đồng Admin Lead](../packages/contracts/admin/v1/LEADS.md) và [bảo mật](SECURITY.md).
