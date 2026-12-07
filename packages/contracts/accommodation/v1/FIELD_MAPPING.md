
# Accommodation Customer Contract · Wave 01 repository freeze

**CONTRACT_READY_FOR_WEB** · ADMIN_AGENT → WEB_AGENT · 2026-12-05

Owner đã duyệt PO01/PO02, PO03 hoãn đến Wave 02. Freeze này chốt bề mặt tích hợp đọc Customer của repo để Web triển khai song song. Hai tài liệu Final Unified Proposal và Final Integration Review chưa có trong workspace, nên hồ sơ freeze không xác nhận các đặc tả ngoài phạm vi dưới đây. ACC-ADMIN-03 vẫn đang triển khai. Wave 02 LOCKED, Production NO-GO.

## Entry points

- Type `AccommodationCustomerDetail` và `AccommodationProtectedPreview` được export từ `@superez/contracts`. [Type definitions](customer.d.ts)
- Dùng `accommodationCustomerFixture` cho Room/Suite/Residence/Villa, KO/VI và quote-only, dùng `missingAccommodationDataFixture` cho trường trống. `hiddenRoomId` đại diện trường hợp phải bị loại trước khi render. API test xác minh lọc hidden từ bản ghi đầu vào. Fixtures là dữ liệu synthetic. [Fixtures](fixtures.ts)
- Protected GET `/api/v1/admin/catalog/accommodation/drafts/:productId/preview` giữ nguyên route, phiên Admin, no-store và noindex. Đọc các trường envelope Catalog trên root và `accommodation` cho chi tiết lưu trú. Alias root `property, amenities, rooms, ratePlans, pricing, relatedProducts` phục vụ Admin preview hiện hành. `property.address/district` ở alias vẫn là chuỗi.
- Renderer Web dùng DTO và dependency injection cho dữ liệu. Endpoint preview chỉ đọc dữ liệu đã lưu. Renderer preview cần bỏ CTA tạo Lead, booking và các thao tác ghi. Không dùng fixture làm fallback dữ liệu thật trên public.
- Public Catalog chưa trả phần mở rộng này. Hyatt Draft tiếp tục bị chặn ở public. Endpoint public và luật xuất bản sẽ được xác minh ở task được duyệt riêng.

## Field Mapping

| Trường Customer | Nguồn và quy tắc |
|---|---|
| Root `id, slug, categoryId, destinationIds, revision` | Product Catalog. `categoryId: 'accommodation'`. Preview hiện dùng điểm đến chính. |
| Root `name, summary, overview` | Trường KO/VI của Product, chuẩn `{ko,vi}`. Media asset trong HTML preview được đổi sang URL Admin. Renderer dùng sanitizer hiện hữu và fallback locale còn lại nếu một bản dịch trống. |
| Root `cover, media, content` | Cover và Product media; media theo `{id,kind,url,alt}`. Content chỉ `highlight/policy/faq`. URL cover trống hoặc null biểu thị thiếu cover. URL media preview đi qua API có quyền Admin. |
| `accommodation.property` | Profile `propertyType` → `type`, giữ `starRating` dạng chuỗi. `address/district` legacy là VI; KO lấy từ trường tương ứng khi có, hiện trống nếu chưa có. Các giờ giữ HH:mm. Ghi chú trẻ em, giường phụ và hủy được chuyển thành cặp ngôn ngữ. |
| `accommodation.amenities[]` | `profile.propertyAmenities[]`, chỉ mục `selected`. Giữ ID custom/legacy, category, condition, featured, tên và ghi chú KO/VI. Thứ tự mảng có ý nghĩa. ID taxonomy mới và chính sách chuyển đổi dữ liệu nằm ở phần triển khai tiếp theo. |
| `accommodation.rooms[]` | `accommodation_rooms.details`, preview bỏ phòng `hidden`, giữ `draft/visible`, sắp theo `displayOrder`. Giữ UUID sản phẩm/hạng phòng. `unitType` có fallback từ category; legacy custom “Residence” → residence. |
| `accommodation.rooms[].referencePrice` | Giá tham khảo tùy chọn trong JSONB `accommodation_rooms.details.referencePrice`. Admin đọc/ghi qua draft DTO. Protected Preview trả cùng giá trị ở `accommodation.rooms[]` và alias `rooms[]`. |
| `rooms[].area, capacity` | `areaSqm` → min, `areaSqmMax` → max hoặc null. Sức chứa và tuổi thuộc hạng phòng. Tuổi chưa xác minh trả null, không suy ra một khoảng tuổi. |
| `rooms[].bedrooms, beds` | Ưu tiên danh sách phòng ngủ khi có. Mỗi phòng ngủ giữ ID và danh sách cấu hình theo thứ tự, cấu hình đầu là mặc định. Flat beds là fallback cũ. Không tính sức chứa bằng tổng số giường. Bedroom Capacity bổ sung đang chờ phần model/persistence của ACC-ADMIN-03. |
| `rooms[].media, amenities, highlights, policy` | Media theo cùng shape root. Room amenities là danh sách ID. Highlights giữ mảng riêng mỗi locale. Điều kiện riêng lấy từ hạng phòng. Giường phụ ưu tiên nội dung ở hạng phòng rồi kế thừa cấp cơ sở khi cả hai ngôn ngữ trống; nguồn là `room/property/null`. |
| `accommodation.ratePlans, pricing` | Wave 01 luôn `[]` và `{status:'QUOTE_REQUIRED'}`. Hiển thị báo giá riêng ở public khi flow được bật. Không tính giá từ simulator hoặc fixture. |
| Trường loại trừ | Giá vốn, lợi nhuận, NCC, hợp đồng, metadata nội bộ, trạng thái phòng và media key thô ngoài URL allowlist. Metadata xác minh nào được phép đưa vào projection sẽ được chốt riêng. |

## Ownership và bàn giao

ADMIN_AGENT ghi package contract và mapper API. WEB_AGENT nhận type và fixtures để tích hợp Shared Customer Renderer, adapter và router. Hai bên trao đổi thay đổi shape qua Handoff trước khi ghi. Canonical block và aliases đang được kiểm tra trong mapper; không yêu cầu thêm renderer Admin độc lập. Không đổi schema, migration hoặc dữ liệu Hyatt trong lượt freeze này.

## Reference Price · ACC-WEB-08

- Dùng `AccommodationReferencePrice` từ `@superez/contracts`. `amount` là số dương theo đơn vị tiền tệ chính, tối đa 2.147.483.647. KRW và VND dùng số nguyên. USD tối đa hai chữ số thập phân. Room Manager mặc định KRW và `ROOM_PER_NIGHT`.
- Trong PATCH Admin, bỏ trường để giữ giá hiện tại, gửi `null` để xóa hoặc gửi object để thay thế. Admin DTO và Protected Preview DTO trả `null` khi chưa đặt giá hoặc khi đọc phòng legacy thiếu trường.
- Fixture synthetic để tích hợp với renderer là `{"amount":180000,"currency":"KRW","unit":"ROOM_PER_NIGHT"}`, `{"amount":0.29,"currency":"USD","unit":"UNIT_PER_NIGHT"}` và `null`. Ánh xạ theo Room UUID. Giá tham khảo nằm ngoài Public DTO, Selling Price, Pricing Engine và Trip Builder Estimate. Giữ nguyên đơn vị tiền tệ khi hiển thị.

