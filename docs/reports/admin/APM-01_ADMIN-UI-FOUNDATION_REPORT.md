# APM-01 — Admin UI Foundation

## Giai đoạn 06 · Final Acceptance Private Tour V1 · 2026-12-04

**READY_FOR_FINAL_OWNER_ACCEPTANCE.** Một vòng đời trên Chrome với tour synthetic mới và một lead synthetic. Giữ nguyên bằng chứng các đợt đã nghiệm thu.

| Nhóm kiểm tra mới | Kết quả |
|---|---|
| Tạo nháp → nhập nội dung VI/KO, giá, ảnh và lịch trình → preview → công khai | **PASS.** Preview tải dữ liệu đã lưu khi slug vẫn trả 404 ở Catalog công khai |
| Homepage, Marketplace, Destination → PDP → tính giá → Trip Builder → Consultation → CRM → Notification | **PASS.** Cả ba vị trí có thẻ dẫn đúng PDP. 4 người lớn tính 2.000.000 KRW. Gửi từ Trip Builder, nhận biên nhận và mở đúng snapshot CRM từ thông báo |
| Sửa giá → tạm ngừng bán → gỡ công khai | **PASS.** PDP nhận 2.040.000 KRW, CRM giữ 2.000.000 KRW. Customer nhận trạng thái tạm ngừng, sau gỡ công khai PDP trả 404 và cả ba liên kết hiển thị biến mất khỏi checklist |
| Admin integration tồn đọng 05.1 | **PASS.** Tái hiện lỗi kỳ vọng thông báo `loopback` và cập nhật hai assertions theo thông báo ingress hiện hành. Test đích trên PostgreSQL disposable đạt 1/1, gồm từ chối cấu hình ingress sai, cookie Secure và gate intake/OpenAPI |

### Đối chiếu F01–F10

| Hạng mục | Kết quả và nguồn bằng chứng |
|---|---|
| F01 · Shared Pricing Engine | **PASS** · 05.2, Admin và Public API dùng cùng engine |
| F02 · Customer PDP Pricing | **PASS** · 05.3, tính giá tự động, bảng giá, giới hạn đoàn và giao diện VI/KO |
| F03 · Commerce Conversion | **PASS** · 05.5 và E2E 06, Trip Builder, Consultation, CRM và Notification |
| F04 · Trạng thái kinh doanh và CTA | **PASS** · 05.5 và E2E 06, tạm ngừng và gỡ công khai |
| F05 · Product Placement | **PASS** · 05.4 và E2E 06, ba vị trí phân phối |
| F06 · Validation nghiệp vụ | **PASS** · 05.1, thời lượng, khách, bảng giá và lịch trình |
| F07 · Ổn định lưu | **PASS** · 05.1, revision, 409, 429 và gửi lưu trùng |
| F08 · Product Management Finalization | **PASS** · 05.6 và E2E 06, preview Admin, checklist, placement thực tế và Hội An là điểm phụ |
| F09 | **BLOCKED · đối chiếu** · Chưa có định nghĩa tiêu chí F09 trong hồ sơ nghiệm thu hiện có |
| F10 | **BLOCKED · đối chiếu** · Chưa có định nghĩa tiêu chí F10 trong hồ sơ nghiệm thu hiện có |

**Giới hạn V1.** Trip Builder lưu lựa chọn theo trình duyệt. Gửi tư vấn đang dùng chế độ synthetic local đã duyệt. Đoàn lớn và quote-only dùng tư vấn. Booking, thanh toán, tồn chỗ và xác nhận chỗ được hoãn. Chín ngành hàng còn lại nằm ngoài đợt triển khai.

**Tái sử dụng.** Catalog, placement, thẻ sản phẩm, khung PDP/gallery và cơ chế preview có xác thực có thể dùng lại cho các ngành hàng khác. Shared Consultation, CRM, snapshot theo thời điểm gửi, chống gửi trùng và Notification outbox là các phần dùng chung. Quy tắc giá và validation riêng từng ngành hàng cần đối chiếu trước khi tích hợp.

**Backlog.** Theo dõi cảnh báo kích thước bundle Vite ở Web MapLibre và các chunk lớn của Admin như ProductEditor/entry. Bằng chứng lấy từ build 05.4–05.6. Hoãn tối ưu bundle sang task hiệu năng riêng.

**Đề xuất đóng.** Chốt phạm vi Private Tour V1 đã xác minh sau khi Owner duyệt kết quả và bổ sung ánh xạ F09–F10. Tour synthetic được giữ ở trạng thái đã gỡ công khai để Owner xem lại hồ sơ và CRM.

[Admin tour synthetic](http://localhost:3000/admin/products/private-tours/05777ded-eff0-556c-a0c8-0481b14b1d47) · [Preview chỉ đọc](http://localhost:3000/marketplace/admin-preview/05777ded-eff0-556c-a0c8-0481b14b1d47?lang=vi) · [Lead CRM từ thông báo](http://localhost:3000/admin/leads/cd3c6030-a0a2-4acd-bce1-17403c381e37)

Ảnh Chrome [Preview](../../../.local/phase06/preview.png) · [Biên nhận](../../../.local/phase06/receipt.png) · [CRM](../../../.local/phase06/crm.png) · [Sau gỡ công khai](../../../.local/phase06/unpublished.png). [Kết quả test ingress](../../../.local/phase06/admin-ingress-test.txt).

## Đợt 05.6 · Product Management Finalization (F08) · 2026-12-04

**READY_FOR_OWNER_REVIEW** · **3 PASS, 0 FAIL, 0 BLOCKED**.

| Tiêu chí | Kết quả Chrome localhost |
|---|---|
| F08.1 · Xem trước sản phẩm | **PASS.** Bản nháp dùng renderer PDP hiện có, tải ảnh qua API Admin và đổi VI/KO trên desktop/mobile 390 px. Preview chỉ đọc, không có CTA tư vấn hoặc lưu hành trình. Phiên ẩn danh nhận HTTP 401 ở API preview và media Admin. Catalog công khai trả 404 với slug bản nháp |
| F08.2 · Checklist và vị trí hiển thị | **PASS.** Checklist dùng cùng kiểm tra Backend với thao tác công khai, đọc dữ liệu đã lưu và mở đúng mục chỉnh sửa. Đã kiểm tra dựa trên bản nháp thiếu lịch trình. Bản sao đủ điều kiện có ba vị trí đã cấu hình nhưng chưa xuất hiện khi còn nháp. Sau công khai, cả ba vị trí có liên kết mở nhanh. Sau gỡ công khai, cả ba trở về không hiển thị. Homepage xét nhóm mặc định, Marketplace xét kết quả tìm theo tên, Destination xét khu Gói Tour Riêng Đà Nẵng |
| F08.3 · Hội An phụ thuộc Đà Nẵng | **PASS.** Chọn Hội An trong điểm đến kết hợp, lưu và reload vẫn giữ lựa chọn. PDP công khai hiển thị Đà Nẵng · Hội An. Catalog lưu Hội An trong `secondaryDestinationIds`, tách khỏi `destinationIds`. Danh mục chính vẫn có đúng 10 điểm đến |

Migration 025 đã áp dụng trên PostgreSQL development. API và Admin typecheck đạt. Build API, Admin và Web đạt. Vite vẫn cảnh báo kích thước bundle. Bản sao synthetic đã gỡ công khai sau kiểm thử. Các kịch bản 05.1–05.5 đã nghiệm thu được giữ nguyên bằng chứng.

[Admin bản sao](http://localhost:3000/admin/products/private-tours/96f16996-1ed8-40f7-816d-75154af1e34a) · [Preview bản sao sau khi gỡ công khai](http://localhost:3000/marketplace/admin-preview/96f16996-1ed8-40f7-816d-75154af1e34a?lang=vi) · [Preview bản nháp hiện có](http://localhost:3000/marketplace/admin-preview/05e24813-6465-5012-ad85-013449164c54?lang=ko)

Ảnh Chrome [Preview desktop VI](../../../.local/phase05-6/preview-desktop-vi.png) · [Preview mobile KO](../../../.local/phase05-6/preview-mobile-ko.png) · [Checklist bản nháp](../../../.local/phase05-6/checklist-draft.png) · [Vị trí sau công khai](../../../.local/phase05-6/checklist-published.png) · [Hội An trên PDP](../../../.local/phase05-6/customer-hoi-an.png).

## Đợt 05.5 · Commerce Conversion (F03 + xác minh F04) · 2026-12-04

**READY_FOR_OWNER_REVIEW.** Pricing Panel gửi cấu hình đã chọn vào Shared Consultation hoặc lưu vào mục Tour riêng của Trip Builder hiện có. Lựa chọn lưu trên trình duyệt này, theo mã sản phẩm, và có thể mở lại PDP để chỉnh hoặc xóa trong Trip Builder. Khi mở lại, Trip Builder đọc Catalog và tính lại giá. Shared Consultation điền sẵn cấu hình, dùng điện thoại Hàn Quốc `+82` và giữ quy trình đồng ý, gửi lại và biên nhận hiện có.

Backend xác minh tour công khai và nhận tư vấn, kiểm tra khách, tuổi, ngày, gói và phụ thu, rồi tính lại theo cấu hình PostgreSQL. Đoàn vượt giới hạn và tour quote-only lưu trạng thái cần báo giá. Snapshot chứa tên tour/gói/phụ thu, ngày, khách, tuổi, tiền tệ, giá dự kiến và revision tại lúc gửi. Snapshot nằm trong bản ghi lead hiện có và được CRM đọc qua quyền chi tiết lead hiện có. Notification dùng outbox và worker hiện có.

| Kiểm thử | Kết quả |
|---|---|
| Chrome VI PDP → Shared Consultation → CRM → Notification | PASS · Lead synthetic có biên nhận, snapshot và thông báo nội bộ trỏ đến lead |
| Chrome PDP → Trip Builder → chỉnh sửa → tư vấn | PASS · Tư vấn từ Trip Builder tạo lead. Sửa từ 4 xuống 3 người lớn cập nhật còn 1.560.000 KRW và giữ sau reload |
| Chrome mobile KO, cấu hình nâng cao | PASS · Ngày 15/07/2027, trẻ 2 tuổi, gói Cao cấp và ghế trẻ em xuất hiện trong CRM với 2.822.750 KRW. Xóa lựa chọn và tải lại vẫn trống |
| Giá thay đổi và gửi trùng | PASS · Lead cũ giữ 1.840.000 KRW, lead mới nhận 1.844.000 KRW sau khi sửa Admin. Giá gửi thêm từ client bị từ chối. Mất phản hồi sau khi ghi thành công và thử lại trả cùng biên nhận HTTP 200 |
| Quote-only, đoàn vượt giới hạn, F04 | PASS · CRM nhận đúng lý do báo giá và tổng rỗng. Tạm ngừng bán khóa CTA và Backend từ chối intake mới. Gỡ công khai trả 404 trên Catalog và intake từ chối. Tour mẫu đã khôi phục |
| Hồi quy 05.3 | PASS · Dropdown đánh dấu đúng bậc, giảm xuống 3 khách tính 1.560.000 KRW. Chọn đoàn vượt giới hạn chuyển sang Liên hệ |

**Chốt nghiệm thu kỹ thuật:** 6 nhóm tiêu chí bắt buộc **PASS**, 0 **FAIL**, 0 **BLOCKED**. Đối chiếu bảng trên với kết quả kiểm thử và ảnh Chrome đã lưu. Không phát hiện tiêu chí bắt buộc còn thiếu. Không chạy lại các kịch bản đã PASS.

API và Admin typecheck, API 27/27 test, Web 39/39 test, production build Web và Admin đều đạt. Hai bundle vẫn có cảnh báo kích thước của Vite. Luồng gửi chỉ hoạt động với opt-in synthetic dev trên loopback. Runtime demo đang dùng opt-in local. Sau khi khởi động lại API bằng launcher mặc định, có thể nạp lại opt-in tại repo root bằng `./.local/phase05-5/start-api.ps1`. Cấu hình tương ứng của Vite nằm trong file môi trường development local bỏ qua Git.

[PDP tour mẫu](http://localhost:3000/marketplace/products/tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d#product-config) · [Trip Builder](http://localhost:3000/destinations/da-nang#trip-builder) · [CRM](http://localhost:3000/admin/leads) · [Notification Center](http://localhost:3000/admin/notifications)

Ảnh Chrome [Biên nhận PDP](../../../.local/phase05-5/private-tour-pdp-1.png) · [Tour đã lưu](../../../.local/phase05-5/trip-builder.png) · [Biên nhận mobile KO](../../../.local/phase05-5/mobile-ko-advanced.png) · [Snapshot CRM](../../../.local/phase05-5/crm-snapshot.png) · [Notification Center](../../../.local/phase05-5/notification.png).

## Đợt 05.4 · Product Placement (F05) · 2026-12-04

**READY_FOR_OWNER_REVIEW.** Placement Tour riêng được áp dụng độc lập từ cấu hình đã lưu trong Admin. Danh sách Marketplace và Gói Tour Riêng Đà Nẵng dùng bộ lọc riêng cho Tour riêng. Signature Journeys tiếp tục dùng placement Homepage. PDP tra theo slug và trạng thái công khai, độc lập với các vị trí phân phối. Catalog bổ sung `price.groupSizeTo` từ bậc giá đã lưu để các thẻ hiển thị đầy đủ khoảng khách. Thẻ Đà Nẵng dùng ảnh, tên, giá, tiền tệ, đơn vị và trạng thái từ Catalog, với liên kết trực tiếp đến PDP.

| Kiểm thử Chrome localhost | Kết quả |
|---|---|
| Tắt/bật Homepage trong Admin, tải lại Customer | PASS · Thẻ chỉ thay đổi trong Signature Journeys |
| Tắt/bật Marketplace trong Admin, tải lại Customer | PASS · Danh sách chính áp dụng cấu hình. Khu gợi ý đọc cùng placement. PDP vẫn truy cập được |
| Tắt/bật điểm đến trong Admin, tải lại Customer | PASS · Gói Tour Riêng Đà Nẵng ẩn/hiện đúng. Homepage và Marketplace giữ trạng thái |
| Công khai và kinh doanh | PASS · Gỡ công khai ẩn ở cả ba nơi và PDP trả 404. Khi tạm ngừng bán, thẻ hiển thị trạng thái, ẩn giá và vẫn mở được PDP. Đã khôi phục công khai, mở bán và ba placement của tour mẫu |
| Dữ liệu và điều hướng | PASS · Ba vị trí hiển thị 390.000 KRW/khách cho nhóm 9–12 khách, đúng tên và ảnh Catalog trên desktop VI và mobile KO. Link Đà Nẵng mở đúng PDP, panel 05.3 tính 1.840.000 KRW. Kiểm tra bổ sung giá VND theo đoàn và nhãn nhận báo giá bằng phản hồi Catalog kiểm soát |

Catalog dùng nguồn published-only ở runtime nghiệm thu. Kiểm tra thêm PDP của 9 bản nháp và 13 bản lưu trữ hiện có đều trả 404. Các thay đổi Admin được xác minh sau refresh và không cần rebuild giữa các lượt. API typecheck và 27/27 test API đạt. 39/39 test Web đạt. Production build Web với Marketplace bật và tắt đạt, còn cảnh báo kích thước bundle MapLibre.

[Admin](http://localhost:3000/admin/products/private-tours/7b4d34bf-d926-5906-a864-e9ab9240e84f) · [Homepage](http://localhost:3000/) · [Marketplace](http://localhost:3000/marketplace?category=tours) · [Đà Nẵng](http://localhost:3000/destinations/da-nang#private-packages) · [PDP](http://localhost:3000/marketplace/products/tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d)

Ảnh Chrome [Homepage VI](../../../.local/phase05-4/before-homepage.png) · [Marketplace VI](../../../.local/phase05-4/before-marketplace.png) · [Đà Nẵng VI](../../../.local/phase05-4/before-destination.png) · [Đà Nẵng mobile KO](../../../.local/phase05-4/mobile-destination.png).

## Đợt 05.3 · Customer PDP Pricing · 2026-12-04

### Tinh giản Pricing Panel · READY_FOR_OWNER_REVIEW

Header hiển thị đơn giá từ estimate hiện tại. Giá theo khách dùng `each` của Backend và ghi rõ bình quân. Giá theo đoàn dùng tổng đoàn. Dòng tổng mở chi tiết giá và chứa chú thích thuế. Điều kiện giá VI/KO được chuyển sang mục Chính sách & FAQ. CTA **Yêu cầu tư vấn** dùng hộp thoại demo.

Dropdown gói chỉ xuất hiện khi có từ hai gói. Một gói duy nhất được đưa vào estimate trực tiếp. Phụ thu tùy chọn được lọc theo điều kiện ngày và cuối tuần của API. Hợp đồng hiện tại cung cấp điều kiện ngày cho phụ thu và không có trường giới hạn theo tuổi hay gói dịch vụ.

| Chrome, cấu hình mặc định | Trước | Sau | Giảm |
|---|---:|---:|---:|
| Desktop KO · 1440×1000 | 873 px | 497 px | 43% |
| Mobile VI · 390×844 | 910 px | 497 px | 45% |

- **PASS.** Giảm từ 4 xuống 3 người lớn cập nhật đơn giá 460.000 → 520.000 KRW/khách và tổng 1.840.000 → 1.560.000 KRW. Tăng lại 4 người lớn khôi phục giá tương ứng. Cấu hình có trẻ 2 tuổi, 15/07/2027, gói Cao cấp và ghế trẻ em cho 564.550 KRW/khách và tổng 2.822.750 KRW.
- **PASS.** Chuyển KO/VI giữ lựa chọn. Chi tiết mở từ dòng tổng, điều kiện xuất hiện trong chính sách, CTA mở hộp thoại demo. Chuỗi tăng 2 → 12 khách gửi một POST. Chrome xác minh 429, thử lại sau 503 và phản hồi đến muộn. Production build Web với Marketplace bật đạt.
- Ảnh trước/sau: [Desktop trước](../../../.local/phase05-3/compact-before-desktop.png) · [Desktop sau](../../../.local/phase05-3/compact-after-desktop.png) · [Mobile trước](../../../.local/phase05-3/compact-before-mobile.png) · [Mobile sau](../../../.local/phase05-3/compact-after-mobile.png).

### Kết quả triển khai ban đầu

**READY_FOR_OWNER_REVIEW.** PDP Tour riêng dùng GET cấu hình và POST tính giá từ Public Pricing API 05.2. Khách chọn ngày, số người lớn, số trẻ và tuổi từng trẻ. Bậc áp dụng và tổng dự kiến lấy từ Backend. Bảng giá và chi tiết các khoản có thể mở rộng. Gói, phụ thu, mùa và điều kiện hiển thị theo cấu hình. Nhãn thuế lấy từ `terms.taxIncluded`. Thanh mobile dẫn tới Pricing Panel để tránh hai nơi hiển thị giá.

[Customer PDP](http://localhost:3000/marketplace/products/tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d) · [Admin tour mẫu](http://localhost:3000/admin/products/private-tours/7b4d34bf-d926-5906-a864-e9ab9240e84f)

| Tình huống | Admin / Public API 05.2 | Customer Chrome 05.3 | Kết quả |
|---|---:|---:|---|
| 4 người lớn, cấu hình mặc định | 1.840.000 KRW | 1.840.000 KRW | PASS |
| 4 người lớn + trẻ 2 tuổi, 15/07/2027, gói Cao cấp và ghế trẻ em | 2.822.750 KRW | 2.822.750 KRW | PASS |
| Giá bậc 4–5 khách sửa trong Admin | 460.000 → 461.000 KRW/khách | 1.840.000 → 1.844.000 KRW khi PDP nhận focus và đọc revision 35 | PASS |
| Khôi phục tour mẫu | Kiểm tra lại bản lưu Admin, revision 36 | 1.840.000 KRW tại PDP đang mở | PASS |

- **Chrome và API thật.** Tăng liên tiếp từ 2 lên 12 khách gửi một POST sau debounce 350 ms, tổng 12 khách đúng 4.680.000 KRW. Nút chặn tại giới hạn đoàn, tuổi 12 bị vô hiệu hóa theo cấu hình mẫu. Đổi KO/VI giữ tuổi, gói và tổng. Desktop 1440 px, mobile VI 390 px, không tràn ngang hoặc có lỗi JavaScript.
- **Chrome với phản hồi API kiểm soát.** PASS fixed KRW, group VND, quote-only, thiếu cấu hình 404, tạm ngừng và revision lệch. Khi revision GET và POST khác nhau, Customer tải cấu hình mới trước khi hiển thị tổng. PASS phản hồi đến muộn, 503 rồi thử lại, và 429 với đếm ngược theo `Retry-After`. Các lựa chọn được giữ trong lúc thử lại.
- **Build và phạm vi.** 39/39 test Web, production build với Marketplace bật và tắt đều PASS. Vite vẫn cảnh báo kích thước bundle MapLibre. Ngày khởi hành có thể để trống theo hợp đồng 05.2. Nút báo giá mở hộp thoại demo hiện có.

Ảnh Chrome: [Desktop KO](../../../.local/phase05-3/01-desktop-ko.png) · [2.822.750 KRW và chi tiết](../../../.local/phase05-3/02-advanced-ko.png) · [Mobile VI](../../../.local/phase05-3/03-mobile-vi.png) · [HTTP 429](../../../.local/phase05-3/04-rate-limit-ko.png) · [Giá cập nhật từ Admin](../../../.local/phase05-3/05-admin-synced-ko.png).

## Đợt 05.2 · Shared Pricing Engine (F01) · 2026-12-04

**READY_FOR_OWNER_REVIEW.** Admin và Public API dùng chung `previewPricing`. Public đọc cấu hình đã lưu từ view `superez_catalog.public_private_tour_pricing` (migration 024), giới hạn Tour riêng đã công khai, không phải minh họa, đang mở bán hoặc nhận yêu cầu báo giá. Mỗi yêu cầu đọc dữ liệu PostgreSQL hiện tại. Không đổi giao diện PDP.

### Hợp đồng Public API cho 05.3

Cùng origin, prefix `/api/v1/catalog/products/:slug/pricing`, không cần phiên Admin. Phản hồi dùng `Cache-Control: no-store`. `revision` là revision sản phẩm tại lúc đọc cấu hình.

| Endpoint | Hợp đồng |
|---|---|
| `GET /pricing` | `revision`, `mode` (fixed, tiered, group, quote-only), `currency` (KRW/VND), `minGuests/maxGuests`, `reference` (amount, mode, unit, tier), giá fixed/group hoặc `tiers[]`, `childRules[]`, `packages[]`, `seasons[]`, `surcharges[]` và `terms`. Tên, nhãn, điều kiện theo cặp `vi/ko`. Chỉ gửi ID phụ thu có `selectable: true` khi khách chủ động chọn. |
| `POST /pricing/estimate` | JSON `{adults, childAges?, departureDate?, packageId?, surchargeIds?}`. Tuổi là số nguyên 0–17. Backend tra quy tắc trẻ em, gói, phụ thu và bậc giá từ cấu hình đã lưu. Không nhận đơn giá hoặc tổng tiền từ client. |
| Kết quả estimate | `revision, mode, currency, partySize, departureDate, packageId, appliedTier, unit, baseUnitAmount, each, total, breakdown, terms`. `appliedTier` có `from/to/amount` khi tính theo số khách. `baseUnitAmount` là đơn giá cơ sở trước điều chỉnh theo `unit`. `each` là tổng dự kiến chia cả đoàn, làm tròn đến đơn vị tiền. `breakdown` gồm giá cơ sở, giá trẻ, điều chỉnh gói/mùa, phụ thu tổng và theo ID, mùa áp dụng. |
| Thuế và điều kiện | `terms.taxIncluded` nhận true/false/null và `terms.conditions` có VI/KO. Đây là thông tin thuế đã cấu hình. Engine chưa có thuế suất để tự tính thành khoản riêng. Nếu bỏ ngày thì không áp dụng điều chỉnh phụ thuộc ngày. |
| Trạng thái và lỗi | Quote-only hợp lệ trả HTTP 200, giá trị tiền `null`. HTTP 404 cho tour không đủ điều kiện hoặc chưa có cấu hình Pricing đã lưu, kể cả nháp, gỡ công khai, đóng bán hay minh họa. HTTP 422 cho dữ liệu hoặc lựa chọn không hợp lệ, có `error.fields`. Rate limit 30 yêu cầu/phút theo IP trên mỗi endpoint, JSON estimate tối đa 8 KiB. |

Public projection dùng danh sách trường cho phép, không trả giá vốn, lợi nhuận, nhà cung cấp hay ghi chú nội bộ. Kết quả mang tính dự tính và không xác nhận chỗ hoặc tạo giao dịch. Tour cũ chưa có cấu hình đã lưu có thể còn giá tóm tắt trên Catalog nhưng chưa dùng được endpoint estimate.

### Kết quả kiểm thử

| Trường hợp | Admin | Public |
|---|---:|---:|
| 4 người lớn, 15/03/2027, mặc định | 1.840.000 KRW | 1.840.000 KRW |
| 4 người lớn + 1 trẻ, 15/07/2027, Cao cấp và ghế trẻ em | 2.822.750 KRW | 2.822.750 KRW |

Fixture trước chỉ chọn nhóm 2–11 tuổi trên Admin và không lưu tuổi riêng. Public dùng tuổi 2, cận dưới của chính nhóm giá đó. Kiểm tra đủ 11 số khách từ 2 đến 12 dựa trên bảng đã lưu. Chrome lưu tạm bậc 4–5 từ 460.000 lên 461.000 KRW, Public trả 1.844.000 KRW tại cùng revision 33. Đã phục hồi giá 460.000 KRW và đối chiếu dữ liệu tour mẫu, ngoại trừ revision và thời điểm cập nhật.

PostgreSQL disposable đạt fixed, tiered, group, quote-only; KRW/VND; trạng thái nháp, gỡ, đóng bán và minh họa; tuổi hoặc số khách ngoài phạm vi, ngày sai, ID không hợp lệ, dữ liệu giá do client gửi và rate limit. API unit 27/27, typecheck và build API đạt. Chỉ áp dụng migration trên local/disposable.

[Public Pricing cấu hình tour mẫu](http://localhost:3000/api/v1/catalog/products/tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d/pricing) · [Admin tính thử mặc định](../../../.local/phase05-2/01-admin-base.png) · [Admin tính thử nâng cao](../../../.local/phase05-2/02-admin-advanced.png) · [Kết quả đối chiếu](../../../.local/phase05-2/sample-verification.json).

## Đợt 05.1 · Ổn định Admin Tour riêng · 2026-12-04

**READY_FOR_OWNER_REVIEW** cho F06 và F07. Thử trên bản sao QA ở localhost:3000. Bản sao đã gỡ công khai sau phép thử. Tour mẫu 5N4Đ được đối chiếu nguyên bản trước và sau, PDP vẫn mở. Không cần migration.

| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| F06 · Thời lượng và quy mô đoàn | PASS | Admin giữ giá trị sai, báo ngay tại trường. Kiểm tra 1 ngày, 5 ngày 9 đêm, 24 giờ 30 phút, số khách tối đa thấp hơn tối thiểu và bậc giá vượt quy mô đoàn. Backend trả 422 cho ngày/đêm và bậc giá không hợp lệ. [Số đêm](../../../.local/phase05-1/02-invalid-nights.png) · [Giờ/phút](../../../.local/phase05-1/11-day-duration-retained.png) |
| F06 · Lịch trình và công khai | PASS | Bản sao 5N4Đ lưu và mở lại đủ 6 ngày, giữ nội dung ngày dư. Admin và API chặn công khai. Sau khi nhân viên chủ động xử lý ngày dư, Chrome xác nhận công khai và gỡ công khai thành công. [Chặn công khai](../../../.local/phase05-1/08-publish-blocked.png) |
| F07 · Revision media | PASS | Đồng bộ cover và trả revision cuối giao dịch. Hai lần lưu ảnh liên tiếp qua Chrome trả 200, revision 3 rồi 4; mở lại nhận revision 4. Xung đột thật từ hai tab vẫn trả 409 và giữ bản đang chỉnh. [Hai lần lưu](../../../.local/phase05-1/05-media-consecutive.png) · [Xung đột hai tab](../../../.local/phase05-1/06-conflict-preserved.png) |
| F07 · Giới hạn tần suất và lưu trùng | PASS | API trả thời gian còn lại của bộ đếm. Chrome nhận phản hồi 429 mô phỏng có `Retry-After: 3`, giữ nội dung, đếm ngược, cho lưu lại khi hết hạn và chỉ gửi một PATCH từ hai submit liên tiếp. Kịch bản xác thực PostgreSQL kiểm tra bộ giới hạn thật. [Chrome](../../../.local/phase05-1/07-rate-countdown.png) |

Build Admin/API, Admin unit test 15/15 và API unit test 27/27 đạt. PostgreSQL disposable đạt tích hợp Catalog CRUD và tích hợp xác thực/RBAC. Lượt chạy toàn file Admin integration có một kiểm tra ngoài phạm vi thất bại vì kỳ vọng thông báo cấu hình production chứa `loopback`, trong khi cấu hình hiện tại trả `Admin requires its approved ingress and a 32-byte security key`.

[Admin tour mẫu](http://localhost:3000/admin/products/private-tours/7b4d34bf-d926-5906-a864-e9ab9240e84f) · [Customer PDP](http://localhost:3000/marketplace/products/tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d).

## Giai đoạn 03 · Kiểm tra Customer Website · 2026-12-04

**READY_FOR_OWNER_REVIEW.** Kiểm tra Chrome trên localhost:3000 với tour mẫu 5N4Đ. Thử sửa mô tả, tắt vị trí điểm đến, tạm ngừng kinh doanh, gỡ công khai rồi khôi phục qua giao diện Admin. Sau kiểm thử, dữ liệu nghiệp vụ khớp bản chụp trước thử và PDP mở lại. Không gửi yêu cầu tư vấn. Phát hiện Giai đoạn 02 giữ nguyên ở mục bên dưới.

| Mã | Kết quả | Quan sát Chrome |
|---|---|---|
| W01 Signature Journeys | PASS | Tour xuất hiện ở Tất cả và Gia đình. Thẻ dẫn đúng PDP. Vị trí Homepage dùng danh sách featured. [Chrome](../../../.local/phase03/W01-signature.png) |
| W02 Travel Your Way | PASS | Nhấn Gia đình mở Marketplace với `style=family&category=private-tours`, tìm thấy tour mẫu. [Chrome](../../../.local/phase03/W02-travel-your-way.png) |
| W03 Marketplace | PASS / UX ISSUE | Thẻ đúng tên, ảnh, điểm đến, Land tour, 5N4Đ, 2–12 khách, phong cách và giá từ 390.000 ₩. Tìm tên, lọc Đà Nẵng/Gia đình, sắp xếp theo tên và mở PDP đạt. Nhãn giá chỉ ghi «nhóm 9 khách», trong khi bậc Admin áp dụng 9–12. [Chrome](../../../.local/phase03/W03-marketplace.png) |
| W04 Điểm đến Đà Nẵng | FAIL | Tour hiện trong Gói Tour Riêng và vẫn hiện sau khi tắt placement điểm đến. Khu vực này đọc listing theo điểm đến. Card báo «Cần báo giá riêng», nút «Đang cập nhật», trong khi Marketplace có giá số và PDP đã mở. Bộ lọc phong cách Đà Nẵng dẫn đúng Marketplace. [Khi tắt placement](../../../.local/phase03/W04-destination-placement-off.png) |
| W05 Media PDP | PASS | Cover khớp Admin. Album có 2 ảnh, 1 video. Ảnh thứ hai tải và giải mã được, alt VI đúng. Video WebM phát qua trình xem trên PDP. [Ảnh thứ hai](../../../.local/phase03/W05-second-image.png) · [Video](../../../.local/phase03/W05-video.png) |
| W06 Thông tin và giới thiệu PDP | PASS | Tên, tóm tắt, mô tả, 3 điểm nổi bật, ngày/đêm, đoàn, điểm đến, Land tour và 3 nhãn phong cách khớp. Mã sản phẩm nội bộ chưa hiển thị trên PDP. [Chrome](../../../.local/phase03/W06-content.png) |
| W07 Lịch trình | PASS | Cả VI và KO có 5 ngày, 10 hoạt động, giờ, địa điểm, mô tả, bữa, lưu trú, phương tiện và ảnh hoạt động đã gắn. [VI](../../../.local/phase03/W07-itinerary-vi.png) · [KO](../../../.local/phase03/W07-itinerary-ko.png) |
| W08 Giá | MISSING / FAIL | PDP chỉ có giá từ và ngày, số người lớn/trẻ em. Không có bảng bậc giá, tuổi trẻ, gói, phụ thu, mùa, điều kiện giá và tổng tính thử. Nhập được 13 người lớn dù giới hạn là 12. Public DTO chỉ trả giá tóm tắt. [Admin](../../../.local/phase03/W08-admin-price.png) · [Customer](../../../.local/phase03/W08-customer-advanced.png) · [13 khách](../../../.local/phase03/W08-above-guest-limit.png) |
| W09 Bao gồm, chính sách và FAQ | PASS | 5 mục bao gồm, 3 không gồm, 3 chính sách và 2 FAQ đều đọc được sau khi mở các mục ở cả VI/KO. Các phụ thu cấu hình trong Pricing được ghi nhận ở W08. [VI](../../../.local/phase03/W09-open-policies-vi.png) · [KO](../../../.local/phase03/W09-open-policies-ko.png) |
| W10 Lựa chọn, Trip Builder và tư vấn | MISSING | Chọn ngày và số khách được. «Lưu vào hành trình» và «Yêu cầu tư vấn & báo giá» mở dialog minh họa, không có form ở PDP. Dialog Trip Builder gọi tour thật là «sản phẩm minh họa». Không phát sinh POST tư vấn. [Trip Builder](../../../.local/phase03/W10-trip-dialog.png) · [Tư vấn](../../../.local/phase03/W10-quote-dialog.png) |
| W11 Đồng bộ và trạng thái | PASS / FAIL | Sửa mô tả Admin hiện trên PDP sau refresh, không rebuild. Gỡ công khai làm API PDP trả 404. Tạm ngừng kinh doanh giữ PDP ở HTTP 200 nhưng PDP không hiện nhãn tạm ngừng và vẫn có cả hai CTA. Khôi phục công khai/mở bán và so sánh dữ liệu đạt. [Sửa mô tả](../../../.local/phase03/W11-edit-reflected.png) · [CTA khi tạm ngừng](../../../.local/phase03/W11-paused-ctas.png) · [Khôi phục](../../../.local/phase03/W11-restored.png) |
| W12 KO/VI và màn hình | PASS | Tên đúng ở hai locale, đối chiếu nội dung ở W06/W07/W09. Desktop 1440 px và mobile 390 px. Mobile không tràn chiều ngang, CTA cuộn đến khu vực cấu hình. [KO desktop](../../../.local/phase03/W12-KO-desktop.png) · [VI mobile](../../../.local/phase03/W12-VI-mobile.png) |

### Đối chiếu dữ liệu Admin → Customer

| Nhóm dữ liệu | Giá trị Admin | Customer |
|---|---|---|
| Định danh và phân loại | Tên VI/KO, Đà Nẵng, Land tour, 5N4Đ, 2–12, Gia đình/Nghỉ dưỡng/Văn hóa | Thẻ Marketplace và đầu PDP hiển thị đúng. Mã nội bộ chỉ ở Admin. Hội An nằm trong tên và lịch trình. |
| Media và nội dung | Cover, 2 ảnh, 1 clip, tóm tắt, mô tả, 3 điểm nổi bật | PDP hiển thị và phát clip. Tóm tắt, mô tả và điểm nổi bật khớp. |
| Lịch trình và điều kiện | 5 ngày, 10 hoạt động; 5 bao gồm, 3 không gồm, 3 chính sách, 2 FAQ | Đủ dữ liệu trên PDP VI/KO, kể cả giờ, địa điểm, bữa và ảnh hoạt động. |
| Giá cơ bản | 4 người lớn, 15/03/2027, mặc định → 1.840.000 ₩ | Chọn cùng ngày và 4 khách. PDP vẫn «Báo giá riêng», giá tham chiếu từ 390.000 ₩. |
| Giá nâng cao | 4 người lớn + 1 trẻ 2–11 tuổi, 15/07/2027, Cao cấp và ghế trẻ em → 2.822.750 ₩ | Nhập được ngày và số lượng, thiếu tuổi/gói/phụ thu, nên không thể mô phỏng cùng điều kiện hay đối chiếu tổng số. |
| Phân phối và trạng thái | Homepage, Marketplace, điểm đến; công khai/mở bán | Homepage chọn featured, Marketplace có thẻ, PDP 404 sau gỡ. Card Đà Nẵng không theo placement; PDP chưa khóa CTA khi tạm ngừng. |

### Ưu tiên tổng hợp cho Giai đoạn 04

- **P1 — Giá Customer.** Thiếu biểu giá và tính thử có cùng nguồn với Admin; điểm đến hiện giá liên hệ dù Catalog có giá số và PDP nhận trên giới hạn đoàn. Đề xuất dùng đầu vào/đầu ra báo giá công khai có phạm vi, áp dụng giới hạn đoàn và kiểm thử cùng một cấu hình ở Admin/Customer.
- **P1 — Kinh doanh và hành động.** PDP vẫn hiện CTA khi đóng bán, Trip Builder và tư vấn hiện dialog minh họa trên sản phẩm thật. Kiểm tra trạng thái kinh doanh trước CTA, nối lựa chọn với luồng được duyệt và dùng thông báo đúng trạng thái khi capability chưa có.
- **P2 — Placement và nhãn giá.** Card Đà Nẵng không tuân theo placement và không mở PDP từ card mẫu. Nhãn giá Marketplace thiếu cận trên của khoảng áp dụng. Cần thống nhất điều kiện danh sách theo vị trí, tuyến chi tiết và dữ liệu khoảng khách.

PDP mẫu dựa trên Catalog và lịch trình đã lưu. Nhánh fixture PDP kiểm tra `illustrative` trước khi thêm dữ liệu trong development; nội dung minh họa được xác nhận ở hai dialog W10. Không sửa source trong lượt kiểm tra.

[Customer PDP](http://localhost:3000/marketplace/products/tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d) · [Admin tour mẫu](http://localhost:3000/admin/products/private-tours/7b4d34bf-d926-5906-a864-e9ab9240e84f).

## Giai đoạn 02 · Kiểm tra Admin Tour riêng · 2026-12-04

**READY_FOR_OWNER_REVIEW.** Kiểm tra bằng Chrome trên localhost:3000. Các thay đổi dữ liệu chức năng được thử trên bản sao, sau đó lưu trữ bản sao. Trên tour mẫu, kiểm tra trực tiếp gỡ công khai và công khai lại. Đối chiếu bản ghi trả cho Editor trước và sau xác nhận dữ liệu nghiệp vụ trùng nhau, ngoại trừ revision và thời gian cập nhật.

| Màn hình | Kết quả | Bằng chứng và đề xuất |
|---|---|---|
| Tổng quan | PASS | Đối chiếu trạng thái công khai, 5N4Đ, 2–12 khách, giá từ 390.000 KRW, 2 ảnh và 1 video. [Chrome](../../../.local/phase02/01-final-original.png) |
| Thông tin & phân loại | FAIL / MISSING / UX ISSUE | Thay điểm đến, ngày/đêm, phong cách, số khách rồi mở lại thành công. Bản sao 5 ngày 9 đêm vẫn lưu HTTP 200 và giữ sau reload. Nhập 1 ngày bị hoàn nguyên về 5 mà không giải thích. Hội An thiếu trong bộ chọn điểm đến. Bổ sung validation liên trường ở Admin/API và báo lỗi tại ô. Xem xét bổ sung Hội An vào danh mục. [5 ngày 9 đêm](../../../.local/phase02/02-invalid-5-days-9-nights-saved.png) |
| Quản lý giá | PASS | Lưu giá cố định, đọc lại năm bậc giá, chặn bậc chồng lấn. Mô phỏng 4 khách giá gốc 1.840.000 KRW, gói cao cấp + mùa hè + phụ thu 2.376.000 KRW, thêm một trẻ 2–11 tuổi 2.822.750 KRW. [Bậc chồng lấn](../../../.local/phase02/03-overlap.png) · [Mô phỏng nâng cao](../../../.local/phase02/03-child-season-package-surcharge.png) |
| Hình ảnh & Video | FAIL | Thêm/thay/gỡ/sắp xếp, đổi ảnh đại diện và lưu video qua reload đạt. Nguồn video không hỗ trợ bị chặn. Lưu chỉnh ảnh liên tiếp tái hiện HTTP 409 `CATALOG_REVISION_CONFLICT`, request `87515572-54ce-48cf-a1b2-d4d21dd17608`. Lượt đối chiếu thấy PATCH lần hai gửi revision 3, cập nhật thành công, lần GET sau đó trả revision 5. Source có nhánh đồng bộ ảnh bìa bằng UPDATE riêng sau khi đã lấy bản ghi trả về. Đề xuất trả revision cuối giao dịch và kiểm thử hai lần lưu media liên tiếp. [Lượt lưu 409](../../../.local/phase02/04-media-save-2-http-409.png) · [Nguồn video lỗi](../../../.local/phase02/04-invalid-video-link.png) |
| Nội dung giới thiệu | PASS | Mô tả VI/KO và điểm nổi bật lưu qua reload. Thiếu bản dịch KO báo tại hàng. Sắp xếp và xóa điểm nổi bật đạt. [Thiếu KO](../../../.local/phase02/05-missing-ko.png) |
| Lịch trình | PASS | Thêm, sửa, xóa và đổi thứ tự ngày/hoạt động. Giờ kết thúc trước giờ bắt đầu bị chặn tại trường. Bản sao giữ ngày thứ sáu và đánh dấu vượt thời lượng. Xóa ngày thấp hơn số ngày cấu hình tạo lại một ô ngày trống. [Giờ sai](../../../.local/phase02/06-invalid-time.png) · [Ngày vượt thời lượng](../../../.local/phase02/06-overflow-preserved.png) |
| Bao gồm / Không gồm | PASS / UX ISSUE | Thêm nhanh, chỉnh VI/KO, đổi thứ tự, chuyển nhóm và xóa qua reload đạt. Lượt kiểm tra liên tục gặp HTTP 429, request `065def3a-d6e2-4701-a28d-057b1546886e`. Chạy lại sau thời gian chờ đạt. Đề xuất chỉ dẫn thời điểm thử lại và giữ form đang chỉnh. [Lượt đạt](../../../.local/phase02/07-services-retest.png) |
| Chính sách & FAQ | PASS | Thêm chính sách VI/KO, nhân bản/sửa/sắp xếp/xóa FAQ, xóa chính sách thử và xác nhận dữ liệu sau reload. [Chrome](../../../.local/phase02/08-policy-retest.png) |
| Hiển thị website | PASS | Ba vị trí lưu/reload. Bật vị trí trên bản nháp không mở Customer. Gỡ công khai tour mẫu làm PDP trả 404. Công khai lại thành công, giữ nguyên ba vị trí và dữ liệu ban đầu. [PDP khi gỡ](../../../.local/phase02/09-unpublished-customer.png) · [Admin sau khôi phục](../../../.local/phase02/09-restored-admin.png) |

[Admin tour mẫu](http://localhost:3000/admin/products/private-tours/7b4d34bf-d926-5906-a864-e9ab9240e84f) · [Customer PDP](http://localhost:3000/marketplace/products/tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d). Phạm vi này chỉ kiểm thử và ghi nhận lỗi.

## Đồng bộ Phong cách du lịch · 2026-12-04

- Admin lưu liên kết theo ID trong `superez_catalog.product_styles`. Truy vấn chỉ đọc PostgreSQL development ghi nhận 39 liên kết, gồm các bản ghi `outdoor` cũ. Catalog trả mảng `styles` và lọc đúng tham số `style`. Danh mục dùng chung giữ nguyên các ID và nhãn KO/VI.
- Marketplace gửi `style` độc lập với `category`. Travel Your Way dẫn vào Marketplace theo phong cách của Tour riêng. Signature Journeys lọc tour công khai được cấu hình trên homepage và hiển thị nhãn thu được từ sản phẩm.
- Trang điểm đến dẫn vào Marketplace với cả điểm đến và phong cách. Các lựa chọn lấy từ tối đa 50 tour công khai đầu tiên của điểm đến. Gói Tour riêng Đà Nẵng dùng nhãn từ Catalog. PDP hiển thị các phong cách đã gắn và cho phép mở danh sách cùng phong cách.
- Chrome localhost:3000 kiểm tra chọn/bỏ Golf tại Admin, đọc lại nháp, công khai tour kiểm thử, xác minh Catalog, Marketplace, Travel Your Way, Signature Journeys, Đà Nẵng và PDP. Nhãn Gia đình đúng ở cả KO và VI. Tour synthetic đã được gỡ công khai và lưu trữ. Unit test Admin 15/15, Web 39/39, build Admin/Web và typecheck API đạt. Thay đổi dùng schema và runtime hiện có.

## Hoàn thiện bốn tab Product Editor Tour riêng · 2026-12-04

**READY_FOR_OWNER_REVIEW.** Các thay đổi nằm trong Admin và dùng luồng Lưu của Product Editor.

- **Lịch trình.** Tái sử dụng Itinerary Builder, API lịch trình, Media Library và bộ sắp xếp theo ID. Bổ sung kéo thả ngày, thêm/nhân bản ngày cho tour nhiều ngày và xác nhận trước khi xóa. Khi đổi thời lượng, giữ ngày có nội dung và hiển thị cảnh báo nếu vượt số ngày.
- **Bao gồm / Không gồm.** Hai danh sách chỉnh sửa VI/KO, thêm nhanh theo lựa chọn, chuyển nhóm, kéo thả và cảnh báo trùng hoặc mâu thuẫn theo nội dung. Lưu vào các loại nội dung Catalog hiện có.
- **Chính sách & FAQ.** Từng mục mở độc lập, có nội dung VI/KO và trạng thái đủ thông tin. Mẫu chính sách chỉ điền tiêu đề. FAQ có thao tác nhân bản. API lưu plain text và không có trường loại chính sách riêng.
- **Hiển thị website.** Tách trạng thái công khai, bán và cài đặt ba vị trí. Checklist dùng dữ liệu Editor và phân biệt điều kiện bắt buộc với khuyến nghị. Backend vẫn xác nhận khi công khai. Xem trước dùng modal Admin hiện tại. Liên kết PDP thật dành cho tour đã công khai. API chưa có preview nháp qua canonical PDP hay xác nhận hiện diện thực tế theo từng vị trí.

Chrome trên `localhost:3000` xác minh bốn tab không tràn chiều ngang ở 1280, 1440 và 1920 px. Tour synthetic kiểm tra thêm nhanh và chuyển nhóm, lưu chính sách và nhân bản FAQ, bật Marketplace và refresh, lưu lịch trình trong ngày, kéo thả ngày trong tour nhiều ngày và thêm ngày linh hoạt. Tour kiểm thử đã được lưu trữ. Admin unit test 15/15 và production build đạt, Vite báo một số bundle vượt 500 kB. [Mở danh sách Tour riêng](http://localhost:3000/admin/products/private-tours).

## Sửa lưu Nội dung giới thiệu Tour riêng · 2026-12-04

Log request `8b17d19d-b4e4-40e2-8bed-d2b5e5b5571d` ghi PATCH trả 422, không có payload hoặc lỗi chi tiết để quy kết chính xác trường của request gốc. Tái hiện 422 khi điểm nổi bật thiếu VI hoặc KO. PostgreSQL cũng ghi nhận lỗi quyền ghi riêng biệt đối với nội dung tour đã công khai. Migration 022 cho phép Admin chỉnh nội dung tour đã công khai hoặc đã gỡ công khai, giữ nguyên các ràng buộc dữ liệu.

Chrome dùng tour synthetic trên localhost:3000 để xác minh lỗi hiện tại ô KO, nội dung VI/KO giữ sau lỗi PATCH, các thao tác thêm/sửa/đổi thứ tự/xóa giữ qua refresh và Customer PDP nhận nội dung sửa sau công khai. Tour thử đã được gỡ công khai và lưu trữ. API trả chi tiết trường được kiểm thử trên PostgreSQL disposable với bản code mới. Migration 022 đã áp dụng trên development, API dùng chung chưa restart.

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

### Tải danh mục điểm đến trong Thông tin & phân loại

- `GET /api/v1/admin/catalog/destinations` qua cổng 3000 trả 200 với đủ 10 điểm đến khi có phiên Admin và 401 `AUTH_REQUIRED` khi thiếu phiên. Lỗi tải trong phiên hợp lệ chưa tái hiện trên runtime development hiện tại.
- Khi chưa có danh mục, form vẫn hiển thị điểm đến chính và các điểm đến kết hợp từ hồ sơ đã lưu. Người dùng có thể thử lại bằng nút hỗ trợ VI/KO. Dấu bắt buộc nằm cùng dòng với nhãn điểm đến chính.
- Chrome trên PostgreSQL disposable đạt luồng chọn, lưu, tải lại, đổi VI/KO, mô phỏng lỗi 500 và thử lại. PATCH khi sửa tên trong lúc lỗi giữ nguyên các điểm đến kết hợp. Admin production build và 3 kiểm thử phân loại đạt.

### Lưu cấu hình Quản lý giá Tour riêng

- Request `6a81cdb0-efb4-4ac6-a47f-04ed59a21db5` ghi nhận PATCH draft trả 422. Log lưu mã trạng thái, không lưu payload gốc. Probe trên API development cũ trả 200 với payload cơ bản và trả 422 `VALIDATION_FAILED` khi chỉ thêm `childRules` hoặc `groupAmount`. API hiện tại trả 200 với payload V2 và tính giá trẻ em miễn phí bằng 0.
- PATCH trả đường dẫn trường vi phạm schema hoặc quy tắc giá. Editor giữ dữ liệu nhập, mở nhóm chứa lỗi, cuộn và đặt focus vào trường đó. Cấu hình chưa thêm vẫn là tùy chọn. Các hàng đã thêm tiếp tục được kiểm tra.
- Chrome và truy vấn trực tiếp JSONB trên PostgreSQL disposable xác minh giá trẻ 0 tuổi miễn phí, phụ thu cuối tuần không thiết lập ngày, gói chuẩn 0, giá mùa và thuế. Kịch bản cũng xác minh PATCH 422 khi bỏ tên gói, sửa rồi lưu thành công và đọc lại sau refresh. Production build Admin và typecheck API đạt.

### Giới hạn của bản review

Admin chưa có API đọc nháp, lịch sử và mức độ hoàn thiện của toàn bộ Catalog. Chỉ các bản thử trong tab có thể chỉnh, chọn theo nhóm và công khai giả lập. Dữ liệu nội bộ, chính sách ưu tiên giá, inventory và publication thực cần thiết kế API ở giai đoạn sau. APM-01 chỉ bàn giao UI local, không thay đổi trạng thái PROD-01.


---

## Redesign Tổng quan & Thông tin & phân loại Tour riêng · 2026-12-03

**READY_FOR_OWNER_REVIEW (`WEB_AGENT` phối hợp `ADMIN_AGENT`).** Đã hoàn thiện và đồng bộ hai màn hình chính trong Private Tour Product Editor cùng PostgreSQL, Admin API, Public Catalog API và Customer Website:

1. **Database Migration bổ sung (`021_private_tour_classification.sql`) & Runtime Grants:**
   - Thêm các cột tùy chọn `duration_nights smallint CHECK (0..30)`, `service_mode text CHECK ('package'|'land-tour'|'custom')`, `product_code text` (unique index không phân biệt hoa thường) vào `superez_catalog.products`. Không tự suy diễn/backfill giá trị cho dữ liệu cũ (`45` hồ sơ, `29` tour trên `superez_lead_dev` giữ nguyên `nights=0, modes=0, codes=0`).
   - Mở rộng `product_styles` CHECK thêm `discovery`, `golf`, `honeymoon`, `nature` (giữ `outdoor` tương thích ngược), nâng tổng hệ taxonomy lên 10 phong cách chuẩn + 1 legacy.
   - Mở rộng view `product_projection` / `published_products` / `preview_products` xuất thêm `duration_nights`, `service_mode`, `product_code`, `min_guests`, `max_guests`. Bổ sung quyền `SELECT` trên `superez_catalog.destinations` và `DELETE` trên `superez_catalog.product_destinations`.

2. **Backend API & Public DTO (`apps/api`):**
   - Admin API bổ sung `GET /api/v1/admin/catalog/destinations` và `GET /api/v1/admin/catalog/slug-availability`, hỗ trợ `additionalDestinations`, `durationNights`, `serviceMode`, `productCode`, `11` styles trong `PATCH /catalog/drafts/:productId`, phân biệt lỗi `DUPLICATE_PRODUCT_SLUG` / `DUPLICATE_PRODUCT_CODE`, và cho phép `service_format = 'flexible'` khi công khai sản phẩm.
   - Public Catalog API (`/api/v1/catalog/products`, `/products/featured`, `/products/:slug`) xuất thêm `durationNights`, `serviceMode`, `minGuests`, `maxGuests` và hỗ trợ filter 11 styles.

3. **Admin UI & Đồng bộ Customer Website:**
   - **Tổng quan (`TourOverview.tsx`):** Bố cục thương mại 3 khu vực (Media 55% + Giá bán & Thông tin tóm tắt 45% với Lightbox; Tiến độ hoàn thiện thực tế 8 hạng mục; Hiển thị website tách bạch cấu hình vs đủ điều kiện công khai).
   - **Thông tin & phân loại (`TourClassificationEditor.tsx`):** 6 nhóm chuẩn (`Thông tin cơ bản`, `Loại tour & thời lượng`, `Hình thức dịch vụ`, `Phong cách du lịch` 10 chips, `Quy mô đoàn`, `Thiết lập nâng cao` mặc định thu gọn). Hỗ trợ tìm kiếm đa điểm đến kết hợp, nhập ngày/đêm hoặc giờ/phút kèm xem trước VI/KO trực tiếp, cảnh báo không phá hủy đối với lịch trình và bảng giá theo bậc, kiểm tra trùng slug, và chuyển đổi VI/KO giữ nguyên dữ liệu đang sửa.
   - **Customer Website (`Marketplace`, `SignatureJourneys`, `ProductDetailFoundation`):** Đồng bộ `formatCatalogDuration`, 10+1 phong cách chuẩn và hiển thị thời lượng / quy mô khách / hình thức dịch vụ từ Catalog DTO thực tế.

4. **Kết quả kiểm thử:**
   - `@superez/admin` tests: **12/12 PASS** (`tour-classification.test.ts`, `tour-overview.test.ts`); `@superez/api` unit tests: **22/22 PASS**; `@superez/web` unit tests: **39/39 PASS**.
   - Production builds & Typecheck cả 3 workspace (`@superez/admin`, `@superez/api`, `@superez/web`): **PASS**.
   - E2E Chrome (zoom 100%) + PostgreSQL disposable: xác minh đầy đủ VI/KO, 3 loại tour (`day`/`flexible`/`multi-day` `5N4Đ` & `4N3Đ`), điểm đến chính + kết hợp (`Đà Nẵng` + `Huế`), `Land tour`, 6/10 phong cách, validation quy mô đoàn + cảnh báo bảng giá theo bậc, kiểm tra trùng slug, lưu & reload trình duyệt, đồng bộ `Tổng quan`, `Quản lý giá`, `Lịch trình`, `Danh sách Tour riêng` và view `published_products` công khai với `0` lỗi console sau đăng nhập.
   - Customer Website (`http://localhost:3000/`, `/marketplace?category=tours`) xác minh Chrome `1440×900` với `0` lỗi console.

---

## Hoàn thiện màn Quản lý giá — Tour riêng (V2) · 2026-12-03

**READY_FOR_OWNER_REVIEW (`WEB_AGENT` phối hợp `ADMIN_AGENT`).** Đã hoàn thiện màn Quản lý giá cho Tour riêng trên nền Pricing Engine hiện có (`apps/api/src/modules/admin/tour-pricing.ts`) và giao diện 2 cột `TourPricingManager.tsx`, lưu trực tiếp vào PostgreSQL và đồng bộ sang Tổng quan và Customer Website:

1. **Pricing Engine & Lưu trữ PostgreSQL (`apps/api`):**
   - Mở rộng `tourPricingSchema`, `projectPricing`, `previewPricing` và `catalog-drafts.ts` hỗ trợ đồng bộ 4 hình thức giá: `fixed` (Giá cố định trên mỗi khách), `tiered` (Giá theo số lượng khách), `group` (Giá trọn đoàn, lưu `price_unit = 'group'`) và `quote-only` (Liên hệ báo giá, tự động chuyển `sales_status` về `'inquiry'` nếu đang `'open'`). Không cần SQL migration mới (`private_tour_pricing.configuration` JSONB và `products.price_unit` đã hỗ trợ sẵn).
   - Bổ sung 5 cấu hình giá mở rộng áp dụng toàn hành trình (không nhân số ngày): giá trẻ em theo độ tuổi (`free`/`fixed`/`percent`), phụ thu lễ Tết/cuối tuần/dịch vụ chọn thêm (`per-person`/`per-group`), gói dịch vụ (`standard`/`premium`/`custom`), giá theo mùa (`dateFrom..dateTo`) và điều kiện giá, thuế (`taxIncluded`) & ghi chú song ngữ VI/KO. Kiểm tra chặt chẽ chồng lấn khoảng khách, độ tuổi trẻ em và khoảng ngày mùa.

2. **Giao diện Admin & Trải nghiệm sử dụng (`apps/admin`):**
   - Giữ nguyên bố cục 2 cột (65% thiết lập / 35% tính thử & giá website sticky), không hiển thị giá vốn/lợi nhuận/biên lợi nhuận, đọc trực tiếp quy mô đoàn từ `Thông tin & phân loại` kèm liên kết chỉnh sửa nhanh, và mặc định thu gọn toàn bộ 5 nhóm cấu hình bổ sung.
   - Hỗ trợ đầy đủ KRW/VND và chuyển đổi VI/KO trực tiếp; cột phải tính thử chi tiết theo số khách người lớn, số trẻ em từng độ tuổi, ngày khởi hành (mùa + cuối tuần + lễ), gói dịch vụ và phụ thu chọn thêm qua `/api/v1/admin/catalog/tours/pricing-preview`.
   - Đồng bộ `TourOverview.tsx` / `tourOverviewModel.ts` hiển thị chính xác cả 4 hình thức giá (bao gồm đơn vị `trọn đoàn` / `단체`).

3. **Kết quả kiểm thử:**
   - `@superez/api` unit tests: **25/25 PASS** (gồm `tests/unit/tour-pricing.test.ts`); `@superez/admin` tests: **12/12 PASS**; `@superez/web` tests: **39/39 PASS**.
   - Typecheck và production builds (`@superez/admin` kể cả Ajv standalone schema compile, `@superez/api`, `@superez/web`): **PASS**.
   - E2E Chrome thực tế (`1440×900`, zoom 100%) trên PostgreSQL disposable (`55432`): xác minh đủ 4 chế độ giá (`fixed` KRW, `tiered` + 5 nhóm cấu hình bổ sung + cảnh báo chồng lấn + tính thử 1.892.000 ₩, `group` VND 18.500.000 ₫ / đoàn, `quote-only`), lưu/reload, VI/KO, đồng bộ `Tổng quan`, bảng `products` + `published_products` và Customer Marketplace (`http://localhost:3000/marketplace?category=tours`) với `0` lỗi console.
