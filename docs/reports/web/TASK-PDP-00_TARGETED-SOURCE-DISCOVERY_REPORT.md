# PDP-00 · Targeted Source Discovery

## Trạng thái

**REVIEW · READY_FOR_OWNER_REVIEW** · Technical discovery **ACCEPTED** bởi ADMIN_LEAD · Formal checkpoint closure **PENDING**. ADMIN_AGENT chủ trì, WEB_AGENT phối hợp. Product Detail V2 dùng một nền tảng chung và trải nghiệm theo loại sản phẩm. PDP-01–07 ở `PLANNED`, cần cấp quyền theo checkpoint. Bản sync xác nhận P01–P15 đã được duyệt và nêu hướng kiến trúc, nhưng thiếu nội dung từng quyết định để đối chiếu theo ID. Hai Lead cần gắn bản đặc tả đã duyệt vào checkpoint trước khi chốt tiêu chí PDP-01/02.

## Source và reuse matrix

| Hạng mục | Phân loại | Bằng chứng và cách dùng |
|---|---|---|
| Route và Marketplace navigation | REUSE | [App.jsx:7,18–37](../../../apps/web/src/App.jsx) lazy-load list/detail trong dev và chuyển loopback cổng 3000 sang 4320, giữ pathname/query/hash. [Marketplace.jsx:35–51,66–80](../../../apps/web/src/pages/Marketplace/Marketplace.jsx) dùng slug, truyền `listSearch` và lưu scroll theo query. [paths.js:7](../../../apps/web/src/pages/Marketplace/paths.js) encode slug. Giữ URL, back/query/scroll và deep link. |
| Shared Product Catalog | REUSE | [catalogClient.js:3–42](../../../apps/web/src/pages/Marketplace/catalogClient.js) đọc `/api/v1/catalog`, hỗ trợ retry và hủy request cũ. [ProductDetail.jsx:208–229](../../../apps/web/src/pages/Marketplace/ProductDetail.jsx) tải detail/categories/related theo slug, reset selection theo product ID và dùng CatalogState cho trạng thái tải/lỗi/404. [API routes.ts:54–65,111–151](../../../apps/api/src/modules/catalog/routes.ts) trả identity, category/destinations, nội dung KO/VI, media và giá catalog. [Commerce catalogRepository.js:27–47](../../../apps/web/src/features/commerce/catalog/catalogRepository.js) là lớp đọc dataset Commerce qua validation và publication policy. Giữ SHOP-03/04 làm nguồn metadata PDP, dùng dữ liệu Commerce hiện có cho preview đủ điều kiện, đối chiếu stable ID trước khi liên kết. |
| Gallery và Header | REUSE / EXTEND | Tái sử dụng Header/Footer của [ProductDetail.jsx:208–229](../../../apps/web/src/pages/Marketplace/ProductDetail.jsx). Tách Gallery nội bộ và phần breadcrumb, tên, địa điểm, trạng thái bán từ [ProductDetail.jsx:18–85,167–181](../../../apps/web/src/pages/Marketplace/ProductDetail.jsx) thành khối dùng chung. Gallery hiện có media và dialog, Product Heading hiện là markup trong DetailBody. |
| Section và pricing panel | EXTEND | [ProductDetail.jsx:87–135,150–204](../../../apps/web/src/pages/Marketplace/ProductDetail.jsx) có panel ngày/số lượng, giá catalog, section anchors, mobile CTA và dialog minh họa. [productDetailData.js:2–42](../../../apps/web/src/pages/Marketplace/productDetailData.js) hiện chỉ chọn heading và trường bổ sung theo category. Giữ khung và trạng thái giá; chuyển phần cấu hình chuyên biệt sang trải nghiệm theo loại. |
| Pricing Engine và Booking Resolver | REUSE sau khi xác thực dữ liệu đầu vào | [priceCalculator.js:529–568](../../../apps/web/src/features/commerce/pricing/priceCalculator.js) bắt buộc Commerce product hợp lệ có `pricingConfig` và chỉ nhận selection keys tương ứng với model. [bookingModeResolver.js:54–63,178–232](../../../apps/web/src/features/commerce/booking/bookingModeResolver.js) cần `intendedBookingMode`, `destinationId` và publication context. DTO SHOP-03 có `price` và `salesStatus`, thiếu dữ liệu cấu hình để cấp estimate hoặc capability. Dùng [priceFormatter.js](../../../apps/web/src/features/commerce/pricing/priceFormatter.js) khi đầu vào tương thích. Với metadata thuần, hiển thị giá catalog có nhãn phù hợp hoặc yêu cầu báo giá; giữ CTA giao dịch ở preview/unavailable. |
| Trip Builder và Consultation | REUSE các luồng hiện có; EXTEND tại checkpoint tích hợp | [DestinationPage.jsx:211–219](../../../apps/web/src/features/destinations/DestinationPage.jsx) mount provider ở cây destination. [TripBuilderContext.jsx:108–120,268–275,353–356](../../../apps/web/src/features/destinations/context/TripBuilderContext.jsx) có selection lưu trú theo property ID và yêu cầu provider; PDP ngoài cây này. CTA PDP chỉ mở dialog demo; Header/Footer gọi `openNewConsultation` chung. [commerceConsultationAdapter.js:291–348](../../../apps/web/src/features/commerce/adapters/commerceConsultationAdapter.js) đã phối hợp publication, resolver, ngày và estimate trên Commerce product. Giữ eligibility hiện hành và kiểm tra route thực khi tích hợp. Schema [Consultation V1](../../../packages/contracts/consultation/v1/request.schema.json) dùng `additionalProperties: false`; cấu hình PDP chưa có đường gửi riêng. |
| Trải nghiệm theo product type | NEW | Đề xuất ánh xạ stable `categoryId` sang thành phần trải nghiệm trên cùng route. Foundation sở hữu metadata, gallery, section navigation, trạng thái dữ liệu và vị trí panel. Thành phần theo loại cung cấp sections, trường selection và cấu hình panel qua giao diện nội bộ. Private Tour đi trước; Accommodation gắn qua WEB_AGENT tại PDP-03. Các loại chưa tích hợp tiếp tục dùng CategoryContent và panel hiện có. |

## Phạm vi ghi và điều phối tại thời điểm discovery

Ghi chú lịch sử. Phương án scope dưới đây được thay thế bởi mục Final Review & Decision Reconciliation.

- **PDP-01.** ADMIN_AGENT là writer đề xuất cho `apps/web/src/pages/Marketplace/ProductDetail.jsx`, `ProductDetail.css`, `productDetailData.js` và component Foundation tách trong cùng module. Giữ `App.jsx`, `paths.js`, Catalog client/DTO và Marketplace card ở chế độ chỉ đọc theo đề xuất hiện tại. Đối chiếu quyền ghi Marketplace với SHOP-02/04 đang REVIEW trước khi triển khai. Tiêu chí review gồm giữ hành vi query/back, catalog loading/retry/404, gallery dialog, KO/VI, giá null/minh họa và CTA preview.
- **PDP-02.** ADMIN_AGENT là writer đề xuất trong cùng module cho Private Tour Experience và phần đăng ký loại `private-tours`. Thêm itinerary và trường chọn tour theo đặc tả, nối Pricing Engine/Booking Resolver trên dữ liệu Commerce preview hợp lệ đã đối chiếu. Giữ các luồng Trip Builder và Consultation submission ở checkpoint tích hợp.
- **Shared interfaces cần WEB_AGENT chốt.** Stable product/category/destination ID và quy tắc liên kết Catalog DTO với Commerce product; đầu vào gallery/content và slots theo loại; selection đầu vào pricing và lý do bật/tắt CTA; Trip Builder selection theo destination và thời điểm đưa lựa chọn vào provider; Consultation prefill theo đúng route và schema V1. Nếu cần thay route hoặc shared source, hai Lead chốt thứ tự và chỉ định một writer trước khi ghi.
- **Accommodation.** ACC-W01 đang REVIEW và có phạm vi ghi TripBuilderContext; ACC-W02 đang BLOCKED ở preflight, còn phụ thuộc route, CTA W01 và fixture. ACC-W03/W04 giữ room/rate và selection theo TPMS Master Specification/RTM. Dùng metadata catalog chung và để WEB_AGENT phụ trách adapter Accommodation sau khi Foundation ổn định. Giữ phạm vi PDP-01/02 trong Marketplace để tránh giao nhau với source ACC-W01–W04.

## Khoảng trống Private Tour

- DTO thiếu itinerary có thứ tự theo ngày/chặng, khung giờ, vùng đón/trả, package/option ID, cơ sở sức chứa và điều kiện dịch vụ ở dạng có cấu trúc. PDP hiện chỉ có ngày, số lượng và pickup/dropoff dạng văn bản cho `private-tours`. Cần xác nhận nội dung KO/VI, bao gồm/không bao gồm và chính sách áp dụng cho mẫu được duyệt.
- Cần chốt cách ánh xạ `private-tours` sang Commerce category phù hợp theo sản phẩm, thay vì suy ra từ label. [Fixtures Đà Nẵng](../../../apps/web/src/features/commerce/catalog/fixtures/daNangCatalog.fixtures.js) có private package nhiều ngày và private daily tour, với options và adult tiers minh họa. Chưa có mapping stable ID được xác nhận với danh mục API cho mẫu PDP-02.
- Cần xác nhận cách tính giá theo khách/đoàn, min/max, trẻ em, phụ thu theo ngày/vùng, option bắt buộc hoặc loại trừ nhau, lead time và lúc chuyển sang báo giá. Trạng thái bán trong DTO chưa đủ để suy ra khả năng đặt hoặc gửi yêu cầu.

## Xác minh và bàn giao

Đối chiếu tĩnh source trực tiếp, [SHOP-02](TASK-SHOP-02_SHARED-PRODUCT-DETAIL_REPORT.md), [SHOP-04](TASK-SHOP-04_CUSTOMER-CATALOG-INTEGRATION_REPORT.md), [TPMS Master Specification/RTM](../../architecture/ACCOMMODATION_MASTER_SPEC.md) và registry/handoff. Phạm vi xác minh là đọc source, không chạy test, build, runtime hay Playwright. Bàn giao [PDP-00-WEB](../../../.agents/HANDOFF.md#pdp-00-web) để hai Lead review. PDP-01 cần checkpoint riêng.

## Final Review & Decision Reconciliation · 2026-11-30

### Bằng chứng quyết định và trạng thái nghiệm thu

| Mục | Trạng thái đối chiếu | Bằng chứng hoặc đầu vào còn thiếu |
|---|---|---|
| P01–P15 | OWNER_APPROVED theo coordination sync hiện có. Traceability theo từng ID **PENDING_SOURCE**. | Hồ sơ xác nhận approval theo nhóm. Chưa có nguyên văn, ngày/bản hoặc reference chính thức theo từng ID. Các dòng P trong TPMS Accommodation là tập quyết định khác. Cần gắn bản Product Owner đã duyệt rồi đối chiếu từng P với quyết định, source evidence, stage và tiêu chí nghiệm thu. |
| D01–D12 | **PROPOSED_FOR_LEAD_REVIEW** | Chưa tìm thấy Decision Register WEB_LEAD. Bảng dưới là bộ quyết định đề xuất để ADMIN_LEAD và WEB_LEAD đối chiếu. Số ID ở bảng phục vụ review, chưa xác nhận ánh xạ với register chính thức. |
| SHOP-02 | **REVIEW · READY_FOR_OWNER_REVIEW** | [Báo cáo SHOP-02](TASK-SHOP-02_SHARED-PRODUCT-DETAIL_REPORT.md) và [SHOP-02-WEB](../../../.agents/HANDOFF.md#shop-02-web) ghi sẵn sàng nghiệm thu. Chưa có xác nhận Owner Acceptance trong hồ sơ hiện hành. |
| SHOP-04 | **REVIEW · READY_FOR_OWNER_REVIEW sau remediation** | Product Owner từng xác nhận chưa nghiệm thu. [Báo cáo remediation](TASK-SHOP-04_CUSTOMER-CATALOG-INTEGRATION_REPORT.md) ghi đã khôi phục và bàn giao review. Chưa có Owner Acceptance sau remediation. |
| SHOP-03 và DB01–DB12 | **TECHNICAL_OWNER_ACCEPTED · DONE** | [Báo cáo SHOP-03](../backend/TASK-SHOP-03_PRODUCT-CATALOG-FOUNDATION_REPORT.md) và [SHOP-03-WEB](../../../.agents/HANDOFF.md#shop-03-web). Giữ PostgreSQL-driven Catalog làm nguồn dữ liệu PDP và giữ các ràng buộc DB01–DB12. |

### Bộ quyết định đề xuất D01–D12

| ID | Quyết định đề xuất | Bằng chứng đã lưu và gate |
|---|---|---|
| D01 | Foundation thuộc `apps/web/src/features/commerce/product-detail/`; `ProductDetail.jsx` là route entry mỏng. | Gallery, heading, section và panel đang cùng route component. Chốt writer trước PDP-01. |
| D02 | Giữ route, query, Back/Forward, điểm quay về Marketplace và phục hồi scroll hiện tại. | App, paths và Marketplace navigation trong reuse matrix. PDP-01 kiểm hồi quy hành vi. |
| D03 | Catalog DTO từ PostgreSQL là nguồn hiển thị và publication cho PDP. | SHOP-03/04. Giữ I01–I06 và DB01–DB12, stale/retry/404; thiếu DTO xử lý theo trạng thái hiện có. |
| D04 | Join qua liên kết minh thị Catalog UUID → Commerce dataset namespace + immutable product ID. | DTO và Commerce hiện thiếu mapping được duyệt cho mẫu PDP-02. Review file/bản mapping trước khi sử dụng. |
| D05 | Foundation giữ gallery, heading, navigation và vùng panel; registry theo stable categoryId chọn experience. | Source Gallery/Header/CategoryContent. Fallback cho loại chưa tích hợp dùng khung hiện tại. |
| D06 | Private Tour đi trước. Experience cấp itinerary, sections, lựa chọn và cấu hình panel qua interface nội bộ. | Khoảng trống Private Tour đã ghi. Chờ nội dung KO/VI và option ID được duyệt trước PDP-02. |
| D07 | Pricing Engine chỉ nhận Commerce product hợp lệ và selection tương thích. Metadata thuần giữ giá catalog và quote-only. | Pricing evidence và DTO thiếu pricingConfig. Gate PDP-02 là đối chiếu mapping, group basis và kết quả minh họa. |
| D08 | Booking Resolver chỉ nhận đầu vào và visibility context hợp lệ. CTA tiếp tục theo preview/capability. | Booking evidence. Sales status là dữ kiện hiển thị. |
| D09 | Accommodation Experience do WEB_AGENT phụ trách tại PDP-03 và theo checkpoint ACC-W01–W04. | TPMS Master Spec/RTM và ACC handoff. Room/rate/selection thuộc owner Accommodation. |
| D10 | Trip Builder chỉ tích hợp tại PDP-04, qua provider và selection contract đã xác nhận. | PDP ở ngoài destination provider. Review lifecycle, destination và stable IDs trước tích hợp. |
| D11 | Consultation chỉ tích hợp tại PDP-04, giữ route eligibility và schema V1. | Consultation adapter và strict request schema. Prefill/demo giữ phạm vi được duyệt. |
| D12 | Mỗi checkpoint cần review phạm vi, writer, dependency, trạng thái lỗi và bàn giao riêng. | Registry, handoff và SHOP-02/04 đang REVIEW. Product Owner quyết định closure và mở stage. |

### Exact PDP-01 write scope đề xuất

ADMIN_AGENT là **single writer đề xuất**, chỉ có quyền triển khai khi hai Lead xác nhận phạm vi giao nhau với SHOP-02/04 và Product Owner mở checkpoint. Danh sách đường dẫn ghi được đề xuất:

- `apps/web/src/pages/Marketplace/ProductDetail.jsx` — route entry giữ slug lookup, router state và chuyển dữ liệu đã tải sang Foundation.
- `apps/web/src/pages/Marketplace/ProductDetail.css` — chuyển CSS của detail sang Foundation trong phạm vi giữ giao diện.
- `apps/web/src/pages/Marketplace/productDetailData.js` — chuyển selection UI metadata dùng chung sang Foundation. Giữ helper route-local tại entry nếu có caller hiện hữu.
- `apps/web/src/features/commerce/product-detail/ProductDetailFoundation.jsx` — heading, landmarks, section slots, trạng thái và panel layout.
- `apps/web/src/features/commerce/product-detail/ProductMediaGallery.jsx` — gallery, media fallback, dialog, focus và keyboard hiện có.
- `apps/web/src/features/commerce/product-detail/productDetailPresentation.js` — mapping presentation theo categoryId và fallback.
- `apps/web/src/features/commerce/product-detail/ProductDetailFoundation.css` — stylesheet thuộc Foundation.

Đây là danh sách đóng cho scope source đề xuất. `App.jsx`, `paths.js`, `catalogClient.js`, Catalog DTO/schema/API, Pricing Engine, Booking Resolver, Marketplace cards, shared CSS ngoài danh sách, Trip Builder, Consultation và Accommodation source dùng chỉ đọc. Thay đổi ngoài danh sách cần cấp quyền riêng. Tài liệu checkpoint chỉ cập nhật mục tương ứng theo governance. Scope chưa cấp quyền ghi.

### Stable identity và ranh giới interface

- Catalog `id` UUID là identity của bản ghi hiển thị. `slug` dùng để resolve URL và có thể đổi theo quy trình catalog. `categoryId` chọn experience, `destinationIds` giới hạn context. Các giá trị này giữ nguyên qua đổi KO/VI.
- Mapping đề xuất trên dữ liệu preview được duyệt gồm `catalogProductId`, `commerceDatasetId`, `commerceProductId` và version/provenance của bảng liên kết. Resolve chính xác theo tuple. Link vắng, trùng, sai category/destination hoặc Commerce product không hợp lệ thì giữ metadata catalog, quote-only hoặc trạng thái CTA hiện hành. Tên hiển thị, slug giống nhau và hình ảnh chỉ phục vụ trình bày.
- Foundation nhận DTO, trạng thái request và nội dung/slot từ experience. Pricing/Booking nhận product/selection/context đã validate riêng. PDP-01 không tạo mapping thực, thay contract hoặc chạy estimate từ DTO thiếu trường.
- SHOP-02/04 cùng phạm vi Marketplace entry/CSS và còn REVIEW. Tách Gallery/Foundation trong Commerce giảm giao nhau, nhưng route entry vẫn cần bàn giao thứ tự sửa. WEB_AGENT tiếp tục ACC-W01–W04, kể cả state Trip Builder hiện có. Handoff trước PDP-01 cần liệt kê từng file, writer, conflict còn mở và quyền sử dụng interface.

### Kế hoạch triển khai đề xuất PDP-01–07

| Checkpoint | Owner và phụ thuộc | Deliverable và acceptance đề xuất | Handoff |
|---|---|---|---|
| PDP-01 · Foundation | ADMIN_AGENT sau formal closure PDP-00, đối chiếu P/D và chốt writer | Tách Foundation và Gallery theo allowlist. Route entry mỏng. Giữ deep link, Back/Forward, query/scroll, KO/VI, loading/retry/404, gallery focus, giá null/minh họa và CTA preview. | WEB_LEAD review entry/slots và xác nhận ACC source nguyên phạm vi. |
| PDP-02 · Private Tour Experience | ADMIN_AGENT sau PDP-01; cần mapping hợp lệ và mẫu KO/VI duyệt | Itinerary, sections, selection và panel chuyên biệt. Estimate/capability chỉ hoạt động với đầu vào Commerce đã xác nhận. Có quote-only và fallback khi thiếu mapping. | Bàn giao experience interface và ví dụ selection cho WEB_AGENT. |
| PDP-03 · Accommodation Experience | WEB_AGENT sau PDP-01 và checkpoint ACC-W01–W04 tương ứng | Adapter trên cùng Foundation, cân đối section/room selection theo TPMS. Demo kiểm stable property/room identity, KO/VI và ranh giới room/rate. | WEB_AGENT bàn giao adapter và dependency cho PDP-04. |
| PDP-04 · Trip Builder & Consultation | WEB_AGENT và ADMIN_AGENT theo single-writer sau PDP-02/03, review eligibility | Chứng minh luồng selection tại đúng provider, prefill đúng route và guard/schema V1. Kiểm trạng thái không đủ điều kiện và payload theo contract hiện hành. | Cả hai Lead review authorization, routing và dữ liệu tích hợp. |
| PDP-05 · Mở rộng theo loại | Owner từng experience do hai Lead phân công sau Foundation và phạm vi nghiệp vụ được duyệt | Triển khai từng type được giao. Kiểm slot, localization và fallback của các type chưa có adapter. | Scope/fixtures/evidence riêng cho từng type, giữ các domain ngoài phạm vi. |
| PDP-06 · Regression & Integration QA | ADMIN_AGENT và WEB_AGENT sau các experience/integration đã giao | Kiểm route, filter return, mobile/keyboard, catalog mutations/visibility, KO/VI, price/capability, ACC và Consultation eligibility. Bằng chứng theo môi trường được phép. | Hai Lead nhận checklist, kết quả và blocker trước demo. |
| PDP-07 · Owner Acceptance | Product Owner sau PDP-06, cả hai Lead review | Demo các luồng đã duyệt, ghi giới hạn và quyết định nghiệm thu theo evidence. | Cập nhật registry/handoff, ghi follow-up riêng nếu còn. |

Tên và phạm vi PDP-05–07 ở đây là đề xuất kế hoạch, chờ đối chiếu register chính thức. Tất cả PDP-01–07 giữ **PLANNED**. PDP-00 sẵn sàng Owner Review của bản reconciliation. Formal closure vẫn PENDING cho đến khi có bản P01–P15, D01–D12 và xác nhận writer/scope theo checkpoint. Lượt này đối chiếu hồ sơ đã lưu.
