# NAVBAR-01 · Customer Navbar Layout Refinement

## Trạng thái

`NAVBAR01_READY_FOR_OWNER_REVIEW` · 2026-12-12

## Bàn giao

- Shared Navbar desktop cao 82 px ở đầu trang. Logo giữ bên trái. Cụm giữa theo thứ tự Điểm đến, Khám phá sản phẩm, Chuyến đi, Về chúng tôi và Tìm kiếm. Cụm phải theo thứ tự Ngôn ngữ, Đăng nhập hoặc tài khoản, Tư vấn.
- Nút ngôn ngữ dùng địa cầu và mã KO/VI. Khi đăng nhập thử, avatar mở danh sách hồ sơ, My Trip và đăng xuất. Nút Tư vấn giữ màu cam và dùng nhãn ngắn.
- Badge My Trip dành sẵn chiều rộng. Từ 100 hiển thị 99+ trong Shared Navbar, còn tên hỗ trợ đọc màn hình giữ số thật.
- Dưới 1152 px, điều hướng đầy đủ chuyển vào menu thu gọn. Tablet vẫn truy cập trực tiếp Chuyến đi và Tìm kiếm. Mobile giữ ngôn ngữ, tài khoản và menu chính.
- Sử dụng lại hành vi MegaMenu, tìm kiếm, Language Context, tài khoản AUTH-01, My Trip và Consultation. Navbar riêng của trang điểm đến giữ nguyên.

## Xác minh

- Playwright kiểm tra KO và VI tại 1920, 1440, 1366, 1024, 768 và 390 px. Chiều rộng tài liệu khớp viewport ở toàn bộ ma trận và chiều cao desktop đo được là 82 px.
- Đã kiểm tra mở và đóng hai Mega Menu, menu ngôn ngữ, menu tài khoản trong cả KO và VI, tìm kiếm desktop và từ menu mobile, mở và đóng Tư vấn, trạng thái khách và đăng nhập thử. Đã kiểm tra Escape đưa focus về nút của Mega Menu.
- Dữ liệu tổng 120 dịch vụ chỉ được mô phỏng trong trình duyệt Playwright. Vị trí và chiều rộng liên kết Chuyến đi giữ nguyên giữa 0 và 99+. Tài khoản dùng mô phỏng AUTH-01 trên localhost.
- Sau khi xem ảnh, đã đưa Chuyến đi và Tìm kiếm ra thanh chính ở tablet, tăng khoảng cách badge với nhãn, và chụp lại. Production build cục bộ đạt với Marketplace bật và tắt.

- Marketplace và My Trip render Shared Navbar. Đã mở My Trip qua liên kết Navbar trên Marketplace và kiểm tra trạng thái đang ở My Trip. Đà Nẵng render Navbar riêng.

## Demo

[Homepage localhost](https://localhost:3443/) · [Marketplace](https://localhost:3443/marketplace) · [My Trip](https://localhost:3443/my-trip) · [Đà Nẵng](https://localhost:3443/destinations/da-nang)

- Desktop · [1920 KO](../../../audit-evidence/navbar-01/1920-ko.png) · [1440 VI](../../../audit-evidence/navbar-01/1440-vi.png) · [1366 KO](../../../audit-evidence/navbar-01/1366-ko.png)
- Tablet và mobile · [1024 VI](../../../audit-evidence/navbar-01/1024-vi.png) · [768 KO](../../../audit-evidence/navbar-01/768-ko.png) · [390 VI](../../../audit-evidence/navbar-01/390-vi.png) · [Menu mobile](../../../audit-evidence/navbar-01/mobile-menu-vi.png)
- Dropdown · [Điểm đến](../../../audit-evidence/navbar-01/destinations-dropdown-vi.png) · [Sản phẩm](../../../audit-evidence/navbar-01/products-dropdown-vi.png) · [Ngôn ngữ](../../../audit-evidence/navbar-01/language-dropdown-vi.png) · [Tài khoản và badge KO](../../../audit-evidence/navbar-01/account-and-trip-ko.png) · [Tài khoản và badge VI](../../../audit-evidence/navbar-01/account-and-trip-vi.png)

## Bàn giao Product Owner

Nghiệm thu Shared Navbar trên localhost. Không triển khai Production.

