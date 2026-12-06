  # ACC-WEB-SYNC-01 — Customer Data & API Requirements

  - **Task ID:** `ACC-WEB-SYNC-01`
  - **Owner:** `WEB_AGENT` (Customer Website Review & Handoff)
  - **Recipients:** `ADMIN_LEAD`, `ADMIN_AGENT`, `WEB_LEAD`, Product Owner
  - **Date:** 2026-12-05
  - **Scope:** Rà soát thực tế toàn bộ **Accommodation Customer Experience** đã triển khai trong `ACC-CUSTOMER-01` và đối chiếu trạng thái trước `ACC-WEB-02` với Backend Wave 01 (`ACC-ADMIN-02`). Không chỉnh sửa source code, UI, database schema hay API Contract trong nhiệm vụ này.
  - **Status:** `READY_FOR_ADMIN_REVIEW`

  > **Lưu ý:** Mục 4 trong tài liệu này là **yêu cầu từ Customer Website (Candidate Proposal)** để `ADMIN_LEAD` và `ADMIN_AGENT` đối chiếu, **chưa phải API Contract chính thức**. Tuyệt đối không đưa dữ liệu tài chính nội bộ (`costAmount`, `costCurrency`, `pricingMethod`, `markupPercent`, `profit`, `margin`) hoặc thông tin nhà cung cấp (`supplierName`, `supplierContact`, `supplierEmail`, `internalCostNote`) vào bất kỳ Customer API nào.

  ---

  ## 1. Customer Experience Inventory

  ### 1.1. Danh sách Route, Trang, Section, Component, Drawer & Modal

  | Bề mặt | Route / Vị trí | File thực tế | Vai trò | Trạng thái |
  |---|---|---|---|---|
  | **Destination Accommodation Showcase (W01)** | `/destinations/da-nang#accommodation` | `apps/web/src/features/destinations/components/Accommodation3D/Accommodation3DScene.jsx` | Showcase 3D khách sạn nổi bật tại trang điểm đến + Modal chi tiết nhanh + nối Trip Builder context | `PROTOTYPE` (dùng data cấu hình trang điểm đến) |
  | **Dedicated Accommodation Explorer (W02)** | `/destinations/da-nang/accommodations` *(dự kiến)* | Chưa tạo file (đã chốt thiết kế tại `HANDOFF.md#acc-w02-coordination`) | Danh sách khám phá lưu trú chuyên biệt có facets `propertyType`, `starRating`, khu vực, tiện ích | `NOT_IMPLEMENTED` |
  | **Marketplace Accommodation Listing** | `/marketplace?category=accommodation` | `apps/web/src/pages/Marketplace/Marketplace.jsx`, `PremiumProductCard.jsx` | Liệt kê toàn bộ cơ sở lưu trú đã `published`, tìm kiếm, lọc điểm đến / khoảng giá / sắp xếp | `WORKING` (`REAL_API`) |
  | **Canonical Accommodation PDP (W03)** | `/marketplace/products/:slug` | `apps/web/src/pages/Marketplace/ProductDetail.jsx` → `ProductDetailFoundation.jsx` → `accommodation/AccommodationExperience.jsx` | Trang chi tiết lưu trú Premium Hotel Commerce × Luxury Editorial | `WORKING` (Header/Media/Overview/Policy/FAQ/Related dùng `REAL_API`; phần chuyên sâu dùng `LOCAL_PROTOTYPE` trên localhost) |
  | **Gallery & Lightbox** | Trong PDP | `apps/web/src/features/commerce/product-detail/ProductMediaGallery.jsx` | Gallery ảnh/video chính của khách sạn + Lightbox phóng to | `WORKING` (`REAL_API`) |
  | **Section Tổng quan & Vị trí** | `#pdp-overview` | `HotelOverviewSection` trong `AccommodationExperience.jsx` | Quick facts (hạng sao, loại hình, giờ nhận/trả phòng, số hạng phòng), editorial overview (`SafeRichTextOverview`), highlights, thẻ vị trí + link Google Maps | `WORKING` (Overview/Highlights `REAL_API`; Quick facts & Location `LOCAL_PROTOTYPE`) |
  | **Section Tiện ích & Dịch vụ** | `#pdp-amenities` | `HotelAmenitiesSection` trong `AccommodationExperience.jsx` | Tiện ích cơ sở lưu trú phân 6 nhóm, bộ lọc chip, duotone icon, badge điều kiện (`무료/유료/요금제별/요청 시`) | `LOCAL_PROTOTYPE` (đã có DB Wave 01 tại `ACC-ADMIN-02`, chưa expose public) |
  | **Section Hạng phòng & Gói giá (W04)** | `#pdp-rooms` | `RoomSelectionSection` trong `AccommodationExperience.jsx` | Stay bar đồng bộ (ngày, phòng, người lớn, trẻ em), Room Cards 4:3, thông số diện tích/hướng/giường/sức chứa, bảng chọn Rate Plan kèm giá từng đêm & tổng lưu trú | `LOCAL_PROTOTYPE` |
  | **Room Detail Modal** | Mở từ nút `객실 상세 / Chi tiết phòng` | `inspectRoom` modal trong `AccommodationExperience.jsx` | Xem ảnh phòng, mô tả, diện tích, giường, sức chứa, highlights, toàn bộ tiện nghi phòng, chính sách giường phụ | `LOCAL_PROTOTYPE` |
  | **Sticky Pricing & Quote Panel** | Cột phải `#product-config` | `apps/web/src/features/commerce/product-detail/accommodation/AccommodationPricingPanel.jsx` | Chọn ngày nhận/trả phòng, số phòng, người lớn, trẻ em + tuổi từng trẻ (0–17), phòng/gói giá đang chọn, phụ thu tùy chọn, breakdown từng đêm, cảnh báo hợp lệ, tổng chi phí KRW, Add to Trip Builder & Consultation CTA | `LOCAL_PROTOTYPE` |
  | **Accommodation Consultation Modal** | Mở từ nút `맞춤 숙박 견적 상담` | `consultOpen` modal trong `AccommodationPricingPanel.jsx` | Tóm tắt cấu hình lưu trú (khách sạn, ngày, đêm, phòng, khách, tuổi trẻ em, hạng phòng, gói giá, tổng dự kiến); chưa gửi lead thật, không booking/payment | `PROTOTYPE` (UI sẵn sàng; chờ Backend Lead API) |
  | **Section Chính sách & FAQ** | `#pdp-policies` | `HotelPoliciesSection` trong `AccommodationExperience.jsx` | 4 thẻ chính sách có cấu trúc (check-in/out, trẻ em, giường phụ, hủy phòng) + Accordion Policy & FAQ từ Catalog `content[]` | `WORKING` (Policy/FAQ `content[]` `REAL_API`; 4 thẻ cấu trúc `LOCAL_PROTOTYPE`) |
  | **Customer Blog / Travel Stories** | `#pdp-stories` | `CustomerTravelStories` trong `ProductFinalExperience.jsx` | Tự động ẩn khi không có bài viết published thật (`stories.length === 0`) | `NOT_IMPLEMENTED` (API) / `WORKING` (auto-hide) |
  | **Cross-sell & Related Products** | `#pdp-cross-sell`, `#pdp-related` | `CompleteYourJourney`, `RelatedJourneys` trong `ProductFinalExperience.jsx` | Gợi ý dịch vụ bổ trợ cùng điểm đến và cơ sở lưu trú liên quan | `WORKING` (`REAL_API`) |
  | **Protected Customer Preview (Admin)** | `/admin/products/accommodation/:id/preview` | Hiện render riêng trong `apps/admin` (`ACC-ADMIN-02`), chưa dùng chung Customer renderer | Xem trước hồ sơ Draft KO/VI bằng session Admin | `IN_PROGRESS` (chờ hợp nhất renderer chung ở `ACC-WEB-02`) |

  ### 1.2. Luồng khách hàng (Discovery → Room Selection → Consultation)

  1. **Khám phá (Discovery):** Khách hàng truy cập `/marketplace?category=accommodation` (hoặc mục Lưu trú từ Homepage / Destination Page) → lọc theo điểm đến, từ khóa, mức giá (`unit=room-night`) → chọn thẻ cơ sở lưu trú.
  2. **Xem chi tiết khách sạn (PDP):** Điều hướng tới `/marketplace/products/:slug` → xem Gallery ảnh/video, thông tin tổng quan, hạng sao, giờ nhận/trả phòng, địa chỉ và tiện ích nổi bật theo 6 nhóm.
  3. **Chọn lịch & hạng phòng (Room & Rate Plan Selection):** Khách chọn ngày nhận/trả phòng, số phòng, số người lớn, số trẻ em và độ tuổi từng trẻ (đồng bộ 2 chiều giữa Stay Bar và Sticky Pricing Panel) → duyệt Room Cards → mở Room Detail Modal nếu cần → chọn một Rate Plan (Room Only / B&B / Half Board / Full Board).
  4. **Kiểm tra giá & điều kiện (Pricing & Validation):** Hệ thống tự động kiểm tra sức chứa phòng, số đêm tối thiểu/tối đa, áp dụng giá cuối tuần/mùa/lễ theo từng đêm, cộng phụ thu bắt buộc theo tuổi trẻ em và phụ thu tùy chọn → hiển thị Breakdown từng đêm và Tổng chi phí dự kiến (ưu tiên KRW).
  5. **Lưu chuyến đi / Yêu cầu tư vấn:** Khách bấm **Thêm vào Trip Builder** (lưu cục bộ `superez_trip_builder_accommodations`) hoặc **Nhận tư vấn báo giá lưu trú** (mở Consultation Modal tóm tắt cấu hình; chưa gửi lead thật và không thanh toán).

  ### 1.3. URL Demo & Bằng chứng Screenshot

  - **Marketplace Accommodation Listing:** `http://localhost:3000/marketplace?category=accommodation`
    - Screenshot (`1440px`, 0 console errors): [marketplace-accommodation-1440.png](../../../audit-evidence/acc-web-sync-01/marketplace-accommodation-1440.png)
  - **Accommodation PDP — Golden River Hotel:** `http://localhost:3000/marketplace/products/acc-01-golden-river-hotel`
    - Screenshot full-page (`1440px`, 0 console errors): [golden-river-pdp-1440.png](../../../audit-evidence/acc-web-sync-01/golden-river-pdp-1440.png)
  - **Accommodation PDP — Quote-only Demo:** `http://localhost:3000/marketplace/products/shop03-demo-accommodation`
  - **Admin Protected Preview (Wave 01 — Hyatt Regency Danang 22 hạng phòng):** `http://localhost:3000/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c/preview?lang=ko`

  ---

  ## 2. Customer Data Requirements

  > Chú giải viết tắt: **Req** = `Required` / `Optional`; **Cấp** = `Accommodation` / `Room Type` / `Bedroom` / `Rate Plan` / `Selection`.

  ### 2.1. Accommodation Information & Publishing / Display

  | Trường trong code | Kiểu dữ liệu | Component sử dụng | Req | Cấp | Nguồn hiện tại | Nguồn Backend mong muốn | Ví dụ payload | Hành vi khi thiếu |
  |---|---|---|---|---|---|---|---|---|
  | `id`, `slug`, `categoryId`, `revision` | `string` / `number` | `ProductDetail`, `ProductDetailFoundation` | Required | Accommodation | `REAL_API` (`/catalog/products/:slug`) | Giữ nguyên | `"slug": "acc-01-golden-river-hotel"` | Trả 404 / màn hình không tìm thấy |
  | `destinationIds`, `secondaryDestinationIds` | `string[]` | `ProductDetail`, `ProductDetailFoundation` | Required | Accommodation | `REAL_API` | Giữ nguyên | `["da-nang"]` | Ẩn nhãn điểm đến / không gợi ý cross-sell |
  | `name`, `summary`, `overview` | `{ ko: string, vi: string }` | `ProductDetailFoundation`, `HotelOverviewSection` | Required | Accommodation | `REAL_API` | Giữ nguyên (HTML sanitize cho `overview`) | `{ "ko": "골든 리버 호텔", "vi": "Golden River Hotel" }` | Fallback locale còn lại; ẩn đoạn trống |
  | `salesStatus`, `illustrative`, `placements` | `'open'\|'inquiry'\|'closed'`, `boolean`, `Record<string,number>` | `AccommodationPricingPanel`, `ProductFinalExperience` | Required | Accommodation | `REAL_API` | Giữ nguyên | `"salesStatus": "open"` | `closed` → khóa CTA, ẩn khỏi cross-sell/related |
  | `price` | `{ mode, currency, amount, unit, groupSize }` | `PremiumProductCard`, `AccommodationPricingPanel` | Required | Accommodation | `REAL_API` | Chiếu tự động từ giá thấp nhất Rate Plan active | `{ "mode": "starting", "currency": "KRW", "amount": 90000, "unit": "room-night" }` | `amount: null` → hiển thị `별도 견적 / Liên hệ báo giá` |
  | `profile.propertyType` | `'hotel'\|'resort'\|'villa'\|'boutique'\|'homestay'\|'serviced-apartment'` | `AccommodationPricingPanel`, `HotelOverviewSection` | Optional | Accommodation | `LOCAL_PROTOTYPE` (đã có DB `ACC-ADMIN-02`) | Public `GET /catalog/products/:slug` (`property.propertyType`) | `"hotel"` | Ẩn badge loại hình |
  | `profile.starRating` | `'1'\|'2'\|'3'\|'4'\|'5'` | `AccommodationPricingPanel`, `HotelOverviewSection` | Optional | Accommodation | `LOCAL_PROTOTYPE` (đã có DB) | Public `property.starRating` | `"4"` | Ẩn badge hạng sao |
  | `profile.district`, `address`, `districtKo`, `addressKo` | `string` (nên chuẩn hóa `{ ko, vi }`) | `HotelOverviewSection` | Optional | Accommodation | `LOCAL_PROTOTYPE` (DB mới có `district`, `address` đơn ngữ) | Public `property.district: {ko,vi}`, `property.address: {ko,vi}` | `{ "vi": "88 Bạch Đằng, Hải Châu", "ko": "다낭 하이쩌우..." }` | Ẩn Location Card |
  | `profile.latitude`, `longitude` | `string` / `number` | `HotelOverviewSection` | Optional | Accommodation | `LOCAL_PROTOTYPE` (đã có DB) | Public `property.coordinates: { lat, lng }` | `"16.0678"`, `"108.2248"` | Ẩn nút `Xem trên bản đồ` |
  | `profile.checkInTime`, `checkOutTime` | `string` (`HH:mm`) | `HotelOverviewSection`, `HotelPoliciesSection` | Optional | Accommodation | `LOCAL_PROTOTYPE` (đã có DB) | Public `property.checkInTime`, `checkOutTime` | `"15:00"`, `"12:00"` | Ẩn thẻ giờ nhận/trả phòng |

  ### 2.2. Media Gallery

  | Trường trong code | Kiểu dữ liệu | Component sử dụng | Req | Cấp | Nguồn hiện tại | Nguồn Backend mong muốn | Ví dụ payload | Hành vi khi thiếu |
  |---|---|---|---|---|---|---|---|---|
  | `cover` | `{ url: string, alt: { ko, vi } }` | `ProductMediaGallery`, `PremiumProductCard` | Required | Accommodation | `REAL_API` | Giữ nguyên | `{ "url": "/api/v1/catalog/media/<sha256>", "alt": {...} }` | Hiển thị placeholder icon |
  | `media[]` | `{ id, kind: 'image'\|'video', url, alt: { ko, vi } }[]` | `ProductMediaGallery` | Optional | Accommodation | `REAL_API` | Giữ nguyên | `[{ "id": "m-1", "kind": "image", "url": "..." }]` | Chỉ hiển thị ảnh cover |
  | `room.coverUrl`, `room.gallery[]`, `room.videos[]` | `string \| null`, `MediaItem[]` | `RoomSelectionSection`, Room Detail Modal | Optional | Room Type | `LOCAL_PROTOTYPE` (DB đã có; public media route chưa whitelist room assets) | Public `rooms[].coverUrl`, `rooms[].media[]` + whitelist trên `GET /catalog/media/:key` | `{ "coverUrl": "/api/v1/catalog/media/<sha256>" }` | Fallback về `product.cover.url` |

  ### 2.3. Room Types, Suite / Residence / Villa, Area Range, Bedroom & Bed Configuration

  | Trường trong code | Kiểu dữ liệu | Component sử dụng | Req | Cấp | Nguồn hiện tại | Nguồn Backend mong muốn | Ví dụ payload | Hành vi khi thiếu |
  |---|---|---|---|---|---|---|---|---|
  | `room.id`, `code`, `status`, `displayOrder`, `featured` | `uuid`, `string`, `'visible'`, `number`, `boolean` | `RoomSelectionSection`, `accommodationDataAdapter` | Required | Room Type | `LOCAL_PROTOTYPE` (đã có DB) | Public `rooms[]` (chỉ trả `status === 'visible'`) | `{ "id": "uuid", "code": "DLX-RIV", "featured": true }` | Phòng `draft`/`hidden` không được trả ra Public API |
  | `room.nameKo/Vi`, `viewKo/Vi`, `descriptionKo/Vi` | `string` (Backend preview dùng `{ ko, vi }`) | `RoomSelectionSection`, `AccommodationPricingPanel` | Required (`name`) / Optional | Room Type | `LOCAL_PROTOTYPE` | Thống nhất `{ ko, vi }` như `ACC-ADMIN-02` | `{ "ko": "디럭스 리버뷰 킹", "vi": "Deluxe River View King" }` | Ẩn trường mô tả/hướng nhìn nếu trống |
  | `room.category`, `customCategory` | Enum 7 loại | `RoomSelectionSection` | Required | Room Type | `LOCAL_PROTOTYPE` (đã có DB) | Public `rooms[].category` | `"deluxe"` | Ẩn nhãn category |
  | `room.unitType` *(cần bổ sung Web)* | `'hotel-room'\|'suite'\|'residence'\|'villa'` | Cần cho `ACC-WEB-02` (filter/group Suite, Residence, Villa) | Optional (mặc định `'hotel-room'`) | Room Type | **Đã có DB (`ACC-ADMIN-02`)**, Web `ACC-CUSTOMER-01` chưa render | Public `rooms[].unitType` | `"residence"` | Mặc định coi là `'hotel-room'` |
  | `room.areaSqm` & `room.areaSqmMax` *(cần bổ sung Web)* | `number` (`area: { min, max }`) | `RoomSelectionSection`, Room Detail Modal | Required (`min`) / Optional (`max`) | Room Type | Web mới đọc `areaSqm` đơn; DB đã có `areaSqmMax` (`area: {min, max}`) | Public `rooms[].area: { min, max }` | `{ "min": 54, "max": 71 }` → render `54–71㎡` | Chỉ hiển thị `min㎡` nếu `max == null` |
  | `room.beds[]` | `{ id, type, quantity }[]` | `RoomSelectionSection` | Required (fallback nếu không chia `bedrooms`) | Room Type | `LOCAL_PROTOTYPE` (đã có DB) | Public `rooms[].beds[]` | `[{ "type": "king", "quantity": 1 }]` | Ẩn dòng cấu hình giường |
  | `room.bedrooms[]` *(cần bổ sung Web)* | `{ id, name: {ko,vi}, configurations: [{ id, beds: [{ id, type, quantity }] }] }[]` | Cần cho `ACC-WEB-02` (Suite/Residence/Villa nhiều phòng ngủ & chọn phương án giường) | Optional | Bedroom | **Đã có DB (`ACC-ADMIN-02`)**, Web chưa render | Public `rooms[].bedrooms[]` | `2 phòng ngủ`, mỗi phòng có 1–N phương án giường (VD: 1 King hoặc 2 Twin) | Fallback hiển thị `room.beds[]` phẳng |
  | `room.highlightsKo/Vi`, `room.amenities[]` | `string[]` | `RoomSelectionSection`, Room Detail Modal | Optional | Room Type | `LOCAL_PROTOTYPE` (đã có DB) | Public `rooms[].highlights`, `rooms[].amenities[]` | `["private-balcony", "bathtub"]` | Ẩn nhóm pill tiện nghi |

  ### 2.4. Occupancy & Guest Allocation

  | Trường trong code | Kiểu dữ liệu | Component sử dụng | Req | Cấp | Nguồn hiện tại | Nguồn Backend mong muốn | Ví dụ payload | Hành vi khi thiếu |
  |---|---|---|---|---|---|---|---|---|
  | `room.standardAdults`, `maxAdults`, `maxChildren`, `maxGuests` | `integer` | `RoomSelectionSection`, `accommodationPricingAdapter` | Required | Room Type | `LOCAL_PROTOTYPE` (đã có DB) | Public `rooms[].capacity: { standardAdults, maxAdults, maxChildren, maxGuests }` | `{ "standardAdults": 2, "maxAdults": 3, "maxChildren": 1, "maxGuests": 3 }` | Không validate được sức chứa → chuyển `QUOTE_REQUIRED` |
  | `room.childAgeFrom`, `childAgeTo` *(cần bổ sung Web)* | `integer \| null` (`0..17`) | Cần cho `ACC-WEB-02` & Pricing | Optional | Room Type | **Đã có DB (`ACC-ADMIN-02`)**, Web chưa đọc | Public `rooms[].capacity.childAgeRange: { from, to }` | `{ "from": 0, "to": 11 }` | Dùng ngưỡng mặc định 0–11 tuổi |
  | `bedroom.occupancy` *(chưa có cả DB & Web)* | `{ standardAdults, maxAdults, maxChildren }` | Cần cho kịch bản phân bổ khách theo từng phòng ngủ (Villa/Residence) | Optional | Bedroom | `NOT_IMPLEMENTED` | Đề xuất mở rộng ở Wave 02 nếu PO duyệt | `{ "maxAdults": 2, "maxChildren": 1 }` | Validate tổng ở cấp `Room Type` |

  ### 2.5. Amenities & Services, Policies & FAQ

  | Trường trong code | Kiểu dữ liệu | Component sử dụng | Req | Cấp | Nguồn hiện tại | Nguồn Backend mong muốn | Ví dụ payload | Hành vi khi thiếu |
  |---|---|---|---|---|---|---|---|---|
  | `amenities[]` (`PropertyAmenity`) | `{ id, category, icon, name: {ko,vi}, note: {ko,vi}, condition, featured }[]` | `HotelAmenitiesSection` | Optional | Accommodation | `LOCAL_PROTOTYPE` (DB đã có `profile.propertyAmenities` ở `ACC-ADMIN-02`) | Public `amenities[]` (chỉ mục `selected: true`) | `{ "id": "pa-pool", "category": "leisure", "condition": "free", "featured": true }` | Ẩn section `#pdp-amenities` |
  | `profile.childPolicyNote*`, `extraBedNote*`, `cancellationNote*` | `{ ko, vi }` | `HotelPoliciesSection` | Optional | Accommodation | `LOCAL_PROTOTYPE` (đã có DB) | Public `property.policies` | `{ "cancellation": { "ko": "...", "vi": "..." } }` | Ẩn thẻ tương ứng |
  | `room.extraBedPolicy*`, `roomPolicy*`, `extraBedPolicySource` | `{ ko, vi }`, `'room'\|'property'` | Room Detail Modal | Optional | Room Type | `LOCAL_PROTOTYPE` (đã có DB + `extraBedPolicySource` ở `ACC-ADMIN-02`) | Public `rooms[].extraBedPolicy` + `extraBedPolicySource` | `"extraBedPolicySource": "property"` | Kế thừa từ cơ sở; nếu cả hai trống thì ẩn |
  | `content[]` (`highlight`, `policy`, `faq`) | `{ id, kind, heading: {ko,vi}\|null, body: {ko,vi} }[]` | `HotelOverviewSection`, `HotelPoliciesSection` | Optional | Accommodation | `REAL_API` | Giữ nguyên | `{ "kind": "faq", "heading": {...}, "body": {...} }` | Tự ẩn block trống |

  ### 2.6. Rate Plans, Pricing & Surcharges, Trip Builder Selection

  | Trường trong code | Kiểu dữ liệu | Component sử dụng | Req | Cấp | Nguồn hiện tại | Nguồn Backend mong muốn | Ví dụ payload | Hành vi khi thiếu |
  |---|---|---|---|---|---|---|---|---|
  | `ratePlans[]` | `{ id, roomId, mealPlan, nameKo/Vi, saleAmount, currency, minNights, maxNights, cancellationKo/Vi, validFrom, validTo, status }` | `RoomSelectionSection`, `AccommodationPricingPanel`, `accommodationPricingAdapter` | Optional | Rate Plan | `LOCAL_PROTOTYPE` (`NOT_IMPLEMENTED` ở DB) | Wave 02 Public `ratePlans[]` (chỉ `status: 'active'`, **cấm** trường cost/margin) | `{ "id": "rp-dlx-bb", "mealPlan": "bed-breakfast", "saleAmount": 152000, "currency": "KRW" }` | Trả `QUOTE_REQUIRED`, hiển thị giá tham chiếu / CTA tư vấn |
  | `pricingRules[]` | `{ id, roomId, ratePlanId, kind, nameKo/Vi, dateFrom, dateTo, weekdays?, saleAmount, currency }` | `accommodationPricingAdapter` | Optional | Rate Plan | `LOCAL_PROTOTYPE` | Tính trực tiếp trên Server trong `POST .../estimate` (không cần lộ toàn bộ bảng rule ra client) | `kind: "weekend"`, `weekdays: [5, 6]`, `saleAmount: 174000` | Dùng `ratePlan.saleAmount` làm giá cơ bản |
  | `surcharges[]` | `{ id, kind, nameKo/Vi, roomId, ratePlanId, conditionKo/Vi, ageFrom?, ageTo?, dateFrom, dateTo, saleAmount, currency, unit, mandatory }` | `AccommodationPricingPanel`, `accommodationPricingAdapter` | Optional | Rate Plan / Accommodation | `LOCAL_PROTOTYPE` | Trả danh sách `mandatorySurcharges[]` + `availableOptionalSurcharges[]` từ Server Estimate API | `{ "kind": "child-age", "ageFrom": 6, "ageTo": 11, "saleAmount": 18000, "mandatory": true }` | Không cộng phụ thu tự động |
  | `selection` (Trip Builder & Pricing) | `{ checkIn, checkOut, nights, roomsCount, adults, children, childAges[], roomId, ratePlanId, optionalSurchargeIds[], estimatedTotal, currency }` | `AccommodationPricingPanel`, `RoomSelectionSection` | Required khi lưu/tư vấn | Selection | `localStorage` (`superez_trip_builder_accommodations`) + React state | Đồng bộ `TripBuilderContext` + gửi snapshot lên Lead Intake API | `{ "checkIn": "2026-05-15", "checkOut": "2026-05-17", "roomsCount": 1, "adults": 2, "childAges": [8] }` | Dùng ngày mặc định (+14/+16 ngày), 1 phòng, 2 người lớn |

  ---

  ## 3. API & Adapter Inventory

  | Thành phần | File | Phân loại | Component sử dụng | Ghi chú |
  |---|---|---|---|---|
  | `GET /api/v1/catalog/products`, `/featured`, `/:slug`, `/:slug/related`, `/categories`, `/media/:key` | `apps/web/src/pages/Marketplace/catalogClient.js` | `REAL_API` | `Marketplace.jsx`, `ProductDetail.jsx`, `ProductDetailFoundation.jsx` | Hoạt động đầy đủ cho metadata cơ bản, media chính, `content[]`, related |
  | `GET /api/v1/admin/catalog/accommodation/drafts/:productId/preview` | `apps/api/src/modules/admin/routes.ts` (`ACC-ADMIN-02`) | `REAL_API` *(Admin-only)* | Hiện dùng trong Admin Portal; Customer Web chưa gắn route preview chung | Trả Customer Projection KO/VI 22 hạng phòng, `ratePlans: []`, `pricing: QUOTE_REQUIRED` |
  | `goldenRiverPreviewFixture.js` | `apps/web/src/features/commerce/product-detail/accommodation/goldenRiverPreviewFixture.js` | `MOCK_DATA` / `LOCAL_PROTOTYPE` | `accommodationDataAdapter.js` | Bị chặn cứng trên Production (`isLocalPreviewAllowed()` chỉ bật khi `DEV` + `localhost`) |
  | `accommodationDataAdapter.js` | `apps/web/src/features/commerce/product-detail/accommodation/accommodationDataAdapter.js` | `LOCAL_PROTOTYPE` + `HARDCODED` (nhãn từ điển KO/VI) | `AccommodationExperience.jsx`, `AccommodationPricingPanel.jsx` | Tách biệt real API vs preview; tự lọc bỏ trường nội bộ; cần map DTO `{ko,vi}` khi nối API thật |
  | `accommodationPricingAdapter.js` | `apps/web/src/features/commerce/product-detail/accommodation/accommodationPricingAdapter.js` | `LOCAL_PROTOTYPE` | `AccommodationExperience.jsx`, `AccommodationPricingPanel.jsx` | Engine tính giá thuần client-side cho preview; chờ thay bằng Server Estimate API |
  | `superez_trip_builder_accommodations` | `AccommodationPricingPanel.jsx` | `LOCAL_PROTOTYPE` | `AccommodationPricingPanel.jsx` | Lưu `localStorage` độc lập; chưa hợp nhất vào `TripBuilderContext.jsx` / `TripBuilderMorph.jsx` |
  | `Accommodation3DScene` data (`da-nang.config.js`) | `apps/web/src/features/destinations/components/Accommodation3D/Accommodation3DScene.jsx` | `HARDCODED` / `MOCK_DATA` | `DaNangExperiencePage.jsx` | Dữ liệu tĩnh trên Destination Showcase W01 |
  | Public Accommodation Detail (`property`, `amenities`, `rooms`) | `GET /api/v1/catalog/products/:slug` | `BLOCKED_BY_BACKEND` | `accommodationDataAdapter.js` | Đã có DB + Admin Preview (`ACC-ADMIN-02`), chờ mở trên Public Catalog |
  | Public Room Media Whitelist | `GET /api/v1/catalog/media/:key` | `BLOCKED_BY_BACKEND` | `RoomSelectionSection` | Route media hiện chỉ kiểm tra `cover_url`, `media`, `overview`, `itinerary` |
  | Public Rate Plans & Pricing Estimate API | Chưa có endpoint | `BLOCKED_BY_BACKEND` (Wave 02) | `accommodationPricingAdapter.js` | Phụ thuộc Owner duyệt Wave 01 → mở Wave 02 |
  | Accommodation Lead Submission (`POST /api/v1/leads` hoặc `/v2/leads`) | `apps/api/src/modules/leads/validation.ts` | `BLOCKED_BY_BACKEND` | `AccommodationPricingPanel.jsx` (Consultation Modal) | Hiện chỉ nhận Hà Nội hoặc `privateTour` |
  | Customer Blog / Travel Stories API | `ProductFinalExperience.jsx` (`extractPublishedStories`) | `NOT_IMPLEMENTED` | `CustomerTravelStories` | UI tự ẩn hoàn toàn khi rỗng |

  ---

  ## 4. API Requirements (Đề xuất từ Customer Website — chưa phải API Contract chính thức)

  > Toàn bộ response công khai tuân thủ: song ngữ `{ "ko": "...", "vi": "..." }`, **không** chứa trường giá nhập/lợi nhuận/nhà cung cấp, mã lỗi chuẩn `{ "error": { "code", "message", "fields"? } }`.

  ### 4.1. Accommodation Catalog & Search / Filter / Sort / Pagination
  - **Endpoint đề xuất:** Mở rộng `GET /api/v1/catalog/products?category=accommodation`
  - **Query bổ sung:** `propertyType` (comma/multi), `starRating` (`1..5`), `district`, `unitType` (`hotel-room|suite|residence|villa`), `minBedrooms` (`1..10`), `amenities` (stable IDs), `checkIn`, `checkOut`, `adults`, `children` (tùy chọn cho lọc sức chứa), giữ nguyên `destination`, `q`, `unit=room-night`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`.
  - **Response bổ sung trên mỗi card:**
    ```json
    {
      "property": {
        "propertyType": "resort",
        "starRating": 5,
        "district": { "ko": "응우한선", "vi": "Ngũ Hành Sơn" },
        "roomCount": 22,
        "featuredAmenityIds": ["pa-pool", "pa-beach", "pa-breakfast"]
      }
    }
    ```

  ### 4.2. Accommodation Detail & Room Explorer & Room Type Detail
  - **Endpoint đề xuất:** Mở rộng `GET /api/v1/catalog/products/:slug` (chỉ khi `publication = 'published'`) + tùy chọn `GET /api/v1/catalog/products/:slug/rooms` (hỗ trợ phân trang/lọc khi khách sạn có ≥ 22 hạng phòng).
  - **Response bổ sung `accommodation` (đồng bộ chuẩn `ACC-ADMIN-02`):**
    ```json
    {
      "accommodation": {
        "property": {
          "propertyType": "resort",
          "starRating": 5,
          "district": { "ko": "응우한선", "vi": "Ngũ Hành Sơn" },
          "address": { "ko": "베트남 다낭 쯔엉사 거리 5", "vi": "5 Trường Sa, Ngũ Hành Sơn, Đà Nẵng" },
          "coordinates": { "lat": 16.0124, "lng": 108.2612 },
          "checkInTime": "15:00",
          "checkOutTime": "12:00",
          "policies": {
            "child": { "ko": "...", "vi": "..." },
            "extraBed": { "ko": "...", "vi": "..." },
            "cancellation": { "ko": "...", "vi": "..." }
          }
        },
        "amenities": [
          { "id": "pa-pool", "category": "leisure", "icon": "waves", "name": { "ko": "...", "vi": "..." }, "note": { "ko": "...", "vi": "..." }, "condition": "free", "featured": true }
        ],
        "rooms": [
          {
            "id": "uuid",
            "code": "AUD-FSG",
            "unitType": "suite",
            "category": "family",
            "name": { "ko": "패밀리 스위트", "vi": "Family Suite" },
            "area": { "min": 54, "max": 71 },
            "view": { "ko": "가든 뷰", "vi": "Hướng vườn" },
            "description": { "ko": "...", "vi": "..." },
            "highlights": [{ "ko": "...", "vi": "..." }],
            "capacity": { "standardAdults": 4, "maxAdults": 4, "maxChildren": 2, "maxGuests": 5, "childAgeRange": { "from": 0, "to": 11 } },
            "beds": [{ "id": "b1", "type": "king", "quantity": 1 }],
            "bedrooms": [
              {
                "id": "br-1",
                "name": { "ko": "마스터 침실", "vi": "Phòng ngủ chính" },
                "configurations": [
                  { "id": "cfg-1", "beds": [{ "id": "b1", "type": "king", "quantity": 1 }] },
                  { "id": "cfg-2", "beds": [{ "id": "b2", "type": "twin", "quantity": 2 }] }
                ]
              }
            ],
            "amenities": ["private-balcony", "bathtub"],
            "coverUrl": "/api/v1/catalog/media/<sha256>",
            "media": [],
            "extraBedPolicy": { "ko": "...", "vi": "..." },
            "extraBedPolicySource": "property",
            "policy": { "ko": "...", "vi": "..." },
            "featured": true,
            "displayOrder": 1
          }
        ],
        "ratePlans": [],
        "pricing": { "status": "QUOTE_REQUIRED" }
      }
    }
    ```

  ### 4.3. Media Gallery
  - **Dependency Backend:** Mở rộng `GET /api/v1/catalog/media/:key` để kiểm tra asset nằm trong `superez_catalog.accommodation_rooms.details` của sản phẩm đã `published` (và chỉ phòng `status = 'visible'`). Không bao giờ lộ URL `/api/v1/admin/catalog/media/:key` ra Public API.

  ### 4.4. Rate Plans, Pricing Estimate & Occupancy Validation (Wave 02)
  - **Endpoint đề xuất:** `POST /api/v1/catalog/products/:slug/accommodation/estimate`
  - **Request JSON mẫu:**
    ```json
    {
      "checkIn": "2026-05-15",
      "checkOut": "2026-05-17",
      "roomsCount": 1,
      "adults": 2,
      "childAges": [8],
      "roomId": "11111111-1111-4111-8111-111111111102",
      "ratePlanId": "rp-dlx-bb",
      "bedroomConfigurationIds": ["cfg-1"],
      "optionalSurchargeIds": ["sur-airport-pickup"],
      "currency": "KRW"
    }
    ```
  - **Response JSON mẫu (200 OK):**
    ```json
    {
      "status": "ESTIMATED",
      "estimateVersion": "sha256-or-revision-token",
      "nights": 2,
      "currency": "KRW",
      "taxIncluded": true,
      "nightlyBreakdown": [
        { "date": "2026-05-15", "ruleKind": "weekend", "ruleName": { "ko": "주말 요금", "vi": "Giá cuối tuần" }, "unitSaleAmount": 174000, "roomsTotal": 174000 },
        { "date": "2026-05-16", "ruleKind": "weekend", "ruleName": { "ko": "주말 요금", "vi": "Giá cuối tuần" }, "unitSaleAmount": 174000, "roomsTotal": 174000 }
      ],
      "roomSubtotal": 348000,
      "mandatorySurcharges": [{ "id": "sur-child-6-11", "name": { "ko": "...", "vi": "..." }, "total": 36000 }],
      "optionalSurcharges": [{ "id": "sur-airport-pickup", "name": { "ko": "...", "vi": "..." }, "total": 24000 }],
      "availableOptionalSurcharges": [],
      "totalSaleAmount": 408000,
      "averagePerNight": 174000,
      "warnings": []
    }
    ```
  - **Validation & Error States:**
    - `404 NOT_FOUND`: Sản phẩm không tồn tại, đang `draft`/`unpublished`, hoặc `roomId` bị `hidden`.
    - `422 INVALID_PRICING_SELECTION`: `INVALID_DATES` (`checkOut <= checkIn` hoặc `> 30` đêm), `EXCEEDS_MAX_ADULTS`, `EXCEEDS_MAX_CHILDREN`, `EXCEEDS_MAX_GUESTS`, `MIN_NIGHTS_REQUIRED`, `MAX_NIGHTS_EXCEEDED`, `UNKNOWN_OPTION`.
    - `200` với `status: "QUOTE_REQUIRED"`: Khi sản phẩm `quote-only`, chưa cấu hình Rate Plan, hoặc có xung đột điều kiện giá.

  ### 4.5. Protected Customer Preview
  - **Đã có:** `GET /api/v1/admin/catalog/accommodation/drafts/:productId/preview` (cookie Admin-only, `401/403` nếu không đủ quyền, `Cache-Control: no-store`, `X-Robots-Tag: noindex`).
  - **Yêu cầu đồng bộ:** Frontend sẽ tái sử dụng `ProductDetailFoundation` + `AccommodationExperience` với `preview={true}` và cùng DTO shape với Public Accommodation Detail.

  ### 4.6. Shared Trip Builder & Consultation Lead Snapshot
  - **Trip Builder:** Thống nhất lưu cấu trúc `accommodation` vào `TripBuilderContext.jsx` (client-side localStorage trong giai đoạn hiện tại; không cần Backend persistence ở Wave 01–02).
  - **Consultation & Lead Snapshot:** Mở rộng `POST /api/v1/leads` (hoặc `POST /api/v2/leads` để giữ nguyên strict V1) bổ sung nhánh `accommodation`:
    ```json
    {
      "accommodation": {
        "productId": "uuid",
        "slug": "acc-01-golden-river-hotel",
        "roomId": "uuid",
        "ratePlanId": "rp-dlx-bb",
        "checkIn": "2026-05-15",
        "checkOut": "2026-05-17",
        "roomsCount": 1,
        "childAges": [8],
        "bedroomConfigurationIds": ["cfg-1"],
        "optionalSurchargeIds": ["sur-airport-pickup"],
        "estimateVersion": "token-optional"
      }
    }
    ```
    - Hỗ trợ `entry.source IN ('accommodation-pdp', 'accommodation-trip-builder')`, cho phép mọi `KNOWN_DESTINATIONS`, trả `409 PRICE_CHANGED` hoặc `409 ACCOMMODATION_UNAVAILABLE` nếu cấu hình/giá đã thay đổi.

  ---

  ## 5. Complex Accommodation Scenarios

  | Kịch bản phức tạp | Backend / DB hiện tại (`ACC-ADMIN-02`) | Customer UI hiện tại (`ACC-CUSTOMER-01`) | Khoảng trống cần xử lý |
  |---|---|---|---|
  | **1. Khách sạn có ≥ 22 hạng phòng (VD: Hyatt Regency Danang)** | **Hỗ trợ** (tối đa 50 phòng/cơ sở) | **Chưa tối ưu** (render danh sách phẳng tất cả phòng, chưa có filter/tab theo `unitType`, số phòng ngủ, tìm kiếm hay nút xem thêm) | `ACC-WEB-02` cần thêm Room Explorer filter bar (All / Room / Suite / Residence / Villa, số phòng ngủ, sức chứa phù hợp) + phân trang/collapse |
  | **2. Phòng có nhiều lựa chọn giường (1 King hoặc 2 Twin)** | **Hỗ trợ** (`bedrooms[].configurations[].beds[]`) | **Chưa biểu diễn** (chỉ đọc `room.beds[]` phẳng) | `ACC-WEB-02` cần render danh sách phương án giường và cho phép khách chọn `bedroomConfigurationIds` |
  | **3. Suite nhiều phòng ngủ** | **Hỗ trợ** (`unitType: 'suite'`, `bedrooms[]` tối đa 20) | **Chưa biểu diễn** | Render badge `2BR / 3BR` + chi tiết từng phòng ngủ trong Room Card & Room Detail Modal |
  | **4. Residence & Villa nhiều phòng ngủ** | **Hỗ trợ** (`unitType: 'residence' \| 'villa'`, `bedrooms[]`) | **Chưa biểu diễn** | Hỗ trợ nhóm hiển thị riêng Residence/Villa và lọc theo số phòng ngủ |
  | **5. Khoảng diện tích (`54–71 m²`)** | **Hỗ trợ** (`areaSqm` + `areaSqmMax` → `area: { min, max }`) | **Chưa biểu diễn** (chỉ đọc `areaSqm`) | Cập nhật `accommodationDataAdapter` & UI hiển thị `min–max㎡` khi `max > min` |
  | **6. Phân bổ người lớn & trẻ em theo từng phòng ngủ** | **Chưa hỗ trợ** (`Bedroom` chỉ có `id, name, configurations`, không có `maxAdults/maxChildren`) | **Chưa hỗ trợ** (chỉ validate tổng ở cấp `Room Type`) | Cần PO quyết định có mở rộng schema `Bedroom` ở Backend hay giữ validate ở cấp `Room Type` |
  | **7. Nhiều Rate Plan trên cùng một hạng phòng** | **Chưa có DB/API** (Wave 02) | **Hỗ trợ** (bảng Rate Plan lồng trong từng Room Card) | Chờ Backend Wave 02 cung cấp `ratePlans[]` thật |
  | **8. Giá thay đổi theo ngày & số lượng khách** | **Chưa có DB/API** (Wave 02) | **Hỗ trợ trên Local Prototype** (ưu tiên `holiday > custom > season > weekend > base` + phụ thu tuổi trẻ em) | Chuyển tính toán lên Server Estimate API ở Wave 02 |
  | **9. Sản phẩm không có giá công khai (`quote-only`)** | **Hỗ trợ** (`price_mode = 'quote-only'`, `sales_status = 'inquiry'`) | **Hỗ trợ** (hiển thị `별도 견적 / Liên hệ báo giá`, cho phép mở Consultation UI) | Đồng bộ trạng thái `pricing.status === 'QUOTE_REQUIRED'` từ Backend |
  | **10. Sản phẩm hoặc hạng phòng bị ẩn (`draft` / `unpublished` / `hidden`)** | **Hỗ trợ** (Public Catalog lọc `published`, Preview lọc bỏ `hidden`) | **Hỗ trợ** (`accommodationDataAdapter` chỉ giữ `status === 'visible'`, khóa CTA khi `salesStatus === 'closed'`) | Đảm bảo Public Room API không trả phòng `draft`/`hidden` và `GET /catalog/media/:key` không lộ ảnh phòng ẩn |
  | **11. Nội dung & dữ liệu song ngữ KO/VI** | **Phần lớn hỗ trợ** (riêng `profile.district` và `profile.address` trong DB vẫn đang đơn ngữ) | **Hỗ trợ đầy đủ KO/VI** (Korean-first) | Bổ sung `districtKo`, `addressKo` (hoặc cặp `{ko, vi}`) trong `accommodation_profiles` |

  ---

  ## 6. Cross-Agent Handoff (`WEB_AGENT` → `ADMIN_LEAD` & `ADMIN_AGENT`)

  ### 6.1. Dữ liệu cần `ADMIN_AGENT` cung cấp
  1. **Public Accommodation Projection** trên `GET /api/v1/catalog/products/:slug` (tái sử dụng allowlist đã làm ở `ACC-ADMIN-02` nhưng áp dụng cho sản phẩm `published` + phòng `visible`, không dùng URL media Admin).
  2. **Song ngữ hóa `district` & `address`** trong `accommodation_profiles` (`{ ko, vi }`).
  3. **Wave 02 Pricing & Rate Plans** (`ratePlans`, `pricingRules`, `surcharges` + `POST .../estimate` chỉ trả dữ liệu public-safe).

  ### 6.2. Phân loại API: Tái sử dụng / Mở rộng / Xây mới
  - **Tái sử dụng nguyên trạng:** `GET /api/v1/catalog/categories`, `GET /api/v1/catalog/products/:slug/related`, `GET /api/v1/catalog/products/featured`, `GET /api/v1/admin/catalog/accommodation/drafts/:productId/preview`.
  - **Cần mở rộng:**
    - `GET /api/v1/catalog/products` (thêm facets `propertyType`, `starRating`, `unitType`, `minBedrooms`, `amenities` + tóm tắt `property` trên card).
    - `GET /api/v1/catalog/products/:slug` (thêm block `accommodation` public-safe).
    - `GET /api/v1/catalog/media/:key` (whitelist thêm asset thuộc `accommodation_rooms.details` của sản phẩm `published` & phòng `visible`).
  - **Cần xây mới:**
    - `POST /api/v1/catalog/products/:slug/accommodation/estimate` (Wave 02).
    - `POST /api/v2/leads` hoặc mở rộng nhánh `accommodation` trên `/api/v1/leads`.
    - Public Customer Blog / Travel Stories API (khi triển khai Blog).

  ### 6.3. Điểm chưa thống nhất về Data Model cần chốt trước `ACC-WEB-02`
  1. **Shape song ngữ:** Backend Preview (`ACC-ADMIN-02`) dùng cặp `{ ko, vi }` (`name`, `area: { min, max }`, `capacity`, `property`), trong khi `ACC-CUSTOMER-01` hiện đọc trường phẳng (`nameKo/Vi`, `areaSqm`, `standardAdults`). **Đề xuất:** Chuẩn hóa theo cặp `{ ko, vi }` và cấu trúc lồng của `ACC-ADMIN-02` trong `accommodationDataAdapter.js` ở `ACC-WEB-02`.
  2. **Định dạng `room.beds` vs `room.bedrooms[].configurations[]`:** Cần chốt quy tắc hiển thị ưu tiên `bedrooms[]` khi có và fallback `beds[]` cho phòng truyền thống.
  3. **Phân bổ khách theo từng phòng ngủ:** Xác nhận có cần trường occupancy riêng cho từng `Bedroom` hay giữ ràng buộc ở cấp `Room Type`.

  ### 6.4. Blockers ảnh hưởng trực tiếp đến `ACC-WEB-02`
  - **B1:** Chưa có Public Accommodation Projection trên `GET /api/v1/catalog/products/:slug` (khiến Customer Web trên Production chưa có thông tin phòng, tiện ích, địa chỉ thật).
  - **B2:** `GET /api/v1/catalog/media/:key` chưa whitelist ảnh trong `accommodation_rooms.details` (ảnh phòng tải từ Admin sẽ trả `404` trên Customer Public PDP).
  - **B3:** Wave 02 Pricing & Rate Plans đang chờ Owner nghiệm thu Wave 01 (`ACC-ADMIN-02`).
  - **B4:** `POST /api/v1/leads` chưa hỗ trợ nhánh `accommodation` cho các điểm đến ngoài Hà Nội.

  ### 6.5. Quyết định cần Product Owner phê duyệt
  1. **Chốt DTO chuẩn Customer Projection:** Dùng chung cấu trúc `{ ko, vi }` của `ACC-ADMIN-02` cho cả Protected Preview và Public PDP.
  2. **Phân bổ khách theo từng phòng ngủ:** Giữ validate sức chứa ở cấp `Room Type` (nhanh, ít phức tạp) hay bổ sung sức chứa riêng từng `Bedroom` cho Villa/Residence?
  3. **Consultation Intake cho Accommodation:** Mở rộng additive trên `POST /api/v1/leads` hay tách `POST /api/v2/leads`?
  4. **Nghiệm thu Wave 01 (`ACC-ADMIN-02`)** để mở khóa Wave 02 (Rate Plans, Seasonal Pricing, Surcharges & Estimate API).
