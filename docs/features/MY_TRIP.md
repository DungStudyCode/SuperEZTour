# MY-TRIP-01 · Chuyến đi của tôi

**MT01_OWNER_ACCEPTED · MT02_DATA_CONTRACT_READY_FOR_REVIEW**

Một nơi để khách gom dịch vụ và nhu cầu cho hành trình riêng, xem ước tính có căn cứ và chuyển yêu cầu sang đội tư vấn. Lưu chuyến đi không giữ chỗ, không chốt giá và không phát sinh nghĩa vụ thanh toán. V1 không có checkout, booking, inventory hold, voucher, tài khoản khách hay đồng bộ thiết bị.

## Hệ thống hiện có

| Thành phần | Đã có | Giữ, bổ sung hoặc thay đổi |
|---|---|---|
| Điểm vào và Trip Builder | Header dẫn về Đà Nẵng `#trip-builder`. Provider theo điểm đến có wizard 7 bước, mặc định dịch vụ, preselect và reset. | Giữ các điểm vào, đưa về một chuyến đi dùng chung. Tách cấu hình điểm đến và sở thích khỏi danh sách sản phẩm. Đổi điểm đến không làm mất dòng đã lưu. Demo khởi đầu không tự chọn dịch vụ trả phí. [Header](../../apps/web/src/components/layout/Header/Header.jsx) · [Provider](../../apps/web/src/features/destinations/context/TripBuilderContext.jsx) |
| Tour đã lưu | Private Tour PDP lưu lựa chọn theo product UUID trong localStorage, ghi đè cùng UUID. SavedPrivateTours hỗ trợ xem, sửa qua PDP và xóa. | Tái sử dụng cấu hình Tour. Bổ sung ID dòng riêng, xử lý nhiều cấu hình, storage có version và migration local có xác nhận. Không nhập giá snapshot cũ vào tổng. [Pricing panel](../../apps/web/src/features/commerce/product-detail/private-tour/PrivateTourPricingPanel.jsx) · [Saved tours](../../apps/web/src/features/destinations/components/TripBuilderMorph/SavedPrivateTours.jsx) |
| Catalog và capability | Shared Catalog PostgreSQL có danh mục, điểm đến, UUID, revision, publication và sales status. Shared Commerce có validator, publication policy, formatter và resolver fail-closed; taxonomy fixture của Foundation khác danh mục Catalog thật. | Dùng Catalog IDs làm nguồn nghiệp vụ, adapter chuyển DTO cho UI. Giữ capability guards và phân biệt dữ liệu fixture với production. Không tạo catalog mới. [Catalog](../../apps/api/src/modules/catalog/routes.ts) · [Booking resolver](../../apps/web/src/features/commerce/booking/bookingModeResolver.js) |
| Pricing | Private Tour có backend estimate theo lựa chọn và pricing revision. Foundation có calculator/formatter. Accommodation có metadata và adapter UI, chưa có căn cứ tính giá lưu trú đầy đủ cho V1. | Backend estimate là nguồn giá có thẩm quyền. Dùng formatter hiện có. Giữ Reference Price ngoài tổng tiền. Dịch vụ chưa có estimator hiển thị cần báo giá. Giữ Accommodation Wave 02 locked. [Tour estimator](../../apps/api/src/modules/catalog/tour-pricing-routes.ts) · [Accommodation adapter](../../apps/web/src/features/commerce/product-detail/accommodation/accommodationPricingAdapter.js) |
| Consultation | Shared form, validation, nhận biên nhận, idempotency/retry. Contract v1 có tối đa một object `privateTour`; wizard cũ không có luồng gửi chuyến đi nhiều dòng. Intake thực tế chưa được mở; synthetic Hanoi chỉ chạy trong môi trường được duyệt. | Giữ form, consent, taxonomy lỗi và retry. Đề xuất mở rộng contract intake theo version có giới hạn, dùng một endpoint/CRM hiện có. Không nhét dòng sản phẩm vào ghi chú hay gửi nhiều lead. [Consultation](CONSULTATION.md) · [Contract v1](../../packages/contracts/consultation/v1/request.schema.json) |
| Admin CRM | Có lead list/detail, phân công, trạng thái, ghi chú, scoped reveal, audit/notifications. | Thêm phần hành trình trong lead detail để đọc snapshot và tình trạng từng dòng. Dùng lại owner, trạng thái, audit và RBAC hiện có. [Admin Leads API](../../apps/api/src/modules/admin-leads/routes.ts) · [Lead Drawer](../../apps/admin/src/features/leads/LeadDrawer.tsx) |

## Customer V1

1. **Quản lý chuyến đi (PO01, PO03, PO04):** Tạo, đặt tên, mở, chuyển và xóa nhiều chuyến trên cùng trình duyệt. Từ Header, Home, Destination, Marketplace và PDP, cho chọn chuyến đích hoặc tạo chuyến mới. Mỗi chuyến có UUID riêng và hỗ trợ nhiều điểm đến. Dòng giữ UUID riêng, UUID sản phẩm, category ID, destination ID, cấu hình và revision. Slug dùng để điều hướng.
2. **Thêm (PO05, PO06):** Kiểm public DTO, publication, Sales Status và capability. Chặn thêm Published/Closed ở mọi điểm vào và khi nhập draft cũ. Nếu dòng đã lưu sau đó đóng bán, đánh dấu không khả dụng. Gộp theo cấu hình và ngày sử dụng, tuân thủ quy tắc từng loại sản phẩm.
3. **Sửa, xóa và lưu:** Chỉ sửa chuyến đang chọn. Khi đổi ngày, điểm đến hoặc đoàn, kiểm lại các dòng liên quan. Xóa dòng có hoàn tác trong phiên, xóa chuyến cần xác nhận. Lưu tự động, báo lỗi lưu và phục hồi sau refresh. Từng chuyến hết hạn sau 30 ngày kể từ lần chỉnh sửa cuối của chính chuyến đó. Mở xem không gia hạn.
4. **Tính giá (PO07, PO08):** Kiểm lại estimate mỗi lần xem tổng. Không cộng estimate đang chờ hoặc không xác minh được. mỗi dòng có một trong các trạng thái ước tính hợp lệ, cần báo giá, thiếu cấu hình, cần xác nhận giá mới hoặc không còn khả dụng. Ước tính có currency, basis, pricing revision và mốc kiểm tra. Chỉ cộng ước tính có căn cứ cùng currency; ghi rõ dòng chưa tính và phần tổng chưa bao gồm. KRW ưu tiên khi nguồn giá có KRW. Không quy đổi tự động, không suy Reference Price thành giá bán và không dùng giá cũ làm giá cuối. Phụ thu chỉ có trong estimate khi estimator chấp nhận. Cảnh báo trùng dịch vụ đã bao gồm trong package, không tự trừ giá.
5. **Gửi tư vấn (PO09):** Cho phép yêu cầu chung khi chưa chọn dịch vụ. review điểm đến, ngày hoặc chưa chốt ngày, đoàn, dòng hợp lệ, sở thích và ghi chú. Xác thực lại ở server trước snapshot. Hiển thị cập nhật giá, mục bị chặn và yêu cầu xác nhận lại nếu payload thay đổi. Thu thông tin liên hệ và consent tại bước gửi. Hiển thị mã tiếp nhận khi server xác nhận. Retry không chắc kết quả dùng cùng idempotency key và payload; payload mới cần attempt mới. Giữ bản nháp sau khi gửi và đánh dấu bản đã gửi; chỉnh draft sau đó không sửa lead đã nhận. Khi intake gate đóng, demo phải ghi rõ preview hoặc chạy submit/CRM trên môi trường synthetic cô lập.

### Cấu hình theo Catalog

Các trường dưới đây là yêu cầu đề xuất cho V1, chỉ bật tùy chọn khi Catalog hỗ trợ hoặc cho phép ghi ý định tư vấn rõ ràng. Không mặc định cả 10 danh mục có hàng đang mở bán.

| Loại | Lựa chọn tối thiểu / cấu hình theo khả năng |
|---|---|
| Tour riêng `private-tours` | Ngày hoặc linh hoạt, khách lớn/trẻ/tuổi theo pricing hiện có, package, phụ thu; estimate từ backend. |
| Lưu trú `accommodation` | Check-in/out hoặc khoảng dự kiến, Room UUID nếu chọn được, số phòng và khách từng phòng; rate plan chỉ khi Catalog có và scope đã duyệt. V1 báo giá thủ công khi chưa có estimator. |
| Xe riêng `private-transport` | Ngày/giờ, điểm đón/trả, một chiều/khứ hồi/theo giờ nếu được hỗ trợ, khách, hành lý, loại xe/số xe. |
| Golf `golf` | Sân, ngày và tee-time mong muốn, số người chơi, số hố hoặc vòng, thuê gậy/xe/caddie nếu có. |
| Vé tham quan `attraction-tickets` | Ngày hoặc slot, hạng vé, số lượng theo nhóm tuổi/điều kiện vé. |
| Trải nghiệm `experiences` | Ngày hoặc slot, variant, số người, tuổi/sức chứa tối thiểu nếu áp dụng. |
| Ẩm thực `dining` | Ngày/giờ, số khách, suất hoặc set menu, yêu cầu ăn kiêng. |
| Du thuyền `cruises` | Ngày, tuyến/chuyến, số khách, cabin và occupancy nếu qua đêm. |
| Spa & Wellness `spa-wellness` | Liệu trình/thời lượng, khung giờ, số khách và giới hạn tuổi nếu có. |
| Hướng dẫn viên `local-guides` | Ngày/giờ, thời lượng, khu vực, ngôn ngữ và quy mô đoàn. |

### Ngoại lệ và validation

- **Trùng:** đối chiếu product UUID cùng cấu hình chuẩn hóa, ngày/slot và variant. Với dòng có đơn vị số lượng, đề nghị tăng số lượng sau khi kiểm giới hạn. Với Tour riêng hoặc nhóm đặt khác nhau, mở dòng đã có hoặc cho thêm cấu hình khác có ID riêng. Hai ngày khác nhau không gộp. Hiển thị xung đột ngày/giờ để tư vấn điều chỉnh.
- **Price drift:** giữ ước tính cũ để so sánh, loại khỏi tổng hiện tại cho đến khi xác nhận và estimate lại. Lỗi mạng giữ draft, không hiển thị giá như còn hiệu lực.
- **Ngừng cung cấp hoặc đổi cấu hình:** giữ dòng để khách đọc lịch sử và thay/xóa, không cộng giá hoặc gửi dưới dạng dòng hợp lệ. Draft/private/archived không được lộ dữ liệu mới qua public DTO. Không tự thay dịch vụ hay xóa im lặng.
- **Dữ liệu sai:** kiểm UUID/category/variant, ngày check-out sau check-in, ngày theo timezone điểm đến, số lượng nguyên dương, giới hạn occupancy/tuổi, ký tự và kích thước payload. Lỗi từng dòng có điểm quay lại chỉnh. Server kiểm lại trạng thái, giá và capability, kể cả khi client đã kiểm. Nếu toàn bộ dòng bị chặn, cho khách chủ động chọn yêu cầu chung không kèm dịch vụ.

## Admin và lưu trữ

- **Admin/Consultant:** Lead detail hiển thị snapshot thời điểm gửi, mã yêu cầu, điểm đến/đoàn/lịch, cấu hình từng dòng, trạng thái estimate và phần khách cần hỗ trợ. Đối chiếu Catalog hiện tại để tư vấn, ghi đề xuất bằng notes, dùng assignment và trạng thái CRM hiện có. Snapshot vẫn giữ nội dung thời điểm gửi nếu sản phẩm đổi slug, giá hoặc ngừng cung cấp. Không hồi tố snapshot và không dùng CRM để điều chỉnh giá nguồn.
- **Quyền:** Admin triage/phân công. Consultant chỉ thấy lead trong phạm vi hiện hành; reveal contact theo quy trình và audit. Trạng thái gửi/đã tiếp nhận khác trạng thái xử lý lead. Quản trị giá và publication tiếp tục trong Catalog Admin.
- **Storage:** Draft versioned theo origin, nhiều chuyến trên trình duyệt. Mỗi chuyến có UUID, mốc chỉnh sửa và hạn 30 ngày riêng. Không persist contact, consent hoặc ghi chú tự do có thể chứa PII trong localStorage. Draft lỗi/schema cũ có recovery rõ ràng. Snapshot bất biến gắn lead khi intake hợp lệ, có schema version và giới hạn payload; không tạo DB song song. Dùng retention/privacy của Consultation/CRM đã phê duyệt, quyền xóa và handling backup cần ghi trong notice.
- **Bảo mật và KO/VI:** Validate input/output, loại HTML và dữ liệu nhạy cảm khỏi logs/analytics, giữ TLS, rate limits, CSRF/RBAC theo lớp hiện hành, chống replay bằng idempotency. Lưu ID trung lập ngôn ngữ, format ngày/tiền theo locale, fallback nội dung sang bản dịch có thật. Đổi KO/VI không làm mất ngày, dòng, cấu hình hay thay giá trị nghiệp vụ. Tách label dịch thuật khỏi code validation.

## Bàn giao phạm vi màn hình cho MT-02

| Khu vực | Màn hình và trạng thái cần thiết |
|---|---|
| Customer entry | Header badge/điểm vào, CTA thêm và chọn/tạo chuyến đích trên PDP/preview và phản hồi đã thêm, đã có, bị chặn. |
| Workspace chuyến đi | Danh sách nhiều chuyến, tạo/đặt tên/mở/chuyển/xóa, hết hạn từng chuyến; empty/onboarding; tổng quan đoàn, ngày và điểm đến; danh sách nhóm theo điểm đến/ngày; dòng có ảnh, trạng thái, sửa/xóa/hoàn tác; draft restore/lỗi lưu/reset. |
| Cấu hình | Panel cho 10 loại trên với layout mobile, trạng thái thiếu trường, trùng, xung đột lịch, option không còn khả dụng và link quay lại PDP. |
| Estimate | Bảng chi tiết/nhóm currency, chưa báo giá, lỗi tải, giá đổi và xác nhận lại. |
| Consultation | Review nhiều điểm đến, nhánh yêu cầu chung không dịch vụ, form/consent dùng chung, validation theo dòng, đang gửi, gửi lỗi/không chắc, retry, preview khi gate đóng, receipt có mã yêu cầu. |
| Admin CRM | Lead list với nguồn Trip Builder, lead detail/tab hành trình, snapshot nhóm theo nhiều điểm đến, loại yêu cầu chung/có dịch vụ và trạng thái đối chiếu; quyền bị giới hạn, catalog đã thay đổi, assignment, notes và audit theo UI CRM hiện có. |

## Contract nhiều điểm đến và CRM (PO01, PO09, PO10)

Yêu cầu cho MT-03 gồm schema version, tripId, danh sách destinationIds hợp lệ và một destinationId chính thuộc danh sách để tương thích routing CRM. Mỗi dòng gắn destinationId thuộc chuyến. Một request tạo một lead có snapshot bất biến. Contract phân biệt yêu cầu chung với danh sách dòng rỗng và yêu cầu có dịch vụ. Giữ contract v1 cho caller cũ. Server kiểm lại và giữ idempotency, consent, audit và RBAC. CRM hiện có hiển thị snapshot theo nhóm điểm đến, dùng lại phân công, trạng thái và ghi chú. Chốt wire schema ở MT-03.

## Demo V1 (PO02)

Demo cả 10 điểm đến từ Catalog, gồm hành trình nhiều điểm đến và yêu cầu chung. Private Tour minh họa backend estimate, Accommodation minh họa phần cần báo giá. Khi thiếu sản phẩm hoặc estimate hợp lệ, hiển thị trạng thái phù hợp. Submit và CRM demo trong môi trường synthetic cô lập được duyệt. Gate live intake, consent/retention và kênh liên hệ thực tế giữ nguyên.

## Stage gates và tiêu chí V1

| Nhiệm vụ | Trạng thái |
|---|---|
| MT-01 — Phạm vi & Nghiệp vụ | MT01_OWNER_ACCEPTED · CLOSED. |
| MT-02 — Thiết kế giao diện | MT02_DATA_CONTRACT_READY_FOR_REVIEW · WEB_AGENT. Contract theo PO01–PO10. |
| MT-03 — Triển khai & Vận hành | Chờ MT-02 nghiệm thu và quyền triển khai theo từng gate; giữ Shared API/CRM và môi trường test disposable. |

Nghiệm thu V1: demo 10/10 điểm đến; tạo/sửa/xóa/chuyển nhiều chuyến; refresh và đổi KO/VI giữ đúng dữ liệu; hết hạn độc lập sau 30 ngày; chặn Published/Closed; gộp theo cấu hình/ngày và tách khác ngày; kiểm lại estimate mỗi lần xem tổng, tách currency và phần cần báo giá; xử lý price drift và unavailable; Reference Price nằm ngoài tổng; gửi yêu cầu chung không dịch vụ và yêu cầu nhiều điểm đến trong môi trường cô lập; retry tạo đúng một lead; CRM đọc snapshot và phân công đúng quyền. Giữ G4 LOCKED, Accommodation Wave 02 LOCKED và Production Business Launch NO-GO.

## MT-02 · Data Contract Freeze · READY_FOR_REVIEW

Đặc tả dưới đây là contract thiết kế để WEB_AGENT/Antigravity dùng chung khi dựng UI. Chưa phải wire API đang chạy. MT-03 chịu trách nhiệm triển khai validator, storage adapter và versioned intake sau nghiệm thu. Giữ PO01–PO10, G4 và Accommodation Wave 02 LOCKED.

### Shared My Trip Store

Một store theo browser origin, dùng cho Header, Home, Destination, Marketplace và PDP. Destination context chỉ giữ trạng thái trình bày hoặc chuyển một intent có cấu hình sang store. SavedPrivateTours đọc/ghi qua cùng adapter. Các hành động chung: list/get, create, rename, select, removeTrip, add/edit/removeItem, undoRemove, reconcile, refreshEstimate. Chọn chuyến không sửa updatedAt. Chỉ thao tác sửa thực sự gia hạn chuyến đó. Hai origin không đồng bộ storage. Bản nháp không chứa liên hệ, consent, token hoặc ghi chú tự do có thể chứa PII. Liên hệ và consent chỉ thuộc form gửi tư vấn.

| Schema | Field mapping và quy tắc |
|---|---|
| StoreEnvelope | `schemaVersion: 1`, `activeTripId: UUID/null`, `trips: Trip[]`, `legacyImport: {state, importedKeys}`. Update theo thao tác, đọc phiên bản mới nhất trước ghi; khi tab khác thay đổi, reload state hoặc báo xung đột, không ghi đè im lặng. |
| Trip | `id: UUID`, `name: string`, `destinationIds: CatalogDestinationId[]` duy nhất có thứ tự, `primaryDestinationId: ID/null` thuộc danh sách, `travelWindow: {startDate,endDate}/null`, `party: {adults,childAges[]}/null`, `items: TripItem[]`, `createdAt,updatedAt: UTC ISO timestamp`. Hết hạn = updatedAt + 30 ngày. Draft có thể chưa chọn điểm đến; gửi yêu cầu phải chọn điểm đến chính. |
| TripItem | `id: UUID`, `productId: Catalog UUID`, `categoryId`, `destinationId` thuộc chuyến và hợp lệ cho sản phẩm, `configuration` tagged theo category, `quantity: integer >=1` mặc định 1, `observedProductRevision: integer/null`, `displaySnapshot: {slug,name:{ko,vi},coverUrl}/null`, `createdAt,updatedAt`. Snapshot chỉ hiển thị khi cần, không cấp quyền hoặc tính giá. |
| ItemCheck (RAM) | `itemId, configurationKey, observedProductRevision, currentProductRevision, checkedAt, status, reasonCode`. Status: `READY / INCOMPLETE / NEEDS_REVIEW / UNAVAILABLE / UNVERIFIED`. Bỏ kết quả async nếu item/config đổi hoặc request mới hơn. |
| ItemEstimate (RAM) | `itemId, configurationKey, productRevision, pricingRevision, checkedAt, state, money, basis`; state `VALID / QUOTE_REQUIRED / PENDING / CHANGED / UNAVAILABLE / UNVERIFIED`. Money `{amount,currency}` theo đơn vị backend công bố, integer KRW/VND, USD theo precision backend; không tự chuyển scale hay FX. Chỉ VALID được cộng theo currency. Không persist estimate có thẩm quyền. |

Quy ước chung: customer calendar date `YYYY-MM-DD`, time `HH:mm` theo timezone Catalog/destination; null là chưa chốt, không suy mặc định. Danh sách ID chuẩn hóa trước so sánh, không dựa vào chuỗi KO/VI. Các trường “mong muốn” là intent báo giá; ID option chỉ chọn nếu công bố trong Catalog và phải kiểm lại. Validate bounds/enum theo capabilities thực; trường thiếu ở draft là INCOMPLETE nếu loại đó yêu cầu. Không tự điền dữ liệu chưa biết.

### Discriminated configuration · 10 Shared Catalog IDs

`configuration.kind` phải bằng `TripItem.categoryId`. Mỗi hàng mô tả payload riêng; dùng các ID Catalog, giữ tùy chọn không có nguồn dưới dạng nhu cầu có cấu trúc, không giả option ID.

| kind | Configuration fields | Ngày sử dụng và gộp |
|---|---|---|
| private-tours | `departureDate, adults, childAges[], packageId, surchargeIds[], largeGroup` | Ngày + party + package + phụ thu; cùng cấu hình mở dòng cũ, không cộng tour. Large group có thể quote-only. |
| accommodation | `checkIn, checkOut, roomTypeId, ratePlanId, roomCount, occupancy[{adults,childAges[]}]` | Cùng khoảng đêm/room/plan/occupancy mới xem là trùng. Mở dòng hiện có để chỉnh số phòng và kiểm occupancy; ratePlanId null nếu chưa hỗ trợ. |
| private-transport | `serviceDate, pickupTime, pickupPlaceId, dropoffPlaceId, tripMode, vehicleTypeId, passengers, luggageCount, vehicleCount` | Giữ riêng khác slot/tuyến/xe. Chỉnh số xe theo giới hạn trên dòng cùng cấu hình. |
| golf | `serviceDate, teeTime, courseId, players, holes, addOnIds[]` | Slot/sân/hố/phụ chọn phải khớp. Chỉnh số người chơi theo giới hạn. |
| attraction-tickets | `serviceDate, slotId, ticketTypeId, ageBandId` | Có thể cộng quantity nếu cùng slot/hạng/nhóm tuổi và còn trong giới hạn. |
| experiences | `serviceDate, slotId, variantId, adults, childAges[]` | Cùng slot/variant/đoàn mở dòng cũ; nhóm riêng tạo cấu hình riêng. |
| dining | `serviceDate, seatingTime, menuId, guests, dietaryRestrictionCodes[]` | Cùng ngày/giờ/menu/nhóm mở dòng cũ để chỉnh số khách. Ghi chú nhạy cảm chỉ đi với form gửi. |
| cruises | `departureDate, sailingId, cabinTypeId, cabinCount, occupancy[{adults,childAges[]}]` | Khác chuyến/cabin/lịch là dòng riêng; chỉnh cabin/occupancy trên cấu hình khớp. |
| spa-wellness | `serviceDate, startTime, treatmentId, durationMinutes, guests` | Gộp khi cùng liệu trình/thời lượng/slot và cho phép tăng khách; nếu không mở dòng cũ. |
| local-guides | `serviceDate, startTime, durationMinutes, areaId, languageCode, groupSize` | Khác ca/khu vực/ngôn ngữ hoặc cấu hình đoàn giữ riêng; cùng cấu hình mở dòng cũ. |

So sánh trong từng chuyến bằng product UUID + destination + cấu hình chuẩn hóa + ngày/slot. Không tự gộp ngày chưa chốt, không suy quantity thay cho headcount. Khi số lượng ảnh hưởng giá/capacity, revalidate toàn dòng. Đã đối chiếu estimator Private Tour trong source. Các loại khác dùng `QUOTE_REQUIRED` cho đến khi estimator phù hợp được xác nhận.

### Saved Tour migration và field mapping

Nguồn duy nhất để import là `superez_trip_builder_private_tours`. Ánh xạ từng entry: `productId` → productId; `slug,name` → displaySnapshot; `selection.{adults,childAges,departureDate,packageId,surchargeIds}` → configuration private-tours; `largeGroup` → giữ intent; `revision` cũ là pricing revision nếu đến từ config, không gán vào product revision. Không dùng `currency,total` cũ để tính. Destination phải resolve từ Catalog; nếu chưa resolve, giữ entry trong review import, không tự chọn Đà Nẵng hay tạo usable item.

Cho khách review và chọn chuyến đích hoặc tạo chuyến import. Giữ option ID cũ dù hiện unavailable để khách có thể sửa; Published/Closed không được thêm thành item, giữ selection nguồn và lý do bị chặn trong review. Dữ liệu lỗi/quota giữ key cũ. Commit draft versioned, đọc lại xác minh và lưu marker per entry trong cùng envelope. Retry/reload không nhân đôi. Không xóa record legacy trong rollout thiết kế này. [Source Saved Tours](../../apps/web/src/features/destinations/context/TripBuilderContext.jsx) · [PDP save](../../apps/web/src/features/commerce/product-detail/private-tour/PrivateTourPricingPanel.jsx)

### Revalidation và estimate

1. Resolve public Catalog bằng UUID. Nếu endpoint hiện dùng slug, đọc DTO và bắt buộc UUID khớp, không thay product bằng slug giống. Dùng DTO `id,categoryId,destinationIds,salesStatus,revision`; public eligibility từ projection + capability, không dựa snapshot. Nếu thiếu dữ liệu để xác minh, UNVERIFIED. Published/Closed hoặc mất public visibility → UNAVAILABLE, không add/estimate/gửi dòng. Revision đổi → validate lại option/party/ngày trước khi giữ.
2. Mỗi lần xem tổng revalidate tất cả dòng. Gọi backend Private Tour estimate bằng selection sau validate, map `revision` của response thành pricingRevision, `total,currency,unit,breakdown` thành money/basis/detail. Khác pricing revision hoặc amount/currency → CHANGED, yêu cầu khách xác nhận estimate mới trước cộng/gửi. Thiếu response, 409, lỗi mạng hoặc backend quote-only/null không được coi là giá 0. [Estimator](../../apps/api/src/modules/catalog/tour-pricing-routes.ts)
3. Server kiểm lại khi submit; client estimate chỉ là context kiểm drift, server là nguồn giá. Nếu price/availability/config drift, trả lỗi theo item ID để sửa/xác nhận, không ghi lead như đã thành công. Không dùng Reference Price hay tự mở Accommodation pricing.

### Consultation nhiều điểm đến và CRM Snapshot

| Field | Nguồn → đích |
|---|---|
| `schemaVersion, requestId, idempotencyKey` | Contract intake version mới, cùng form/attempt pipeline; idempotency key ở transport theo quy ước hiện có. Cùng attempt và bytes khi retry chưa chắc kết quả. |
| `tripId, destinationIds[], primaryDestinationId, travelWindow, party` | Từ Trip sau validate. Map primaryDestinationId → destinationId của routing CRM; danh sách phụ vẫn ở snapshot và UI. |
| `requestKind, items[]` | `GENERAL` nhận mảng rỗng; `SERVICES` cần ít nhất một dòng hợp lệ. Mỗi dòng có itemId/productId/categoryId/destinationId/configuration/quantity và observed revisions. Không âm thầm chuyển dòng bị chặn thành GENERAL. |
| `locale, entry, traveler, privacy` | Form Consultation/consent hiện hành. PII đi qua khối bảo vệ của Intake/CRM, không vào draft hoặc log. |
| `crmSnapshot` | Server tạo bất biến trong transaction của **một lead**: version, requestKind, trip/destination snapshot, tên KO/VI, cấu hình chuẩn hóa theo dòng, revision, estimate đã kiểm hoặc QUOTE_REQUIRED, capturedAt. UI CRM nhóm theo destinationIds, dùng lại assignment/status/notes/audit/RBAC; không hồi tố theo Catalog sau submit. |

Giữ backward compatibility với Consultation v1 một privateTour, wire version/endpoint cụ thể review trong MT-03. Không tạo store CRM riêng, không coi receipt preview là lead thật. Review gồm 10/10 điểm đến, migration Saved Tour lặp không nhân đôi, 30 ngày độc lập, lỗi option/price theo dòng, tổng từng currency, empty GENERAL và CRM snapshot nhiều điểm đến trên disposable.

### Migration 028 · ranh giới runtime

Truy vấn canonical READ ONLY ngày 2026-12-07 xác nhận image `superez-api:20261207-hyatt-demo`, cluster `7709921036448056681`, 27 migration đến `027_accommodation_wave01_metadata.sql`, 0 bản ghi 028 và `to_regclass('superez_catalog.published_closed_accommodation') = NULL`. [Source 028](../../apps/api/migrations/028_closed_accommodation_publication.sql) thay constraint publish và tạo public view. Contract không phụ thuộc view 028 hoặc đường projection chỉ có trong source. Dù DTO runtime hiển thị Hyatt, PO05 chặn Published/Closed ở Trip. Không chạy migration 028.
## MT-03 wire contract

Store chung dùng khóa `superez_my_trip_v1` và Web Locks theo origin. `[categoryId] → configuration.kind` dùng một validator chung trong `packages/contracts/my-trip.js`. Catalog resolve theo slug rồi đối chiếu UUID, destination, publication, sales và revision. Chỉ Private Tour có estimator đủ dữ liệu. Các dịch vụ còn lại lưu nhu cầu có cấu trúc và báo giá riêng. Option IDs chỉ được gửi khi có nguồn Catalog xác minh. Các trường option chưa có DTO công khai để trống, gồm Rate Plan của Accommodation Wave 02.

`POST /api/v2/leads` giữ các trường liên hệ và consent của V1, thêm `myTrip` với `tripId`, `destinationIds`, `requestKind`, `items[]`. `destinationId` là điểm đến chính. `trip.departure`, `trip.duration` và `trip.guests` tiếp tục dùng cho routing và chi tiết lead. Mỗi dòng gửi `itemId`, `productId`, `categoryId`, `destinationId`, `configuration`, `quantity`, `observedProductRevision` và `estimate` hoặc null. Server xác thực lại trong transaction, lưu snapshot tại `superez_leads.leads.preferences.myTrip`, dùng lại receipt, idempotency, consent, notification và CRM RBAC của hệ thống hiện có. Migration `029_my_trip_consultation.sql` cho phép schema version 1 hoặc 2. V2 chỉ hoạt động trên API test có synthetic intake; V1 giữ nguyên.

### Handoff và checklist nghiệm thu

Demo `https://localhost:3443/my-trip`. Đã đối chiếu đúng leaf certificate do launcher phục vụ, SAN `localhost`, rồi thêm chính certificate đó vào Windows user trust store. Chrome context sạch truy cập thành công với TLS verification. Chạy synthetic browser/DB/CRM bằng `MY_TRIP_BROWSER_E2E=true` khi gọi `node apps/api/tests/support/run-disposable-integration.ts leads`, từ root và với test cluster đã xác minh ở `127.0.0.1:55432`.

| Quyết định | Bằng chứng xác minh | Checklist Owner |
|---|---|---|
| PO01–PO02 | Chrome Local đọc đủ 10 danh mục và listing HTTP 200 cho 10/10 điểm đến, lưu hai điểm đến cùng chuyến | Chọn một chuyến nhiều điểm đến, mở từng điểm đến; điểm đến chưa có hàng hiển thị empty state |
| PO03–PO04 | Store test nhiều chuyến, hết hạn độc lập sau 30 ngày, thay đổi không có hiệu lực không gia hạn | Tạo, đổi tên, chuyển chuyến, reload và xóa |
| PO05 | Catalog adapter và intake lọc `open`/`inquiry` và UUID/revision | Thử tìm sản phẩm Closed và kiểm nút thêm bị chặn |
| PO06 | Unit test schema và quy tắc trùng cho 10 loại, giữ stable ID khi cộng vé | Nhập Saved Tour vào chuyến đã chọn, thử lại để kiểm không nhân đôi, sửa cấu hình và hoàn tác xóa |
| PO07–PO08 | Test PostgreSQL bác estimate cũ và CRM giữ giá Private Tour được tính lại; Web tách tổng theo currency | Xem tổng, kiểm giá mới và xác nhận drift; đối chiếu dòng cần báo giá |
| PO09–PO10 | PostgreSQL disposable: GENERAL rỗng, replay, nhiều điểm đến; Chrome synthetic gửi hai dịch vụ qua API và snapshot được đọc qua phiên Admin, ẩn danh nhận 401 | Review Basic Customer và chi tiết CRM trên môi trường synthetic |

Handoff Antigravity: chỉnh `MyTrip.jsx`, `QuickTrip.jsx`, `TripConsultation.jsx` và `myTrip.css` theo V4. Giữ các ranh giới `store.js`, `catalog.js`, shared validator và server snapshot. Kết quả: 53 unit/regression, Web/Admin builds, API typecheck và CRM suite disposable đạt. Chạy migration cùng chuỗi 001–029 trên disposable và replay migration trả rỗng; baseline canonical từng đo đến 027, mọi áp dụng canonical cần gate riêng và xử lý 028 theo release đã duyệt. G4, Wave 02, live intake và production deploy LOCKED.



### MT-03 · Customer UI/UX Finalization (PA1 — Premium Travel Workspace) · `MT03_UIUX_READY_FOR_OWNER_REVIEW` (2026-12-08)

- **Owner:** `WEB_AGENT` (tiếp nhận Cross-Lead Handoff từ `ADMIN_LEAD`, bảo toàn 100% `store.js`, `catalog.js`, `@superez/contracts/my-trip`, `TripConsultation` V2, revalidation, price drift và server snapshot).
- **Thay đổi giao diện theo PA1 đã duyệt:**
  - **Workspace Header & Direct Navbar Link:** Đổi tiêu đề gọn thành **"Chuyến đi của tôi"** (KO: **"내 여행"**), tích hợp trạng thái bản nháp & thời hạn lưu 30 ngày, bộ chuyển chuyến đi và nút tạo chuyến mới trong cùng thanh trên. Đã gỡ bỏ hoàn toàn **Quick Trip Popover/Drawer** (`QuickTrip.jsx` + CSS/state/listeners); thay bằng `MyTripNavLink.jsx` có icon My Trip + bộ đếm số dịch vụ live, nhấn trên Navbar (Homepage, Marketplace, Destination, PDP, Mobile) chuyển thẳng đến `/my-trip` không mở popup.
  - **Journey Overview:** Thẻ hero sử dụng ảnh đại diện điểm đến chính, hiển thị tổng quan tên chuyến, ngày đi/về, số khách và các điểm đến; thay form chỉnh sửa thường trực bằng Modal chỉnh sửa hành trình và menu quản lý `•••` kèm hộp thoại xác nhận xóa chuyến.
  - **Service Cards phân nhóm theo điểm đến & Duplicate Handling:** Card ngang Compact Premium hiển thị **ảnh thật từ Shared Catalog/Media** (đã sửa `coverUrl` trong `catalog.js` cho cả sản phẩm thêm mới và sản phẩm đã lưu khi revalidation), danh mục KO/VI chính xác (eSIM & Fast Track thuộc nhóm **Travel Essentials** trên Customer UI), tóm tắt cấu hình riêng theo từng loại dịch vụ, bỏ badge giá trùng lặp, đưa thao tác phụ vào menu `•••`, giữ CTA **Cấu hình** rõ ràng và hỗ trợ bộ đếm số lượng trực tiếp (`- 1 +`) cho vé/eSIM/Fast Track. `store.js` gộp các cấu hình tương đương (tăng số lượng khi nghiệp vụ cho phép, giữ riêng cấu hình khác nhau, không tự xóa dữ liệu cũ) và đồng bộ trực tiếp Navbar counter, Price Summary, Revalidation và Consultation Snapshot.
  - **Price Summary (Desktop 65/35 sticky · Mobile thu gọn mở rộng):** Nền trắng, typography Navy (`#173C62`), điểm nhấn Champagne Gold (`#B89352`) và CTA màu cam thương hiệu (`#FF681E`), hiển thị chi phí từng dịch vụ, tổng theo currency (không cộng Reference Price), xử lý Price Drift/Revalidation/cần báo giá bằng ngôn ngữ dễ hiểu và kết nối Consultation V2.
- **Xác minh:** `VITE_MARKETPLACE_ENABLED=true npm run build:web` PASS (`9.53s`), Web unit `39/39` PASS, `my-trip/store.test.js` `14/14` PASS (`53/53`). Playwright xác minh Desktop/Mobile KO/VI: `drawerOnMyTrip: 0`, Price Summary nền trắng + CTA cam, Modal chỉnh sửa & cấu hình, `0` page errors, `overflowX: false`.
- **Bằng chứng PA1:** [Video tương tác PA1](../../audit-evidence/my-trip-mt03/my-trip-pa1-flow.webm) · [Desktop VI](../../audit-evidence/my-trip-mt03/pa1-desktop-vi.png) · [Desktop KO](../../audit-evidence/my-trip-mt03/pa1-desktop-ko.png) · [Edit Journey Modal](../../audit-evidence/my-trip-mt03/pa1-edit-journey-modal.png) · [10-Category Config Modal](../../audit-evidence/my-trip-mt03/pa1-config-modal.png) · [Mobile 390×844](../../audit-evidence/my-trip-mt03/pa1-mobile-vi.png).
- **Gates giữ nguyên:** `G4 LOCKED · Accommodation Wave 02 LOCKED · Live Intake LOCKED · Production Deploy NOT_AUTHORIZED`.
