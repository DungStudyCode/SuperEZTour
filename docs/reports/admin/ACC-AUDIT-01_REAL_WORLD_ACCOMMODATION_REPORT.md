# ACC-AUDIT-01 — Onboarding lưu trú thực tế và phân tích khoảng trống nghiệp vụ

ADMIN_AGENT · 2026-12-05 (UTC+07) · **NOT_READY cho Owner Acceptance Wave 01**

## 1. Executive Summary

Đã tạo mới một Draft dựa trên Hyatt Regency Danang Resort and Spa bằng Chrome trên Admin localhost. Hồ sơ có nội dung KO/VI, 22 hạng phòng, media kiểm thử, chính sách, FAQ và cấu hình Marketplace. Đã đối chiếu dữ liệu do UI đọc qua Admin API với PostgreSQL development. Hồ sơ giữ trạng thái `draft`, bán hàng `closed`.

Hai hành vi cần xử lý để Owner nghiệm thu Wave 01 là mất cover khi thay ảnh đại diện hạng phòng, và tiện ích cấp cơ sở chỉ giữ trong phiên với dữ liệu minh họa được chọn sẵn. Pricing vẫn là prototype theo giao diện. Audit xác nhận một ca phụ thu theo đêm bị tính cả ngoài ngày hiệu lực. Giá trong prototype chỉ dùng để kiểm thử phép tính.

Phạm vi nghiệp vụ được xác minh ở mức một cơ sở. Sức chứa tối đa theo từng tổ hợp khách, hạng phòng thực bán và điều khoản hợp đồng cần xác nhận với đối tác trước khi dùng để báo giá. Chi tiết trường chưa thể điền và hạn chế của môi trường nằm ở mục 7–9.

## 2. Cơ sở được chọn

Hyatt Regency Danang Resort and Spa, 5 Trường Sa, phường Ngũ Hành Sơn, Đà Nẵng. Cùng một cơ sở có phòng tiêu chuẩn, phòng biển có Club, suite nối phòng, residence có bếp và villa hồ bơi. Danh mục này kiểm tra được sự khác nhau giữa cấu hình phòng, quyền lợi theo gói, giới hạn trẻ em và dịch vụ theo yêu cầu. Nhóm khách phù hợp dùng trong nội dung biên tập là gia đình và nhóm bạn. [Hyatt Hotel Information](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/hotel-info) · [Hyatt Rooms](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/rooms)

## 3. Nguồn và khác biệt

Thu thập ngày **05/12/2026, khoảng 19:00–19:26 theo UTC+07**, qua các trang công khai và chỉ mục truy xuất được. Ngày thu thập chỉ nói về lượt audit, còn giá hiển thị có ngày tìm kiếm và thời điểm chụp riêng. Loại phòng và dịch vụ ưu tiên website Hyatt. Điều kiện bán phải gắn với kênh, hạng, gói và ngày ở.

| Nguồn | Dữ liệu dùng và giới hạn |
|---|---|
| Hyatt Rooms | Phân loại, diện tích, hướng, giường, bếp, ban công, quyền lợi Club và cấu hình nối phòng. Dùng làm danh mục đối chiếu chính. [Danh mục phòng](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/rooms) |
| Hyatt Hotel Information, FAQ, Policies và Dining | Địa chỉ, số tổng đài, giờ 15:00/11:00, trẻ em dưới 12 theo sức chứa tiêu chuẩn, giường phụ theo loại khách, chính sách vật nuôi/hút thuốc, mức phí trả muộn công khai, Camp Hyatt, ẩm thực, xe riêng, hỗ trợ di chuyển. FAQ xác nhận tiếng Anh/Việt. [Thông tin](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/hotel-info) · [FAQ](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/faqs) · [Chính sách](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/policies) · [Ẩm thực](https://www.hyatt.com/hyatt-regency/en-US/danhr-hyatt-regency-danang-resort-and-spa/dining) |
| Booking.com | Trang công khai đối chiếu giờ, tuổi tính như người lớn từ 13, nôi miễn phí theo yêu cầu ở độ tuổi 0–2 và điều kiện hủy theo lựa chọn đặt. Trang ghi không có giường phụ, khác FAQ trực tiếp của Hyatt. [Listing](https://www.booking.com/hotel/vn/hyatt-regency-danang-resort-and-spa.html) |
| Agoda | Đã tìm đúng listing. Trang tiếng Anh và tiếng Hàn chỉ trả giao diện kiểm tra truy cập trong phiên thu thập, nên các trường giá, phòng và chính sách Agoda là `NOT_VERIFIED`. [Listing](https://www.agoda.com/hyatt-regency-danang-resort-and-spa/hotel/da-nang-vn.html) |
| Expedia | Đối chiếu 15:00–00:00/11:00, nhận sớm/trả muộn tùy tình trạng, bãi đỗ xe có hỗ trợ, giấy tờ có ảnh và khoản bảo đảm có thể được yêu cầu. Trang nêu buffet khoảng 680.400 VND/người lớn và 340.200 VND/trẻ em, là giá phụ trợ công khai có thể thay đổi, chưa xác nhận thuế. [Listing](https://www.expedia.com/Da-Nang-Hotels-Hyatt-Regency-Danang-Resort-And-Spa.h4624340.Hotel-Information) |
| Trip.com | Đối chiếu 15:00/11:00, địa chỉ, các tiêu chí khách dùng để so sánh như hồ bơi, bữa sáng, lounge. Listing ghi 4 hồ ngoài trời, trong khi Hyatt FAQ mô tả 5 hồ toàn cơ sở. Giữ số Hyatt kèm phạm vi. [Listing](https://www.trip.com/hotels/da-nang-hotel-detail-713826/hyatt-regency-danang-resort-and-spa/) |
| Traveloka | Đối chiếu 5 sao, địa chỉ với tên phường Hòa Hải, phòng thông nhau theo yêu cầu và tùy tình trạng. Giữ địa chỉ hiện công bố bởi Hyatt, ghi nhận khác nhãn địa giới ở các nguồn. [Listing](https://www.traveloka.com/en-en/hotel/vietnam/hyatt-regency-danang-resort-and-spa-1000000392256) |
| Google Maps | Đã theo link bản đồ do Hyatt công bố. Công cụ truy xuất không đọc được nội dung bản đồ. Tọa độ để trống và đánh dấu `NOT_VERIFIED`. [Điểm bản đồ](https://maps.google.com/?q=Hyatt+Regency+Danang+Resort+and+Spa) |
| Tài liệu kết nối đối tác | Booking.com mô hình hóa room-rate, giá theo số khách và ngày. Expedia Group mô tả giá theo ngày/người, NET/gross và phần phí/chính sách quản lý riêng. Dùng để phân cấp dữ liệu, không áp quy trình đồng bộ tồn phòng vào V1. [Booking.com Connectivity](https://developers.booking.com/connectivity/docs/pricing-models) · [Expedia Group Connectivity](https://connectivityportal.expediagroup.com/documentation/expedia/avail_and_rate_apis/avail_rates/introduction) |

**Quyết định nhập liệu khi nguồn khác nhau.** Điều kiện giường phụ của Hyatt được ghi theo nhóm phòng và cần xác nhận kênh bán. Tuổi dưới 12 trong sức chứa tiêu chuẩn của Hyatt và ngưỡng từ 13 tính giá người lớn của Booking.com mô tả hai quy tắc khác nhau. Chưa suy ra mức giá hoặc quyền lợi cho trẻ đúng 12 tuổi. Hình ảnh, video, giá hiển thị trên OTA và badge xếp hạng khách không được nhập làm tài sản, giá vốn hoặc đánh giá của Super EZ Tour.

## 4. Demo và Product ID

- Product ID `d0accea5-0e38-46b6-bae3-53205d61f02c`. Slug `acc-audit-01-hyatt-regency-danang`.
- [Mở Draft Hyatt Regency Danang trên Admin localhost](http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c). Dùng phiên Admin localhost đã cấp. Nếu đăng nhập đưa về Dashboard, mở lại URL trên.
- Tại tab 03, mở **Phòng Twin hướng biển** để xem ảnh minh họa, tiện nghi phòng và trạng thái nổi bật. Mở một **Family Suite 2 phòng ngủ** để xem cấu hình King và hai Twin. Tại tab 08, kiểm tra Marketplace và dùng **Xem trước** trên header. Giữ hồ sơ ở trạng thái **Nháp**.
- Để kiểm tra phạm vi prototype, tạo một tiện ích hoặc gói giá có tên đánh dấu thử trong tab 04/05, chuyển tab rồi reload. Dữ liệu phiên biến mất. Để tái hiện lỗi cover, dùng **bản sao tạm** của hạng phòng có ảnh và làm theo mục 9. Xóa bản sao qua UI nếu đã lưu để giữ nguyên bộ hồ sơ kiểm thử.

## 5. Số liệu đã nhập

| Nhóm | Dữ liệu đã lưu và kiểm tra sau reload |
|---|---|
| Hồ sơ | 1 Draft, 2 ngôn ngữ, 3 highlight song ngữ, Đà Nẵng, Resort, hạng 5 sao theo Traveloka, địa chỉ và khu vực |
| Phòng | 22 hạng, 22 mã bắt đầu bằng `AUD-`. Một bản sao đã lưu rồi xóa qua UI, còn đúng 22 sau reload. |
| Media | 7 ảnh gallery cấp cơ sở, 1 cover lấy từ gallery, 1 video WebM. 1 hạng OVT có ảnh gallery và cover. Media gồm các thẻ màu tự tạo ghi rõ đây là ảnh/video kiểm thử, không mô phỏng ảnh thật của resort. |
| Chính sách | 2 mục chính sách và 4 FAQ song ngữ, 2 giờ riêng và ghi chú trẻ em, giường phụ, hủy theo hai ngôn ngữ |
| Nhà cung cấp | Tên khách sạn dùng làm nhãn liên hệ, tổng đài công khai và ghi chú `NOT_VERIFIED` cho hợp đồng. Email Reservation để trống. |
| Website | Marketplace đã lưu, `draft`, `closed`. Có modal xem nhanh. Public Catalog trả 404 cho slug mới. |
| Giá & tiện ích | 2 kịch bản gói giá thử qua các phiên, 1 quy tắc mùa và 1 phụ thu theo tuổi trong kịch bản simulator, 10 tiện ích khác nhau và 1 lượt nhập trùng. Các mục này chỉ xuất hiện trong phiên và không để lại bản ghi cấu hình thật. |

## 6. Kiểm thử tám tab và vòng đời

| Tab | Thao tác quan sát được | Kết quả |
|---|---|---|
| 01 · Thông tin & phân loại | Tạo từ danh sách, điền slug/điểm đến, resort, số sao, địa chỉ/khu vực, tên, tóm tắt, rich text, 3 highlight KO/VI. Sau đó sửa khu vực, bấm quay lại và chọn ở lại. | **PASS với phần đã triển khai.** Lưu 201, các trường mở rộng khớp dữ liệu đọc lại. Cảnh báo có thay đổi chưa lưu hiện đúng. Tọa độ 91/108 bị từ chối 422, không lưu giá trị thử. |
| 02 · Hình ảnh & Video | Tải bảy ảnh, sửa alt KO/VI, kéo đổi thứ tự, chọn cover, thay ảnh, thêm rồi gỡ một ảnh tạm, tải WebM. | **PASS theo hành vi kiểm tra.** Chrome đọc lại 7 ảnh, 1 video và có cover cấp cơ sở; cover cuối có trong gallery theo API. Chưa xác minh phát hết video và gắn phân loại ngữ nghĩa cho từng ảnh qua trường cấu trúc. |
| 03 · Hạng phòng | Tạo 22 hạng qua drawer. Bấm Lưu hạng phòng khi tên trống, kiểm tra lỗi tại drawer. Sửa OVT, thêm tiện nghi bồn tắm, gắn ảnh, đánh dấu nổi bật, thay cover, nhân bản và xóa bản sao. | **PARTIAL.** Tạo/sửa/nhân bản/xóa qua hai lớp lưu và reload đạt. Cover mất sau khi thay ảnh đang dùng, đã chọn lại để bàn giao. Không có nhóm giường thay thế theo điều kiện hoặc cấp từng phòng ngủ. |
| 04 · Bảng giá & phụ thu | Lưu gói giá thử KO/VI, thử VND và KRW, giá nhập/giá bán trực tiếp, thời hạn, bữa ăn, lịch mùa, phụ thu trẻ 6–11, simulator 2 đêm và đổi tiền hiển thị. Thiếu tên gói hiện validation. | **PROTOTYPE.** Gói giá không tồn tại sau reload. Simulator áp phụ thu 2 đêm cho quy tắc chỉ hiệu lực 1 đêm. Chưa xác minh tax/fee production, không có giá hợp đồng. |
| 05 · Tiện ích & dịch vụ | Dùng drawer nhập/nhóm 10 tiện ích, kiểm tra 4 điều kiện sử dụng; nhập trùng một tên. Kiểm tra tìm tiện nghi phòng tại drawer. | **PARTIAL.** Điều kiện và nhóm thuận thao tác. Hai mục cùng tên được tạo, nút lưu hồ sơ không bật, toàn bộ mục riêng biến mất sau reload. Room amenity của OVT là luồng khác và có lưu. |
| 06 · Chính sách & FAQ | Nhập giờ, ghi chú hủy/trẻ/giường phụ, mục có tiêu đề và nội dung KO/VI, FAQ; reload kiểm tra. | **PASS** phần lưu đã hỗ trợ. Thiếu cấp và luật ưu tiên policy hồ sơ, phòng và Rate Plan. No-show, đặt cọc và giấy tờ theo hợp đồng chưa xác minh. |
| 07 · Nhà cung cấp | Lưu tên, tổng đài công khai, ghi chú `NOT_VERIFIED`, reload kiểm tra. | **PASS** cho dữ liệu nội bộ đã nhập và xác thực truy cập Draft. Chưa nghiệm thu phân quyền từng trường trong sản phẩm published. Email Reservation, hợp đồng, điều khoản thanh toán, hoa hồng và NET để trống/chưa xác minh. |
| 08 · Hiển thị website | Chọn Marketplace, lưu, mở lại; thấy Draft và modal preview dùng tên/tóm tắt/cover cơ sở. Kiểm tra API public với slug Draft và Admin GET ẩn danh. | **PARTIAL.** Marketplace lưu, Draft public 404 và Admin GET 401 khi ẩn danh. Preview hiện là modal tóm tắt, chưa cho nghiệm thu PDP KO/VI đầy đủ với phòng, chính sách và quyền lợi. Điều khiển rank/nổi bật ở cấp sản phẩm chưa thấy trong tab. |

Thoát hồ sơ → vào danh sách → mở lại đạt. Chrome gửi wheel hai chiều lặp lại ở 8/8 tab, tại 1440×550 và 390×550. Chiều cao đo trong lượt này giữ 121 px ở desktop, khoảng 240,28 px ở mobile. Header desktop bám khi cuộn, mobile cuộn cùng nội dung theo layout hiện hành. Drawer và modal mở/đóng được trong luồng thao tác. Không đo hình ảnh theo frame cho mọi biến thể trình duyệt.

## 7. Ma trận trường dữ liệu

| Dữ liệu | Đã nhập, thiếu hoặc chưa xác minh |
|---|---|
| Hồ sơ và địa chỉ | Đã nhập tên VI/KO, slug, địa điểm, loại, sao, khu vực, địa chỉ, mô tả ngắn/dài, highlights. Hyatt Regency và đối tượng khách chỉ có trong nội dung biên tập, chưa có trường thương hiệu/segment riêng. Tổng đài ở tab Nhà cung cấp. Tọa độ trống. |
| Media | Nhóm tổng quan, ngoại thất, sảnh, hồ bơi, nhà hàng, tiện ích và phòng được phân biệt bằng tên tệp kiểm thử. Đã nhập alt song ngữ cho một ảnh, kiểm tra cover và thứ tự. Chưa có taxonomy ảnh theo khu vực/khả năng tái sử dụng thương mại đã xác minh. 21 hạng còn lại không có ảnh. |
| 22 hạng | 7 phòng tiêu chuẩn/hướng biển/Club/vườn ở 40 m²; 6 Residence gồm 1–3 phòng ngủ, bản hướng vườn và biển; 2 Regency Suite ở 80 m²; 2 Family Suite ở 120 m²; 1 Regency Executive 124 m², 1 Executive 2 phòng ngủ 160 m², 1 Panorama 168 m² và 2 villa hồ bơi 307 m². Đã nhập tên, mã nội bộ, loại, diện tích, hướng, mô tả, giường, sức chứa và ghi chú giường phụ KO/VI. |
| Trường phòng cần dùng thận trọng | Với diện tích dạng khoảng, lấy đầu dưới cho trường số và ghi đủ khoảng trong mô tả. Giường của residence và sức chứa Suite/Residence/Villa là giá trị thử được ghi trong mô tả; chưa có xác nhận khả năng bán. Bảy phòng cơ bản dùng profile thử 2 người lớn + 1 trẻ theo sức chứa tiêu chuẩn Hyatt, không coi đây là giới hạn hợp đồng. Sofa theo yêu cầu và phòng thông nhau được giữ trong mô tả/ghi chú. Phòng tắm có checklist, đã kiểm một hạng, chưa rà từng phòng tắm hoặc bộ tiện nghi riêng cho toàn bộ 22 hạng. |
| Tiện ích cấp cơ sở | Đã nhập thử hồ bơi, Wi-Fi, buffet, VIE Spa, Camp Hyatt, đưa đón, tiếp cận, Vive Océane, Xanh House, phòng tập. Không lưu lại qua reload. Tiếng Hàn tại quầy chưa xác minh, FAQ ghi cần hỏi trước. Điều kiện một số hoạt động gia đình theo lịch và độ tuổi, chưa thể biểu diễn đầy đủ qua miễn phí/trả phí/theo gói/theo yêu cầu. |
| Chính sách | Có giờ chính, trẻ em, giường phụ, hủy, hút thuốc/thú cưng, FAQ tiếp cận, đưa đón và ngôn ngữ. Cơ sở công bố giá trả phòng muộn theo giá phòng công khai. Thời hạn hoàn/hủy, no-show, điều kiện đặt cọc/ID cần đối tác xác nhận cho gói cụ thể. Expedia chỉ là bằng chứng có thể yêu cầu giấy tờ và khoản bảo đảm. |
| Giá và hợp đồng | Dùng giá thử KRW/VND, gói thử và ngày thử để kiểm tra. `NOT_VERIFIED` cho NET, hoa hồng, chiết khấu, thuế, tiền đặt cọc, đối soát, điều khoản allotment, pháp nhân ký và người phụ trách. Không dùng giá công khai của Expedia/Trip làm giá vốn hoặc giá báo khách. |
| Hiển thị | Đã lưu Marketplace, ảnh cover cơ sở, KO/VI và một room featured. Tab Website có 3 placement boolean. Chưa thấy rank/featured cấp sản phẩm, xem trước đầy đủ từng locale và riêng tư theo phiên. |

## 8. Ma trận đối chiếu nền tảng

| Nhóm nghiệp vụ | Quan sát đối chiếu | Super EZ Tour |
|---|---|---|
| Cơ sở, địa chỉ, tiếp cận | Hyatt mô tả đường tiếp cận và kích thước lối vào một số phòng. Traveloka/Trip hỗ trợ định vị và thông tin nhà ở. | Giữ dữ liệu cơ sở dùng chung. Cần tách vị trí hành chính, khu vực du lịch, tiện nghi tiếp cận theo cấp và trạng thái xác minh để tư vấn khách cần hỗ trợ. |
| Room type, occupancy, nối phòng | Hyatt liệt kê family suite gồm King nối Twin, và residence với diện tích dạng khoảng. Booking.com tách room capacity với số khách và tuổi trong truy vấn. | Hiện biểu diễn được cộng giường trong cùng unit. Cần hỗ trợ phòng ngủ/nhóm giường, tổ hợp hoặc yêu cầu thay thế, và giới hạn theo độ tuổi. Tránh nhân bản hạng phòng chỉ để đổi bữa sáng hoặc hoàn hủy. |
| Giá, hủy, bữa ăn và thuế | Booking.com room-rate liên kết phòng, gói và điều kiện; Expedia Connectivity phân biệt bán gross, NET và giá theo số khách. Hyatt tách quyền lợi Club và buffet nhà hàng. | Dùng bảng giá có cấp hợp đồng → gói → ngày/occupancy. Cần điều kiện hiệu lực, ưu tiên và ghi vết nguồn/thuế/tỷ giá để ra báo giá tư vấn. Tách phí theo đêm, lần lưu trú, khách và phòng. Không cần room inventory realtime để chạy quote-only. |
| Tiện ích và nội dung | Expedia tách tiện ích cơ sở khỏi room amenities. Hyatt dùng lịch, nhóm khách và điều kiện cho pool, lounge, bữa sáng và xe. | Tab 05 là nơi phù hợp để chọn tiện ích cơ sở, privacy và điều kiện chuẩn. Chi tiết room trong tab 03. Rate Plan chỉ tham chiếu quyền lợi đã định nghĩa; tránh tự nhập lại bữa sáng, spa, xe giữa các cấp. |
| Media và phân phối | Các OTA trình bày ảnh theo cơ sở và từng phòng, ảnh khai thác thương mại thuộc quyền riêng của chủ sở hữu. | Tái sử dụng Media Library với quyền sử dụng, loại ảnh, alt từng locale và thứ tự theo bề mặt. Preview phải thấy đúng projection dành cho khách mà vẫn giữ Draft. |
| Tín hiệu OTA | Listing Trip.com/Expedia có giá động và tín hiệu phổ biến của kênh. Agoda chưa đọc được nội dung trong lượt audit. | Bỏ badge khan hiếm, giá thành viên OTA, review đồng bộ và flow checkout OTA khỏi V1. Dùng điểm mạnh biên tập theo nhu cầu khách Hàn, báo giá phối hợp lưu trú–xe–tour. |

## 9. Lỗi và bằng chứng

| ID / phân loại | Cách tái hiện và thực tế | Ảnh hưởng, mốc |
|---|---|---|
| B01 · BUG · P1 | Hạng OVT → mở drawer → Hình ảnh & Video → thay ảnh trên tile đang có badge đại diện → chọn ảnh khác → **Lưu hạng phòng** → **Lưu thay đổi** → reload. PATCH 200. Trước có cover, sau không có, trong khi tile đã đổi ảnh. Chọn lại ảnh mới làm cover rồi lưu đã phục hồi Draft. Nhánh `replace-image` đổi gallery nhưng không đổi lựa chọn cover. Serializer room tìm cover từ gallery bằng URL. [Media workspace](../../../apps/admin/src/features/products/accommodation/AccommodationMediaWorkspace.tsx) · [Workspace](../../../apps/admin/src/features/products/accommodation/AccommodationWorkspace.tsx) | Card phòng mất ảnh dù nhân viên vừa thay ảnh thành công. Wave 01 cần retest cả thay ảnh thường và thay cover. |
| B02 · IMPROVE/MISSING · P1 | Tab 05 → thêm `Hồ bơi Hyatt · AUDIT` hai lần → thấy 2 mục cùng tên → header vẫn disable Lưu → reload → cả 2 biến mất. Quan sát thêm nhãn mẫu concierge hỗ trợ tiếng Hàn xuất hiện khi mở hồ sơ mới, trong khi nguồn Hyatt chỉ xác nhận EN/VI. Tab 05 khởi tạo state từ danh sách mẫu. [Amenities workspace](../../../apps/admin/src/features/products/accommodation/amenities/AccommodationAmenitiesWorkspace.tsx) · [Workspace](../../../apps/admin/src/features/products/accommodation/AccommodationWorkspace.tsx) | Người nhập dễ tưởng đã ghi dữ liệu thật hoặc sao chép cam kết dịch vụ sai. Wave 01 cần lưu thật hoặc đánh dấu rõ/dọn preselection và chốt nếu loại khỏi nghiệm thu. |
| B03 · BUG/WAVE_02 · P1 | Pricing → gói thử KRW, mùa 10–11/12/2026 giá 130.000 mỗi đêm, phụ thu trẻ 6–11 giá 10.000/đêm chỉ hiệu lực 10/12. Simulator 10–12/12, 1 trẻ 8 tuổi: hai dòng cơ bản đúng theo mùa, dòng phụ thu hiển thị `1 TE × 2N = 20.000 ₩`; theo quy tắc thử chỉ 10.000 ₩. Logic kiểm tra giao kỳ nhưng nhân toàn bộ số đêm. Các rule demo khác có thể cũng ảnh hưởng tổng, vì vậy dùng dòng phụ thu riêng làm bằng chứng. [Pricing model](../../../apps/admin/src/features/products/accommodation/pricing/pricingModel.ts) | Có thể báo thừa giá khi lưu trú qua ranh giới hiệu lực. Đưa vào gate Pricing Wave 02, không dùng simulator prototype để báo giá. |
| B04 · IMPROVE · P2 | Tabs 01 và 07 hiển thị thông điệp chờ API, nhưng địa chỉ/khu vực và ghi chú nhà cung cấp tồn tại sau reload, khớp GET/DB. [Workspace](../../../apps/admin/src/features/products/accommodation/AccommodationWorkspace.tsx) · [Modules](../../../apps/admin/src/features/products/accommodation/AccommodationModules.tsx) | Nhân viên có thể bỏ qua trường đã lưu được. Wave 01 sửa nội dung hướng dẫn theo từng trường. |
| B05 · IMPROVE · P2 | Xóa phòng tự tạo được xác nhận bằng modal “Xóa hạng phòng minh họa?”. Modal nêu đúng phòng; sau xác nhận và lưu, bản sao bị xóa và danh sách còn đúng 22. [Rooms manager](../../../apps/admin/src/features/products/accommodation/AccommodationRoomsManager.tsx) | Wording mơ hồ khi vận hành dữ liệu thật. Điều chỉnh khi xử lý các trạng thái drawer trong Wave 01. |

## 10. UX và hiệu quả vận hành

- Tám tab bao phủ đúng các bước nhập liệu. Danh sách phòng tách khỏi drawer giúp tập trung nhập một hạng. Kiểm tra tên trống ngay tại drawer có ích. Cảnh báo rời hồ sơ khi chưa lưu giữ được trạng thái đang sửa.
- Luồng có hai cấp lưu ở phòng và một số modal media. Audit 22 hạng dùng 22 lần áp dụng drawer, 22 lần chuyển ngôn ngữ và bốn lần lưu hồ sơ theo lô, bên cạnh thao tác điền trường. Vòng nhập tự động Chrome mất khoảng 11 giây gồm đăng nhập, bốn PATCH và reload. Pha media khoảng 7 giây; pha chính sách và nhà cung cấp đầu tiên khoảng 4 giây. Đây là thời gian chạy tự động trên localhost. Chưa có đo thời gian thao tác của nhân viên hay tính thời gian nghiên cứu/dịch.
- Chuẩn hóa điều kiện giường phụ và tiện nghi đã có giá trị chung sẽ giảm 22 lần nhập cùng ghi chú. Cần copy theo nhóm kèm xem diff, tìm/lọc bằng mã và thông báo vừa áp dụng cục bộ hay đã ghi server. Tên khách sạn VI tại phần định danh và tên sản phẩm VI trong editor cùng dùng một state, nên cần hợp nhất điều khiển hoặc giải thích đồng bộ.
- Giới hạn API hiện tại là 50 hạng mỗi cơ sở. PATCH gửi toàn bộ tập phòng khi có thay đổi. Chrome kiểm ở 22; quản lý hàng trăm phòng cần phân trang, lưu từng phòng hoặc theo lô, định danh ổn định, kiểm tra revision riêng, và kịch bản chỉnh đồng thời. [Accommodation API](../../../apps/api/src/modules/admin/accommodation.ts) · [Workspace](../../../apps/admin/src/features/products/accommodation/AccommodationWorkspace.tsx)

## 11. Cấu trúc dữ liệu và tích hợp

Đối chiếu chính bản ghi do trang Admin tải qua `GET /api/v1/admin/catalog/drafts/:id` với truy vấn **BEGIN READ ONLY** trên PostgreSQL development cổng 55431. So khớp ID/slug, tên và mô tả ngắn/dài VI/KO, revision 21, trạng thái, cover, profile JSON, thứ tự và chi tiết phòng, số lượng media/content và Marketplace. Các trường nội bộ có trong Admin; truy cập không xác thực trả 401, slug Draft public trả 404. Không công khai hồ sơ để kiểm chứng projection của sản phẩm mới. [Admin route](../../../apps/admin/src/features/products/ProductEditor.tsx) · [Schema và bảng lưu trú](../../../apps/api/migrations/026_accommodation_admin_foundation.sql)

| Nơi sử dụng | Hiện trạng và dữ liệu cần |
|---|---|
| Customer Website | Có thể dùng tên/tóm tắt/ảnh và một phần nội dung song ngữ. Cần projection lưu trú riêng cho phòng, tiện ích, chính sách đã xác minh, vị trí và trạng thái. Định nghĩa rõ quyền xem draft preview và đưa contract/NET ra khỏi projection. |
| Trip Builder | ID cơ sở/hạng phòng dùng làm liên kết. Cần lựa chọn ngày đến/đi, số phòng, số người và tuổi, yêu cầu tiếp cận/giường, snapshot và trạng thái cần báo giá. Tránh coi occupancy thử là điều kiện bán. |
| Consultation | Có dữ liệu mô tả để điều hành tư vấn thủ công. Cần gói có hiệu lực, tổng tiền–thuế–phụ thu, currency, timestamp và khoảng hiệu lực, hoặc lý do chưa thể báo giá. Lưu nguyên lựa chọn khách và điều kiện tại thời điểm gửi. |
| CRM | Liên kết report/snapshot với cơ sở, hạng, phiên bản gói nếu có, người phụ trách nội bộ và tình trạng xác nhận đối tác. Lưu người liên hệ và điều kiện thương mại theo quyền. Không nhúng dữ liệu nhà cung cấp vào payload gửi khách. |

## 12. Đề xuất và mức ưu tiên

P0 là điều kiện chặn công khai do rủi ro giá sai hoặc lộ thông tin. P1 ảnh hưởng luồng nhập liệu/nghiệm thu chính. P2 cải thiện hiệu suất và cấu trúc. P3 dùng khi mở rộng đã có nhu cầu.

| Phân loại / ưu tiên | Đề xuất, bằng chứng, phạm vi |
|---|---|
| KEEP · P2 | Giữ 8 tab, hồ sơ Draft và luồng review. Audit đã nhập một cơ sở phức tạp qua đúng nhóm nghiệp vụ. Giữ draft/public tách bằng API; giữ nội dung KO/VI và thư viện ảnh dùng chung. |
| BUG · P1 | Xử lý B01 theo asset ID ổn định, theo dõi cả lựa chọn cover và biến thể ảnh. Phạm vi Room Media → Catalog draft → card phòng. |
| MISSING · P1 | Xử lý B02 cho tiện ích cấp cơ sở. Lưu cấu hình thật hoặc làm rõ phạm vi prototype và bỏ lựa chọn dữ liệu mẫu trên hồ sơ thật. Thêm kiểm soát tên chuẩn trùng và locale. |
| REDUNDANT · P2 | Tách một nguồn thật cho tên VI và nội dung cùng nghĩa. Đặt thời gian và quy định chung ở cơ sở, sức chứa ở phòng, và hoàn hủy/bữa ăn theo gói. FAQ tham chiếu hoặc trình bày lại theo luồng đọc, tránh một nguồn cập nhật mà nguồn kia còn cũ. |
| IMPROVE · P2 | Đổi diện tích thành giá trị đơn hoặc khoảng; cấp thêm cấu trúc bedroom + beds, loại sofa/giường phụ và điều kiện theo yêu cầu. Hyatt Residence và Family Suite cần biểu diễn khác nhau. Phạm vi Room Manager/schema/API sau khi Owner duyệt. |
| IMPROVE · P2 | Bổ sung mã nhà cung cấp dùng chung, liên hệ đối tác tách bộ phận/tên/điện thoại/email và trạng thái xác minh. V1 giữ ghi chú nội bộ khi chưa có contract. Thu hẹp duplicate giữa tổng đài công khai và liên hệ Supplier. |
| NEEDS_OWNER_DECISION · P1 | Owner quyết định Wave 01 là catalog nội dung Draft hay cần tiện ích lưu thật và preview PDP đầy đủ. Hiện tab Website có preview tóm tắt; tab 05 mất thay đổi sau reload. Quyết định ảnh hưởng trực tiếp tiêu chí nghiệm thu. |
| WAVE_02 · P0 trước báo giá tự động | Thiết kế Rate Plan có version, tax/service fees, currency, hiệu lực theo đêm, NET/gross, bữa ăn và hủy. B03 chứng minh cần test ranh giới ngày và giới hạn theo tuổi. Giá công khai không nhập vào NET. |
| WAVE_03 · P0 trước công khai mới | Kiểm tra allowlist projection công khai với bộ test chứa dữ liệu nội bộ được đánh dấu, dùng bản thử theo quyền. Tiếp đến preview KO/VI, thứ tự/featured theo placement và liên kết Trip Builder. Bằng chứng hiện chỉ có draft isolation cho hồ sơ audit. |
| WAVE_04 · P2/P3 | Nhiều cơ sở và hàng trăm phòng cần thao tác hàng loạt có preview/revision, thư viện điều kiện chung, snapshot Consultation/CRM và quy trình xác nhận nhà cung cấp. Phạm vi chia theo ownership Admin/Web và nhu cầu vận hành thực tế. |
| OUT_OF_SCOPE · P3 | Channel manager, đồng bộ tồn phòng realtime, đặt chỗ/thanh toán tích hợp, giá thành viên OTA, review và badge khan hiếm. Các kinh nghiệm từ OTA có ích cho cấu trúc dữ liệu, nhưng những luồng này không phục vụ gate catalog Draft hay báo giá tư vấn ở V1. |

## 13. Điều kiện xử lý trước Owner Acceptance Wave 01

1. Sửa B01 và chạy replace → save → reload với cover cũ, cover mới, một ảnh và nhiều ảnh. Xác nhận cover decode và cùng asset với tile sau khi đọc API.
2. Chốt B02 với Owner. Nếu tab 05 thuộc dữ liệu thật Wave 01, cần kiểm tra lưu/reload, chống trùng và không tự gắn nhãn dịch vụ chưa xác minh. Nếu chỉ prototype, đánh dấu trực tiếp và đừng đưa lựa chọn mẫu vào ngữ cảnh hồ sơ thật.
3. Sửa wording B04/B05, ghi rõ hai lớp lưu và trạng thái bền vững theo tab. Duyệt lại preview KO/VI, checklist và draft isolation. Gate công khai thật cần kiểm tra projection dương ở bộ test riêng, ngoài sản phẩm này.
4. Owner xác nhận chỉ các trường và media đã xác minh mới dùng để công khai. Hồ sơ audit để xem tại local, dữ liệu sức chứa kiểm thử và media đánh dấu phải được nhận diện khi review.

## 14. Đề xuất theo Wave 02, 03 và 04

- **Wave 02** · Pricing và nhà cung cấp. Bắt đầu sau khi Owner chốt Wave 01. Chốt hợp đồng/gói/đêm, bảng giá cơ sở và mùa, occupancy và trẻ theo tuổi, quy tắc xung đột, thuế, quy đổi và hạn báo giá. Dùng ca B03 làm regression. Báo giá thủ công khi dữ liệu không đủ.
- **Wave 03** · Projection và Trip Builder. Cần preview bảo vệ theo phiên cho KO/VI, kiểm tra danh mục và thông tin nội bộ trước công khai, chọn hạng/ngày/khách, lưu định danh và dữ liệu hiển thị. Với quyền lợi Club và nhóm Family, dùng dữ liệu thực đã duyệt để xây filter và card phòng.
- **Wave 04** · Vận hành nhiều cơ sở, Consultation và CRM. Đưa quote snapshot có version vào hồ sơ tư vấn, nhà cung cấp và điều kiện báo giá vào quyền Admin phù hợp, hỗ trợ nhập theo mẫu và phát hiện trùng. Nghiệm thu bằng tác vụ thực của điều hành và đo thời gian thao tác.

## 15. Kết luận

**NOT_READY cho Owner Acceptance Wave 01.** Draft đã sẵn sàng để Owner xem trực tiếp tám tab và lặp lại các ca nêu trên. Kết quả giữ nguyên gate Wave 01 vì lỗi thay cover hạng phòng và quyết định về tiện ích/preview còn mở. Audit chỉ ghi qua Admin UI trên một hồ sơ mới, đọc đối chiếu một bản ghi development và cập nhật tài liệu. Không sửa source/schema/contracts, không cập nhật hồ sơ có sẵn, không triển khai Wave 02, không công khai hoặc giao dịch thực tế.


## 16. Bàn giao hiện trạng sau ACC-ADMIN-02 · 2026-12-05

Các mục 1–15 ghi lại kết quả nhập liệu và phát hiện tại thời điểm audit. Phần này cập nhật việc xử lý sau audit và mô tả hệ thống đang chạy. ACC-ADMIN-02 giữ **READY_FOR_OWNER_REVIEW**.

### 16.1 Thiếu sót đã xử lý và còn mở

| Đã xử lý | Còn mở |
|---|---|
| B01 giữ cover theo ID mục gallery khi thay asset. Chrome xác nhận lưu và reload, sau đó phục hồi asset gốc. | Public Catalog chưa có Accommodation Projection mở rộng và chưa cho phép ảnh chỉ được tham chiếu trong gallery hạng phòng qua endpoint media công khai. Cần chốt điều kiện published/visible và renderer cùng WEB_AGENT. |
| B02 tiện ích cơ sở lưu bền vững theo hồ sơ. Có nhóm, điều kiện, KO/VI, sắp xếp, xóa và chống trùng ở UI/API. Hồ sơ mới có danh sách rỗng. | Địa chỉ và khu vực vẫn là chuỗi đơn. Sức chứa/tuổi ở cấp hạng phòng. Chưa có phân bổ khách theo từng phòng ngủ. |
| B04/B05 wording phân biệt áp dụng trong drawer với lưu server. Bổ sung loại đơn vị, nhiều phòng ngủ, cấu hình giường thay thế, diện tích dạng khoảng, khoảng tuổi và kế thừa giường phụ. | B03, Rate Plan, mùa, phụ thu, giá vốn có cấu trúc và pricing quote chờ Wave 02. Protected Preview hiện trả `QUOTE_REQUIRED`. |
| Protected Preview VI/KO đọc projection allowlist, bảo vệ theo quyền Admin. Draft vẫn không xuất hiện qua slug công khai. | Chưa có Customer renderer dùng chung, chưa có lead snapshot Accommodation hoặc cấu hình thứ tự/nổi bật sản phẩm theo placement. Hợp đồng, NET, hoa hồng, quyền media thực và giới hạn bán theo hạng vẫn cần xác minh. |

[Báo cáo xử lý ACC-ADMIN-02](ACC-ADMIN-02_ACCOMMODATION_FOUNDATION_REPORT.md) · [ACC-WEB-SYNC-01](../web/ACC-WEB-SYNC-01_CUSTOMER_DATA_API_REQUIREMENTS.md)

### 16.2 Data Model và Database Schema đang dùng

| Cấp | Lưu trữ và dữ liệu |
|---|---|
| Sản phẩm | `superez_catalog.products` giữ UUID, slug, danh mục `accommodation`, điểm đến, tên/tóm tắt/giới thiệu KO/VI, trạng thái công khai/bán hàng, revision và cover. `product_content`, `product_media`, `product_placements` lần lượt lưu nội dung, media cấp sản phẩm và vị trí hiển thị. |
| Hồ sơ cơ sở | `superez_catalog.accommodation_profiles(product_id uuid PK/FK → products.id, profile jsonb NOT NULL)`. Profile giữ phân loại, hạng sao, địa chỉ/khu vực/tọa độ, giờ nhận/trả phòng, ghi chú trẻ em/giường phụ/hủy KO/VI, thông tin đối tác nội bộ và danh sách tiện ích. |
| Tiện ích | `profile.propertyAmenities[]` theo thứ tự mảng, tối đa 60. Các trường gồm `id, category, icon, nameVi, nameKo, noteVi, noteKo, condition, selected, featured, isCustom?`. Điều kiện gồm `free, paid, by-plan, on-request`. Tên mỗi locale được kiểm tra trùng sau chuẩn hóa. |
| Hạng phòng | `superez_catalog.accommodation_rooms(product_id uuid FK → accommodation_profiles.product_id, id uuid, position integer >= 0, details jsonb NOT NULL)`, PK kép `(product_id,id)`. Mỗi cơ sở tối đa 50 hạng qua API. Details giữ mã, tên/mô tả/hướng/highlight KO/VI, category, custom category, unit type, diện tích min/max, giới hạn sức chứa và tuổi, chính sách riêng, tiện nghi, media, cover ID/URL, trạng thái hiển thị, thứ tự và nổi bật. |
| Phòng ngủ và giường | `details.beds[]` là cấu hình chung tương thích dữ liệu cũ. `details.bedrooms[]` có ID, tên VI/KO và `configurations[].beds[]` với ID, loại và số lượng. Cấu hình đầu là mặc định, các cấu hình sau là lựa chọn thay thế. Giường phụ và sofa bed có thể biểu diễn trong cấu hình phòng ngủ. Sức chứa kiểm tra ở cấp hạng phòng. |
| Media phòng | `details.gallery[]` và `videos[]` giữ ID mục, asset ID hoặc URL, alt/caption KO/VI. `coverMediaId` tham chiếu mục gallery. `coverUrl` được chọn từ mục đó khi lưu. |
| Giá | Tab giá có prototype theo phiên. Wave 01 chưa có bảng lưu riêng cho Rate Plan, seasonal pricing và surcharge của Accommodation. Các cột giá tham chiếu Catalog dùng chung không tạo thành báo giá lưu trú theo đêm. |

Migration 026 tạo hai bảng Accommodation, kiểm tra các JSONB là object và bật RLS. Migration 027 bổ sung mảng tiện ích rỗng cho profile cũ và điền cover ID từ URL gallery đã lưu. Không đổi UUID hạng phòng. Ghi chú giường phụ của hạng được ưu tiên nếu có nội dung, nếu trống cả hai locale thì kế thừa cấp cơ sở. [Migration 026](../../../apps/api/migrations/026_accommodation_admin_foundation.sql) · [Migration 027](../../../apps/api/migrations/027_accommodation_wave01_metadata.sql) · [Schema và validation](../../../apps/api/src/modules/admin/accommodation.ts)

### 16.3 API Contract hiện tại

| Endpoint | Contract đang chạy |
|---|---|
| `GET /api/v1/admin/catalog/drafts?category=accommodation` | Danh sách draft có phân trang. |
| `GET /api/v1/admin/catalog/drafts/:productId` | Bản ghi Admin, gồm dữ liệu Catalog, `accommodation: {profile, rooms}` khi có hồ sơ mở rộng, media, content, placements, sales status và revision. |
| `POST /api/v1/admin/catalog/accommodation/drafts` | Tạo hồ sơ từ trường Catalog, `category: "accommodation"`, profile/hạng phòng và nội dung nếu có. Thành công 201. |
| `PATCH /api/v1/admin/catalog/accommodation/drafts/:productId` | Gửi trường Catalog bắt buộc và revision hiện tại. Nếu gửi `accommodation`, `rooms` là danh sách đầy đủ. ID phòng bị bỏ khỏi danh sách sẽ bị xóa. Thành công 200. Lỗi validation 422, revision cũ 409. Các thao tác ghi yêu cầu phiên Admin và CSRF. |
| `GET /api/v1/admin/catalog/accommodation/drafts/:productId/preview` | Admin-only, `no-store`, `noindex`. Trả định danh, revision, destination, tên/tóm tắt/giới thiệu KO/VI, cover, media, property, amenities, rooms và content. Trả 401 khi thiếu phiên, 403 khi thiếu quyền, 404 nếu hồ sơ không phù hợp hoặc đã archive. |
| `GET /api/v1/admin/catalog/media/:key` | Media dùng trong protected preview qua quyền Admin. Asset test của Hyatt không truy cập được qua URL media public. |
| `GET /api/v1/catalog/products`, `/products/:slug`, `/products/:slug/related` | Catalog công khai hiện hữu. Detail dùng projection Catalog chung, chưa có block Accommodation mở rộng. Hyatt vẫn trả 404. Related của protected preview hiện là mảng rỗng. |

Projection song ngữ dùng `{ko,vi}` cho nội dung đã bản địa hóa. Phòng có `area: {min,max}`, `capacity`, giường và cấu hình theo phòng ngủ, media, tiện nghi, policy và nguồn kế thừa giường phụ. Preview chỉ gửi tiện ích đã chọn và phòng draft/visible. Giá hiện trả `ratePlans: []` và `pricing: {status: "QUOTE_REQUIRED"}`. [Admin routes](../../../apps/api/src/modules/admin/routes.ts) · [Draft schemas và preview DTO](../../../apps/api/src/modules/admin/catalog-drafts.ts) · [Public routes](../../../apps/api/src/modules/catalog/routes.ts)

### 16.4 Trường Admin quản lý chưa có trong Customer Projection

So sánh dưới đây dùng **Customer Projection của protected preview**. Public Catalog hiện còn thiếu toàn bộ phần mở rộng chuyên biệt của Accommodation.

| Nhóm | Chưa cung cấp trong protected projection |
|---|---|
| Hồ sơ | `latitude`, `longitude`, các ID cũ `hotelAmenities`, `roomAmenities`. `district` và `address` có giá trị chuỗi đơn, chưa có bản dịch riêng theo locale. |
| Nội bộ | `supplierName`, `supplierContact`, `supplierEmail`, `internalCostNote` được loại khỏi projection. Giá nhập, lợi nhuận và điều khoản hợp đồng cũng nằm ngoài tập trường Customer. |
| Điều khiển phân phối | `publication`, `salesStatus`, `placements`, `updatedAt` và cờ lịch sử công khai của Admin không có trong preview DTO. Public Catalog chung có các trường phân phối riêng, ví dụ sales status và placements. |
| Tiện ích | `icon`, `isCustom`, cờ `selected` và các mục bỏ chọn. Projection dùng `selected` để lọc, vẫn trả `featured`. |
| Hạng phòng | `code`, `customCategory`, `status`, `displayOrder`, `ratePlanCount`, `coverMediaId` và ID từng giường. Projection dùng trạng thái/thứ tự để lọc và sắp xếp, trả cover URL. Room extra-bed note thô được thay bằng giá trị đã resolve và nguồn. |
| Media và nội dung | Asset ID, caption KO/VI và trường thao tác media chỉ dùng ở Admin. Media preview gồm ID mục, loại, URL và alt. Alt của cover ở cấp sản phẩm lấy từ tên sản phẩm. Content chỉ xuất `highlight/policy/faq`, chưa xuất `included/excluded`. |
| Pricing prototype | Rate Plan, lịch giá, phụ thu, simulator đang chỉnh trong phiên không được đưa vào projection. Cấu hình thương mại chính thức chưa có trong Wave 01. |

### 16.5 Localhost và đồng bộ Web

Ngày 2026-12-05 đã xác nhận Admin và API readiness trả 200, public slug Hyatt trả 404, preview ẩn danh trả 401. Đọc PostgreSQL trong giao dịch chỉ đọc xác nhận **revision 30, 22 hạng phòng, 1 tiện ích và `draft/closed`**. Giữ tiến trình localhost đang chạy.

- [Admin Hyatt Regency Danang](http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c)
- [Preview VI](http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c/preview?lang=vi) · [Preview KO](http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c/preview?lang=ko)

ACC-WEB-SYNC-01 đã xuất hiện trong Registry/Handoff ở trạng thái **READY_FOR_ADMIN_REVIEW**. Các điểm cần đồng bộ gồm DTO lồng `{ko,vi}` so với adapter Web đang dùng trường phẳng, ưu tiên cấu hình `bedrooms[]` và fallback `beds[]`, địa chỉ/khu vực song ngữ, điều kiện public cho phòng và media, cùng lead snapshot. Các đề xuất Web chưa trở thành contract đang chạy. Giữ gate Owner review trước khi thay đổi schema/API hoặc bắt đầu Wave 02. [Báo cáo WEB_AGENT](../web/ACC-WEB-SYNC-01_CUSTOMER_DATA_API_REQUIREMENTS.md)

