# APM-01 — Admin UI Foundation

## Private Tour Product Management V2 · 2026-12-03

**IN_PROGRESS.** Danh sách có bốn nhóm thống kê từ inventory, nhãn giá bắt đầu và tiền tệ từ Catalog, drawer tạo nháp, xác nhận công khai/gỡ công khai, nhân bản và điều khiển trạng thái kinh doanh. Editor tách Thông tin & phân loại khỏi Tổng quan và mở bản nháp sau khi nhân bản. Chế độ báo giá mở lại ở trạng thái tiếp nhận yêu cầu báo giá.

API nhân bản tái sử dụng quyền Admin, CSRF, kiểm tra revision và transaction hiện có. Bản sao dùng định danh, đường dẫn và liên kết media riêng, cùng tham chiếu tài sản dùng chung. Transaction sao chép nội dung, hình ảnh/video, điểm đến bổ sung, phong cách và cấu hình giá, ghi audit tạo sản phẩm và khởi tạo nháp đóng bán. Placement phải được cấu hình cho bản sao. Migration 020 bổ sung chính sách liên kết cho ảnh Catalog cũ. Migration và grants mới đã chạy trong disposable.

| Màn hình | Trạng thái theo phạm vi V2 |
|---|---|
| Tổng quan | Có ảnh, giá và liên kết các mục. Còn tóm tắt thuộc tính và checklist công khai đầy đủ. |
| Thông tin & phân loại | Có màn riêng, tên VI/KO, loại tour, thời lượng và quy mô đoàn. Còn mã sản phẩm, số đêm, hình thức dịch vụ riêng và điểm đến bổ sung trong Editor. |
| Quản lý giá | Có ba chế độ và phép tính thử Backend hiện có. Còn phụ thu, giá trẻ em, thời gian hiệu lực, gói và đồng bộ engine Customer. |
| Hình ảnh & Video | Tái sử dụng Media Manager. Còn nghiệm thu đầy đủ trên Chrome qua runtime chung. |
| Nội dung giới thiệu | Tái sử dụng trình soạn thảo song ngữ và sanitizer. Còn nghiệm thu toàn bộ hành vi V2 trên Chrome. |
| Lịch trình | Có nội dung dạng mục. Còn timeline cấu trúc theo ngày và theo giờ. |
| Dịch vụ đi kèm | Còn cấu trúc dữ liệu, liên kết sản phẩm và màn quản lý. |
| Bao gồm / Không gồm | Có nội dung VI/KO theo mục. Còn đối chiếu quyền lợi với dịch vụ và phụ thu. |
| Chính sách & FAQ | Có nội dung VI/KO theo mục. Còn chính sách chung lưu bằng dữ liệu và luồng kế thừa. |
| Hiển thị website | Có placement, trạng thái và kiểm tra công khai hiện hành. Còn SEO, checklist điều hướng và nghiệm thu Customer. |

Build Admin/API và typecheck đạt. Unit test Admin 4/4, API 22/22. Kịch bản Catalog Admin trên PostgreSQL disposable đạt với role runtime giới hạn, gồm nhân bản bảng giá và album có ảnh cũ/ảnh upload, giữ thứ tự và caption, kiểm tra lỗi revision, áp dụng bộ lọc inventory và tiền tệ VND, tạm ngừng/mở lại trong public DTO và gỡ công khai trả 404. Chrome mở route Admin trên cổng 3000 và chuyển về Login, HTTP 401 với phiên kiểm thử hiện tại. Chưa có ảnh sau đăng nhập và chưa chạy đủ 30 kịch bản. Mapping chính thức theo từng mã T01–T14 chưa xác định từ tài liệu đính kèm.

Demo sử dụng `./scripts/local/start-development.ps1` và [Danh sách Tour riêng](http://localhost:3000/admin/products/private-tours). Khi có phiên Admin cho Chrome, kiểm tra drawer, chuyển mục và ngôn ngữ, nhân bản, xác nhận trạng thái và refresh. Customer dùng [Homepage](http://localhost:3000/) và [Marketplace](http://localhost:3000/marketplace). Kết quả Customer hiện xác minh ở mức API, phần render và preview có xác thực tiếp tục theo handoff WEB_AGENT. Production chưa triển khai.

## Customer Media Integration · 2026-12-02

PostgreSQL development có 3 tệp upload và 124 liên kết ảnh Tour riêng ở thời điểm kiểm tra, 0 video và 0 ảnh có caption. PDP Catalog trả ảnh đại diện qua tuyến media có checksum và gallery bốn ảnh, với Cache-Control no-store. Chrome đã tải và giải mã ảnh có checksum qua HTTP 200 trên Homepage/Signature Journeys, Marketplace, PDP và Đà Nẵng. PDP Lightbox khớp thứ tự gallery từ API, sau khi đưa cover lên đầu, và giữ đủ bốn ảnh khi chuyển KO/VI.

Nguyên nhân gồm whitelist mediaUrl chỉ chấp nhận assets/HTTPS và adapter Đà Nẵng chỉ điền media.hero trong khi thẻ/Quick Preview đọc images. Slot thương mại Đà Nẵng còn lỗi insertBefore khi Catalog nạp và React chèn section cạnh các scene hoạt ảnh. Đã mở rộng whitelist đúng đường dẫn checksum, map cover sang images và giữ parent DOM ổn định cho slot bằng display contents. Gallery xử lý video file hoặc liên kết YouTube và hiển thị caption nếu có trong DTO.

Build Web và 39 unit test đạt. Chưa xác minh toàn bộ vòng đời đổi ảnh/gỡ/thay thế/video từ Chrome Admin trên runtime chính. Tour dùng để kiểm tra hiện không cho mở Quick Preview ở Đà Nẵng. Public DTO còn thiếu caption KO/VI và không có video live để nghiệm thu trên tour này. Handoff đã ghi các mục cần ADMIN_AGENT xử lý. Trạng thái vẫn REMEDIATION_REQUIRED. Không thay đổi Backend, dữ liệu hay deploy production.

## Shared Media Management V1 · M01–M14 · 2026-12-02

**REMEDIATION_REQUIRED.** Migration 017 thêm thư viện tệp dùng chung và khóa liên kết vào Catalog hiện có. 015–016 giữ nguyên. Storage adapter filesystem ghi theo SHA-256, tách bản gốc riêng và bản hiển thị loại bỏ ancillary chunks. Development mặc định lưu dưới .local/media-storage, có thể cấu hình SUPEREZ_MEDIA_DIRECTORY và SUPEREZ_MEDIA_QUOTA_BYTES. Chưa triển khai VPS hoặc xác minh backup VPS.

| Mã | Kết quả |
|---|---|
| M01 | Upload nhiều PNG RGB/RGBA 8-bit không interlace, giới hạn 2 MiB và 2048px. Còn JPEG, WebP và AVIF. |
| M02 | Chọn nhiều tệp, drop, trạng thái từng tệp, tổng hoàn tất, retry và hủy phía client. Còn tiến trình theo byte. |
| M03 | Đọc lại tệp từ filesystem độc lập với bộ nhớ tiến trình. Chưa kiểm thử restart sau upload qua Chrome. |
| M04 | Bản hiển thị bỏ metadata phụ. Còn WebP, thumbnail và biến thể Card/PDP. |
| M05 | /admin/media đọc metadata, tổng số/dung lượng, tìm kiếm, phân trang, upload. Còn bộ lọc sử dụng, Drawer metadata thư viện và lifecycle xóa. |
| M06 | Chọn và liên kết ảnh từ thư viện qua revision của sản phẩm. Không tạo bản sao tệp vật lý. |
| M07 | Có đặt ảnh đại diện và gỡ liên kết. Còn thay file trực tiếp. |
| M08 | Gallery kéo thả và lưu thứ tự theo revision. |
| M09 | Drawer caption và alt KO/VI cho liên kết. Còn metadata tệp đầy đủ trong Drawer. |
| M10 | Có liên kết YouTube. Còn upload, metadata và sắp xếp video. |
| M11 | Có ADMIN/CSRF, rate limit, giới hạn request, decoder concurrency, kiểm tra CRC/decode, quota và disk space. Còn audit upload/dedupe chuyên biệt, cleanup orphan và quy trình xóa an toàn. |
| M12 | Public media route chỉ trả tệp có liên kết với sản phẩm đã công khai. Bộ lọc URL WEB_AGENT hiện từ chối đường dẫn mới, chưa nghiệm thu Customer UI. |
| M13 | Gallery 4/3/2 cột và Drawer. Chưa nghiệm thu đủ viewport và demo. |
| M14 | Thư viện và storage không phụ thuộc ngành hàng. Media Picker hiện liên kết vào Tour riêng. |

- API mới GET/POST /api/v1/admin/catalog/media, GET /api/v1/admin/catalog/media/:key và GET /api/v1/catalog/media/:key. PATCH Editor nhận attachAssetIds. Source chính là media-storage.ts, MediaLibrary.tsx, TourMediaManager.tsx và migration 017.
- PostgreSQL disposable kiểm tra upload/mime, checksum trùng, file lỗi, CSRF, liên kết Gallery và public 404 → 200 → 404 khi chưa công khai, công khai rồi gỡ. Bản gốc không có đường dẫn public. Handoff WEB_AGENT nêu bộ lọc URL và các màn cần kiểm thử. Pricing Engine vẫn là hạng mục mở riêng. Không deploy production.
- Chrome disposable đạt tải tệp PNG, chọn từ Media Picker, lưu vào Tour và mở Drawer. Ảnh chụp nằm trong .local/apm-01-redesign với tên shared-media-library.png, shared-media-drawer.png và private-tour-media-vi.png. Build Admin/API và 26 unit test đạt. Launcher local ready sau 017. Database development vẫn có 45 hồ sơ, 29 Tour riêng và 0 tệp upload mới từ kiểm thử.

## Pricing Manager UI Correction · kiểm tra lại · 2026-12-02

Cột 65/35 chuyển xuống một cột theo chiều rộng vùng Editor, kể cả khi sidebar chiếm chỗ. Radio giữ kích thước 16px và cả hàng có thể bấm. Tính thử dùng danh sách số khách và hiển thị tổng nổi bật. Giá website tách tiền tố, giá và đơn vị theo kiểu thẻ sản phẩm. Giới hạn khách dùng chung cấu hình với Tổng quan. Backend, PostgreSQL và migration 015 giữ nguyên.

API Admin tính từ cấu hình private_tour_pricing và public Catalog chỉ chiếu giá tham chiếu. Customer Commerce Engine chọn adultTiers từ model riêng, có option, phụ phí và quy tắc trẻ em. Public DTO hiện không có bảng giá theo khách. Marketplace và PDP đọc currency của DTO, còn preset lọc giá Marketplace dùng KRW và adapter Đà Nẵng ánh xạ giá vào các trường có hậu tố Krw. Cần phối hợp WEB_AGENT để thay hợp đồng và thống nhất engine trước khi nghiệm thu giá số trên toàn bộ Customer.

Chrome runtime chính ở zoom 100% tải Homepage/Signature Journeys, Marketplace, PDP và Đà Nẵng. Các màn hình gọi Catalog, kiểm tra DOM không thấy giá 0. API public có 20 Tour riêng, 0 tour có giá số. Chưa có bằng chứng cập nhật giá số Admin sang Customer. Trạng thái APM-01 giữ REMEDIATION_REQUIRED.

## Media Manager Tour riêng · 2026-12-02

**REMEDIATION_REQUIRED.** Editor hiện có ba khu vực Ảnh đại diện, Gallery và Video. Gallery ba cột desktop có nút mở Drawer, menu ảnh, kéo thả và phím mũi tên. Drawer lưu caption/alt KO/VI vào thay đổi đang chờ lưu của Editor. Tổng quan và màn Media dùng cùng dữ liệu gallery. Chọn ảnh đại diện từ Gallery, gỡ liên kết ảnh và thêm/gỡ liên kết YouTube HTTPS đã có trong luồng lưu sản phẩm.

- Migration 016 thêm caption và RLS cho media. API chỉ cho sửa media thuộc Tour riêng hợp lệ, lưu theo revision, cùng giao dịch và audit của Editor. Gỡ ảnh chỉ xóa liên kết, giữ ảnh đại diện cho tới khi chọn ảnh thay thế. Video được chuẩn hóa về URL YouTube; kiểm thử từ chối hostname giả mạo.
- Migration 016 đã chạy local và readiness tại cổng 3000 đạt. Chưa có upload ảnh/video, storage, thư viện dùng chung, thay file, tối ưu ảnh/thumbnail hoặc video reorder. Caption chưa được chiếu sang Customer; chưa nghiệm thu đồng bộ Customer đầu-cuối. Build và kiểm thử chạy trên database disposable. Chưa deploy production.

## Pricing Manager UI Correction · 2026-12-02

Quản lý giá dùng lưới 65/35 ở desktop và một cột khi hẹp. Radio nằm bên trái trong hàng có vùng bấm, CSS chỉ áp dụng màn hình này. Ô giá hiển thị phân cách hàng nghìn và ký hiệu tiền. Giới hạn khách chỉnh ở Tổng quan và được dùng lại trong tính thử. Hai màn hình dùng cùng cấu hình hiện có. Giữ nguyên Backend calculation và migration 015.

Build Admin, 26 unit test và Chrome disposable đạt. Đã chụp lại ba trạng thái fixed, tiered và quote. Chrome trên cổng 3000 tại zoom 100% kiểm tra Homepage/Signature Journeys, Marketplace, PDP và Đà Nẵng lấy Catalog. Không thấy giá 0. Homepage và PDP hiển thị trạng thái báo giá trên DOM. Dữ liệu local hiện có 20 tour công khai và tất cả ở chế độ báo giá, nên chưa có bằng chứng đổi giá số Admin → Customer trên runtime chính. Shared engine và formatter liên ứng dụng vẫn chờ phối hợp WEB_AGENT. APM-01 giữ REMEDIATION_REQUIRED.

## Private Tour Pricing Manager · 2026-12-02

Quản lý giá Tour riêng có ba chế độ cố định theo khách, theo khoảng khách và liên hệ báo giá. Hỗ trợ KRW/VND, xác nhận khi đổi tiền tệ đã có giá, giữ cấu hình khi đổi chế độ và tính thử qua Admin API. Giá vốn hiện có nằm trong bảng riêng, giữ nguyên. Tổng quan đọc giá tham chiếu từ Catalog.

- Migration 015 thêm cấu hình giá Tour riêng và tiền tệ vào projection Catalog. Lưu giá qua `PATCH /api/v1/admin/catalog/drafts/:productId` theo revision, dùng ADMIN/CSRF và audit. `POST /api/v1/admin/catalog/tours/pricing-preview` tính giá từng khách và tổng. Backend từ chối khoảng chồng lấn, giá không hợp lệ, và khoảng trống khi lưu tour đang công khai hoặc khi công khai.
- Giá cố định và giá từ mức thấp nhất chiếu qua public listing/PDP. Chế độ báo giá xóa giá số khỏi projection và giữ cấu hình cũ nội bộ. Các bản ghi cũ giữ KRW từ mặc định migration và giữ giá cũ cho đến lúc lưu cấu hình mới.
- Pricing preview và projection dùng chung validator Backend của đợt này. Chưa dùng chung với calculator hiện có trong Customer. Cần phối hợp WEB_AGENT để dùng chung engine, kiểm tra bộ lọc Marketplace còn ghi KRW và xác nhận toàn bộ Customer renderer. Hạng mục tích hợp Customer vẫn mở. Chưa deploy production.

## Final Product Overview · 2026-12-02

**REMEDIATION_REQUIRED.** Tổng quan Tour riêng hiện theo thứ tự Thông tin cơ bản, Hình ảnh sản phẩm, Giá bán, Cấu hình sản phẩm và Hiển thị trên website. Header sticky chứa xem trước, lưu và menu ba chấm. Menu dọc dùng tên nghiệp vụ đã cập nhật. Giá vốn, lợi nhuận và biên lợi nhuận chuyển về Quản lý giá; Tổng quan sửa giá bán dự kiến và tiền tệ từ cùng cấu hình nội bộ.

- Tổng quan đọc gallery hiện có, giới hạn kích thước ảnh đại diện và bỏ URL trùng trong lưới. Có xem ảnh đầy đủ, chọn ảnh đại diện và mở Media Manager hiện có. Media Manager tiếp tục quản lý alt KO/VI và thứ tự.
- Admin lưu phong cách và các vị trí Marketplace, Homepage và Destination vào bảng Catalog hiện có. Backend kiểm tra loại sản phẩm, revision, ADMIN và CSRF. Giá trị mới không thay rank cũ của vị trí được giữ. Public projection vẫn yêu cầu công khai trước khi có thể hiển thị.
- Còn thiếu số đêm và giới hạn khách riêng, upload/storage/thư viện, thay/gỡ ảnh và cover độc lập, nhân bản, tạm ngừng bán, tùy chọn featured riêng, các nhóm dịch vụ/phụ thu/nhà cung cấp, Customer E2E. Giá bán dự kiến là giá nội bộ, chưa nối sang giá công khai. Chrome ở cổng 3000 chuyển về Login; kiểm thử có phiên dùng PostgreSQL disposable. Không thêm migration hoặc deploy production.

## Product Editor Redesign Correction · 2026-12-02

**REMEDIATION_REQUIRED.** Tour riêng dùng header sticky, menu dọc, khu vực nội dung rộng và tổng quan có ảnh đại diện, gallery, giá và lợi nhuận, publication, sales status và phong cách lưu thật. Giá và đơn vị tiền tệ lấy từ cấu hình nội bộ. Số khách hiển thị khi có cơ sở giá xác định. Có thể sửa tên, điểm đến, loại và thời lượng ngay tại tổng quan. Gỡ panel Nội dung mở rộng trên Tour riêng. Form giữ state khi đổi nhóm hoặc ngôn ngữ.

Gallery hiện có hỗ trợ xem ảnh, chọn ảnh đại diện, đổi thứ tự bằng nút và sửa alt KO/VI. PATCH kiểm tra revision, CSRF, ADMIN và toàn bộ ID gallery thuộc đúng tour trước khi ghi. Thứ tự và alt text được lưu cùng audit trong giao dịch PostgreSQL. Không thêm migration trong đợt này.

Còn thiếu upload/storage, thay và gỡ ảnh, thư viện, caption, cover độc lập, giá khuyến mãi, tier, giá trẻ em, phụ thu và simulator. Menu gói, nhà cung cấp, phụ thu và hiển thị website còn thiếu workflow. Preview vẫn là bản đọc nội bộ. Còn xác minh ảnh đúng địa danh và Customer E2E. Chrome unified runtime chuyển về Login, kiểm thử sau đăng nhập dùng database disposable. Không triển khai production.

## Product Management Standard V1 · 2026-12-02

**REMEDIATION_REQUIRED.** Phạm vi đợt này là lưu giá tham chiếu nội bộ, lợi nhuận dự kiến và chọn ảnh đã có cho Tour riêng.

| Phạm vi | Kết quả |
|---|---|
| Giá bán và lợi nhuận | Lưu giá vốn và giá bán dự kiến theo người hoặc nhóm, với KRW/VND cho từng khoản. Backend tính chênh lệch và biên lợi nhuận khi cùng tiền tệ. Còn bảng giá theo lượng khách, khuyến mãi, add-ons và simulator. |
| Media | Editor đọc gallery thật và có thể đặt một ảnh của chính tour làm cover Catalog, giữ alt KO/VI từ ảnh. Còn upload, storage, thumbnail, tách ảnh thẻ và ảnh bìa, thay ảnh, caption và sắp xếp. |
| Danh sách, Wizard, Editor | Giữ màn hình và luồng hiện có. Giá vốn và lợi nhuận chưa có trên danh sách. Các bước Wizard còn thiếu giữ theo ma trận TE01–TE12. |
| Lịch trình, gói, phụ thu, nhà cung cấp | Còn workflow chuyên biệt và dữ liệu liên kết. |
| Customer, preview, công khai | Giá nội bộ chưa nối sang giá public. Còn renderer preview bảo vệ và nghiệm thu đồng bộ Customer. |

- Migration 014 bổ sung bảng nội bộ dưới Catalog hiện có với RLS cho Tour riêng. `GET/PATCH /api/v1/admin/catalog/drafts/:productId` đọc/lưu tài chính và trả gallery bằng quyền ADMIN. Thay đổi tài chính, ảnh, revision và audit nằm trong cùng giao dịch. Cover chỉ chấp nhận media ID thuộc chính tour. Public projection giữ nguyên ở phạm vi dữ liệu bán hàng đã công khai.
- Cần xác minh quyền sử dụng và độ phù hợp địa danh của ảnh, giá vốn và giá bán theo nguồn kinh doanh, quy tắc giá theo khách/trẻ em, phụ thu và điều kiện khuyến mãi trước khi nối calculator hiện có. Chưa công khai hồ sơ thật, chưa deploy production.
- Unified runtime ready sau migration 014. PostgreSQL giữ 45 hồ sơ, gồm 29 Tour riêng. Public listing local hiện trả 20 Tour riêng, có hồ sơ mang mô tả minh họa cần xác minh. Đợt này không đổi trạng thái công khai. Bảng tài chính development vẫn trống vì chưa nhập giá thật.
- Build Admin/API và 26 unit test đạt. API disposable xác nhận chọn cover từ gallery, tính margin 40% với giá vốn 60.000 KRW và giá bán 100.000 KRW, và không trả giá vốn qua public API. Chrome disposable xác nhận lưu giá và refresh giữ dữ liệu, có ảnh `.local/apm-01-redesign/private-tour-finance-vi.png`.

## Quản lý Tour riêng · TE01–TE12 · 2026-12-02

**REMEDIATION_REQUIRED.** Chỉ mở rộng luồng Tour riêng. Giữ nguyên 29 tour nhập hiện có, đều ở trạng thái nháp và chưa xác minh tại thời điểm kiểm tra.

| Phạm vi | Kết quả |
|---|---|
| TE01 | Bước tạo cơ bản lưu trực tiếp vào PostgreSQL. Editor dùng nhóm thông tin, giới thiệu, hành trình, dịch vụ và chính sách. Danh sách giữ bộ lọc và trang khi trở về từ Editor. Còn wizard đủ năm bước và checklist. |
| TE02 | Thêm tour theo tên, ngôn ngữ, điểm đến, loại và giờ/phút hoặc ngày. Đường dẫn sinh trên server và giữ nguyên khi đổi tên. Còn số đêm, thông tin vận hành và điểm đến phụ. |
| TE03 | Nội dung KO/VI độc lập, tên một dòng, highlight theo mục. Nội dung mẫu chưa kiểm chứng vẫn ở nháp, chưa thực hiện dọn theo từng hồ sơ. |
| TE04 | Hiển thị ảnh hiện có. Còn upload, gallery, quyền storage và xác minh ảnh. |
| TE05 | Giữ mục nội dung hành trình hiện có. Còn timeline có ngày và hoạt động riêng. |
| TE06 | Còn gói dịch vụ và Customer mapping. |
| TE07 | Còn bảng giá, giá vốn, phụ thu, add-ons và backend pricing preview. |
| TE08 | Dịch vụ bao gồm và không bao gồm được chỉnh sửa theo mục KO/VI trong nhóm riêng. Còn quy tắc theo gói. |
| TE09 | Chỉnh và sắp xếp chính sách/FAQ theo mục KO/VI. Còn chức năng ẩn riêng từng FAQ. |
| TE10 | Còn chỉnh phong cách, placement và thứ tự website. |
| TE11 | Preview nội dung nội bộ vẫn có. Còn preview bảo vệ bằng Customer renderer. |
| TE12 | API disposable xác minh công khai hồ sơ đã kiểm chứng, public API trả 200, gỡ công khai và public API trả 404. Chặn nguồn mẫu chưa xác minh. Còn checklist chi tiết, xác minh nội dung cấp Owner và Customer E2E. |

- URL local: `/admin/products/private-tours`, `/admin/products/private-tours/new`, `/admin/products/private-tours/:productId`. `POST /api/v1/admin/catalog/tours` dùng ADMIN, CSRF và ID attempt gắn với actor. Gửi lại cùng attempt giữ nguyên product ID. Dùng chung Catalog và audit hiện có.
- Migration 012 có policy và constraint tương đương đã tồn tại ở development, thiếu lịch sử. Sau khi kiểm tra đúng cluster và đối chiếu DDL, đã ghi checksum 012 vào lịch sử local. Migration 013 cho phép Editor đọc nội dung tour sau công khai hoặc gỡ công khai. Kiểm thử disposable áp dụng cả hai từ đầu.
- Dữ liệu cần Owner xác minh gồm điều kiện bán, lịch trình, giá, quyền sử dụng ảnh và ảnh địa danh, đặc biệt tour Hồ Chí Minh–Mê Kông. Marketplace trống do PostgreSQL chưa có tour công khai, preview vẫn tắt. Chưa sửa Customer source, công khai dữ liệu local thực, hoặc deploy production.
- Launcher local đã ready sau cập nhật. PostgreSQL ghi nhận 45 hồ sơ chính thức, 29 Tour riêng, 0 tour công khai. Chrome disposable đạt tạo tour, lưu VI/KO, refresh, lưu trữ và xuất danh sách đã chọn. Chrome trên unified runtime chuyển về Login vì tab kiểm thử chưa có phiên ADMIN.

## Redesign danh sách Tour riêng · 2026-12-02

- `/admin/products/private-tours` dùng danh sách riêng trên Catalog API hiện có. Gồm tiêu đề, thống kê, lọc và sắp xếp, hàng có ảnh và tên, trạng thái, menu, phân trang 10/20/50/100, và Excel SpreadsheetML. Mặc định 20 mục. Locale VI/KO giữ bộ lọc và lựa chọn. Excel lấy dữ liệu theo bộ lọc hoặc theo lựa chọn, xuất các cột của bảng.
- PostgreSQL development giữ 45 sản phẩm, trong đó 29 Tour riêng đều ở trạng thái nháp cần hoàn thiện, 0 công khai, 0 mở bán. Trang đầu/trang sau trả 20/9 mục. Truy vấn Đà Nẵng, gia đình, đóng bán trả 2 mục. Tab Tạm ngừng lọc điều kiện đã công khai và đang đóng bán, dùng hai enum hiện có.
- Mở Editor cũ qua ảnh, tên hoặc menu. Menu xem nội dung đã lưu và lưu trữ nháp. Lưu trữ từng mục hoặc theo lựa chọn dùng POST `/api/v1/admin/catalog/tours/archive`, kiểm tra ADMIN, CSRF, revision và loại sản phẩm trong một giao dịch. Chưa có luồng nhân bản, công khai/gỡ công khai và tạm ngừng bán từ danh sách.
- Chrome disposable xác minh tìm kiếm, chọn hàng, đổi KO và tải workbook. Build Admin/API đạt. Chrome trên cổng 3000 chuyển về Login, nên chưa có bằng chứng giao diện đã đăng nhập trên unified runtime. Attachment nhận được chỉ có văn bản, chưa đối chiếu ảnh tham chiếu. Chưa thay đổi production.

## Product Editor · EDIT-01–EDIT-09 · 2026-12-02

**REMEDIATION_REQUIRED.** Xác minh PostgreSQL development vẫn có 45 nháp nhập từ nguồn mẫu và 45 UUID riêng biệt. Các thay đổi tiếp tục dùng Editor, route và Catalog hiện có.

| Phạm vi | Kết quả |
|---|---|
| EDIT-01 | Mở nháp từ tên, ảnh và action menu. Lưu theo revision, cảnh báo dữ liệu chưa lưu và xác nhận sau khi API thành công. Còn checklist theo nhóm và hành động công khai. |
| EDIT-02 | Hai tab nội dung KO/VI độc lập; lưu tên, mô tả ngắn/dài, loại tour, điểm đến và thời lượng. Các trường vận hành khác còn thiếu. |
| EDIT-03 | Đọc cover đã có. Còn upload, chọn ảnh, gallery và metadata. |
| EDIT-04 | Các mục mô tả hành trình cũ có thể đọc, sửa và sắp xếp. Còn mô hình ngày/hoạt động và timeline. |
| EDIT-05 | Còn quản lý gói, điều kiện và liên kết Customer. |
| EDIT-06 | Còn bảng giá và preview tính giá. Quy tắc Lưu trú BR02, BR04–07 và BR11–15 đang chờ quyết định trong đặc tả. |
| EDIT-07 | Lưu highlight, bao gồm, không bao gồm, chính sách và FAQ theo từng mục KO/VI. Còn phụ thuộc dịch vụ bổ sung, ẩn FAQ và mapping nghiệp vụ chi tiết. |
| EDIT-08 | Có bản đọc nội bộ KO từ nội dung đã lưu. Còn Customer preview, placement editor và workflow công khai. |
| EDIT-09 | Editor Lưu trú dùng phần chung để sửa nội dung nháp. Còn phòng, giá, lịch, phụ thu, nội dung nội bộ và các quy tắc ACC. |

- Route UI `/admin/products/:category/:productId` dùng `GET/PATCH /api/v1/admin/catalog/drafts/:productId`. DTO bổ sung overview, service format, duration và content. Migration 011 thêm RLS cho nội dung, giới hạn ghi vào nháp Tour/Lưu trú. Ghi nội dung, revision và audit cùng giao dịch. Giữ ID của từng mục được giữ lại.
- Đã kiểm thử PostgreSQL disposable lưu FAQ KO/VI, đọc lại mô tả, từ chối nội dung lỗi và giữ nguyên revision khi rollback. Typecheck và build API/Admin đạt. Migration 011 đã chạy trên development, readiness qua cổng 3000 trả 200. Truy vấn bằng quyền runtime đọc được cả 30 hồ sơ Tour/Lưu trú, mỗi hồ sơ có overview KO/VI và nội dung cũ. Chrome vẫn chuyển về Login và trả 401 cho yêu cầu không có phiên. Chưa có ảnh nghiệm thu Editor mới hoặc bằng chứng E2E qua phiên ADMIN của Chrome trên unified runtime. Chưa công khai sản phẩm hoặc thay đổi production.

## Chuyển hồ sơ mẫu vào Catalog chính thức · 2026-12-02

Đã nhập **45 sản phẩm** vào `superez_lead_dev` qua migration 010 và importer chạy một lần có thể lặp lại. Có 29 dòng Catalog được chuyển tại chỗ, gồm 10 SHOP-03 và 19 tour Signature. Shared Commerce Đà Nẵng bổ sung 16 hồ sơ. Slug và UUID cũ được giữ cho 29 dòng. 16 hồ sơ mới giữ slug và ID nguồn trong provenance, dùng UUID xác định từ ID nguồn. Lần chạy lại báo 0 chuyển đổi, 0 thêm, 45 UUID riêng biệt.

| Ngành hàng | Số hồ sơ |
|---|---:|
| Tour riêng | 29 |
| Lưu trú | 1 |
| Xe riêng | 2 |
| Golf | 1 |
| Vé tham quan | 2 |
| Trải nghiệm | 3 |
| Ẩm thực | 2 |
| Du thuyền | 1 |
| Spa & Wellness | 2 |
| Hướng dẫn viên | 2 |

- Bản seed và DB trùng nguồn được tính một lần. Hai dòng kiểm thử vòng đời SHOP-03 và ba fixture cross-destination dành riêng cho test được giữ ngoài danh sách chính thức. Trang địa danh và bài giới thiệu không được tính là sản phẩm. Gói Pool Villa bốn ngày của Signature và gói năm ngày trong Shared Commerce giữ riêng vì khác thời lượng và nội dung. eSIM và Fast Track tạm nằm ở Trải nghiệm theo taxonomy hiện có, subtype gốc được giữ.
- Cả 45 hồ sơ là nháp, đóng bán, cần hoàn thiện và có cover. Giá mẫu, cấu hình gói và điều khoản chưa xác minh nằm trong snapshot nội bộ chỉ migrator đọc được. Giá ở bản nháp dùng quote-only và không có số tiền. Gallery, highlight, chính sách và itinerary đã chuẩn hóa từ Catalog cũ được giữ nguyên. Dữ liệu gói chưa có trường Catalog tương ứng được giữ trong snapshot. Có 0 sản phẩm đủ điều kiện công khai.
- Danh sách, tìm kiếm, số đếm Dashboard và trang của cả 10 ngành đọc cùng inventory API. Editor Tour/Lưu trú tiếp tục sửa trường hồ sơ đã hỗ trợ qua PostgreSQL. Tám ngành còn lại hiện danh sách và ghi rõ editor chuyên sâu đang phát triển.
- Sau khi nạp lại API local với preview tắt, public listing trả danh sách rỗng hợp lệ. Homepage, Marketplace và PDP có client Catalog. Các section thương mại Đà Nẵng còn đọc fixture, đã ghi handoff cho WEB_AGENT. Chưa nghiệm thu công khai và đồng bộ Customer đầu-cuối.
- Sau khi restart API, PostgreSQL runtime vẫn đọc 45 hồ sơ, 45 tên và mô tả KO/VI, tìm từ khóa KO trả 12 và lọc Spa trả 2. Mười URL ảnh local khác nhau đều trả MIME ảnh. Public listing và featured trả 200 với 0 mục, hai PDP mẫu trả 404. API build, typecheck API/Admin và 26 unit test đạt. Chrome disposable đạt luồng tạo, đổi VI/KO, refresh và lưu trữ. Tab Chrome ở runtime chính hiện vẫn chuyển về Login, nên chưa xác minh danh sách bằng phiên ADMIN trên runtime này.
- Production cần snapshot và đối chiếu UUID, slug, dữ liệu liên quan; chuẩn bị manifest đã duyệt và kiểm thử import trên bản sao disposable. Áp dụng migration mới và import nháp trong giao dịch sau duyệt riêng. Importer local kiểm tra cứng database và cluster, chưa dùng cho production. Rollback trước commit bằng transaction; sau commit xử lý theo manifest và revision, bảo toàn chỉnh sửa phát sinh. Chưa deploy hay truy cập production.

## Blocking Integration Remediation · 2026-12-02

**REMEDIATION_REQUIRED.** Request `a6e2d0c5-f1bb-47b7-90e0-844628f9fb54` trong log API của launcher có `route=unmatched`, `status=404`, PID 8332. Cùng URL trả `404 NOT_FOUND` qua cổng 3000 và trực tiếp qua cổng API. PostgreSQL development chưa có migration 008 và thiếu quyền đọc cột Catalog. Nguyên nhân 404 là tiến trình API cũ chưa đăng ký route. Lỗi xảy ra trước khi chạy auth và query SQL.

Đã áp dụng migration 008–009 trên đúng `superez_lead_dev`, cấp quyền theo cột và thay riêng API local. Listener Customer, Admin Vite và PostgreSQL giữ nguyên. Launcher kiểm tra route inventory có trả `401 AUTH_REQUIRED` đúng semantics trước khi nhận lại API đang chạy. Readiness qua cổng 3000 trả 200. Truy vấn inventory bằng runtime role thật trả 0 sản phẩm nghiệp vụ cho cả Tour riêng và Lưu trú tại thời điểm kiểm tra.

| Phạm vi | Kết quả và phần còn thiếu |
|---|---|
| A01 | Shell/Login có bộ chọn VI/KO. Còn chuỗi và trạng thái chưa dịch. |
| A02 | Dashboard đọc CRM và số đếm inventory thật. Còn QA bằng phiên ADMIN trên runtime dùng chung. |
| A03 | Inventory đọc sản phẩm nghiệp vụ ở mọi trạng thái. Tìm kiếm, lọc, đếm, sắp xếp và phân trang phía server. Có thao tác sửa nháp đủ điều kiện. Còn chi tiết và cập nhật hồ sơ đã công khai, trạng thái bán và công khai. |
| A04 | Có tạo, sửa và lưu trữ nháp thật. Còn lịch trình, media, giá và công khai. |
| A05 | Có tạo, sửa và lưu trữ nháp thật. Còn phòng, media, giá, chính sách và công khai. Quy tắc giá Lưu trú BR02, BR04–07 và BR11–15 chờ Owner. |
| A06–A10 | Các module hoãn vẫn hiển thị Đang phát triển. |
| R01–R14 | Giữ bằng chứng UI của đợt trước. Nghiệm thu đầy đủ phụ thuộc các luồng nghiệp vụ trên. |
| R15 | Lựa chọn VI/KO lưu riêng, đổi tại Header và Login, có bản dịch cho Login, điều hướng và một phần Catalog. Dữ liệu nội dung VI/KO tách riêng. Còn Dashboard, CRM, nhân viên, thông báo, màn hình dùng chung và các trạng thái trong Editor. |

Kiểm thử PostgreSQL disposable xác nhận inventory đọc cả sản phẩm đã công khai, tìm kiếm/lọc, khóa revision, CSRF, audit và giới hạn ghi. Unit test đạt 26/26, build Admin và API đạt. Chrome disposable xác nhận tạo Tour nháp, đổi VI/KO giữ dữ liệu form, refresh, lưu trữ và tìm lại trong inventory. Sau khi Owner báo đã đăng nhập local, tab Chrome do công cụ điều khiển vẫn ở `/admin/login`, `GET /auth/me` trả 401 và Network của tab này chưa có POST login. Do đó chưa có bằng chứng đăng nhập hay kiểm thử sau đăng nhập trên unified runtime. Chưa deploy production.

## Master Implementation · 2026-12-02

**IN_PROGRESS.** Phần dưới lưu bằng chứng thiết kế của đợt trước. Trạng thái và phạm vi nghiệm thu mới theo bảng này.

| Tiêu chí | Kết quả hiện tại |
|---|---|
| A01 | Shell và điều hướng Admin đã có. Còn nghiệm thu song ngữ toàn bộ. |
| A02 | Dashboard lấy CRM qua API và hiển thị nháp gần đây từ PostgreSQL. Còn thống kê Catalog đầy đủ. |
| A03 | Liệt kê theo ngành hàng, tạo, đọc, sửa và lưu trữ hồ sơ chưa công khai qua API thật. Còn lịch sử hiển thị, media và vòng đời công khai. |
| A04 | Tour riêng dùng luồng nháp thật. Còn lịch trình, cấu hình giá, media và công khai. |
| A05 | Lưu trú dùng luồng nháp thật. Còn ACC-A03–A08 và các trường nghiệp vụ của ACC-A01/A02. |
| A06–A10 | Điểm đến, Nội dung Website, Thư viện media, Nhà cung cấp và Báo cáo nâng cao có trang Đang phát triển. Tám ngành còn lại cũng ở trạng thái này. |
| R01–R04 | Nhận diện và bộ giao diện Admin theo bằng chứng ảnh ở phần dưới. |
| R05–R14 | Kế thừa shell, bảng, biểu mẫu và xử lý trạng thái đợt redesign. Nghiệm thu theo luồng nghiệp vụ thật còn tiếp tục. |
| R15 | Có trường nội dung VI và KO độc lập cho tên và mô tả ngắn. Chưa có chuyển ngôn ngữ và QA toàn bộ giao diện. |

- Admin routes mới dùng ở `/admin/products`, `/admin/products/:category`, `/admin/products/:category/new` và `/admin/products/:category/:productId`. Trang nháp lấy dữ liệu từ `GET/POST /api/v1/admin/catalog/drafts`, `GET/PATCH /api/v1/admin/catalog/drafts/:productId` và `POST /api/v1/admin/catalog/drafts/:productId/archive`. Chỉ ADMIN có quyền truy cập, các lệnh ghi dùng CSRF và revision.
- Migration 008 bổ sung audit theo sản phẩm, phiên bản, actor và hành động. Tên và mô tả VI/KO ánh xạ vào cột hiện có của Catalog. PostgreSQL cho phép nháp chưa đầy đủ, đồng thời vẫn bắt buộc các trường công khai hiện có. Development dùng quyền theo cột và RLS để giới hạn dữ liệu nháp. Catalog public tiếp tục đọc projection chỉ chứa bản đã công khai.
- Dashboard, danh sách và editor đã bỏ lưu bản thử trong tab. Chuẩn bị Catalog development không tự seed sản phẩm minh họa vào DB trống. Dữ liệu minh họa hiện có được giữ.
- Startup qua `./scripts/local/start-development.ps1`, truy cập `http://localhost:3000/admin/`. Khi launcher khởi động API mới, bước chuẩn bị kiểm tra đúng PostgreSQL development trước khi áp dụng 008 và cấp quyền local. Runtime có sẵn cần được phối hợp khởi động lại trước khi thử nháp. Demo trên dữ liệu dùng cho kiểm thử gồm tạo nháp, refresh, sửa, lưu trữ và xác nhận hồ sơ vắng mặt ở Catalog public.
- Lưu trú chờ Owner chốt BR02, BR04–07 và BR11–15 trong đặc tả hiện có. Các quyết định gồm FX, thuế/phí, thứ tự và giao nhau của giá, ngày cuối tuần, giới hạn số đêm, phân phòng, nhóm tuổi, giường phụ và xác nhận lại khi giá đổi. Customer integration chờ nghiệp vụ công khai và phối hợp WEB_AGENT. [Đặc tả Lưu trú](../../architecture/ACCOMMODATION_MASTER_SPEC.md#d003--business-rules-register).
- Migration 008 mới được kiểm tra trên disposable. Chưa đủ điều kiện triển khai production.
- Build Admin và API đạt. Unit test Admin 4/4, API 22/22. Kiểm thử tích hợp PostgreSQL xác minh RBAC với request ẩn danh, CSRF, slug trùng, khóa phiên bản, audit, lưu trữ và chặn công khai qua quyền runtime. Chrome xác minh tạo nháp, refresh giữ giá trị và lưu trữ.
- Chrome xác minh CRM, phân công, nhân viên, logout và Notification SSE. Khi chạy nhiều kịch bản liên tiếp, test nhân viên chạm rate limit trên cùng IP và trả 429. Chạy lại với kịch bản nháp trên fixture mới thì đạt cả hai. Kịch bản outage cần cờ riêng và chưa chạy trong đợt này.
- Kiểm tra runtime dùng chung cho thấy `/admin/` và `/api/health/ready` trả 200, còn route nháp trả 404. Bằng chứng nháp trên Chrome dùng runtime cô lập. Handoff ghi yêu cầu phối hợp trước khi restart runtime dùng chung.

Kết quả hiện hành nằm ở [Remediation R01–R14](#remediation-r01r14--redesign-và-đồng-bộ-dữ-liệu). Phần A01–A10 và ảnh trước redesign được giữ làm lịch sử bàn giao.

Demo local [http://localhost:3000/admin/](http://localhost:3000/admin/) từ `.\scripts\local\start-development.ps1`. Dùng tài khoản demo đã cấp cho local. Email và mật khẩu ở tệp ignored `.local/admin-demo-login.txt`.

| Phạm vi | Màn hình và hành vi |
|---|---|
| A01 | Shell navy với sidebar phân nhóm, submenu, collapse, breadcrumb, menu tài khoản, logout, Notification Bell và điều hướng mobile. Giữ guard phiên đăng nhập và quyền hiện có. |
| A02 | Dashboard với tổng tư vấn, Lead mới, đang tư vấn, chưa phân công theo quyền, xu hướng theo kỳ theo yêu cầu, trạng thái và Lead gần đây. Số liệu sản phẩm demo được đánh dấu riêng. |
| A03 | Danh sách chung, 10 lựa chọn ngành hàng, tìm kiếm, bộ lọc, sắp xếp, trạng thái, chọn cột, phân trang, bulk actions, preview và editor dùng chung. |
| A04 | Danh sách và editor Tour riêng, 10 nhóm nội dung, lịch trình có sắp xếp, gói không giới hạn theo số mục cố định, bảng giá và checklist công khai bản thử. |
| A05 | ACC-A01 danh sách Lưu trú, ACC-A02 thông tin KO/VI, ACC-A03 cover/gallery và gắn ảnh với hạng phòng, ACC-A04 editor hạng phòng, ACC-A05 bảng giá/lịch giá, ACC-A06 tiện nghi/chính sách, ACC-A07 thông tin nội bộ, ACC-A08 preview và vị trí hiển thị. |
| A06 | Điểm đến — Đang phát triển. |
| A07 | Nội dung website — Đang phát triển. |
| A08 | Thư viện Media — Đang phát triển. |
| A09 | Nhà cung cấp — Đang phát triển. |
| A10 | Báo cáo & Thống kê — Đang phát triển. |

## Route

- `/admin/dashboard`, `/admin/login`, `/admin/change-password`, `/admin/forbidden`.
- `/admin/leads`, `/admin/leads/:leadId`, `/admin/employees`, `/admin/notifications`, `/admin/account`.
- `/admin/products`, `/admin/products/private-tours`, `/admin/products/accommodation`. Hai ngành hàng có route con `/new` và `/:productId`.
- `/admin/products/private-transport`, `/admin/products/golf`, `/admin/products/attraction-tickets`, `/admin/products/experiences`, `/admin/products/dining`, `/admin/products/cruises`, `/admin/products/spa-wellness`, `/admin/products/local-guides`.
- `/admin/destinations`, `/admin/website`, `/admin/media`, `/admin/suppliers`, `/admin/reports`.

## Demo và kiểm thử

1. Đăng nhập ADMIN, kiểm tra Dashboard, thu gọn sidebar và mở submenu bằng bàn phím.
2. Vào Quản lý sản phẩm, lọc theo điểm đến, đổi cột, chuyển trang, chọn nhiều dòng và xác nhận tạm ngừng trong bản thử.
3. Tạo Tour riêng, thêm và sắp xếp mục lịch trình, nhân bản gói, nhập KO/VI, thêm ảnh, lưu nháp và refresh. Mở checklist để thử công khai prototype.
4. Mở Lưu trú, tạo hạng phòng, tạo bảng giá, chọn ngày trong lịch giá, kiểm tra cả bảy nhóm editor và quyền truy cập thông tin nội bộ.
5. Mở các route Đang phát triển, CRM, Nhân viên và Thông báo. Kiểm tra SSE và logout. Đăng nhập CONSULTANT để xác nhận direct URL sản phẩm và nhân viên bị từ chối.

Chrome trên unified runtime xác nhận luồng demo, direct URL, refresh, keyboard, desktop 1440 px, tablet và mobile 390 px. Production build, typecheck và Admin unit tests 2/2 đạt. Trên PostgreSQL disposable, các kịch bản Notification đa tab/SSE fallback, workflow Admin/Consultant và phân trang CRM/stale version/nhân viên/cross-tab logout đạt qua các lượt kiểm thử. Kịch bản làm gián đoạn PostgreSQL được bỏ qua vì nằm ngoài lượt kiểm thử này. Dashboard chỉ tải chuỗi xu hướng khi người dùng yêu cầu để tránh tranh ngân sách rate limit với CRM.

Ảnh chụp cục bộ trong `.local/apm-01/`: [Login](../../../.local/apm-01/login.png), [Dashboard](../../../.local/apm-01/dashboard.png), [Danh sách](../../../.local/apm-01/products.png), [Chọn ngành hàng](../../../.local/apm-01/category-picker.png), [Lịch trình](../../../.local/apm-01/tour-itinerary.png), [Hạng phòng](../../../.local/apm-01/accommodation-rooms.png), [Lịch giá](../../../.local/apm-01/accommodation-pricing.png), [Đang phát triển](../../../.local/apm-01/coming-soon.png), [Tablet](../../../.local/apm-01/tablet-products.png), [Menu mobile](../../../.local/apm-01/mobile-menu.png).

## Dữ liệu, giới hạn và việc sau nghiệm thu

- Đăng nhập, phiên, phân quyền, Dashboard CRM, danh sách/chi tiết Lead, nhân viên, tài khoản và Notification/SSE dùng API hiện có. Dashboard dùng nhận diện đã che và số liệu được phép thấy theo vai trò.
- Sản phẩm và thao tác nháp/công khai/ẩn/tạm ngừng/lưu trữ chỉ dùng state theo tài khoản trong tab. Refresh giữ bản thử nếu trình duyệt còn tab và còn dung lượng storage. Ảnh demo do người dùng chọn chỉ được đọc trong trình duyệt, giới hạn 500 KB mỗi tệp.
- Cảnh báo bỏ thay đổi áp dụng cho link điều hướng nội bộ, refresh và đóng tab. Browser Back/Forward trong cùng SPA chưa có chặn riêng.
- Bảng giá hiển thị các dòng phù hợp và lịch giá, chưa có precedence, chuyển đổi tỷ giá hay tổng giá booking. Chưa có upload server, media lifecycle, publishing thực, quản lý nhà cung cấp tập trung, inventory, booking hoặc payment.
- Giai đoạn tiếp theo cần API quản lý Catalog/revision, upload và liên kết media, chính sách công khai, bảng giá có audit và phối hợp DTO Customer sau khi Owner nghiệm thu UI.

## Remediation R01–R14 — redesign và đồng bộ dữ liệu

| Hạng mục | Thay đổi và bằng chứng |
|---|---|
| R01 | Dùng mascot `apps/web/public/assets/brand/zizi-mascot.png`, tên Super EZ Tour và favicon `apps/web/public/logo.png` của Customer. Vite đóng gói hai ảnh từ nguồn hiện có. Sidebar thu gọn dùng cùng mascot. |
| R02 | Một bộ tokens neutral với accent cam và nền xám nhạt, font stack ưu tiên Inter/Be Vietnam Pro, border/radius dùng chung. Giữ font hệ thống nếu máy chưa có font ưu tiên. |
| R03 | Sidebar sáng, mục thấp hơn, nhóm rõ, submenu chỉ mở theo route hoặc thao tác, chỉ báo nhỏ cho mục Đang phát triển. |
| R04 | Header 49 px, breadcrumb ngắn, Notification Bell và menu tài khoản chứa Đăng xuất. Chrome kiểm tra menu mobile và thu gọn sidebar. |
| R05 | Dashboard ưu tiên Lead gần đây và hàng chờ xử lý, thống kê hợp nhất, lọc kỳ nhỏ gọn; nháp local và số mục Catalog được phân biệt. CRM dùng API hiện có. |
| R06 | Product Inventory chuyển sang summary một hàng, tabs và toolbar gọn, giữ bộ lọc nâng cao. |
| R07 | Bảng ưu tiên tên và thumbnail từ Catalog, tên Hàn hoặc nhãn nguồn, đơn vị giá, trạng thái, thời gian cập nhật. Mobile giữ thao tác ở hàng và đưa cột phụ vào chi tiết. |
| R08 | Menu ba chấm có điều hướng bàn phím, chips lọc có thể gỡ, chọn cột và phân trang. Bulk apply chỉ cho bản thử để giữ nguyên bản gốc Catalog. |
| R09 | Đọc endpoint Catalog đã có, mở chi tiết theo slug; bỏ 5 dòng tự tạo và thay bằng truy vấn nguồn hiện có. Mặc định không hiện illustrative, có tùy chọn local. |
| R10 | Editor mở KO trước, hiển thị rõ trường KO/VI còn thiếu. Hỗ trợ KRW và VND, hiển thị giá theo dữ liệu gốc và đơn vị. Giá thiếu giữ trống, không mặc định VND hoặc báo giá. |
| R11 | Editor có bố cục điều hướng nhóm và tài liệu liền mạch, timeline ngày cho Tour, phòng và lịch giá cho Lưu trú. Lưu dữ liệu dẫn xuất thành bản thử mới với ID độc lập. |
| R12 | Login, CRM, thông báo, nhân viên, tài khoản, dialog và state dùng chung mật độ, typography và màu trạng thái. Các route quyền và API cũ được giữ. |
| R13 | Bỏ logo la bàn, hàng card thống kê lặp, select thao tác và thumbnail placeholder lặp. Các route deferred giữ một trạng thái có mô tả và link quay về. |
| R14 | Kiểm tra Chrome tại 1920, 1440, 1280, 1024 và 390 px, full build và kiểm thử hồi quy Admin trên dữ liệu test cô lập. |

### Mapping nguồn đọc

| Admin | Trường từ Customer Catalog và cách hiển thị |
|---|---|
| Định danh và ngành hàng | `id`, `slug`, `categoryId`, `destinationIds`. Dùng UUID để mở mục và slug để đọc detail. View công khai chưa phân biệt destination chính trong danh sách nhiều điểm. |
| KO/VI | `name`, `summary`, `overview`, `content` và alt/caption từ nguồn hiện có. Trường trống giữ trống theo ngôn ngữ. |
| Ảnh và loại hình | `cover`, ảnh trong `media`, `serviceFormat`, `durationMinutes`. Không suy ra hạng sao hoặc loại cơ sở chỉ từ tên ảnh hoặc tên sản phẩm. |
| Giá | `price.mode`, `currency`, `amount`, `unit`, `salesStatus`. Dùng KRW theo DTO hiện tại; editor chấp nhận giá gốc VND và ghi rõ khi thiếu giá KRW đã xác minh. Không quy đổi. |
| Công khai | Chỉ gán Công khai cho bản ghi non-illustrative từ view đã công bố. Illustrative ghi rõ nguồn, trạng thái công khai Chưa cập nhật, business status giữ nguyên DTO. Preview local có 10 bản ghi minh họa và 0 sản phẩm công khai. |
| Thời gian, phòng, bảng giá | Lấy `updatedAt` nếu detail có. View danh sách chưa cung cấp ngày cập nhật. Giữ thiếu hạng phòng, lịch trình dạng cấu trúc, nhà cung cấp và bảng giá nội bộ khi DTO chưa cung cấp. |

Đã bỏ Hà Nội · Di sản và làng nghề, Đà Nẵng · Hành trình ven biển, Ninh Bình · Thung lũng đá vôi, Khách sạn Bên Sông, Khu nghỉ dưỡng Vịnh Ngọc và hạng phòng tự gắn của các dòng này. Key storage mới cô lập bản demo cũ. Tour riêng ven biển và Phòng resort ven biển lấy từ các slug `shop03-demo-*` mà Catalog local cung cấp, giữ nhãn minh họa. Đã đối chiếu PDP Foundation, dữ liệu Customer/Showcase và Accommodation Master Specification/RTM. Các nguồn Showcase/PDP thiếu liên kết định danh Catalog phù hợp không được ghép tự động.

Hai nguồn tồn tại song song trong UI. Catalog chỉ đọc; local draft được tạo trong tab, không gửi mutation hay xuất hiện trong public Catalog. Admin trên host ngoài loopback không nạp hàng minh họa hoặc chỉnh bản thử. Dữ liệu CRM và Notification dùng API được phép theo vai trò.

### Ảnh trước/sau

- Trước: [Login](../../../.local/apm-01/login.png), [Dashboard](../../../.local/apm-01/dashboard.png), [Bảng sản phẩm](../../../.local/apm-01/products.png), [Lịch trình](../../../.local/apm-01/tour-itinerary.png), [Lịch giá](../../../.local/apm-01/accommodation-pricing.png).
- Sau: [Login](../../../.local/apm-01-redesign/login.png), [Dashboard 1920](../../../.local/apm-01-redesign/dashboard-1920.png), [Bảng 1440](../../../.local/apm-01-redesign/catalog-1440.png), [Bảng 1280](../../../.local/apm-01-redesign/catalog-1280.png), [Bảng 1024](../../../.local/apm-01-redesign/catalog-1024.png), [Bảng mobile](../../../.local/apm-01-redesign/catalog-390.png), [Menu hàng](../../../.local/apm-01-redesign/action-menu.png), [Nội dung KO](../../../.local/apm-01-redesign/tour-ko.png), [Lịch trình](../../../.local/apm-01-redesign/itinerary.png), [Lịch giá](../../../.local/apm-01-redesign/accommodation-pricing.png), [Thông báo](../../../.local/apm-01-redesign/notifications.png).

### Kết quả kiểm thử

- Chrome trên `localhost:3000`: favicon và mascot tải được, bảng không tràn viewport tại năm chiều rộng, menu thao tác mở bằng Enter, Catalog empty/loading/503 và retry, dữ liệu KO/KRW khớp nguồn, editor Tour/Lưu trú, tất cả route deferred, CRM, dialog tạo nhân viên, SSE, logout và chặn CONSULTANT. Không có page error trong smoke.
- Production build đạt. Hai brand assets trong bundle có checksum khớp source. Admin unit test **4/4** đạt. Vite cảnh báo chunk chính lớn hơn 500 kB sau minify.
- PostgreSQL disposable: Notification đa tab/SSE fallback và workflow Admin/Consultant đạt ở lượt chạy chung. Kịch bản phân trang, stale version, quản lý nhân viên và logout đa tab hết thời gian chờ ở lượt chung và đạt khi chạy riêng với fixture mới. Kịch bản outage có chủ đích được skip. Fixture đã dọn.

### Giới hạn của bản review

Admin chưa có API đọc nháp, lịch sử và mức độ hoàn thiện của toàn bộ Catalog. Chỉ các bản thử trong tab có thể chỉnh, chọn theo nhóm và công khai giả lập. Dữ liệu nội bộ, chính sách ưu tiên giá, inventory và publication thực cần thiết kế API ở giai đoạn sau. APM-01 chỉ bàn giao UI local, không thay đổi trạng thái PROD-01.
