# Lộ trình

1. Giữ ổn định nền tảng đã giao 03.1, 03.2 và Admin 03.3; quản lý bugfix và thay đổi qua registry.
2. Task 03.4 đã được Product Owner nghiệm thu demo local 12/12 với trạng thái triển khai COMPLETE_WITH_LIMITATIONS.
3. Task 03 — Real Lead Reception & Management hoàn thành phạm vi local đã duyệt. Task 03.5 **DONE · OWNER_ACCEPTED 20/20 · COMPLETE_WITH_LIMITATIONS**. Production còn **NO-GO**; theo dõi [launch gates](reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md#production-gono-go). Giai đoạn tiếp theo chờ điều phối.
4. Nhánh công việc Customer Web (`WEB_AGENT`):
   - Chuỗi Da Nang Contextual Commerce (`TASK_01`–`TASK_05`: `DONE`; `TASK_05_1`: nâng cấp Compact Navbar 4 mục và Section 11 Travel Journal mở rộng lên 13 sections trước khi sang `TASK_06` Final QA & Release Gate).
   - Lộ trình mở rộng hệ thống tư vấn tiếp theo (chưa triển khai ở `TASK_05_1`; bắt buộc đánh giá kiến trúc và phối hợp `ADMIN_LEAD` trước khi thay đổi API, contracts hoặc lead lifecycle):
     - **Task 07.1 — Shared Consultation System:** Chuẩn hóa kiến trúc form/draft tư vấn dùng chung cho toàn bộ các điểm đến (tách phần phụ thuộc riêng Hà Nội trong `QuickConsultationForm` / `consultationModel`).
     - **Task 07.2 — Dedicated `/consultation` Page:** Trang tư vấn hành trình riêng độc lập cho khách muốn gửi yêu cầu chi tiết trực tiếp.
     - **Task 07.3 — Website-wide Consultation Integration:** Đồng bộ điểm chạm tư vấn xuyên suốt Homepage, Destination Pages, Travel Journal và Contextual Commerce.


## Discovery Đà Nẵng — Lộ trình 7 Screen (Product Owner Approved)

Discovery Đà Nẵng (`/destinations/da-nang`) chính thức gồm **7 Screen**:

1. **Screen 01 — Arrival** (`#hero`) · Airplane Window Portal.
2. **Screen 02 — Discover Da Nang** (`#discover`) · Signature Destination Film (`WEB-UX-10`).
3. **Screen 03 — Climate Explorer** (`#climate`) · Signature Climate Explorer (`WEB-UX-11`, OWNER APPROVED).
4. **Screen 04 — Nature & Landscapes** (`#nature`) · The Elements of Da Nang (`WEB-UX-12`).
5. **Screen 05 — Signature Attractions Explorer** (`#attractions`) · PA3 — Cinematic Spotlight & Destination Collection (`WEB-UX-13 V3`, đang triển khai), gồm:
   - **Scene 01 — Iconic Destinations:** Cinematic spotlight toàn màn hình cho 6 địa danh nổi bật (Bà Nà Hills & Cầu Vàng, Chùa Linh Ứng Sơn Trà, Cầu Rồng, Ngũ Hành Sơn, Phố cổ Hội An, Cố đô Huế) kết hợp Scroll + Click và dải 6 thumbnail ngang.
   - **Scene 02 — Explore All:** Luxury Travel Magazine trên nền Warm Ivory với bộ lọc 6 nhóm (Signature SVG Icons), bố cục editorial bất đối xứng và Xem thêm/Thu gọn.
   - **Shared Immersive Quick View:** Trải nghiệm xem chi tiết địa danh dùng chung (gallery, lightbox zoom, swipe, keyboard, câu chuyện đa dạng, địa danh liên quan), giữ nguyên vị trí cuộn trang nền.
   *(Đã hủy phương án cũ Cable Car 3D / Hybrid Cable Car / 4 Scene độc lập / Animated Travel Map).*
6. **Screen 06 — Culinary Journey** (`#culinary`) · Hành trình ẩm thực Đà Nẵng.
7. **Screen 07 — Super EZ Tour Signature Ending** (`#final-cta`) · Thay thế Footer độc lập trên Discovery Đà Nẵng khi đến giai đoạn triển khai tương ứng.

## Discovery Phú Quốc — Lộ trình PA4 Signature Island Journey (Product Owner Approved)

Discovery Phú Quốc (`/destinations/phu-quoc`) chính thức áp dụng phương án **PA4 — Signature Island Journey**:

1. **SC01 — The Living Island (PA5)** (`#hero`) · Không gian thiên nhiên nhiệt đới 7 lớp toàn màn hình (tán lá dừa tách nền mở đường ra bãi biển xanh ngọc, caustics/bọt sóng/bóng cây, đảo xa chân trời, nâng góc nhìn panorama Đảo Ngọc và chữ `PHU QUOC` depth-masked sau dãy núi xanh; thay thế hoàn toàn concept cửa sổ máy bay cũ — `WEB-PQ-01 V2`, đang trình Product Owner nghiệm thu).
2. **SC02 — The Pearl Island** (`#pearl-island`) · Bộ sưu tập 4 bưu thiếp điện ảnh giới thiệu bản sắc Đảo Ngọc (Thiên nhiên đảo ngọc, Nhịp sống làng chài, Nghệ thuật nghỉ dưỡng, Những khoảnh khắc hoàng hôn) với đường hành trình SVG đồng bộ cuộn + click và ảnh chụp thực tế Phú Quốc (`WEB-PQ-02`, đang trình Product Owner nghiệm thu).
3. **SC03 — Your Perfect Season** (`#season`) · Signature Tropical Climate 3 phân cảnh tái sử dụng nền tảng Climate Explorer với dữ liệu WMO 48917 (1991–2020) & QCVN 02:2022/BXD, hiệu ứng chuyển cảnh sóng biển, 6 trải nghiệm đồng bộ timeline và cẩm nang du lịch theo tháng kèm Custom Month Selector 4×3 (`WEB-PQ-03`, đang trình Product Owner nghiệm thu).
4. **SC04 — Into the Blue** (`#into-the-blue`) · Hành trình lặn xuống lòng đại dương điều khiển bằng cuộn 5 phân đoạn (`00–15%` The Surface, `15–35%` Beneath the Waves với ranh giới khúc xạ mặt nước, `35–55%` Into the Blue với đàn cá bơi trước typography depth-masked, `55–85%` The Coral Kingdom với san hô 2 tầng parallax & caustics, `85–100%` Discover Another World) kèm Signature Depth Indicator tối giản (`WEB-PQ-04`, đang trình Product Owner nghiệm thu).
5. **SC05 — Island Wonders (`WEB-PQ-05`)** · **`WEB-PQ-05_ISLAND_WONDERS_READY_FOR_OWNER_UI_UX_REVIEW`** — The Island Expedition (`#island-wonders`): hành trình cuộn 7 phân đoạn (`00–10%` Return to the Surface nối tiếp SC04, `10–27%` Hòn Thơm, `27–44%` Bãi Sao, `44–61%` Vườn quốc gia Phú Quốc, `61–78%` Sunset Town & Cầu Hôn, `78–94%` Grand World giờ xanh, `94–100%` hoàn tất hành trình và chuyển tiếp an toàn) kèm Signature Expedition Indicator 5 điểm đến, kế thừa toàn bộ chuẩn `WEB-PERF` & `GOV-01..12` (đang trình Product Owner nghiệm thu).
6. **SC06 — Taste of the Island (`WEB-PQ-06`)** · **`WEB-PQ-06_TASTE_OF_THE_ISLAND_READY_FOR_OWNER_UI_UX_REVIEW`** — From Ocean to Table (`#island-taste`): hành trình ẩm thực Phú Quốc 6 phân đoạn (`00–12%` From the Ocean tái sử dụng cảng cá An Thới CC BY-SA 4.0, `12–30%` The Island's Essence nước mắm & hồ tiêu, `30–48%` Gỏi cá trích với 4 lớp nguyên liệu reveal theo cuộn, `48–66%` Hải sản nướng & nhum biển với hơi nóng Canvas 2D tiết chế, `66–84%` Bàn tiệc Đảo Ngọc chống cắt món trên Mobile portrait, `84–100%` Bữa tối bên bờ biển reading hold & chuyển tiếp an toàn) kèm Signature Culinary Indicator 5 chủ đề, tuân thủ trọn vẹn `WEB-ASSET-01` & `WEB-PERF` (`GOV-01`/`04`/`11`), đang trình Product Owner nghiệm thu.
7. **Commerce Gateway (`WEB-PQ-GATEWAY`)** · **`WEB-PQ_GATEWAY_READY_FOR_OWNER_UI_UX_REVIEW`** — Your Island, Your Journey (`#commerce-gateway`): cầu nối biên tập bất đối xứng nền Pearl Sand giữa SC06 và SC07 trên `/destinations/phu-quoc`, lấy 100% danh mục dịch vụ công khai từ Shared Catalog API (lọc sạch sản phẩm đã xóa/archived/draft/illustrative/khác điểm đến, không tạo giá/rating giả), tuân thủ cờ `VITE_MARKETPLACE_ENABLED` (ON → lọc `/marketplace?destination=phu-quoc&category=<key>`, OFF → `/destinations/phu-quoc/itinerary#pq-cat-<id>`), CTA chính trỏ `/destinations/phu-quoc/itinerary`, đang trình Product Owner nghiệm thu.
8. **SC07 — Shared Signature Brand Ending** (`#final-cta`) · Màn kết nhận diện thương hiệu dùng chung (thay thế Footer truyền thống).

## Chuỗi Hiệu Năng & Global Effect Parity (`WEB-PERF` — `WEB_PERF_PROGRAM_CLOSED_IN_VERIFIED_SCOPE`)

Đã khóa vĩnh viễn chuẩn **ONE WEBSITE · ONE DESIGN · ONE EXPERIENCE · ALL DEVICES · ALL SCREEN SIZES · ALL EFFECTS · ALL INPUT METHODS** (tôn trọng `prefers-reduced-motion`, không mở `WEB-PERF-12`). Xem [Kiến trúc chuẩn](architecture/SYSTEM_ARCHITECTURE.md#6-permanent-frontend-performance--universal-experience-standard-web-perf-0111--web_perf_program_closed_in_verified_scope) và [Hướng dẫn phát triển](guidelines/DEVELOPMENT.md#5-customer-web-performance-governance-mandatory--web-perf-0111-permanent-standard--closed-in-verified-scope):

1. **`WEB-PERF-01`–`04`:** Baseline hiệu năng, Smart Loading System, Progressive Scene Rendering (`ViewportSceneController`), Responsive Media & Global Hardening (`DONE`).
2. **`WEB-PERF-06`:** Kiểm toán chỉ đọc 57 nhóm hiệu ứng toàn website (`EF-01`..`EF-57`) (`CLOSED`).
3. **`WEB-PERF-07`:** Large Desktop, Ultrawide (`1280×720` → `5120×1440`), `computeOptimalCanvasSize` Canvas Pixel Budget & tách Quality Scaling khỏi Feature Removal *(OWNER APPROVED in verified scope)*.
4. **`WEB-PERF-08`:** Universal Responsive Cinematic Experience (`ResponsiveCinematicContract`, khôi phục 17/17 Mobile & Tablet viewports, phục hồi FPS hai chiều) *(OWNER APPROVED in verified scope)*.
5. **`WEB-PERF-09`:** Universal Renderer System (`UniversalRendererContract`, zero-Three.js Canvas 2D fallback cho Hero & SignatureJourneys, live `webglcontextlost` failover) *(OWNER APPROVED in verified scope)*.
6. **`WEB-PERF-10`:** Universal Touch & Input Interaction Parity (`UniversalInputContract`, khôi phục đầy đủ 12/12 nhóm input-dependent `EF-11`..`EF-49`, 32/32 Viewport Matrix PASS) *(OWNER APPROVED in verified scope)*.
7. **`WEB-PERF-11` & `WEB-PERF-11-FINAL`:** **`WEB_PERF_PROGRAM_CLOSED_IN_VERIFIED_SCOPE` (2026-12-19)** — Product Owner phê duyệt responsive equivalence cho `EF-02`, `EF-03`, `EF-41` (giữ nguyên bố cục responsive hiện tại) và chấp nhận `EF-04`, `EF-17` trong phạm vi đã kiểm thử. Khóa vĩnh viễn 13 thành phần kiến trúc chuẩn & `GOV-01..12`. Kết quả đóng chương trình: **`56/57 FULL (98.2%)`** (`53 VERIFIED FULL` + `3 OWNER APPROVED`), **`1 PARTIAL`** (`EF-55`: `4/5` Admin Preview Wrappers PASS, `1/5` legacy Catalog Preview chuyển sang Admin Functional Backlog như `KNOWN LIMITATION`), `0 DISABLED`, `0 STATIC`, `0 BROKEN`, `0 NOT TESTED` (effect groups); thiết bị vật lý (iPhone/iPad Safari, Android Chrome, 4K/Ultrawide thật) giữ **`NOT TESTED`**. Bằng chứng xác minh: `93/93` Automated Tests, `3/3` Production Builds, `32/32` Viewport Matrix, `30.22-minute` Soak Test, `49/49` WebGL Failover Recovery, Cross-Browser (Chrome 159, Edge 159, Firefox 144.0.2, Playwright WebKit 26.0). [Báo cáo đóng gói](reports/web/WEB-PERF-11_FINAL_ACCEPTANCE_REPORT.md).

### Admin Functional Backlog

- **`EF-55` Legacy Catalog Preview (`/marketplace/admin-preview/catalog/:productId`):** `4/5` Admin Preview Wrappers đang hoạt động đầy đủ (`accommodation`, `daily-tours`, `golf`, `private-tour`). Riêng route legacy `AdminCatalogPreview` phụ thuộc view `superez_catalog.admin_approved_draft_preview` chưa có trong migration `001`..`044` (hiện fail-closed sạch với `0` lỗi). Đưa vào Admin Functional Backlog để đánh giá chính thức loại bỏ route legacy hoặc cung cấp projection tương ứng (không sửa Backend/DB trong closure `WEB-PERF`).

## Accommodation V1 · cấu trúc tám tab

1. **Đợt 01 — READY_FOR_OWNER_REVIEW.** Admin/API/PostgreSQL cho thông tin, media, phòng, tiện ích, chính sách và nhà cung cấp; sáu cơ sở local gồm năm mẫu có 16 hạng phòng.
2. **Đợt 02** — Bảng giá, Rate Plan, phụ thu và Pricing Engine.
3. **Đợt 03** — Customer Website, PDP, chọn phòng và hiển thị website.
4. **Đợt 04** — Trip Builder, Consultation, CRM và nghiệm thu tổng thể.

Mỗi đợt có demo local và Owner Acceptance trước khi chuyển tiếp. Xem [Master Spec](architecture/ACCOMMODATION_MASTER_SPEC.md#acc-02--accommodation-business-spec--2026-12-05).

[Trạng thái hiện tại](PROJECT_STATUS.md) · [Task Registry](../.agents/ACTIVE_TASKS.md).
