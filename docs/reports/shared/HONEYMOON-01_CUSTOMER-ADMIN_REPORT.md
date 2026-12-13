# HONEYMOON-01 · Customer và Admin

2026-12-13 · WEB_AGENT · main · Đã phát hành

## Sản phẩm và dữ liệu

Đã đối chiếu [Admin hiện hành](https://superez.site/admin/products/honeymoon) và [PDP hiện hành](https://superez.site/marketplace/products/sig-tour-honeymoon-phuquoc-sunset). Bản ghi Phú Quốc 4 ngày có UUID `cc8bc6a9-0efb-5a5b-a689-1761383203d9`, slug `sig-tour-honeymoon-phuquoc-sunset`, revision 5 trước khi cập nhật. Qua [biểu mẫu Admin](https://superez.site/admin/products/honeymoon/cc8bc6a9-0efb-5a5b-a689-1761383203d9) đã lưu revision 6, Published/Open, chỉ tư vấn. Giữ nguyên UUID, slug và nhóm gốc private-tours. Gói mới dành cho 2 người, du thuyền là lựa chọn báo giá riêng. Danh sách vẫn có 4 gói. Đã đối chiếu nội dung canonical sau khi lưu với ZIP, bao gồm 6 dịch vụ dự kiến, 4 khoản loại trừ, 4 hạng lưu trú và 4 dịp đặc biệt.

Đã đọc handoff, kiểm tra SHA-256 của 8 ảnh và chạy validation cục bộ với dữ liệu KO/VI. Có 5 ảnh minh họa, 3 ảnh địa danh, 5 trải nghiệm, 4 ngày, 11 hoạt động, 5 chính sách và 5 FAQ. Đã kiểm tra 16 tổ hợp tùy chọn trên từng loại bản ghi hiện hành và mới.

## Phạm vi triển khai

- [Migration 040](../../../apps/api/migrations/040_honeymoon.sql) bổ sung tài liệu quản trị gắn với sản phẩm hiện hữu và lưu quan hệ ảnh cũ. Dùng chung catalog, kho media, revision, audit, My Trip, API tư vấn v2 và CRM. Không thay đổi Live Intake.
- [Admin](../../../apps/admin/src/features/products/Honeymoon.tsx) gồm danh sách, 8 nhóm nhập liệu, ảnh và preview bản đã lưu. [Customer](../../../apps/web/src/features/commerce/product-detail/Honeymoon.jsx) dùng chung renderer cho các gói đã nhập. Gói cũ chưa chuyển đổi vẫn dùng trang hiện hành.
- [Validation và DTO](../../../apps/api/src/modules/catalog/honeymoon.ts) tách nhà cung cấp và ghi chú điều hành. [Ghi catalog](../../../apps/api/src/modules/admin/honeymoon.ts) kiểm tra ảnh, revision, quyền và UUID.

## Xác minh

- [Kiểm thử tích hợp](../../../apps/api/tests/integration/honeymoon.test.ts) đạt trên PostgreSQL tạm cổng 55436. Migration chạy lặp an toàn, kiểm tra lưu/sửa/chuyển đổi bản ghi, giá null, DTO, tư vấn v2, chống gửi trùng và đọc snapshot CRM. Không gửi lead thật.
- Typecheck API và Admin đạt. Build Web khi Marketplace bật và tắt đạt. API 64, Admin 15, Web 39, My Trip và Marketplace 19 kiểm thử đạt. Chạy lại 58 kiểm thử Web, My Trip và Marketplace sau điều chỉnh cuối.
- Backup `hm01-uudNpqXD` tại 039 đã khôi phục cô lập, 4 schema và 664 tệp media. Xác minh checksum trước khi dùng migrator chuẩn áp dụng duy nhất 040 trên canonical và kiểm tra quyền runtime.
- Chrome xác nhận KO/VI tại 1440, 820 và 390 px trên cả superez.site và localhost, gồm nội dung, album, My Trip, mở tư vấn và khóa gửi. Một số lượt localhost chậm đã đạt khi thử lại. Kiểm tra thay lựa chọn và xóa dịch vụ trong phiên ẩn danh. Admin production đã mở danh sách, biểu mẫu mới với 10 điểm đến, lưu gói hiện hữu, tải lại và mở preview bảo vệ. Tạo mới có ghi và CRM chỉ kiểm thử cô lập.
- Luồng production không nhận lead khi Live Intake khóa. Không bật đặt chỗ, thanh toán hoặc thay cấu hình gateway. Giới hạn 16 KiB được đáp ứng bằng truyền nội dung nén 9.307 byte, giới hạn kích thước giải nén và áp dụng cùng validation.

## Bản phát hành

Đã push main và triển khai bằng `./scripts/production/deploy.sh all --marketplace` từ bản đóng gói sạch, sau đó cập nhật Web bằng `./scripts/production/deploy.sh web --marketplace`. API `20261213-231656-15daa68-1d8a1f21`, Admin `20261213-231740-15daa68-87633cc5`, Web `20261213-232508-c2cc214-bdf1717f`. ViVu HTTP 200 trước và sau.

[Customer KO](https://superez.site/marketplace/products/sig-tour-honeymoon-phuquoc-sunset?lang=ko) · [Customer VI](https://superez.site/marketplace/products/sig-tour-honeymoon-phuquoc-sunset?lang=vi) · [Localhost](https://localhost:3443/marketplace/products/sig-tour-honeymoon-phuquoc-sunset). Dùng `./scripts/local/start-development.ps1` nếu gateway chưa chạy. Không ghi dữ liệu thử vào canonical.
