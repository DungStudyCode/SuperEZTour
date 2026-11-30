# Ranh giới bảo mật

- Fastify xác thực tài khoản nhân viên bằng Argon2id. Cookie HttpOnly mang token opaque, PostgreSQL lưu digest và trạng thái phiên. Xác minh nhân viên, role, generation, thu hồi và hết hạn tại server. Idle 30 phút, absolute 8 giờ. Phiên đổi mật khẩu lần đầu chỉ dùng các route tài khoản cần thiết.
- Anonymous login challenge dùng một lần. Mutation có Origin chính xác, JSON và X-CSRF-Token gắn với phiên. Cookie same-site Strict và chỉ dùng biến thể HTTP dành cho loopback local. Cổng production hiện vẫn khóa Admin và public lead intake.
- Backend thực thi RBAC và object scope. CONSULTANT chỉ được đọc/ghi lead đang được giao. Lead mutation kiểm tra lại thẩm quyền dưới khóa giao dịch. Inaccessible và absent lead cùng trả 404.
- API che PII mặc định và tách riêng disclosure có audit trước khi trả dữ liệu. Phần nhạy cảm giữ trong RAM, xóa khi đóng, đổi ngữ cảnh hoặc hết hạn. Session, CSRF, disclosure và mật khẩu tạm không vào storage bền vững, log hay telemetry. Notes render plain text. Không công bố credential hoặc PII trong handoff.
- PostgreSQL dùng các vai trò tách biệt cho migration, runtime và Lead Management. Browser gọi REST qua Fastify. Không kết nối PostgreSQL trực tiếp. Kiểm thử phá hủy chỉ đi qua database disposable có guard, xác minh cả cluster, database và role. Giữ nguyên dữ liệu thường trực và lịch sử migration.
- Điều kiện production như TLS/ingress, kiểm tra quyền Supabase, vận hành backup/audit retention và xác minh tải vẫn cần xác nhận riêng.
- Với managed Lead bật, readiness kiểm tra cả quyền và cột thiết yếu của Notification trong pool managed. Khi mở lại trang Admin từ browser back/forward cache, client xóa state cũ và xác minh lại phiên.
- Restore PostgreSQL có thể khôi phục phiên cũ. Thu hồi các phiên đã restore trước khi mở ingress, rồi kiểm tra cookie cũ bị từ chối. Giữ PII và credentials ngoài phần giải thích audit do nhân viên nhập.

Xem [Admin Auth](../apps/api/ADMIN_AUTHENTICATION.md), [Lead Management](../apps/api/LEAD_MANAGEMENT_LOCAL.md) và [database architecture](architecture/DATABASE_ARCHITECTURE.md).
