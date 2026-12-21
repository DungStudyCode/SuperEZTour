# Active Tasks

WEB_AGENT · GLOBAL-PRODUCT-STANDARDIZATION-01 · HYBRID · PARTIALLY_VERIFIED · ffba968 và bd45018. Đã xác minh 18/25. Xem docs/PROJECT_STATUS.md. **Đã tích hợp & push `main` (2026-12-21):** Card V2.1 **`2c39757`** (mở khóa xác minh `P1-03`, `P1-07`, `P2-04`, `P2-05`: `PremiumProductCard.*`, `productCardModel.*` kèm test âm tính `villa` KO/VI, `packages/contracts/tier-badge.js`, `ProductCode.jsx`, `GolfExperience.*`, `DestinationCommerceHub.*`, `DaNangDailyTours.*`, `DaNangPrivatePackages.*`, `catalogApiAdapter.js`, `Honeymoon.tsx`, `DailyTour.tsx`) và Phú Quốc **`bc3ee80`** (mở khóa xác minh `P1-11`: toàn bộ SC01–SC05 Island Universe & Cụm 3 đảo, `PhuQuocCatalog.jsx`, `PhuQuocCommerceGateway.jsx`, `PhuQuocIslandUniverseScene.jsx` dùng `placement`/`privateTourPlacement: 'destination'`, `MegaMenu.jsx`, `core/performance` contracts trực tiếp phụ thuộc, sửa **`fetchpriority="high"`** chữ thường tại `PhuQuocLivingIslandScene.jsx` + `responsiveMedia.js` + test để hết cảnh báo React 18 trên cả Đà Nẵng và Phú Quốc). Chưa đụng các file của `ADMIN_AGENT`. 049 canonical đã áp dụng, API `0f40c7c` đã phát hành riêng; còn chờ phiên Admin online cho `P0-01`/`P1-12` và theo chỉ thị Owner tạm hoãn 5 Audit ID tích hợp sau bản vá sharp 03a9b70 (`P1-03`, `P1-07`, `P1-11`, `P2-04`, `P2-05`).

### HONEYMOON-01 · WEB_AGENT · DEPLOYED
Migration 040, API và Admin 15daa68, Web c2cc214. Phú Quốc 4N3Đ revision 6, Published/Open qua tư vấn. [Báo cáo](../docs/reports/shared/HONEYMOON-01_CUSTOMER-ADMIN_REPORT.md).

### DAILY-TOUR-01 · WEB_AGENT · DEPLOYED
2026-12-13 · b5e6adc · API, Web, Admin và 036–039 trên canonical. [Báo cáo](../docs/reports/shared/DAILY-TOUR-01_FULL-PRODUCT-MANAGEMENT_REPORT.md). WEB-PQ tiếp quản SC01 đã khôi phục với đủ 5 ảnh, SC02 giữ nguyên. Chưa có tour thật hoặc phiên Admin để chạy trọn luồng trên Chrome.

### PQ-MORE-TOURS · WEB_AGENT · IN_PROGRESS
Nhập hai tour Phú Quốc qua Admin và Shared Media, không sửa tour cũ.

### HOME-SERVICE-IMAGES · WEB_AGENT · REVIEW
2026-12-13 · Triển khai gói `SuperEZ-Homepage-Service-Images.zip` cho Homepage (`/`): thay mới 6 ảnh WebP (`1024×1024`, ảnh minh họa AI) cho nhóm dịch vụ `#product-collection` (`Tour riêng` #1, `Daily Tour` #2, `Lưu trú` #3, `Golf` #4, `Vé tham quan` #5, `Xe` #6; giữ nguyên taxonomy dùng chung, routing Marketplace và 4 mục còn lại), gỡ `<ProductCollectionWebGL />` (3D floating objects/canvas overlay trên ảnh) trong khi giữ hover tilt nhẹ, gỡ thanh tiến trình màu cam `.navbar-scroll-progress` ngay dưới navbar riêng Homepage (`hideScrollProgress`, không ảnh hưởng trang khác). Xác minh `@superez/web` production build PASS, 39/39 unit test PASS, Chrome 6 viewport × KO/VI (`0` `overflowX`/`pageErrors`/asset lỗi, `0` canvas trên `#product-collection`, `0` progress bar trên Home, giữ nguyên trên `/marketplace`). Chưa deploy Production.

### DN-TOUR-IMPORT · WEB_AGENT · PUBLISHED
Đã xuất bản hai tour Đà Nẵng 4N3Đ và 3N2Đ qua Admin, 50 hoạt động và 12 ảnh Shared Media. Kiểm tra giá gói, My Trip và mở tư vấn, không gửi lead.

### SHARED-MAP-01 · WEB_AGENT · DEPLOYED
SHARED-MAP-01 · 4c9e6f5 — Đã gỡ bản đồ và geocoding trên Web, Admin và API. Không chạy migration. Giữ địa chỉ, điểm tham quan và dữ liệu lịch sử. 150 kiểm thử đạt. Chrome KO/VI trên localhost và superez.site, 10 điểm đến. Đã gỡ biến MapTiler. Chưa thu hồi khóa phía nhà cung cấp do chưa có phiên đăng nhập.

### SHARED-CURRENCY-01 · WEB_AGENT · DEPLOYED
Migration 035, API và Admin e1e927e, Web 300d08d. Giá bán Ba Na Hills theo gói đã xác minh KO/VI.

### TPMS-GOLF-03 · WEB_AGENT · DEPLOYED
752c192 · MapTiler Streets đã phát hành Admin và Web, kiểm tra 1440/390 px.
f5efd4b · Địa hình Mapzen cho Golf Admin và Customer.
5e83343 · API, Admin, Web và migration 034. Giá hiển thị KRW/VND, snapshot, bản đồ, lưu từng phần.
API 76ceb3b, Admin 1733131. Danh sách, sáu tab, tìm địa điểm và MapLibre. 49 kiểm thử API đạt.

### TPMS-GOLF-02 · WEB_AGENT · DEPLOYED
d527c1c · Migration 033, Admin Golf, API, CRM và Customer. 49 API + 90 Web đạt. Đã kiểm tra sáu tab, preview và hai origin. Không gửi lead thật.

### MARKETPLACE-10 · WEB_AGENT · DEPLOYED
Web và Admin c051c63. 90/90 kiểm thử đạt, Chrome KO/VI trên localhost và Production. Chưa kiểm tra bảng Admin sau đăng nhập do phiên hết hạn.

### PQ-PRIVATE-4D3N

WEB_AGENT · OPEN · Revision 11, Owner duyệt mở bán 19.900.000 VND/đoàn 2–4 khách. Đã kiểm tra cả hai origin. Các mốc dưới là lịch sử.

WEB_AGENT · PUBLISHED · Revision 7, đóng bán. Owner duyệt công khai, đoàn 2–4 là giả định cho hành trình tham khảo. Chrome ẩn danh KO/VI tải đủ 15 ảnh.

WEB_AGENT · DONE · Tour riêng Phú Quốc 4N3Đ đã nhập qua Admin Catalog. Một bản nháp revision 5, 37 hoạt động, 15 ảnh, 19.900.000 VND/đoàn. Đối chiếu Admin và Customer Preview KO/VI.

### WEB-UX-26

WEB_AGENT · REVIEW · 2026-12-13 · **WEB-UX-26_READY_FOR_OWNER_UI_UX_AND_CONTENT_REVIEW**. Triển khai full-stack Signature Travel Journal dùng chung 10 điểm đến (khởi tạo dữ liệu Đà Nẵng: 24 bài KO/VI + 8 chuyên mục từ `articles.json`, giữ nguyên `DRAFT` & `publishedAt = null`): PostgreSQL migration `036_blog_journal_cms.sql`, idempotent importer + XSS sanitizer, Fastify Public & Admin Blog CMS API, Admin Blog CMS (`/admin/blog`), Customer Blog & Article Detail (`/destinations/:slug/blog`, `/destinations/:slug/blog/:articleSlug`, `/blog`, `/blog/:slug`) tích hợp Shared Navbar/`SharedSignatureBrandEnding`/Live Shared Catalog/SEO/Lightbox/TOC/Reading Progress, đăng ký 8 ảnh minh họa AI vào `DA_NANG_MEDIA_REGISTRY` (phẳng 1-1). Xác minh PostgreSQL 17 integration test PASS, 9/9 unit test PASS, build API/Admin/Web PASS, Chrome 6 viewport + KO/VI PASS. Chưa xuất bản và chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-UX-26_SIGNATURE-TRAVEL-JOURNAL_REPORT.md).

### WEB-UX-17

WEB_AGENT · REVIEW · 2026-12-13 · **WEB-UX-17_COMMERCE_OVERVIEW_READY_FOR_OWNER_UI_UX_REVIEW**. Triển khai PA4 Hybrid Commerce Experience cho trang Khám phá dịch vụ Đà Nẵng (`/destinations/da-nang/itinerary`) với nền tảng `CommerceHub/` tái sử dụng cho 10 điểm đến, kết nối 100% Shared Catalog canonical API: Compact Hero + live search + 5 quick chips, Signature 6-Category Image Navigation + Sticky Service Bar, Commerce Overview (Signature Private Tours 50/50 với flagship `tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d`, Signature Golf ưu tiên `ba-na-hills-golf-club`, Recommended Itineraries editorial, Curated Collections tách bạch `inquiry` với `closed`/`illustrative`), 6 Category Explorer không reload (`?category=...` + Browser Back/Forward + legacy `#hash`), Quick Preview Drawer lazy-load canonical API + My Trip + Consultation. Chrome xác minh 6 viewport + KO/VI (`0` `overflowX`/`pageErrors`/broken images), 7/7 test & `@superez/web` production build PASS. Chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-UX-17_DA-NANG-COMMERCE-HUB_REPORT.md).

### WEB-UX-16

WEB_AGENT · REVIEW · 2026-12-13 · **WEB-UX-16_SHARED_BRAND_ENDING_READY_FOR_OWNER_REVIEW**. Xây dựng một `SharedSignatureBrandEnding` duy nhất tích hợp cho đủ **10/10 Destination Discovery Pages** (`ha-noi`, `sa-pa`, `ha-long`, `ninh-binh`, `da-nang`, `hue`, `nha-trang`, `da-lat`, `ho-chi-minh`, `phu-quoc`) và loại bỏ hoàn toàn Footer truyền thống khỏi 10 trang Discovery (giữ nguyên Shared Footer trên Homepage và `/itinerary`, gỡ `CinematicEnding` & `DestinationFooter`). Tái sử dụng Mascot chính thức (`BRAND_CONFIG.mascot`, không nhắc tên ZIZI), wordmark `SUPER EZ TOUR` (`EZ` Brand Orange + light sweep), Midnight Navy + Champagne Gold orbital lines + 2D canvas starlight tự pause ngoài viewport, slogan KO/VI, thanh pháp lý/liên hệ 1 dòng tối giản kèm hộp thoại Bảo mật/Điều khoản, GSAP ScrollTrigger scrub 0–100% đảo ngược (`165vh` desktop pin). Chrome xác minh 10/10 điểm đến, 2 route giữ Footer, 6 viewport (`0` `overflowX`/clipping), 7/7 test & production build PASS. [Báo cáo](../docs/reports/web/WEB-UX-16_SHARED-BRAND-ENDING_REPORT.md).

### WEB-UX-15

WEB_AGENT · REVIEW · 2026-12-13 · **WEB-UX-15_COMMERCE_GATEWAY_READY_FOR_OWNER_REVIEW**. Đổi nhãn điều hướng Đà Nẵng (`Lịch trình` → **Khám phá dịch vụ** / `여행 상품 둘러보기`, giữ nguyên route `/destinations/da-nang/itinerary` và thuật ngữ lịch trình tour thực tế) + thiết kế lại thành phần chuyển tiếp tái sử dụng `DestinationCommerceGateway` (`#discovery-itinerary-bridge`, giữa Screen 06 và Screen 07, giữ lộ trình 7 Screen): 5 nhóm dịch vụ xác thực 1-1 với Shared Catalog & `DaNangItineraryPage` (`#private-packages`, `#accommodation`, `#daily-tours`, `#vouchers`, `#essentials`; bỏ `Voucher & Ưu đãi` chưa tồn tại), 100% ảnh tái sử dụng từ `DA_NANG_MEDIA_REGISTRY`, Signature SVG Icons, GSAP ScrollTrigger scrub đảo ngược (`refreshPriority: -10`), CTA chính Brand Orange (`Khám phá dịch vụ Đà Nẵng` / `다낭 여행 상품 둘러보기`) + slogan `Tour riêng 100% · Không ghép đoàn.`, đã gỡ `DaNangDiscoveryBridge` cũ và CTA Thiết kế chuyến đi riêng khỏi cụm này. Xác minh Chrome 6 viewport + KO/VI + 5/5 anchor landing + 7/7 test & production build PASS. [Báo cáo](../docs/reports/web/WEB-UX-15_COMMERCE-GATEWAY_REPORT.md).

### WEB-UX-14

WEB_AGENT · REVIEW · 2026-12-13 · **WEB-UX-14_READY_FOR_OWNER_UI_UX_REVIEW**. Hoàn tất Screen 06 — The Taste of Da Nang (`/destinations/da-nang#culinary`) + cập nhật mục 05 sang **Bánh xèo miền Trung & Nem lụi** (`반쎄오 & 넴루이`, xóa 2 tệp `da-nang-culinary-fine-dining*.webp` không còn dùng): giữ nguyên 4 món gốc, Scene 01 Bàn tiệc Overhead, Scene 02 Signature Flavors 60/40 + hiệu ứng hơi nóng & macro texture lớp vỏ bánh xèo + 4 annotation chỉ chính xác theo scroll, Scene 03 Tạp chí Ẩm thực Warm Ivory, Shared Quick View + Lightbox 2× (`drift: 0px`), Dock V2 (`variant="culinary-v1"`), chuẩn font `Times New Roman` + `Noto Serif KR`. Chrome 6 viewport (`0` `overflowX`/`pageErrors`/asset 404), 7/7 test & production build PASS. [Báo cáo](../docs/reports/web/WEB-UX-14_CULINARY-JOURNEY_REPORT.md).

### WEB-GLOBAL · Typography Standardization

WEB_AGENT · REVIEW · 2026-12-13 · **READY_FOR_OWNER_REVIEW**. Chuẩn hóa font mặc định toàn dự án (`Times New Roman` cho VI/EN + `Noto Serif KR` fallback cho KO) qua một nguồn duy nhất `@superez/contracts/styles/typography.css` cho cả Customer Web và Admin Portal; gỡ 6 Google Font thừa, đồng bộ 358 khai báo CSS + Canvas `ctx.font`, bảo toàn `--font-mono` cho khối kỹ thuật, cập nhật quy định vào `docs/DESIGN_SYSTEM.md`. Chrome 6 viewport + multi-route (`0` mismatch/`overflowX`/`pageErrors`), Web & Admin build + unit tests PASS.

### WEB-UX-13

WEB_AGENT · REVIEW · 2026-12-13 · **WEB-UX-13_V3_READY_FOR_OWNER_UI_UX_REVIEW**. Screen 05 PA3 — Signature Attractions Explorer (`/destinations/da-nang#attractions`) + Scope Correction: loại bỏ Cố đô Huế & Lăng Cô khỏi danh sách Đà Nẵng (giữ nguyên toàn bộ media/dữ liệu Destination Huế), thay Spotlight 06 bằng **Mikazuki Water Park** (hiệu ứng chuyển động mặt nước, khúc xạ ánh sáng & water splash tự nhiên + 2 WebP tối ưu), đổi nhóm thành **Khám phá lân cận** (giữ Hội An, Mỹ Sơn, Cù Lao Chàm, Rừng dừa Bảy Mẫu, VinWonders Nam Hội An; 17/19 `published` + 2 `pending_media`), Shared Quick View + Lightbox 2× (`drift: 0px`), Dock V2 (`refreshPriority: -6`, giữ `data-visible` khi đổi KO/VI). Chrome 6 viewport + KO/VI + 7/7 test & production build PASS. [Báo cáo](../docs/reports/web/WEB-UX-13_ICONIC-ATTRACTIONS_REPORT.md).

### TPMS-GOLF-01

WEB_AGENT · DEPLOYED · API f7dd8c4, Web 8325a38. Ba Na Hills Golf Club revision 2, open, hai gói tham khảo, xác nhận qua tư vấn. Đã mở bán và công khai 8 ảnh theo chỉ thị Owner.

WEB_AGENT · LOCAL_REVIEW · fc1c7bb · Customer Golf PDP, My Trip và Shared Consultation phía Web. 88 tests và build đạt. Cả 4 sản phẩm hiện đóng và chỉ có ảnh minh họa.

### WEB-ASSET-01

WEB_AGENT · REVIEW · 2026-12-13 · **WEB-ASSET-01 — READY_FOR_WEB_LEAD_REVIEW**. Chuẩn hóa toàn bộ 58 ảnh tĩnh Đà Nẵng về thư mục phẳng duy nhất `apps/web/public/assets/destinations/da-nang/`, xây dựng Centralized Image Registry (`destinationMediaRegistry.js` + `da-nang.media.js` + `da-nang.media.test.js`), chuyển đổi 11 ảnh `film/*.jpg` sang WebP (−6.62 MB), xóa 7 ảnh unused/legacy toàn repo (−2.88 MB), sửa 2 fallback `/assets/danang/hero.jpg`, cập nhật quy tắc media trong `docs/guidelines/DEVELOPMENT.md`. Tổng giảm Working Tree −9.51 MB (−12.1%), Đà Nẵng −7.87 MB (−31.2%), `apps/web/dist` −9.49 MB (−14.8%); 7/7 test PASS, web/admin build PASS, 8-route Chrome regression PASS (0 image 404, 58/58 HTTP 200, 12/12 WEB-UX-12 interaction backdrops verified). [Báo cáo](../docs/reports/web/WEB-ASSET-01_DESTINATION-MEDIA-CLEANUP_REPORT.md).

### WEB-HIDE-CAR

WEB_AGENT · REOPENED · ef2726e mở lại Xe riêng, Chrome KO/VI xác nhận đủ ba URL localhost và production. Golf giữ cục bộ.

WEB_AGENT · DEPLOYED · 7b67188 · Customer Web ẩn Xe riêng, giữ dữ liệu My Trip cũ. 81 kiểm thử đạt. Chrome KO/VI localhost và production, 3/3 URL sản phẩm production về Marketplace. Không phát hành API hoặc Admin.

### AUTH-06

WEB_AGENT · DEPLOYED · 51cca50 tự đăng nhập khi đăng ký. API và Web đã phát hành.

WEB_AGENT · DEPLOYED · AUTH-06 public-password 3b4ccda trên cả hai origin. Chrome kiểm tra không tạo tài khoản. Chưa kiểm chứng phiên khách thật. Các mốc controlled bên dưới là lịch sử.

WEB_AGENT · REVIEW · Gate B controlled live, main 4e7fad1. Chrome localhost đã đăng ký, đăng nhập, lưu hồ sơ và đăng xuất. Chỉ dùng địa chỉ được cấp.

### AUTH-05

WEB_AGENT · DONE · Lỗi config 404 đã xử lý qua AUTH-06.

WEB_AGENT · REVIEW · 2026-12-12 · READY_FOR_OWNER_REVIEW ở runtime cô lập. API Customer, migration 032 sau 031, hồi quy, restore và báo cáo AUTH. Chờ cấu hình nhà cung cấp, retention và xác nhận ingress trước phát hành. DATA-UNIFICATION-01 giữ quyền hạ tầng.

Mỗi task một mục. Owner đọc lại file trước khi cập nhật và chỉ sửa mục mình phụ trách. Giá trị trạng thái: PLANNED / IN_PROGRESS / BLOCKED / REVIEW / DONE. **Ownership hiệu lực (PO Directive 2026-12-06):** `WEB_LEAD / WEB_AGENT` có Full-stack Development Ownership (Customer, Admin, Backend, API, Database, Schema, Business Logic, Shared Commerce, System Integration); `ADMIN_LEAD / ADMIN_AGENT` tập trung `DATA-UNIFICATION-01`. Chỉ chốt single writer khi xung đột active file ownership, migration, release candidate hoặc hạ tầng hợp nhất dữ liệu. Bộ registry chỉ hỗ trợ phối hợp.

### COORDINATION-V1

| Trường | Giá trị |
|---|---|
| Task ID | COORDINATION-V1 |
| Owner | ADMIN_AGENT |
| Objective | Hợp nhất ngữ cảnh và thiết lập quy trình hai agent |
| Status | DONE |
| Write Scope | AGENTS.md, .agents/, tài liệu kiến trúc/phối hợp, báo cáo tổng kết |
| Shared Resources | Registry/handoff và tài liệu chung trong phạm vi ủy quyền của Product Owner |
| Dependencies | Xác nhận nghiệm thu demo 03.3C |
| Blockers | Không ghi nhận |
| Last Updated | 2026-11-29 |

### 03.3C

| Trường | Giá trị |
|---|---|
| Task ID | 03.3C |
| Owner | ADMIN_AGENT |
| Objective | Admin Portal local và demo nghiệm thu |
| Status | DONE |
| Write Scope | Lịch sử trong [báo cáo 03.3C](../docs/reports/admin/TASK-03.3C_ADMIN-PORTAL_REPORT.md); không đăng ký ghi tiếp |
| Shared Resources | Demo dùng Admin Vite, API và PostgreSQL development |
| Dependencies | Auth và Lead Management API |
| Blockers | Không có blocker nghiệm thu local; giới hạn production giữ nguyên |
| Last Updated | 2026-11-29 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_01

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_01 |
| Owner | WEB_AGENT |
| Objective | Pre-Implementation Source Code Audit và Implementation Plan V2 cho `/destinations/da-nang` |
| Status | DONE |
| Write Scope | `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md`, `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md` (đã hoàn tất, không ghi tiếp) |
| Shared Resources | Chỉ đọc `@superez/contracts` và tài liệu chung; không tác động runtime hay DB của ADMIN_AGENT |
| Dependencies | Không có |
| Blockers | Không ghi nhận (đã được phê duyệt kèm điều kiện để triển khai Task 02) |
| Last Updated | 2026-11-29 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_02

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_02 |
| Owner | WEB_AGENT |
| Objective | Xây dựng Shared Commerce Foundation độc lập framework trong `apps/web/src/features/commerce/` (schema, fail-closed publication policy, catalog repository, Da Nang & cross-destination fixtures, integer KRW pricing engine, KO/VI formatter, booking capability resolver, routing policy và `node:test`) |
| Status | DONE |
| Write Scope | `apps/web/src/features/commerce/` (11 file đã nghiệm thu, không đăng ký ghi tiếp) |
| Shared Resources | Chỉ đọc `@superez/contracts` (`KNOWN_DESTINATIONS`, `isValidCalendarDate`); không chạm `package.json`, `package-lock.json`, `apps/api/`, `apps/admin/` |
| Dependencies | `DA_NANG_CONTEXTUAL_COMMERCE_TASK_01` (`DONE`) |
| Blockers | Không ghi nhận (Product Owner đã nghiệm thu Task 02) |
| Last Updated | 2026-11-29 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_03

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_03 |
| Owner | WEB_AGENT |
| Objective | Xây dựng 4 Contextual Commerce UI components (`DaNangPrivatePackages`, `DaNangDailyTours`, `DaNangVouchers`, `DaNangEssentials`) và CSS scoped cho `/destinations/da-nang` theo Implementation Plan V2 |
| Status | DONE |
| Write Scope | `apps/web/src/features/destinations/components/DaNang/Commerce/` (8 file đã nghiệm thu kỹ thuật, không đăng ký ghi tiếp) |
| Shared Resources | Kế thừa read-only từ `apps/web/src/features/commerce/`, `LanguageContext`, và tokens trong `destination-theme.css` |
| Dependencies | `DA_NANG_CONTEXTUAL_COMMERCE_TASK_02` (`DONE`) |
| Blockers | Không ghi nhận (đã nghiệm thu kỹ thuật) |
| Last Updated | 2026-11-29 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_04

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_04 |
| Owner | WEB_AGENT |
| Objective | Triển khai Product Interaction dùng chung cho Commerce (`ProductQuickPreview.jsx` + `.css`, `useCommerceQuickPreview.js`, `commerceConsultationAdapter.js`, `commerceInteraction.test.js` và prefill `departureDate` trong `ConsultationContext.jsx`) |
| Status | DONE |
| Write Scope | `apps/web/src/features/commerce/`, chỉnh sửa có mục tiêu `departureDate` trong `apps/web/src/context/ConsultationContext.jsx`, [Báo cáo Task 04](../docs/reports/web/TASK-DA-NANG-04_PRODUCT-INTERACTION_REPORT.md) (đã nghiệm thu kỹ thuật kèm điều kiện kiểm chứng tích hợp tại Task 05; không đăng ký ghi tiếp) |
| Shared Resources | Chỉ đọc `@superez/contracts` (`ENTRY_SOURCES`, `KNOWN_DESTINATIONS`, `isValidCalendarDate`, `seoulToday`), `lenisManager.js` (`getLenis`), `LanguageContext`; không sửa Backend, Admin, contracts hay trang Đà Nẵng |
| Dependencies | `DA_NANG_CONTEXTUAL_COMMERCE_TASK_02` (`DONE`), `DA_NANG_CONTEXTUAL_COMMERCE_TASK_03` (`DONE`); không yêu cầu Backend Handoff |
| Blockers | Không ghi nhận (nghiệm thu kỹ thuật kèm điều kiện xác minh trên trang thật ở Task 05) |
| Last Updated | 2026-11-30 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_05

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_05 |
| Owner | WEB_AGENT |
| Objective | Tích hợp hoàn chỉnh 12 sections tại `/destinations/da-nang` theo Implementation Plan V2 (`DaNangCommerceHost.jsx`, Quick Preview Drawer / Bottom Sheet, Consultation Adapter, 7 Quick Nav anchors, Footer, scroll spy, deep links và fail-closed production) |
| Status | DONE |
| Write Scope | [Báo cáo Task 05](../docs/reports/web/TASK-DA-NANG-05_PAGE-INTEGRATION_REPORT.md) (đã nghiệm thu và bàn giao sang Task 05.1; không đăng ký ghi tiếp) |
| Shared Resources | Dùng chung Customer Vite (`127.0.0.1:3000`); chỉ đọc `@superez/contracts`, `ConsultationContext`, `lenisManager`; không chạm Admin/API/DB/contracts/lockfile hay source các scene bị loại khỏi trang |
| Dependencies | `DA_NANG_CONTEXTUAL_COMMERCE_TASK_02` (`DONE`), `TASK_03` (`DONE`), `TASK_04` (`DONE`) |
| Blockers | Không ghi nhận (Product Owner đã giao tiếp `TASK_05_1`) |
| Last Updated | 2026-11-30 |

### DA_NANG_CONTEXTUAL_COMMERCE_TASK_05_1

| Trường | Giá trị |
|---|---|
| Task ID | DA_NANG_CONTEXTUAL_COMMERCE_TASK_05_1 |
| Owner | WEB_AGENT |
| Objective | Nâng cấp trang `/destinations/da-nang` với Compact Navbar 4 mục (`Khám phá`, `Lịch trình`, `Blog`, `Tư vấn`), bổ sung Section 11 `DaNangTravelJournal` phong cách Travel Magazine / Editorial mở rộng từ 12 lên 13 sections, và cập nhật Roadmap Task 07.1–07.3 |
| Status | REVIEW |
| Write Scope | `apps/web/src/features/destinations/components/DaNang/Journal/`, `apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx`, `apps/web/src/features/destinations/data/destinationNav.config.js` (`da-nang` only), `apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.{jsx,css}`, `apps/web/src/locales/{ko,vi}.json`, `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md`, `docs/ROADMAP.md` (mục Customer Web), [Báo cáo Task 05.1](../docs/reports/web/TASK-DA-NANG-05.1_COMPACT-NAV-JOURNAL_REPORT.md) và mục `WEB_AGENT` trong `.agents/ACTIVE_TASKS.md`, `docs/PROJECT_STATUS.md`, `docs/README.md` |
| Shared Resources | Dùng chung Customer Vite (`127.0.0.1:3000`); giữ nguyên Navbar Hà Nội, Admin, Backend, contracts và dependencies |
| Dependencies | `DA_NANG_CONTEXTUAL_COMMERCE_TASK_05` (`DONE`) |
| Blockers | Không ghi nhận |
| Last Updated | 2026-11-30 |

### 03.4

| Trường | Giá trị |
|---|---|
| Task ID | 03.4 |
| Owner | ADMIN_AGENT |
| Objective | Thông báo nội bộ realtime từ lead đến Admin Portal |
| Status | DONE |
| Write Scope | `apps/admin/`, `apps/api/`, migrations, Admin API contracts, tài liệu và test liên quan. [Báo cáo 03.4](../docs/reports/admin/TASK-03.4_NOTIFICATION-SYSTEM_REPORT.md). |
| Shared Resources | Giữ nguyên Customer Web và runtime hiện tại. Phối hợp WEB_AGENT trước khi sửa contract dùng chung. |
| Dependencies | 03.3C đã nghiệm thu local, PostgreSQL outbox và Admin authentication |
| Blockers | COMPLETE_WITH_LIMITATIONS · OWNER_ACCEPTED 12/12 demo. Database outage verification, migration 006 readiness và production readiness chuyển sang phạm vi 03.5. |
| Last Updated | 2026-11-29 |

WEB_AGENT đã xác nhận trạng thái các task Da Nang Contextual Commerce ở trên (`TASK_01`–`TASK_05`: DONE, `TASK_05_1`: REVIEW; dừng chờ duyệt trước khi mở `TASK_06`), đã bàn giao `TPMS_ACC_STAGE_00_WEB_DISCOVERY` tại mốc `READY_FOR_WEB_LEAD_REVIEW` (`Status: REVIEW`, handoff `ACC-00-WEB` giữ mở ở `READY`), và đang triển khai `DANANG_ACCOMMODATION_SHOWCASE_V2` (`IN_PROGRESS`, Authorization: CUSTOMER_UI_PROTOTYPE_ONLY).

Khi thêm task, dùng các trường trong [mẫu task](templates/TASK.md).

### DOC-GOV-V1

| Trường | Giá trị |
|---|---|
| Task ID | DOC-GOV-V1 |
| Owner | ADMIN_AGENT |
| Objective | Kiểm kê, dọn Markdown và chuẩn hóa tài liệu |
| Status | DONE |
| Write Scope | Markdown quản trị và ba tài liệu Hà Nội tại root đã thống nhất trong DOC-GOV-V1-WEB |
| Shared Resources | ADMIN_AGENT là single writer cho cleanup, index và policy. Tài liệu Đà Nẵng đang dùng được giữ tại chỗ. |
| Dependencies | DOC-GOV-V1-WEB đã ACCEPTED. Product Owner đã giao lượt cleanup. |
| Blockers | Không ghi nhận |
| Last Updated | 2026-11-29 |

### 03.5

| Trường | Giá trị |
|---|---|
| Task ID | 03.5 |
| Owner | ADMIN_AGENT |
| Objective | Security, integration QA và production readiness theo A1–F6 |
| Status | DONE |
| Write Scope | Admin/API, tests, additive migrations nếu cần, tài liệu liên quan và audit-evidence/task03.5-security-integration-qa. [Báo cáo duy nhất](../docs/reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md). |
| Shared Resources | Không thay đổi Customer Web, contracts, lockfile hay infrastructure khi chưa phối hợp. Giữ demo 03.4 và shared runtime. |
| Dependencies | Task 03.4 OWNER_ACCEPTED; PostgreSQL disposable và runtime riêng |
| Blockers | Local ACCEPTED · OWNER_ACCEPTED 20/20 · COMPLETE_WITH_LIMITATIONS · Remediation CLOSED. Task 03 hoàn thành phạm vi local. Production NO-GO; launch gates theo báo cáo 03.5. |
| Last Updated | 2026-11-30 |

### ACC-00

| Trường | Giá trị |
|---|---|
| Task ID | ACC-00 |
| Owner | ADMIN_AGENT |
| Objective | Stage 00 · Source Discovery và Master Specification |
| Status | BLOCKED |
| Write Scope | Master Spec, mục ACC-00 trong registry, handoff, index và trạng thái dự án |
| Shared Resources | ADMIN_AGENT ghi Master Spec và mục TPMS; WEB_AGENT giữ mục Customer Web và Roadmap mục 4; đề xuất roadmap nằm trong Master Spec |
| Dependencies | Task 03 đóng local; Customer Discovery từ WEB_AGENT |
| Blockers | WAITING_FOR_WEB_HANDOFF · ACC-00-WEB PENDING; xem checkpoint trong Master Spec |
| Last Updated | 2026-11-30 |

### TPMS_ACC_STAGE_00_WEB_DISCOVERY

| Trường | Giá trị |
|---|---|
| Task ID | TPMS_ACC_STAGE_00_WEB_DISCOVERY |
| Owner | WEB_AGENT |
| Objective | Stage 00 · Customer Source Discovery (14 nhóm), đặc tả yêu cầu `ACC-W01`–`ACC-W04`, yêu cầu dữ liệu Public API và kế hoạch Prototype cho TPMS Accommodation V1 |
| Status | REVIEW |
| Write Scope | [Báo cáo Stage 00 Web Discovery](../docs/reports/web/TASK-TPMS-ACC-00_WEB-DISCOVERY_REPORT.md), phản hồi handoff `ACC-00-WEB` trong `.agents/HANDOFF.md`, và mục của `WEB_AGENT` trong `.agents/ACTIVE_TASKS.md`, `docs/PROJECT_STATUS.md`, `docs/README.md` (không sửa source ứng dụng, không ghi trực tiếp vào `ACCOMMODATION_MASTER_SPEC.md`) |
| Shared Resources | Read-only đối với `apps/web/`, `packages/contracts/`, `docs/architecture/ACCOMMODATION_MASTER_SPEC.md`; giữ nguyên `TASK_05_1` (`REVIEW`) và toàn bộ runtime hiện hành |
| Dependencies | `ACC-00` Master Spec draft và handoff `ACC-00-WEB` từ `ADMIN_AGENT` |
| Blockers | Chờ `WEB_LEAD` / `ADMIN_LEAD` review đặc tả, `ADMIN_AGENT` hợp nhất vào Master Spec và Product Owner chốt `WD-01..WD-06` + `BR01–BR25` trước khi mở Stage 01 |
| Last Updated | 2026-11-30 |

### DANANG_ACCOMMODATION_SHOWCASE_V2

| Trường | Giá trị |
|---|---|
| Task ID | DANANG_ACCOMMODATION_SHOWCASE_V2 |
| Owner | WEB_AGENT |
| Objective | Triển khai Featured Resort Experience cho ACC-W01 tại `/destinations/da-nang` theo toàn bộ P01–P12 đã được Product Owner duyệt (CUSTOMER_UI_PROTOTYPE_ONLY) |
| Status | REVIEW |
| Write Scope | `apps/web/src/features/destinations/components/Accommodation3D/`, `apps/web/src/features/destinations/context/TripBuilderContext.jsx` (loại bỏ selection mặc định), `apps/web/src/features/destinations/data/da-nang.config.js`, `apps/web/src/locales/destinations/da-nang/{ko,vi}.json`, và [Báo cáo Showcase V2](../docs/reports/web/TASK-DANANG-ACCOMMODATION-SHOWCASE-V2_REPORT.md) |
| Shared Resources | Dùng chung Customer Vite (`127.0.0.1:3000`); kế thừa `LanguageContext`, tokens `--dest-*`; không sửa Admin, Backend, contracts, database hay Pricing Engine |
| Dependencies | `ACC-00-WEB` (`READY`), Product Owner approval |
| Blockers | READY_FOR_OWNER_REVIEW · Chờ Product Owner nghiệm thu thủ công tại `http://127.0.0.1:3000/destinations/da-nang#accommodation` (bỏ qua Playwright screenshot do thiếu headless binary local) |
| Last Updated | 2026-11-30 |

### ACC-W02

| Trường | Giá trị |
|---|---|
| Task ID | ACC-W02 |
| Owner | WEB_AGENT · tiếp nhận thiết kế khi ACC-W02 được giao lại |
| Objective | Prototype Accommodation Explorer Đà Nẵng, route dự kiến /destinations/da-nang/accommodations |
| Status | BLOCKED |
| Write Scope | Đã ghi thiết kế và yêu cầu điều phối trong ACC-W02-COORDINATION. Đề xuất source cô lập tại apps/web/src/features/accommodation/explorer/ sau khi được WEB_LEAD xác nhận. |
| Shared Resources | App router, W01 CTA, fixture Showcase, LanguageContext và locale là dependency. Designated writer xác nhận trước khi sửa shared source. |
| Dependencies | WEB_LEAD coordination handoff, fixture agreement từ WEB_AGENT, route owner |
| Blockers | Phân công tạm của ADMIN_AGENT đã được thay bằng HOME-01. Thiết kế có trong handoff, chưa triển khai source. |
| Last Updated | 2026-11-30 |

### HOME-01

| Trường | Giá trị |
|---|---|
| Task ID | HOME-01 |
| Owner | ADMIN_AGENT · temporary scope theo task Product Owner |
| Objective | Homepage Commerce Navbar và hai Mega Menu |
| Status | REVIEW |
| Write Scope | Header.jsx, MegaMenu.jsx/CSS, MobileMenu.jsx dùng riêng ở Home và [báo cáo](../docs/reports/web/TASK-HOME-01_COMMERCE-NAVBAR_REPORT.md) |
| Shared Resources | Route, locale và destination data dùng read-only. CSS Header/Mobile hiện có giữ nguyên. |
| Dependencies | Các route và anchor Home/Đà Nẵng hiện có |
| Blockers | DEFERRED_POLISH · theo chỉ thị HOME-03 |
| Last Updated | 2026-11-30 |


### HOME-03

| Trường | Giá trị |
|---|---|
| Task ID | HOME-03 |
| Owner | ADMIN_AGENT · temporary scope theo task Product Owner |
| Objective | Visual Product Category Collection ngay sau Hero |
| Status | DONE |
| Write Scope | Home.jsx tại điểm chèn section, sections/ProductCollection/, public/assets/home/product-collection/, bằng chứng và tài liệu HOME-03 |
| Shared Resources | Route, locale, Commerce Foundation và các section hiện hữu dùng read-only |
| Dependencies | Homepage, LanguageContext, các đích điều hướng đã xác minh |
| Blockers | OWNER_ACCEPTED · P01–P06 · [báo cáo](../docs/reports/web/TASK-HOME-03_VISUAL-PRODUCT-COLLECTION_REPORT.md) |
| Last Updated | 2026-11-30 |

### HOME-FINAL

| Trường | Giá trị |
|---|---|
| Task ID | HOME-FINAL |
| Owner | WEB_AGENT khi được giao |
| Objective | Rà và xử lý spacing, visual polish của Visual Category Collection |
| Status | PLANNED |
| Write Scope | Xác nhận khi giao task |
| Shared Resources | [Handoff HOME-03](HANDOFF.md#home-03-web) |
| Dependencies | HOME-03 đã nghiệm thu và Product Owner giao việc |
| Blockers | Chờ giao triển khai |
| Last Updated | 2026-11-30 |

### SHOP-01

| Trường | Giá trị |
|---|---|
| Task ID | SHOP-01 |
| Owner | ADMIN_AGENT · temporary source ownership SHOP-01 |
| Objective | Kết nối các stable category ID của HOME-03 với bộ lọc Marketplace, nối CTA toàn bộ sản phẩm và thay navigation tạm khi route sẵn sàng |
| Status | REVIEW |
| Write Scope | Marketplace module, dev route App.jsx, HOME-03 entry points, link đích Home trong Navbar |
| Shared Resources | [Handoff HOME-03](HANDOFF.md#home-03-web) |
| Dependencies | Marketplace route và category filter đã xác minh |
| Blockers | READY_FOR_OWNER_REVIEW · HOME-05 và trang trí Homepage tạm hoãn · [Báo cáo](../docs/reports/web/TASK-SHOP-01_MARKETPLACE-PROTOTYPE_REPORT.md) |
| Last Updated | 2026-11-30 |

### ADMIN-CATEGORY-MANAGEMENT

| Trường | Giá trị |
|---|---|
| Task ID | ADMIN-CATEGORY-MANAGEMENT |
| Owner | ADMIN_AGENT khi được giao |
| Objective | Quản lý tên và mô tả KO/VI, ảnh, thứ tự, visibility, trạng thái bán và navigation target theo stable category ID |
| Status | PLANNED |
| Write Scope | Xác nhận khi giao task |
| Shared Resources | [Handoff HOME-03](HANDOFF.md#home-03-web) |
| Dependencies | Phạm vi và contract do Product Owner duyệt, phối hợp WEB_AGENT |
| Blockers | Chờ giao triển khai |
| Last Updated | 2026-11-30 |

### SHOP-02

| Trường | Giá trị |
|---|---|
| Task ID | SHOP-02 |
| Owner | ADMIN_AGENT · temporary scope theo task Product Owner |
| Objective | Shared Product Detail UI prototype |
| Status | REVIEW |
| Write Scope | App.jsx dev route, pages/Marketplace và tài liệu SHOP-02 |
| Shared Resources | Marketplace fixtures, pricing helpers và Booking Resolver dùng read-only; Accommodation do WEB_AGENT sở hữu |
| Dependencies | SHOP-01 dev Marketplace |
| Blockers | READY_FOR_OWNER_REVIEW · chưa có bằng chứng Owner Acceptance · [Báo cáo](../docs/reports/web/TASK-SHOP-02_SHARED-PRODUCT-DETAIL_REPORT.md) |
| Last Updated | 2026-11-30 |

### SHOP-03

| Trường | Giá trị |
|---|---|
| Task ID | SHOP-03 |
| Owner | ADMIN_AGENT |
| Objective | PostgreSQL Product Catalog và Fastify read-only API |
| Status | DONE |
| Write Scope | apps/api catalog module, additive migration, guarded seed/tests, tài liệu SHOP-03 |
| Shared Resources | Contracts và Web chỉ đọc. Catalog Accommodation dùng bản ghi chung; schema nghiệp vụ chuyên biệt chờ phối hợp WEB_AGENT. |
| Dependencies | SHOP-01/02 prototype, PostgreSQL guard, DB01–DB12 |
| Blockers | TECHNICAL_OWNER_ACCEPTED · [báo cáo](../docs/reports/backend/TASK-SHOP-03_PRODUCT-CATALOG-FOUNDATION_REPORT.md) |
| Last Updated | 2026-11-30 |

### SHOP-04

| Trường | Giá trị |
|---|---|
| Task ID | SHOP-04 |
| Owner | ADMIN_AGENT · temporary integration scope theo task Product Owner |
| Objective | Nối Marketplace và Product Detail với Catalog API, chứng minh mutation trên browser |
| Status | REVIEW |
| Write Scope | Marketplace module, dev route, launcher local, standalone Vite config và guarded test script, tài liệu SHOP-04 |
| Shared Resources | API DTO, HOME-03, Destination Pages, Accommodation và shared Vite runtime dùng read-only |
| Dependencies | SHOP-03 TECHNICAL_OWNER_ACCEPTED, I01–I06 |
| Blockers | READY_FOR_OWNER_REVIEW sau remediation · chưa có bằng chứng Owner Acceptance · [báo cáo](../docs/reports/web/TASK-SHOP-04_CUSTOMER-CATALOG-INTEGRATION_REPORT.md) |
| Last Updated | 2026-11-30 |

### PDP-00

| Trường | Giá trị |
|---|---|
| Task ID | PDP-00 |
| Owner | ADMIN_AGENT · WEB_AGENT phối hợp |
| Objective | Targeted Source Discovery cho Product Detail V2 |
| Status | REVIEW |
| Write Scope | Báo cáo PDP-00 và mục PDP-00 trong registry, handoff, Project Status và Documentation Index |
| Shared Resources | SHOP-02–04, Customer routing, Commerce, Trip Builder, Consultation và Accommodation dùng chỉ đọc. ADMIN_AGENT ghi các mục tài liệu PDP-00. |
| Dependencies | P01–P15 OWNER_APPROVED, ACC-00-WEB, ACC-W02-COORDINATION |
| Blockers | READY_FOR_OWNER_REVIEW · Technical discovery ACCEPTED · Formal closure PENDING · thiếu văn bản P01–P15 và register WEB_LEAD D01–D12, chờ single-writer · [Báo cáo](../docs/reports/web/TASK-PDP-00_TARGETED-SOURCE-DISCOVERY_REPORT.md) |
| Last Updated | 2026-11-30 |

### PDP-01

| Trường | Giá trị |
|---|---|
| Task ID | PDP-01 |
| Owner | ADMIN_AGENT · Owner Authorization đã xác nhận |
| Objective | Shared PDP Foundation trong Commerce Feature, giữ route Marketplace làm entry |
| Status | REVIEW |
| Write Scope | Allowlist 7 file đề xuất trong [báo cáo PDP-00](../docs/reports/web/TASK-PDP-00_TARGETED-SOURCE-DISCOVERY_REPORT.md#exact-pdp-01-write-scope-đề-xuất). ADMIN_AGENT single writer cho lượt Foundation, không chạy song song với chỉnh sửa SHOP-02/04 trên các file này. |
| Shared Resources | App.jsx, paths.js, Catalog client/DTO, Pricing, Booking, Marketplace cards, Trip Builder, Consultation và Accommodation chỉ đọc |
| Dependencies | Owner Authorization PDP-01. Dùng technical discovery đã được ADMIN_LEAD chấp nhận. |
| Blockers | READY_FOR_OWNER_REVIEW · kỹ thuật đã xác minh, chờ Owner Acceptance · [Báo cáo](../docs/reports/web/TASK-PDP-01_SHARED-PRODUCT-DETAIL-FOUNDATION_REPORT.md) |
| Last Updated | 2026-11-30 |

### PDP-02

| Trường | Giá trị |
|---|---|
| Task ID | PDP-02 |
| Owner | WEB_AGENT cho Private Tour UI, ADMIN_AGENT single writer route integration |
| Objective | Private Tour Detail V2 theo Hybrid Signature Commerce gồm Travel Journal đã được Product Owner duyệt |
| Status | BLOCKED |
| Write Scope | 4 file Private Tour theo Owner Direct UI Authorization; ADMIN_AGENT giữ route integration. |
| Shared Resources | Foundation, Catalog DTO, Marketplace, Trip Builder, Consultation và Accommodation dùng chỉ đọc cho WEB_AGENT |
| Dependencies | Owner Direct UI Authorization; PDP-01 Foundation hiện có; ADMIN_AGENT nối route |
| Blockers | Adapter đã bàn giao tại [PDP-02-PRIVATE-TOUR](HANDOFF.md#pdp-02-private-tour); chờ ADMIN_AGENT đăng ký route và xác minh demo tích hợp. Production NO-GO. |
| Last Updated | 2026-11-30 |

### DEPLOY-02

| Trường | Giá trị |
|---|---|
| Task ID | DEPLOY-02 |
| Owner | ADMIN_AGENT |
| Objective | Triển khai Customer, API và Admin production; bật từng gate theo bằng chứng kiểm thử và quyết định Owner |
| Status | DONE |
| Write Scope | Admin/API, cấu hình và scripts triển khai, hồ sơ trạng thái và context liên quan. Source Customer chỉ đọc trong lượt này. |
| Shared Resources | VPS dùng chung với ViVu; chỉ chỉnh vhost Super EZ Tour và Docker project superez-api. PostgreSQL production giữ migration 001–006. |
| Dependencies | Lead và Notification đã nghiệm thu qua tunnel. Admin public đã được Owner duyệt và xác minh bằng Chrome từ Internet. Release production c311c73 đã qua Target All cô lập và health checks production. |
| Blockers | Consultation production được Owner hoãn; Data API Supabase đã tắt theo Dashboard. Xem trạng thái Admin tại [Project Status](../docs/PROJECT_STATUS.md#deployment). |
| Last Updated | 2026-12-01 |

### UNIFIED-APPLICATION-RUNTIME

| Trường | Giá trị |
|---|---|
| Task ID | UNIFIED-APPLICATION-RUNTIME |
| Owner | ADMIN_AGENT phối hợp WEB_AGENT |
| Objective | Một entry point localhost:3000 cho Customer, Marketplace, Admin và API |
| Status | IN_PROGRESS |
| Write Scope | API và Nginx template, launcher, tài liệu runtime (`ADMIN_AGENT`); `apps/web/vite.config.js`, `apps/web/src/App.jsx`, dọn `vite.catalog.config.js` & `start-shop04-demo.ps1` (`WEB_AGENT` — đã hoàn tất). |
| Shared Resources | Cổng 3000/3103/4302, PostgreSQL development 55431 và cấu hình runtime |
| Blockers | `UNIFIED-RUNTIME-WEB` đã hoàn tất (`READY`, 12/12 Chrome verification + `start-development.ps1` PASS). Bàn giao lại cho `ADMIN_AGENT` kiểm thử tích hợp toàn hệ thống và đóng task. |
| Last Updated | 2026-12-01 |


### PROD-01

| Trường | Giá trị |
|---|---|
| Task ID | PROD-01 |
| Owner | ADMIN_AGENT, phối hợp WEB_AGENT |
| Objective | Thống nhất runtime và quy trình triển khai local/production |
| Status | REMEDIATION_REQUIRED |
| Write Scope | Cờ Marketplace, launcher, gateway, công cụ release và tài liệu hiện có |
| Shared Resources | Runtime 3000, 3103, 4302, PostgreSQL 55431/55432, VPS dùng chung ViVu |
| Blockers | Preview public đã tắt. Admin apex đã chuyển bằng image fae0040 và qua probe kỹ thuật. Còn chờ smoke Chrome với phiên ADMIN cho CRM, nhân viên, Notification SSE và logout trước khi redirect subdomain. |
| Last Updated | 2026-12-02 |

### APM-01

| Trường | Giá trị |
|---|---|
| Task ID | APM-01 |
| Hình ảnh & Video Tour riêng | ADMIN_AGENT sửa Admin/API Media, phối hợp phạm vi Customer với WEB_AGENT. Ghi riêng luồng Hình ảnh & Video, không sửa Tổng quan hay phân loại. Kiểm thử bằng runtime và PostgreSQL disposable. |
| Owner | ADMIN_AGENT |
| Objective | Private Tour Product Management V2, T01–T14 và 10 màn hình Editor đã được Product Owner duyệt. |
| Status | IN_PROGRESS |
| Write Scope | ADMIN_AGENT ghi Admin/API Tour riêng, migration additive local/disposable và phần APM-01 trong tài liệu quản trị. WEB_AGENT giữ quyền ghi Customer. |
| Shared Resources | Runtime local :3000. Customer thuộc WEB_AGENT. Phối hợp trước khi thay đổi Customer hoặc restart runtime dùng chung. |
| Dependencies | Catalog/PDP Foundation và Accommodation Master Specification |
| Evidence | [Báo cáo APM-01](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md). Đã nhập 45 hồ sơ Catalog chính thức trên development, chạy lại thêm 0. Còn nghiệm thu ADMIN trên runtime chính, xác minh dữ liệu công khai và tích hợp Customer với WEB_AGENT. |
| Điểm đến Tour riêng | ADMIN_AGENT xác minh endpoint development trả đúng 10 mục với phiên Admin. Chrome trên PostgreSQL disposable đạt chọn, lưu, tải lại, đổi VI/KO và thử lại sau lỗi danh mục. |
| Last Updated | 2026-12-03 |

### PRIVATE-TOUR-05-2

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT |
| Objective | F01, chia sẻ Pricing Engine cho Admin và Public Catalog API Tour riêng. |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Admin pricing engine, Public Catalog API, migration/grant Catalog cùng kiểm thử và báo cáo APM-01. Customer UI chỉ đọc. |
| Shared Resources | Unified runtime localhost:3000, PostgreSQL development/disposable và tour mẫu 5N4Đ. |
| Evidence | Admin/Public khớp hai tình huống mẫu, đủ 11 số khách và thử đổi/khôi phục giá qua Admin. Hợp đồng 05.3 ở APM-01. |
| Last Updated | 2026-12-04 |

### PRIVATE-TOUR-05-1

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT |
| Objective | F06/F07: validation cấu hình và ổn định lưu Editor Tour riêng. |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Admin Tour riêng, Admin Catalog API, kiểm thử liên quan, báo cáo APM-01. |
| Shared Resources | API/Admin localhost:3000 và PostgreSQL disposable; tour mẫu chỉ đọc. |
| Evidence | Chrome và PostgreSQL disposable đạt các phép thử F06/F07. Bản sao đã gỡ công khai, tour mẫu khớp trước và sau. |
| Last Updated | 2026-12-04 |

### PRIVATE-TOUR-PHASE-03

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT, kiểm tra Customer trong phạm vi Owner duyệt |
| Objective | Kiểm tra W01–W12 trên Chrome, đối chiếu Admin và giữ dữ liệu tour mẫu. |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Thao tác kiểm thử local qua UI, ảnh Chrome và phần Giai đoạn 03 trong báo cáo APM-01. |
| Shared Resources | Tour mẫu và unified runtime localhost:3000. |
| Evidence | W01–W12 đã kiểm tra, dữ liệu tour mẫu khớp sau khôi phục. [Kết quả](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md). |
| Last Updated | 2026-12-04 |

### PRIVATE-TOUR-PHASE-02

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT |
| Objective | Kiểm tra chín màn Admin của Tour riêng qua Chrome và xác nhận dữ liệu mẫu sau kiểm thử. |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Thao tác qua Admin trên localhost, bằng chứng Chrome và báo cáo hiện có. |
| Shared Resources | Tour mẫu Giai đoạn 01 và runtime localhost:3000. |
| Evidence | Chín màn đã kiểm tra. Tour gốc đã công khai lại và dữ liệu khớp bản chụp ban đầu. [Kết quả](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md). |
| Last Updated | 2026-12-04 |

### PRIVATE-TOUR-PHASE-01

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT |
| Objective | Tạo và nghiệm thu tour mẫu Đà Nẵng – Hội An – Bà Nà Hills, 5N4Đ, qua Chrome Admin. |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Dữ liệu của tour mới qua giao diện Admin và bằng chứng Chrome trong workspace. |
| Shared Resources | Unified runtime localhost:3000 và PostgreSQL development. |
| Evidence | Tour công khai local, đủ nội dung VI/KO và 5 ngày, xác minh PDP/Marketplace/Homepage qua Chrome. Ảnh trong `.local/phase01/`. |
| Last Updated | 2026-12-04 |

### TRAVEL-STYLE-SYNC

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT phối hợp WEB_AGENT, một lượt ghi theo phạm vi Owner cho phép |
| Objective | Đồng bộ taxonomy phong cách KO/VI từ Admin đến Catalog, Marketplace, Home, điểm đến và PDP. |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Taxonomy trong packages/contracts, Admin phân loại, Catalog validation và các vị trí hiển thị phong cách Customer. |
| Shared Resources | Unified runtime localhost:3000 và PostgreSQL development. |
| Evidence | Chrome xác minh chọn/bỏ Golf, lọc Catalog/Marketplace và hiển thị Home, Đà Nẵng, PDP. Kiểm tra nhãn KO/VI đạt. |
| Last Updated | 2026-12-04 |

### APM-01-EDITOR-FINAL

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT |
| Objective | Đồng nhất Itinerary, Bao gồm/Không gồm, Chính sách/FAQ và Hiển thị website. |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Editor Tour riêng và các component Admin trực tiếp phục vụ bốn tab. |
| Shared Resources | Unified runtime localhost:3000, API và dữ liệu hiện có. |
| Evidence | Chrome 1280/1440/1920 và kiểm thử lưu/reload trên localhost:3000 đạt. [Báo cáo APM-01](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md). |
| Last Updated | 2026-12-04 |

### APM-01-INTRO-SAVE

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT |
| Objective | Sửa lỗi lưu Nội dung giới thiệu Tour riêng và kiểm tra Customer PDP trên localhost:3000. |
| Status | REVIEW |
| Write Scope | Validation và lưu nội dung Admin/API, migration giới hạn cho product_content, kiểm thử liên quan. |
| Shared Resources | Unified runtime localhost:3000 và PostgreSQL development. Customer chỉ đọc để xác minh. |
| Evidence | Chrome localhost:3000 đạt lưu VI/KO, báo lỗi tại ô, giữ dữ liệu khi PATCH lỗi, refresh và Customer PDP nhận nội dung cập nhật. API mới đạt trên disposable. |
| Last Updated | 2026-12-04 |


### PRIVATE-TOUR-OVERVIEW-REDESIGN

| Trường | Giá trị |
|---|---|
| Task ID | PRIVATE-TOUR-OVERVIEW-REDESIGN |
| Owner | WEB_AGENT |
| Objective | Thiết kế lại màn Tổng quan (Overview) trong trang chỉnh sửa sản phẩm Tour riêng của Admin Super EZ Tour theo 3 khu vực nghiệp vụ, song ngữ VI/KO và dữ liệu thực tế |
| Status | REVIEW |
| Write Scope | `apps/admin/src/features/products/TourOverview.tsx`, `apps/admin/src/features/products/TourOverview.module.css`, `apps/admin/src/features/products/tourOverviewModel.ts`, truyền prop `<TourOverview />` trong `apps/admin/src/features/products/ProductEditor.tsx`, và `apps/admin/tests/tour-overview.test.ts` |
| Shared Resources | Dùng chung runtime `http://localhost:3000/admin/`; giữ nguyên `TourPlacements`, Header, Sidebar, Editor Nav, save/publish/unpublish/preview và các tab Admin khác thuộc quyền `ADMIN_AGENT`; không thay đổi API, PostgreSQL, Pricing Engine hoặc Customer Website |
| Dependencies | Private Tour Product Editor (`APM-01`) và Pricing Preview API `/api/v1/catalog/tours/pricing-preview` |
| Blockers | Không ghi nhận (phối hợp `PRIVATE-TOUR-OVERVIEW-ADMIN` đã ghi trong `HANDOFF.md`) |
| Last Updated | 2026-12-03 |


### PRIVATE-TOUR-CLASSIFICATION-REDESIGN

| Trường | Giá trị |
|---|---|
| Task ID | PRIVATE-TOUR-CLASSIFICATION-REDESIGN |
| Owner | WEB_AGENT (phối hợp ADMIN_AGENT trên `apps/api` & `apps/admin`) |
| Objective | Thiết kế lại và hoàn thiện toàn bộ chức năng màn Thông tin & phân loại Tour riêng theo dữ liệu PostgreSQL và API thực tế, đồng bộ toàn bộ Admin & Customer Website |
| Status | REVIEW |
| Write Scope | `apps/api/migrations/021_private_tour_classification.sql`, `apps/api/src/modules/admin/{catalog-draft-grants.ts,catalog-drafts.ts,routes.ts}`, `apps/api/src/modules/catalog/routes.ts`, `apps/api/tests/support/{prepare-development-catalog.ts,provision-disposable.ts,provision-local-managed-role.ts,provision-managed-lead-role.ts}`, `apps/admin/{vite.config.ts,src/ui/format.ts}`, `apps/admin/src/features/products/{drafts.ts,TourClassificationEditor.tsx,TourClassificationEditor.module.css,tourClassificationModel.ts,ProductEditor.tsx,TourOverview.tsx,tourOverviewModel.ts,PrivateTourList.tsx}`, `apps/admin/tests/tour-classification.test.ts`, `apps/web/src/pages/{Marketplace/marketplaceData.js,Marketplace/Marketplace.jsx,Home/sections/SignatureJourneys/SignatureJourneys.jsx}`, `apps/web/src/features/commerce/product-detail/ProductDetailFoundation.jsx` |
| Shared Resources | Runtime dùng chung `:3000/:3103/:4302` và PostgreSQL development (`superez_lead_dev`); giữ nguyên Admin Layout, Header, Sidebar, Editor Nav, save/publish/unpublish/preview và toàn bộ dữ liệu sản phẩm hiện có (migration additive 021, không suy diễn giá trị chưa xác nhận) |
| Dependencies | Migration `020_private_tour_draft_media.sql` và `PRIVATE-TOUR-OVERVIEW-REDESIGN` |
| Blockers | Không ghi nhận (phối hợp `PRIVATE-TOUR-CLASSIFICATION-SYNC` đã ghi trong `HANDOFF.md`) |
| Last Updated | 2026-12-03 |


### PRIVATE-TOUR-PRICING-V2

| Trường | Giá trị |
|---|---|
| Task ID | PRIVATE-TOUR-PRICING-V2 |
| Sửa lưu cấu hình | ADMIN_AGENT xác minh API development cũ từ chối trường giá V2. API hiện tại đã nhận schema V2. Chrome và truy vấn JSONB trên PostgreSQL disposable xác minh lưu, lỗi theo trường, giữ dữ liệu và đọc lại cả 5 nhóm. |
| Owner | WEB_AGENT (phối hợp ADMIN_AGENT trên `apps/api` & `apps/admin`) |
| Objective | Hoàn thiện màn Quản lý giá — Tour riêng với 4 hình thức giá (`fixed`, `tiered`, `group`, `quote-only`), cấu hình bổ sung thu gọn (trẻ em, phụ thu, gói dịch vụ, mùa, điều kiện/thuế), tái sử dụng Pricing Engine, đồng bộ Overview và Customer Website |
| Status | REVIEW |
| Write Scope | `apps/api/src/modules/admin/{tour-pricing.ts,catalog-drafts.ts,routes.ts}`, `apps/api/tests/unit/tour-pricing.test.ts`, `apps/admin/src/ui/format.ts`, `apps/admin/src/features/products/{drafts.ts,TourPricingManager.tsx,TourPricingManager.module.css,ProductEditor.tsx,tourOverviewModel.ts,TourOverview.tsx}`, `apps/admin/tests/tour-overview.test.ts` |
| Shared Resources | Runtime dùng chung `:3000/:3103/:4302`; giữ nguyên schema DB hiện tại (mở rộng `private_tour_pricing.configuration` JSONB tương thích ngược + `products.price_unit` đã cho phép `'group'`), không tạo bộ tính giá riêng, không hiển thị giá vốn/lợi nhuận |
| Dependencies | `PRIVATE-TOUR-CLASSIFICATION-REDESIGN`, `private_tour_pricing` (`015`), `/api/v1/admin/catalog/tours/pricing-preview` |
| Blockers | Không ghi nhận (phối hợp `PRIVATE-TOUR-PRICING-SYNC` đã ghi trong `HANDOFF.md`) |
| Last Updated | 2026-12-03 |


### PDP-GALLERY-UPGRADE

| Trường | Giá trị |
|---|---|
| Task ID | PDP-GALLERY-UPGRADE |
| Owner | WEB_AGENT |
| Objective | Nâng cấp bố cục Shared Product Gallery trên Product Detail thành Premium Mosaic Gallery (adaptive 0/1/2/3/4/5/>5 ảnh, Album Viewer, responsive Tablet & Mobile carousel), giữ nguyên ảnh, dữ liệu và business logic |
| Status | REVIEW |
| Write Scope | `apps/web/src/features/commerce/product-detail/{ProductMediaGallery.jsx,ProductDetailFoundation.css}`, `apps/web/src/features/commerce/product-detail/private-tour/PrivateTourExperience.css` |
| Shared Resources | Customer runtime `http://localhost:3000/`; dùng chung cho cả 10 danh mục sản phẩm; không chạm Admin, Backend, DB, API hay dữ liệu Catalog |
| Dependencies | `ProductDetailFoundation.jsx`, `ProductDetail.jsx`, `PrivateTourExperience.jsx` |
| Blockers | Không |
| Last Updated | 2026-12-03 |


### PRIVATE-TOUR-ITINERARY-REDESIGN

| Trường | Giá trị |
|---|---|
| Task ID | PRIVATE-TOUR-ITINERARY-REDESIGN |
| Owner | WEB_AGENT (phối hợp ADMIN_AGENT trên `apps/api` & `apps/admin`) |
| Objective | Thiết kế lại màn Lịch trình Tour riêng thành Itinerary Builder 2 cột (25%/75%), thích ứng 3 loại tour, đầy đủ hoạt động/kéo thả/bữa ăn/lưu trú/phương tiện/Media Library, lưu PostgreSQL và map hiển thị Customer PDP |
| Status | REVIEW |
| Write Scope | `apps/api/migrations/023_private_tour_itinerary.sql`, `apps/api/src/modules/admin/{tour-itinerary.ts,catalog-drafts.ts,catalog-draft-grants.ts}`, `apps/api/src/modules/catalog/routes.ts`, `apps/api/tests/unit/tour-itinerary.test.ts`, `apps/admin/src/features/products/{drafts.ts,ProductEditor.tsx,tourOverviewModel.ts,itinerary/*}`, `apps/admin/src/ui/format.ts`, `apps/web/src/features/commerce/product-detail/private-tour/PrivateTourExperience.{jsx,css}` |
| Shared Resources | Runtime dùng chung `http://localhost:3000/`, `superez_lead_dev` PostgreSQL (`023` additive), tái sử dụng `MediaLibraryPicker`; giữ nguyên các màn Admin khác và dữ liệu `product_content` cũ |
| Dependencies | `021_private_tour_classification.sql`, `022_private_tour_content_write.sql`, `MediaLibraryPicker.tsx` |
| Blockers | Không |
| Last Updated | 2026-12-04 |


### PRIVATE-TOUR-EDITOR-FINAL-UX

| Trường | Giá trị |
|---|---|
| Task ID | PRIVATE-TOUR-EDITOR-FINAL-UX |
| Owner | WEB_AGENT |
| Objective | Hoàn thiện đồng bộ 4 tab còn lại của Private Tour Product Editor (E01 Itinerary Builder polish, E02 Inclusions/Exclusions, E03 Policies & FAQ, E04 Website Distribution Manager) thuần Frontend Admin, không sửa Backend/DB/API Contracts |
| Status | REVIEW |
| Write Scope | `apps/admin/src/features/products/{ProductEditor.tsx,tourOverviewModel.ts,itinerary/*,services/*,policy/*,distribution/*}`, `apps/admin/tests/tour-editor-final.test.ts` |
| Shared Resources | Runtime `http://localhost:3000/admin/`; tái sử dụng API, Design System, MediaLibraryPicker, Product Preview và cơ chế Lưu hiện có; tuyệt đối không sửa `apps/api/` hay `apps/web/` |
| Dependencies | `PRIVATE-TOUR-ITINERARY-REDESIGN`, `PRIVATE-TOUR-PRICING-V2`, `PRIVATE-TOUR-CLASSIFICATION-REDESIGN`, `PRIVATE-TOUR-OVERVIEW-REDESIGN` |
| Blockers | Không |
| Last Updated | 2026-12-04 |


### SHARED-PRODUCT-CARD-V2

| Trường | Giá trị |
|---|---|
| Task ID | SHARED-PRODUCT-CARD-V2 |
| Owner | WEB_AGENT |
| Objective | Nâng cấp Shared Product Card V2 (PC01–PC10) theo phong cách Premium Travel Commerce, đồng bộ Homepage Signature Journeys, Marketplace và Related Products trên cả 10 danh mục |
| Status | REVIEW |
| Write Scope | `apps/web/src/features/commerce/components/{PremiumProductCard.jsx,PremiumProductCard.css}`, `apps/web/src/pages/Home/sections/SignatureJourneys/SignatureJourneys.jsx`, `apps/web/src/pages/Marketplace/Marketplace.jsx`, `apps/web/src/features/commerce/product-detail/ProductDetailFoundation.{jsx,css}` |
| Shared Resources | Customer runtime `http://localhost:3000/`; giữ nguyên hình ảnh, dữ liệu Catalog, Pricing Engine, Navbar, Hero Banner và các animation đã duyệt; không chạm Admin/Backend/DB/API |
| Dependencies | `marketplaceData.js`, `SignatureJourneys.jsx`, `Marketplace.jsx`, `ProductDetailFoundation.jsx` |
| Blockers | Không |
| Last Updated | 2026-12-04 |


### PDP-LAYOUT-V3

| Trường | Giá trị |
|---|---|
| Task ID | PDP-LAYOUT-V3 |
| Owner | WEB_AGENT |
| Objective | Nâng cấp phần đầu trang Product Detail (PG01–PG10): bố cục 2 cột 66/34 (Asymmetric Gallery 67/33 + Sticky Configuration Panel cùng hàng), Header gọn với Signature Icons, chống upscale ảnh vỡ nét, Video Preview Card & responsive 6 viewport |
| Status | REVIEW |
| Write Scope | `apps/web/src/features/commerce/product-detail/{ProductDetailFoundation.jsx,ProductDetailFoundation.css,ProductMediaGallery.jsx,private-tour/PrivateTourExperience.jsx,private-tour/PrivateTourExperience.css}` |
| Shared Resources | Customer runtime `http://localhost:3000/`; giữ nguyên dữ liệu Admin/Catalog, Pricing Engine, Booking Resolver, Trip Builder, Consultation, Backend/DB/API |
| Dependencies | `PDP-GALLERY-UPGRADE`, `SHARED-PRODUCT-CARD-V2` |
| Blockers | Không |
| Last Updated | 2026-12-04 |


### SIGNATURE-PRIVATE-TOUR-CONFIG-PA3

| Trường | Giá trị |
|---|---|
| Task ID | SIGNATURE-PRIVATE-TOUR-CONFIG-PA3 |
| Owner | WEB_AGENT |
| Objective | Thay thế Tour Configuration Panel bằng thiết kế PA3 — Signature Private Tour: đưa panel ngang hàng với Product Heading (66/34), Signature Navy Header, Compact Calendar DatePicker, Travelers 2 hàng rolling numbers, Price Summary divider, CTA cam và animation tôn trọng prefers-reduced-motion |
| Status | REVIEW |
| Write Scope | `apps/web/src/features/commerce/product-detail/{ProductDetailFoundation.jsx,ProductDetailFoundation.css,private-tour/PrivateTourExperience.jsx,private-tour/PrivateTourExperience.css,private-tour/SignatureDatePicker.jsx}` |
| Shared Resources | Customer runtime `http://localhost:3000/`; giữ nguyên Gallery, media, Catalog data, Pricing Engine, Booking Resolver, Trip Builder, Consultation, Navbar, Backend/DB/API |
| Dependencies | `PDP-LAYOUT-V3` |
| Blockers | Không |
| Last Updated | 2026-12-04 |

### PRIVATE-TOUR-05-3

| Trường | Giá trị |
|---|---|
| Owner | WEB_AGENT · người sửa duy nhất cho Pricing Panel 05.3 theo chỉ định Owner |
| Status | READY_FOR_OWNER_REVIEW · Pricing Panel tinh giản đã kiểm thử Chrome |
| Write Scope | Customer PDP Pricing Panel, điểm tích hợp PDP riêng, mục 05.3 APM-01 |
| Shared Resources | localhost:3000 và tour mẫu. Giá Admin chỉ dùng kiểm thử có khôi phục |
| Dependencies | PRIVATE-TOUR-05-2; kế thừa bố cục SIGNATURE-PRIVATE-TOUR-CONFIG-PA3 |
| Last Updated | 2026-12-04 |

### PRIVATE-TOUR-05-4

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT / WEB_AGENT · cùng phiên triển khai F05, một người ghi |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Catalog projection và placement, Customer product card Homepage/Marketplace/Đà Nẵng, APM-01 |
| Shared Resources | localhost:3000, tour mẫu có khôi phục |
| Dependencies | PRIVATE-TOUR-05-3 |
| Last Updated | 2026-12-04 |

### PRIVATE-TOUR-05-5

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT · single writer cho tích hợp API/Admin/Web và phần mở rộng contract Tour riêng |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Trip Builder, Shared Consultation và CRM hiện có, APM-01 |
| Shared Resources | Runtime development localhost, synthetic intake với các gate hiện có |
| Dependencies | PRIVATE-TOUR-05-4 |
| Last Updated | 2026-12-04 |

### PRIVATE-TOUR-05-6

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT · single writer F08 Admin/API/PostgreSQL và Customer preview theo Owner |
| Status | READY_FOR_OWNER_REVIEW |
| Write Scope | Preview, checklist công khai, placement thực tế, Hội An phụ thuộc Đà Nẵng và APM-01 |
| Shared Resources | Runtime localhost và schema Catalog |
| Dependencies | PRIVATE-TOUR-05-5 |
| Last Updated | 2026-12-04 |

### PRIVATE-TOUR-06

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT · nghiệm thu Private Tour V1 |
| Status | READY_FOR_FINAL_OWNER_ACCEPTANCE |
| Write Scope | Test ingress Admin tồn đọng 05.1 và tổng hợp APM-01/Registry/Handoff/Project Status |
| Shared Resources | localhost:3000, một tour synthetic mới và PostgreSQL disposable cho test ingress |
| Dependencies | PRIVATE-TOUR-05-1 đến PRIVATE-TOUR-05-6 |
| Last Updated | 2026-12-04 |


### PROD-TAKEOVER-01

| Trường | Giá trị |
|---|---|
| Task ID | PROD-TAKEOVER-01 |
| Owner | WEB_AGENT (Temporary Single Writer — ủy quyền trực tiếp bởi Product Owner khi ADMIN_AGENT hết token) |
| Objective | Tiếp quản triển khai fullstack Super EZ Tour lên production `https://superez.site` (Customer Web, Marketplace, Admin Portal, Backend API, PostgreSQL migrations `008–025`, safe Catalog & Media sync) với bảo vệ tuyệt đối ViVu và đầy đủ backup/rollback/smoke test |
| Status | BLOCKED (nghiệm thu có xác thực ngày 2026-12-05) |
| Write Scope | Production deployment (`https://superez.site`), VPS `/var/www/superez`, `/var/www/superez-admin`, `/opt/superez`, Supabase PostgreSQL production migrations `008–025` & safe catalog sync (27 published products + 3 media assets), `.agents/ACTIVE_TASKS.md`, `.agents/HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/reports/shared/PROD-TAKEOVER-01_FULLSTACK-DEPLOYMENT_REPORT.md` |
| Shared Resources | VPS `103.75.187.40:24700` (ViVu HTTP 200 `healthy` xuyên suốt), Supabase PostgreSQL production, local `superez_lead_dev` (read-only) |
| Dependencies | `PROD-01`, `APM-01` (`PRIVATE-TOUR-06`), `PDP-LAYOUT-V3`..`Product Detail Final Experience`, `Persistent Admin Local Session` (Web/Admin từ `c93ebaa`, API cập nhật `d7debe2` với `ADMIN_CATALOG_ENABLED=true`, chưa push) |
| Blockers | Chờ phiên Admin và tài khoản giới hạn quyền trên production. API hiện hành, 20 route Admin Catalog ở phạm vi smoke test ẩn danh, Catalog/Media và ViVu đã được xác minh lại. |
| Last Updated | 2026-12-05 |


### ACC-01

| Trường | Giá trị |
|---|---|
| Task ID | ACC-01 |
| Owner | ADMIN_AGENT (single writer hồ sơ ACC-01 theo yêu cầu Owner) |
| Objective | Khảo sát Lưu trú V1 theo P01–P07 |
| Status | REVIEW (`READY_FOR_OWNER_REVIEW`) |
| Write Scope | Phụ lục ACC-01 của Accommodation Master Specification, mục ACC-01 trong Registry/Handoff và dòng trạng thái ACC-01 |
| Shared Resources | Master Specification và tài liệu theo dõi chỉ ghi mục ACC-01. Đọc Admin/API/Customer, không ghi source, DB hoặc runtime |
| Dependencies | P01–P07 Owner duyệt, đặc tả ACC-00 và hồ sơ APM-01 |
| Blockers | Không còn blocker khảo sát. BR/WD, prototype và contract freeze là điều kiện trước ACC-02. [Kết quả](../docs/architecture/ACCOMMODATION_MASTER_SPEC.md#acc-01--khảo-sát-hiện-trạng-lưu-trú-v1--2026-12-05). |
| Last Updated | 2026-12-05 |
| Kết quả bổ sung | Database development và Chrome Admin xác nhận 6 hồ sơ Lưu trú (1 cũ, 5 nháp synthetic); xóa 0 Tour vì không có bản ghi khớp ACC-01. |


### ACC-02

| Trường | Giá trị |
|---|---|
| Task ID | ACC-02 |
| Owner | ADMIN_AGENT · single writer mục ACC-02 |
| Objective | Đặc tả Lưu trú V1 đã điều chỉnh theo quyết định giữ tám tab |
| Status | REVIEW (`READY_FOR_IMPLEMENTATION`) |
| Write Scope | Phụ lục ACC-02 của Master Spec, Registry, Roadmap, Handoff và Project Status |
| Shared Resources | Chỉ ghi mục ACC-02 trong tài liệu dùng chung |
| Dependencies | ACC-01, quyết định Owner giữ tám tab, Shared Catalog và Tour riêng V1 |
| Last Updated | 2026-12-05 |


### ACC-V1-01

| Trường | Giá trị |
|---|---|
| Task ID | ACC-V1-01 |
| Owner | ADMIN_AGENT |
| Objective | Fullstack Admin Lưu trú, giữ tám tab theo quyết định Owner mới nhất |
| Status | REVIEW (`READY_FOR_OWNER_REVIEW`) |
| Write Scope | Admin Lưu trú, Catalog Admin API, migration/grants local, đặc tả và mục task/handoff |
| Shared Resources | PostgreSQL development và runtime 3000. ADMIN_AGENT ghi trong phạm vi Lưu trú; contracts chung, Website và production ngoài đợt |
| Dependencies | Prototype hiện có, ACC-01 và ACC-02 |
| Last Updated | 2026-12-05 |
| Nghiệm thu Golden River | READY_FOR_OWNER_REVIEW. Chrome: 10 PASS, 2 PARTIAL (cover khi thay ảnh và Rate Plan). Đã dọn phòng và ảnh thử. |

| Sửa sticky header Golden River | DONE. Đã bỏ đổi kích thước header theo cuộn. Chrome localhost kiểm tra ba vòng cuộn hai chiều trên từng tab (8/8), trạng thái sản phẩm, nút Lưu và liên kết Customer. Kiểm tra PATCH bằng chặn yêu cầu tại trình duyệt, không ghi dữ liệu. |

### ACC-AUDIT-01

| Trường | Giá trị |
|---|---|
| Task ID | ACC-AUDIT-01 |
| Owner | ADMIN_AGENT |
| Objective | Onboarding một cơ sở Đà Nẵng từ dữ liệu công khai và audit nghiệp vụ tám tab |
| Status | DONE (audit hoàn tất; NOT_READY cho Owner Acceptance Wave 01) |
| Write Scope | Một hồ sơ Draft tạo qua Admin localhost, media tự tạo, một báo cáo Admin và mục điều phối của task |
| Shared Resources | Runtime localhost:3000, PostgreSQL development chỉ đọc đối chiếu trực tiếp. ADMIN_AGENT ghi mục báo cáo, chỉ mục và trạng thái ACC-AUDIT-01. |
| Dependencies | ACC-V1-01 và nguồn công khai của khách sạn |
| Evidence | [Báo cáo ACC-AUDIT-01](../docs/reports/admin/ACC-AUDIT-01_REAL_WORLD_ACCOMMODATION_REPORT.md). Draft Hyatt Regency Danang có 22 hạng phòng, đã đối chiếu Chrome/API/DB. Wave 01 chờ xử lý cover hạng phòng và chốt phạm vi tiện ích/preview. |
| Last Updated | 2026-12-05 |

### ACC-ADMIN-02

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT |
| Objective | Hoàn thiện Accommodation Wave 01 và bàn giao Customer contract |
| Status | REVIEW (READY_FOR_OWNER_REVIEW · Wave 01) |
| Write Scope | Admin Accommodation, API Catalog Accommodation, migration additive, báo cáo Admin |
| Shared Resources | ADMIN_AGENT ghi API/DB và mục task; WEB_AGENT ghi Customer, không sửa source Web trong lượt này |
| Dependencies | ACC-AUDIT-01, phê duyệt Owner P01–P12 |
| Evidence | [Báo cáo ACC-ADMIN-02](../docs/reports/admin/ACC-ADMIN-02_ACCOMMODATION_FOUNDATION_REPORT.md) · Chrome/Admin/DB đạt; 22 hạng, Hyatt draft/closed. WEB_AGENT review contract, Wave 02 chờ Owner. |
| Last Updated | 2026-12-05 |


### ACC-WEB-SYNC-01

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-SYNC-01 |
| Owner | WEB_AGENT |
| Objective | Rà soát thực tế Accommodation Customer Experience (`ACC-CUSTOMER-01`) và bàn giao Customer Data & API Requirements cho `ADMIN_LEAD` / `ADMIN_AGENT` trước `ACC-WEB-02` |
| Status | REVIEW (`READY_FOR_ADMIN_REVIEW`) |
| Write Scope | [Báo cáo ACC-WEB-SYNC-01](../docs/reports/web/ACC-WEB-SYNC-01_CUSTOMER_DATA_API_REQUIREMENTS.md), `audit-evidence/acc-web-sync-01/`, mục `ACC-WEB-SYNC-01` trong `.agents/ACTIVE_TASKS.md`, `.agents/HANDOFF.md` và `docs/README.md` |
| Shared Resources | Chỉ đọc source Web/Admin/API và runtime `localhost:3000`; 0 thay đổi source code, UI, DB schema hay API Contract; không gián đoạn `ACC-WEB-02` |
| Dependencies | `ACC-CUSTOMER-01` và `ACC-ADMIN-02` (Wave 01) |
| Blockers | B1 Public Accommodation Projection, B2 Public Room Media Whitelist, B3 Wave 02 Pricing/Rate Plans, B4 Accommodation Lead Intake |
| Last Updated | 2026-12-05 |

### ACC-ADMIN-03

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT |
| Objective | Wave 01 Foundation Closure, contract freeze và handoff renderer |
| Status | IN_PROGRESS · CONTRACT_READY_FOR_WEB (repository freeze bề mặt đọc Wave 01) |
| Evidence | Baseline localhost:3000 sẵn sàng; Hyatt revision 31, 22 hạng phòng, draft/closed; 026/027 hiện diện; Public Draft 404, preview ẩn danh 401; 51 unit test đạt. |
| Write Scope | Admin/API/DB Accommodation và mục tài liệu của task; packages/contracts cần phối hợp WEB_AGENT |
| Shared Resources | Runtime development chỉ đọc trong lúc đối chiếu baseline. Customer renderer và router thuộc WEB_AGENT. |
| Dependencies | Owner approved PO01 và PO02; PO03 deferred. Cần bản Final Unified Proposal và Final Integration Review đã thống nhất. |
| Wave 02 scope | Nhập selling price trực tiếp theo Room Type/Rate Plan/kỳ hiệu lực; Backend tính giá đêm, số phòng, occupancy, phụ thu và tổng. Customer ưu tiên KRW hợp lệ. Publication/Sales/Pricing độc lập; Published + Closed có giá hợp lệ hoặc hiển thị giới thiệu. Markup/Margin/Profit/NET-to-Selling tự động ngoài scope. Giữ dữ liệu/schema đến khi đánh giá dependency. [Spec, RTM và kế hoạch hiện có](../docs/architecture/ACCOMMODATION_MASTER_SPEC.md#thứ-tự-triển-khai). Chỉ cập nhật tài liệu; Wave 02 LOCKED. |
| Gate | Wave 02 LOCKED; Production NO-GO |
| Last Updated | 2026-12-05 |


### ACC-WEB-02

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-02 |
| Owner | WEB_AGENT |
| Objective | Wave 01 Foundation Closure — dùng chung Customer Renderer cho Protected Preview & Public PDP, Room Explorer 22+ hạng phòng, loại bỏ fixture fallback, `QUOTE_REQUIRED` |
| Status | REVIEW (`READY_FOR_CROSS_LEAD_REVIEW`) |
| Write Scope | `apps/web/src/features/commerce/product-detail/accommodation/`, `apps/web/src/pages/Marketplace/AdminAccommodationPreview.jsx`, `apps/web/src/App.jsx`, [Báo cáo ACC-WEB-02](../docs/reports/web/ACC-WEB-02_WAVE01-CLOSURE_REPORT.md), `audit-evidence/acc-web-02/` |
| Shared Resources | Chỉ ghi phạm vi Customer Web theo ownership; không sửa `apps/api/`, `apps/admin/`, `packages/contracts/` hay DB; giữ Hyatt `draft/closed` |
| Dependencies | PO01/PO02 APPROVED, `ACC-ADMIN-02` / `ACC-ADMIN-03` |
| Blockers | Public Accommodation Projection & Media Whitelist (sau Wave 01); Wave 02 Pricing/Lead (`Wave 02 LOCKED`; `Production NO-GO`) |
| Last Updated | 2026-12-05 |

### ACC-ADMIN-USABILITY-01

| Trường | Giá trị |
|---|---|
| Owner | ADMIN_AGENT |
| Objective | Kiểm thử nhập liệu thực tế Hyatt và đối chiếu Customer Preview KO/VI |
| Status | REVIEW (READY_FOR_CUSTOMER_EXPERIENCE_REVIEW) |
| Write Scope | Chỉ hồ sơ Hyatt hiện hữu qua giao diện Admin, ảnh bằng chứng và báo cáo kiểm thử |
| Shared Resources | ADMIN_AGENT ghi nội dung Hyatt qua UI; WEB_AGENT sở hữu Customer renderer. Không sửa source, contracts hoặc schema. |
| Dependencies | ACC-AUDIT-01, ACC-ADMIN-02, ACC-WEB-02 |
| Evidence | [Báo cáo nhập liệu Hyatt](../docs/reports/admin/ACC-ADMIN-USABILITY-01_HYATT_REAL_WORLD_REPORT.md). Chrome reload, 22 hạng, Preview VI/KO, hồ bơi và FSO đã đối chiếu. |
| Gate | Hyatt draft/closed; Wave 02 LOCKED; Production NO-GO |
| Last Updated | 2026-12-05 |


### ACC-WEB-03

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-03 |
| Owner | WEB_AGENT |
| Objective | Redesign Accommodation Customer PDP theo phương án PA4 Signature Accommodation (Full-width Hero/Gallery, Editorial Overview, Single Stay Bar, Progressive Disclosure Room Explorer, Contextual Sticky Summary & Mobile Bottom Bar) |
| Status | REVIEW (`READY_FOR_OWNER_UI_UX_REVIEW`) |
| Write Scope | `apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.{jsx,css}`, `apps/web/src/features/commerce/product-detail/ProductDetailFoundation.jsx` (hook `singleColumnLayout` & `eyebrowBrand`), [Báo cáo ACC-WEB-03](../docs/reports/web/ACC-WEB-03_SIGNATURE-ACCOMMODATION_REPORT.md), `audit-evidence/acc-web-03/` |
| Shared Resources | Bảo toàn Private Tour & Shared Commerce Foundation; giữ Hyatt `draft/closed`; không chạm Backend/DB/Contracts/Production |
| Dependencies | Owner APPROVED PA4 Signature Accommodation, `ACC-WEB-02`, `ACC-ADMIN-USABILITY-01` |
| Blockers | Backend handoff `amenities[].icon`, địa chỉ KO `{ko,vi}`, cờ `capacityVerified`; Wave 02 LOCKED · Production NO-GO |
| Last Updated | 2026-12-06 |

### PROJECT-CLEANUP-01

| Trường | Giá trị |
|---|---|
| Task ID | PROJECT-CLEANUP-01 |
| Owner | ADMIN_AGENT |
| Objective | Kiểm kê toàn repo, dọn mục đã xác minh và chạy regression |
| Status | REVIEW · READY_FOR_FINAL_ADMIN_LEAD_REVIEW |
| Write Scope | Root SPA legacy, storage tạm, media gốc chưa sử dụng, cleanup source độc lập, test fixtures và tài liệu |
| Shared Resources | Đọc Customer, contracts, runtime và DB; chỉ sửa shared resources khi chốt single writer |
| Dependencies | Baseline build/test và đối chiếu ownership |
| Blockers | Phase 3 dọn ZIP/cache evidence, teardown 3/3 disposable và regression build/unit/integration đạt. Bàn giao các giới hạn E2E, retention lịch sử và WEB-FIX-01. Production NO-GO. [Báo cáo cleanup](../docs/reports/shared/PROJECT-CLEANUP-01_REPORT.md#phase-3--storage-retention-và-regression-cuối) |
| Last Updated | 2026-12-06 |


### ACC-WEB-04

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-04 |
| Owner | WEB_AGENT |
| Objective | Thu thập và nhập liệu dữ liệu thực tế Hyatt Regency Danang (`d0accea5-0e38-46b6-bae3-53205d61f02c`) qua Admin Portal UI và đối chiếu trên Customer Preview PA4 (KO/VI, 1440/768/390) |
| Status | PARTIAL (`rev #43` · Cover + 16 ảnh Gallery cơ sở COMPLETED, 0 ảnh kiểm thử còn lại; 8/22 hạng phòng đủ 4 nhóm có ảnh thật; 14/22 hạng còn lại chờ nguồn ảnh riêng không watermark; Production yêu cầu Hyatt Media Kit) |
| Write Scope | Dữ liệu Draft Hyatt qua Admin UI (`rev #35 → #40`, giữ nguyên 22 UUID, `Draft/Closed`), [Báo cáo ACC-WEB-04](../docs/reports/web/ACC-WEB-04_HYATT-REAL-DATA_REPORT.md), `audit-evidence/acc-web-04/`, cập nhật Registry/Handoff/Docs Index |
| Shared Resources | 0 thay đổi source code, Backend, DB schema, API Contract; không đụng sản phẩm khác; không mở Wave 02 / Production |
| Dependencies | `ACC-WEB-03` (PA4 Signature Accommodation), nguồn chính thức Hyatt |
| Blockers | Bản quyền ảnh thật Hyatt (`PENDING_IMAGE_LICENSE_APPROVAL`); Backend Preview DTO thiếu `latitude`/`longitude` & `amenities[].icon`; Admin thiếu `addressKo`/`districtKo` |
| Last Updated | 2026-12-06 |

### MY-TRIP-01

| Nhiệm vụ | Owner | Trạng thái và phạm vi |
|---|---|---|
| MT-01 — Phạm vi & Nghiệp vụ | WEB_AGENT theo ownership sản phẩm | MT01_OWNER_ACCEPTED · CLOSED. PO01–PO10 đã cập nhật trong [phạm vi và quyết định](../docs/features/MY_TRIP.md). |
| MT-02 — Thiết kế giao diện | WEB_AGENT | OWNER_ACCEPTED. Data Contract và Customer V4 đã chốt. |
| MT-03 — Triển khai & Vận hành | ADMIN_AGENT (Functional) · WEB_AGENT (UI/UX Finalization) | REVIEW · `MT03_UIUX_READY_FOR_OWNER_REVIEW`. Functional Implementation (`store.js`, `catalog.js`, migration 029, Consultation V2 → CRM) giữ nguyên; WEB_AGENT đã hoàn tất PA1 Premium Travel Workspace (`/my-trip`), gỡ bỏ hoàn toàn Quick Trip Popover/Drawer (thay bằng `MyTripNavLink` đi thẳng `/my-trip` kèm bộ đếm số dịch vụ trên mọi Navbar), đồng bộ Shared Header/Footer, KO/VI và responsive. G4, Wave 02, live intake và deploy LOCKED. |

### DATA-UNIFICATION-01

| Trường | Giá trị |
|---|---|
| Task ID | DATA-UNIFICATION-01 |
| Owner | ADMIN_AGENT |
| Objective | Hoàn tất G2 Infrastructure Verification cho Protected Ingress, Shared API, Shared Media Storage và release candidate. Chuẩn bị G3 Cutover và G4 Legacy Database Retirement. |
| Status | G0/G1/G2/G3 CLOSED · STABILIZATION_ACCEPTED · SHARED API ACTIVE · G4 LOCKED |
| Local Runtime Simplification | RUNTIME_SWITCH_ACCEPTED · LOCAL_RUNTIME_SIMPLIFICATION_READY_FOR_ACCEPTANCE. Start/stop/restart trên 3443, WSS, Admin và Shared Media đạt; Hyatt rev48, 22 phòng. Launcher mới đang chạy và đã bàn giao WEB_AGENT. G4 LOCKED. |
| Write Scope | ADMIN_AGENT chỉ phụ trách DATA-UNIFICATION-01, gồm G2 verification, G3/G4 runbook và bằng chứng. Giữ release candidate đã đóng băng. WEB_LEAD/WEB_AGENT tiếp nhận phát triển tính năng Admin, Backend, API, Database và Customer, kể cả dependency mới ngoài task này. |
| Shared Resources | File dùng chung giữa tính năng và DATA-UNIFICATION-01 cần hai bên chốt trực tiếp một người ghi và thứ tự trước khi sửa. Bảo vệ ACC-WEB-03/04/05/06/07/08, Private Tour và Shared Commerce. |
| Dependencies | DATA-ENV-AUDIT-01; Product Owner đã duyệt G3; operator cần release artifact đúng identity, DNS/PKI và actor/checkpoint signer đã chỉ định. |
| Execution gate | PO-DU-G3-001. Phase A/B/C PASS. Shared API và Protected Ingress active, launcher Local mặc định đã chuyển. Hai origin xác thực cùng Hyatt rev47, 22 Room UUID và cùng media checksum. Chờ final acceptance. [Evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-infrastructure-first-execution--po-du-g3-001). G4 LOCKED · Wave 02 LOCKED · Business Launch NO-GO. |
| Hyatt publication follow-up | Isolated PASS: Published/Closed, PO-D08, 22 rooms, 3 browser placements, sales guards, Private Tour. [Evidence và demo](../docs/architecture/DATABASE_ARCHITECTURE.md#hyatt-publication-validation--request-3c1bb960-a522-499b-b083-7e7e367b9af7). G1 status giữ nguyên. |
| Last Updated | 2026-12-06 |


### ACC-WEB-05

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-05 |
| Owner | WEB_AGENT |
| Objective | Triển khai thiết kế 8 section Signature Accommodation — Travel Journey Experience trên Shared Customer Renderer (`ProductDetailFoundation` + `AccommodationExperience`) và kiểm chứng trên Hyatt Regency Danang (`rev #43`) |
| Status | REVIEW · `READY_FOR_OWNER_SECTION_REVIEW` |
| Write Scope | `apps/web/src/pages/Marketplace/AdminAccommodationPreview.jsx`, `apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.{jsx,css}`, [Báo cáo ACC-WEB-05](../docs/reports/web/ACC-WEB-05_TRAVEL-JOURNEY-EXPERIENCE_REPORT.md), `audit-evidence/acc-web-05/`, mục `ACC-WEB-05` trong Registry/Handoff/Docs Index |
| Shared Resources | Dùng chung Customer Vite (`http://localhost:3000`); giữ nguyên Navbar/Footer chính, dữ liệu Hyatt `rev #43` (`Draft/Closed`), 22 UUID phòng; 0 thay đổi Backend/API/DB/Contracts/Private Tour |
| Dependencies | `ACC-WEB-03`, `ACC-WEB-04`, Shared Commerce Catalog |
| Blockers | Chờ Owner review từng section. Open DTO/data gaps gồm latitude/longitude, amenity icon, addressKo/districtKo, ảnh phòng, capacityVerified và bedrooms. Public Accommodation Projection, Media Whitelist và Wave 02 tiếp tục khóa. |
| Last Updated | 2026-12-06 |


### ACC-WEB-06

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-06 |
| Owner | WEB_AGENT |
| Objective | Tinh chỉnh icon thanh điều hướng 6 mục (không trùng lặp) và thiết kế lại Section 02: Signature Stay Overview theo phong cách Premium Editorial (KO/VI, responsive Desktop/Mobile) |
| Status | REVIEW · `READY_FOR_OWNER_UI_REVIEW` |
| Write Scope | `apps/web/src/features/commerce/product-detail/ProductSectionNav.jsx`, `apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.{jsx,css}`, [Báo cáo ACC-WEB-06](../docs/reports/web/ACC-WEB-06_SIGNATURE-STAY-OVERVIEW_REPORT.md), `audit-evidence/acc-web-06/` |
| Shared Resources | Chỉ sửa Section 02 và icon thanh điều hướng; giữ nguyên Section 01, Section 03–08, Private Tour, Backend/API/DB/Contracts |
| Dependencies | `ACC-WEB-05` (Section 01 hoàn thiện) |
| Blockers | Ghi nhận 4 trường dữ liệu cần bổ sung cho `ADMIN_LEAD` (`overviewHeadline`, `travelerFits[]`, `media[].slot='editorial'`, `curatorNote`) |
| Last Updated | 2026-12-06 |


### ACC-WEB-07

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-07 |
| Owner | WEB_AGENT |
| Objective | Triển khai PA3 — Signature Experience & Facilities (Hybrid) cho Section 03 trên Shared Accommodation Customer Renderer |
| Status | REVIEW · `READY_FOR_OWNER_UI_UX_REVIEW` |
| Write Scope | `apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.{jsx,css}`, [Báo cáo ACC-WEB-07](../docs/reports/web/ACC-WEB-07_SIGNATURE-EXPERIENCE-FACILITIES_REPORT.md), `audit-evidence/acc-web-07/` |
| Shared Resources | Chỉ chỉnh Section 03; bảo vệ Section 01, 02, 04–08, Private Tour, Backend/API/DB/Contracts |
| Dependencies | `ACC-WEB-06` (PA1 Luxury Editorial) |
| Blockers | Handoff cho `ADMIN_LEAD`: xuất `amenities[].icon` và bổ sung `amenities[].mediaId` trong DTO |
| Last Updated | 2026-12-06 |


### ACC-WEB-08

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-08 |
| Owner | WEB_AGENT |
| Objective | Triển khai PA3 — Signature Stay Explorer cho Section 04 Accommodation PDP (compact visual category nav, full-width room cards KRW-first, slide-over Room Detail Drawer & on-demand Stay Config) |
| Status | IN_PROGRESS · `PARTIAL_MEDIA_COMPLETION` (`18/22` phòng có ảnh · `4/22` Suite chờ Hyatt Media Kit) |
| Write Scope | `apps/web/src/features/commerce/product-detail/accommodation/AccommodationExperience.{jsx,css}`, `accommodationDataAdapter.js`, [Báo cáo ACC-WEB-08](../docs/reports/web/ACC-WEB-08_SIGNATURE-STAY-EXPLORER_REPORT.md), `audit-evidence/acc-web-08/` (và full-stack Admin/API/Contract khi không xung đột file đang mở của `ADMIN_AGENT`) |
| Shared Resources | Bảo vệ ACC-WEB-03/04/05/06/07, Private Tour, Shared Commerce và `DATA-UNIFICATION-01`; phối hợp `ADMIN_AGENT` trước khi ghi vào file Reference Price đang mở trên working tree |
| Dependencies | `ACC-WEB-07` |
| Blockers | 4 Suite đặc thù (`AUD-FSG`, `AUD-FSO`, `AUD-ES2`, `AUD-PS`) chờ Hyatt Media Kit (PO-D08). Theo PO Directive 2026-12-06, các dependency tính năng Admin/API/DB/Contract (bao gồm `capacityVerified` và tích hợp `referencePrice`) thuộc quyền tự quyết kỹ thuật của `WEB_LEAD / WEB_AGENT`. |
| Reference Price dependency | **READY_FOR_WEB_INTEGRATION**. Room Manager, JSONB validation/persistence, Admin DTO và Protected Preview DTO đã verify. WEB_LEAD/WEB_AGENT tiếp nhận integration và mọi follow-up tính năng theo chỉ đạo Owner. [Contract và fixture](../packages/contracts/accommodation/v1/FIELD_MAPPING.md#reference-price--acc-web-08) · [Handoff và demo](HANDOFF.md#acc-web-08--section-04-signature-stay-explorer-pa3). |
| Last Updated | 2026-12-06 |


### ACC-WEB-09

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-09 |
| Owner | WEB_AGENT (Full Development Ownership) |
| Objective | Triển khai PA1 — Section 05: Minimal Location & Connectivity (Desktop 40%/60%, MapLibre 2D, dữ liệu địa chỉ/tọa độ/địa điểm lân cận từ Admin/API, chuyển check-in/out sang Section 06, hỗ trợ KO/VI) |
| Status | REVIEW (`READY_FOR_OWNER_ACCEPTANCE`) |
| Write Scope | `packages/contracts/accommodation/v1/customer.d.ts`, `apps/api/src/modules/admin/{accommodation.ts,catalog-drafts.ts}`, `apps/api/tests/unit/accommodation.test.ts`, `apps/admin/src/features/products/accommodation/{AccommodationModules.tsx,AccommodationWorkspace.tsx,AccommodationWorkspace.module.css}`, `apps/web/src/features/commerce/product-detail/accommodation/{AccommodationLocationMap.jsx,AccommodationExperience.jsx,AccommodationExperience.css,accommodationDataAdapter.js}`, [Báo cáo ACC-WEB-09](../docs/reports/web/ACC-WEB-09_MINIMAL-LOCATION-CONNECTIVITY_REPORT.md), `audit-evidence/acc-web-09/` |
| Shared Resources | Bảo vệ Section 01–04, Shared Commerce, Reference Price và active ownership `DATA-UNIFICATION-01` (0 SQL migration mới); Hyatt giữ `Draft/Closed` (`rev #50`) |
| Dependencies | `ACC-WEB-08`, `maplibre-gl` hiện có |
| Blockers | Không ghi nhận (`Wave 02 LOCKED · Production NO-GO`) |
| Last Updated | 2026-12-06 |


### ACC-WEB-09

| Trường | Giá trị |
|---|---|
| Task ID | ACC-WEB-09 |
| Owner | WEB_AGENT |
| Objective | Triển khai PA1 — Section 05 Minimal Location & Connectivity (40/60 info + MapLibre 2D, dữ liệu động từ Admin/API gồm tọa độ, địa chỉ KO/VI và địa điểm lân cận, chuyển giờ check-in/out sang Section 06) |
| Status | REVIEW · `READY_FOR_OWNER_UI_UX_REVIEW` |
| Write Scope | `apps/api/src/modules/admin/{accommodation.ts,catalog-drafts.ts}`, `apps/api/tests/unit/accommodation.test.ts`, `apps/admin/src/features/products/accommodation/{AccommodationModules.tsx,AccommodationWorkspace.tsx,AccommodationWorkspace.module.css}`, `apps/web/src/features/commerce/product-detail/accommodation/{AccommodationLocationMap.jsx,AccommodationExperience.jsx,AccommodationExperience.css,accommodationDataAdapter.js}`, [Báo cáo ACC-WEB-09](../docs/reports/web/ACC-WEB-09_MINIMAL-LOCATION-CONNECTIVITY_REPORT.md), `audit-evidence/acc-web-09/` |
| Shared Resources | Bảo vệ Section 01–04, Private Tour, Shared Commerce và `DATA-UNIFICATION-01`; không mở Wave 02 hoặc deploy Production |
| Dependencies | `ACC-WEB-08`, Full Development Ownership (PO Directive 2026-12-06) |
| Blockers | Không có — chờ Product Owner nghiệm thu UI/UX |
| Last Updated | 2026-12-06 |

### DANANG_CATALOG_DEMO_DATA

| Trường | Giá trị |
|---|---|
| Owner | WEB_AGENT |
| Objective | Nhập 42 sản phẩm đã được PO duyệt và nghiệm thu demo Đà Nẵng cô lập |
| Status | DONE · `DANANG_DEMO_DATA_IMPLEMENTED_AND_VERIFIED` |
| Write Scope | Hai module Shared API, SQL đúng phạm vi Catalog, tích hợp preview Customer tại 3443 và metadata release/handoff tương ứng. |
| Shared Resources | Giữ một entry point 3443, Shared Catalog và Shared Media hiện hành. Giữ nguyên G4 và các migration nghiệp vụ ngoài task. |
| Evidence | [Xác minh runtime và kế hoạch nhập](../docs/reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md#runtime-correction-và-kế-hoạch-nhập-shared-catalog) · [URL nghiệm thu](https://localhost:3443/destinations/da-nang). |
| Dependencies | Đã xác minh phiên Admin Chrome 3443, actor upload/audit và nghiệm thu KO/VI. G4 giữ LOCKED. |
| Last Updated | 2026-12-08 |

### DANANG_DEMO_MEDIA_QUALITY

| Trường | Giá trị |
|---|---|
| Owner | WEB_AGENT |
| Objective | Rà soát và nâng cấp cover cho bộ 42 sản phẩm Đà Nẵng |
| Status | REVIEW · 39 cover đã cập nhật, 1 cover đạt giữ nguyên, 2 cover chờ nguồn đủ điều kiện |
| Write Scope | Cover và liên kết ảnh minh họa của phạm vi đã kiểm. Manifest nguồn, ảnh và bằng chứng trong báo cáo Đà Nẵng hiện có. |
| Shared Resources | Shared Catalog, Shared Media, phiên Admin 3443. Bảo toàn Hyatt, gallery nghiệp vụ và G4. |
| Evidence | [Báo cáo chất lượng media](../docs/reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md#media-quality-improvement). Chrome 3443 và Public Catalog đã xác minh. |
| Last Updated | 2026-12-08 |

### PROD-DEMO-DATA

| Trường | Giá trị |
|---|---|
| Owner | WEB_AGENT |
| Objective | Xuất bản Catalog demo đã duyệt dưới Published / Sales Closed |
| Status | REVIEW_WITH_LIMITATIONS · 28 demo Published/Sales Closed, 41/42 công khai. Một Draft/Closed còn thiếu ảnh đủ quyền. |
| Write Scope | WEB_AGENT phụ trách projection công khai có phê duyệt, migration 030, API Catalog, adapter Customer, PDP và thực hiện batch UUID sau khi đủ điều kiện. |
| Shared Resources | Shared Catalog, Shared Media, Protected Preview 3443 và Public Production. Giữ Business Launch NO-GO. |
| Evidence | [Báo cáo 42 hồ sơ và 10 điểm đến](../docs/reports/shared/PROD-DEMO-DATA_CATALOG-PUBLICATION_REPORT.md) |
| Last Updated | 2026-12-08 |

### PRODUCTION_FULL_PROJECT_SYNC

| Trường | Giá trị |
|---|---|
| Owner | WEB_AGENT |
| Objective | Release đồng bộ Customer, Admin, API và Contracts với Business Launch NO-GO |
| Status | REVIEW · PRODUCTION_RELEASE_READY_FOR_OWNER_REVIEW · Business Launch NO-GO |
| Write Scope | Bản release đã nghiệm thu, migration 028/029 có backup, báo cáo và hồ sơ handoff |
| Shared Resources | Shared API, PostgreSQL canonical, Shared Media, 3443, production pointers và rollback hiện có. Bảo toàn ViVu, G4 và dữ liệu nghiệp vụ. |
| Dependencies | Release `c7063e8`, migration 028/029 và smoke Production đã xác minh. [Báo cáo](../docs/reports/shared/PROD-FULL-SYNC_RELEASE_REPORT.md). |
| Last Updated | 2026-12-08 |


### WEB-UX-04

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-04 |
| Owner | WEB_AGENT |
| Objective | Thiết kế lại section `#daily-tours` trên `/destinations/da-nang` thành PA1 Experience Collection (Luxury Editorial, 5 bộ lọc, adaptive layout, KO/VI) và sửa mapping Shared Catalog tách eSIM & Fast Track về Travel Essentials (`#essentials`) |
| Status | REVIEW · `READY_FOR_OWNER_REVIEW` |
| Write Scope | `apps/web/src/features/destinations/components/DaNang/Commerce/{catalogApiAdapter.js,DaNangDailyTours.jsx,DaNangDailyTours.css}`, [Báo cáo WEB-UX-04](../docs/reports/web/WEB-UX-04_EXPERIENCE-COLLECTION_REPORT.md), `audit-evidence/web-ux-04/` |
| Shared Resources | Bảo toàn Section 01–05 & 07 (`ACC-WEB-10`, `WEB-PERF-01`, `WEB-UX-02`, `WEB-UX-03`), Backend, Database, Contracts và `DATA-UNIFICATION-01` |
| Dependencies | `WEB-UX-02`, `WEB-UX-03`, Shared Catalog API |
| Blockers | Không ghi nhận (`Wave 02 LOCKED · Production NO-GO`) |
| Last Updated | 2026-12-08 |


### WEB-UX-05

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-05 |
| Owner | WEB_AGENT |
| Objective | Thiết kế lại section `#vouchers` trên `/destinations/da-nang` thành PA3 Travel Lifestyle Explorer (Luxury Editorial 55/45, 3 tab Vé tham quan / Ẩm thực / Spa & Wellness, animation chuyển tab mượt, loại bỏ `LUXURY_RESORT`, nối Marketplace & Shared Consultation, KO/VI) |
| Status | REVIEW · `READY_FOR_OWNER_REVIEW` |
| Write Scope | `apps/web/src/features/destinations/components/DaNang/Commerce/{catalogApiAdapter.js,DaNangVouchers.jsx,DaNangVouchers.css}`, [Báo cáo WEB-UX-05](../docs/reports/web/WEB-UX-05_TRAVEL-LIFESTYLE-EXPLORER_REPORT.md), `audit-evidence/web-ux-05/` |
| Shared Resources | Bảo toàn toàn bộ các section đã nghiệm thu (`ACC-WEB-10`, `WEB-PERF-01`, `WEB-UX-02`–`04`), Shared Commerce, Backend, Database, Contracts và `DATA-UNIFICATION-01` |
| Dependencies | `WEB-UX-02`, `WEB-UX-04`, Shared Catalog API |
| Blockers | Không ghi nhận (`Wave 02 LOCKED · Production NO-GO`) |
| Last Updated | 2026-12-08 |


### WEB-UX-02

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-02 |
| Owner | WEB_AGENT |
| Objective | Responsive Viewport Optimization, Adaptive Product Layout và Global Scroll Hold Experience (4 giai đoạn Entrance → Content Reveal → Reading Hold → Smooth Exit, không chồng pin, adaptive Desktop/Tablet/Mobile) trên `/destinations/da-nang` |
| Status | REVIEW · `READY_FOR_OWNER_REVIEW` |
| Write Scope | `apps/web/src/features/destinations/components/DaNang/{ScrollHoldSection.jsx,ScrollHoldSection.css,DaNangExperiencePage.jsx}`, `apps/web/src/features/destinations/components/{Accommodation3D,AirplanePortal,FlyThrough}/`, [Báo cáo WEB-UX-02](../docs/reports/web/WEB-UX-02_RESPONSIVE-VIEWPORT-SCROLL-HOLD_REPORT.md), `audit-evidence/web-ux-02/` |
| Shared Resources | Bảo toàn `WEB-PERF-01`, `WEB-UX-03/04/05`, Shared Commerce, Backend, Database, Contracts và `DATA-UNIFICATION-01` |
| Dependencies | `WEB-PERF-01`, `WEB-UX-03`, `WEB-UX-04`, `WEB-UX-05` |
| Blockers | Không ghi nhận (`Wave 02 LOCKED · Production NO-GO`) |
| Last Updated | 2026-12-08 |


### WEB-UX-06

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-06 |
| Owner | WEB_AGENT |
| Objective | Nâng cấp section `#essentials` trên `/destinations/da-nang` với Scroll-driven Sequential Reveal + Reading Hold (`100vh` Desktop / `58vh` Tablet / native scroll Mobile), thứ tự hành trình Fast Track → Xe riêng → eSIM → Hướng dẫn viên, 4 icon duotone Navy & Champagne Gold riêng, KO/VI |
| Status | REVIEW · `READY_FOR_OWNER_REVIEW` |
| Write Scope | `apps/web/src/features/destinations/components/DaNang/Commerce/{DaNangEssentials.jsx,DaNangEssentials.css}`, `apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx` (gỡ double-pin), [Báo cáo WEB-UX-06](../docs/reports/web/WEB-UX-06_TRAVEL-ESSENTIALS-SCROLL-REVEAL_REPORT.md), `audit-evidence/web-ux-06/` |
| Shared Resources | Đồng bộ `WEB-UX-02` Global Scroll Hold (0 chồng pin); bảo toàn `WEB-PERF-01`, `WEB-UX-03/04/05`, Backend, Database, Contracts và `DATA-UNIFICATION-01` |
| Dependencies | `WEB-UX-02`, `WEB-UX-04` (mapping eSIM & Fast Track về Travel Essentials) |
| Blockers | Không ghi nhận (`Wave 02 LOCKED · Production NO-GO`) |
| Last Updated | 2026-12-08 |


### WEB-UX-07

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-07 |
| Owner | WEB_AGENT |
| Objective | Thiết kế lại Interactive Trip Designer (`TripBuilderMorph`) theo PA1 Compact Trip Designer 4 bước (Thông tin → Dịch vụ → Trải nghiệm → Xác nhận), bố cục Desktop 60/40 với Sticky Summary Navy & Champagne Gold, không tự gán dịch vụ, đồng bộ `My Trip` & Shared Consultation System, cuộn tự nhiên không pin |
| Status | REVIEW · `READY_FOR_OWNER_REVIEW` |
| Write Scope | `apps/web/src/features/destinations/context/TripBuilderContext.jsx`, `apps/web/src/features/destinations/components/TripBuilderMorph/{TripBuilderMorph.jsx,TripBuilderMorph.css}`, `apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx`, [Báo cáo WEB-UX-07](../docs/reports/web/WEB-UX-07_COMPACT-TRIP-DESIGNER_REPORT.md), `audit-evidence/web-ux-07/` |
| Shared Resources | Bảo toàn Shared Commerce, `My Trip`, Shared Consultation System, `WEB-UX-02`–`06` và `DATA-UNIFICATION-01` |
| Dependencies | `WEB-UX-02`, `WEB-UX-03` (Discovery Atlas sync), `My Trip` store |
| Blockers | Không ghi nhận (`Wave 02 LOCKED · Production NO-GO`) |
| Last Updated | 2026-12-08 |


### WEB-UX-08

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-08 |
| Owner | WEB_AGENT |
| Objective | Đồng bộ Footer trang `/destinations/da-nang` bằng Shared Footer gốc của Homepage (`components/layout/Footer/Footer.jsx`, giữ nguyên 100% thiết kế/nội dung/KO-VI, bảo toàn Brand Closing Screen phía trên) |
| Status | REVIEW · `READY_FOR_OWNER_REVIEW` |
| Write Scope | `apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx`, `audit-evidence/web-ux-08/` (`DestinationFooter` được giữ lại vì `HanoiExperiencePage.jsx` vẫn đang sử dụng) |
| Shared Resources | Không sửa `Footer.jsx/.css` của Homepage; bảo toàn Brand Closing Screen, Trip Builder, GSAP/Lenis và `DATA-UNIFICATION-01` |
| Dependencies | `WEB-FIX` (Restore Brand Closing Screen) |
| Blockers | Không ghi nhận (`Wave 02 LOCKED · Production NO-GO`) |
| Last Updated | 2026-12-08 |


### WEB-UX-09

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-09 |
| Owner | WEB_AGENT |
| Objective | PA1 Da Nang Destination Experience Separation: tách `/destinations/da-nang` (Discovery) và `/destinations/da-nang/itinerary` (Itinerary & Commerce), chuẩn hóa Shared Destination Navbar theo route, lazy-load độc lập, cleanup GSAP/Lenis/WebGL, bảo toàn My Trip, Shared Commerce, Consultation V2 và Brand Closing Screen |
| Status | REVIEW · `READY_FOR_OWNER_REVIEW` |
| Write Scope | `apps/web/src/App.jsx`, `apps/web/src/features/destinations/DestinationPage.jsx`, `apps/web/src/features/destinations/data/{destinationNav.config.js,destinationRoutes.config.js,destinationRoutes.test.js}`, `apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.{jsx,css}`, `apps/web/src/features/destinations/components/DaNang/`, `apps/web/src/features/destinations/components/{AirplanePortal/AirplanePortalScene.jsx,CinematicEnding/CinematicEndingScene.jsx}`, `apps/web/src/context/ConsultationContext.jsx`, `apps/web/src/services/consultationIntake.js`, `apps/web/src/components/layout/{FloatingActions/FloatingActions.jsx,MegaMenu/MegaMenu.jsx}`, `apps/web/src/pages/Home/sections/ProductCollection/productCategories.js`, `apps/web/src/hooks/useNavbarScroll.js`, `audit-evidence/web-ux-09/` |
| Shared Resources | Bảo toàn MT-03, Shared Commerce, `DATA-UNIFICATION-01`, Shared Footer, Hanoi Experience Page, `apps/api/`, `apps/admin/`, `packages/contracts/` và toàn bộ Stage Gates (`Wave 02 LOCKED · Production NO-GO`) |
| Dependencies | `WEB-UX-02`–`08`, `MT-03`, Shared Catalog API & Protected Preview (`https://localhost:3443/`) |
| Blockers | Không ghi nhận |
| Last Updated | 2026-12-12 |


### WEB-UX-10

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-10 |
| Owner | WEB_AGENT |
| Objective | V2 PA4 — Signature Immersive Storytelling cho Screen 02 (`#discover`) trên `/destinations/da-nang`: 5 phân cảnh liên tục (First Impression depth masking, Why Da Nang? 3-layer asymmetric collage, Designed for Your Holiday 4 khung đứng tương tác, The Beauty of Central Vietnam cuộn ngang 4 điểm đến, Travel at a Glance nền trắng ngà + 6 Signature SVG Icons), master timeline 980vh (60% reading hold mỗi phân cảnh), quick scene nav + Skip, Korean-first & VI, Desktop/Laptop/Tablet/Mobile & reduced-motion |
| Status | REVIEW · `READY_FOR_OWNER_UI_UX_REVIEW` |
| Write Scope | `apps/web/src/features/destinations/components/DaNang/DestinationFilm/`, `apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx`, `apps/web/public/assets/destinations/da-nang/film/`, `docs/reports/web/WEB-UX-10_SIGNATURE-DESTINATION-FILM_REPORT.md`, `audit-evidence/web-ux-10/` |
| Shared Resources | Bảo toàn Screen 01 (`AirplanePortalScene`), Shared Destination Navbar, Screen 03+ (`Interactive3DMap`, `CulinaryFilmScene`, `CinematicEndingScene`, `SharedFooter`), `/destinations/da-nang/itinerary`, My Trip, Shared Commerce, Hanoi và `DATA-UNIFICATION-01` |
| Dependencies | `WEB-UX-09` (Discovery route separation) |
| Blockers | Không ghi nhận (`Wave 02 LOCKED · Production NO-GO`; chưa triển khai Screen 03) |
| Last Updated | 2026-12-12 |

### MT-04

| Field | Value |
|---|---|
| Owner | WEB_AGENT |
| Objective | Premium My Trip presentation and localhost verification |
| Status | REVIEW · MT04_UIUX_READY_FOR_OWNER_REVIEW |
| Write Scope | MyTrip.jsx, myTrip.css, MT-04 evidence and web report, Project Status and Documentation Index |
| Shared Resources | Existing protected localhost runtime and public catalog, read-only |
| Dependencies | MT-03 |
| Last Updated | 2026-12-12 |

### AUTH-01

| Field | Value |
|---|---|
| Owner | WEB_AGENT |
| Objective | Refine customer authentication UI, isolate review fixtures and enforce verified states |
| Status | REVIEW · AUTH01_UI_REFINED_READY_FOR_OWNER_REVIEW |
| Write Scope | Customer account feature, Customer App provider, shared Customer Header and DestinationHeader account slot, report and Playwright evidence |
| Shared Resources | WEB-UX-09 is in review. Amend only provider mount and account control insertion points. WEB-UX-10 active film scope is separate. |
| Dependencies | Existing KO/VI context and protected localhost runtime |
| Last Updated | 2026-12-12 |

### NAVBAR-01

| Field | Value |
|---|---|
| Owner | WEB_AGENT |
| Objective | Refine Shared Customer Navbar layout and disclosures, verify KO/VI and responsive in browser |
| Status | REVIEW · NAVBAR01_READY_FOR_OWNER_REVIEW |
| Write Scope | Shared Header and mobile navigation presentation, Navbar-only My Trip and account adapters/styles, report and Playwright evidence |
| Shared Resources | AUTH-01 and MT-04 are in review. WEB-UX-10 active film scope is separate. Existing protected localhost runtime. |
| Dependencies | Shared Customer Header, AUTH-01, MT-04 |
| Last Updated | 2026-12-12 |

### AUTH-01B

| Field | Value |
|---|---|
| Owner | WEB_AGENT |
| Objective | Complete Customer and Admin account UI, adapter boundaries and isolated browser verification |
| Status | ACCEPTED · AUTH-01 and AUTH-01B UI FREEZE |
| Write Scope | Customer account feature and entry links; Admin customers feature, route/navigation and CRM link slot; docs and task evidence |
| Shared Resources | AUTH-01, NAVBAR-01 and destination film are in review. Active accommodation files, Shared Database, auth guard and My Trip store stay outside write scope. |
| Last Updated | 2026-12-12 |


### WEB-UX-11

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-11 |
| Owner | WEB_AGENT |
| Objective | PA4 + V2 — Screen 03 Signature Climate Explorer (`#climate`) trên `/destinations/da-nang`: 4 phân cảnh (`760vh`, 60%+ reading/interaction hold), dữ liệu khí hậu 12 tháng chính thức WMO 1991–2020 tách riêng dùng chung cho 10 điểm đến, bố cục 58/42 kèm hiệu ứng thời tiết động 2D Canvas tự nhiên + biểu đồ khí hậu tương tác toàn chiều rộng + Interactive 12-Month Timeline, 6 thẻ hình ảnh chủ đề mùa (`3×2`) kèm dải tháng Champagne nối liền, Travel Tips 38/62 với Premium Accordion & Custom Month Selector `4×3`, KO/VI, 6 viewport & reduced-motion |
| Status | DONE · `OWNER_APPROVED` |
| Write Scope | `apps/web/src/features/destinations/data/climate/da-nang.climate.js`, `apps/web/src/features/destinations/components/ClimateExplorer/`, `apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx`, `docs/reports/web/WEB-UX-11_SIGNATURE-CLIMATE-EXPLORER_REPORT.md` (đã đóng task, không ghi tiếp) |
| Shared Resources | Bảo toàn Screen 01 (`AirplanePortalScene`), Screen 02 (`DaNangDestinationFilm`), Navbar, Footer, Discovery Atlas (`#attractions`), `/destinations/da-nang/itinerary`, My Trip, Shared Commerce, Hanoi và `DATA-UNIFICATION-01` |
| Dependencies | `WEB-UX-09`, `WEB-UX-10` |
| Blockers | Đã đóng task (`OWNER_APPROVED` cho V2 ngày 2026-12-12); chuyển sang chuẩn bị thiết kế Screen 04 |
| Last Updated | 2026-12-12 |

### AUTH-02/03/04

| Field | Value |
|---|---|
| Owner | WEB_AGENT |
| Objective | Integrate customer account backend and frozen AUTH-01/01B UI |
| Status | REVIEW · CUSTOMER_ACCOUNT_SYSTEM_READY_FOR_OWNER_REVIEW · isolated only · external email, Kakao and live gates pending |
| Write Scope | New customer API and migration 031, authorized integration points in Customer, Admin and Consultation, existing reports |
| Shared Resources | New product migration only. Existing release candidate, canonical Shared Database, media and protected launcher remain outside test and write scope. |
| Last Updated | 2026-12-12 |


### WEB-UX-12

| Trường | Giá trị |
|---|---|
| Task ID | WEB-UX-12 |
| Owner | WEB_AGENT |
| Objective | PA4 + Scene 01 (`OWNER_APPROVED`, frozen) + **Scene 02 V3 Cinematic Nature Selector & Sequential Scroll + Click Experience** (`2760vh` desktop / `1720vh` tablet / natural flow 6-topic mobile & reduced-motion, `refreshPriority: -3` sau `#climate`, Bottom Quick Nav 3 Scene SVG Icons giữ nguyên) — Screen 04 Signature Nature & Landscapes ("The Elements of Da Nang", `#nature`) trên `/destinations/da-nang`: Tích hợp 6 cover nghệ thuật mới (`covers/*.webp`) tách biệt khỏi 33 ảnh Wikimedia nội dung gốc (`discoverMore` 4 ảnh/chủ đề + State B interaction bảo toàn 100%), cuộn tuần tự 6 chủ đề (`Biển → Rừng → Núi → Hang động → Sông → Suối thác`) kết hợp click nhảy trực tiếp (`natureScrollNav.js`), 5 chuyển cảnh môi trường riêng, Vertical Photo Navigation có thanh progress active & Explored State thực chất, KO/VI & resize preservation. |
| Status | REVIEW · `WEB-UX-12_INTERACTION_MEDIA_12_OF_12_VERIFIED` |
| Write Scope | `apps/web/src/features/destinations/data/nature/`, `apps/web/src/features/destinations/components/NatureLandscapes/`, `apps/web/public/assets/destinations/da-nang/nature/`, `apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx`, `apps/web/src/features/destinations/data/destinationRoutes.config.js`, `apps/web/src/features/destinations/data/destinationRoutes.test.js`, `docs/reports/web/WEB-UX-12_SIGNATURE-NATURE-LANDSCAPES_REPORT.md` |
| Shared Resources | Bảo toàn Screen 01–03, Screen 05+, `Interactive3DMap` (giữ nguyên cho Hà Nội), Itinerary & Commerce, My Trip, Trip Builder, Consultation, Backend/API/DB và công việc của Agent khác |
| Dependencies | `WEB-UX-09`, `WEB-UX-10`, `WEB-UX-11` (`OWNER_APPROVED`) |
| Blockers | Không ghi nhận (`Wave 02 LOCKED · Production NO-GO`) |
| Last Updated | 2026-12-13 |
