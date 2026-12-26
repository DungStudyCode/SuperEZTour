# ADMIN_PRODUCT_DELETE_READY_FOR_OWNER_REVIEW

## Kết quả rà soát

Admin có archive bản nháp và unpublish. Archive không lưu người xóa và trạng thái trước khi xóa để phục hồi. Không tìm thấy route xóa, khôi phục hay purge sản phẩm. Migration 007 giữ lịch sử công khai, 008 ràng buộc audit với sản phẩm, 023 có cascade lịch trình. Vì vậy không dùng DELETE trực tiếp từ ứng dụng.

## Thay đổi

- apps/admin/src/features/products/ gồm Lifecycle.tsx, ProductList.tsx, ProductEditor.tsx, PrivateTourList.tsx, AccommodationList.tsx, Honeymoon.tsx, daily-tour/DailyTour.tsx và golf/Golf.tsx. Dùng Modal, AdminOnly và client có CSRF hiện có. Thùng rác ở /admin/products/trash. Chi tiết là màn hình chỉnh sửa. Danh mục chưa có editor riêng cho phép đổi tên và tóm tắt KO/VI. Thiếu product_code thì hiện slug. Nếu chưa có ảnh, hộp thoại báo thiếu ảnh.
- apps/admin/vite.config.ts đăng ký schema. apps/api/src/modules/admin/ gồm routes.ts, catalog-drafts.ts và catalog-draft-grants.ts. Giữ GET/PATCH drafts và POST unpublish. Dưới /api/v1/admin/catalog thêm GET trash, GET products/:productId/info, POST products/:productId/{delete,restore,purge}. POST nhận revision và trả 204. Chỉ ADMIN đang hoạt động. Kiểm tra session và CSRF trong transaction. Xung đột trả 409.
- apps/api/migrations/041_product_trash.sql thêm deleted_at, deleted_by, previous_publication. Xóa mềm đặt archived và closed. RLS loại bản ghi khỏi runtime thông thường. Public projection chỉ đọc published. Restore giữ khóa ngoại và kiểm tra slug, mã duy nhất, chuyển về draft hoặc unpublished và closed. Audit giữ product_id, revision, actor_id, recorded_at, action deleted/restored/purged. FK live_product_id được đặt null khi purge.
- Chặn purge nếu từng công khai, có số tiền giá hoặc phát hiện liên kết trong bảng phụ, lịch trình, media, giá, khách hàng, tư vấn, blog và lịch sử. Kiểm tra lại dưới khóa dòng. Không xóa tệp media. Đối chiếu chuỗi UUID, slug và mã trong dữ liệu phi quan hệ có thể chặn dư và tốn thời gian khi thùng rác lớn. Cần đo tải trước khi phát hành. Không xác nhận các hệ thống giao dịch ngoài năm schema. Không tự động chạy migration trên canonical.

## Xác minh cô lập

Build API và Admin đạt. 64 test API và 15 test Admin đạt. Vite cảnh báo kích thước chunk. PostgreSQL 17 chạy 001–041. apps/api/tests/integration/product-lifecycle.sql kiểm tra 10 danh mục, stale revision, audit, RLS, bản ghi ràng buộc, lịch sử công khai và khôi phục kín. Cập nhật mốc migration trong daily-tour.test.ts và honeymoon.test.ts cùng thư mục, chưa chạy hai suite chuyên biệt.

Fastify inject và PostgreSQL tạm xác nhận 401 thiếu phiên, 403 sai CSRF và CONSULTANT, 204 delete/restore/purge. Sản phẩm công khai biến mất khỏi API danh sách, chi tiết trả 200 rồi 404 sau xóa và 404 sau khôi phục, Cache-Control no-store. Admin invalidate React Query sau ghi. Không sửa Customer. Chưa chạy E2E từng trang Search, Recommendation và Destination Services hoặc mô phỏng riêng từng loại giao dịch.

Chạy node apps/admin/tests/product-lifecycle.cjs tại root sau build. Chrome 1440/768/390 với API mô phỏng kiểm tra Hủy không ghi, xác nhận xóa, tải lại danh sách, khôi phục và xác nhận purge. Kiểm thử trình duyệt và API thật chạy riêng. Đã dọn container tạm. Không deploy, không thao tác dữ liệu thật.
