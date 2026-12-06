# ACC-ADMIN-02 — Hoàn thiện Accommodation Foundation

ADMIN_AGENT · 2026-12-05 · **READY_FOR_OWNER_REVIEW · Wave 01**

## Kết quả

- Giữ tám tab Admin. B01 dùng ID mục gallery để giữ lựa chọn cover qua thay asset. API chuẩn hóa URL từ mục được chọn và vẫn đọc được cover cũ lưu bằng URL.
- B02 lưu tiện ích cấp cơ sở trong profile PostgreSQL hiện có. Hỗ trợ thêm, sửa, gỡ, thứ tự, nhóm, KO/VI, điều kiện, chọn hiển thị và nổi bật. Cả UI và API chặn tên trùng sau chuẩn hóa. Hồ sơ mới bắt đầu với danh sách trống.
- Giữ UUID, mã và dữ liệu đã có của hạng phòng. Bổ sung kiểu đơn vị, nhiều phòng ngủ, giường mặc định và thay thế, sofa bed/giường phụ, khoảng diện tích, khoảng tuổi trẻ. Cấu hình chung cũ vẫn hợp lệ khi chưa chia phòng ngủ.
- Nút ở drawer áp dụng thay đổi vào bản đang chỉnh. **Lưu thay đổi** ghi server. Cập nhật thông báo ở tab Thông tin, Nhà cung cấp và hộp thoại xóa phòng.
- Bản xem trước KO/VI đọc từ Customer Projection qua API có quyền Admin. Trang demo chạy trong Admin. Tích hợp chung Customer renderer và projection của hồ sơ published được bàn giao WEB_AGENT để review.

## Quy tắc chính sách

| Cấp | Quy tắc Wave 01 |
|---|---|
| Cơ sở | Giữ giờ nhận/trả phòng, quy định chung, tiện ích cấp cơ sở và FAQ tại hồ sơ. Không sao chép mặc định sang từng hạng phòng. |
| Hạng phòng | Sức chứa và tuổi là ràng buộc của hạng. Điều kiện riêng bổ sung chính sách cơ sở. Với giường phụ, cả hai ngôn ngữ trống thì kế thừa từ cơ sở. Nếu có ghi đè ở một ngôn ngữ, ưu tiên nội dung của hạng và fallback locale trong chính cấp đó. Projection có `extraBedPolicySource`. |
| Rate Plan | Wave 02 sẽ sở hữu bữa ăn, quyền lợi, hoàn hủy và điều kiện giá của gói đã chọn. Gói không nới sức chứa/tuổi hay ghi đè quy định chung ngoài phạm vi gói. Khi không xác định được điều kiện áp dụng hoặc có xung đột, resolver Wave 02 phải trả `QUOTE_REQUIRED`. Wave 01 trả trạng thái này và không nhận giá từ prototype. |

## Kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| Migration development | `027_accommodation_wave01_metadata.sql` áp dụng qua launcher trên đúng DB development. Bổ sung mảng tiện ích rỗng và cover ID từ gallery hiện có. Lần chạy lại áp dụng 0 migration. |
| Chrome · tám tab | Header giữ chiều cao khi cuộn hai chiều ở 8 tab tại 1440 và 390 px. Hồ sơ mới mở tab tiện ích với 0 mục. |
| Chrome · cover | Tại AUD-OVT thay ảnh → lưu drawer → lưu hồ sơ → reload. Asset đổi, cover vẫn có và ID mục gallery giữ nguyên. Đã phục hồi asset ban đầu. |
| Chrome · tiện ích | Thêm hai mục, chặn một tên trùng khác khoảng trắng, sửa ghi chú KO/VI, đổi thứ tự, lưu/reload, xóa một mục và reload. Còn Wi-Fi toàn khu có ghi chú nguồn FAQ. |
| Chrome · phòng và policy | Family Suite AUD-FSG có 2 phòng ngủ. Đã lưu/đọc lại lựa chọn thử sofa bed và giường phụ rồi xóa cấu hình thử. Residence AUD-R1G lưu 54–71 m². AUD-OVT xác minh tuổi thử và kế thừa khi trống, rồi khôi phục giá trị trước test và kiểm tra ghi đè. |
| Chrome · protected preview | VI và KO lên đúng nội dung. Projection 22 hạng, không có giá nhập, lợi nhuận, hợp đồng hoặc trường nhà cung cấp. Không đăng nhập trả 401, Consultant trả 403, Admin trả 200 với `no-store` và `noindex`. Draft Public Catalog trả 404. Ảnh thử chỉ mở bằng quyền Admin. |
| PostgreSQL chỉ đọc | Hyatt revision 30, 22 UUID phòng giữ nguyên qua ca kiểm thử, `draft/closed`, 2 phòng ngủ tại AUD-FSG, diện tích tối đa 71 tại AUD-R1G, cover OVT và 1 tiện ích đã lưu. |
| Build và unit | Build Admin/API đạt, 51 unit test đạt (4 ca Accommodation mới). |

## Demo

- [Admin · Hyatt Regency Danang](http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c).
- [Customer Projection Preview · VI](http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c/preview?lang=vi) · [KO](http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c/preview?lang=ko).
- Đăng nhập Admin, mở Hạng phòng → Family Suite 2 phòng ngủ để kiểm tra cấu hình, Residence 1 phòng ngủ hướng vườn để kiểm tra khoảng diện tích, Tiện ích & dịch vụ để kiểm tra Wi-Fi. Nút Xem trước dùng dữ liệu đã lưu. Hyatt giữ `draft/closed`.

## Contract bàn giao WEB_AGENT

- **Đã có** `GET /api/v1/admin/catalog/accommodation/drafts/:productId/preview`. Dùng cookie cùng origin, Admin-only. Nội dung song ngữ theo cặp `{ko,vi}`. Response có `id, slug, categoryId, revision, destinationIds, name, summary, overview, cover, media, property, amenities, rooms, content, relatedProducts, ratePlans, pricing`.
- `rooms` có ID ổn định, kiểu đơn vị, `area: {min,max}`, `capacity`, `beds`, `bedrooms[].configurations[].beds`, `coverUrl`, `media`, `amenities`, `policy`, `extraBedPolicy` và nguồn. Preview hiển thị phòng draft/visible, bỏ phòng hidden và tiện ích bỏ chọn. `content` chỉ highlight, policy, FAQ. URL asset nội bộ của preview dùng `/api/v1/admin/catalog/media/:key`. Renderer cần dùng rich-text sanitizer hiện có.
- **Chờ review Web**: phần Accommodation mở rộng của public PDP dùng cùng tập trường Customer được phép, nhưng chỉ dành cho hồ sơ/room đã được phép công khai. Related giữ quy ước Catalog `/products/:slug/related`; preview hiện để mảng rỗng. Không chuyển URL media Admin sang public. Draft tiếp tục trả 404 cả khi mở bằng slug đã biết.
- **Sau Owner Acceptance**: Rate Plans, Pricing Quote và quy tắc ngày hiệu lực. Wave 01 trả `ratePlans: []` và `pricing: {status:"QUOTE_REQUIRED"}`. Chưa có persistence giá mới hoặc sửa B03. WEB_AGENT dùng Contract/Handoff để review trước khi chỉnh Customer hoặc schema chung.

## Giới hạn

Chưa có xác nhận từ WEB_AGENT cho việc dùng Customer renderer chung. Protected Preview tại Admin là mốc demo khả dụng cho Owner; public Accommodation Projection mở rộng và màn Customer riêng đang chờ thống nhất. Không triển khai production, tiếp nhận booking, thanh toán hoặc inventory. Không bắt đầu Wave 02.

