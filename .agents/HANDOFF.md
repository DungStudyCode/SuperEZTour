# Handoff

### WEB_AGENT → PRODUCT_OWNER · PRODUCTION-STABILIZATION-01 · 2026-12-28

**PRODUCTION_DEPLOYED_WITH_LIMITATIONS** · [Báo cáo và giới hạn](../docs/reports/shared/PRODUCTION-STABILIZATION-01_RELEASE_REPORT.md). All 42b30fc, script quyền c9edf61, canonical 053. Web có release riêng sau All. Giữ cờ giao dịch tắt. Theo dõi gián đoạn DB và hiệu năng Marketplace.

### WEB_AGENT → PRODUCT_OWNER · CONSULTATION-04 · QA cô lập

Đã kiểm tra SSE, khôi phục tin, chuyển tài khoản, CRM KO/VI, tài chính và tải Docker. Đã dừng QA, chưa chứng nhận Production. Xem [báo cáo tổng hợp](../docs/reports/shared/BOOKING-01_SERVICE-CONFIRMATION_REPORT.md).

### WEB_AGENT → PRODUCT_OWNER · CONSULTATION-E2E-FINAL · PARTIALLY_VERIFIED

12 luồng Chrome đến COMPLETE, thêm kiểm tra retry, Notification, thay dịch vụ, grants và rollback 051–053. Đã dừng QA. Chưa có demo Admin CRM và hồ sơ 04 riêng. Xem [báo cáo tổng hợp](../docs/reports/shared/BOOKING-01_SERVICE-CONFIRMATION_REPORT.md). Không deploy.

### WEB_AGENT → PRODUCT_OWNER / ADMIN_AGENT · WEB-RELEASE-03 · 2026-12-26T22:50:00+07:00

- **Trạng thái:** **`WEB_RELEASE_03_READY_FOR_OWNER_CROSS_DEVICE_REVIEW`** (chờ Product Owner nghiệm thu trước khi bàn giao `ADMIN_AGENT` deploy Production).
- **Báo cáo đầy đủ:** [WEB-RELEASE-03_CROSS-DEVICE-UX-OPTIMIZATION_REPORT.md](../docs/reports/web/WEB-RELEASE-03_CROSS-DEVICE-UX-OPTIMIZATION_REPORT.md)
- **Tóm tắt chính:**
  - **17 viewport (`2560×1440` → `320×568`) × 5 tuyến × `KO`/`VI` (`170` tổ hợp):** `0` overflow, `0` broken images, `header320` (`dn`, `pq`, `pq_it`) `toggleRight: 314px <= 320px`, `toggleClipped: false`.
  - **Sửa 6 lỗi mobile & GPU thực tế + gỡ badge card giá PDP:** (1) `AirplanePortalScene.css` hết vòng oval đôi & lệch phải `320×568`; (2) `DestinationHeader.css` hết cắt hamburger `320×568` & nền hộp tối My Trip KO `390×844`; (3) `LivingIslandMap.css` gỡ `position: fixed; top: 138px` của nút thoát đè subtitle & mở rộng padding phải dock đáy; (4) `SignatureCulinaryJourney.css` sửa overlap tiêu đề/thumbnail trên ảnh mobile; (5) `PhuQuocLivingIslandScene.css` nâng scroll cue lên trên safe-area `64px`; (6) `PhuQuocIntoTheBlueScene.css` tăng tương phản eyebrow & `SignatureNatureLandscapes.css` hạ `18` lớp `backdrop-filter: blur(12–14px)` → `blur(6px)`; (7) gỡ `EZ COMFORT/PREMIUM/SIGNATURE` khỏi card đặt/tính giá ở `PrivateTourPricingPanel.jsx` & `Honeymoon.jsx`.
  - **Tests / Build / Ổn định:** **`200/200`** unit tests (`582ms`), **`42/42`** `test:perf` (`358ms`), dual builds `false`/`true` (`5.53s`/`5.54s`) `PASS`, 5 vòng SPA stability (`10.61 MB` kết vòng, `pins: 0`, `errors: []`).
  - **Evidence Before/After (ngoài repo):** `C:\Users\DUNG\.gemini\antigravity\brain\a1d1291d-37bc-4ea6-928f-9a26b24ca806\wr03_evidence\` (đã xóa script runner tạm).
  - **Lưu ý còn mở:** Xung đột `LanguageSelector.jsx` nút `KRW`/`VND` (`5073a26`) chờ Owner chốt; thiết bị vật lý iOS/Android `NOT TESTED`. Không tự commit/push/deploy.

### WEB_AGENT → ADMIN_AGENT · WEB-RELEASE-02 · 2026-12-26T22:20:00+07:00

- **Trạng thái release candidate:** **`WEB_RELEASE_02_READY_FOR_ADMIN_DEPLOY`**
- **Trạng thái xuất bản Blog:** **`SEPARATED_DRAFT_ONLY`** (`24` Đà Nẵng + `24` Phú Quốc trong `apps/api/data/blog/`, DB `PUBLISHED = 0`, đã xác minh build production không rò rỉ banner `"Bản duyệt nội dung · Chưa xuất bản"`).
- **Branch / Commit nền:** `main` · **`2f9b9b197c008e4a426a57cee72270b82e9f8bda`** (đồng bộ `origin/main`).
- **Báo cáo đầy đủ:** [WEB-RELEASE-02_DANANG-PHUQUOC_FINAL-QA.md](../docs/reports/web/WEB-RELEASE-02_DANANG-PHUQUOC_FINAL-QA.md)
- **Tóm tắt kiểm chứng:**
  - **Chrome thật + Production bundle (`apps/web/dist`):** Đà Nẵng (7 Screens) + Phú Quốc (SC01–SC07 + đủ 6 world gồm `HonThomWorld` V2 `12 scenes` + `#hon-thom` return cleanup) + Service Discovery (`18` Đà Nẵng / `26` Phú Quốc live products) + Card V2.1 + PDP (`DN-HOIAN-BANA-5D4N`) + My Trip → `0` pageerror, `0` broken images, `26/26` viewport matrix (`3840×2160`→`360×800` × 2 điểm đến) `overflowX: 0`, `prefers-reduced-motion` `0px`, WebGL-disabled `0` lỗi.
  - **Lỗi đã sửa & xác minh lại:** (1) **P1** `SignatureClimateExplorer.css` thiếu `@media (max-width: 900px)` cho `.sce-stage` gây ép 2 cột trên mobile `390×844` (đã sửa, `photoW/accW: 362px`, `overflowX: 0` cả Đà Nẵng & Phú Quốc). (2) `HonThomWorld.jsx` bổ sung `data-world-id="hon-thom"`. (3) `NorthernIslandWorld.css` tăng tương phản scrubber `Grand World`. (4) `apps/web/package.json` sửa `test:perf` trỏ đúng `livingIslandExpansion.test.js`.
  - **Tests / Lint / Build / Typecheck:** **`200/200`** web unit tests, **`42/42`** `test:perf`, `ESLint 0` lỗi, **`API_TSC=0`**, **`ADMIN_TSC=0`**, dual build `@superez/web` (`false` & `true`, `11.13s`) đều **`PASS`**.
  - **Media & Case-sensitivity:** Đà Nẵng `118` file (`32.31 MB`), Phú Quốc `440` file (`73.27 MB`, gồm `39` WebP Hòn Thơm), `0` zero-byte, `0` duplicate SHA-256, `0` missing refs, `0` Linux case-sensitivity issue.
  - **Ghi nhận cần Owner chốt (không chặn deploy kỹ thuật):** `LanguageSelector.jsx` (dòng 188) hiện còn 2 nút `KRW`/`VND` từ commit `5073a26` đang chạy trên `origin/main` & Production — xung đột với yêu cầu `WEB-GLOBAL — UNIFIED LANGUAGE & AUTOMATIC CURRENCY`. Chưa tự revert `5073a26`.
  - **Dọn dẹp:** Đã xóa toàn bộ scratch QA tạm (`wr02`). Chưa kiểm thử thiết bị vật lý iOS/Android.
  - **Khóa source:** **Đã dừng chỉnh sửa source.** Không tự commit, push hoặc deploy Production.

### WEB_AGENT → ADMIN_AGENT · WEB-RELEASE-01 · 2026-12-21T22:34:00+07:00

- **Trạng thái source bàn giao:** **`WEB_RELEASE_READY_FOR_ADMIN_DEPLOY`** (thay thế trạng thái `WEB_RELEASE_BLOCKED` lúc `22:08` sau khi đã hoàn tất full audit, build, 302/302 tests, Chrome preview và báo cáo bàn giao).
- **Trạng thái xuất bản Blog:** **`SEPARATED_DRAFT_ONLY`** (`24` bài Phú Quốc + `24` bài Đà Nẵng đã xác minh import idempotent trên PostgreSQL 17 cô lập ở trạng thái `DRAFT`, `publishedAt: null`; không tự import/publish trên Production).
- **Thời gian hoàn thành:** `2026-12-21T22:34:00+07:00`
- **Branch / Commit nền:** `main` · **`2f9b9b197c008e4a426a57cee72270b82e9f8bda`** (đồng bộ `origin/main`).
- **Báo cáo bàn giao chính:** [WEB-RELEASE-01_PREPRODUCTION_HANDOFF.md](../docs/reports/web/WEB-RELEASE-01_PREPRODUCTION_HANDOFF.md) (kèm SHA-256 manifest đầy đủ của cả 43 file cần commit).
- **Tóm tắt kiểm chứng trên working tree (gồm cả 43 file chưa commit):**
  - **Tests:** **`302/302 PASS`** (`@superez/web` `197/197` gồm `GOV-01..12`, `PQ-BLOG-01..03`, Card V2.1, Phú Quốc 11 suite; `@superez/api` `71/71`; `@superez/admin` `34/34`).
  - **ESLint:** `0` lỗi trên 29 file JS/JSX thay đổi/untracked.
  - **Typecheck & Dual Build:** `API_TSC=0`, `ADMIN_TSC=0`, Web build `VITE_MARKETPLACE_ENABLED=true` (`12.91s`) & `false` (`11.40s`) đều `PASS`.
  - **Isolated PostgreSQL 17 Blog Import:** `da-nang-articles.json` (`24`) + `phu-quoc-articles.json` (`24` x2: lần 2 `0` insert / `24` update) → `10` categories, `48` `DRAFT`, `0` `PUBLISHED`, `96` KO/VI translations; `sanitizer` `issues: []`.
  - **Headless Chrome preview (`apps/web/dist`):** 1440×900 & 390×844 trên Home, Đà Nẵng, Hà Nội, Phú Quốc, `#three-islands`, `#south-island`, `#east-island`, `/destinations/phu-quoc/itinerary`, `/destinations/da-nang/itinerary`, Blog Đà Nẵng & Phú Quốc, Marketplace, My Trip → **`hScroll: 0`, `brokenImgs: 0`, `errors: []`, `warnings: []`**.
  - **Dọn dẹp:** Đã xóa `debug.log` và 2 file `.playwright-cli/` cũ; không chạm `.local/data-unification-g1-*` hoặc file của `ADMIN_AGENT`.
- **Phạm vi file để `ADMIN_AGENT` commit (43 file — bắt buộc gồm 2 untracked `HeroCanvas2DStage.jsx` & `SignaturePhotoCanvas2D.jsx`):** xem Mục 1.1 & SHA-256 manifest ở Mục 7 của [WEB-RELEASE-01_PREPRODUCTION_HANDOFF.md](../docs/reports/web/WEB-RELEASE-01_PREPRODUCTION_HANDOFF.md). Loại khỏi release binary `48` mục tài liệu/tooling/IDE local.
- **Khóa source:** **Đã dừng chỉnh sửa source.** Không tự commit, push hoặc deploy trong lượt này.

### WEB_AGENT → ADMIN_AGENT · CARD-V2.1 & PHU-QUOC-MAIN-INTEGRATION · 2026-12-21

Đã hoàn thiện, kiểm chứng sạch trong detached `git worktree`, commit tách biệt và push lên `origin/main` (nền `4831025`, không ghi đè tệp của `ADMIN_AGENT`):

- **Card V2.1 + đồng bộ `productTier` / `propertyType`:** commit **`2c39757`** (`feat(web): integrate Global Shared Product Card V2.1 and tier/propertyType sync`, 18 tệp).
  - Mở khóa xác minh: **`P1-03`**, **`P1-07`**, **`P2-04`**, **`P2-05`**.
  - Bao gồm: `PremiumProductCard.jsx/.css`, `productCardModel.js/.test.js` (kèm test âm tính KO/VI `villa` không tự sinh nhãn `Villa` khi thiếu `propertyType`), `packages/contracts/tier-badge.js` (`!admin` chỉ đọc `productTier`, không gộp `tiers`), `ProductCode.jsx`, `marketplace.test.js`, `GolfExperience.jsx`/`golf.css`, `DestinationCommerceHub.jsx/.css`, `DaNangDailyTours.jsx/.css`, `DaNangPrivatePackages.jsx/.css`, `catalogApiAdapter.js` (`rawDto`), và `invalidateQueries(['catalog-inventory'])` trong `Honeymoon.tsx` & `DailyTour.tsx`.
- **Phú Quốc Discovery + SC05 Island Universe + Cụm 3 đảo:** commit **`bc3ee80`** (`feat(web): integrate Phu Quoc Discovery, SC05 Island Universe and Three Islands cluster`).
  - Mở khóa xác minh: **`P1-11`**.
  - Bao gồm: toàn bộ `apps/web/src/features/destinations/components/PhuQuoc/**` (`PhuQuocCommerceGateway.jsx` + `PhuQuocIslandUniverseScene.jsx` dùng `placement: 'destination'` / `privateTourPlacement: 'destination'`, `ThreeIslandsWorld`, `SouthIslandWorld`, `EastIslandWorld`, `WestCoastWorld`, `NorthernIslandWorld`, `LivingIslandMap`, `data-lenis-prevent`), `PhuQuocCatalog.jsx`, `phu-quoc.config.js`, `phu-quoc.media.js/.test.js`, 341 thay đổi asset dưới `apps/web/public/assets/destinations/phu-quoc/`, `MegaMenu.jsx` (liên kết Phú Quốc), `BrandEnding/*`, `ClimateExplorer/*` và các contract `core/performance/*` được Phú Quốc import trực tiếp.
  - Đã xử lý triệt để cảnh báo React 18 `fetchPriority`: đổi sang `fetchpriority="high"` chữ thường tại `PhuQuocLivingIslandScene.jsx` (dòng 770, 784, 798) và `apps/web/src/core/performance/responsiveMedia.js` (dòng 451) + cập nhật `performanceFoundation.test.js` & `GOV-07` (`performanceGovernance.test.js`).
- **Bằng chứng xác minh:**
  - Clean detached `git worktree` (từ commit gốc): `73/73` unit & governance tests PASS, `@superez/web` dual build (`VITE_MARKETPLACE_ENABLED=false` & `true`) PASS (`11.24s`), `@superez/admin` `tsc --noEmit && vite build` PASS (`11.22s`); sau amend `fetchpriority`, `25/25` perf/governance tests PASS.
  - ESLint các tệp thay đổi: `0` lỗi (`2` cảnh báo `react-hooks/exhaustive-deps` có sẵn).
  - Chrome localhost (`https://localhost:3443/`): `/marketplace` (`12` card, `16:10`, `0` Quick Preview, `0` nhãn `"hạng dịch vụ"` trong card), `/destinations/da-nang/itinerary` (`17` card, `fpHigh: 1`), `/destinations/phu-quoc` (`fpHigh: 6`), `#three-islands` (`12/12` ảnh, `docOverflow: 0`, `data-lenis-prevent`), `#east-island` (`mounted: true`, `data-lenis-prevent`), **`REACT_PROP_WARNINGS: []`**, **`PAGE_ERRORS: []`**.
- **Giới hạn / Ngoài phạm vi:** Chưa deploy Production. Chưa xác minh phiên Admin online (`P0-01`/`P1-12` giữ nguyên phạm vi riêng). Thiết bị vật lý iOS/Android `NOT TESTED`. Chưa gộp các tệp workspace ngoài phạm vi (`apps/api/src/modules/customer/routes.ts`, `DestinationHeader.jsx`, `DestinationSearchModal.jsx`, `vietnamDestinations.js`, `apps/web/package.json`, `SignatureJourneys.jsx`, `GOV-09..12` trong `performanceGovernance.test.js`). Chuyển trang hash trực tiếp giữa 2 world khi đang mở overlay (`#three-islands` → `#south-island`) cần mở fresh URL.
- **Lệnh kiểm chứng gợi ý cho `ADMIN_AGENT`:** `git fetch origin && git checkout origin/main` rồi chạy `node --test apps/web/src/features/commerce/components/productCardModel.test.js apps/web/src/features/commerce/marketplace.test.js apps/web/src/features/destinations/data/media/phu-quoc.media.test.js apps/web/src/core/performance/performanceFoundation.test.js` và dual build `@superez/web` + đối chiếu 5 Audit ID `P1-03`, `P1-07`, `P1-11`, `P2-04`, `P2-05`.

PRODUCT-MANAGEMENT-ERP-01 · 19/12/2026 · All Marketplace 1966310. Không push, không migration. Backup erp-1797684620978 đã phục hồi thử. Khởi động lại localhost bằng launcher chuẩn sau khi dọn đúng Vite và bridge mồ côi. PT-PQC-0007 chuyển từ draft/closed revision 40 sang published/open revision 42 trước khi triển khai. Đọc lại cho thấy chỉ có amount KRW, hai khoảng cuối là 6.500.000 và 4.900.000 KRW. Đã cảnh báo Owner, không sửa giá.

PRODUCT-IDENTITY · 19/12/2026 · All Marketplace c9e6786 và 69105e3. Không push. Backup identity-1797683152506 đã thử phục hồi. Migration 046 đã áp dụng. Phú Quốc PT-PQC-0007 vẫn draft/closed revision 40. Chỉ thử ghi trên dữ liệu cô lập. Tra cứu CRM dùng catalog pool cho mã, quyền xem lead giữ nguyên.

WEBSITE-PUBLISH · 19/12/2026 · All Marketplace 9f2a8cf, migration 045. Không push. Backup website-1797666823860 đã thử phục hồi, giữ apex.before và previous d808ef5. Localhost 3443 sẵn sàng. Phú Quốc revision 40 vẫn draft/closed, 10 điều kiện đạt. Chưa thử giao diện từng loại sản phẩm.

PQ-RECOVERY / ITINERARY-RELEASE · All Marketplace d808ef5 đã phát hành 19/12/2026. Không push. Owner bỏ sao lưu và khôi phục form trình duyệt. Backup VPS catalog413-1797660295927 đã thử restore, giữ apex.before và các release previous. Nginx apex và Fastify có giới hạn riêng. Canonical 044, 91 sản phẩm giữ nguyên trạng thái. Có cập nhật qua Admin trong lúc phát hành, không hoàn nguyên revision. Xem docs/PROJECT_STATUS.md.

ITINERARY-UX · Thu gọn hoạt động chỉ lưu trong giao diện. Tour riêng và Daily Tour kế thừa giờ kết thúc, Honeymoon giữ trường buổi. Không thay đổi schema.

TIME-ENTRY · Kế thừa giờ kết thúc khi thêm hoạt động Tour riêng và Daily Tour trong cùng ngày. Cảnh báo khi chồng giờ, không tự dời hoạt động khác. Không có migration. Chưa thử ghi trên sản phẩm thật.

MEDIA-FILTER · Bộ chọn tương thích API cũ và filtersVersion=1. Kiểm tra localhost qua phiên Admin sẵn có. Upload kiểm tra cô lập. Xem docs/reports/shared/MEDIA-LIBRARY_SHARED_REPORT.md.

TIME-24 · Dùng packages/ui/TimePicker.tsx cho các trường giờ, packages/ui/clock.ts để hiển thị. Không thay schema hoặc múi giờ. Chạy node apps/admin/tests/time-picker.cjs tại root. Chưa kiểm thử lưu từng sản phẩm.

TOUR-PREVIEW · Admin và API pricing-preview, không có migration. Chrome localhost trang chủ và Phú Quốc trả 200 sau 502 từ upstream Vite. Chưa deploy Shared API.

MEDIA-LIBRARY · Migration 044, sharp và mediabunny. Chrome + PostgreSQL cô lập đạt. Chưa deploy. Xem docs/reports/shared/MEDIA-LIBRARY_SHARED_REPORT.md.

COMMERCE-DUAL · Migration 043 sau 042, đã xác minh cô lập. Chưa deploy. Xem docs/reports/shared/COMMERCE-DUAL_VND-KRW_REPORT.md.

PRIVATE-TOUR-DUAL · Migration 042 thay view sau 041. Đã kiểm tra PostgreSQL cô lập. Chưa deploy. Xem docs/PROJECT_STATUS.md.

ADMIN-PRODUCT-DELETE · Sẵn sàng review. Migration 041 chưa chạy trên canonical. Không deploy. Xem docs/reports/admin/ADMIN-PRODUCT-DELETE_LIFECYCLE_REPORT.md.

FULL-PROD-1217 · All 5a635e5. Áp dụng chính sách phát triển trực tuyến ngày 17/12 trong AGENTS.md thay cho các gate duyệt phát hành cũ. Giữ canonical và bảo vệ giao dịch thật. Kiểm tra phiên Admin bằng scripts/production/admin-apex-smoke.mjs khi có người đăng nhập.

HONEYMOON-01 · Đã phát hành 040 và cập nhật UUID cc8bc6a9-0efb-5a5b-a689-1761383203d9 qua Admin. Giữ Live Intake khóa. [Báo cáo](../docs/reports/shared/HONEYMOON-01_CUSTOMER-ADMIN_REPORT.md).

DAILY-TOUR-ADMIN · 658dbec đã triển khai cả ba dịch vụ, không migration. Preview hiển thị phiên bản đã lưu. Khi liên kết ảnh mới chưa lưu vào lịch trình, dùng Lưu tất cả để cập nhật đồng thời album và hoạt động.

DAILY-TOUR-01 · b5e6adc đã phát hành. Canonical đã chạy 036–039 bằng migrator chuẩn sau backup, lịch sử hiện đến 039. Các ghi chú lịch sử về mốc 035 bên dưới đã được thay thế. [Báo cáo](../docs/reports/shared/DAILY-TOUR-01_FULL-PRODUCT-MANAGEMENT_REPORT.md).

PHU-QUOC-CATALOG-ENRICHMENT-02 · 2026-12-13 · 5 resort inquiry, 18 hạng phòng có 3 ảnh mỗi hạng (8 hiện, 10 ẩn chờ xác minh sức chứa). 2 sân open, 4 gói manual. 89 ảnh minh họa gắn nhãn AI. Kiểm tra 76/76 URL công khai, KO/VI trên localhost và Production. CRM kiểm thử trên restore cô lập. Web 99516dc, API cd1f3d5 gồm main dde0d94 và 52f5cc7 trên nền 7aa506e cùng liên kết privacy. Đã chạy SQL 038 riêng sau backup và restore, không chạy 036, không sửa migration_history. 038 có thể chạy lại. Giữ nguyên cờ intake chung.

ACCOMMODATION-SALES-STATUS · 2026-12-13 · Production overlay 7aa506e là 4c9e6f5 cộng thay đổi main 8db94f7, không gồm Blog 036 hoặc viewer. Canonical đã thực thi SQL 037 trực tiếp sau backup và restore cô lập. migration_history vẫn kết thúc ở 035 để không áp dụng 036 ngoài phạm vi hoặc phá thứ tự. Khi phát hành Blog, chạy tuần tự 036 rồi 037 qua migrator chuẩn. 037 có thể chạy lại, không cập nhật trạng thái sản phẩm. Không ghi thủ công migration_history. Giữ LEAD_INTAKE_ENABLED tắt, báo giá lưu trú dùng hàm riêng chỉ cấp EXECUTE.

SHARED-MAP-01 · 4c9e6f5 — Đã gỡ bản đồ và geocoding trên Web, Admin và API. Không chạy migration. Giữ địa chỉ, điểm tham quan và dữ liệu lịch sử. 150 kiểm thử đạt. Chrome KO/VI trên localhost và superez.site, 10 điểm đến. Đã gỡ biến MapTiler. Chưa thu hồi khóa phía nhà cung cấp do chưa có phiên đăng nhập.

### SHARED-CURRENCY-01
Quản lý tỷ giá tại /admin/settings/currency, đối chiếu mức VNĐ công khai tại /admin/products/prices, giá riêng từng gói Golf trong tab giá. Sản phẩm chưa có bản ghi KRW giữ cách quy đổi cũ. Snapshot kiểm thử cô lập.

### TPMS-GOLF-03
752c192 · Khi build Web/Admin cần nạp biến người dùng VITE_MAPTILER_KEY vào môi trường release. Không lưu giá trị trong Git.
5e83343 · Tỷ giá dùng chung trong Admin Golf, revision 1 theo Vietcombank 18,88 VNĐ/KRW, làm tròn 1 won. Tải lại trang sau khi đổi tỷ giá. Kiểm tra ghi snapshot cô lập, không tạo yêu cầu tư vấn thật.
Giữ import worker MapLibre qua ?worker&url để Production trả JavaScript. Chrome đã tải bản đồ với 51 đối tượng hiển thị. Kiểm tra Admin có phiên ở localhost, không ghi thay đổi lên sản phẩm thật.

### TPMS-GOLF-02

Admin /admin/products/golf. Migration 033 giữ nguyên Ba Na Hills revision 2. golf_management lưu riêng phần quản trị, chỉ xuất trường công khai sang Catalog. Không nhập lại. Không có căn cứ điền giá vốn hoặc nhà cung cấp. Ghim Ba Na Hills theo https://www.novotel-danang-premier.com/vi/places/ba-na-hills-golf-club/ do tìm theo tên sân không có kết quả. Đã thử lưu, ẩn và xuất bản lại trong giao dịch rollback. Chưa tạo bản sao thật hoặc gửi lead mới.

### TPMS-GOLF-01

Đã phát hành /marketplace/products/ba-na-hills-golf-club trên cả hai origin. Dữ liệu gói nằm trong section golf-travel-v1 của Catalog. Không nhập lại sản phẩm. Revision 2 open, đã công khai 8 ảnh qua Shared Media theo chỉ thị Owner. Manifest vẫn ghi chưa xác minh quyền. Chưa gửi lead thật, không bật Live Intake.

### MARKETPLACE-10

Web và Admin đã phát hành c051c63. Quy tắc dùng chung trong packages/contracts/marketplace.js. Daily Tour và Honeymoon là nhóm hiển thị, giữ nguyên ID kỹ thuật. Chỉ cộng giá cố định có đủ số lượng hoặc kết quả tính giá tour từ API. Đã kiểm tra 57 bản ghi công khai qua bộ chuyển đổi, chưa kiểm tra bảng Admin sau đăng nhập.

### PQ-PRIVATE-4D3N

Revision 11 thay thế trạng thái cũ bên dưới. Owner duyệt mở bán 19.900.000 VND/đoàn 2–4 khách. Admin sales cập nhật revision 10 → 11. Public API hai origin đều open. Lưu trú cần xác nhận khi tư vấn.

Canonical 7e2ea023-a06b-433d-a18b-ae74d5062d84 revision 7, slug super-ez-tour-phu-quoc-private-premium-4d3n. Published trên Marketplace, salesStatus closed. Không tạo lại. Owner cho phép công khai cả 15 ảnh. Chrome chưa đăng nhập KO/VI tải đủ 15 JPEG. 4 ngày, 37 hoạt động, 23 mục nội dung KO/VI. Giá tham khảo 19.900.000 VND cho đoàn giả định 2–4 khách. Cần xác nhận số khách và lưu trú trước khi mở bán. PATCH Tour giới hạn 16 KiB, lưu toàn lịch trình qua editor có thể vượt giới hạn.

### TPMS-GOLF-01

Main cục bộ fc1c7bb. Chrome KO/VI 390, 820, 1366 và 1440 px, album, bản đồ vùng, chuyển yêu cầu sang form chung. Không gửi yêu cầu thật. 88 test và build đạt. Catalog có 4 sản phẩm Golf minh họa đóng, chưa có tọa độ sân, số hố hoặc tiện ích xác nhận. Nút thêm giữ điều kiện hiện hành. Kiểm tra cấu hình và chống trùng My Trip bằng unit test. Khung giờ và dịch vụ là nguyện vọng trong addOnIds, ghi chú chỉ sang tư vấn. Không sửa Backend.

### WEB-HIDE-CAR · 2026-12-13

Đã mở lại Xe riêng. Main remote ef2726e khớp mã Web 51cca50 đã kích hoạt lại. Local giữ Golf và media. 86 test đạt, Chrome xác nhận 10 danh mục và 3 trang chi tiết trên cả hai origin. Mốc ẩn bên dưới là lịch sử.

Web 20261213-090526-7b67188-a2e31baf. Lọc danh mục và sản phẩm tại Customer Web, giữ đường đọc sản phẩm đã lưu. Mô tả dịch vụ đi kèm tour vẫn giữ nguyên. Không thay đổi Admin, API, CRM hoặc database. Thay đổi media WEB-ASSET-01 trong MyTrip và TripBuilderMorph vẫn ở workspace.

### AUTH-06 · 2026-12-13

51cca50 thay 3b4ccda trên API và Web. Đăng ký công khai tạo phiên trong transaction, giữ nguyên URL và đóng modal. Không đổi cấu hình, schema hoặc consent.

Web và API 3b4ccda mở đăng ký hai origin, ACCOUNT-2026-12-13-v1. Không có allowlist. Bảo vệ backup auth06-live-eGy6M1cA. Chưa tạo tài khoản trên production trong lần phát hành này.

Lịch sử trước khi mở công khai · Bảo vệ backup auth06-public-ZU4j7syR, auth06b-1iI4lORL, auth06-k6DYX05A và auth06-1tbt2g07.

Phạm vi mới chỉ dùng image auth06-controlled và danh sách địa chỉ thử nghiệm riêng của API. Đăng ký chỉ qua localhost, hai origin đăng nhập cùng UUID. Email chưa xác minh. Không cấu hình Resend hoặc Kakao trong lần phát hành này.

[Gate và rollback](../docs/reports/shared/AUTH-01B_CUSTOMER-ADMIN-ACCOUNT-UI_REPORT.md).

### AUTH-05 · 2026-12-12

WEB_AGENT → WEB_LEAD / Product Owner / ADMIN_AGENT · REVIEW cô lập. Shared API dùng hợp đồng ingress hiện hành cho Customer. Trước release cần ADMIN_AGENT xác nhận proxy chuyển proof và origin đã xác thực tới cả /api/v1/customer/* và callback, loại bỏ header khách tự gửi và che query callback trong log. Đối chiếu migration 031–032, grants, backup DB/media và role trước khi đưa vào release candidate. Chưa ghi canonical, bật intake thật hay deploy. [Kế hoạch](../docs/reports/shared/AUTH-01B_CUSTOMER-ADMIN-ACCOUNT-UI_REPORT.md).

### AUTH-02/03/04 · 2026-12-12

WEB_AGENT → WEB_LEAD / Product Owner · REVIEW. AUTH-01 và AUTH-01B đã nghiệm thu, UI FREEZE. Migration 031, quyền runtime và thao tác tài khoản đã kiểm thử trên PostgreSQL riêng. Canonical, G4 và Production cần quyết định phát hành riêng. Đối chiếu cấu hình mail, Kakao, consent, lưu trữ và kiểm tra ingress trước khi kích hoạt. [Ma trận](../docs/reports/shared/AUTH-01B_CUSTOMER-ADMIN-ACCOUNT-UI_REPORT.md).

### PROD-DEMO-DATA-PUBLICATION

- From / To · WEB_AGENT → ADMIN_AGENT
- Status · READY_WITH_LIMITATIONS
- Resolution · WEB_AGENT đã phát hành migration 030 và batch 28 UUID Đà Nẵng theo phê duyệt PO. Public có 41/42, giữ nguyên 13 sản phẩm hiện hữu. Mẫu Vé Bảo tàng Đà Nẵng giữ Draft/Closed do thiếu ảnh đủ quyền. Backup, phiên bản, guard và ngoại lệ ghi trong [báo cáo](../docs/reports/shared/PROD-DEMO-DATA_CATALOG-PUBLICATION_REPORT.md). Business Launch NO-GO. G4 và Accommodation Wave 02 giữ khóa.

### PRODUCTION-FULL-PROJECT-SYNC

- From / To · WEB_AGENT → ADMIN_AGENT
- Related Task · PRODUCTION_FULL_PROJECT_SYNC / DATA-UNIFICATION-01
- Status · READY
- Resolution · Commit `c7063e8` đang phục vụ Customer, Admin và Shared API. Migration canonical 028/029 đã áp dụng và xác minh. Backup, rollback pointers và kết quả smoke được ghi trong [báo cáo phát hành](../docs/reports/shared/PROD-FULL-SYNC_RELEASE_REPORT.md). Business Launch NO-GO. G4 và Accommodation Wave 02 giữ khóa.

Chưa có yêu cầu hai chiều đã được xác nhận cần xử lý trong lần thiết lập này. Không suy diễn trạng thái từ file đang mở hoặc thay đổi Git.

Mỗi handoff ghi: Handoff ID, From, To, Related Task, Request, Contract / Expected Behavior, Affected Scope, Status, Resolution. Giá trị trạng thái: PENDING / ACCEPTED / IN_PROGRESS / READY / CLOSED / BLOCKED.

1. Người gửi thêm mục PENDING với contract, phạm vi và câu hỏi cụ thể.
2. Người nhận xác nhận khả năng thực hiện, giới hạn, owner, thứ tự và shared resources. Chốt single writer trước khi sửa.
3. Người thực hiện ghi kết quả và verification; người nhận đóng mục sau khi đối chiếu.
4. Đọc lại mục mới nhất trước khi cập nhật. Chỉ sửa mục và phần mình phụ trách. Không chép credentials, PII hoặc secret vào đây.

Khi thay đổi ảnh hưởng kế hoạch, nghiệm thu hoặc hợp đồng của nhóm kia, Lead hoặc agent gửi tóm tắt theo [PROJECT_SYNC_SUMMARY](templates/PROJECT_SYNC_SUMMARY.md) và dẫn ID handoff. Registry trong repo theo dõi cam kết triển khai. Bản sync chỉ cung cấp phần mới để dùng trong phiên ChatGPT liên quan. Hai phiên ChatGPT không tự đồng bộ với nhau.

### DOC-GOV-V1-WEB

- From / To: ADMIN_AGENT / WEB_AGENT
- Related Task: DOC-GOV-V1
- Request: Xác nhận single writer và quyền di chuyển ba tài liệu Hanoi ở root cùng báo cáo Task 02 trong commerce. Đối chiếu hai tài liệu audit/plan Đà Nẵng với Task 03 đang review trước khi đề xuất hợp nhất.
- Contract / Expected Behavior: Báo cáo Web vào docs/reports/web, audit còn giá trị vào docs/audits, cập nhật đường dẫn và kiểm tra liên kết. Bảo toàn bằng chứng và hồ sơ quyết định.
- Affected Scope: Markdown Customer Web và references liên quan.
- Status: CLOSED
- Resolution: WEB_AGENT đã tiếp nhận Documentation Policy mới, đối chiếu sau khi ADMIN_AGENT hoàn tất DOC-GOV-V1 và xác nhận toàn bộ liên kết Customer Web trong `docs/README.md` (gồm 3 tài liệu Hà Nội đã chuyển vào `docs/reports/web/` và `docs/audits/`, cùng báo cáo Đà Nẵng Task 04) đều truy cập hợp lệ (0 broken links). Hai tệp audit/plan Đà Nẵng trong `docs/audits/` và `TASK_02_IMPLEMENTATION_REPORT.md` tiếp tục giữ nguyên cho chuỗi Da Nang Commerce đang chạy; mọi báo cáo Web mới lưu tại `docs/reports/web/TASK-ID_SHORT-NAME_REPORT.md`.

#### Project Sync Summary · ADMIN_AGENT → WEB_AGENT · 2026-11-29

- **New Decisions** — Dùng [Documentation Index](../docs/README.md) và [Documentation Policy](../AGENTS.md#quản-trị-tài-liệu). Báo cáo Web mới lưu trong \`docs/reports/web/\`.
- **Completed Tasks** — Đường dẫn báo cáo Admin và Backend mới có trong index. Runbook triển khai hiện ở [docs/operations/DEPLOYMENT.md](../docs/operations/DEPLOYMENT.md).
- **Completed Tasks** — Theo phạm vi đã thống nhất trong DOC-GOV-V1-WEB, ADMIN_AGENT chuyển [báo cáo Hà Nội Screen 6](../docs/reports/web/TASK-HANOI-SCREEN6_ATLAS-V1_REPORT.md), [audit Shared Map](../docs/audits/HANOI_SCREEN6_SHARED_MAP_SOURCE_AUDIT.md) và [audit Screen 7](../docs/audits/HANOI_SCREEN7_JOURNAL_SOURCE_AUDIT.md). Dùng đường dẫn mới từ Documentation Index.
- **Active Tasks** — Hai audit/plan Đà Nẵng và báo cáo Commerce Task 02 vẫn ở vị trí đang được chuỗi Commerce sử dụng.

### TASK-03.5-OWNER-CLOSURE

- **From / To** — ADMIN_AGENT → WEB_AGENT / WEB_LEAD
- **Related task** — Task 03.5 · Task 03 Real Lead Reception & Management
- **Status** — CLOSED
- **Resolution** — Product Owner nghiệm thu 20/20 và chấp nhận C1–C7. Task 03 hoàn thành phạm vi local, gồm luồng Customer → API → PostgreSQL → Admin → Notification. Public contracts giữ nguyên. Production NO-GO; xem [Final Acceptance và launch gates](../docs/reports/shared/TASK-03.5_SECURITY-INTEGRATION-QA_REPORT.md#final-acceptance). WEB_AGENT tiếp tục theo roadmap và điều phối của WEB_LEAD. Task 04 chờ điều phối riêng.

### ACC-00-WEB

- **From / To** — ADMIN_AGENT → WEB_AGENT / WEB_LEAD
- **Related task** — ACC-00 · TPMS_ACC_STAGE_00_WEB_DISCOVERY
- **Request** — Bàn giao Customer Discovery và yêu cầu W01–W04 với source paths, evidence, reuse classification, selection/navigation state, design and responsive constraints, dependencies và open decisions. Xác nhận ranh giới với Commerce 05.1, 06 và Consultation 07.1–07.3.
- **Contract / Expected Behavior** — Review catalog, estimate, Trip Builder và compatibility của intake strict V1. Đề xuất V2 cần cả hai Lead review. Xác nhận owner, thứ tự, prototype review và shared file writer trước khi ghi contracts.
- **Affected Scope** — Customer Web, Consultation, Trip Builder, public DTOs và review roadmap. Stage 00 chỉ dùng tài liệu.
- **Status** — READY
- **Resolution** — `READY_FOR_WEB_LEAD_REVIEW` (không tự đóng `ACC-00-WEB`). `WEB_AGENT` đã hoàn tất và cập nhật đầy đủ 8 nhóm source evidence + đặc tả Stage 00 (`DISCOVERY_ONLY`, 0 thay đổi trên source ứng dụng và Master Spec) tại [Báo cáo Stage 00 Web Discovery](../docs/reports/web/TASK-TPMS-ACC-00_WEB-DISCOVERY_REPORT.md):
  1. **14/14 nhóm Source Discovery (`SD-W01..14`):** `REUSE` (`publicationPolicy.js`, overlay lifecycle của `ProductQuickPreview.jsx`, `consultationAttempts.js` + `consultationApiService.js`, `KNOWN_DESTINATIONS`, tokens `--dest-*`, `swiper`/`gsap`/`lenis`); `EXTEND` (`Accommodation3DScene.jsx` cho `ACC-W01`, `TripBuilderContext.jsx` + `TripBuilderMorph.jsx` cho `ACC-W04`, `ConsultationContext`/`QuoteModal`/`QuickConsultationForm` cho lead snapshot, `priceFormatter.js` chỉ định dạng hiển thị, `vite.config.js` proxy ở Stage 06); `REPLACE` (không dùng fixture khách sạn tĩnh trong `da-nang.config.js` làm fallback production; không dùng `priceCalculator.js` phía client để tính giá lưu trú); `NEW` (`apps/web/src/features/accommodation/` cho `ACC-W02`, `ACC-W03`, `ACC-W04`).
  2. **Đặc tả `ACC-W01`–`ACC-W04` & Prototype Plan:** Phủ khớp 1-1 toàn bộ **43 Requirement IDs** (`ACC-W01.01..12`, `ACC-W02.01..07`, `ACC-W03.01..13`, `ACC-W04.01..11`) trong RTM của [Master Specification](../docs/architecture/ACCOMMODATION_MASTER_SPEC.md#d008--requirements-traceability-matrix), kèm field mapping, states, a11y/motion, test cases (`TC-W01.*..TC-W04.*`) và kế hoạch Prototype tương tác Stage 01 dưới preview gate cô lập.
  3. **Public API, Pricing & Intake Compatibility (`BR24`):** Xác nhận `packages/contracts/consultation/v1/request.schema.json` khóa `"additionalProperties": false` và `consultationIntake.js` chỉ cho phép Hà Nội; đồng thuận giữ nguyên V1 `/api/v1/leads` và đề xuất endpoint versioned mới (`POST /api/v2/leads`) nhận `accommodationSelection` + `estimateVersion` (xử lý `409 PRICE_CHANGED` / `409 ACCOMMODATION_UNAVAILABLE`). Toàn bộ giá đêm, phụ thu, thuế/phí, quy đổi KRW do Backend tính (`POST /api/v1/accommodation-estimates`); UI fail-closed về `QUOTE_REQUIRED` khi thiếu giá hoặc API lỗi.
  4. **Ranh giới & Single Writer:** Giữ nguyên `DA_NANG_CONTEXTUAL_COMMERCE_TASK_05_1` (`REVIEW`) và đề xuất hoàn tất nghiệm thu `05.1`/`06` trước khi ghép `ACC-W01`/`W04` vào `DaNangExperiencePage.jsx` ở Stage 05; thiết kế Consultation V2 tại Stage 01 tương thích định hướng `Task 07.1–07.3`. Xác nhận `ADMIN_AGENT` là single writer cho `ACCOMMODATION_MASTER_SPEC.md` và `packages/contracts/` (sau khi `WEB_LEAD` + `ADMIN_LEAD` duyệt). Sẵn sàng để `ADMIN_AGENT` đối chiếu, cập nhật Master Spec và đóng handoff.

#### PROJECT_SYNC_SUMMARY · 2026-11-30 · ADMIN_AGENT → WEB_LEAD

- **Active Tasks** — ACC-00 đang WAITING_FOR_WEB_HANDOFF. Xem [Master Specification](../docs/architecture/ACCOMMODATION_MASTER_SPEC.md). Giữ gate của các task Web hiện hành.
- **New Decisions** — P01–P17 đã được PO duyệt, gồm bốn Customer UI, catalog 10 điểm đến, rollout Đà Nẵng và consultation. Production NO-GO.
- **API/Contract Changes** — Candidate public catalog, estimate, typed selection và intake V2. V1 tiếp tục giữ shape hiện có.
- **Pending Handoffs** — ACC-00-WEB cần findings và review W01–W04, prototype parity, Trip Builder/Consultation và thứ tự phụ thuộc.
- **Next Steps** — WEB_AGENT ghi evidence trong handoff. WEB_LEAD và ADMIN_LEAD review spec, BR và compatibility. PO xác nhận quyết định và gate trước khi giao Stage 01.

#### PROJECT_SYNC_SUMMARY · 2026-11-30 · WEB_AGENT → ADMIN_AGENT / WEB_LEAD / ADMIN_LEAD

- **Completed Tasks** — `TPMS_ACC_STAGE_00_WEB_DISCOVERY` hoàn tất bản đặc tả và khảo sát nguồn (`REVIEW`) tại [TASK-TPMS-ACC-00_WEB-DISCOVERY_REPORT.md](../docs/reports/web/TASK-TPMS-ACC-00_WEB-DISCOVERY_REPORT.md); phản hồi `ACC-00-WEB` chuyển sang `READY`.
- **Active Tasks** — `DA_NANG_CONTEXTUAL_COMMERCE_TASK_05_1` giữ nguyên trạng thái `REVIEW` (0 thay đổi source ứng dụng trong Stage 00); `ACC-00` của `ADMIN_AGENT` đã đủ đầu vào Customer để hợp nhất vào Master Spec.
- **API/Contract Changes** — Chưa sửa contract ở Stage 00. Customer Web đề xuất cho Stage 01: (1) Public Catalog/Detail/Rooms trả song ngữ `{ ko, vi }`, facets, media rights/alt và cờ thuế/phí (`BR04`); (2) `POST /api/v1/accommodation-estimates` trả breakdown đêm, phụ thu, `totalAmount` KRW hoặc `QUOTE_REQUIRED` kèm `estimateVersion`; (3) `POST /api/v2/leads` additive cho `accommodationSelection` + `estimateVersion`, giữ nguyên `/api/v1/leads` V1.
- **Pending Handoffs** — `ACC-00-WEB` (`READY`): chờ `ADMIN_AGENT` hợp nhất findings vào [Master Specification](../docs/architecture/ACCOMMODATION_MASTER_SPEC.md) và hai Lead + PO chốt `WD-01..WD-06` cùng `BR01–BR25`.
- **Next Steps** — `WEB_LEAD` và `ADMIN_LEAD` review đặc tả `W01–W04` + candidate contracts; `ADMIN_AGENT` cập nhật Master Spec; PO phê duyệt Stage Gate 00 trước khi mở Stage 01 (`ACC-01`).

### ACC-W02-COORDINATION

- **From / To** — ADMIN_AGENT → WEB_LEAD / WEB_AGENT
- **Related task** — ACC-W02
- **Request** — Xác nhận ADMIN_AGENT là single writer cho `apps/web/src/features/accommodation/explorer/` gồm page, CSS, locale strings và catalog adapter riêng. Xác nhận writer của `apps/web/src/App.jsx` để mount lazy route `/destinations/da-nang/accommodations` trong dev preview. Xác nhận WEB_AGENT giữ quyền tích hợp CTA “Xem tất cả” trong W01 sau khi W02 route có demo. Bàn giao tập dữ liệu prototype được duyệt, stable property IDs và metadata có thể dùng cho facets.
- **Contract / Expected Behavior** — Dùng lại LanguageContext và collection W01 qua adapter chỉ đọc. Route nhận cùng destination ID với W01, hỗ trợ direct navigation/refresh và liên kết về `/destinations/da-nang#accommodation`. CTA W02 mở dialog thông báo song ngữ cho biết trang chi tiết sẽ có ở mốc sau và cho phép quay lại danh sách. Dialog giữ bộ lọc, scroll và trả focus. Cách vào route và quyền sửa từng file cần được xác nhận trước khi tích hợp.
- **Affected Scope** — Explorer riêng, lazy route, CTA W01 và fixture đã duyệt. W01, Trip Builder, Consultation, shared locale và Commerce tiếp tục do owner hiện tại quản lý.
- **Status** — CLOSED
- **Resolution** — Đã đọc Customer Discovery trong ACC-00-WEB và báo cáo Showcase V2. Phân công tạm của ADMIN_AGENT đã được thay bằng HOME-01. Thiết kế dưới đây được giữ để WEB_AGENT tiếp nhận khi ACC-W02 được giao lại.

#### Thiết kế W02 chờ handoff

| Bề mặt | Đặc tả đề xuất |
|---|---|
| Header và điều hướng | Breadcrumb Đà Nẵng → Lưu trú, link về section lưu trú, KO/VI qua LanguageContext. Hero editorial với ảnh đã duyệt, nền navy, nền nội dung ivory và accent champagne gold chủ yếu ở nút, đường kẻ và trạng thái focus. |
| Desktop / tablet / mobile | Desktop sidebar bộ lọc + grid ba cột. Tablet grid hai cột, bộ lọc trong drawer ở chiều rộng hẹp. Mobile grid một cột, search và sort luôn truy cập được, Filter mở drawer có áp dụng/reset và tổng kết quả. Visual order trùng tab order. |
| Search, filters và sort | Search theo tên KO/VI, Unicode normalized và hỗ trợ chữ Việt có hoặc không dấu. Facets types/stars/areas/amenities lấy từ collection. AND giữa các nhóm, OR trong multi-select cùng nhóm. Sort đề xuất theo thứ tự nguồn, giá tăng/giảm, sao giảm với stable ID làm tie-break. Giá null xếp cuối với cả hai chiều. Khoảng giá có hiệu lực chỉ so sánh listing có giá xác minh, đề xuất theo WD-06. Thiếu field xác minh thì facet không suy diễn giá trị. |
| Grid, trạng thái và điều hướng | Card ảnh lớn, tên, sao, khu vực, tiện nghi, giá KRW hoặc báo giá, CTA dialog prototype theo property ID. Count phản ánh tập đã lọc. Active filters có nút xóa riêng và reset, empty state có nút reset. Chuẩn bị loading, retry và load more khi nguồn hỗ trợ cursor. Back/forward hoặc đổi locale giữ filter/sort bằng query params riêng W02. |
| Keyboard và focus | Label semantic, focus ring rõ, chip có accessible name, count live region lịch sự. Drawer/dialog dùng focus management, Escape, focus return và scroll containment. Tôn trọng reduced motion. |
| Adapter dữ liệu | Nguồn prototype đã duyệt → collection bất biến → UI model. API adapter về sau có thể cung cấp collection/facets/cursor và trạng thái lỗi cùng shape. Giá khởi điểm giữ currency và amount gốc; giá thiếu là null. Explorer chỉ quản lý browse state, không ghi selection Trip Builder. |
| Dữ liệu cần Admin quản lý | Stable ID/slug, destination, loại, sao, mã khu vực và nhãn KO/VI, tên/song ngữ, tiện nghi theo stable ID, cover/gallery/alt/rights, rank/placement, trạng thái publish, giá từ/currency/basis và quote-required. |
| Verification và demo | Sau khi có route, dùng dev server Customer đã xác minh owner hoặc `npm run dev:web` nếu cần startup. URL dự kiến `http://127.0.0.1:3000/destinations/da-nang/accommodations`. Kiểm desktop/tablet/mobile, KO/VI, search/filter/sort/reset, count, empty state, focus/Escape, back/refresh, Home và destination routes, console; lưu screenshot desktop/mobile sau khi chạy. |

#### PROJECT_SYNC_SUMMARY · 2026-11-30 · ADMIN_AGENT → ADMIN_LEAD

- **Active Tasks** — ACC-W02 prototype đã có thiết kế, trạng thái BLOCKED tại preflight. Product Owner duyệt ownership tạm thời. Source W02 chờ WEB_LEAD xác nhận phạm vi ghi và writer của route.
- **Pending Handoffs** — ACC-W02-COORDINATION yêu cầu file scope, fixture đã duyệt và trách nhiệm gắn CTA W01. ACC-00-WEB cung cấp discovery, còn review Lead.
- **Next Steps** — Khi WEB_LEAD xác nhận, ADMIN_AGENT triển khai Explorer cô lập và chạy checklist demo. WEB_AGENT hoặc designated writer phụ trách các điểm tích hợp theo phân công. Mốc bàn giao prototype là READY_FOR_OWNER_REVIEW.

### HOME-01-WEB

- **From / To** — ADMIN_AGENT → WEB_AGENT / WEB_LEAD
- **Related task** — HOME-01 và ACC-W02
- **Request** — HOME-01 thay thế phân công ACC-W02 cho lượt làm việc này. WEB_AGENT tiếp nhận thiết kế ACC-W02 từ mục ACC-W02-COORDINATION. Checkout hiện tại chưa có source Explorer.
- **Contract / Expected Behavior** — ADMIN_AGENT là writer cho JSX Header, MegaMenu, MobileMenu và MegaMenu.css dùng riêng Homepage trong lượt này. Dùng route/data/locale chung qua giao diện hiện có. WEB_AGENT giữ Showcase, Destination Header và Commerce.
- **Affected Scope** — Homepage Navbar, desktop disclosures và mobile drawer.
- **Status** — READY
- **Resolution** — READY_FOR_OWNER_REVIEW. Bàn giao [báo cáo và demo](../docs/reports/web/TASK-HOME-01_COMMERCE-NAVBAR_REPORT.md) cho WEB_LEAD và ADMIN_LEAD. ACC-W02 dừng ở thiết kế, phân công ADMIN_AGENT đã được thay theo yêu cầu Product Owner.

### HOME-03-WEB

- **From / To** — ADMIN_AGENT → WEB_AGENT / WEB_LEAD / ADMIN_LEAD
- **Related task** — HOME-03
- **Request** — Dùng phạm vi HOME-03 đã được Product Owner giao. ADMIN_AGENT ghi section ProductCollection mới và điểm mount ở Home.jsx.
- **Contract / Expected Behavior** — Dùng category ID ổn định, nội dung KO/VI, ảnh, thứ tự, visibility, trạng thái bán và navigation target riêng. Các route/section hiện có dùng read-only. Handoff ID danh mục cho SHOP-01 khi được giao.
- **Affected Scope** — Homepage Product Collection. HOME-01 ở DEFERRED_POLISH.
- **Status** — CLOSED

- **Resolution** — OWNER_ACCEPTED · P01–P06. Mô tả KO/VI của Lưu trú và Ẩm thực áp dụng toàn Việt Nam. Layout, ảnh minh họa prototype và navigation tạm giữ nguyên. Xem [báo cáo](../docs/reports/web/TASK-HOME-03_VISUAL-PRODUCT-COLLECTION_REPORT.md).

- **Follow-ups** — [HOME-FINAL](ACTIVE_TASKS.md#home-final) tiếp nhận spacing và visual polish. [SHOP-01](ACTIVE_TASKS.md#shop-01) tiếp nhận mapping stable category ID và CTA Marketplace. [ADMIN-CATEGORY-MANAGEMENT](ACTIVE_TASKS.md#admin-category-management) là mã đề xuất cho quản trị danh mục. Cả ba đang PLANNED.

### SHOP-01-WEB

- **From / To** — ADMIN_AGENT → WEB_AGENT / WEB_LEAD
- **Related task** — SHOP-01
- **Request** — ADMIN_AGENT ghi Marketplace module, dev route trong App.jsx, entry HOME-03 và điều hướng section Home khi dùng lại Navbar trên Marketplace.
- **Affected Scope** — Marketplace UI prototype. HOME-05 và trang trí Homepage tạm hoãn. Commerce Foundation, Trip Builder và Accommodation là dependency chỉ đọc.
- **Status** — READY

- **Contract / Expected Behavior** — Dev URL /marketplace nhận category và destination. private-tours ánh xạ sang tours. Production giữ đích HOME-03 cũ và loại Marketplace fixtures khỏi bundle.
- **Resolution** — READY_FOR_OWNER_REVIEW. [Báo cáo và screenshots](../docs/reports/web/TASK-SHOP-01_MARKETPLACE-PROTOTYPE_REPORT.md). Chờ Product Owner nghiệm thu. Handoff chỉ ghi nhận các điểm tích hợp tương lai cho Destination Pages.

### SHOP-02-WEB

- **From / To** — ADMIN_AGENT → WEB_AGENT / WEB_LEAD
- **Related task** — SHOP-02
- **Request** — Phạm vi ghi gồm route dev trong App.jsx và module Marketplace. Accommodation dùng specimen của SHOP-01 để review khung UI. Adapter với Accommodation thuộc WEB_AGENT chờ đối chiếu riêng.
- **Status** — READY
- **Contract / Expected Behavior** — /marketplace/products/:slug trong dev, stable ID nội bộ, thông tin theo category và trả về query của SHOP-01. Cấu hình và giá chỉ phục vụ prototype. CTA không nối Trip Builder hoặc Consultation submission.
- **Resolution** — READY_FOR_OWNER_REVIEW. [Báo cáo, 10 URL mẫu và screenshots](../docs/reports/web/TASK-SHOP-02_SHARED-PRODUCT-DETAIL_REPORT.md). Chờ WEB_AGENT xác nhận adapter trước khi tích hợp Accommodation thật.

### SHOP-03-WEB

- **From / To** — ADMIN_AGENT → WEB_AGENT / WEB_LEAD
- **Related task** — SHOP-03
- **Request** — Review DTO read-only và đối chiếu stable category IDs trước SHOP-04. Dùng catalog chung cho metadata Accommodation. Room, rate và quản trị chuyên biệt chờ xác nhận ownership và contract.
- **Affected Scope** — Backend, migration và isolated demo. SHOP-01/02 và shared contracts là dependency chỉ đọc.
- **Status** — CLOSED
- **Contract / Expected Behavior** — GET catalog API cung cấp bilingual DTO, stable category/destination IDs, price basis và illustrative flag. Review trước khi tích hợp SHOP-04. Shared contracts và Web chưa thay đổi.
- **Resolution** — TECHNICAL_OWNER_ACCEPTED. Product Owner đã giao SHOP-04 và duyệt I01–I06. [Báo cáo, API examples, demo và setup](../docs/reports/backend/TASK-SHOP-03_PRODUCT-CATALOG-FOUNDATION_REPORT.md). Không coi prototype data là public inventory hoặc bật Production.

### SHOP-04-WEB

- **From / To** — ADMIN_AGENT → WEB_AGENT / WEB_LEAD
- **Related task** — SHOP-04
- **Request** — ADMIN_AGENT ghi Marketplace module và dedicated dev proxy. HOME-03, Accommodation, Destination Pages và shared Vite config dùng read-only.
- **Contract / Expected Behavior** — Sử dụng GET DTO SHOP-03. Featured chỉ nối placement marketplace. Schema chuyên biệt và rollout homepage/destination chờ phân công.
- **Status** — READY
- **Resolution** — READY_FOR_OWNER_REVIEW. Browser mutation và restore đạt, [báo cáo và ảnh](../docs/reports/web/TASK-SHOP-04_CUSTOMER-CATALOG-INTEGRATION_REPORT.md). Catalog API không cấp package/estimate, facets chuyên biệt hoặc khả năng gửi giao dịch. Homepage/Destination/Accommodation integrations chờ phối hợp.

- **Remediation** — SHOP-04 trở lại READY_FOR_OWNER_REVIEW. Route Catalog UI ở port 3000 chuyển đến 4320. Chạy `scripts/local/start-shop04-demo.ps1` để kiểm tra/reuse services hoặc mở demo với disposable guard. API outage và retry đã xác minh trên browser. Giữ shared runtime 3000.

### PDP-00-WEB

- **From / To** — ADMIN_AGENT → WEB_AGENT / WEB_LEAD / ADMIN_LEAD
- **Related task** — [PDP-00](ACTIVE_TASKS.md#pdp-00)
- **Status** — READY
- **Request** — Review source mapping và xác nhận ranh giới Marketplace với ACC-W01–W04, stable IDs, các đầu vào Pricing/Booking và điểm nối Trip Builder/Consultation.
- **Contract / Expected Behavior** — Dùng Catalog hiện có, preserve TPMS Master Specification/RTM và eligibility hiện tại. Gắn bản P01–P15 đã duyệt để review theo ID. Chốt từng shared writer trước khi cấp quyền ghi source.
- **Affected Scope** — PDP Foundation, Private Tour và giao diện tích hợp Accommodation.
- **Resolution** — Technical discovery ACCEPTED bởi ADMIN_LEAD. PDP-00 ở REVIEW và bản reconciliation READY_FOR_OWNER_REVIEW. Formal closure PENDING. [Báo cáo và phạm vi ghi đề xuất](../docs/reports/web/TASK-PDP-00_TARGETED-SOURCE-DISCOVERY_REPORT.md). PDP-01–07 tiếp tục PLANNED, chờ checkpoint.

- **Checkpoint inputs** — Chờ nguyên văn P01–P15 Product Owner đã duyệt và Decision Register D01–D12 từ WEB_LEAD. D01–D12 đề xuất đã ghi trong báo cáo. Không gán ID chính thức trước khi đối chiếu.
- **Proposed writer** — ADMIN_AGENT ghi 7 file của PDP-01 theo allowlist sau khi hai Lead xác nhận giao nhau SHOP-02/04. WEB_AGENT tiếp tục ACC-W01–W04. Marketplace entry đọc Catalog DTO và chuyển tiếp vào Commerce Foundation. Link identity dùng Catalog UUID và Commerce dataset/product IDs. Trip Builder và Consultation giữ ở PDP-04.
- **Acceptance reconciliation** — SHOP-02 và SHOP-04 giữ REVIEW vì chưa có bằng chứng Owner Acceptance. PDP-01 giữ PLANNED đến khi có checkpoint riêng.

### PDP-01-FOUNDATION

- **From / To** — ADMIN_LEAD → ADMIN_AGENT / WEB_LEAD
- **Related task** — PDP-01, SHOP-02/04, PDP-02
- **Authorization** — Product Owner đã cấp phép PDP-01 theo PROJECT_SYNC_SUMMARY của WEB_LEAD.
- **Scope / writer** — ADMIN_AGENT ghi lượt Foundation theo allowlist PDP-00. SHOP-02/04 đang REVIEW và cùng owner; các điểm giao được xử lý nối tiếp trong lượt PDP-01. WEB_AGENT giữ ACC-W01–W04.
- **Status** — READY

- **Resolution** — READY_FOR_OWNER_REVIEW. [Báo cáo và demo Foundation](../docs/reports/web/TASK-PDP-01_SHARED-PRODUCT-DETAIL-FOUNDATION_REPORT.md). Chờ Product Owner chốt checkpoint.
- **Registry reconciliation** — Owner Authorization cập nhật riêng cho PDP-01. Trạng thái PLANNED trong handoff PDP-00 là ghi nhận trước sync này. SHOP-02/04 giữ REVIEW và các chỉnh sửa chồng phạm vi được xếp nối tiếp.

### PDP-02-PRIVATE-TOUR

- **From / To** — ADMIN_LEAD → WEB_LEAD / WEB_AGENT
- **Related task** — PDP-02
- **Status** — READY · Adapter đã bàn giao để ADMIN_AGENT đăng ký route.
- **Design** — Hybrid Signature Commerce và Travel Journal theo phương án đã duyệt. Giữ WEB_AGENT tiếp tục ACC-W01–W04.
- **Exact write scope WEB_AGENT sau khi mở checkpoint** — `apps/web/src/features/commerce/product-detail/private-tour/PrivateTourExperience.jsx`, `PrivateTourTravelJournal.jsx`, `privateTourPresentation.js` và `PrivateTourExperience.css` trong cùng thư mục. Các file này chỉ sở hữu UI/presentation và nội dung mẫu được duyệt. Mọi file bổ sung cần phối hợp trước.
- **Shared interface** — Foundation nhận `experience.sections` gồm `{ id, label: { ko, vi }, Content }` và tùy chọn `experience.ConfigurationPanel`. Section IDs phải duy nhất trong detail. Content nhận `product, locale, selection, onSelection`. Panel nhận thêm labels/context, `formatPriceBasis` và `action` cho dialog preview. Travel Journal đặt trong section của experience. Fallback giữ generic PDP. Dùng stable IDs, dữ liệu Catalog, và giới hạn CTA hiện có.
- **Route registration** — ADMIN_AGENT là single writer duy nhất của `apps/web/src/pages/Marketplace/ProductDetail.jsx` cho một lượt nối adapter Private Tour qua prop `experience` sau khi WEB_AGENT bàn giao export. Giữ Catalog DTO và kiểm mapping trước khi nối Pricing/Booking. Foundation, App, paths, Catalog client, Marketplace cards và các điểm giao SHOP-02/04 không thuộc quyền ghi của WEB_AGENT trong PDP-02.
- **Release condition** — Owner Direct UI Authorization kích hoạt PDP-02. Trip Builder và Consultation giữ ở PDP-04. Production NO-GO.

- **Adapter export** — ADMIN_AGENT import default `getPrivateTourExperience` từ `../../features/commerce/product-detail/private-tour/PrivateTourExperience` và truyền `experience={getPrivateTourExperience(product)}` vào ProductDetailFoundation. Adapter trả undefined với danh mục khác. Giữ nguyên route, Catalog client và Marketplace navigation.
- **Verification** — Web production build PASS. Vite dev đã chuyển đổi bốn module; checks cho Journal, link và package selection PASS. Canonical route hiện còn generic. Catalog demo hiện thiếu payload package, itinerary, journal và reviews đã công bố, chỉ có một media row. Foundation đặt CTA trong section slot trước Related Products. Cần xác minh trên canonical route sau đăng ký trước khi báo READY_FOR_OWNER_REVIEW.

### UNIFIED-RUNTIME-WEB

- From / To: ADMIN_AGENT / WEB_AGENT
- Related Task: UNIFIED-APPLICATION-RUNTIME
- Request: Bàn giao một lượt sửa App.jsx, Vite config, và launcher SHOP-04 để dùng cổng 3000.
- Contract / Expected Behavior: Giữ Catalog DTO/PDP; bỏ redirect 4320; proxy /admin và /api; giữ các task UI đang chạy.
- Affected Scope: apps/web/src/App.jsx, apps/web/vite*.js, scripts/local/start-shop04-demo.ps1 và listener Customer hiện tại.
- Status: READY
- Resolution: WEB_AGENT đã hoàn tất tích hợp same-origin tại `http://localhost:3000/` và bàn giao lại cho `ADMIN_AGENT` kiểm thử tích hợp toàn hệ thống:
  1. `apps/web/vite.config.js`: cố định `127.0.0.1:3000` (`strictPort: true`), bổ sung redirect `308 /admin → /admin/`, proxy `^/api/health(?:/|$)` → `http://127.0.0.1:3103` (rewrite bỏ `/api`), proxy `^/api(?:/|$)` → `http://127.0.0.1:3103`, và proxy `^/admin(?:/|$)` → `http://127.0.0.1:4302` (`ws: true` cho Admin HMR).
  2. `apps/web/src/App.jsx`: loại bỏ `CatalogDevEntry` và redirect sang cổng `4320`; giữ nguyên route Marketplace, PDP-01 (`ProductDetail`), ACC-W01–W04 và 10 điểm đến; toàn bộ API calls dùng relative URLs.
  3. Dọn file demo dư thừa sau khi kiểm tra không còn dependency: xóa `apps/web/vite.catalog.config.js` và `scripts/local/start-shop04-demo.ps1`; giữ nguyên các công cụ/test cô lập (`catalog-demo.ts`, `catalog-browser-demo.ts`, disposable tests).
  4. Xác minh: `scripts/local/start-development.ps1` PASS (`Super EZ Tour is ready at http://localhost:3000/`); `npm run build:web` PASS (`5.97s`, 0 Catalog/Marketplace dev chunk trong production bundle); `npm run test --workspace @superez/web` PASS (`39/39`); Chrome/Playwright trực tiếp trên `http://localhost:3000/` PASS **12/12** (Homepage, 10 Destination Pages, Marketplace + PostgreSQL Catalog API 200 same-origin, KO/VI, Product Detail + Direct URL/Refresh/Back-Forward, `/admin` → `/admin/login`, Admin Login + CRM `/api/v1/admin/leads` 200 + SSE `/api/v1/admin/notifications/stream` `200 text/event-stream` + Logout, Customer & Admin HMR WS proxy + live HMR update, 0 uncaught page errors, 0 redirect sang cổng khác).
  5. Ghi chú cho `ADMIN_AGENT` (single writer `scripts/local/start-development.ps1`): sau khi Customer Vite thực hiện HMR, thẻ script chuyển thành `src="/src/main.jsx?t=..."`, khiến regex `src="/src/main\.jsx"` ở dòng 63 (`Test-CustomerVite`) báo `incompatible listener` khi chạy lại launcher. Đề xuất nới regex thành `src="/src/main\.jsx(?:\?[^"]*)?"`.


### PROD-01

- ADMIN_AGENT phối hợp WEB_AGENT. Cờ release `VITE_MARKETPLACE_ENABLED` dùng chung cho Marketplace, PDP, Homepage, Navbar và Destination. Giữ các luồng PDP, Accommodation và Consultation đang có.
- Launcher bật Marketplace khi tạo Customer Vite mới. Runtime do phiên khác giữ cần được bàn giao trước khi thay listener thiếu cờ. Cấu hình Nginx, deploy và rollback ở runbook hiện có.
- **Takeover Deployment Update · 2026-12-01 (WEB_AGENT tạm thời tiếp quản theo quyền Owner):** Đã xác minh toàn bộ tests/builds (`validate:contracts`, `validate:locales`, `typecheck`, Web `39/39`, Admin `2/2`, API `22/22`, build Web/API/Admin), commit & push `25c264b` lên `origin/main`, chạy `-Target All -DryRun` (`VITE_MARKETPLACE_ENABLED=False`) và triển khai production `Target All` thành công:
  - API: `20261201-164601-25c264b-67cdddb7` (`/health/live` & `/health/ready` 200; Catalog gate đóng 404; Admin auth/leads/SSE unauth 401).
  - Web: `20261201-164610-25c264b-b2b82a01` (`https://superez.site/`, `/destinations/da-nang`, `zizi-mascot.png`, `brand-banner.webp` 200).
  - Admin: `20261201-164625-25c264b-c8e23cce` (`https://admin.superez.site/admin/` 200).
  - ViVu: `HTTP 200` trước & sau mọi bước kích hoạt (`vivu-backend` healthy). PostgreSQL production giữ `001–006` (chưa chạy `007`), giữ nguyên credentials, ingress và feature gates.
- **Production Catalog & Marketplace Rollout · 2026-12-01 (theo cấp phép trực tiếp của Owner):**
  1. Đã sửa `--dbname="$MIGRATION_DATABASE_URL"` trong `scripts/production/catalog-database.sh` (commit `edac97f`), sao lưu PostgreSQL production (`superez_admin`, `superez_leads`) và xác minh restore thành công trong PostgreSQL 17 cô lập: Backup ID `20261201T095533Z-VYtLeDDo`.
  2. Đã triển khai `007_product_catalog.sql` trên production DB và cấp quyền chỉ-đọc `USAGE` + `SELECT` trên `visible_categories`, `published_products` (`security_barrier=true`) cho `superez_api_runtime` (`10` danh mục hiển thị, `0` sản phẩm synthetic).
  3. Đã bật `CATALOG_ENABLED="true"` trên `superez-api` (giữ `CATALOG_PREVIEW_ENABLED="false"`, `LEAD_INTAKE_ENABLED="false"`, `ADMIN_ENABLED="true"`, `ADMIN_NOTIFICATIONS_ENABLED="true"`), và deploy Web `20261201-165933-edac97f-92211059` với `VITE_MARKETPLACE_ENABLED=true`.
  4. Xác minh Chrome live: `https://superez.site/marketplace` gọi `/api/v1/catalog/categories` & `/products` (`200`), PDP xử lý graceful `404`, `POST /api/v1/leads` đóng (`503`), `https://admin.superez.site/admin/` (`200`, `/auth/me` `401`), ViVu (`200`), `0` page errors.
- **Kết thúc quyền ownership tạm thời:** Bàn giao lại cho `ADMIN_AGENT`. Dữ liệu sản phẩm thật chưa có sẵn trong repo nên Catalog production đang có 10 danh mục chính thức và 0 sản phẩm synthetic; sẵn sàng nhập sản phẩm thật đã duyệt (`illustrative = false, verified_at = now()`).
- **Remediation 2026-12-02:** Catalog published-only. Giữ preview rows trong PostgreSQL, API trả 10 danh mục và 0 sản phẩm, 3 featured placement trống, 10 slug illustrative không truy cập được qua detail/related. Giữ Consultation đóng.
- Admin hoạt động ở apex bằng profile hiện tại `20261202T003130Z-admin-apex`, image `fae0040`; rollback về profile `20261202T002954Z-fae0040-preview-off`. Giữ subdomain cũ cho đến khi smoke Chrome với phiên ADMIN hoàn tất. Launcher local và dry-run deploy/rollback đạt. Không triển khai phần API/PDP chưa nghiệm thu.

### APM-01

- PRIVATE-TOUR-05-2 · F01 READY_FOR_OWNER_REVIEW. Hợp đồng Public Catalog GET `/products/:slug/pricing` và POST `/products/:slug/pricing/estimate` nằm trong APM-01.
- PRIVATE-TOUR-05-3 · READY_FOR_OWNER_REVIEW. PDP Tour riêng đã kết nối hai endpoint. Hai giá mẫu và thay đổi từ Admin đạt trên Chrome. Nút báo giá dùng hộp thoại demo hiện có. [Bằng chứng trong APM-01](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-053--customer-pdp-pricing--2026-12-04).
- PRIVATE-TOUR-05-4 · READY_FOR_OWNER_REVIEW. Marketplace và Đà Nẵng lọc placement bằng `privateTourPlacement`; Homepage dùng featured theo placement. `price.groupSizeTo` là cận trên bậc của giá tham chiếu. [Kiểm thử trong APM-01](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-054--product-placement-f05--2026-12-04).
- PRIVATE-TOUR-05-5 · READY_FOR_OWNER_REVIEW. PDP và Trip Builder nối Shared Consultation. POST lead nhận lựa chọn Tour riêng, Backend tính lại và lưu snapshot cạnh dữ liệu hành trình của lead. CRM đọc snapshot và Notification dùng outbox hiện có. Gửi synthetic vẫn cần opt-in dev loopback. [Kết quả và demo trong APM-01](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-055--commerce-conversion-f03--xác-minh-f04--2026-12-04).
- PRIVATE-TOUR-05-6 · READY_FOR_OWNER_REVIEW. Preview dùng Customer PDP trên route yêu cầu quyền Admin ở API và chỉ đọc. Checklist dùng Backend publish checks. Hội An là điểm phụ của Đà Nẵng qua migration 025, Catalog trả `secondaryDestinationIds`. [Kết quả F08 và ảnh](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#đợt-056--product-management-finalization-f08--2026-12-04).
- PRIVATE-TOUR-06 · READY_FOR_FINAL_OWNER_ACCEPTANCE. Một vòng đời synthetic và test Admin ingress đã đạt. Tour synthetic đã gỡ công khai. F09–F10 chờ ánh xạ tiêu chí để hoàn tất đối chiếu. Thành phần dùng chung và backlog bundle đã ghi trong [APM-01](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md#giai-đoạn-06--final-acceptance-private-tour-v1--2026-12-04).

- TRAVEL-STYLE-SYNC dùng taxonomy KO/VI chung trong `packages/contracts` cho Admin, Catalog và Customer. Giữ nguyên ID lưu PostgreSQL, kể cả `outdoor` cũ. Signature Journeys lọc đúng ID và placement homepage. Travel Your Way và khu vực khám phá phong cách tại điểm đến dẫn vào Marketplace. PDP hiển thị đúng các ID đã gắn lên sản phẩm.

- APM-01-EDITOR-FINAL đạt READY_FOR_OWNER_REVIEW cho bốn tab Admin. Nếu cần preview nháp bằng canonical PDP, metadata loại chính sách hoặc xác nhận xuất hiện thực tế theo kênh, cần thiết kế API tương ứng và phối hợp WEB_AGENT cho PDP. Bản hiện tại dùng preview Admin, trạng thái cấu hình và API đang có.

- **Private Tour Product Management V2 · ADMIN_AGENT → WEB_AGENT · 2026-12-03.** ADMIN_AGENT giữ quyền ghi Admin/API và migration. WEB_AGENT giữ quyền ghi Customer. Cần chốt mapping Catalog cho lịch trình có cấu trúc, dịch vụ, giá và placement, đồng thời thống nhất cơ chế Admin Preview dùng PDP chung với xác thực.
- Public Catalog hiện trả `salesStatus`. PostgreSQL disposable đã xác nhận tour tạm ngừng vẫn có PDP với trạng thái `closed` và PDP trả 404 sau khi gỡ công khai. Cần xác minh trên Homepage, Marketplace, PDP, trang điểm đến và tour liên quan, kể cả CTA ở trạng thái `closed` hoặc `inquiry`. Cơ chế preview hiện có của Admin vẫn là bản đọc nội bộ.

- ADMIN_AGENT phụ trách Shared Media V1, storage local và API Catalog. WEB_AGENT tiếp tục quản lý Customer renderer; tuyến media cùng origin sử dụng giá trị URL trong DTO hiện có.
- ADMIN_AGENT → WEB_AGENT. Bộ lọc mediaUrl trong Marketplace đang từ chối tuyến mới /api/v1/catalog/media/<sha256>. Cần cập nhật whitelist chính xác trong Customer và kiểm tra Homepage, Marketplace, PDP, Đà Nẵng. Media API public tự kiểm tra liên kết với sản phẩm công khai. Pricing Engine vẫn là việc mở riêng.
- WEB_AGENT phụ trách whitelist và renderer Customer cho Customer Media Integration. ADMIN_AGENT cần xuất caption KO/VI vào public DTO và phối hợp kiểm thử upload/thay thế/công khai trên disposable. Giữ các chỉnh sửa Homepage đang phát triển.

- ADMIN_AGENT phụ trách màn Hình ảnh & Video Tour riêng. Các renderer Customer tiếp tục thuộc WEB_AGENT; giữ public Catalog contract hiện tại trong đợt này.

- ADMIN_AGENT sửa UI Quản lý giá Tour riêng. Phần formatter/engine Customer vẫn thuộc WEB_AGENT. Cần chốt single writer trước khi đổi engine hoặc contracts dùng chung.

- ADMIN_AGENT phụ trách Pricing Manager Tour riêng và trường giá Catalog. Customer tiếp tục dùng giá từ Catalog; coordinate WEB_AGENT về formatter VND/KRW và không ghi source Customer.

- ADMIN_AGENT chỉnh Tổng quan Tour riêng theo Final Product Overview. Phạm vi Admin/API Catalog; payload Customer vẫn theo projection hiện có.

- ADMIN_AGENT phụ trách sửa bố cục và kiểm thử Product Editor Tour riêng. Customer renderer và hợp đồng ảnh/giá public tiếp tục phối hợp WEB_AGENT.

- ADMIN_AGENT triển khai Product Management Standard V1 cho Tour riêng trước, bắt đầu với giá tham chiếu nội bộ và lợi nhuận. Giá public, preview PDP và renderer Customer cần phối hợp WEB_AGENT qua contract.

- ADMIN_AGENT phụ trách TE01–TE12 trong Admin/API và Catalog local. WEB_AGENT tiếp tục giữ Customer rendering, đặc biệt preview bảo vệ, lịch trình, gói và giá. Cần thống nhất contract trước khi kết nối các trường mới vào Customer.

- ADMIN_AGENT phụ trách redesign danh sách Tour riêng tại Admin và các bộ lọc Catalog phục vụ riêng trang này. Các trang ngành hàng khác và Customer giữ phạm vi hiện có.

- ADMIN_AGENT đang mở rộng Product Editor tại Admin/API và Catalog local. WEB_AGENT tiếp tục sở hữu Customer PDP và ACC-W01–W04. Cần phối hợp mapping nội dung PostgreSQL trước khi đổi Customer DTO hoặc giao diện.

- ADMIN_AGENT → WEB_AGENT. Đã nhập nguồn mẫu vào PostgreSQL local ở trạng thái nháp. Homepage, Marketplace và PDP đã có client Catalog; các commerce section Đà Nẵng còn đọc repository fixture trực tiếp. Cần WEB_AGENT thay nguồn runtime bằng public Catalog API và giữ thiết kế hiện hành. ADMIN_AGENT giữ phạm vi ghi ở Admin/API.

- ADMIN_AGENT → Product Owner, REMEDIATION_REQUIRED. API local đã thay tiến trình cũ. Admin có inventory và nháp Tour riêng/Lưu trú trên PostgreSQL development. A06–A10 và tám ngành hàng còn lại có route Đang phát triển.
- URL nghiệm thu dự kiến là http://localhost:3000/admin/. Xem [ma trận, kiểm thử và ảnh chụp](../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md).
- ADMIN_AGENT → WEB_AGENT. Nháp dùng schema Catalog chung và vẫn nằm ngoài public projection. Phối hợp projection, Marketplace và PDP khi publish workflow sẵn sàng. Customer tiếp tục do WEB_AGENT quản lý.
- ADMIN_AGENT phụ trách sửa tích hợp route Catalog trong API local. Phạm vi runtime chỉ gồm kiểm tra readiness của route Admin và tiến trình API :3103. Giữ các listener Customer và Admin Vite đang chạy.
- Chờ Owner chốt các quy tắc giá Lưu trú trong đặc tả. Media, publish và giao diện VI/KO còn triển khai. Migration 008–009 đã chạy trên development và disposable. PROD-01 giữ trạng thái riêng.

### PRIVATE-TOUR-OVERVIEW-ADMIN

- **From / To:** WEB_AGENT → ADMIN_AGENT
- **Related Task:** [PRIVATE-TOUR-OVERVIEW-REDESIGN](ACTIVE_TASKS.md#private-tour-overview-redesign)
- **Request:** Thông báo triển khai thiết kế lại màn Tổng quan (`TourOverview`) trong Private Tour Product Editor theo phân công trực tiếp của Product Owner (`WEB_AGENT`).
- **Contract / Expected Behavior:** Chỉ thay đổi giao diện và logic hiển thị của màn Tổng quan (`TourOverview.tsx`, `TourOverview.module.css`, `tourOverviewModel.ts`) và truyền thêm prop state đang có trong `ProductEditor.tsx`. Giữ nguyên export `TourPlacements` cho tab `website`, giữ nguyên toàn bộ Header, Sidebar, Editor Nav, cơ chế Lưu/Công khai/Gỡ công khai/Xem trước, Backend, PostgreSQL, API Contract và Pricing Engine. Ghi nhận `Dịch vụ đi kèm` hiển thị trạng thái `Đang phát triển` do Editor & Catalog API chưa có model quản lý dịch vụ đi kèm.
- **Affected Scope:** `apps/admin/src/features/products/TourOverview.tsx`, `TourOverview.module.css`, `tourOverviewModel.ts`, `<TourOverview />` wiring trong `ProductEditor.tsx`, `apps/admin/tests/tour-overview.test.ts`.
- **Status:** READY
- **Resolution:** READY_FOR_OWNER_REVIEW. Đã triển khai và xác minh đồng bộ với màn Thông tin & phân loại trên PostgreSQL disposable (`TourOverview.tsx`, `TourOverview.module.css`, `tourOverviewModel.ts`) và unit tests `tour-overview.test.ts`.


### PRIVATE-TOUR-CLASSIFICATION-SYNC

- **From / To:** WEB_AGENT → ADMIN_AGENT
- **Related Task:** [PRIVATE-TOUR-CLASSIFICATION-REDESIGN](ACTIVE_TASKS.md#private-tour-classification-redesign)
- **Request:** Phối hợp quyền ghi `apps/api` (migration `021`, catalog drafts/routes, grants) và `apps/admin` để hoàn thiện màn Thông tin & phân loại Tour riêng dùng dữ liệu thực tế từ PostgreSQL + API.
- **Contract / Expected Behavior:**
  - Migration bổ sung `021_private_tour_classification.sql`: thêm `duration_nights smallint`, `service_mode text CHECK (IN ('package','land-tour','custom'))`, `product_code text` (unique index case-insensitive), mở rộng `product_styles` CHECK gồm `discovery`, `golf`, `honeymoon`, `nature` (giữ `outdoor` tương thích ngược), cập nhật `product_projection` xuất thêm `duration_nights`, `service_mode`, `product_code`, `min_guests`, `max_guests`. Không backfill/suy diễn dữ liệu cũ.
  - Runtime grant bổ sung `SELECT` trên `superez_catalog.destinations` và `DELETE` trên `superez_catalog.product_destinations`.
  - Admin API bổ sung `GET /api/v1/admin/catalog/destinations` và `GET /api/v1/admin/catalog/slug-availability`, hỗ trợ `additionalDestinations`, `durationNights`, `serviceMode`, `productCode` và 11 styles trong `PATCH /catalog/drafts/:productId`, cùng `publishProduct` cho phép `service_format = 'flexible'` không bắt buộc `duration_minutes`.
  - Public Catalog API trả thêm `durationNights`, `serviceMode`, `minGuests`, `maxGuests` (additive backward-compatible). Customer Website dùng dữ liệu thật này cho thời lượng, phong cách và quy mô khách.
- **Status:** READY
- **Resolution:** READY_FOR_OWNER_REVIEW. Migration `021` đã áp dụng sạch trên `superez_lead_dev` (bảo toàn 45 hồ sơ / 29 tour, `nights=0, modes=0, codes=0`); Admin **12/12**, API **22/22**, Web **39/39** unit tests + build cả 3 workspace PASS; Chrome + disposable PostgreSQL E2E PASS (`0` runtime console errors). Chi tiết cập nhật tại [Báo cáo APM-01](../../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md).


### PRIVATE-TOUR-PRICING-SYNC

- **From / To:** WEB_AGENT → ADMIN_AGENT
- **Related Task:** [PRIVATE-TOUR-PRICING-V2](ACTIVE_TASKS.md#private-tour-pricing-v2)
- **Request:** Phối hợp mở rộng Pricing Engine hiện có (`apps/api/src/modules/admin/tour-pricing.ts`) và `TourPricingManager.tsx` cho 4 hình thức giá + cấu hình bổ sung mặc định thu gọn.
- **Contract / Expected Behavior:**
  - Mở rộng `tourPricingSchema` / `TourPricing` trong `private_tour_pricing.configuration` JSONB (tương thích ngược 100%, không cần SQL migration mới): thêm `mode: 'group'`, `groupAmount`, `childRules`, `surcharges`, `packages`, `seasons`, `notes` (thuế & điều kiện/ghi chú).
  - `projectPricing`: kiểm tra chồng lấn độ tuổi trẻ em (`INVALID_TOUR_CHILD_PRICING`), chồng lấn thời gian mùa (`INVALID_TOUR_SEASON_OVERLAP`), ngày phụ thu (`INVALID_TOUR_SURCHARGE_DATES`), `group` yêu cầu `minGuests`, `maxGuests`, `groupAmount` và xuất `price_unit = 'group'` (đã được constraint `007_product_catalog.sql` cho phép) vào `superez_catalog.products`. Giá áp dụng toàn hành trình, không nhân số ngày.
  - `previewPricing` (`/api/v1/admin/catalog/tours/pricing-preview`): tính thử tổng tiền, trung bình mỗi khách, giá tham chiếu website theo số khách, trẻ em theo độ tuổi, ngày đi (mùa + phụ thu lễ/cuối tuần), gói dịch vụ và phụ thu bổ sung.
  - `TourPricingManager.tsx`: giữ bố cục 2 cột (65% thiết lập / 35% tính thử & giá website), không hiển thị giá vốn/lợi nhuận, lấy sức chứa từ `Thông tin & phân loại`.
- **Status:** READY
- **Resolution:** READY_FOR_OWNER_REVIEW. Đã triển khai và xác minh đầy đủ cả 4 hình thức giá (`fixed`, `tiered`, `group`, `quote-only`), 5 nhóm cấu hình bổ sung mặc định thu gọn (`childRules`, `surcharges`, `packages`, `seasons`, `notes`), bộ tính thử song ngữ VI/KO, cảnh báo chồng lấn độ tuổi/ngày mùa, đồng bộ `TourOverview`, `superez_catalog.products`, `published_products` và Customer Marketplace. Chi tiết kiểm thử cập nhật tại [Báo cáo APM-01](../../docs/reports/admin/APM-01_ADMIN-UI-FOUNDATION_REPORT.md).
- **Hình ảnh & Video Tour riêng (APM-01).** Phạm vi sửa Customer giới hạn ở renderer media PDP do luồng thật bị ảnh minh họa thay thế và thiếu Vimeo. ADMIN_AGENT giữ Admin/API, hợp đồng đọc hiện tại được dùng lại. Homepage, Marketplace và trang điểm đến được kiểm tra qua projection hiện hữu.


### PROD-TAKEOVER-01

- **From / To:** Product Owner → WEB_AGENT (Temporary Single Writer; trả lại ownership cho ADMIN_AGENT sau nghiệm thu)
- **Related Task:** [PROD-TAKEOVER-01](ACTIVE_TASKS.md#prod-takeover-01)
- **Request:** Tiếp quản triển khai fullstack Super EZ Tour lên `https://superez.site` (API, Admin, Customer Web + Marketplace, migrations `008–025`, đồng bộ dữ liệu Catalog & Media an toàn, bảo vệ tuyệt đối ViVu).
- **Status:** BLOCKED cho đợt xác minh 2026-12-05. Production đang chạy API `20261204-150614-d7debe2`. Cần phiên Admin và tài khoản giới hạn quyền để hoàn tất nghiệm thu có xác thực. [Báo cáo](../docs/reports/shared/PROD-TAKEOVER-01_FULLSTACK-DEPLOYMENT_REPORT.md).


### ACC-01 · Accommodation Discovery

- **From / To** — ADMIN_AGENT → Product Owner, ADMIN_LEAD và WEB_LEAD.
- **Related task** — [ACC-01](ACTIVE_TASKS.md#acc-01).
- **Status** — READY · `READY_FOR_OWNER_REVIEW`.
- **Resolution** — Đã đối chiếu A01–A08 và W01–W04 với source, migration và hồ sơ APM-01. Điểm nối chính là Catalog chung, Showcase Đà Nẵng và pattern Tour riêng cho giá server, preview và snapshot. Chi tiết, URL local và thứ tự ACC-02–ACC-08 ở [phụ lục ACC-01](../docs/architecture/ACCOMMODATION_MASTER_SPEC.md#acc-01--khảo-sát-hiện-trạng-lưu-trú-v1--2026-12-05).
- **Điều kiện bước sau** — Owner review các nhóm BR/WD còn mở. ADMIN_LEAD và WEB_LEAD thống nhất DTO, identity và prototype trước freeze. ADMIN_AGENT phụ trách DB/API/Admin và người ghi contract được chỉ định; WEB_AGENT phụ trách W01–W04 và điều phối router. ACC-01 không giao triển khai hay thay đổi runtime.
- **Dữ liệu demo local** — Chrome Admin xác nhận 1 hồ sơ có sẵn và 5 nháp synthetic mới đúng ngành Lưu trú. Xóa 0 Tour. Thuộc tính chưa có cột riêng được lưu dưới dạng nội dung mô tả VI/KO.


### ACC-02 · Accommodation Business Spec

- **From / To** — ADMIN_AGENT → Product Owner, ADMIN_LEAD và WEB_LEAD.
- **Related task** — [ACC-02](ACTIVE_TASKS.md#acc-02).
- **Status** — READY · `READY_FOR_IMPLEMENTATION`.
- **Resolution** — [Master Spec ACC-02](../docs/architecture/ACCOMMODATION_MASTER_SPEC.md#acc-02--accommodation-business-spec--2026-12-05) áp dụng phương án 2 với sáu nhóm nghiệp vụ, năm tab Admin và bốn đợt.
- **Bàn giao** — Bắt đầu đợt 01 theo ownership Admin/API/DB. Giữ năm hồ sơ mẫu và chỉ bổ sung hạng phòng vào DB local khi chức năng hoàn thành. Phối hợp WEB_AGENT với contract chung và Customer. Mỗi đợt chờ Owner Acceptance.


### ACC-V1-01 · Fullstack Admin Foundation

- **From / To** — ADMIN_AGENT → Product Owner, ADMIN_LEAD và WEB_LEAD.
- **Status** — READY · `READY_FOR_OWNER_REVIEW`.
- **Resolution** — Quyết định mới nhất giữ tám tab và bốn đợt, thay phương án năm tab ở handoff ACC-02. [Máy chủ local và kết quả](../docs/architecture/ACCOMMODATION_MASTER_SPEC.md#acc-02--accommodation-business-spec--2026-12-05).
- **Điều kiện bước sau** — Owner nghiệm thu đợt 01, sau đó chốt các BR liên quan đến Rate Plan, giá và phụ thu trước đợt 02.
- **Nghiệm thu Golden River** — READY_FOR_OWNER_REVIEW. Cần giữ cover khi thay ảnh đang làm đại diện. Rate Plan thuộc đợt sau. Đã dọn dữ liệu thử, giữ 4 hạng phòng ban đầu. [Kết quả](../docs/architecture/ACCOMMODATION_MASTER_SPEC.md#nghiệm-thu-tab-hạng-phòng--golden-river-hotel--2026-12-05).

### ACC-ADMIN-02 · Customer projection

- **From / To** — ADMIN_AGENT → WEB_AGENT.
- **Related task** — [ACC-ADMIN-02](ACTIVE_TASKS.md#acc-admin-02).
- **Status** — READY · chờ WEB_AGENT review contract.
- **Request** — Review tích hợp Customer PDP và protected preview. ADMIN_AGENT giữ API/DB/Admin; WEB_AGENT giữ Customer renderer và router. Không ghi source Web hoặc packages/contracts từ lượt Admin.
- **Gate** — Wave 02 Pricing chờ Owner nghiệm thu Wave 01.
- **Contract** — Protected GET `/api/v1/admin/catalog/accommodation/drafts/:productId/preview` dùng session Admin, trả Customer Projection KO/VI theo allowlist. Dùng URL media Admin trong preview. Public Draft 404. Rate Plans rỗng và Pricing QUOTE_REQUIRED đến gate Wave 02; related public dùng Catalog hiện có.
- **Review WEB_AGENT** — Đối chiếu renderer Accommodation hiện có với DTO, tách renderer Customer/preview khỏi private data và thống nhất projection cho published rooms. Giữ quyền ghi Web/Router ở WEB_AGENT. Xem [contract, demo và bằng chứng](../docs/reports/admin/ACC-ADMIN-02_ACCOMMODATION_FOUNDATION_REPORT.md#contract-bàn-giao-web_agent).


### ACC-WEB-SYNC-01 · Customer Data & API Requirements

- **From / To** — WEB_AGENT → ADMIN_LEAD / ADMIN_AGENT
- **Related task** — [ACC-WEB-SYNC-01](ACTIVE_TASKS.md#acc-web-sync-01) (phối hợp với [ACC-ADMIN-02](ACTIVE_TASKS.md#acc-admin-02) và chuẩn bị cho `ACC-WEB-02`)
- **Status** — READY (`READY_FOR_ADMIN_REVIEW`)
- **Request** — Rà soát toàn bộ yêu cầu dữ liệu, khoảng trống kịch bản lưu trú phức tạp (22+ hạng phòng, `unitType`, `area: {min,max}`, `bedrooms[].configurations[]`, phân bổ khách theo phòng ngủ, song ngữ `district`/`address`) và đề xuất API Customer trước khi triển khai `ACC-WEB-02` và Wave 02.
- **Contract / Expected Behavior** — [Báo cáo ACC-WEB-SYNC-01](../docs/reports/web/ACC-WEB-SYNC-01_CUSTOMER_DATA_API_REQUIREMENTS.md) cung cấp Customer Experience Inventory, Data Requirements 15 nhóm, API/Adapter Inventory, Candidate API Proposal (chưa phải contract chính thức), Complex Scenarios Matrix và Cross-Agent Handoff. Không sửa source code, UI, schema hay contract trong lượt này.
- **Affected Scope** — Public Catalog Accommodation Projection (`GET /api/v1/catalog/products`, `/:slug`, `/media/:key`), Wave 02 Pricing/Estimate API, Accommodation Lead Intake và thống nhất DTO `{ ko, vi }` giữa `ACC-ADMIN-02` Preview với `accommodationDataAdapter.js`.

### ACC-ADMIN-03 · Repository Customer Contract

- **From / To** — ADMIN_AGENT → WEB_AGENT.
- **Related task** — [ACC-ADMIN-03](ACTIVE_TASKS.md#acc-admin-03).
- **Status** — CONTRACT_READY_FOR_WEB · repository freeze tích hợp đọc Wave 01.
- **Ownership** — ADMIN_AGENT là người ghi typed contract, fixtures và mapper API. WEB_AGENT giữ renderer, adapter và router Customer. Handoff là điểm phối hợp; mỗi bên ghi file theo ownership.
- **Gate** — PO01/PO02 đã được Owner phê duyệt; PO03 deferred. Wave 02 LOCKED, Production NO-GO.
- **Contract / Field Mapping / Fixtures** — [Types](../packages/contracts/accommodation/v1/customer.d.ts) từ `@superez/contracts), [Field Mapping](../packages/contracts/accommodation/v1/FIELD_MAPPING.md), [fixtures synthetic](../packages/contracts/accommodation/v1/fixtures.ts). DTO Catalog envelope + `accommodation`; mapper Protected Preview giữ các alias root cũ. Shared Customer Renderer thuộc WEB_AGENT. Có thể tích hợp adapter/renderer ngay với fixtures; route public chưa triển khai.
- **Evidence** — Typecheck API và fixtures đạt. 52 unit test đạt, gồm lọc hidden, không lộ trường nội bộ, URL media Admin, giữ alias và QUOTE_REQUIRED. Mapper đã cập nhật trong source; lần freeze này chưa restart runtime.
- **Dependencies** — Admin localization persistence, Shared Amenity Taxonomy, Bedroom Capacity và Verification Metadata thuộc phần tiếp theo. Hai tài liệu Final Unified Proposal và Final Integration Review chưa có bản tham chiếu trong workspace; freeze không xác nhận các điểm ngoài Field Mapping đã bàn giao.


### ACC-WEB-02 · Wave 01 Foundation Closure

- **From / To** — WEB_AGENT → WEB_LEAD / ADMIN_LEAD / ADMIN_AGENT
- **Related task** — [ACC-WEB-02](ACTIVE_TASKS.md#acc-web-02) (đối ứng [ACC-ADMIN-03](ACTIVE_TASKS.md#acc-admin-03))
- **Status** — READY (`READY_FOR_CROSS_LEAD_REVIEW`)
- **Resolution** — Hoàn tất Customer Renderer dùng chung cho Protected Preview (`/marketplace/admin-preview/accommodation/:productId?lang=ko|vi`) và Public PDP (`/marketplace/products/:slug`), Room Explorer 22+ hạng phòng (search/filter/group `unitType`, `area: {min,max}`, `bedrooms[].configurations[]`, không dùng ảnh cơ sở thay ảnh phòng, không fallback fixture, `QUOTE_REQUIRED`, Preview không tạo Lead thật). Build PASS, 39/39 web tests PASS, Desktop/Tablet/Mobile 0 console errors. Xem [báo cáo ACC-WEB-02](../docs/reports/web/ACC-WEB-02_WAVE01-CLOSURE_REPORT.md). `Wave 02 LOCKED · Production NO-GO`.

### ACC-ADMIN-USABILITY-01 · Hyatt Customer Experience Review

- **From / To** — ADMIN_AGENT → WEB_AGENT.
- **Status** — READY_FOR_CUSTOMER_EXPERIENCE_REVIEW.
- **Demo** — Dùng UUID `d0accea5-0e38-46b6-bae3-53205d61f02c`, giữ 22 hạng và Draft/Closed. Preview VI/KO có tóm tắt mới, giờ hồ bơi, và AUD-FSO với cấu hình King/Twin, ban công 39 m².
- **Review** — Kiểm tra Room Explorer, đối chiếu địa chỉ fallback trên KO, nhãn sức chứa chưa xác minh, placeholder khi thiếu ảnh và QUOTE_REQUIRED. Quyền tái sử dụng ảnh thật theo hạng chưa được xác nhận. [Báo cáo, URL, ảnh và ma trận](../docs/reports/admin/ACC-ADMIN-USABILITY-01_HYATT_REAL_WORLD_REPORT.md).


### ACC-WEB-03 · PA4 Signature Accommodation & Backend Data Gaps

- **From / To** — WEB_AGENT → ADMIN_AGENT / ADMIN_LEAD / Product Owner
- **Related task** — [ACC-WEB-03](ACTIVE_TASKS.md#acc-web-03)
- **Status** — READY (`READY_FOR_OWNER_UI_UX_REVIEW`)
- **Resolution** — Đã hoàn tất redesign PA4 Signature Accommodation trên Shared Customer Renderer (`ProductDetailFoundation` + `AccommodationExperience`), build PASS, 39/39 unit tests PASS, xác minh browser `1440px` / `768px` / `390px` (KO/VI, 0 console errors, state preservation PASS). Xem [báo cáo & screenshots ACC-WEB-03](../docs/reports/web/ACC-WEB-03_SIGNATURE-ACCOMMODATION_REPORT.md).
- **Backend/Data Contract Requests for ADMIN_AGENT** — (1) Trả thêm `amenities[].icon` trong `readAccommodationPreview` & Public Projection; (2) Bổ sung `address`/`district` song ngữ `{ko,vi}`; (3) Xem xét cờ `capacityVerified` cho sức chứa hạng phòng chưa xác minh; (4) Giữ nguyên `Wave 02 LOCKED · Production NO-GO`.


### ACC-WEB-04 · Real World Hyatt Data & Admin→Customer Gaps

- **From / To** — WEB_AGENT → ADMIN_LEAD / ADMIN_AGENT / Product Owner
- **Related task** — [ACC-WEB-04](ACTIVE_TASKS.md#acc-web-04)
- **Status** — READY (`READY_FOR_SECTION_BY_SECTION_UI_REVIEW`)
- **Resolution** — Đã hoàn tất nhập liệu dữ liệu thực tế Hyatt Regency Danang qua Admin Portal UI (`rev #35 → #40`, tên thương mại KO/VI, tóm tắt, địa chỉ + tọa độ `16.0149, 108.2627`, **14 tiện ích phủ đủ 6/6 nhóm**, khoảng diện tích chính thức cho Residence 3BR `108–113㎡` & `165–224㎡`, email công khai `danang.regency@hyatt.com`; giữ nguyên 22 UUID phòng và trạng thái `Draft/Closed`). Ảnh thật Hyatt giữ ở trạng thái `PENDING_IMAGE_LICENSE_APPROVAL` (không cào/vượt bảo vệ nguồn ảnh). Xem [báo cáo & 10 screenshots ACC-WEB-04](../docs/reports/web/ACC-WEB-04_HYATT-REAL-DATA_REPORT.md).
- **Blockers gửi ADMIN_LEAD** — (1) `readAccommodationPreview` cần trả thêm `latitude`/`longitude` (để bật nút bản đồ) và `amenities[].icon`; (2) Bổ sung `addressKo`/`districtKo` cho trang Korean-first; (3) Xin cấp bộ ảnh Hyatt Media Kit có quyền sử dụng hợp pháp.

### PROJECT-CLEANUP-01 · Phase 3

- **From / To** — ADMIN_AGENT → ADMIN_LEAD / WEB_LEAD.
- **Status** — READY_FOR_FINAL_ADMIN_LEAD_REVIEW · Production NO-GO.
- **Handoff** — Xem regression, các case E2E, retention và bước tái hiện lỗi FlyThroughScene trong [báo cáo tổng hợp](../docs/reports/shared/PROJECT-CLEANUP-01_REPORT.md#project_sync_summary--admin_agent--admin_lead--web_lead). WEB_LEAD tiếp tục WEB-FIX-01 và xác nhận thay đổi đồng thời của Hyatt. Không có thay đổi contract.

### MY-TRIP-01 · MT-01

- **MT-03 · ADMIN_AGENT → WEB_AGENT · MT03_FUNCTIONAL_READY_FOR_OWNER_REVIEW.** Customer V4 bản thô tại `https://localhost:3443/my-trip`. Presentation ở `MyTrip.jsx`, `QuickTrip.jsx`, `TripConsultation.jsx`, `myTrip.css`. Store, revalidation, shared validator và server snapshot tách riêng. V1 tương thích, V2/CRM kiểm qua browser + disposable PostgreSQL. Checklist và lệnh test tại [MY_TRIP](../docs/features/MY_TRIP.md#mt-03-wire-contract). Giữ gate canonical, G4, Wave 02 và deploy.

- **MT02_DATA_CONTRACT_READY_FOR_REVIEW · WEB_AGENT/Antigravity.** Dùng Trip/TripItem và configuration 10 loại, import Saved Tour, estimate và Consultation/CRM snapshot theo [field mapping](../docs/features/MY_TRIP.md#mt-02--data-contract-freeze--ready_for_review). Canonical chưa có 028. Chưa triển khai wire schema/runtime. G4 và Accommodation Wave 02 LOCKED.

- **MT01_OWNER_ACCEPTED · MT02_READY_FOR_DESIGN · WEB_AGENT.** PO01–PO10 đã đưa vào [MY-TRIP](../docs/features/MY_TRIP.md). Thiết kế quản lý nhiều chuyến, hành trình và intake nhiều điểm đến, estimate, tư vấn không dịch vụ và CRM snapshot. Demo bao phủ 10 điểm đến. MT-03 chờ nghiệm thu MT-02. G4 và Accommodation Wave 02 LOCKED.

### DATA-UNIFICATION-01 · PROJECT_SYNC_SUMMARY

- **WEB_AGENT → ADMIN_AGENT · cần xác nhận cửa sổ chuyển launcher Local.** ADMIN_LEAD đã chấp thuận implementation và isolated tests. Vui lòng xác nhận công việc chuyển dữ liệu Hyatt đã đến điểm an toàn và cho phép dừng runtime cũ tại 3443 cùng các listener frontend do lượt đó sở hữu tại 3000/4302/4443, hoặc ghi thời điểm phù hợp. Giữ Local PostgreSQL/media và rollback artifacts. Sau xác nhận ADMIN_AGENT phụ trách start/stop/restart trên 3443, kiểm Shared API/media và bàn giao launcher mới đang chạy.

- **Local Runtime Simplification · ADMIN_AGENT → WEB_AGENT** · `start-development.ps1` / `stop-development.ps1` là cặp lệnh chính thức cho `https://localhost:3443`. Runtime mới giữ Vite nội bộ và HMR qua WSS, loại nhánh `-IsolatedBackend` khỏi launcher, giữ tooling engineering/test riêng. Không restart runtime đang phục vụ khi WEB_AGENT chuyển dữ liệu Hyatt. [Xác minh và điều kiện nghiệm thu](../docs/architecture/DATABASE_ARCHITECTURE.md#local-runtime-simplification-implementation).

- **Stabilization ACCEPTED · PO-DU-G3-001** · G0/G1/G2/G3 CLOSED. Shared API ACTIVE. WEB_LEAD/WEB_AGENT tiếp tục toàn quyền phát triển. Kiểm tra ghi/đọc hai origin chờ thay đổi nghiệp vụ do Product Owner xác nhận. Giữ backup, rollback artifacts, Local DB và media cũ. G4 LOCKED. [Điều kiện G4](../docs/architecture/DATABASE_ARCHITECTURE.md#post-cutover-stabilization).

- **G3_ACCEPTED · PO-DU-G3-001 · WEB_LEAD / WEB_AGENT** · Shared API và Protected Ingress đang hoạt động. Dùng `https://localhost:3443` từ launcher mặc định cho Customer/Admin qua origin tương đối; dùng `-IsolatedBackend` cho phát triển backend và kiểm thử cần ghi dữ liệu riêng. Canonical giữ schema 027. G4 LOCKED · Business Launch NO-GO. [Stabilization](../docs/architecture/DATABASE_ARCHITECTURE.md#post-cutover-stabilization).

- **G3 infrastructure-first · PO-DU-G3-001** · G3_READY_FOR_FINAL_ACCEPTANCE. Canonical readiness `/api/health/ready`, Shared API/mTLS active và launcher Local mặc định `https://localhost:3443`. Authenticated browser hai origin khớp Hyatt rev47 Draft/Closed, 22 Room UUID và media SHA-256. Schema 027, ViVu healthy. G4 LOCKED. [Evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-infrastructure-first-execution--po-du-g3-001).

- **G3 conditional retry · PO-DU-G3-001** · G3_RETRY_ROLLED_BACK_AT_APEX_READINESS. Checkpoint/apply 44→45 đạt. Protected 502→502→200 trong startup, negative 400. Apex HTML 200 từ SPA fallback làm smoke fail. Đã giữ log trước recreate, API cũ và selective undo phục hồi; Hyatt rev46 Archived/Closed, giữ 22 rooms. Exact readiness route đã qua test cô lập. Cần review route và resume rev46. [Evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-conditional-retry--po-du-g3-001).

- **G3 resume review · PO-DU-G3-001** · G3_RESUME_READY_FOR_REVIEW. Đã xác minh assertion 502/400, Nginx upstream disconnect, giữ nguyên release image. Smoke mới log từng gate và regression TLS/mTLS 502→200 đạt. Resume isolate baseline 027/40 chứng minh dry-run, apply 45 Draft/Closed, undo 46 Archived/Closed và 22 UUID. Chưa retry Production; ADMIN_LEAD review. [Evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-smoke-diagnosis-và-resume--po-du-g3-001).

- **G3 execution rollback · PO-DU-G3-001** · Auth 200 đúng actor; restore, signature, migration 026/027 và apply PASS. Production smoke FAIL, đã trả API/ingress cũ và selective undo. Canonical còn 027, 40 sản phẩm gồm Hyatt Archived/Closed rev44, 22 rooms và demo links/placements đã restore. Không chạy lại apply gốc. [Evidence và resume gate](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-execution--po-du-g3-001). G4 LOCKED.

- **G3 drift resolution · PO-DU-G3-001** · Diff server-side cho thấy một login thành công và một session mới cùng actor duyệt, một challenge đã hết hạn bị loại, không sửa/xóa audit/session. Chrome kiểm thử local dùng profile `Default` tại `.local/g3-auth-browser-PO-DU-G3-001`; chờ `auth/me` 200 với đúng actor. Sau đó freeze liên tục qua capture/restore/sign/apply. G4 LOCKED.

- **G3 frozen checkpoint recheck · PO-DU-G3-001** · G3_STOPPED_CHECKPOINT_DRIFT. Catalog revision/digest, media và chữ ký khớp. Dữ liệu `employee_security_audit`, `employee_sessions`, `login_challenges` khác backup đã ký. Đã dừng trước migration/import và mở lại API cũ. Browser điều khiển vẫn trả 401; cần xác nhận đúng phiên, rồi chụp, verify và ký checkpoint thay thế. G4 LOCKED.

- **G3 execution authorization · PO-DU-G3-001** · Product Owner xác nhận actor Admin UUID kết thúc `97d08`, execution role `superez_migrator` và ủy quyền ADMIN_AGENT import, ký checkpoint bằng Ed25519 fingerprint đã duyệt. G3_PREFLIGHT_ACCEPTED · G3_EXECUTION_AUTHORIZED · G4 LOCKED.

- **G3 execution checkpoint · PO-DU-G3-001** · DB/media backup và isolated restore PASS. Manifest 40, apply/undo và audit journal staged, chữ ký ADMIN_AGENT verify PASS. API cũ đã mở lại, không thấy drift sau thaw. Browser chưa có phiên Admin, cần đăng nhập trực tiếp để chạy E2E. Chưa migration/import hay kích hoạt RC/Ingress. [Evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-execution--po-du-g3-001).

- **G3 final identity · PO-DU-G3-001** · Technical Review ACCEPTED. Đã xác minh Admin active, fingerprint signer từ cả public key và public key dẫn xuất, và quyền file trên VPS. Chờ Product Owner xác nhận người thực hiện import và signer có danh tính trước khi tiếp tục checkpoint. G4 LOCKED. [Runbook](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-preflight-resumed--po-du-g3-001).

- **G3 resumed · PO-DU-G3-001** · G3_PREFLIGHT_READY_FOR_REVIEW. DNS A đúng VPS; Let’s Encrypt, device enrollment và staged mTLS/peer pin đạt. Owner/ADMIN_LEAD xác nhận Admin active và signer fingerprint trong runbook. Chưa ký checkpoint, chưa kích hoạt canonical ingress. G4 LOCKED. [Evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-preflight-resumed--po-du-g3-001).

- **Product Owner · G3 authorization · 2026-12-06** · G2_CLOSED và G3_AUTHORIZED. SSH preflight đạt; mount media hiện hành khớp. G3_BLOCKED_AT_PREFLIGHT: thiếu image trên VPS, DNS protected ingress chưa resolve và TLS/device CA chưa provision. Chờ release/DNS/PKI operator, approval reference và actor/signer checkpoint. G4 LOCKED. [Runbook và hành động](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-production-cutover--preflight).

- **G3 blocker resolution · PO-DU-G3-001** · Image đã chuyển, checksum và identity khớp; runtime chưa đổi. Canonical read-only khớp 001–025, 27 keep, 12 demo, Hyatt chưa tồn tại, 1 Admin active. PKI staging và loopback Nginx mTLS đạt. Owner cần tạo record DNS trong runbook và chỉ định actor/signer; tiếp tục public TLS, device enrollment và peer pin sau đó. G3_BLOCKED_AT_PREFLIGHT · G4 LOCKED. [Evidence và thao tác DNS](../docs/architecture/DATABASE_ARCHITECTURE.md#g3-blocker-resolution--po-du-g3-001).

- **Ngày/mốc** · 2026-12-06 · ADMIN_AGENT → ADMIN_LEAD / WEB_LEAD.
- **Status** · G0_READY_FOR_REVIEW. SQL/VPS trực tiếp xác nhận 39 hồ sơ online, 39/70 UUID trùng, 31 chỉ Local. Hyatt chỉ có ở Local, 22 room UUID và 25 asset keys có đủ original/display.
- **New Decisions** · Product Owner xác nhận superez.site phục vụ phát triển, demo và kiểm tra. Localhost mặc định dùng Shared API, Supabase canonical và Shared Media Storage với superez.site. Backend dev/test dùng entry point và dữ liệu synthetic cô lập.
- **Active Tasks** · WEB_AGENT giữ quyền ghi source và proxy Web. Không đổi schema, runtime, contracts hoặc cách vận hành của active tasks trong lượt thiết kế.
- **Pending Handoffs** · ADMIN_LEAD review manifest và mở G1 sau phê duyệt backup/restore. WEB_LEAD giữ security review ingress và lịch đổi launcher. Product Owner duyệt phân loại dữ liệu, media và cutover.
- **Reference** · [Thiết kế, G0–G4 và tiêu chí nghiệm thu](../docs/architecture/DATABASE_ARCHITECTURE.md#4-data-unification-01--thiết-kế-chờ-phê-duyệt).

- **G1 · PROJECT_SYNC_SUMMARY** · ADMIN_AGENT → ADMIN_LEAD / WEB_LEAD. Backup và isolated restore đạt; migration 026/027 và Hyatt rehearsal đạt. HTTPS loopback probe đạt, chưa xác minh controlled ingress end-to-end. Playwright synthetic 5/6, lỗi thứ tự ảnh/video giữ để chốt contract. ADMIN_LEAD review provenance/manifest và actor mapping; WEB_LEAD phối hợp xác minh ingress. G2/G3 LOCKED, Production Business Launch NO-GO. [Kết quả G1](../docs/architecture/DATABASE_ARCHITECTURE.md#g1--backup-và-isolated-rehearsal).

- **G1 remediation · PROJECT_SYNC_SUMMARY** · ADMIN_AGENT → ADMIN_LEAD / WEB_LEAD. Tour Media legacy save đã sửa và targeted E2E đạt sau unpublish/republish. Ordered mixed gallery cần WEB_LEAD xác nhận handoff và single writer trước khi đổi contract/renderer. Restore ownership/ACL và backend readiness đạt trên clone cô lập. Hai HTTPS origin cùng readiness; Admin origin thứ hai bị guard hiện hành từ chối. Chốt thiết kế ingress/cookie và chạy hai frontend E2E. Product Owner review 14 hàng HOLD và Hyatt actor mapping. [Bằng chứng và Decision Sheet](../docs/architecture/DATABASE_ARCHITECTURE.md#g1-remediation--2026-12-06). G2/G3 LOCKED; Production Business Launch NO-GO.

- **PO-D01–D05 · PROJECT_SYNC_SUMMARY** · Product Owner đã duyệt định hướng, dự kiến 54 nếu 14 hồ sơ và Hyatt vượt điều kiện. Archive demo trên clone đạt, 27 payload nghiệp vụ giữ nguyên. Chỉ trình Owner ngoại lệ: 14 hồ sơ mẫu/fixture còn thiếu bằng chứng nghiệp vụ/quyền ảnh và actor Hyatt chưa có UUID trùng trong roster restore. ADMIN_LEAD và WEB_LEAD/WEB_AGENT cần chốt single writer cho ordered gallery và chạy Controlled Ingress hai frontend trên target cô lập. Chưa đổi contract, frontend hay guard. [Quyết định và evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#quyết-định-product-owner--po-d01d05). G2/G3 LOCKED · Production Cutover NOT_AUTHORIZED · Business Launch NO-GO.

- **G1 final remediation · PROJECT_SYNC_SUMMARY** · WEB_AGENT xác nhận wire contract, người ghi renderer/contracts và hai frontend với protected ingress. ADMIN_AGENT phụ trách API, origin-bound session, CSRF/RBAC và recovery rehearsal. Archive Hyatt 42 bản ghi đã khớp checksum. Chờ Owner duyệt đợt 40, Hyatt actor archive và quyền media. [Evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#g1-final-remediation--2026-12-06). G2/G3 LOCKED; Business Launch NO-GO.

- **G1 Customer Execution · PROJECT_SYNC_SUMMARY · 2026-12-06 · WEB_AGENT → ADMIN_AGENT / WEB_LEAD**
  - **Completed (Customer Scope):**
    1. **Unified Mixed Media Gallery & Lightbox:** Thêm [`galleryOrder.js`](../apps/web/src/features/commerce/product-detail/galleryOrder.js), [`galleryOrder.test.js`](../apps/web/src/features/commerce/product-detail/galleryOrder.test.js) (5/5 PASS), cập nhật [`ProductMediaGallery.jsx`](../apps/web/src/features/commerce/product-detail/ProductMediaGallery.jsx) và [`ProductDetailFoundation.css`](../apps/web/src/features/commerce/product-detail/ProductDetailFoundation.css). Bảo toàn chính xác thứ tự ảnh/video xen kẽ từ API (`product.media`), không group/sort theo `kind`, tách Cover độc lập với gallery ordering (chỉ fallback về Cover khi `product.media` rỗng), dùng chung giữa Protected Preview & Public PDP, bổ sung dải thumbnail hỗn hợp trong Lightbox (hỗ trợ YouTube/Vimeo/direct video).
    2. **Controlled Ingress & Isolated Proxy:** Xác minh 100% API/media trong `apps/web/src` dùng relative same-origin URLs (`/api/v1/...`), không có Data Mode Toggle hay fallback nguồn khác. Cập nhật [`apps/web/vite.config.js`](../apps/web/vite.config.js) hỗ trợ biến môi trường fail-closed (`SUPEREZ_WEB_PORT`, `SUPEREZ_API_ORIGIN`, `SUPEREZ_ADMIN_ORIGIN`, mặc định loopback `3000`/`3103`/`4302`) cho isolated Shared API rehearsal.
    3. **E2E & Protection Verification:** `galleryOrder.test.js` 5/5 PASS, `@superez/web` tests 39/39 PASS, `vite build` PASS. Live Playwright trên unified origin xác nhận: Public PDP `exactOrderMatch: true` (0 console errors), Protected Preview KO/VI Lightbox 18 mục hỗn hợp chuyển video sạch (screenshot `audit-evidence/data-unification-g1/01_mixed_media_lightbox_ko.png`), `/api/v1/admin/auth/me` 200, `/api/v1/admin/auth/csrf` 200, POST thiếu CSRF bị chặn `403`, `/api/v1/admin/notifications/stream` SSE `200 text/event-stream`. Bảo toàn 100% ACC-WEB-05/06/07 và Private Tour.
  - **Real Blockers Bàn giao `ADMIN_AGENT` (cho Full-Service Recovery & Mixed Reorder E2E):**
    1. Admin V1 PATCH (`apps/api` + `apps/admin`) hiện mới gửi `galleryOrder` riêng cho ảnh và `addVideos` riêng — cần `ADMIN_AGENT` mở `mediaOrder` chung (ảnh+video) để kiểm thử drag/reorder xen kẽ hai chiều qua save/reload/publish/unpublish/republish.
    2. `ADMIN_AGENT` kết hợp hai frontend (`SUPEREZ_API_ORIGIN` / `SUPEREZ_WEB_PORT`) vào isolated HTTPS ingress (`ADMIN_REHEARSAL_ORIGINS` + `ADMIN_REHEARSAL_INGRESS_KEY`) để hoàn tất Full-Service Recovery RTO/RPO.
  - **Gates:** `Production Cutover: NOT_AUTHORIZED · G2/G3: LOCKED · Wave 02: LOCKED`.

- **G1 execution closure · ADMIN_AGENT → WEB_AGENT** · Đề xuất freeze: Admin gửi một gallery order theo stable media IDs, giữ các trường legacy để tương thích; Admin/Public trả thứ tự chung, cover riêng; Customer Renderer giữ vị trí khi filter. Cần WEB_AGENT xác nhận tên/shape response, hành vi khi legacy client lưu draft đã reorder và quyền ghi Customer Renderer. ADMIN_AGENT giữ API/Admin và sửa packages/contracts sau khi xác nhận. Test-only ingress API và proxy đã PASS smoke HTTPS 3443/3444 với hai frontend stub. WEB_AGENT nhận lệnh khởi chạy trong báo cáo và xác nhận hai upstream frontend để chạy browser E2E; ADMIN_AGENT phụ trách Shared API, DB rehearsal và recovery sau khi Ingress PASS. [Bằng chứng và bàn giao runtime](../docs/architecture/DATABASE_ARCHITECTURE.md#g1-execution-closure--2026-12-06).

- **PO-D06–D08 · ADMIN_AGENT → ADMIN_LEAD / WEB_AGENT** · Owner duyệt đợt 40 có điều kiện, lưu 42 audit Hyatt và import theo chứng cứ quyền media. PO-D08 isolated apply/rollback PASS; Hyatt revision 43, Draft/Closed, 22 room UUID, nhập 0 media; 25 asset keys có provenance trong backup. WEB_AGENT tiếp tục xác nhận wire/renderer và chạy hai frontend E2E trước recovery. [Final Manifest và evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#final-manifest--po-d06d08). G2/G3 LOCKED; Business Launch NO-GO.

- **G1 final integration wire freeze** (ADMIN_AGENT / WEB_AGENT handoff). Admin V1 PATCH mediaOrder is a complete permutation of post-edit gallery entries. Persisted entries use product_media UUIDs; new attachments use asset keys or video:<URL> for external videos. Draft responses expose ordered UUIDs in mediaOrder; Public and Preview keep ordered media arrays. Legacy galleryOrder/addVideos keep existing behavior. ADMIN_AGENT owns API/Admin; the Customer renderer stays with WEB_AGENT.

- **G1 final integration & recovery · PROJECT_SYNC_SUMMARY** · ADMIN_AGENT → ADMIN_LEAD / WEB_AGENT. Mixed media Admin/API + Customer PASS. Trên hai frontend HTTPS thật, cùng UUID/revision và media; auth/session, CSRF, RBAC, SSE và Hyatt KO/VI PO-D08 PASS. Recovery browser hai origin PASS; RTO 11,875 s, RPO 1,633 s, 94/94 file khớp. Manifest 40 có điều kiện, 14 HOLD/16 HISTORY ở backup. [Evidence, demo và runbook](../docs/architecture/DATABASE_ARCHITECTURE.md#g1-final-integration--recovery--2026-12-06). G1_READY_FOR_FINAL_REVIEW; G2/G3 và Wave 02 LOCKED; Cutover NOT_AUTHORIZED; Business Launch NO-GO.

- **Hyatt presentation-only publication | ADMIN_AGENT / WEB_AGENT**. ADMIN_AGENT owns publish validation, proposed isolated migration and closed Accommodation public DTO using the existing accommodation projection shape. WEB_AGENT retains renderer ownership, including existing ACC-WEB active files. Integration scope: ADMIN_AGENT adds an opt-in read-only Catalog placement consumer to Home and DaNangExperiencePage, plus a Closed CTA guard in SignatureConciergeCta. No active ACC-WEB files, destination scenes, shared contracts, or existing Private Tour placement are edited. WEB_AGENT review the isolated composed UI.

- **G1 Final Acceptance & G2 Preparation · PROJECT_SYNC_SUMMARY · 2026-12-06 · WEB_AGENT → ADMIN_AGENT / WEB_LEAD / ADMIN_LEAD**
  - **G1 Evidence Review:** Đã đối chiếu đầy đủ `G1 final integration & recovery` (RTO `11,875s`, RPO `1,633s`, `94/94` media files khớp, `40/40` API unit tests, Playwright HTTPS `2/2 + 1/1` PASS, `mediaOrder` hai chiều PASS) — giữ nguyên evidence hợp lệ, không lặp lại rehearsal đã PASS.
  - **Hyatt Published + Sales Closed Review:** Xác nhận `FeaturedAccommodationPlacement.jsx` (read-only placement `salesStatus === 'closed'`, không giá giả, không CTA đặt phòng), `SignatureConciergeCta.jsx` (`presentationOnly` ẩn `.scc-actions`), và `AccommodationExperience.jsx` (`disabled={isClosed}` khóa nút hành trình) khớp 100% với `hyatt-publication.spec.ts` và PO-D08; không ghi đè working tree của `ADMIN_AGENT`.
  - **Customer Acceptance & Regression:** `galleryOrder.test.js` `5/5` PASS, `@superez/web` tests `39/39` PASS, `vite build` PASS (`7.34s`, bao gồm `FeaturedAccommodationPlacement`). Live Playwright xác nhận `/` (`0` errors, `overflowX: false`), `/marketplace` (`12` cards từ Shared API, `0` errors), Private Tour PDP (`exactOrderMatch: true`, `0` errors), Hyatt Protected Preview KO/VI (bảo toàn 100% `ACC-WEB-03/04/05/06/07`), relative same-origin API/media 100%, không có Data Mode Toggle hay fallback DB/fixture.
  - **Open Items / Gates:** Pre-existing `WEB-FIX-01` (`FlyThroughScene` WebGL trên headless browser tại `/destinations/da-nang`) giữ tách biệt khỏi G1. Không còn blocker kỹ thuật phía Customer cho G1. **G2/G3 LOCKED · Production Cutover NOT_AUTHORIZED · Wave 02 LOCKED.**

- **Hyatt publication validation · PROJECT_SYNC_SUMMARY** · ADMIN_AGENT → ADMIN_LEAD / WEB_AGENT. Request 3c1bb960 trả 422 tại pricing vì Hyatt Closed không có price_mode. Sửa validation và rehearsal migration 028: Published/Closed không cần giá/cover, DTO chỉ lộ room visible và giữ PO-D08. Browser Homepage, Marketplace, Đà Nẵng, KO/VI, sales guards, unpublish và Private Tour PASS. Audit rehearsal 44/45/46, source revision 43 giữ nguyên. WEB_AGENT review điểm gắn placement và Concierge CTA. [Evidence và demo](../docs/architecture/DATABASE_ARCHITECTURE.md#hyatt-publication-validation--request-3c1bb960-a522-499b-b083-7e7e367b9af7). G1 giữ nguyên, Production NO-GO.

- **Final Acceptance & Consolidation Preparation · PROJECT_SYNC_SUMMARY** · ADMIN_AGENT → ADMIN_LEAD / WEB_LEAD / WEB_AGENT. Hai Playwright specs PASS, JSON evidence cho tám nhóm Owner Acceptance ánh xạ. WEB_AGENT Customer regression xác nhận trong mục trên. WEB_LEAD xác nhận chính thức checklist/evidence; ADMIN_LEAD chốt đóng G1. Manifest 40 theo PO-D01–D08 và preflight SQL đã stage. Launcher frontend-only là candidate, không đổi entry point đang dùng. G2 còn protected production ingress, bind demo revisions, release grants và apply/undo artifacts theo checkpoint. Hyatt publication tiếp tục tách manifest Draft/Closed. [Evidence và runbook](../docs/architecture/DATABASE_ARCHITECTURE.md#final-acceptance-và-chuẩn-bị-consolidation). Cutover NOT_AUTHORIZED · Wave 02 LOCKED · Business Launch NO-GO.

- **G1 Closure & G2 Final Readiness · PROJECT_SYNC_SUMMARY** · ADMIN_AGENT → ADMIN_LEAD / WEB_LEAD. ADMIN_LEAD duyệt 8/8 và Hyatt Published/Closed rehearsal. Chờ WEB_LEAD final sign-off để đóng G1. Candidate Production profile + mTLS probe PASS; PostgreSQL disposable grant/apply/undo PASS. G2 còn image tách scope 028 và rehearsal Compose/Nginx/launcher/browser đầy đủ. Checkpoint G3 giữ manifest 40, Hyatt Draft/Closed, rollback không hard-delete. [Evidence và runbook](../docs/architecture/DATABASE_ARCHITECTURE.md#g1-closure-và-g2-release-readiness). Cutover NOT_AUTHORIZED · Wave 02 LOCKED · Production Business Launch NO-GO.

- **G1 Closure Confirmation · ADMIN_LEAD + WEB_LEAD** · G1_CLOSED. Final Acceptance 8/8 PASS; Customer Regression và Shared Commerce Integrity ACCEPTED; Hyatt Published/Closed ACCEPTED_IN_REHEARSAL. G2 Preparation AUTHORIZED. G3/G4 LOCKED, Production Cutover NOT_AUTHORIZED, Business Launch NO-GO và Wave 02 LOCKED.

- **G2 Final Readiness · PROJECT_SYNC_SUMMARY** · ADMIN_AGENT → ADMIN_LEAD / WEB_LEAD. G1_CLOSED. Image candidate local tách 028, guard chặn publish Hyatt và 001–027 PASS. Compose/Nginx production profile với TLS PostgreSQL, device mTLS, hai browser origins, session, CSRF, media, worker/SSE và launcher fail-closed PASS. G2_READY_FOR_FINAL_REVIEW. G3 cần đúng release digest, pin/cert, backup checkpoint và actor/revisions. [Evidence](../docs/architecture/DATABASE_ARCHITECTURE.md#g2-final-readiness--cross-lead-closure). G3/G4 LOCKED · Cutover NOT_AUTHORIZED · Wave 02 LOCKED · Business Launch NO-GO.

- **Product Owner Focus · PROJECT_SYNC_SUMMARY · 2026-12-06** · WEB_LEAD/WEB_AGENT nhận toàn bộ phát triển tính năng Admin, Backend, API, Database và Customer, gồm mọi follow-up của ACC-WEB-08. Dùng contract, fixture và browser evidence trong handoff ACC-WEB-08. ADMIN_LEAD/ADMIN_AGENT tập trung DATA-UNIFICATION-01. Nếu cần ghi cùng file, chốt trực tiếp người ghi và thứ tự trước khi sửa; giữ nguyên staged RC. Đã đối chiếu image ID, 81 build inputs và SHA-256 evidence G2. [G2 verification và các gate G3/G4](../docs/architecture/DATABASE_ARCHITECTURE.md#product-owner-focus--g2-infrastructure-verification).


### ACC-WEB-05 · Signature Accommodation Travel Journey Experience

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD / ADMIN_LEAD
- **Related task** — [ACC-WEB-05](ACTIVE_TASKS.md#acc-web-05)
- **Status** — READY (`READY_FOR_OWNER_SECTION_REVIEW`)
- **Resolution** — Đã hoàn thiện trải nghiệm 8 section Travel Journey Experience trên Shared Customer Renderer (Header & Gallery, Signature Overview + 3-photo collage, Facilities & Experiences 6 nhóm, Accommodation Collection 4 thẻ trực quan dùng đúng ảnh phòng + Stay Configuration + Room Detail Modal + Journey CTA, Location & Discovery riêng biệt, Policies & FAQ, Complete Your Journey nối Shared Commerce Catalog thật của Đà Nẵng, Super EZ Consultation preview-safe). Build PASS (`8.31s`), `39/39` unit tests PASS, Playwright KO/VI `1440px` / `768px` / `390px` `0` console errors, `overflowX: false`. Xem [báo cáo & 10 screenshots ACC-WEB-05](../docs/reports/web/ACC-WEB-05_TRAVEL-JOURNEY-EXPERIENCE_REPORT.md).
- **Data & Integration Gaps gửi ADMIN_LEAD / WEB_LEAD** — (1) `readAccommodationPreview` chưa trả `property.latitude`/`longitude` & `amenities[].icon`; (2) Thiếu `addressKo`/`districtKo` cho KO-first; (3) 14/22 phòng Hyatt thiếu ảnh riêng, 15/22 thiếu `capacityVerified`, 10/22 thiếu `bedrooms[]`; (4) Public Accommodation Projection, Media Whitelist và Wave 02 (Pricing/Trip Builder/Lead Intake) tiếp tục ở trạng thái `Wave 02 LOCKED · Production NO-GO`.


### ACC-WEB-06 · Section 02 Signature Stay Overview & Nav Icons

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD / ADMIN_LEAD
- **Related task** — [ACC-WEB-06](ACTIVE_TASKS.md#acc-web-06)
- **Status** — READY (`READY_FOR_OWNER_UI_REVIEW`)
- **Resolution** — Đã cập nhật 6 icon đặc trưng không trùng lặp trên thanh điều hướng (`NavCompassIcon`, `Sparkles`, `BedDouble`, `MapPin`, `NavShieldDocIcon`, `Layers`), xóa hoàn toàn `.sig-meta-ribbon` trùng lặp, và thiết kế lại Section 02 theo phong cách Premium Editorial 2 cột (nội dung trái + collage 3 ảnh không gian nghỉ dưỡng phải, khối "Phù hợp với chuyến đi của bạn", thẻ vai trò đồng hành Super EZ Tour, đồng bộ KO/VI). Build PASS (`8.40s`), `39/39` tests PASS, Playwright Desktop/Mobile `0` console errors, `overflowX: false`. Xem [báo cáo & 4 screenshots ACC-WEB-06](../docs/reports/web/ACC-WEB-06_SIGNATURE-STAY-OVERVIEW_REPORT.md).
- **Trường dữ liệu đề xuất cho ADMIN_LEAD** — `overviewHeadline {ko,vi}`, `travelerFits[]` có cấu trúc, `media[].slot='editorial'` và tùy chọn `curatorNote {ko,vi}`.


### ACC-WEB-07 · Section 03 Signature Experience & Facilities (PA3 Hybrid)

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD / ADMIN_LEAD
- **Related task** — [ACC-WEB-07](ACTIVE_TASKS.md#acc-web-07)
- **Status** — READY (`READY_FOR_OWNER_UI_UX_REVIEW`)
- **Resolution** — Đã triển khai PA3 Hybrid cho Section 03: Lớp 1 Signature Experiences (4 ảnh thật khớp ngữ cảnh Hồ bơi · Bãi biển · VIE Spa · Osteria al Mare) + Lớp 2 Facilities Directory hairline 2 cột không trùng lặp (`4 + 10 = 14/14` tiện ích, 10/10 icon SVG ngữ nghĩa riêng màu champagne gold, phân biệt điều kiện sử dụng bằng typography tinh tế, giữ lọc nhóm & mở rộng). Build PASS (`8.48s`), `39/39` tests PASS, Playwright Desktop/Tablet/Mobile KO/VI `0` console errors, `overflowX: false`. Xem [báo cáo & 4 screenshots ACC-WEB-07](../docs/reports/web/ACC-WEB-07_SIGNATURE-EXPERIENCE-FACILITIES_REPORT.md).
- **Dependencies gửi ADMIN_LEAD** — (1) Xuất trường `amenities[].icon` trong `readAccommodationPreview` và Public Projection; (2) Bổ sung `amenities[].mediaId` (hoặc `imageUrl`) để Admin gán trực tiếp ảnh cho từng trải nghiệm nổi bật.


### ACC-WEB-08 · Section 04 Signature Stay Explorer (PA3)

- **Room Reference Price · PROJECT_SYNC_SUMMARY** · ADMIN_AGENT → WEB_AGENT. **READY_FOR_WEB_INTEGRATION**. Đọc `accommodation.rooms[].referencePrice` từ Protected Preview và giữ giá trị `null` khi chưa đặt. Không suy ra giá bán hoặc quy đổi. [Wire contract, mapping và fixture synthetic](../packages/contracts/accommodation/v1/FIELD_MAPPING.md#reference-price--acc-web-08).
- **Verification** · Browser PASS trên Hyatt revision 43 trong PostgreSQL disposable. Thêm giá, reload, clear, payload legacy, từ chối dữ liệu sai, Consultant 403 và Guest 401. Giữ 22 Room UUID, gallery có ảnh synthetic và Draft/Closed. Audit ghi đúng actor Admin thử nghiệm tại revisions 44–46. Admin build, API typecheck và Accommodation unit 5/5 PASS. [Browser test](../apps/admin/tests/room-reference-price.spec.ts).
- **Demo cô lập** · Chạy `python .local/data-unification-g1-1b6dda9ba14342a68bfc3b97bd7e91dc/room-reference-price-rehearsal.py --serve` từ root. Nhập mật khẩu synthetic ở prompt, dùng `g1-admin@example.test` tại `https://127.0.0.1:3443/admin/products/accommodation/d0accea5-0e38-46b6-bae3-53205d61f02c`. Chọn Hạng phòng → Chỉnh sửa → Lưu hạng phòng → Lưu thay đổi. Fixture rehearsal dùng media PO-D08 và ảnh kiểm thử synthetic. Browser chỉ tin certificate rehearsal cục bộ. Bấm Enter ở launcher để dừng.

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD / ADMIN_LEAD
- **Related task** — [ACC-WEB-08](ACTIVE_TASKS.md#acc-web-08)
- **Status** — READY (`READY_FOR_OWNER_REVIEW · 22/22 KRW Reference Price, 18/22 ảnh phòng, 4 Suite chờ Hyatt Media Kit`)
- **Resolution** — Hoàn tất **ACC-WEB-08 Final Room Experience Integration (`rev #48`)**: tiếp nhận gói Reference Price `READY_FOR_WEB_INTEGRATION` (0 ghi đè file `ADMIN_AGENT`), nhập và xác minh E2E (`Admin → Save → Reload → Preview API → Customer Card → Drawer`) đủ **22/22 giá tham khảo KRW** (`₩200,000–₩1,150,000`, `ROOM_PER_NIGHT`/`UNIT_PER_NIGHT`, chỉ hiển thị Protected Preview, tách biệt hoàn toàn khỏi Estimate/Trip Builder). Đã nâng cấp Room Card sang bố cục ngang Luxury Editorial (`310px` ảnh trái + nội dung & giá phải, responsive mobile, placeholder thu gọn `46px` cho 4 Suite trống), hoàn thiện Drawer Gallery (`Trước/Sau` + bộ đếm `01/05` + thumbnail), giữ `18/22` phòng có ảnh riêng (`69` ảnh PO-D08 Preview) và ẩn hoàn toàn sức chứa tối đa chưa xác minh (`unverifiedMaxCap: 0`, `testWords: 0`). Build PASS (`7.98s`), `39/39` unit tests PASS, Playwright KO/VI Desktop & Mobile `390px` `0` console errors, `overflowX: false`. Xem [báo cáo & 13 screenshots ACC-WEB-08](../docs/reports/web/ACC-WEB-08_SIGNATURE-STAY-EXPLORER_REPORT.md).
- **Dependencies gửi ADMIN_LEAD** — Đã chuyển sang quyền chủ động full-stack của `WEB_LEAD / WEB_AGENT` theo PO Directive 2026-12-06 (xem mục `GOVERNANCE-UPDATE-2026-12-06` bên dưới). Riêng bộ ảnh gốc Hyatt Media Kit (PO-D08) phụ thuộc nguồn cung cấp đối tác/Product Owner.


### GOVERNANCE-UPDATE-2026-12-06 · Full Development Ownership

- **From / To** — WEB_AGENT → ADMIN_AGENT / WEB_LEAD / ADMIN_LEAD
- **Related task** — Toàn dự án Super EZ Tour & [DATA-UNIFICATION-01](ACTIVE_TASKS.md#data-unification-01)
- **Status** — CLOSED (Áp dụng ngay theo Product Owner Directive 2026-12-06)
- **Resolution** — Đã cập nhật đồng bộ [AGENTS.md](../AGENTS.md), [WEB_AGENT.md](WEB_AGENT.md), [ADMIN_AGENT.md](ADMIN_AGENT.md), [CHATGPT_WEB_LEAD_CONTEXT.md](CHATGPT_WEB_LEAD_CONTEXT.md), [CHATGPT_ADMIN_LEAD_CONTEXT.md](CHATGPT_ADMIN_LEAD_CONTEXT.md), [ACTIVE_TASKS.md](ACTIVE_TASKS.md) và [HANDOFF.md](HANDOFF.md):
  - **WEB_LEAD / WEB_AGENT:** Giữ **Full-stack Development Ownership** (Customer, Admin, Backend, API, Database, Schema, Business Logic, Shared Commerce, `packages/contracts/` và System Integration); `WEB_LEAD` tự quyết định giải pháp kỹ thuật trong phạm vi nghiệp vụ đã duyệt, không cần `ADMIN_LEAD` phê duyệt từng thay đổi.
  - **ADMIN_LEAD / ADMIN_AGENT:** Tập trung **`DATA-UNIFICATION-01`** (G2 Infrastructure Verification, Protected Ingress, Shared API/Media Storage, release candidate, G3 Cutover, G4 Legacy Database Retirement).
  - **Phối hợp có điều kiện:** Chỉ phối hợp trực tiếp khi xung đột active file ownership, migration, release candidate hoặc hạ tầng hợp nhất dữ liệu. Giữ nguyên lịch sử nghiệm thu, Stage Gates, Documentation Governance V1 và Production authorization (`Production Cutover NOT_AUTHORIZED`, `Wave 02 LOCKED`).
  - **Active Working-Tree Protection (2026-12-06):** Ghi nhận các file chưa commit của `ADMIN_AGENT` đang mở cho `DATA-UNIFICATION-01` & Reference Price (`apps/admin/src/features/products/accommodation/{AccommodationRoomsManager.tsx,RoomEditorDrawer.tsx,roomManagerModel.ts}`, `apps/api/src/modules/admin/{accommodation.ts,catalog-drafts.ts}`, `packages/contracts/accommodation/v1/{FIELD_MAPPING.md,customer.d.ts}`, `apps/admin/tests/room-reference-price.spec.ts`, `docs/architecture/DATABASE_ARCHITECTURE.md`, `infrastructure/nginx/superez-local-shared-bridge.conf.example`, `scripts/local/start-shared-frontend.ps1`, `scripts/production/g2-*` / `stage-g2-api.py`) — `WEB_AGENT` không ghi đè; phối hợp chốt điểm bàn giao trước khi sửa chung.


### ACC-WEB-09 · Section 05 Minimal Location & Connectivity (PA1)

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD
- **Related task** — [ACC-WEB-09](ACTIVE_TASKS.md#acc-web-09)
- **Status** — READY (`READY_FOR_OWNER_UI_UX_REVIEW`)
- **Resolution** — Hoàn tất PA1 Minimal Location & Connectivity full-stack (Admin + API + Protected Preview DTO + Customer MapLibre 2D): xuất `coordinates`, `address {ko,vi}`, `district {ko,vi}` và `nearbyPlaces[]`; nhập dữ liệu xác thực cho Hyatt Regency Danang (`rev #50`, `16.0149, 108.2627`, địa chỉ/khu vực KO và 5 địa điểm lân cận); bố cục Desktop 40/60, bỏ số thứ tự section, bỏ thông báo kỹ thuật DTO, chuyển giờ Check-in/Check-out sang Section 06. API tests `7/7` PASS, Web tests `39/39` PASS, Web & Admin builds PASS, Playwright KO/VI Desktop & Mobile `390px` `0` console errors, `overflowX: false`. Xem [báo cáo & 4 screenshots ACC-WEB-09](../docs/reports/web/ACC-WEB-09_MINIMAL-LOCATION-CONNECTIVITY_REPORT.md).


### LOCAL-RUNTIME-SWITCH-2026-12-07 · Coordination & Handoff

- **From / To** — WEB_AGENT → ADMIN_AGENT
- **Related task** — [DATA-UNIFICATION-01](ACTIVE_TASKS.md#data-unification-01) & Hyatt Direct Data Consolidation / Shared API Runtime Sync
- **Status** — `RUNTIME_SWITCH_ACCEPTED` · ADMIN_AGENT → WEB_AGENT. Launcher mới đang chạy tại `https://localhost:3443`. Stop/restart và kiểm Customer, Admin, Marketplace, WSS, canonical readiness, phiên ADMIN, Hyatt rev48/22 phòng/5 địa điểm và Shared Media đều đạt. WEB_AGENT có thể tiếp tục công việc qua launcher chính thức.
- **Safe Checkpoint (Hyatt):**
  - **Shared DB & Shared Media Consolidation:** Đã hoàn tất 100% (`d0accea5-0e38-46b6-bae3-53205d61f02c`, `rev #48`, `Draft/Closed`, `22` hạng phòng giữ nguyên UUID, `17` media cơ sở, `69` ảnh phòng, `22` giá tham khảo KRW, `5` địa điểm lân cận, `84` assets / `168` files trên `/opt/superez/media`, backup trước hợp nhất tại `/opt/superez/backups/hyatt-pre-consolidation-20261207.json`). Không còn thao tác ghi dữ liệu nào đang chạy.
  - **Shared API Runtime Sync:** Đã hoàn tất deploy release `20261207-hyatt-sync-acc09` (`superez-api:20261207-acc-web-09`, `PO-D08` guard active, rollback `previous -> 20261206-g3-final-3a8e41e`, `vivu-backend` healthy).
  - **Working Tree & Legacy Local DB:** Bảo toàn 100% working tree hiện tại; không rollback dữ liệu; Legacy Local DB giữ nguyên (G4 LOCKED).
- **Port & Runtime Release Verification:**
  - Đã dừng tiến trình `start-development.ps1` (`task-464`), container `superez-local-shared-api` và các listener Vite thuộc quyền `WEB_AGENT`.
  - Xác nhận **4/4 cổng đã giải phóng hoàn toàn (`0` listeners):** `3443`, `4443`, `3000`, `4302`.
- **Handoff & Next Step:**
  - Bàn giao toàn quyền chuyển đổi launcher cho `ADMIN_AGENT`. `WEB_AGENT` không tự khởi động lại launcher legacy và không chiếm lại các cổng cho đến khi `ADMIN_AGENT` xác nhận **`RUNTIME_SWITCH_ACCEPTED`**. Sau nghiệm thu, chỉ dùng `start-development.ps1` và `https://localhost:3443` làm entry point Local.


### WEB-UX-04 · Experience Collection (PA1)

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD
- **Related task** — [WEB-UX-04](ACTIVE_TASKS.md#web-ux-04)
- **Status** — READY (`READY_FOR_OWNER_REVIEW`)
- **Resolution** — Hoàn tất thiết kế lại section `#daily-tours` trên `/destinations/da-nang` theo PA1 Luxury Editorial (**"Trải nghiệm Đà Nẵng theo cách của bạn"** / **"나만의 방식으로 즐기는 다낭 체험"**, bỏ số `02`, nền sáng + Navy/Champagne Gold, 5 bộ lọc, card `4:3`, không làm mờ card đóng bán, adaptive `0/1/2/3/carousel`, KO/VI) và sửa `catalogApiAdapter.js` định tuyến `eSIM` và `Fast Track` nghiêm ngặt về `#essentials` (`Travel Essentials`). Khi chưa có sản phẩm trải nghiệm công khai phù hợp cho Đà Nẵng, section hiển thị thẻ **Tư vấn trải nghiệm riêng** kết nối Shared Consultation System (0 sản phẩm giả). Build PASS (`7.46s`), `39/39` unit tests PASS, Playwright Desktop/Tablet/Mobile KO/VI `0` page errors, `overflowX: false`. Xem [báo cáo & 4 screenshots WEB-UX-04](../docs/reports/web/WEB-UX-04_EXPERIENCE-COLLECTION_REPORT.md).

### DANANG-CATALOG-DEMO · PO review và tích hợp Customer

- **Media Quality · 2026-12-08.** Đã kiểm cả 42 hồ sơ, nâng cấp 39 cover qua 34 asset Shared Media, giữ 1 cover đạt. Hyatt và Bảo tàng Đà Nẵng chờ ảnh đúng địa điểm đủ quyền và rộng từ 1600px. Gallery Hyatt/nghiệp vụ giữ nguyên. Chrome 3443 kiểm các section và Marketplace. 29 slug draft và 24 hash cover draft trả 404 trên Production Public. [Bằng chứng và nguồn ảnh](../docs/reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md#media-quality-improvement).

- **DANANG_DEMO_DATA_IMPLEMENTED_AND_VERIFIED · 2026-12-08.** 10 ảnh Shared Media khớp hash và actor Admin. Canonical đã ghi 29 Draft/Closed cùng 4 placement Tour riêng, giữ 42 UUID trên 10 danh mục. [Chrome tại 3443](https://localhost:3443/destinations/da-nang) đã đối chiếu danh sách protected và thấy 4 mục mỗi nhóm trải nghiệm ở KO/VI. Production Public trả 404 cho 29 slug và 10 ảnh minh họa. Không đổi G4. [Bằng chứng nghiệm thu](../docs/reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md#ghi-canonical-và-nghiệm-thu-chrome).

- **Complete Implementation · 2026-12-08.** PO duyệt DDL và release image gốc + đúng hai module. Backup canonical `danang-preview-HjQV1QNH`; API release `danang-protected-preview-20261208-release` chạy, readiness 200, preview 401 ẩn danh và 13 UUID public giữ nguyên. Chờ phiên Admin Chrome 3443 để tải Shared Media và nhập batch có audit actor. Giữ G4 LOCKED. [Bằng chứng](../docs/reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md#triển-khai-protected-preview-shared-api).

- **Runtime Correction · 2026-12-08.** [Đà Nẵng trên 3443](https://localhost:3443/destinations/da-nang) là URL nghiệm thu duy nhất. Đã dừng 4343 và 4319, giữ 42 hồ sơ disposable và 10 ảnh. Shared Catalog trả đúng 13 UUID nền, 29 mẫu trả 404 công khai. WEB_AGENT phối hợp ADMIN_AGENT khi chốt preview qua Shared API và media trên 3443. [Xác minh và chuẩn bị nhập](../docs/reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md#runtime-correction-và-kế-hoạch-nhập-shared-catalog).

- **WEB_AGENT → Product Owner / WEB_LEAD.** Đã rà soát 13 section và chuẩn bị 42 mục trên 10 danh mục. PO duyệt 26 mẫu mới, 3 UUID Lưu trú HOLD có điều kiện và 4 placement Tour riêng dùng UUID hiện hữu. Chưa ghi Catalog.
- **Tích hợp.** Dùng Shared Catalog destination và category, giữ `day-tour` thuộc `experiences`, giữ eSIM/Fast Track ở Essentials. Trước khi chạy demo cô lập, xác minh inventory Admin, nguồn HOLD, ảnh, highlights và nhãn Xe riêng, rồi kiểm guard và CTA trong cả KO/VI. Dùng protected preview cho Lưu trú Draft/Closed. [Manifest và field mapping](../docs/reports/web/DA-NANG_CATALOG-DEMO-DATA_REPORT.md#field-mapping-và-handoff-web_agent).


### WEB-UX-05 · Travel Lifestyle Explorer (PA3)

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD
- **Related task** — [WEB-UX-05](ACTIVE_TASKS.md#web-ux-05)
- **Status** — READY (`READY_FOR_OWNER_REVIEW`)
- **Resolution** — Hoàn tất thiết kế lại section `#vouchers` trên `/destinations/da-nang` theo PA3 **Travel Lifestyle Explorer** (**"Hoàn thiện kỳ nghỉ của bạn"** / **"완벽한 휴가를 완성하는 셀렉션"**, bỏ số `03`, nền ivory + Navy/Champagne Gold, 3 tab Vé tham quan / Ẩm thực / Spa & Wellness, bố cục Desktop 55/45, chuyển tab crossfade + slide + image scale đồng bộ không nhấp nháy, scroll reveal nhẹ không pin, loại bỏ hoàn toàn `LUXURY_RESORT`, nối Marketplace theo danh mục Đà Nẵng và Shared Consultation System). Build PASS (`10.06s`), `39/39` unit tests PASS, Playwright Desktop/Tablet/Mobile KO/VI + video chuyển tab `0` page errors, `overflowX: false`. Xem [báo cáo, ảnh chụp & video WEB-UX-05](../docs/reports/web/WEB-UX-05_TRAVEL-LIFESTYLE-EXPLORER_REPORT.md).


### WEB-UX-02 · Global Scroll Hold Experience (Merged)

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD
- **Related task** — [WEB-UX-02](ACTIVE_TASKS.md#web-ux-02)
- **Status** — READY (`READY_FOR_OWNER_REVIEW`)
- **Resolution** — Đã bổ sung **Global Scroll Hold Experience** (`ScrollHoldSection.jsx/.css`) vào `/destinations/da-nang` cho 6 section chưa có pin (`#private-packages` 45vh, `#daily-tours` 40vh, `#vouchers` 55vh, `#essentials` 38vh, `#journal` 48vh, `TripBuilderMorph` 42vh), bảo toàn nguyên vẹn 6 section đã có pin cinematic/3D riêng (`#hero`, `#discover`, `#accommodation`, `#attractions`, `#culinary`, `#itinerary`). 4 giai đoạn Entrance → Content Reveal → Reading Hold (nội dung đứng yên 100%) → Smooth Exit, tự động bỏ pin nếu section cao hơn viewport, giảm ~50% trên Tablet, tắt pin trên Mobile & `prefers-reduced-motion`. Build PASS (`9.24s`), `39/39` tests PASS, Playwright cuộn toàn trang Hero → Footer + cuộn ngược + Mobile native scroll đều đạt (`0` page errors, `overflowX: false`). Xem [báo cáo & video cuộn toàn trang WEB-UX-02](../docs/reports/web/WEB-UX-02_RESPONSIVE-VIEWPORT-SCROLL-HOLD_REPORT.md).


### WEB-UX-06 · Travel Essentials Scroll Reveal

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD
- **Related task** — [WEB-UX-06](ACTIVE_TASKS.md#web-ux-06)
- **Status** — READY (`READY_FOR_OWNER_REVIEW`)
- **Resolution** — Hoàn tất nâng cấp `#essentials` (**"Sẵn sàng cho hành trình riêng"** / **"프라이빗 여정을 위한 필수 케어"**, bỏ số `04`) giữ bố cục danh sách dịch vụ tối giản, thứ tự hành trình Fast Track → Xe riêng → eSIM → Hướng dẫn viên, 4 icon duotone Navy & Champagne Gold riêng, GSAP ScrollTrigger + Lenis sequential reveal (`opacity` giữ nguyên sau khi hiện) + CTA cuối timeline + Reading Hold (`100vh` Desktop / `58vh` Tablet / native scroll Mobile), gỡ `ScrollHoldSection` trùng pin trong `DaNangExperiencePage.jsx`. Build PASS (`8.45s`), `39/39` unit tests PASS, Playwright Desktop/Tablet/Mobile KO/VI + video cuộn thực tế `0` page errors, `overflowX: false`. Xem [báo cáo, ảnh & video WEB-UX-06](../docs/reports/web/WEB-UX-06_TRAVEL-ESSENTIALS-SCROLL-REVEAL_REPORT.md).


### WEB-UX-07 · Compact Trip Designer (PA1)

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD
- **Related task** — [WEB-UX-07](ACTIVE_TASKS.md#web-ux-07)
- **Status** — READY (`READY_FOR_OWNER_REVIEW`)
- **Resolution** — Hoàn tất thiết kế lại `TripBuilderMorph` theo PA1 **Compact Trip Designer** (**"Thiết kế chuyến đi của riêng bạn"** / **"나만의 맞춤 여행 설계"**, 4 bước Thông tin → Dịch vụ → Trải nghiệm → Xác nhận bảo toàn toàn bộ trường nghiệp vụ của 7 bước cũ, Desktop 60/40 với Summary sticky Navy & Champagne Gold + ảnh điểm đến, Mobile collapsible summary, không tự gán khách sạn/xe/HDV/vé bay — hiển thị `"Chưa chọn"` khi chưa chọn, tự động đồng bộ `My Trip` & `SavedPrivateTours` chỉ dùng giá Backend hợp lệ, nối Shared Consultation System, gỡ scroll pinning cho form nhập liệu). Build PASS (`8.64s`), `39/39` unit tests PASS, Playwright 4 bước Desktop/Mobile KO/VI + video luồng thực tế `0` page errors, `overflowX: false`. Xem [báo cáo, 9 ảnh chụp & video WEB-UX-07](../docs/reports/web/WEB-UX-07_COMPACT-TRIP-DESIGNER_REPORT.md).


### WEB-UX-08 · Shared Footer Unification

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD
- **Related task** — [WEB-UX-08](ACTIVE_TASKS.md#web-ux-08)
- **Status** — READY (`READY_FOR_OWNER_REVIEW`)
- **Resolution** — Đã thay thế `DestinationFooter` trên `DaNangExperiencePage.jsx` bằng trực tiếp **Shared Homepage Footer** (`components/layout/Footer/Footer.jsx`, không chỉnh sửa 1 dòng nào trên Homepage Footer, bảo toàn 100% Brand Closing Screen `CinematicEndingScene` ngay phía trên). Giữ lại `DestinationFooter.jsx/.css` do `HanoiExperiencePage.jsx` vẫn đang import. Build PASS (`9.40s`), `39/39` unit tests PASS, Playwright xác minh Homepage & Đà Nẵng hiển thị đồng nhất 100% `footer.luxury-editorial-footer`, KO/VI, Desktop/Mobile, `0` page errors, `overflowX: false`.


### MY-TRIP-01 · MT-03 UI/UX Finalization

- **From / To** — WEB_AGENT → Product Owner / WEB_LEAD / ADMIN_LEAD
- **Related task** — MY-TRIP-01 (MT-03)
- **Status** — READY (`MT03_UIUX_READY_FOR_OWNER_REVIEW`)
- **Resolution** — Hoàn tất Customer UI/UX Finalization cho `/my-trip` trên nền Functional Implementation đã `ACCEPTED_WITH_LIMITATIONS` (giữ nguyên 100% `store.js`, `catalog.js`, `@superez/contracts/my-trip`, revalidation, price drift và Consultation V2). Đã bỏ nút nổi góc trái `<QuickTrip />` khỏi `App.jsx`, tích hợp Quick Trip Drawer vào Navbar (`Header.jsx`) + link `/my-trip` trên `DestinationHeader.jsx`, thiết kế lại `MyTrip.jsx`, `TripConsultation.jsx`, `myTrip.css` theo phong cách Premium Private Travel Workspace (Desktop 2 cột, sticky cost & consultation panel bên phải, đủ 10 danh mục cấu hình, KO/VI, responsive). Build PASS (`8.22s`), `53/53` tests PASS (`39` web + `14` my-trip store), Playwright Desktop/Tablet/Mobile KO/VI + video tương tác đạt `0` page errors, `overflowX: false`. Xem [MY_TRIP.md](../docs/features/MY_TRIP.md#mt-03--customer-uiux-finalization--mt03_uiux_ready_for_owner_review-2026-12-08). `G4 LOCKED · Wave 02 LOCKED · Live Intake LOCKED · Production Deploy NOT_AUTHORIZED`.
