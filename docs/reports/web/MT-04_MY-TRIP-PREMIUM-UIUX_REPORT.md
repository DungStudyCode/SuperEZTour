# MT-04 · My Trip Premium UI/UX

## Trạng thái

`MT04_UIUX_READY_FOR_OWNER_REVIEW` · 2026-12-12

## Bàn giao

- Thanh chuyển chuyến có số dịch vụ và trạng thái chuyến đang mở. Thẻ hành trình dùng ảnh điểm đến hiện có, ưu tiên tên chuyến, ngày đi và số khách.
- Các dịch vụ xếp theo điểm đến. Tên hàng và tên trong bảng chi phí tự xuống dòng. Danh mục mở ngay dưới nút thêm dịch vụ. Hộp thoại chỉnh hành trình, cấu hình và xóa chuyến hỗ trợ bàn phím bằng HTML `dialog`.
- Chi phí dùng chung một bảng trên desktop và mobile. Các dòng hiển thị giá xác minh, cần báo giá, không khả dụng hoặc trạng thái cần xử lý. Tổng dự kiến hiển thị theo từng tiền tệ và dùng logic giá hiện có.
- Phạm vi source gồm `MyTrip.jsx` và `myTrip.css`. Các mô-đun Store, Catalog, Pricing, Consultation, API và Data Contract giữ nguyên.

## Xác minh

- Playwright Chromium qua origin HTTPS mặc định. Đã tạo và đổi chuyến, chỉnh ngày đi và số khách, thêm sản phẩm qua danh mục, lưu cấu hình, mở và đóng hộp thoại bằng Escape, xóa và hoàn tác dịch vụ, chuyển KO/VI, mở và đóng phần chi phí trên mobile.
- Đã xem ảnh và tinh chỉnh khoảng cách dưới header, lưới mobile một cột và breakpoint thanh điều hướng ở 1024 px. Đo chiều rộng trang và workspace ở 320, 390, 768, 1024 và 1440 px trong VI. Các kích thước đều bằng chiều rộng viewport.
- Store regression 15/15. Production build Web chạy cục bộ với Marketplace bật và tắt.
- Giá ₩489,000 trong ảnh đến từ phản hồi estimate synthetic chỉ áp dụng cho trang Playwright. Trạng thái không khả dụng đến từ mục thử trong bộ nhớ trình duyệt. Catalog, thao tác thêm và cấu hình dùng runtime thực tế. Endpoint cấu hình giá của tour mẫu trả 404 trên localhost. Chưa xác minh được giá sống của tour mẫu và chưa gửi yêu cầu tư vấn thật.

## Demo

[My Trip localhost](https://localhost:3443/my-trip) · Bắt đầu bằng tạo chuyến hoặc mở chuyến đã lưu trong trình duyệt.

- Desktop · [KO](../../../audit-evidence/my-trip-mt04/desktop-ko.png) · [VI](../../../audit-evidence/my-trip-mt04/desktop-vi.png)
- Mobile · [KO](../../../audit-evidence/my-trip-mt04/mobile-ko.png) · [VI](../../../audit-evidence/my-trip-mt04/mobile-vi.png) · [Chi phí mở rộng](../../../audit-evidence/my-trip-mt04/mobile-summary-vi.png)
- Cấu hình dịch vụ · [Desktop KO](../../../audit-evidence/my-trip-mt04/config-desktop-ko.png) · [Mobile VI](../../../audit-evidence/my-trip-mt04/config-mobile-vi.png)

## Bàn giao Product Owner

Mời Owner nghiệm thu giao diện và luồng thao tác trên localhost.

