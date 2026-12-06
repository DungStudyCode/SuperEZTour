# ACC-ADMIN-USABILITY-01 — Nhập liệu thực tế Hyatt Regency Danang

ADMIN_AGENT · 2026-12-05 · **READY_FOR_CUSTOMER_EXPERIENCE_REVIEW** trong phạm vi Draft

## Bàn giao

Hyatt Regency Danang Resort and Spa · Hồ sơ kiểm thử, UUID `d0accea5-0e38-46b6-bae3-53205d61f02c`. Hồ sơ giữ **22 hạng phòng**, **Nháp / Đóng bán**. Đã thực hiện thao tác từng bước bằng Chrome qua các điều khiển UI, lưu và reload. Không nhập qua seed, API trực tiếp, script trên trang hoặc Database. Không tạo/xóa hạng phòng hay ghi sản phẩm khác.

- [Admin Hyatt](http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c)
- [Customer Preview VI](http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=vi) · [KO](http://localhost:3000/marketplace/admin-preview/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c?lang=ko). Cần phiên Admin.
- [Nhập tóm tắt](../../../audit-evidence/acc-admin-usability-01/01-admin-content-entry.png) · [Nhập tiện ích](../../../audit-evidence/acc-admin-usability-01/02-amenity-entry.png) · [Nhập phòng ngủ](../../../audit-evidence/acc-admin-usability-01/03-suite-bedroom-entry.png)
- [Ảnh Preview VI](../../../audit-evidence/acc-admin-usability-01/04-customer-preview-vi.png) · [Drawer FSO](../../../audit-evidence/acc-admin-usability-01/05-customer-suite-detail.png) · [Ảnh Preview KO](../../../audit-evidence/acc-admin-usability-01/06-customer-preview-ko.png)

## Nguồn và giới hạn dữ liệu

- Hyatt công bố Family Suite hướng biển 120 m², ban công riêng tổng 39 m², phòng King nối phòng Twin. Đối chiếu thêm các nhóm Residence và Villa; thông số 307 m² của Villa sát biển khớp hồ sơ. [Hyatt Rooms](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/rooms) · [Family Suite hướng biển](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/rooms/CNVW)
- Hyatt xác nhận hồ bơi 06:00–18:00, điều kiện cầu trượt, Wi-Fi miễn phí và giờ nhận/trả phòng 15:00/11:00. Mức 2 người lớn + 1 trẻ dưới 12 là tiêu chuẩn của phòng khách sạn, không dùng làm giới hạn tối đa chung cho Suite/Residence/Villa. Giữ số liệu kiểm thử cũ như đã ghi trong báo cáo audit. [Hyatt FAQ](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/faqs) · [Hyatt Family Stay](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/family-stay-and-activities)
- Đối chiếu địa chỉ và vị trí. Tọa độ chưa xác minh trong lượt này. Không bổ sung điều khoản hợp đồng, giá NET, giá bán hay hoa hồng. [Hyatt Hotel Information](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/hotel-info)
- Ảnh chính thức được định vị theo hạng, nhưng chưa xác minh được quyền dùng cho Super EZ Tour. Giữ 7 ảnh + 1 video kiểm thử cấp cơ sở và cover phòng OVT đã có. Các hạng thiếu ảnh tiếp tục hiển thị placeholder. [Hyatt Gallery](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/gallery) · [Hyatt Terms](https://portal.wifi.hyatt.com/11811b27-d9b8-4def-8220-4a076c1b5863/terms.html)

## Kiểm tra tám tab

| Tab | Kết quả |
|---|---|
| 1. Thông tin & phân loại | Lưu tóm tắt VI/KO về Non Nước, các kiểu lưu trú, Camp Hyatt và điều kiện Regency Club. Giữ slug, tên kiểm thử, mô tả chi tiết và 3 highlights đã có. |
| 2. Hình ảnh & Video | Kiểm tra số lượng và cover. Giữ gallery kiểm thử khi chưa có quyền ảnh thật. Chưa kiểm tra phát hết video. |
| 3. Hạng phòng | Lưu AUD-FSO với hai phòng ngủ VI/KO, 1 King và 2 Twin. Kiểm tra 120 m²/hướng biển, AUD-R1G 54–71 m² và Villa sát biển 307 m². Không thay đổi số UUID hoặc nhập sức chứa chưa xác minh. |
| 4. Bảng giá & phụ thu | Đọc cảnh báo prototype lưu trong phiên. Không nhập giá thử mới. Preview giữ QUOTE_REQUIRED. |
| 5. Tiện ích & dịch vụ | Lưu Hồ bơi ngoài trời / 야외 수영장, nhóm Nghỉ dưỡng, nổi bật, ghi chú VI/KO về giờ hoạt động và giới hạn chiều cao cầu trượt. Giữ Wi-Fi hiện có. |
| 6. Chính sách & FAQ | Đối chiếu giờ, trẻ em, giường phụ, hoàn hủy, 2 mục chính sách và 4 FAQ hiện có. Giữ no-show/đặt cọc ở trạng thái chưa xác minh. |
| 7. Nhà cung cấp | Giữ tổng đài công khai và ghi chú hợp đồng NOT_VERIFIED. Không thay đầu mối hoặc điều kiện thương mại. |
| 8. Hiển thị website | Marketplace, Homepage và Trang điểm đến đã được chọn trước lượt này. Giữ nguyên ba placement, Draft/Closed. Nút Xem trước của Admin mở route Admin; dùng URL Web riêng để kiểm tra renderer Customer. |

## Phát hiện UX

| Mức | Vấn đề và tác động |
|---|---|
| Critical | Chưa quan sát thấy trong phạm vi Draft. Không gửi Lead thật hoặc thử công khai. |
| High | Thiếu cờ xác minh cho từng giá trị sức chứa. Card AUD-FSO hiện “Tối đa 4 khách (4 NL, 0 TE)” dù đây là dữ liệu thử. Nhân viên phải giữ ghi chú và xác nhận số khách trước khi báo giá. |
| Medium | Drawer vừa áp dụng cục bộ vừa yêu cầu lưu ở header. Hai bước xuất hiện ở phòng và tiện ích, làm tăng khả năng tưởng đã lưu khi chuyển tab. |
| Medium | Khi thêm phòng ngủ đầu tiên, hệ thống đưa toàn bộ giường cấu hình chung vào phòng đó. Để nhập AUD-FSO phải gỡ Twin khỏi phòng đầu, thêm phòng thứ hai, đổi King mặc định sang Twin và chỉnh số lượng. |
| Medium | Admin Preview và preview dùng Customer renderer có hai URL. Người nhập cần mở URL riêng để kiểm tra Room Explorer. |
| Medium | Địa chỉ/khu vực chưa có ô riêng cho KO. Một số nhãn tiện nghi gộp thông số, ví dụ Smart TV 55 inch, nên không thể chọn chính xác khi nguồn công bố TV 43 inch. |
| Low | Ghi chú tiện ích VI/KO là ô một dòng. Bản dịch dài cần cuộn ngang để đọc lại trong drawer. |

## Đối chiếu Admin–Customer

| Nhóm trường | Kết quả |
|---|---|
| Tên, tóm tắt, giới thiệu, highlights | **Đúng**. Tóm tắt VI/KO mới xuất hiện sau reload. |
| Loại hình, hạng sao, khu vực, địa chỉ | **Đúng một phần**. Các giá trị có dữ liệu được hiển thị. Địa chỉ/khu vực KO fallback chuỗi VI; tọa độ chưa xác minh. |
| Media cấp cơ sở và hạng phòng | **Đúng theo dữ liệu đang lưu, còn thiếu ảnh thật**. Cover/gallery là media kiểm thử. Phòng không có ảnh xuất hiện với placeholder. |
| Tên phòng, diện tích, hướng, giường, phòng ngủ | **Đúng với các mẫu đã đối chiếu**. FSO có hai phòng King/Twin. Preview mở danh sách 22/22. |
| Sức chứa và chính sách hạng phòng | **Có thể bị hiểu sai**. Sức chứa thử hiện bằng số cụ thể với nhãn Tối đa. Chưa xác minh giới hạn theo từng tổ hợp khách. |
| Tiện ích, check-in/out, chính sách và FAQ | **Đúng với dữ liệu đã lưu**. Thấy hồ bơi và Wi-Fi, ghi chú VI/KO, giờ 15:00/11:00 và danh sách FAQ. |
| Giá và phụ thu | **Chưa hỗ trợ báo giá thật**. Hiện QUOTE_REQUIRED. Không nhập giá hoặc sử dụng simulator để suy diễn. |
| Nhà cung cấp, giá vốn, hợp đồng | **Nội bộ / chưa xác minh**. Không thấy nội dung ghi chú nội bộ trong Preview đã quan sát. |
| Placement, trạng thái và UUID | **Điều khiển nội bộ**. Preview cùng UUID; hồ sơ giữ Nháp / Đóng bán và placement ban đầu. |

## Handoff

WEB_AGENT dùng đúng Hyatt UUID và hai Preview trên để review bốn nhóm Room/Suite/Residence/Villa, fallback địa chỉ KO, phòng nhiều phòng ngủ, phòng thiếu ảnh và QUOTE_REQUIRED. Các mục cần chốt trước khi dùng dữ liệu ngoài Draft là quyền ảnh thật theo hạng và nguồn xác nhận sức chứa tối đa. Không sửa giao diện, kiến trúc, triển khai Pricing Wave 02 hoặc deploy Production trong lượt kiểm thử này.

