# AUTH-01 · Customer Authentication UI Refinement

## Trạng thái

`AUTH01_UI_REFINED_READY_FOR_OWNER_REVIEW` · 2026-12-12

## Bàn giao

- Giao diện KO/VI dùng nội dung dành cho khách. Đã gỡ nhãn và tài khoản thử, hướng dẫn nghiệm thu, thông tin kỹ thuật và phần diễn giải đồng ý mô phỏng. Quy tắc Customer dùng chung được ghi vào [AGENTS.md](../../../AGENTS.md#tiêu-chuẩn-giao-diện-customer).
- Email dùng validation HTML chuẩn. Mật khẩu dùng thuộc tính autocomplete theo từng ngữ cảnh và nút hiện/ẩn. Khi biểu mẫu hợp lệ, giao diện xóa trường mật khẩu và hiển thị thông báo chưa thể xử lý yêu cầu. Không gửi, lưu hoặc ghi log mật khẩu, không tạo phiên, không phát thông báo thành công.
- Đăng ký desktop dùng hai cột, dành chỗ cho lỗi dưới mỗi trường và lấy ảnh Cầu Vàng từ Homepage. Mobile dùng một cột. Các liên kết điều khoản và bảo mật được hiển thị khi có địa chỉ chính thức đã được duyệt.
- Hồ sơ, menu tài khoản, xác nhận email và đặt lại mật khẩu là các màn hình dành cho những trạng thái do hệ thống xác nhận. Customer hiện không có đường vào các trạng thái đó vì chưa tích hợp xác thực.

## Xác minh

- Playwright kiểm tra đăng nhập, đăng ký và quên mật khẩu trên localhost với KO/VI ở 1920×1080, 1366×768 và 390×844. Kiểm tra chuyển form, hiện/ẩn mật khẩu, validation, metadata autocomplete và điền dạng autofill bằng sự kiện trình duyệt. Chưa thử trình quản lý mật khẩu của bên thứ ba.
- Ở cả hai kích thước desktop, kiểm tra các cặp input thẳng hàng và nút Đăng ký nằm trọn trong khung hình trước và sau validation. Đã xem lại ảnh desktop và mobile, rồi chuyển thông báo chưa thể xử lý xuống dưới nút gửi để giữ vị trí nút.
- Bài kiểm tra luồng công khai quan sát 0 request POST. Build Web cục bộ đạt với Marketplace bật và tắt.
- Đã xác minh 36 tổ hợp màn hình được bảo vệ trong tab Playwright cô lập, gồm sáu màn hình, hai ngôn ngữ và ba kích thước. Dữ liệu fixture chỉ nằm trong script kiểm thử, ngoài mã nguồn Customer.

## Demo

[Mở Customer localhost](https://localhost:3443/) và chọn Đăng nhập trên Header.

- Đăng ký desktop · [KO](../../../audit-evidence/auth-01/refinement/register-errors-ko.png) · [VI](../../../audit-evidence/auth-01/refinement/register-errors-vi.png)
- Đăng ký mobile · [KO](../../../audit-evidence/auth-01/refinement/register-mobile-ko.png) · [VI](../../../audit-evidence/auth-01/refinement/register-mobile-vi.png)

- Màn hình được bảo vệ trong Playwright · [Đặt lại mật khẩu KO](../../../audit-evidence/auth-01/refinement/reset-desktop-ko.png) · [Xác nhận email VI](../../../audit-evidence/auth-01/refinement/confirmation-mobile-vi.png)

## Bàn giao Product Owner

Giao diện sẵn sàng nghiệm thu. Trạng thái tài khoản và liên kết pháp lý công khai cần dữ liệu chính thức trước khi kích hoạt.

