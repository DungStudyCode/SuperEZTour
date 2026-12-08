# DA-NANG · Catalog Demo Data Preparation

## Trạng thái

**DANANG_DEMO_DATA_IMPLEMENTED_AND_VERIFIED · 2026-12-08.** [Đà Nẵng trên 3443](https://localhost:3443/destinations/da-nang) hiển thị bộ demo qua phiên Admin. Shared Catalog có đủ 42 UUID thuộc 10 danh mục, gồm 13 mục hiện hữu và 29 hồ sơ Draft/Closed.

**DANANG_DEMO_DATA_READY_FOR_REVIEW** · 2026-12-08. Bộ duyệt gồm **42 sản phẩm** trên 10 danh mục, từ 13 UUID đang có trong Catalog local, 3 UUID Lưu trú synthetic trong hồ sơ HOLD và 26 đề xuất minh họa có UUID dành sẵn. Có 4 đề xuất bổ sung placement cho Tour riêng hiện hữu, đã tính trong 13 mục. Số 42 giả định PO chấp thuận dùng 3 hồ sơ HOLD trong bản cô lập và bản đọc đích có đủ 13 UUID hiện hữu. Nếu riêng nhóm HOLD bị loại, tổng còn 39.

[Manifest KO/VI, UUID, placements, highlights và đường dẫn ảnh](danang-catalog-demo/manifest.json) · [Registry](../../../.agents/ACTIVE_TASKS.md#danang_catalog_demo_data).

| Danh mục Catalog | Hiện thấy trên API | Dùng lại từ HOLD | Mẫu mới | Tổng |
|---|---:|---:|---:|---:|
| Tour riêng | 5 | 0 | 0 | 5 |
| Lưu trú | 1 | 3 | 0 | 4 |
| Xe riêng | 1 | 0 | 2 | 3 |
| Golf | 0 | 0 | 4 | 4 |
| Vé tham quan | 1 | 0 | 2 | 3 |
| Trải nghiệm | 2 | 0 | 8 | 10 |
| Ẩm thực | 1 | 0 | 2 | 3 |
| Du thuyền | 0 | 0 | 4 | 4 |
| Spa & Wellness | 1 | 0 | 2 | 3 |
| Hướng dẫn viên | 1 | 0 | 2 | 3 |
| **Tổng** | **13** | **3** | **26** | **42** |

Hai mục hiện hữu trong `experiences` là eSIM và Fast Track. Adapter hiện đưa cả hai vào Travel Essentials. Nhóm `experiences` mới gồm 4 tour trong ngày và 4 trải nghiệm bản địa. Các gói golf nhiều ngày trong Tour riêng tiếp tục dùng UUID và danh mục gốc.

## Kiểm kê section

| Section | Dữ liệu hiện tại và mục tiêu review |
|---|---|
| Hero, Discover | Dùng cấu hình nội dung và tài sản điểm đến. Nhu cầu Catalog là 0. |
| Accommodation | API featured trả Hyatt Published/Closed khi đọc local. Giữ UUID Hyatt và 3 ứng viên HOLD. Các thẻ biên tập có sẵn trong Showcase nằm ngoài số đếm. |
| Private Packages | API theo placement trả 1/5. Đề xuất bật placement `destination` cho 4 tour có sẵn qua phân phối website trong Admin, chỉ sau khi xác nhận revision và phạm vi xuất hiện. |
| Attractions | Bản đồ lấy POI từ cấu hình điểm đến. Vé thuộc Vouchers. Các ứng viên tour có thể dùng POI làm nội dung, geo mapping nằm ngoài batch. |
| Daily Tours | Hiện có 0 mục qua nhóm này. Mục tiêu 16, chia đều Daily Tour, Golf, Cruise, Local Experience. |
| Culinary | Nội dung phim ẩm thực từ cấu hình; các sản phẩm dùng Vouchers. |
| Vouchers | Hiện 3, mục tiêu 9, chia đều giữa vé lẻ/thẻ tham quan, ẩm thực và wellness. |
| Itinerary | Hành trình biên tập, không tính vào 42 sản phẩm. |
| Essentials | Hiện 4, mục tiêu 8 gồm 3 Xe riêng, 3 Hướng dẫn viên, eSIM và Fast Track. |
| Travel Journal | Nội dung biên tập của trang, không đếm như Catalog. |
| Customer Stories | Đang ẩn do mảng đánh giá đã xác minh rỗng. Tiếp tục giữ trạng thái đó. |
| Trip Builder, Travel Style, Footer và Quick Preview | Trip Builder và điều hướng phong cách tái sử dụng cấu hình hoặc mục Catalog theo luồng hiện hành. Drawer dùng dữ liệu của mục được chọn. Không tạo sản phẩm hoặc review riêng cho các phần này. |

[Trang Đà Nẵng](../../../apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx) · [Commerce Host](../../../apps/web/src/features/destinations/components/DaNang/Commerce/DaNangCommerceHost.jsx) · [Adapter](../../../apps/web/src/features/destinations/components/DaNang/Commerce/catalogApiAdapter.js) · [Accommodation Showcase](../../../apps/web/src/features/destinations/components/Accommodation3D/Accommodation3DScene.jsx).

## Danh sách trình PO

| Nhóm | Tên KO | Tên VI | Ảnh minh họa |
|---|---|---|---|
| Tour trong ngày | 손짜 반도 해안 데이투어 | Tour trong ngày ven bán đảo Sơn Trà | [Xem ảnh](danang-catalog-demo/media/day-tour.jpg) |
| Tour trong ngày | 껌레 마을 데이투어 | Tour trong ngày qua các làng Cẩm Lệ | [Xem ảnh](danang-catalog-demo/media/day-tour.jpg) |
| Tour trong ngày | 하이반 고개 전망 데이투어 | Tour trong ngày ngắm cảnh đèo Hải Vân | [Xem ảnh](danang-catalog-demo/media/day-tour.jpg) |
| Tour trong ngày | 오행산과 석공예 데이투어 | Tour trong ngày Ngũ Hành Sơn và làng đá | [Xem ảnh](danang-catalog-demo/media/day-tour.jpg) |
| Trải nghiệm bản địa | 미꽝 만들기 체험 | Trải nghiệm làm mì Quảng | [Xem ảnh](danang-catalog-demo/media/local.jpg) |
| Trải nghiệm bản địa | 베트남 핀 커피 체험 | Trải nghiệm pha cà phê phin | [Xem ảnh](danang-catalog-demo/media/local.jpg) |
| Trải nghiệm bản địa | 한시장 식재료 산책 | Dạo chợ Hàn tìm hiểu nguyên liệu | [Xem ảnh](danang-catalog-demo/media/local.jpg) |
| Trải nghiệm bản địa | 다낭 해변 스케치 | Trải nghiệm ký họa ven biển Đà Nẵng | [Xem ảnh](danang-catalog-demo/media/local.jpg) |
| Golf | 해안 링크스 라운드 | Vòng golf phong cách links ven biển | [Xem ảnh](danang-catalog-demo/media/golf.jpg) |
| Golf | 산기슭 골프 라운드 | Vòng golf địa hình chân núi | [Xem ảnh](danang-catalog-demo/media/golf.jpg) |
| Golf | 입문자 쇼트게임 세션 | Buổi golf short game cho người mới | [Xem ảnh](danang-catalog-demo/media/golf.jpg) |
| Golf | 스윙 연습 세션 | Buổi tập swing tại sân tập | [Xem ảnh](danang-catalog-demo/media/golf.jpg) |
| Du thuyền | 한강 노을 크루즈 | Du thuyền ngắm hoàng hôn sông Hàn | [Xem ảnh](danang-catalog-demo/media/cruise.jpg) |
| Du thuyền | 한강 다리 야경 크루즈 | Du thuyền ngắm cầu sông Hàn về đêm | [Xem ảnh](danang-catalog-demo/media/cruise.jpg) |
| Du thuyền | 손짜 연안 세일링 | Chuyến thuyền buồm ven Sơn Trà | [Xem ảnh](danang-catalog-demo/media/cruise.jpg) |
| Du thuyền | 다낭만 아침 크루즈 | Du thuyền buổi sáng trên vịnh Đà Nẵng | [Xem ảnh](danang-catalog-demo/media/cruise.jpg) |
| Vé tham quan | 참 조각 박물관 관람권 | Vé tham quan Bảo tàng Điêu khắc Chăm | [Xem ảnh](danang-catalog-demo/media/ticket.jpg) |
| Vé tham quan | 다낭 박물관 관람권 | Vé tham quan Bảo tàng Đà Nẵng | [Xem ảnh](danang-catalog-demo/media/ticket.jpg) |
| Ẩm thực | 중부 베트남 시식 코스 | Thực đơn thử món miền Trung | [Xem ảnh](danang-catalog-demo/media/dining.jpg) |
| Ẩm thực | 현지식 채식 점심 | Bữa trưa chay theo phong vị địa phương | [Xem ảnh](danang-catalog-demo/media/dining.jpg) |
| Spa & Wellness | 여행자 발 휴식 세션 | Buổi thư giãn bàn chân cho khách đi bộ | [Xem ảnh](danang-catalog-demo/media/wellness.jpg) |
| Spa & Wellness | 해변 스트레칭 세션 | Buổi giãn cơ ven biển | [Xem ảnh](danang-catalog-demo/media/wellness.jpg) |
| Xe riêng | 다낭 시내 맞춤 전용차 | Xe riêng theo lộ trình nội thành Đà Nẵng | [Xem ảnh](danang-catalog-demo/media/transport.jpg) |
| Xe riêng | 하이반 고개 전망 경유 전용차 | Xe riêng qua các điểm ngắm đèo Hải Vân | [Xem ảnh](danang-catalog-demo/media/transport.jpg) |
| Hướng dẫn viên | 박물관 문화 해설 가이드 | Hướng dẫn viên chuyên đề văn hóa bảo tàng | [Xem ảnh](danang-catalog-demo/media/guide.jpg) |
| Hướng dẫn viên | 길거리 음식 탐방 통역 가이드 | Hướng dẫn viên phiên dịch khám phá món đường phố | [Xem ảnh](danang-catalog-demo/media/guide.jpg) |
| Lưu trú · HOLD | 골든 리버 호텔 | Khách sạn Golden River | [Xem ảnh](danang-catalog-demo/media/stay.jpg) |
| Lưu trú · HOLD | 오션 펄 비치 리조트 | Khu nghỉ dưỡng biển Ocean Pearl | [Xem ảnh](danang-catalog-demo/media/stay.jpg) |
| Lưu trú · HOLD | 블루 오션 프라이빗 빌라 | Biệt thự riêng Blue Ocean | [Xem ảnh](danang-catalog-demo/media/stay.jpg) |

Bốn placement Tour riêng đề xuất dùng UUID hiện có trong manifest:

- `sig-tour-luxury-danang-poolvilla`
- `sig-tour-family-danang-banahills`
- `sig-tour-honeymoon-danang-hoian`
- `sig-tour-golf-danang-championship`

Ảnh JPEG là minh họa chủ đề nguyên gốc vẽ bằng hình học cho task này. Nguồn chỉ gồm hình khối và màu tự tạo, không lấy ảnh bên thứ ba, logo, ảnh tài sản của khách sạn hoặc hình nhận diện người. Mỗi ảnh được dùng chung trong nhóm tương ứng và có alt KO/VI. Các ảnh chỉ đặt trong gói duyệt, ngoài thư mục public của Customer. Với HOLD, ảnh thay thế này không làm thay đổi tình trạng quyền của ảnh, gallery phòng hoặc nội dung lịch sử. PO cần chốt phạm vi sử dụng 3 hồ sơ HOLD cho rehearsal trước khi đưa bất kỳ dữ liệu nguồn nào vào clone.

## Field mapping và handoff WEB_AGENT

| Dữ liệu duyệt | Shared Catalog và cách section đọc |
|---|---|
| `id`, `slug`, `category`, `destination` | Ánh xạ `products.id/slug/category_id/primary_destination_id`. Customer nối theo `id`, lọc `destinationIds`. Giữ UUID khi phát triển sau. Không thêm taxonomy `daily-tours`; slug `day-tour` của 4 mẫu `experiences` khớp phân loại hiện tại. `previewGroup` là trường duyệt, không ghi vào schema. |
| `nameKo/Vi`, `summaryKo/Vi`, `content` | Map tên và tóm tắt sang Admin KO/VI. Highlights vào `product_content(kind='highlight',position,title_ko,title_vi)`. Listing chỉ trả thông tin thẻ, chi tiết có `content`. Adapter hiện trả highlights rỗng. WEB_AGENT lấy phần highlights qua DTO chi tiết khi mở preview/PDP hoặc chốt một projection thẻ dùng chung nếu cần hiện sẵn. |
| `cover` | Map ảnh/alt vào Shared Media và cover theo cơ chế môi trường đích. Với mẫu minh họa, endpoint media public kiểm tham chiếu từ Published thực. Dùng media riêng trên origin demo cô lập hoặc media Admin có guard cho protected preview. Xác minh tải ảnh cả KO/VI trước nghiệm thu. |
| `placements.destination` | Chỉ đề xuất placement điểm đến. Tour riêng cập nhật theo editor hiện hữu và revision; giữ các kênh sẵn có. Lưu trú dùng featured placement, trạng thái Closed và Protected Preview. Các section commerce khác lọc theo destination + category/nhóm, hiện không dùng rank destination của các category ngoài Tour riêng trong request chính. |
| Trạng thái mẫu | `illustrative=true`, `sales_status=closed`, `price_mode=quote-only`, giá và đơn vị giá NULL. Không có rate plans, tee time, inventory, rating/review hoặc lịch bán. Bản review dùng nhãn **상품 예시 / Sản phẩm minh họa** và không tạo CTA bán/tư vấn/My Trip có thể gửi dữ liệu từ mẫu. |
| Admin cho hai danh mục đã có nghiệp vụ | Tour riêng giữ nguyên nội dung/itinerary/pricing, dùng Website Distribution để duyệt 4 placement. Lưu trú dùng profile, room collection và content theo editor hiện có trên UUID gốc; 3 hồ sơ HOLD ưu tiên Draft/Closed trong clone, cover gốc chưa rõ quyền không đi theo. Giữ Hyatt theo bản đích và chính sách phê duyệt hiện hữu. |

WEB_AGENT cần xác minh đường hiển thị trước khi nghiệm thu trang. Xe riêng hiện luôn nhận subtype `AIRPORT_TRANSFER`, nên hai hồ sơ xe theo lộ trình cần nhãn Xe riêng phù hợp. Sửa nhãn minh họa hiện có vốn nhắc đến “giá minh họa”, và bỏ giá/sao/vị trí suy diễn trên thẻ preview Lưu trú. Không dùng các sao mặc định hoặc vị trí Non Nước từ fallback của Showcase cho 3 hồ sơ. Các điểm trên là điều kiện nghiệm thu rendering, chưa có thay đổi source trong task dữ liệu.

[Admin Catalog schema và editor](../../../apps/api/src/modules/admin/catalog-drafts.ts) · [Field mapping Lưu trú](../../../packages/contracts/accommodation/v1/FIELD_MAPPING.md) · [Danh sách HOLD và điều kiện quyền ảnh](../../architecture/DATABASE_ARCHITECTURE.md).

## Preview cô lập và điều kiện cho phép

1. Sau khi PO duyệt danh sách, chạy trên DB Catalog theo cùng migrations, clone disposable đã qua `database-target-guard`, media và origin loopback riêng. Đối chiếu UUID, slug, tên KO/VI, profile, revision, hồ sơ HOLD và đồ thị media trước khi ghi. Nếu đích có bản ghi tương đương, ghép UUID đã có và cập nhật số đếm. Nếu revision, nguồn hoặc quyền lệch, cách ly mục và báo PO. Không dùng backup, hạ tầng hoặc release candidate của DATA-UNIFICATION-01 làm đích ghi.
2. Với 26 minh họa, dùng Catalog preview runner hiện có đã xác minh disposable target. Projection `preview_products` yêu cầu `published` trong **clone** để đọc được. Lưu `illustrative=true` và Closed. API preview là endpoint đọc không có session guard, vì vậy chỉ bật trên runtime demo cô lập, tuyệt đối không gắn ingress Customer dùng chung. Giữ flag tắt trên runtime thường. Không đồng nhất điều kiện env với chứng thực người dùng.
3. Customer hiện mặc định fail-closed đối với illustrative. Nếu cần demo cả section, WEB_AGENT gọi chế độ preview từ test harness nội bộ đã cô lập, cấp context tin cậy qua seam hiện có và lấy sản phẩm qua Shared Catalog API. Không lấy quyền từ query, cookie hoặc storage. Với Lưu trú thật/draft, dùng protected Admin preview theo từng UUID, kiểm tra session Admin và 404 trên public draft. 3 hồ sơ HOLD được nghiệm thu qua protected preview sau khi duyệt quyền; việc thêm nhiều draft vào Showcase đòi hỏi luồng bảo vệ tương ứng.
4. Kiểm flag bật/tắt bằng cùng UUID, KO/VI, ảnh, cả 4 bộ lọc và các request unauthorized. Mẫu phải vắng khỏi runtime thường, Marketplace công khai và public PDP. Kiểm tra mọi nút yêu cầu giao dịch phía Customer, và no-op khi chạy lại cùng manifest trên clone. `illustrative` bất biến theo trigger hiện có. Khi phát triển nghiệp vụ, bỏ clone sau demo và, chỉ khi được duyệt, dùng UUID đã dành sẵn để tạo bản nghiệp vụ trên baseline hợp lệ. Với sản phẩm tái sử dụng, dùng chính UUID đã tồn tại và bảo toàn lịch sử.
5. Approval cho buổi demo cô lập, ghi canonical và công khai là các quyết định riêng. Gói này chỉ để duyệt danh sách dữ liệu. Phần có giá thật, nguồn hàng, đối tác và khả dụng phải đi qua quy trình nghiệp vụ tương ứng sau đó.

[Catalog preview runner](../../../apps/api/tests/support/catalog-demo.ts) · [Catalog API](../../../apps/api/src/modules/catalog/routes.ts) · [Chính sách hiển thị](../../../apps/web/src/features/commerce/catalog/publicationPolicy.js) · [Quy tắc định danh](../../../apps/api/migrations/007_product_catalog.sql).

## Xác minh trước khi PO duyệt

- GET Catalog local với `destination=da-nang&limit=50` trả 13 UUID và `hasMore=false`. Query của Commerce Host trả 9, gồm 1/5 Tour riêng. Featured Lưu trú trả đúng UUID Hyatt. Inventory Admin ẩn danh trả 401. Số đếm 13 chỉ đại diện runtime local đã đọc. Ba UUID HOLD dựa trên biên bản lịch sử, chưa xác minh lại bằng phiên Admin trên đích.
- Manifest có 42 UUID và 42 slug phân biệt, đủ 10 danh mục, 29 hồ sơ đề xuất đủ KO/VI, highlight và tham chiếu ảnh hợp lệ, 10 JPEG đọc được. Mô phỏng DTO bằng adapter hiện hành xác nhận phân nhóm 5 Private Packages, 16 Daily Tours, 9 Vouchers và 8 Essentials. Mọi mẫu trong 4 slot này nhận `bookingMode=UNAVAILABLE`. 4 hồ sơ Lưu trú đi theo consumer riêng.
- Chưa import manifest, chạy browser demo end-to-end hoặc nghiệm thu flag bật/tắt. Các hồ sơ HOLD và placement cần kiểm trên inventory có xác thực. Không có thao tác ghi Catalog, DB, media runtime hay Customer source. Kết quả đã sẵn sàng cho PO duyệt đề xuất dữ liệu, không phải xác nhận trang demo đã hiển thị 42 mục.

## Triển khai theo phê duyệt PO

- Đã provision một DB disposable với migrations hiện có và kiểm role, DB OID, registration tại đầu giao dịch. 13 mục nền được sao từ **projection đọc local đã công khai trên dev gateway**, kiểm trùng UUID/slug với manifest. Các trường thương mại công khai đã có được giữ trong projection demo. Dữ liệu riêng Admin, hồ sơ giá nội bộ và lịch sử revision không được clone. Thử đọc bản sao offline của Local PostgreSQL bị lỗi checkpoint trên Windows. Đã xóa bản sao thử và dùng read API của dev gateway để giữ đúng 13 UUID quan sát được.
- Ba hồ sơ HOLD dùng lại UUID/slug theo chứng cứ lịch sử, với nội dung KO/VI và ảnh minh họa chủ đề trong manifest. Không mang theo gallery, hạng phòng, giá và sao từ hồ sơ cũ. 26 mẫu mới được nhập với UUID dành sẵn. 29 mục dùng `illustrative=true`, Closed, quote-only với giá NULL. Bốn Tour riêng bổ sung placement điểm đến trong DB demo. Chạy lại import xác minh các UUID và placement, trả về 0 ghi.
- Gateway demo HTTPS localhost:4343 phục vụ build Customer và Shared Catalog API loopback. HTTP ghi trả 405, các đường Admin/Lead không được nối. Media gốc của 13 mục đã có được đọc qua allowlist URL public quan sát được; 10 JPEG minh họa chỉ có trên demo. PDP mẫu dùng rendering nội dung và highlights chung, khóa panel cấu hình và CTA mobile. Thẻ Marketplace và Showcase gắn nhãn minh họa; Showcase bỏ sao và vị trí mặc định cho mẫu Lưu trú.
- API nghiệm thu **42 mục preview / 13 mục flag-off**, 29 PDP mẫu có UUID và highlight KO/VI đúng, 29 slug mẫu trả 404 với flag-off, 10 JPEG trả 200, featured Lưu trú 4 và Tour riêng placement 5. API typecheck đạt, 39/39 bài kiểm thử Customer đạt và build với `VITE_MARKETPLACE_ENABLED=true` đạt.
- Chrome duyệt Hero và các section lazy, thấy 5 Tour riêng, 16 thẻ Experience với đúng 4 mục ở mỗi bộ lọc, 3 tab Vouchers có 3 mục mỗi tab và Essentials có nội dung. Travel Journal giữ trạng thái ẩn theo guard biên tập hiện hành. Customer Stories vẫn ẩn vì chưa có review đã xác minh.
- Chrome Marketplace lọc Golf có 4 thẻ, ảnh hiển thị và nhãn minh họa. PDP Golf hiển thị đúng tên và highlight KO/VI, không render phần cấu hình hoặc CTA mobile. Showcase có đúng một Hyatt ở cả tên địa phương và bản Catalog, 3 hồ sơ HOLD hiển thị trong danh sách. Chọn Golden River hiện nhãn minh họa, mở được PDP, không hiện sao, giá và nút lưu hành trình.

## Runtime Correction và kế hoạch nhập Shared Catalog

- **Nơi lưu đã xác minh.** PostgreSQL disposable loopback `127.0.0.1:55432`, DB `superez_it_03_3b_e153777124462e8a`, OID `144405`, schema `superez_catalog`. Đối chiếu định danh/slug của đủ 42 mục với manifest. 13 mục nằm trong projection published và 29 trong projection preview. Database này có 0 hàng trong `media_assets`. 10 ảnh chủ đề nằm trong [thư mục media của gói duyệt](danang-catalog-demo/media/). Đường dẫn `/assets/danang-demo/` là ánh xạ file của runtime đã dừng. Các URL ảnh nghiệp vụ gốc được tham chiếu từ snapshot đọc, không phải media được nhập sang môi trường riêng.
- **Bảo toàn và dừng.** Sau khi đối chiếu 42 UUID, 10 file ảnh và đường đọc trên 3443, đã dừng listener 4343 và API phụ 4319, xác nhận hai cổng hết listener. Kiểm lại projection DB sau khi dừng, kết quả vẫn 13 + 29. Giữ DB, media và snapshot. Đã gỡ launcher HTTPS riêng và chế độ chạy API demo. [Runner nhập cũ chỉ dành cho dữ liệu disposable](../../../apps/api/tests/support/danang-catalog-demo.ts).
- **Đích trên 3443.** Customer route trả 200. Catalog công khai trả 13/13 UUID nền, không có trang kế. Cả 29 slug mẫu trả 404. Tour riêng lọc placement Đà Nẵng trả 1/5. Endpoint Admin inventory và Protected Preview hiện có trả 401 khi kiểm tra ẩn danh. Không suy ra từ public 404 rằng một UUID hoặc slug chưa tồn tại trong Draft, Archived hoặc HOLD của Shared Catalog.
- **Phạm vi của guard hiện tại.** Hai luồng Protected Preview đang dùng session Admin cho Tour riêng và Lưu trú. `readDraft` giới hạn hai danh mục đó và loại `illustrative=true`. Catalog preview cờ môi trường của runtime đã dừng là luồng đọc khác, không dùng cho đợt nhập. Cần chốt luồng chỉ đọc theo session/RBAC hiện hành ngay tại 3443 để preview 26 mục thuộc danh mục khác và các mục đã phân loại minh họa. Customer ở route nghiệm thu chỉ đọc projection được bảo vệ khi phiên được phép. Thiếu phiên, sai quyền hoặc lỗi tải preview thì giữ projection công khai hiện có. [Admin routes](../../../apps/api/src/modules/admin/routes.ts) · [Draft guards](../../../apps/api/src/modules/admin/catalog-drafts.ts).

### Batch đã chuẩn bị

1. Đối chiếu [manifest đã duyệt](danang-catalog-demo/manifest.json) với inventory có quyền theo UUID **và** slug, bao gồm trạng thái ẩn. 13 UUID nền thuộc nhóm giữ nguyên. Với 4 Tour riêng, chỉ cập nhật placement `destination` nếu revision và quyền đúng như preflight, giữ các placement khác. Xem trước ảnh hưởng công khai của placement trước khi ghi, vì Shared Catalog phục vụ nhiều origin.
2. Với 3 HOLD, tìm UUID gốc và đối chiếu revision, slug và đồ thị media. Nếu đích đã có, tái sử dụng UUID và giữ phân loại bất biến, dữ liệu nghiệp vụ, ảnh, lịch sử và quyền của bản gốc. Chỉ chiếu nội dung duyệt vào Protected Preview. Nếu đích thiếu, giữ UUID theo manifest để nhập Draft/Closed sau khi preflight xác nhận không xung đột. Mẫu mới dùng đúng 26 UUID đã duyệt, Draft/Closed, `illustrative=true`, `quote-only` và các trường giá NULL.
3. Sau khi có đường protected đọc đúng loại bản ghi, chuẩn bị 10 ảnh vào Shared Media Storage hiện hành bằng cơ chế media được phép, checksum theo file, alt KO/VI và đường đọc protected. Ánh xạ content, highlight và placement theo manifest. Không chép đường dẫn tĩnh cũ, không dùng ảnh lịch sử chưa có quyền và không nâng mẫu thành Published. Dùng actor thực và kiểm revision trong transaction. Giữ evidence của batch và phạm vi undo.
4. Nghiệm thu bằng cùng URL 3443 với phiên có quyền và phiên không quyền. Kiểm bốn nhóm trải nghiệm, KO/VI, ảnh, bài chi tiết và CTA không giao dịch. Sau đó kiểm public list, detail và media bằng negative cases trên route được phép. Chỉ triển khai batch khi các guard và dữ liệu đã được xác minh, với điều phối DATA-UNIFICATION-01 nếu cần thay đổi Shared API hoặc media. Lượt correction này chỉ đọc đích và dừng runtime cũ, không ghi Shared Catalog, không sửa ingress.

## Triển khai Protected Preview Shared API

- PO duyệt thao tác backup, batch Draft/Closed, placement và release dựa trên image Shared API đang chạy. Preflight canonical tìm được 13 UUID nền, không thấy UUID hoặc slug trùng của 29 hồ sơ bổ sung. Backup `danang-preview-HjQV1QNH` chứa Catalog dump và Shared Media tar, có kiểm TOC và SHA-256. Giữ lại backup và image trước release, G4 LOCKED.
- Shared API release `danang-protected-preview-20261208-release`. Image gốc `sha256:5f8916988bddb8a8bb0d5379691a0a4212a1a5eb246e4856e64160ccb787f6c5`, image mới `sha256:b3ecbeab2e33d8c4b3c8f6313076625862eee5af4e73445b8670682e1c78b3d0`. Một layer chứa hai module Admin routes và Catalog preview. Đã đối chiếu diff, layer, cấu hình image, cú pháp Node và helper trên container cô lập. Không đưa My Trip, migration 029 hoặc Accommodation Wave 02 vào release. `release.sh` nhận diện Shared Admin ingress khi bộ metadata tunnel legacy vắng, giữ nguyên compose và rollback về image gốc. ViVu trả 200 trước và sau, readiness qua 3443 trả 200.
- DDL tạo projection lọc đúng Draft/Closed, illustrative, nguồn duyệt và placement đích. Endpoint danh sách và chi tiết dùng session, Admin RBAC, origin 3443 do Shared Ingress xác thực, và no-store. Editor cùng hồ sơ hỗ trợ cập nhật nội dung KO/VI có CSRF, revision và audit, giữ trạng thái đóng. [Projection và editor DB](../../../apps/api/tests/support/danang-approved-preview.sql) · [Batch nhập](../../../apps/api/tests/support/danang-approved-import.sql).
- Rehearsal dùng transaction rollback trên DB disposable có sẵn. Kiểm 29 DTO, không vào public projection, bộ nhập đủ 29, editor tăng revision và từ chối revision cũ. API typecheck và 39/39 bài kiểm thử Customer đạt. Kiểm trực tiếp sau release: readiness 200, anonymous preview 401 với no-store, 13 UUID công khai giữ nguyên, 29 slug mẫu trả 404 trên public Catalog của 3443. Mẫu Golf và Lưu trú kiểm tra trên apex cũng trả 404.
- Lượt triển khai API ban đầu chưa ghi batch vì phiên trình duyệt điều khiển trả 401. Lượt nghiệm thu sau dùng Chrome giao diện người dùng có phiên Admin hợp lệ.

### Ghi canonical và nghiệm thu Chrome

- Đã tải 10 JPEG qua Shared Media bằng phiên Admin thật. Đối chiếu SHA-256 của cả 10 receipt và một actor Admin có phiên hoạt động, đuôi UUID `4be97d08`. Backup `danang-preview-HjQV1QNH` khớp checksum ngay trước apply. Transaction kiểm revision 13 mục nền và xung đột UUID/slug. Kết quả ghi 29 hồ sơ Draft/Closed và 4 placement Tour riêng, kèm audit actor.
- Chrome Admin đọc endpoint Protected Preview tại 3443 và đối chiếu đủ 29 UUID, tên KO/VI và URL cover protected với manifest. Đối chiếu hai projection canonical trả 42 UUID phân biệt thuộc 10 danh mục, gồm 13 public và 29 draft. Mỗi draft khớp category, tên, highlight KO/VI, ảnh protected và giá NULL.
- Trên trang Đà Nẵng trong Chrome, bộ lọc KO và VI đều hiện 16 trải nghiệm, chia 4 Tour trong ngày, 4 Golf, 4 Du thuyền và 4 Trải nghiệm bản địa. Các section còn lại xác nhận 4/4 Lưu trú, 5/5 Tour riêng, 8/8 Essentials và ba tab Vouchers có 3 mục mỗi tab. Chrome mở hồ sơ Golden River dưới đúng UUID có sẵn, kiểm tên VI và KO cùng nhãn minh họa và Closed.
- Public Catalog trả đúng 13 UUID nền trên cả 3443 và Production apex. Cả 29 slug minh họa trả 404 trên cả hai origin. Cả 10 hash ảnh minh họa trả 404 qua Production Public Media. Protected Preview trả 401 khi thiếu session. Runtime Local duy nhất là 3443. G4 giữ LOCKED.

## Media Quality Improvement

**40/42 cover đạt kiểm tra trong phạm vi hiện có.** Đã đổi 39 cover và giữ cover tour riêng Đà Nẵng – Hội An – Bà Nà Hills 1920×1080 đã được duyệt. Hai hồ sơ còn chờ ảnh đủ điều kiện.

- [Manifest đủ 42 hồ sơ](danang-catalog-demo/cover-v2-manifest.json) ghi UUID, cover cũ, hash ảnh mới, nguồn, tác giả, giấy phép, xử lý kích thước và hai lưu ý giữ ảnh. [34 tệp JPEG đưa vào Shared Media](danang-catalog-demo/cover-v2/) đều rộng tối thiểu 1600px. Ảnh CC có ghi công trong alt và metadata. Ảnh tạo sinh có nhãn minh họa KO/VI. Cover draft và public dùng tập hash khác nhau.
- Đã tải 34 ảnh bằng Admin Shared Media, kiểm SHA-256 cả original và display. Backup `danang-media-ZXamI06Z` kiểm checksum trước apply. [Transaction cover](../../../apps/api/tests/support/danang-cover-v2.sql) chạy rollback thử thành công rồi áp dụng cho 39 mục sau kiểm revision và actor. Các gallery nghiệp vụ giữ nguyên. Gallery Hyatt và cover hiện tại của Hyatt không bị sửa. Draft chỉ đổi liên kết cover placeholder trong hồ sơ, giữ asset cũ và giữ số lượng, ID, thứ tự media.
- Kiểm Chrome tại 3443 trên Daily Tours, Private Packages, Lưu trú, Vouchers, Essentials và Marketplace Cards. Essentials dùng bố cục text/icon có sẵn, ảnh cover của nhóm này được kiểm trên Marketplace hoặc Product Detail. Kiểm API tại 3443 và apex: đủ 13 UUID public cũ, 10 asset public mới trả đúng bytes, 29 slug draft và 24 hash cover draft trả 404. Protected Preview vẫn có 29 hồ sơ. Không đổi UUID, nội dung, trạng thái, giao diện hay runtime.
- **Hyatt Regency Danang Resort and Spa.** Shared Media khai 1600×1067 cho ảnh cover, nhưng bytes của display public đo được 301×226. Ảnh đúng Hyatt tìm được có giấy phép CC BY-SA 3.0 chỉ rộng 1280px. Ảnh trên trang chính thức dùng để xác thực địa điểm, chưa thấy quyền tái sử dụng cho Catalog. Cần asset gốc đủ quyền và rộng từ 1600px. [Ảnh Creative Commons](https://commons.wikimedia.org/wiki/File:Hyatt_Regency_Danang,_Beach_View,_March_2014.jpg) · [Tài liệu chính thức của Hyatt](https://assets.hyatt.com/content/dam/hyatt/hyattdam/documents/2023/08/24/1029/Hyatt-Regency-Danang-Resort-and-Spa-Fact-Sheet-English.pdf).
- **Vé Bảo tàng Đà Nẵng.** Ảnh có phép tìm được chụp cơ sở cũ. Cover cần ảnh cơ sở hiện tại số 42 Bạch Đằng, rộng từ 1600px và có quyền tái sử dụng. Ảnh hiện hành vẫn nằm trong Protected Preview. [Ảnh cơ sở cũ](https://commons.wikimedia.org/wiki/File:B%E1%BA%A3o_t%C3%A0ng_%C4%90%C3%A0_N%E1%BA%B5ng.jpeg) · [Thông tin trụ sở mới](https://english.vov.vn/en/culture/da-nang-inaugurates-modern-museum-as-a-cultural-landmark-by-han-river-post1187955.vov).

### Bộ prompt ImageGen

Dùng công cụ ImageGen tích hợp cho ảnh du lịch ngang, sắc nét, ánh sáng tự nhiên, không chữ hoặc logo và không giả lập doanh nghiệp hoặc sân golf có thật. Các cảnh đã chọn gồm khách sạn phố Golden River, resort biển Ocean Pearl, biệt thự hồ bơi Blue Ocean, pha cà phê phin, tập putt, sân links ven biển, fairway chân núi, tập swing, ngâm chân, giãn cơ ven biển, xe riêng, hướng dẫn ẩm thực tại chợ, ký họa bãi biển, dùng dữ liệu di động và spa tinh dầu. Ba cover riêng cho mục Published gồm nghỉ dưỡng pool villa trong vườn, kỳ nghỉ golf có xe điện lúc bình minh và hướng dẫn viên chỉ bản đồ trong hẻm phố. Manifest liên kết từng bản xuất JPEG với filename gốc ImageGen.
