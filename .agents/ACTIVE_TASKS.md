# Active Tasks

WEB_AGENT · CONSULTATION-AUTH-01 · SHARED · PARTIALLY_VERIFIED · Auth + CRM, isolated Chrome 3 flows through Booking, 10 PDP gates. No deploy.

WEB_AGENT · QUOTE-BAR · Chrome VI/KO · 1440/768/390/375 px · compact Customer quote toolbar.

WEB_AGENT · QUOTATION-AGE-RATE · PARTIALLY_VERIFIED · Admin tour pricing, API and Booking. Isolated Chrome through Booking, no deploy.

WEB_AGENT · QUOTATION-UX-V2.1-PRICE · Gợi ý giá tour theo Catalog và tiền tệ. Chrome cô lập VI/KO → Booking, chưa deploy.

WEB_AGENT · QUOTATION-UX-V2.1 · PARTIALLY_VERIFIED · SHARED · Giá theo dịch vụ, Chrome 10 nhóm đến Booking, My Trip. Chưa deploy. Xem docs/PROJECT_STATUS.md.

WEB_AGENT · CUSTOMER-QUOTATION-UX-V2 · PARTIALLY_VERIFIED · SHARED · Chrome Admin/Customer, PDF, Booking VI/VND và KO/KRW. Chưa deploy. Xem docs/PROJECT_STATUS.md.

WEB_AGENT · QUOTATION-UX-V2 · PARTIALLY_VERIFIED · SHARED · Chrome VI/VND, KO/KRW → Booking V2, dịch vụ lẻ. Chưa deploy. Xem docs/PROJECT_STATUS.md.

WEB_AGENT · CONSULTATION-BOOKING-UX-V2 · PARTIALLY_VERIFIED · HYBRID · Chrome cô lập Guest VI/VND và Account KO/KRW đến COMPLETED. Chờ kiểm tra gói chuyên biệt và Owner xem localhost. Chưa deploy. Xem docs/PROJECT_STATUS.md.

WEB_AGENT · PRODUCTION-LIVE-OPERATIONS-01 · PARTIALLY_VERIFIED · HYBRID · Đã mở Tư vấn đến Booking thủ công, Gateway OFF. Web 30759e4, Admin f724462, API 01a842f. Còn hiệu năng và đối soát thật. [Báo cáo](../docs/reports/shared/PRODUCTION-STABILIZATION-01_RELEASE_REPORT.md).

WEB_AGENT · PRODUCTION-STABILIZATION-01 · REVIEW · SHARED · PRODUCTION_DEPLOYED_WITH_LIMITATIONS · All 42b30fc, grants c9edf61, DB 053. [Báo cáo](../docs/reports/shared/PRODUCTION-STABILIZATION-01_RELEASE_REPORT.md).

WEB_AGENT · CONSULTATION-04 · PARTIALLY_VERIFIED · SSE, khôi phục, CRM, 90 phiên HTTP theo 3 đợt. Chưa xác minh bản đóng gói và tải dài hạn.

WEB_AGENT · CONSULTATION-E2E-FINAL · PARTIALLY_VERIFIED · SHARED · 12 luồng Chrome đến COMPLETE. Đã kiểm tra demo CRM và 04. Còn xác minh runtime đích.

WEB_AGENT · BOOKING-01 · PARTIALLY_VERIFIED · SHARED · 105 đơn QA, phân công, CSV, đối soát, hủy, hết hạn và kết thúc chuyến đã kiểm tra. Đã kiểm tra thông báo và thay dịch vụ Catalog trong CONSULTATION-E2E-FINAL.

WEB_AGENT · GLOBAL-NAVBAR-REOPEN · PARTIALLY_VERIFIED · SHARED · CustomerLayout, Tư vấn và Chat. Chrome 3443 Guest KO/VI. Còn thiếu phiên Customer đăng nhập.

WEB_AGENT · CONSULTATION-05 · END_TO_END_VERIFIED · SHARED · Chrome 3444 cô lập, 48 luồng UI tới V2, chuyển nhân viên, PDF, snapshot và 051/052.

WEB_AGENT · GLOBAL-CUSTOMER-NAVBAR-STANDARDIZATION-01 · PARTIALLY_VERIFIED · SHARED · Customer layout, destination anchors, AGENTS.md, Chrome 3443.

WEB_AGENT · CONSULTATION-03B · PARTIALLY_VERIFIED · SHARED · Consultation route and draft lifecycle, AGENTS.md, visual QA on 3443.

WEB_AGENT · CONSULTATION-03A · END_TO_END_VERIFIED (isolated UI) · SHARED · Customer Header, account, receipt, CRM, packages/ui Chat, AGENTS.md UI standards, isolated QA.

WEB_AGENT · CONSULTATION-03 · PARTIALLY_VERIFIED · SHARED · lead chat, Customer/Admin UI, API, migration 051, isolated tests.

WEB_AGENT · CONSULTATION-02 · PARTIALLY_VERIFIED · HYBRID · consultation modal, My Trip adapter, lead contracts/API, CRM, notification refresh and isolated QA. No canonical writes.

WEB_AGENT · PRODUCT-CATEGORY-CLEANUP-02 · PARTIALLY_VERIFIED · HYBRID · contracts, Admin and public catalog surfaces, QA, AGENTS.md. Preserve legacy tour storage and destination content.

WEB_AGENT · ADMIN-UX-V2-PHASE-02 · PARTIALLY_VERIFIED · HYBRID · Current scope 10 types per PRODUCT-CATEGORY-CLEANUP-02. Historical evidence 12/12 Chrome, isolated Nginx TLS, API and PostgreSQL 17. UI create, publish and KO/VI PDP. Summary and overview CRUD. Unsaved title in 12 Customer renderers and itinerary for private tours and honeymoon. Pending exhaustive business field CRUD. Measured actions 31→31 and 95→81, below target. No canonical writes.

WEB_AGENT · ADMIN-UX-V2-PHASE-01 · PARTIALLY_VERIFIED · HYBRID · 06b8a63 trên origin/main. Chrome → Fastify inject → PostgreSQL cô lập → PDP KO/VI, thêm/đổi/xóa Product Tier và autosave tên 12/12, Tour riêng p95 lưu tay 100 ms, autosave 1573 ms, offline và xung đột 409 hai phiên. Còn tạo mới và validation từng trường trên toàn bộ loại, ma trận giá và timeout gateway >100 s. Không deploy hoặc migration canonical.

WEB_AGENT · GLOBAL-PRODUCT-STANDARDIZATION-01 · HYBRID · PARTIALLY_VERIFIED · ffba968 và bd45018. Đã xác minh 18/25. Xem docs/PROJECT_STATUS.md. **Đã tích hợp & push `main` (2026-12-21):** Card V2.1 **`2c39757`** (mở khóa xác minh `P1-03`, `P1-07`, `P2-04`, `P2-05`: `PremiumProductCard.*`, `productCardModel.*` kèm test âm tính `villa` KO/VI, `packages/contracts/tier-badge.js`, `ProductCode.jsx`, `GolfExperience.*`, `DestinationCommerceHub.*`, `DaNangDailyTours.*`, `DaNangPrivatePackages.*`, `catalogApiAdapter.js`, `Honeymoon.tsx`, `DailyTour.tsx`) và Phú Quốc **`bc3ee80`** (mở khóa xác minh `P1-11`: toàn bộ SC01–SC05 Island Universe & Cụm 3 đảo, `PhuQuocCatalog.jsx`, `PhuQuocCommerceGateway.jsx`, `PhuQuocIslandUniverseScene.jsx` dùng `placement`/`privateTourPlacement: 'destination'`, `MegaMenu.jsx`, `core/performance` contracts trực tiếp phụ thuộc, sửa **`fetchpriority="high"`** chữ thường tại `PhuQuocLivingIslandScene.jsx` + `responsiveMedia.js` + test để hết cảnh báo React 18 trên cả Đà Nẵng và Phú Quốc). Chưa đụng các file của `ADMIN_AGENT`. 049 canonical đã áp dụng, API `0f40c7c` đã phát hành riêng; còn chờ phiên Admin online cho `P0-01`/`P1-12` và theo chỉ thị Owner tạm hoãn 5 Audit ID tích hợp sau bản vá sharp 03a9b70 (`P1-03`, `P1-07`, `P1-11`, `P2-04`, `P2-05`).

WEB_AGENT · EZ-PRODUCT-TIER-01 · REVIEW · Canonical 047, 47 sản phẩm và 11 gói đã đối chiếu sau ghi. Không deploy. Shared API chưa trả hạng, chờ xác minh UI sau phát hành.

WEB_AGENT · HONEYMOON-CUSTOMER-UI-POLISH-05 · REVIEW · Customer Honeymoon.jsx và honeymoon.css, Chrome localhost KO/VI 8 viewport, build và lint đạt. Premium giữ ảnh bữa tối theo cấu hình. Không ghi canonical.

WEB_AGENT · UI-QUALITY-TOOLING · DONE · Đã kiểm tra 2 MCP, 4 skill, 6 extension, 12/12 lượt layout. Giữ nguyên các phát hiện CSS, React và axe để xử lý trong phạm vi UI riêng.

ADMIN_AGENT · HONEYMOON-FULL-DEMO-DATA-01 · DONE · All a84767a, đã thử phục hồi bản sao và cập nhật riêng HM-PQC-0001 qua Admin API từ revision 7 lên 8. Đã đọc lại Admin và Customer, kiểm tra 12 phép tính KRW/VND.

ADMIN_AGENT · PROJECT-CLEANUP-HYGIENE · DONE · Đã hợp nhất quy định vào AGENTS.md và dọn phạm vi đã xác minh. Build, typecheck và 130 kiểm thử đạt. Đã giải phóng phạm vi ghi.

ADMIN_AGENT · HONEYMOON-COMMERCE-04 · REVIEW · Đã kiểm tra ZIP và Chrome, giá theo gói, PostgreSQL cô lập. Chưa phát hành Shared API hoặc ghi canonical.

### WEB-PQ-THREE-ISLANDS · WEB_AGENT · WEB-PQ-THREE-ISLANDS_READY_FOR_OWNER_REVIEW
Phú Quốc SC05 — **Cluster 06 — Cụm 3 đảo (`cum-ba-dao`) · THREE ISLANDS — ONE JOURNEY (`Ba hòn đảo · Một hành trình` / `세 개의 섬, 하나의 여정`)**. Gộp chính xác **3 đảo du lịch phía Nam** (`Hòn Móng Tay` `polyIdx: 13`, `Hòn Gầm Ghì` `polyIdx: 10`, `Hòn Mây Rút Trong & Ngoài` `polyIdx: 8 & 11`) trên `LivingIslandMap` & An Thới Inset Loupe thành **1 vùng tương tác chung** với **1 đường viền nét đứt vàng champagne** (`THREE_ISLANDS_CLUSTER_BOX`); giữ nguyên hình dáng/tọa độ Wikimedia thực và **`05 Hòn Thơm`** tách biệt hoàn toàn. Tổng số khu vực trên bản đồ đồng bộ gọn **`8 → 6`** (`01 Bắc đảo`, `02 Trung tâm và Tây đảo`, `03 Đông đảo`, `04 Nam đảo`, `05 Hòn Thơm`, `06 Cụm 3 đảo`). Hover bất kỳ đảo nào trong cụm highlight đồng thời **cả 4 polygon**; click bất kỳ đảo nào mở chung **`ThreeIslandsWorld.jsx`** (lazy-loaded `ThreeIslandsWorld-CtZkRjv-.js`, `18.14 kB` / `7.76 kB gzip`, hỗ trợ alias cũ `'hon-mong-tay'`/`'hon-gam-ghi'`/`'hon-may-rut'` và deep-link `#three-islands`). **Một timeline GSAP ScrollTrigger chung** (`computeThreeIslandsLayout`): `0–15%` equal `33.33%×3` → `15–35%` Móng Tay `60/20/20` → `35–55%` Gầm Ghì `20/60/20` → `55–75%` Mây Rút `20/20/60` → `75–90%` equal → `90–100%` CTA kết thúc (`Trở về bản đồ` / `Khám phá dịch vụ`, không bán hàng trực tiếp). **9 ảnh riêng biệt (0 trùng lặp)**, không có nhà hàng giả ở Hòn Gầm Ghì, hỗ trợ `data-lenis-prevent`, click/hover/touch/scroll/keyboard (`1/2/3/0/ArrowLeft/ArrowRight`), Reduced Motion. **Kiểm chứng:** `33/33` tests (`THREE-01..03`, `EXPLORE-01..03`, `UNIVERSE-01..03`, `EAST-01..03`, `SOUTH-01..03`, `WEST-01..03`, `GOV-01..12`, `phu-quoc.media.test.js`), ESLint `0` lỗi, dual production builds (`false`/`true`, `11.91s`), Chrome live (WebGL disabled): `MAP_PILLS: 6`, `HOVER_LIT_INSET_POLYS: 4`, `TI_WHEEL_TEST: delta: 800`, `R_0.05/0.25/0.45/0.65/0.97` + `REVERSE_TO_0.25` khớp 100%, **7/7 viewport** (`2560`→`390px`) `doc: 0, sc: 0`, `IMG_AUDIT: 12/12` (`broken: []`), `RETURN_MAP: Đã khám phá 1 / 6`, `KO_TITLE: 세 개의 섬, 하나의 여정`, `PAGE_ERRORS: 0`. Đã tinh chỉnh tương phản nút vàng kết thúc & căn giữa không che tên 3 đảo bên dưới. Đã dọn toàn bộ scratch tạm. Chưa kiểm thử thiết bị vật lý iOS/Android. Chưa commit/push/deploy.

### WEB-PQ-SOUTH-ISLAND · WEB_AGENT · WEB-PQ-SOUTH-ISLAND_READY_FOR_OWNER_REVIEW
Phú Quốc SC05 — **Area 04 — Nam đảo (`nam-dao`) · FROM SUNLIGHT TO STARLIGHT (`Từ nắng biển đến ánh sao` / `햇살에서 별빛까지`)**. Lazy-loaded riêng (`SouthIslandWorld-D1sc3h_-.js`, `63.28 kB` / `22.99 kB gzip`) qua `lazyWithRetry` + `SectionErrorBoundary` + `SmartLoadingShell`, giữ nguyên `LivingIslandMap`, Bắc đảo, Trung tâm & Tây đảo, Đông đảo, Worlds 05–08, SC01–SC04, Shared Product Card/Commerce/Navbar/Admin/API/DB. Hỗ trợ deep-link trực tiếp `https://localhost:3443/destinations/phu-quoc#south-island` (kích hoạt `superez:reveal-destination-sections` cho `island-wonders` trong `PhuQuocDiscoveryPage.jsx` — xác minh hoạt động cả KO/VI). Gồm **10 Chapter GSAP ScrollTrigger (`scrub: true`, Native Sticky Tracks, 0 wheel lock, 5 Canvas 2D engines trong `southIslandEngine.js` qua `createManagedRafLoop` không phụ thuộc WebGL):** `01 Welcome to the South` (aerial descent + `SOUTH ISLAND` line mask hoàn tất ở `p=0.52` + daylight ocean canvas), `02 Bãi Sao` (interactive shoreline + 4 markers không sao biển, tránh overlap panel), `03 Bãi Khem` (expanding luxury gallery 4 chủ đề, tách bạch bãi công cộng vs resort, đã khóa stacking `z-index: 3` & màu chữ `#fffdf8`), `04 Memory of the Island — Nhà tù Phú Quốc` (journal lịch sử trang nghiêm `1949–1950`, `1966–1967` ~400 ha, `1973–1995` & Di tích Quốc gia `11/7/1995`, ảnh thực địa thật 100%, 0 AI, 0 gamification, 0 sales CTA, gỡ ngôn từ nội bộ), `05 Above the Ocean — Cáp treo Hòn Thơm` (tuyến 3 dây `7.899,9 m`, SVG catenary kéo thả đồng bộ scroll, nút mở thế giới riêng `hon-thom` xác minh chuyển thành `data-world-id="hon-thom"`), `06 Sunset Town` (pan + 5 điểm nhấn thực tế), `07 Kiss Bridge` (khung máy cố định + Sun Dial kéo thả 4 khung ánh sáng kèm sky scrim dễ đọc), `08 Night Spectacular` (4 pha + pháo hoa Canvas 2D theo scroll, lưu ý lịch diễn thay đổi theo mùa), `09 Taste of the South` (8 món độc bản / 4 bộ lọc), `10 Farewell` (starlight zoom-out + quay lại bản đồ & `/destinations/phu-quoc/itinerary`). **Media mới (`phu-quoc.media.js`, phẳng + responsive `orig`/`1280w`/`768w`, `16` bộ Wikimedia Commons = `48` file WebP, `8.57 MB`).** **Kiểm chứng:** `27/27` tests (`GOV-01..12`, `SOUTH-01..03`, `EAST-01..03`, `EXPLORE-01..03`, `UNIVERSE-01..03`, `phu-quoc.media.test.js`), ESLint 0 lỗi/0 cảnh báo, dual builds (`false` `6.66s` / `true` `6.63s`), Chrome live (WebGL disabled) cả **7 viewport (`2560`, `1920`, `1536`, `1440`, `1366`, `768`, `390px`)**, `KO`/`VI`, `IMG_AUDIT: 31/31` (`broken: []`), `doc: 0, sc: 0`, `RETURN_MAP: Đã khám phá 1 / 8`, `KO_DEEPLINK` & `HON_THOM_SWITCH` PASS, `pageErrors: 0`. Đã dọn toàn bộ scratch tạm ngoài repo. Chưa kiểm thử thiết bị vật lý iOS/Android. Chưa commit/push/deploy.

### WEB-PQ-EAST-ISLAND · WEB_AGENT · WEB-PQ-EAST-ISLAND_READY_FOR_OWNER_REVIEW
Phú Quốc SC05 — **Area 03 — Đông đảo (`dong-dao`) · THE SOUL OF PHU QUOC (`Hồn đảo ngọc` / `푸꾸옥의 숨결`)**. Lazy-loaded riêng (`EastIslandWorld-CsaqDVoE.js`, `~22.9 kB gzip`) qua `lazyWithRetry` + `SectionErrorBoundary` + `SmartLoadingShell`, giữ nguyên `LivingIslandMap`, Bắc đảo, Trung tâm & Tây đảo, Worlds 04–08, SC01–SC04, Admin/API/DB. Hỗ trợ deep-link trực tiếp `https://localhost:3443/destinations/phu-quoc#east-island`. Gồm **7 Chapter GSAP ScrollTrigger (`scrub: true`, Native Sticky Tracks, 0 wheel lock, 5 Canvas 2D engines qua `createManagedRafLoop` không phụ thuộc WebGL):** `01 Bình minh Đông đảo` (panorama + sunlight canvas + `EAST ISLAND` line mask), `02 Làng chài Hàm Ninh` (coastal horizontal pan + 4 custom illustrated SVG markers + slide-over editorial panel, minh bạch hiện trạng cầu cảng cũ tháo dỡ từ 2020), `03 Suối Tranh` (leaf curtain parting + animated SVG stream path + real waterfall reveal + seasonal/safety guide + gallery 4 ảnh), `04 Vườn tiêu` (macro-to-landscape zoom + 4 loại tiêu xanh/đen/trắng/đỏ dùng 4 ảnh macro thật khác biệt hoàn toàn), `05 Nhịp sống miền biển` (scrolling photo journal 5 khung hình + modal), `06 Hương vị Hàm Ninh` (pinned warm-sand culinary showcase 6 món phân biệt rõ đặc sản Hàm Ninh vs món phổ biến toàn Phú Quốc, click ↔ scroll đồng bộ 100%), `07 Khép lại hành trình` (zoom-out + CTA về bản đồ & `/destinations/phu-quoc/itinerary`). **Media mới (`phu-quoc.media.js`, phẳng + responsive `orig`/`1280w`/`768w`, `12` bộ = `36` file WebP, `5.35 MB`):** 11 ảnh thực địa/macro/món Wikimedia Commons (`CC0` / `CC BY` / `CC BY-SA`, kiểm duyệt trực quan từng ảnh, loại bỏ ảnh watermark/sai địa lý) + 1 ảnh bình minh mở đầu (`aiArtwork: true`, không cầu cảng cũ). **Kiểm chứng:** `24/24` tests (`GOV-01..12`, `EAST-01..03`, `EXPLORE-01..03`, `UNIVERSE-01..03`, `phu-quoc.media.test.js`), ESLint 0 lỗi, dual builds (`false`/`true`), Chrome live cả **7 viewport (`2560`, `1920`, `1536`, `1440`, `1366`, `768`, `390px`)**, `KO`/`VI`, WebGL disabled, `20/20` ảnh loaded (`broken: []`), `doc:0, sc:0`, `RETURN_MAP: Đã khám phá 1 / 8`, `pageErrors: 0`. Đã sửa lỗi `createManagedRafLoop` signature, overlap mobile CH06 và độ nhạy `scrub` CH06. Đã dọn toàn bộ scratch tạm ngoài repo. Chưa commit/push/deploy.

### WEB-PQ-ALL-REGIONS-CINEMATIC · WEB_AGENT · PHU_QUOC_ALL_REGIONS_FULL_CINEMATIC_EXPERIENCE_READY_FOR_OWNER_REVIEW
Mở rộng & hoàn thiện **cinematic scroll-driven storytelling trên toàn bộ `/destinations/phu-quoc`** (SC01→SC05 Map→toàn bộ 8 vùng & đảo→Commerce Gateway→Brand Ending, không bỏ sót phân cảnh nào). **Đã nâng cấp & xác minh:** (1) `SC01` (`PhuQuocLivingIslandScene`), `SC02` (`SignatureIslandPostcards`), `SC03` (`SignatureClimateExplorer` dùng chung Đà Nẵng), `SC04` (`PhuQuocIntoTheBlueScene`), `#commerce-gateway` (`PhuQuocCommerceGateway`), `#final-cta` (`SharedSignatureBrandEnding`) đều giữ chuẩn, không ảnh hưởng trang ngoài Phú Quốc. (2) **`LivingIslandMap.jsx`**: bổ sung staggered reveal cho cả 8 dock pills đồng bộ camera pan/zoom fly-to khi vào từng đảo và giữ nguyên vị trí bản đồ khi quay về. (3) **`Bắc đảo` (`NorthernIslandWorld.jsx/.css`)** (`discovery-editorial-v5-cinematic`) — 8 chặng GSAP ScrollTrigger thiên nhiên riêng (`wild` palm parting, `safari` gate parting 7 loài, `wonders` iris portal, `grand-world` day→night, `rach-vem` tidal descent, `ganh-dau` split-horizon, `culture` maritime drift, `culinary` horizontal feast table `dishDelta: 0px`). (4) **`Trung tâm & Tây đảo` (`WestCoastWorld.jsx/.css`, `westCoastEngine.js`)** (`island-rhythm-v3-cinematic`) — 8 chặng GSAP ScrollTrigger riêng (`west-coast` camera push, `ong-lang` horizontal reel, `long-beach` continuous Day→Sunset→Twilight + Sun-Arc, `dinh-cau` architectural mask + SVG draw, `duong-dong` opposing parallax journal, `night-market` dusk→midnight bokeh, `culinary` horizontal gallery 7 món, `night-fades` settle). (5) **Toàn bộ 6 vùng & đảo còn lại trong `WorldExperienceStage.jsx/.css`** (`cinematic-v2` — GSAP ScrollTrigger gắn `{ scroller: scrollRef.current }`, 0 wheel lock, 0 re-render per pixel, tôn trọng `maxDpr`): **`Đông đảo`** (dawn mist horizontal drift), **`Nam đảo`** (archway `inset(...)` reveal + opposing parallax + **Memorial Hold tĩnh trang nghiêm cho `Nhà tù Phú Quốc`**), **`Hòn Thơm`** (aerial dolly + **catenary SVG cable-car cabin `getPointAtLength()` chạy theo scroll**), **`Hòn Móng Tay`** (turquoise aperture `circle(...)` reveal), **`Hòn Gầm Ghì`** (surface→underwater dive + cá rạn sống thật), **`Hòn Mây Rút`** (slow golden-hour tidal drift); horizontal attraction reel tự động chỉ kích hoạt cho vùng có `>= 3` điểm tham quan (vùng 2 điểm dùng grid parallax cân đối, tránh track rỗng). **Kiểm chứng:** `40/40` unit & governance tests (`GOV-01..12`, `EXPLORE-01..03`, `UNIVERSE-01..03`, `PQ-EXP-01..04`, `OCEAN-01..05`, `NORTH-01..03`, `PQ-GW-01..03`, `WEST-01..03`), ESLint 0 lỗi, dual production builds (`false`/`true`), Chrome live **`2560`/`1920`/`1440`/`1280`/`1024`/`768`/`390px`**, toàn bộ 8 world + return-to-map + `#commerce-gateway` + `#final-cta` + `KO`/`VI` + `prefers-reduced-motion` (`overflow: {doc:0, scroller:0}`, `0` page errors). Đã dọn toàn bộ script/screenshot tạm ngoài repo. Chưa commit/push/deploy.

### WEB-PQ-SCROLL-UPGRADE · WEB_AGENT · PHU_QUOC_FULL_CINEMATIC_SCROLL_READY_FOR_OWNER_REVIEW
Khôi phục & nâng cấp toàn diện **GSAP ScrollTrigger + Native Sticky Tracks** (0 `pin-spacer` drift trong fixed overlay, 0 wheel lock, cập nhật thẳng CSS custom properties ở 60fps không re-render React mỗi pixel) cho đồng thời **Trung tâm & Tây đảo (`WestCoastWorld.jsx/.css`, `westCoastEngine.js`)** và **Bắc đảo (`NorthernIslandWorld.jsx/.css`)**. **Nguyên nhân gốc đã xử lý:** (1) `WestCoastWorld` trước đây hoàn toàn không dùng GSAP/ScrollTrigger/sticky track/parallax/masking/horizontal storytelling — chỉ là 8 khối cuộn thường khiến một cú cuộn nhẹ bỏ qua cả phân cảnh trên PC màn lớn. (2) `NorthernIslandWorld` gọi `setSceneP(...)` mỗi frame cuộn gây re-render React toàn cây và thiếu chuyển động đặc thù trên các chặng sau. (3) Cả hai canvas trước đây hardcode DPR thay vì dùng `maxDpr`/`particleDensity` từ `useRenderingTier()`. **Ngôn ngữ chuyển động riêng biệt:** *Trung tâm & Tây đảo (`island-rhythm-v3-cinematic`)* — SC01 Bờ Tây (camera tiến về biển + typography choreography), SC02 Ông Lang (cove parallax + horizontal storytelling reel 3 slide), SC03 Bãi Trường (liền mạch Day → Golden Hour → Rose Twilight qua `sunsetFilterForProgress`, continuous `drawSunsetHorizonGlow` & orbital Sun-Arc SVG, hỗ trợ `Theo cuộn`), SC04 Dinh Cậu (architectural `clip-path` mask reveal + tự vẽ đường SVG `stroke-dashoffset`), SC05 Dương Đông (opposing parallax travel journal + ink rule), SC06 Chợ đêm (chuyển tiếp dusk → midnight lantern bokeh), SC07 Ẩm thực (pinned horizontal culinary gallery 7 món, tinh chỉnh padding phải không cắt border), SC08 Khép ngày (ember horizon settle). *Bắc đảo (`discovery-editorial-v5-cinematic`)* — `wild` (palm canopy parting arcs + mist depth push), `safari` (wooden gate parting + dolly zoom 7 loài), `wonders` (portal iris `circle(...)` mask reveal + 6 thế giới), `grand-world` (seamless Day → Night illumination sweep), `rach-vem` (aerial-to-water tidal descent), `ganh-dau` (split-horizon `inset(...)` widening), `culture` (horizontal maritime drift), `culinary` (pinned horizontal feast table 7 món, mở/đóng chi tiết giữ nguyên `scrollTop`, `dishDelta: 0px`). **Kiểm chứng:** `21/21` unit/governance tests (`GOV-01..12`, `UNIVERSE-01..03`, `NORTH-01..03`, `WEST-01..03`), ESLint sạch, dual production builds (`false`/`true`, `13.30s`), **Chrome live cả 7 viewport (`2560×1440`, `1920×1080`, `1440×900`, `1280×720`, `1024×768`, `768×1024`, `390×844`)** trên cả hai world (`doc: 0, scroller: 0`), cuộn tiến/ngược, Return-to-Map, KO/VI và `prefers-reduced-motion` PASS. Đã dọn toàn bộ screenshots & script scratch tạm ngoài repo. Chưa commit/push/deploy.

### FIX-PRODUCT-CLASSIFICATION-SYNC · WEB_AGENT · PRODUCT_CLASSIFICATION_SYNC_READY_FOR_OWNER_REVIEW
Khắc phục triệt để lỗi không đồng bộ **Phân hạng sản phẩm (`productTier`)** từ Admin Portal → API/DB → Customer Website và tách biệt hoàn toàn khỏi **Số hạng dịch vụ / filter facets (`tiers`)**. **Nguyên nhân gốc đã xử lý:** (1) `packages/contracts/tier-badge.js` trước đây dùng `(tiers ?? [tier])` nên mọi sản phẩm nhiều gói (`DN-HOIAN-BANA-5D4N`, `GF-PQC-0001`, `GF-PQC-0002`, `GF-DAD-0006`, `HM-PQC-0001`) hiển thị `"2 hạng dịch vụ"` / `"2개 서비스 등급"` thay vì `productTier`, đồng thời còn nhánh `if(compact&&keys.length>1)` trùng lặp bên trong `.map()` (đã gỡ bỏ); nay khi `!admin`, `ProductTierBadge` chỉ đọc `[tier]` và trả về `null` khi `productTier` là `null` (`Chưa phân hạng`). (2) `PremiumProductCard.jsx` vẫn kiểm tra `product.productTier || product.tiers?.length > 0` (gây wrapper `.ppc-media-top-left` rỗng khi chưa phân hạng nhưng có package tiers) và truyền `tiers={product.tiers}` — đã sửa thành `Boolean(product.productTier)` và chỉ truyền `tier={product.productTier}`. (3) `ProductCode.jsx` đã gỡ `tiers={...}` khỏi `ProductTierBadge` trên PDP/Quick Preview. (4) `DailyTour.tsx` & `Honeymoon.tsx` bổ sung `invalidateQueries({queryKey:['catalog-inventory']})` sau khi lưu để danh sách Admin cập nhật hạng ngay lập tức. **Kiểm chứng thực tế:** (a) Unit tests `11/11` PASS (`marketplace.test.js`, `productCardModel.test.js`) + `71/71` API unit tests + typecheck & build cho `apps/api`, `apps/admin` (`9.96s`) và dual build `apps/web` (`false`/`true`, `13.07s`). (b) Integration test trên **PostgreSQL 17 cô lập + Fastify API** (container ephemeral đã xóa) PASS **12/12 loại sản phẩm** (`private-tours` đa gói, `golf` đa gói, `daily-tours`, `honeymoon` đa gói, `accommodation`, `cruises`, `attraction-tickets`, `spa-wellness`, `local-guides`, `private-transport`, `dining` kèm kiểm tra cách ly draft, `experiences`) cho đủ chu kỳ `COMFORT → PREMIUM → SIGNATURE → COMFORT → null → PREMIUM → null → SIGNATURE`, bỏ qua trường giữ nguyên hạng cũ, bulk action `POST /catalog/inventory/actions` (`action: 'tier'`), tăng `revision` và phản ánh ngay trên Public API (`cache-control: no-store`). (c) Live Chrome (`https://localhost:3443/`): `/marketplace` `6/6` (KO/VI × Desktop `1440` / Tablet `768` / Mobile `390`, `overflow=0px`), `DN-HOIAN-BANA-5D4N` (`EZ PREMIUM`), `GF-PQC-0001`/`GF-PQC-0002`/`GF-DAD-0006`/`HM-PQC-0001` (`EZ COMFORT`), 4 PDP chưa phân hạng (`SP-DAD-0002`, `CR-DAD-0001`, `AC-DAD-0003`, `TR-DAD-0002` ẩn hoàn toàn badge), Homepage `/` (`4` cards), Da Nang Commerce Hub (`17` cards), Honeymoon (`4` cards) — `0` nhãn `"hạng dịch vụ"`/`"서비스 등급"`, `0` wrapper rỗng. Chưa ghi đè dữ liệu canonical hay deploy Production. Chưa commit/push.

### WEB-PQ-05-WORLD01-02 · WEB_AGENT · WEB-PQ-05_WORLD_01_02_FULL_EXPERIENCE_READY_FOR_OWNER_REVIEW
Phú Quốc SC05 — **Complete Cinematic Upgrade cho cả WORLD 01 (Bắc đảo) & WORLD 02 (Trung tâm & Tây đảo)** trên kiến trúc `PhuQuocIslandUniverseScene` (giữ nguyên SC01–SC04, World 03–08, Shared Brand Ending, Admin/API/DB/Commerce). **Media thực địa Wikimedia Commons đã bổ sung/thay thế (responsive WebP `orig`/`1280w`/`768w`, ghi công minh bạch trong `phu-quoc.media.js`):** Hổ Bengal (`1295×870`, CC BY-SA 3.0), Ngựa vằn (`1920×1440`, CC BY-SA 3.0), Sư tử (`1920×1280`, CC BY-SA 4.0 · Dietmar Rabich), Voi châu Á (`1920×1280`, CC BY-SA 4.0 · Charles J. Sharp), toàn cảnh VinWonders (`1920×1440`), Công viên nước VinWonders (`1920×1440`), Dinh Cậu & hải đăng (`1920×1275`), Sông Dương Đông (`1920×1442`), Cổng Chợ đêm Phú Quốc (`1920×1440`), Hải sản Chợ đêm (`1920×1440`), Kem cuộn (`1920×1120`), Nhà thùng nước mắm (`1400×933`), Vườn tiêu (`1504×1080`). Đã gỡ 2 ảnh generic công viên & ảnh `west-beach-sunset-alt-real` (lẫn tháp đồng hồ Nam đảo) để bảo đảm đúng địa lý. **World 01 (`bac-dao` — The Wild & Wonder)**: mở đầu & rừng thật (`north-opening-real`, `ridge/canopy/stream`), **Wildlife Explorer 7 loài thật** có thumbnail strip + môi trường sống + đặc điểm thú vị + camera motion riêng + 4 trải nghiệm Safari xác minh, **VinWonders 6 phân khu** (tích hợp **Cung điện Hải Vương** 3 tab sinh vật biển), Rạch Vẹm (lưu ý bảo vệ sao biển) & Gành Dầu (hoàng hôn + đền cổ thật), **Grand World 5 pha ngày→đêm + thanh kéo scrubber tương tác**, Ẩm thực Bắc đảo. **World 02 (`trung-tam-tay` — The Island Rhythm)**: mở rộng đủ **8 chapter** (`01 Bờ Tây` → `02 Ông Lang` 3 hotspot icon → `03 Bãi Trường` **5 pha Sun-Arc orbital timeline, 0 giờ giả** → `04 Dinh Cậu` ghềnh đá/miếu/hải đăng nối SVG → `05 Dương Đông` 4 phóng sự thực địa → `06 Chợ đêm` 6 gian hàng → `07 Taste of Phú Quốc` **7 món ăn** có thumbnail, hương vị, nguyên liệu, gợi ý khách Hàn & dị ứng → `08 Khép ngày`). `21/21` unit & governance tests (`NORTH-01..03`, `WEST-01..03`, `phu-quoc.media.test.js`, `GOV-01..12`), ESLint 0 lỗi, dual builds (`false`/`true`) PASS (`11.27s`), Chrome live 6 viewport (`1920×1080`→`390×844`) `scroller: 0, doc: 0`, KO/VI chuyển động tốt, `7/7` unique Safari photo keys, quay về map giữ đúng trạng thái. Đã dọn toàn bộ scratch QA/Wikimedia tạm ngoài repo. Lưu ý: một số ảnh nghệ thuật biên tập vẫn được gắn cờ `aiArtwork: true` (Cung điện Hải Vương nội cảnh, Ông Lang, vài món ăn bản địa chưa có ảnh CC 1920px+ đạt chuẩn). Chưa commit/push/deploy.

### WEB-UX-CARD-V2.1 · WEB_AGENT · GLOBAL_PRODUCT_CARD_V2.1_READY_FOR_OWNER_REVIEW
**Global Shared Product Card V2.1** chuẩn hóa toàn bộ card sản phẩm Customer Website trên mọi danh mục và 10 điểm đến về một component dùng chung `PremiumProductCard.jsx/.css` + helper `productCardModel.js` (tách pure logic, cache lookup gallery lazy on-demand). Giao diện V2.1: nền trắng bo góc `16px`, ảnh **`16:10`** sắc nét + `object-position` thích ứng (`golf: 50% 34%`, `accommodation: 50% 50%`, mặc định `50% 42%`), **hover desktop crossfade `390ms`** sang ảnh gallery thứ 2 khác cover (tải lười khi hover/focus, 0 upfront bulk preload, mobile giữ nguyên ảnh cover, không carousel/dots/arrows/autoplay), giữ nguyên `<ProductTierBadge>` góc trên trái, thời lượng thật góc trên phải, **Địa điểm + Mã sản phẩm trên cùng 1 hàng**, tiêu đề clamp `3` dòng, thông tin đặc trưng thích ứng theo loại sản phẩm, **2 tag pill + `+N` mở rộng/thu gọn inline không điều hướng**, giữ nguyên logic giá/điều kiện (`KO → KRW`, `VI → VND`), nút cam thương hiệu **`Xem chi tiết` / `자세히 보기`**, chiều cao bằng nhau (`spreadPx: 0` trên cả 6 viewport). **Đã gỡ hoàn toàn nút `Xem nhanh` / `빠른 보기` khỏi mọi card** (giữ nguyên các drawer Quick Preview dùng chung ở nơi khác). Đồng bộ mọi consumer: `Marketplace`, `SignatureJourneys`, `PhuQuocCatalog`, `WorldExperienceStage`, `ProductDetailFoundation`, `ProductFinalExperience`, **`DestinationCommerceHub` (thay toàn bộ `HubEditorialCard`, `dch-flagship-card`, `dch-side-tour-card`, `dch-golf-card`)**, **`DaNangDailyTours`**, **`DaNangPrivatePackages`** (qua `rawDto` trong `catalogApiAdapter.js`), và **`GolfExperience` (`gf-picks`)**. Đã sửa 2 lỗi thực tế phát hiện qua Chrome QA: thiếu import `ShieldCheck` trong `DestinationCommerceHub.jsx` và `onPointerEnter` bị `.ppc-detail-link` che trên `PremiumProductCard.jsx`. `26/26` unit/governance tests (`productCardModel.test.js`, `GOV-01..12`, `commerceInteraction`, `westCoast`), ESLint sạch, dual production builds (`VITE_MARKETPLACE_ENABLED=false/true`) PASS, Chrome live 6 viewport (`1920×1080`→`390×844`) `overflow: 0`, `spreadPx: 0`, `ratio: 1.6`, `quickPreview: 0`, `errs: []`, hover crossfade `GF-PQC-0001` verified (`initReqs: 0 → 1`, `opacity: 1`, `natW: 1920`), `+N` expand không điều hướng (`+3 → 3 extra pills`), click điều hướng PDP PASS, Đà Nẵng Hub `17` card / `0` legacy card / `0` nút Xem nhanh. Đã dọn toàn bộ scratch QA & file tạm ngoài repo. Lưu ý: file mẫu `SuperEZ-Card-V2.1.html` không tồn tại trên ổ đĩa/.user_uploaded; đã bám sát đặc tả chi tiết trong prompt Owner. Chưa commit/push/deploy.

### WEB-PQ-SC05-WORLD02 · WEB_AGENT · READY_FOR_OWNER_UI_UX_REVIEW
Phú Quốc SC05 — **Destination World 02 — Trung tâm & Tây đảo (`trung-tam-tay`)** theo concept độc lập **`GOLDEN HOUR CHRONICLE`** (tách biệt hoàn toàn bố cục và bảng màu với World 01 Bắc đảo): tông Espresso Slate / Warm Ivory / Terracotta Amber, thanh **Solar Chronometer** ngang phía trên (`07:00 Dương Đông & Dinh Cậu` → `10:30 Làng nghề` → `15:30 Ông Lang` → `17:45 Bãi Trường Sunset Dial` → `19:30 Chợ đêm` → `21:00 Ẩm thực`). Tạo mới **8 bộ ảnh 16:9 luxury editorial** (`west-dinh-cau`, `west-harbor`, `west-long-beach`, `west-ong-lang`, `west-night-market`, `west-pepper-farm`, `west-barrel-house`, `west-dish-bun-ken` — `1344×756` + `1280w` + `768w` WebP) kết hợp ảnh món ăn đồng bộ đã có (`Gỏi cá trích`, `Bún quậy`, `Nước mắm & Tiêu`, `Bánh khéo`, `Nhum biển`). Đầy đủ **Sunset Dial 3 khung giờ** + Canvas 2D ánh sáng phản chiếu mềm (`westCoastEngine.js`), double-buffered crossfade không ghi đè lựa chọn khách, **95% Discovery / 5% Soft Conversion** (0 giá tiền/product cards/slugs/jargon; tái sử dụng `northernIslandFavorites.js`, bridge `/destinations/phu-quoc/itinerary`, giữ nguyên tương thích `#island-taste` → `trung-tam-tay`). `35/35` unit & governance tests (`WEST-01..03`, `NORTH-01..03`, `GOV-01..12`, `WEB-ASSET-01`), dual production builds (`false`/`true`), Chrome live 6 viewports (`375×812`→`1920×1080`) PASS, `PAGE_ERRORS: 0`, `RETURN_MAP_VISIBLE: 8`. Đã sửa tương phản chữ nền tối, ánh sáng hoàng hôn mềm tự nhiên và tràn ngang mobile (`min-height: 0; width: 100%`). Chưa kiểm thử thiết bị vật lý iOS/Android. Chưa commit/push/deploy.

### WEB-PQ-SC05-WORLD01-V5 · WEB_AGENT · READY_FOR_OWNER_UI_UX_REVIEW
Phú Quốc SC05 — **Destination World 01 — Bắc đảo (`Luxury Editorial Visual & Motion Overhaul`)**: theo chỉ thị Product Owner *"Bộ ảnh như thập niên 80 hãy làm lại bộ ảnh và hiệu ứng cho mượt mà, cho phép tự tạo hình ảnh và nội dung"*, tạo mới **12 bộ ảnh luxury editorial 16:9 đồng bộ nắng vàng nhiệt đới** (`north-ed-opening`, `north-ed-forest-ridge`, `north-ed-forest-canopy`, `north-ed-forest-stream`, `north-ed-safari-rhino`, `north-ed-safari-giraffe`, `north-ed-safari-deer`, `north-ed-safari-flamingo`, `north-ed-vw-gateway`, `north-ed-vw-ocean`, `north-ed-gw-gondola`, `north-ed-gw-lakeshow` — `1344×756` + `1280w` + `768w` WebP, đăng ký `phu-quoc.media.js`), phối hợp kho ảnh editorial Phú Quốc hiện có phủ kín **100% 8 chương + 7 món ẩm thực** (không còn ảnh xám/nhợt, không hàng rào/bảng hiệu). Nâng độ mượt: crossfade `780ms cubic-bezier(0.22,1,0.36,1)` kèm settle scale `1.04→1`, panel transition `niPanelIn`, `backdrop-filter: blur(14px)`, opening kín màn hình `calc(100svh - 54px)` & tag gọn. `32/32` tests, dual builds (`6.30s`/`6.90s`), Chrome live `6/6` viewports `OVERFLOW=0`, `PAGE_ERRORS: 0`, đã duyệt trực quan `8/8` screenshots (`v5-opening`, `v5-wild-stream`, `v5-safari-giraffe`, `v5-safari-flamingo`, `v5-vw-gateway`, `v5-vw-ocean`, `v5-gw-gondola`, `v5-culinary-strip`). Đã dọn `scratch/ni-v5-qa` & `verify-ni-v5.mjs`. Chưa commit/push/deploy.

### WEB-PQ-SC05-WORLD01-V4 · WEB_AGENT · READY_FOR_OWNER_UI_UX_REVIEW
Phú Quốc SC05 — **Destination World 01 — Bắc đảo (`VISUAL QUALITY, INTERACTION & DISCOVERY REFINEMENT`)** (`https://localhost:3443/destinations/phu-quoc#island-wonders`): chuyển hoàn toàn sang **Discovery First — Commerce Second** theo phong cách tạp chí du lịch cao cấp. Nâng cấp **22 bộ ảnh thật `1920px–2048px` responsive WebP** từ Wikimedia Commons (`CC0`/`CC BY`/`CC BY-SA 4.0`, không upscale, không AI giả địa điểm/động vật) gồm: bãi biển Phú Quốc mở đầu, rừng/đỉnh/Suối Tranh, cổng thật Vinpearl Safari `2048w`, tê giác trắng/hươu cao cổ/hươu sao/hồng hạc (ảnh loài tham khảo), 5 ảnh thật Grand World (kênh Venice, Huyền thoại tre, diễu hành triều Nguyễn, gondola đêm, sân khấu mặt hồ), sao biển Rạch Vẹm `4.7K` thật, hoàng hôn & đền thờ Nguyễn Trung Trực Gành Dầu, thuyền cá Phú Quốc và mực nướng `12K`. Sửa tận gốc lỗi đổi ảnh tương tác Safari & toàn bộ 8 chương bằng **`CrossfadeMediaLayer`** (double-buffer preload + monotonic token chống race/nhấp nháy + manual-override lock không để scroll ghi đè lựa chọn khách). Gỡ hoàn toàn product cards, giá tour, hardcoded slugs và CTA tư vấn lặp lại; thay bằng **soft conversion** (`Lưu địa điểm`/`Lưu trải nghiệm`, `Cách đến đây`, `Thêm vào hành trình` lưu `localStorage` qua `northernIslandFavorites.js` + colophon ghi công gọn cuối trang + bridge nhẹ sang route thật `/destinations/phu-quoc/itinerary`). Loại bỏ hoàn toàn jargon nội bộ (`CC0`, `asset-gap`, `Destination 02`, `Thông tin thực tế`) khỏi văn bản kể chuyện. `32/32` unit & governance tests, dual production builds (`false`/`true`), Chrome live 6 viewports (`375×812`→`1920×1080`) × `KO`/`VI` (`12/12` `overflow: 0`, `commerceStripCount: 0`, `hasPrices: false`, `hasBannedProse: false`, `SAFARI_SWITCH` & rapid-click & scroll-lock PASS, `GANH_DAU_CHECK savedBadge: Đã lưu 1`, `DISH_CHECK delta: 0`, `PAGE_ERRORS: 0`). Polish cuối `currentActive` ở ending + tăng `text-shadow` cho nền trời sáng. Nêu rõ ảnh còn thiếu (VinWonders 5 phân khu, 6 món ăn chưa có ảnh thật, thiết bị vật lý & 4K/Ultrawide `NOT TESTED`). Đã dọn toàn bộ scratch tạm. Chưa commit/push/deploy.

### WEB-PQ-SC05-WORLD01-CINEMATIC · WEB_AGENT · READY_FOR_OWNER_UI_UX_REVIEW
Phú Quốc SC05 — **Destination World 01 — Bắc đảo (`CINEMATIC SCROLL EXPERIENCE`)** (`/destinations/phu-quoc#island-wonders` → `01 Bắc đảo`): nâng cấp chuyển động & scroll-driven storytelling trên **8 native CSS `position: sticky` tracks** (`.ni-track-sm: 190svh`, `.ni-track-md: 240svh`, `.ni-track-lg: 290svh`, `.ni-track-xl: 420svh` cho VinWonders), điều khiển bằng rAF `getBoundingClientRect()` (tránh lỗi Chromium `GSAP ScrollTrigger pin: true` tạo khoảng tối trống bên dưới trong fixed overlay có transform, 0 duplicate Lenis/ScrollTrigger, `prefers-reduced-motion` tự chuyển tĩnh gọn gàng). Giữ nguyên nội dung phong phú & ảnh thật CC0/CC BY-SA 4.0 từ V2.0 (`aiArtwork: false` + badge giấy phép). Điểm nhấn từng địa danh: `Vườn quốc gia` (tán lá tách mở + tia nắng), `Vinpearl Safari` (cổng thật tách mở lộ đàn tê giác trắng thật), `VinWonders` (hành trình 6 thế giới liên tục + canvas sóng/bọt khí/ánh sáng + realm pills nhảy tiến độ), `Grand World` (kênh Venice thật chuyển **Ngày → Giờ vàng → Chạng vạng → Đêm** + diễu hành/gondola thật), `Rạch Vẹm` (cầu gỗ tiến tới sao biển tự nhiên dưới nước + lưu ý bảo tồn), `Gành Dầu` (mỏm đá tách khung lộ panorama hoàng hôn), `Văn hóa & Ẩm thực` (phóng sự tàu cá + spotlight 7 món cuộn liên tục, bấm mở chi tiết khôi phục chính xác `scrollTop`, `delta: 0`, **không dùng ảnh AI giả cho món ăn thật** — giữ `photoStatus: 'asset-gap'`), kèm thanh điều hướng tiến độ dọc (desktop) / ngang dưới (mobile) có điểm vàng di chuyển liên tục. `32/32` unit & governance tests, dual production builds (`false`/`true`), Chrome live 6 viewports (`375×812`→`1920×1080`) × `KO`/`VI` (`12/12` `overflow: 0`, `NI_STICKY_TRACK_COUNT: 8`, `DISH_SCROLL_RESTORE delta: 0`, `RETURN_VISITED: 1/8`, `0` console/page errors). Thiết bị vật lý (iOS/Android) & 4K/Ultrawide giữ `NOT TESTED`. Đã dọn `scratch/verify-ni-cinematic.mjs` & `scratch/ni-v3-qa/`. Chưa commit/push/deploy.

### WEB-PQ-SC05-WORLD01-V2 · WEB_AGENT · WEB-PQ-SC05-WORLD01_IMMERSIVE_EXPERIENCE_2_READY_FOR_OWNER_REVIEW
Phú Quốc SC05 — **Destination World 01 — Bắc đảo (Immersive Experience 2.0)**: mở rộng toàn bộ 6 địa danh thành các Mini Destination Worlds nhiều micro-scene riêng biệt (`Vườn quốc gia` A–E, `Vinpearl Safari` A–F + 4 nhóm động vật tương tác, `VinWonders` 6 thế giới A–F + G commerce, `Grand World` A–H với chuyển đổi Ngày→Giờ vàng→Chạng vạng→Đêm liên tục trên cùng 1 ảnh thật, `Rạch Vẹm` A–E sao biển dưới nước + cảnh báo bảo tồn, `Gành Dầu` A–E ảnh riêng hoàn toàn), hành trình văn hóa làng chài (`postcard-detail-fishing-vessel` thật) và hành trình ẩm thực 7 giai đoạn kèm **Interactive Dish Focus (`Quay lại bàn tiệc` / `Món trước` / `Món tiếp theo`)** cho 7 món phân biệt rõ xuất xứ Bắc đảo vs toàn Phú Quốc. **Đã bổ sung 5 ảnh thật CC0/CC BY-SA 4.0 từ Wikimedia Commons** (cổng Vinpearl Safari, đàn tê giác trắng, kênh đào/cầu vòm Grand World, diễu hành triều Nguyễn, thuyền gondola đêm Grand World) gắn `aiArtwork: false` + badge giấy phép minh bạch; **tuyệt đối không dùng ảnh AI giả cho món ăn thật** (`photoStatus: 'asset-gap'`). Đã sửa tương phản `.ni-doc-body > p` và dọn sạch `scratch/wm-candidates` & `scratch/w01-v2-qa`. `32/32` tests, dual builds (`false`/`true`), Chrome live (`hasTabs: false`, `hasRangeSlider: 0`, `hasAudienceBar: false`, `realBadges: 6`, `commercePills: 8`, `dishPlates: 7`, `FEAST_RETURNED: true`, `RETURN_VISITED: 1/8`, `0` console/page errors). Chưa commit/push/deploy.

### WEB-PQ-SC05-WORLD01 · WEB_AGENT · WEB-PQ-SC05-WORLD01_NORTHERN_ISLAND_READY_FOR_OWNER_REVIEW
Phú Quốc SC05 — **Destination World 01 — Bắc đảo** (`/destinations/phu-quoc#island-wonders` → `01 Bắc đảo`): thay thế hoàn toàn layout tabs / Day-Night Slider / thanh `Phù hợp với` / card grid cho riêng `bac-dao` bằng `NorthernIslandWorld.jsx` + `.css`, `northernIsland.data.js` (KO/VI đầy đủ) & `northernIslandEngine.js` (6 engine Canvas 2D riêng qua `createManagedRafLoop`). Gồm Opening + 6 chapter: `Vườn quốc gia Phú Quốc` (tán lá tách mở + tia nắng), `Vinpearl Safari` (3 hotspot tương tác tách hẳn tiêu đề + giá live thật), `VinWonders` (push-in xuyên cổng vòm đá lâu đài + giá live thật), `Grand World` (chuyển đổi **Day → Golden Hour → Twilight → Night Illumination** liên tục theo scroll trên cùng 1 ảnh, không slider), `Rạch Vẹm & Gành Dầu` (2 ảnh tách biệt hoàn toàn, sao biển nằm yên dưới nước + cảnh báo không chạm/bắt), `Từ làng chài đến bàn ăn ven biển` (chuỗi kể chuyện + hơi nóng + 3 món tương tác, không tạo nhà hàng/giá giả). Bổ sung 4 WebP responsive (`north-safari`, `north-vinwonders`, `north-rach-vem`, `north-ganh-dau`) vào thư mục phẳng `phu-quoc/` và đăng ký minh bạch `aiArtwork: true` trong `phu-quoc.media.js`. Đã sửa tương phản tiêu đề `#fffaf0` và vị trí hotspot Safari. Giữ nguyên `LivingIslandMap`, Worlds 02–08, SC01–SC04, SC07, Admin/API/DB. `32/32` tests, dual builds (`false`/`true`), Chrome live (`hasTabs: false`, `hasRangeSlider: 0`, `hasAudienceBar: false`, `commercePills: 8`, `RETURN_VISITED: 1/8`, `MOBILE_OVERFLOW_PX: 0`, `0` console/page errors). Đã dọn scratch QA. Chưa commit/push/deploy.

### WEB-PQ-SC05-V3.1 · WEB_AGENT · WEB-PQ-SC05_INTERACTIVE_MAP_REFINEMENT_READY_FOR_OWNER_REVIEW
Phú Quốc SC05 (`/destinations/phu-quoc#island-wonders`) — **Immersive Map Pinning & Interaction UX Refinement**: hợp nhất Opening và `LivingIslandMap` thành **một chuỗi cinematic duy nhất** ghim bằng GSAP ScrollTrigger (`pin: true`, `end: '+=320%'`, `scrub: 0.35`, `refreshPriority: -8`, đồng bộ `onUpdate` + `onRefresh`, tích hợp `getLenis()`). Có diffused sunlit reveal (`0.00–0.36`), interaction hold (`0.44–0.90`), onboarding spotlight tuần tự + pill `"Chạm vào một vùng hoặc hòn đảo để bắt đầu khám phá"` tự dừng khi khách tương tác. Bố cục 3 cột cân đối trên desktop: rail trái kèm **An Thới Archipelago Magnified Inset Loupe** (`AN_THOI_INSET_VIEWBOX: 126,448,118,92`, `clipPath` sạch, 100% tọa độ Wikimedia thật, `05–08` sắc nét không cắt chữ KO/VI), bản đồ chính lớn có địa hình & bathymetry đa lớp, rail phải riêng cho thẻ preview + nút thoát `Tiếp tục tới dịch vụ Phú Quốc` (kiểm chứng `afterExitY: 26664 >= pinEnd: 26640`). Dock `8` điểm không clipping (`clipped: 0`, `scrollOverflow: 0`), Return-to-Map giữ nguyên vị trí (`delta: 0 px`, `탐험 1 / 8`). Đã dọn toàn bộ scratch QA/screenshots tạm ngoài repo. `29/29` tests, dual builds (`false`/`true`), Chrome live (`KO`/`VI`, inset hover, mobile `390×844` `overflowX: 0`, `0` page/console errors). Chưa commit/push/deploy.

### WEB-PQ-SC05-V3 · WEB_AGENT · WEB-PQ-SC05_ISLAND_UNIVERSE_READY_FOR_OWNER_REVIEW
Phú Quốc SC05 (`/destinations/phu-quoc#island-wonders`) — **The Island Universe**: thay thế giao diện dashboard cũ bằng thế giới mở tương tác toàn màn hình: Phase 01 Opening (`The Island Awakens`) → Phase 02 `LivingIslandMap` với đường bờ biển thực **Wikimedia Commons `File:PhuQuocMap.svg` (`CC BY-SA 4.0 · 0x44616E68`)** đã gộp liền khối (`1` main island polygon không đường ghép + `13` đảo An Thới) trên nền Canvas 2D đại dương động (`createManagedRafLoop`), zoom/pan kẹp biên, thẻ preview nổi, dock `8` điểm, attribution đầy đủ và nút thoát về `#commerce-gateway`. Chuyển cảnh không gian Enter/Return bám tọa độ bản đồ thật (`islandUniverseState.js` + transition token guards). Toàn bộ 8 thế giới (`bac-dao`, `trung-tam-tay`, `dong-dao`, `nam-dao` kèm chế độ tưởng niệm tĩnh cho Nhà tù Phú Quốc, `hon-thom` cáp treo catenary + cabin chuyển động, `hon-mong-tay` vệt sóng cano, `hon-gam-ghi` tái sử dụng trực tiếp `livingOceanEngine.js` của SC04, `hon-may-rut` sóng bãi & ánh sáng chậm) tích hợp ẩm thực SC06 và sản phẩm live canonical qua `PremiumProductCard` (`product={item}`, mở thẳng trang chi tiết, không hardcode giá). Đã gỡ `PhuQuocExploreTasteScene.jsx/.css` & `PhuQuocIslandMap.jsx`, cập nhật `performanceGovernance.test.js`. `29/29` unit & governance tests, dual builds (`false`/`true`), Chrome live cả 8 thế giới (`8/8` visited, `ALIAS_ISLAND_TASTE_OPENED_WORLD: trung-tam-tay`, `NAM_DAO_MEMORIAL_ACTIVE: true`, `MOBILE_OVERFLOW_PX: 0`, `CONSOLE_ERRORS: 0`, `PAGE_ERRORS: 0`). Chưa commit/push/deploy.

### WEB-PQ-05-06 · WEB_AGENT · WEB-PQ-05-06_EXPLORE_AND_TASTE_READY_FOR_OWNER_REVIEW
Phú Quốc SC05 (`/destinations/phu-quoc#island-wonders`) — **Explore & Taste Phu Quoc**: thay thế `PhuQuocIslandWondersScene` và hợp nhất/gỡ bỏ hoàn toàn standalone SC06 (`PhuQuocTasteOfIslandScene`), không còn khoảng cuộn trống. Gồm 8 chapter dữ liệu chuẩn địa lý (4 vùng đảo chính + 4 đảo An Thới phía Nam), bản đồ SVG địa lý biên tập (`PhuQuocIslandMap.jsx`), 4 tab tức thì (Điểm tham quan, Trải nghiệm, Ẩm thực chuyển thể từ SC06, Dịch vụ kết nối trực tiếp live catalog qua `PremiumProductCard` — KO→KRW / VI→VND tự động, không hardcode giá). Neo tương thích `#island-taste` mở thẳng Chapter 02 → Tab Ẩm thực. Đã dọn 4 file SC05/SC06 cũ và localization keys thừa. `26/26` tests, dual builds (`false`/`true`) & Chrome live (`1440` VI/KO, `#island-taste`, `390×844` `overflowX: 0`) PASS. Chưa commit/push/deploy.

### WEB-PQ-04-INTERACTIVE · WEB_AGENT · WEB-PQ-04_INTERACTIVE_LIVING_OCEAN_V2_READY_FOR_OWNER_REVIEW
Phú Quốc SC04 (`#into-the-blue`, `/destinations/phu-quoc`) — **The Living Ocean Experience 2.0**: thống nhất camera state + tách 3 lớp (scroll 6-phase, phản hồi môi trường pointer/touch + gợn nước, và 4 trải nghiệm tương tác riêng biệt trong `OceanExperienceLayer.jsx`: Coral Close-Up 3 tab kèm macro & NOAA Public Domain, Marine Life tracking 3 nhóm cá có né chuột/chạm tự nhiên, Ocean Exploration drag/touch/Arrow-key + Snorkeling/Scuba toggle, và Ocean Conservation comparison slider khớp 1:1 hình học giữa rạn khỏe mạnh & rạn tẩy trắng minh họa). Vá dứt điểm đường ghép san hô (side-wings + mask thung lũng cát), khôi phục độ đục cá `alpha = 1.0`, loại bỏ 4 pill tối thay bằng custom SVG marine affordances và thu gọn depth rail. `20/20` tests, dual builds (`false` `11.33s` / `true` `11.16s`), Chrome live (`1440` VI/KO, `3440`, `768`, `390` + Coral/Conservation) và video WebM. Thiết bị vật lý & lần chạy WebGL-OFF riêng giữ `NOT TESTED`. Chưa commit/push/deploy. [Báo cáo](../docs/reports/web/WEB-PQ-04_PHU-QUOC-INTO-THE-BLUE_REPORT.md).

### WEB-PQ-04-UPGRADE · WEB_AGENT · WEB-PQ-04_THE_LIVING_OCEAN_READY_FOR_OWNER_UI_UX_REVIEW
Phú Quốc SC04 (`#into-the-blue`, `/destinations/phu-quoc`) — **Into the Blue: The Living Ocean**: nâng cấp thành trải nghiệm tài liệu đại dương liên tục 6 giai đoạn (`00–100%`, `scrub: 0.7`, `refreshPriority: -6`), Canvas 2D thuần (`0 KB` WebGL/Three.js) với 26 cá rạn uốn lượn sine-wave + flood-fill cô lập viền cắt (`livingOceanEngine.js`), san hô tiền cảnh `object-fit: contain` không cắt ngọn, 4 điểm khám phá mở dần theo scroll + `OceanDiscoveryOverlay` (đóng `Escape` giữ `scrollDelta = 0`), Depth Indicator tối giản 4 mốc, CTA chính (`/marketplace?destination=phu-quoc`) & CTA tư vấn (`onOpenConsultModal`). Chỉ sửa SC04 + nối 1 prop tại `PhuQuocDiscoveryPage.jsx`. `18/18` tests, dual builds (`false` `10.46s` / `true` `9.97s`), Chrome live (`1280`, `1440`, `1920`, `3440`, `768`, `390`, KO/VI, reverse scroll, `prefers-reduced-motion`) PASS. Thiết bị vật lý & lần chạy WebGL-OFF mới cho SC04 giữ `NOT TESTED`. Chưa commit/push/deploy. [Báo cáo](../docs/reports/web/WEB-PQ-04_PHU-QUOC-INTO-THE-BLUE_REPORT.md).

### WEB-GLOBAL-UNIFIED-LANG-CURR · WEB_AGENT · WEB_GLOBAL_UNIFIED_LANGUAGE_CURRENCY_READY_FOR_OWNER_REVIEW
Chuẩn hóa Ngôn ngữ & Tiền tệ tự động trên Customer Web: bỏ hoàn toàn mọi lựa chọn tiền tệ thủ công (`Header.jsx`, `DailyTourRequest.jsx`, `DailyTourExperience.jsx`, `DailyTourConfiguration.jsx`), tạo shared `LanguageSelector` dùng chung cho `Header`, `DestinationHeader` (Desktop/Mobile) & `MobileMenu` (trigger `Globe + KO/VI + Chevron`, dropdown chỉ `한국어` / `Tiếng Việt` + checkmark). Khóa Single Source of Truth `KO → KRW`, `VI → VND`, tự dọn legacy keys (`localStorage`/`sessionStorage`), gia cố đồng bộ giá `AccommodationPricingPanel` & `Marketplace` (`currencyRevision`). Giữ nguyên Admin/API/DB/giao dịch lịch sử. `15/15` tests, dual builds (`false`/`true`), live Chrome (Home, Marketplace, Daily Tour `DT-DAD-0005` `₩98,000 ↔ 1.690.000 ₫`, DestinationHeader `scrollDelta = 0`, Keyboard, Legacy conflict, Tablet `768`, Mobile `390`) PASS. Thiết bị vật lý giữ `NOT TESTED`. Chưa commit/push/deploy. [Báo cáo](../docs/reports/web/WEB-GLOBAL_UNIFIED-LANGUAGE-CURRENCY_REPORT.md).

### WEB-PQ-02-REFINE · WEB_AGENT · WEB-PQ-02_COMPACT_POSTCARD_COMPOSITION_READY_FOR_OWNER_REVIEW
Phú Quốc SC02 (`#pearl-island-gallery`, `/destinations/phu-quoc`) — Compact Cinematic Postcard Composition: khóa cả 4 postcard & Journey Progress Line vào stage trung tâm `min(1240px, 94vw)` xuyên suốt `0%–100%`, giảm span Ch1 từ `1418px` (bị cắt mép phải) xuống `1077px` (Card 03 hiển thị rõ `61–67%`, `0` cắt mép), Final Collection gọn `1186px` với khoảng cách `22–23px`, thu gọn Journey Progress xuống `1060px` (`980px` màn thấp). Click trực tiếp Card 03 ở Ch1 mở đúng Detail và đóng khôi phục `scrollDelta = 0`. `19/19` tests, dual builds (`false`/`true`), 10 viewport (`1280`→`3840`, Tablet `768`, Mobile `390` & `844×390`) PASS. Thiết bị vật lý giữ `NOT TESTED`. Chưa commit/push/deploy. [Báo cáo](../docs/reports/web/WEB-PQ-02_PHU-QUOC-PEARL-ISLAND-POSTCARDS_REPORT.md).

### WEB-PQ-01-FINAL · WEB_AGENT · WEB-PQ-01_CINEMATIC_EDITORIAL_WELCOME_READY_FOR_OWNER_REVIEW
Phú Quốc SC01 (`#living-island`, `/destinations/phu-quoc`) — Redesign Final Welcome State theo concept **Cinematic Editorial Welcome**: bỏ hoàn toàn khung thẻ kem Welcome Panel & khung viên thuốc trên `THE PEARL ISLAND`, hiệu chỉnh `PHU QUOC` sắc nét 100% (đỉnh núi chỉ chạm nhẹ chân chữ, không cắt đuôi `Q`), phủ bottom ocean scrim không viền, phân cấp dọc 5 tầng + scroll continuation link tách dòng dưới cụm CTA, reveal tuần tự đảo ngược 100% sau Grand Island Hold (`76%–100%`), giữ nguyên Island Expansion `24%–76%` & SC02–SC07. `19/19` tests, dual builds (`false`/`true`), 11 viewport (Desktop/Laptop/Tablet/Mobile Portrait & Landscape/Ultrawide/4K), WebGL OFF & `prefers-reduced-motion` PASS. Thiết bị vật lý giữ `NOT TESTED`. Chưa commit/push/deploy. [Báo cáo](../docs/reports/web/WEB-PQ-01_PHU-QUOC-ARRIVAL-IN-PARADISE_REPORT.md).

WEB_AGENT · HONEYMOON-COMMERCE-REDESIGN-03 · Đã kiểm thử Chrome và PostgreSQL cô lập. Chờ phát hành Shared API và xác minh gửi từ trình duyệt có chính sách đồng ý. Không ghi canonical.

### HONEYMOON-REDESIGN-02 · WEB_AGENT · LOCAL_REVIEW_API_PENDING
HM-PQC-0001 · Đã mở 11 tab Admin thật. Chrome KO/VI 1920/1440/1366/820/390 kiểm tra PDP và Admin cô lập dùng dữ liệu công khai. 71 test API, 19 Admin, 39 Web đạt. Đã kiểm tra payload giả lập, My Trip khách và mở form tư vấn. Chưa ghi canonical, gửi CRM hoặc deploy. HTML định dạng cần phát hành validator catalog/honeymoon.ts.

### PRODUCT-EDITOR-UNIFICATION-01 · WEB_AGENT · READY_FOR_REVIEW
Header, menu, điều hướng và kiểm tra công khai dùng chung. Chrome localhost 1920 px kiểm tra 11 mục HM-PQC-0001, bản sao chưa lưu, Tour riêng và form mới Golf, Daily Tour, Lưu trú. Build và 19 test Admin đạt. Đã kiểm tra mở và hủy xác nhận chuyển vào thùng rác trên PT-PQC-0007 và HM-PQC-0001. Chrome cô lập kiểm tra xóa mềm, khôi phục và purge ở 1440/768/390 px với API giả lập. Không ghi sản phẩm thật.

### PRODUCT-GRID-COMPACT · WEB_AGENT · DONE
Admin ProductList.tsx và productGrid.css dùng bảng gọn, giữ sắp xếp ở tiêu đề và tổng ở chân bảng. TypeScript đạt.

### CODEX-TOOLING-SYNC · WEB_AGENT · RTK_BLOCKED
Codex 0.175 nhận ba skill qua junction cục bộ và hook trong .codex. Serena MCP đọc ProductList, Context7 trả tài liệu React hiện hành, Playwright đọc localhost. RTK 1.4.0 bị Windows Application Control chặn và hook chờ duyệt trong /hooks. Đã kiểm tra đường dự phòng.

### WEB-PQ-GATEWAY · WEB_AGENT · WEB-PQ_GATEWAY_READY_FOR_OWNER_UI_UX_REVIEW
Phú Quốc Commerce Gateway (`#commerce-gateway` — Your Island, Your Journey) giữa SC06 và SC07 trên `/destinations/phu-quoc`: mosaic bất đối xứng nền Pearl Sand đọc 100% danh mục công khai từ Shared Catalog API, tuân thủ cờ `VITE_MARKETPLACE_ENABLED`, bảo vệ soft-delete/draft/archived/illustrative, 32/32 viewports PASS, 60.11/60.18 FPS, 96/96 tests & dual builds PASS. Chưa commit/push/deploy. [Báo cáo](../docs/reports/web/WEB-PQ-GATEWAY_PHU-QUOC-COMMERCE-GATEWAY_REPORT.md).

### WEB-PQ-06 · WEB_AGENT · WEB-PQ-06_TASTE_OF_THE_ISLAND_READY_FOR_OWNER_UI_UX_REVIEW
Phú Quốc SC06 (`#island-taste` — From Ocean to Table) trên `/destinations/phu-quoc`: 6 phases cuộn, Signature Culinary Indicator 5 chủ đề, 5 bộ ảnh ẩm thực WebP (`aiArtwork: true`, tái sử dụng ảnh cảng An Thới CC BY-SA 4.0), Canvas 2D hơi nóng/phản chiếu tiết chế, chống cắt món Mobile portrait. 32/32 viewports PASS, 60.14/60.22 FPS, 93/93 automated tests & dual builds PASS. Chưa commit/push/deploy. [Báo cáo](../docs/reports/web/WEB-PQ-06_PHU-QUOC-TASTE-OF-THE-ISLAND_REPORT.md).

### WEBSITE-PUBLISH · WEB_AGENT · RELEASED 9f2a8cf
Đã phát hành All Marketplace, migration 045. Xem docs/PROJECT_STATUS.md.

### PQ-RECOVERY · WEB_AGENT · DEPLOYED
Giới hạn Fastify/Nginx theo API sản phẩm, kiểm thử và phát hành. Owner bỏ yêu cầu sao lưu form.

### ITINERARY-RELEASE · WEB_AGENT · DEPLOYED
All Marketplace, localhost và kiểm thử cô lập.

### ITINERARY-CHECK · WEB_AGENT · READY_FOR_OWNER_REVIEW
Admin, API, shared time validator, PDP tests.

### ITINERARY-UX · WEB_AGENT · READY_FOR_OWNER_REVIEW
Admin lịch trình và kiểm thử tương tác, chỉ UI.

### TIME-ENTRY · WEB_AGENT · READY_FOR_OWNER_REVIEW
TimePicker, nhập giờ và thứ tự hoạt động trong Admin.

### MEDIA-FILTER · WEB_AGENT · READY_FOR_OWNER_REVIEW
Shared Media Library, query và tương thích Shared API, kiểm tra localhost.

### TIME-24 · WEB_AGENT · READY_FOR_OWNER_REVIEW
TimePicker chung, Admin, Customer, định dạng giờ và kiểm thử.

### TOUR-PREVIEW · WEB_AGENT · READY_FOR_OWNER_REVIEW
Tính thử song tiền tệ, xem trước và kiểm tra gateway.

### MEDIA-LIBRARY · WEB_AGENT · READY_FOR_OWNER_REVIEW
UI Admin, API catalog Media, migration 044 metadata, QA cô lập. Không sửa hạ tầng DATA-UNIFICATION-01 hoặc dữ liệu canonical.

### COMMERCE-DUAL · WEB_AGENT · READY_FOR_OWNER_REVIEW
Shared Commerce, Admin, API, Customer, CRM, migration 043, QA cô lập. Giữ nguyên trạng thái kinh doanh.

### PRIVATE-TOUR-DUAL · WEB_AGENT · READY_FOR_OWNER_REVIEW
Admin TourPricingManager, API tour-pricing, Customer, My Trip, CRM, tests. Không đổi trạng thái sản phẩm.

### ADMIN-PRODUCT-DELETE · WEB_AGENT · ADMIN_PRODUCT_DELETE_READY_FOR_OWNER_REVIEW
Admin products, API catalog, migration 041, QA PostgreSQL cô lập. Không sửa hạ tầng G3/G4, không deploy.

### FULL-PROD-1217 · WEB_AGENT · DEPLOYED / SIGNED-IN QA PENDING
All 5a635e5 đã chạy trên apex. Backup full1217-Ad5slAtC restore offline đạt. Xem Project Status và chính sách 17/12 trong AGENTS.md, docs/operations/DEPLOYMENT.md. Chưa xác minh quyền sau đăng nhập.

### FULL-PROD-1214 · WEB_AGENT · MAIN DEPLOYED / AUTH CHECKS PENDING
FULL-PROD-1214 · 8045845 deployed Web, Admin, API and embedded Notification Worker. Nginx active. Backup full1214-wgjXFbNr restored offline. 40 migrations matched, 58 table counts and media unchanged. 76 public products, 10 categories, 14 browser checks. Signed-in CRM and account flows unverified. WEB-PQ and WEB-PERF review edits excluded.

### HONEYMOON-01 · WEB_AGENT · DEPLOYED
Migration 040, API và Admin 15daa68, Web c2cc214. Phú Quốc 4N3Đ revision 6, Published/Open qua tư vấn. [Báo cáo](../docs/reports/shared/HONEYMOON-01_CUSTOMER-ADMIN_REPORT.md).

### DAILY-TOUR-CATALOG-ENRICHMENT-02 · WEB_AGENT · DONE
6 tour mới công khai và mở bán qua tư vấn. 7 bản ghi gồm tour 4 đảo giữ nguyên. [Đối chiếu](../docs/reports/shared/DAILY-TOUR-01_FULL-PRODUCT-MANAGEMENT_REPORT.md).

### DAILY-TOUR-ADMIN · WEB_AGENT · DEPLOYED
658dbec · Danh sách và 8 tab Daily Tour, nhiều ảnh hoạt động, tính giá Admin và đồng bộ renderer chung. Giữ UUID, trạng thái và schema hiện hành. [Báo cáo](../docs/reports/shared/DAILY-TOUR-01_FULL-PRODUCT-MANAGEMENT_REPORT.md).

### DAILY-TOUR-UX · WEB_AGENT · DONE
Renderer chung, timeline, booking và gallery trên localhost. Build Web và 39 kiểm thử đạt. Không đổi dữ liệu, API hoặc trạng thái bán.

### PQ-DAILY-PUBLISH · WEB_AGENT · DONE
Revision 3 Published + Open. Đã xác minh Customer, Marketplace, Phú Quốc, My Trip và mở form tư vấn. SC01 local hỗ trợ thêm livingIsland để vào catalog khi thiếu arrival.

### PQ-DAILY-DATA · WEB_AGENT · DONE
Đã nhập draft canonical, cập nhật giao diện localhost. [Xem KO](https://localhost:3443/marketplace/admin-preview/daily-tours/509fc3e2-bfb3-4a95-87b1-709ff80582f4?lang=ko) sau khi đăng nhập Admin. Không mở bán.

### DAILY-TOUR-01 · WEB_AGENT · DEPLOYED
2026-12-13 · b5e6adc · API, Web, Admin và 036–039 trên canonical. [Báo cáo](../docs/reports/shared/DAILY-TOUR-01_FULL-PRODUCT-MANAGEMENT_REPORT.md). WEB-PQ tiếp quản SC01 đã khôi phục với đủ 5 ảnh, SC02 giữ nguyên. Chưa có tour thật hoặc phiên Admin để chạy trọn luồng trên Chrome.

### UTF8-CATALOG · WEB_AGENT · DONE
Kiểm tra và phục hồi KO/VI catalog, kiểm thử nhập JSON UTF-8.

### PHU-QUOC-CATALOG-ENRICHMENT-02 · WEB_AGENT · DEPLOYED
2026-12-13 · Xác minh quyền, ảnh và mapping của 5 resort, 18 phòng, 2 sân Phú Quốc. Kiểm tra luồng yêu cầu dịch vụ Golf. Giữ nguyên giá, định danh và thay đổi ngoài phạm vi.

### ACCOMMODATION-SALES-STATUS · WEB_AGENT · DEPLOYED
2026-12-13 · 5 resort Phú Quốc nhận báo giá. API, Admin, Web đã phát hành. Xem lưu ý 037 trong HANDOFF.

### PHU-QUOC-CATALOG-ENRICHMENT-01 · WEB_AGENT · PARTIAL
2026-12-13 · 7 hồ sơ đã cập nhật. 5 resort published, 2 Golf draft chờ cover. Web localhost đã kiểm tra. Xem docs/PROJECT_STATUS.md.

### WEB-PQ-05 · WEB_AGENT · READY_FOR_OWNER_UI_UX_REVIEW
2026-12-19 · **`WEB-PQ-05_ISLAND_WONDERS_READY_FOR_OWNER_UI_UX_REVIEW`** — Phú Quốc SC05 — Island Wonders (`#island-wonders`, The Island Expedition) trên `/destinations/phu-quoc`. Đã triển khai 7 phase cuộn liên mạch (nối từ SC04 → Hòn Thơm → Bãi Sao → Vườn quốc gia Phú Quốc → Sunset Town → Grand World → Completion, không commerce CTA), Signature Expedition Indicator 5 điểm đến (Desktop & Mobile), đăng ký asset chuẩn `WEB-ASSET-01` (4 ảnh AI gắn `aiArtwork: true` + variants `768w/1280w` + tái sử dụng Bãi Sao CC BY-SA 4.0) và khóa `GOV-04`/`GOV-11`. Xác minh production build Chrome: `0` tải sớm SC05 tại SC01, `32/32` viewport PASS, `59.97 FPS` Desktop / `59.96 FPS` Mobile, WebGL OFF & `prefers-reduced-motion` PASS, KO/VI PASS, `93/93` tests & dual builds PASS, `0` lỗi. Chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PQ-05_PHU-QUOC-ISLAND-WONDERS_REPORT.md).

### ADMIN-BACKLOG · EF-55 LEGACY CATALOG PREVIEW · BACKLOG
2026-12-19 · Route legacy `/marketplace/admin-preview/catalog/:productId` (`AdminCatalogPreview`, phụ thuộc view `superez_catalog.admin_approved_draft_preview` chưa có trong migrations `001`..`044`) giữ `KNOWN LIMITATION` trong `EF-55` (`4/5` Admin Preview Wrappers đang hoạt động đầy đủ). Đưa vào Admin Functional Backlog để quyết định loại bỏ chính thức hoặc bổ sung projection sau; không sửa Backend/DB trong đợt closure `WEB-PERF`.

### WEB-PERF-06 → WEB-PERF-11 · WEB_AGENT · CLOSED (VERIFIED SCOPE)
2026-12-19 · **`WEB_PERF_PROGRAM_CLOSED_IN_VERIFIED_SCOPE`** (không mở `WEB-PERF-12`). Product Owner phê duyệt responsive equivalence cho `EF-02`, `EF-03`, `EF-41` (giữ nguyên bố cục responsive) và chấp nhận `EF-04`, `EF-17` trong phạm vi đã kiểm thử. Ma trận cuối `EF-01`..`EF-57`: **`56/57 FULL (98.2%)`** (`53 VERIFIED FULL` + `3 OWNER APPROVED`), **`1 PARTIAL`** (`EF-55` `KNOWN LIMITATION` → Admin Functional Backlog), `0 DISABLED`, `0 STATIC`, `0 BROKEN`, `0 NOT TESTED` (effect groups); thiết bị vật lý (iPhone/iPad Safari, Android Chrome, 4K/Ultrawide thật) giữ **`NOT TESTED`**. Bằng chứng `VERIFIED`: `93/93` tests, `3/3` builds, `32/32` viewports, `30.22m` soak (`ΔNodes = 0`, `ΔListeners = 0`, `0` orphan pin, `0` pageerror), `49/49` WebGL failover, Cross-Browser (Chrome 159, Edge 159, Firefox 144.0.2, Playwright WebKit 26.0), Disposable PostgreSQL `55432` E2E (`EF-54`, `EF-55` 4/5, `EF-57` 26 routes + RBAC). Đã khóa chuẩn vĩnh viễn trong `SYSTEM_ARCHITECTURE.md`, `DEVELOPMENT.md`, `ROADMAP.md`, `PROJECT_STATUS.md`. Chưa commit/push/deploy. [Báo cáo cuối](../docs/reports/web/WEB-PERF-11_FINAL_ACCEPTANCE_REPORT.md).

### WEB-PERF-11 · WEB_AGENT · FINAL ACCEPTANCE REVIEW
2026-12-19 · **WEB-PERF-11_GLOBAL_VERIFICATION_AND_GOVERNANCE_READY_FOR_OWNER_FINAL_ACCEPTANCE**. Hoàn tất kiểm chứng tổng thể & khóa quản trị vĩnh viễn cho chuỗi `WEB-PERF-06`→`11`: quét mới 46 `<Route>` (19 Web + 27 Admin gồm `/admin/media`), bổ sung `GOV-11`/`GOV-12` & **Future UI Development Checklist** trong `DEVELOPMENT.md`, xác minh đa trình duyệt thật (**Windows Chrome 159 + Edge 159**: Cold Start, Browser Restart `0` mất hiệu ứng, WebGL→Canvas 2D failover `158.9 ms`/`59.0 ms`), 7 mốc cuộn `0–100%` + reverse trên Mobile `390×844`, DPR 1–2 & 4K & Zoom 125–150%, 36 lượt soak (`0` orphan pin-spacer, `0` lỗi), benchmark 3 vòng P50/P95/P99 (`57.3 FPS`, `CLS 0.0000`, `0 B vendor-three` trên Canvas 2D), dual Marketplace builds (`false` & `true`) & **89/89** automated tests PASS. Ma trận `EF-01`..`EF-57`: **`49/54 FULL (90.7%)`, `5 PARTIAL` (`EF-02/03/04/17/41` kèm ảnh bằng chứng & 2 đề xuất chờ PO xác nhận), `0 DISABLED`, `0 STATIC`, `0 BROKEN`, `3 NOT TESTED` (`EF-54/55/57` auth blocker)**. Chờ Product Owner nghiệm thu cuối trên thiết bị thật; chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PERF-11_GLOBAL_VERIFICATION_AND_GOVERNANCE_REPORT.md).

### WEB-PERF-10 · WEB_AGENT · REVIEW
2026-12-19 · **WEB-PERF-10_UNIVERSAL_TOUCH_INPUT_PARITY_READY_FOR_OWNER_REVIEW**. Xây dựng Shared Universal Input Contract (`UniversalInputContract.js`, Mouse/Trackpad/Touch/Stylus/Keyboard + Hybrid live switching, zero `innerWidth` input detection, `bindScrollDrivenParallax` `0/sec` offscreen, `pointercancel` cleanup), khôi phục đầy đủ **12/12** nhóm hiệu ứng phụ thuộc input (`EF-11`, `EF-12`, `EF-13`, `EF-14`, `EF-19`, `EF-25`, `EF-26`, `EF-31`, `EF-43`, `EF-47`, `EF-48`, `EF-49`), và đánh giá minh bạch 5 nhóm layout `EF-02/03/04/17/41` chờ PO duyệt tương đương. Nâng Global Effect Parity (`EF-01`..`EF-57`) lên **`49/54 FULL (90.7%)`**, `5 PARTIAL`, `0 DISABLED`, `0 STATIC`, `0 BROKEN`, `3 NOT TESTED`. Xác minh Chrome production build 12/12 effect live before/during/after, Hybrid live switching, **12/12 Desktop/Ultrawide + 20/20 Mobile/Tablet** (gồm `600×960`, `1180×820`, `932×430`, `0` overflowX, `0` lỗi, `0 B vendor-three`), `60.4 FPS` Mobile `390×844`, Back/Forward, `prefers-reduced-motion`, **71/71** tests (`GOV-10`) & production build PASS (`10.38s`). Chưa tự nghiệm thu Global Effect Parity và chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PERF-10_UNIVERSAL_TOUCH_INPUT_PARITY_REPORT.md).

### WEB-PERF-09 · WEB_AGENT · REVIEW
2026-12-19 · **WEB-PERF-09_UNIVERSAL_RENDERER_SYSTEM_READY_FOR_OWNER_REVIEW**. Xây dựng Shared Universal Renderer Contract (`UniversalRendererContract.js`, `webgl → canvas2d → css-gpu`, chỉ `prefers-reduced-motion` mới trả `static`, hysteresis cooldown `12s` + progress snapshot), tạo 2 Canvas 2D Universal Fallback Renderers **0 B Three.js** (`HeroCanvas2DStage.jsx` `6.08 KB`, `SignaturePhotoCanvas2D.jsx` `3.90 KB`), gỡ CSS `display: none` mobile kill-switch trên `HeroBanner.css` & `SignatureJourneys.css`, sửa bug selector `.ppc-media`/`.ppc-img` trên `SignatureJourneys.jsx`, và đấu nối live `webglcontextlost` failover cho toàn bộ 3 WebGL stage (`HeroWebGLStage`, `SignaturePhotoWebGL`, `NatureOceanShaderCanvas`). Đối soát toán học **57 nhóm duy nhất `EF-01`..`EF-57`** (`37/54 FULL`, `0 DISABLED`, `0 STATIC`, `0 BROKEN`, `17 PARTIAL` gồm `12` Mouse/Hover cho `WEB-PERF-10` + `5` mobile compact layout, `3 NOT TESTED`). Xác minh Chrome production build WebGL vs Canvas 2D (`60.7 FPS`, `0 B vendor-three`, `0/sec` offscreen rAF), live context-loss failover (0 black screen, 0 reset slide, 0 scroll drift), 12/12 Desktop/Ultrawide + 17/17 Mobile/Tablet + 6 tuyến WebGL OFF + `prefers-reduced-motion`, **69/69** tests (`GOV-01/04/09`) & build PASS. Chưa tự nghiệm thu Global Effect Parity và chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PERF-09_UNIVERSAL_RENDERER_SYSTEM_REPORT.md).

### WEB-PERF-08 · WEB_AGENT · REVIEW
2026-12-19 · **WEB-PERF-08_UNIVERSAL_RESPONSIVE_CINEMATIC_READY_FOR_OWNER_REVIEW**. Xây dựng Shared Responsive Cinematic Contract (`ResponsiveCinematicContract.js`, chỉ `prefers-reduced-motion` kích hoạt static fallback), bổ sung phục hồi FPS hai chiều (`requestSafeRecovery`) & tái đánh giá WebGL (`reassessWebGLCapability`) trong `AdaptiveRenderingEngine.js`, và khôi phục trọn vẹn trải nghiệm cinematic trên Mobile Portrait, Mobile Landscape & Tablet cho Đà Nẵng SC02–SC06, Phú Quốc SC01–SC04, Hà Nội SC01/SC05/SC07, `SharedSignatureBrandEnding` (pinned + `100dvh`) và `ProductCollection`. Nâng parity `FULL` từ **10/54 (19%) → 31/54 (57%)**, giảm `DISABLED/STATIC` từ **26 → 2** (chừa đúng phạm vi `WEB-PERF-09` WebGL fallback & `WEB-PERF-10` Touch parity; `0` lỗi logic; `3` nhóm auth `NOT TESTED`). Xác minh đủ **17/17 viewport Mobile & Tablet** (`320×568` → `1180×820`: Đà Nẵng `7/7`, Phú Quốc `5/5`, Hà Nội `8` pins, `0` overflowX, `0` errors), xoay màn hình `0` duplicate ScrollTrigger, Scene-by-Scene `0–99%` + reverse + pixel canvas, Desktop non-regression 4K/Super Ultrawide/WebGL-OFF/Reduced Motion, **67/67** tests & build PASS (`9.60s`). Chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PERF-08_UNIVERSAL_RESPONSIVE_CINEMATIC_REPORT.md).

### WEB-PERF-07 · WEB_AGENT · REVIEW
2026-12-19 · **WEB-PERF-07_READY_FOR_OWNER_REVIEW**. Điều tra nguyên nhân PC màn hình lớn mất hiệu ứng (gồm bất thường `1920×1080`/`1366×768` trong `WEB-PERF-06`) và triển khai khắc phục toàn hệ thống trên `AdaptiveRenderingEngine.js`, 8 component Canvas/WebGL (`computeOptimalCanvasSize` giảm fill-rate `18.66 MP → 2.40 MP` trên 4K @ DPR 1.5 và `16.59 MP → 1.84 MP` trên 5120×1440 @ DPR 1.5), gỡ kill-switch `LITE` trên Phú Quốc SC01/SC02/SC04 & Climate Explorer, sửa empty `<canvas>` SC07 khi `reducedMotion`, hạ ngưỡng `(max-height: 619px)` / `(max-width: 1024px)` để bảo toàn trọn vẹn hiệu ứng ở Windows Display Scaling 150% (`1280×570`), 1366×768 tối đa (`1366×610`) và Tablet `1024×768`. Xác minh BEFORE/AFTER trên đủ **12 độ phân giải lớn** (`1280×720` → `5120×1440`), **DPR 1–3**, **TEST A–F**, **Scene-by-Scene QHD/4K `0–100%` + reverse + pixel canvas**, **WebGL OFF**, **iOS Safari sim**, **66/66** tests & production build PASS (`10.30s`). Chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PERF-07_LARGE-DESKTOP-ULTRAWIDE-ANIMATION-PARITY_REPORT.md).

### WEB-PERF-06 · WEB_AGENT · REVIEW (AUDIT ONLY — UI DEV PAUSED)
2026-12-17 · **WEB-PERF-06_GLOBAL_WEBSITE_ANIMATION_AUDIT_READY_FOR_OWNER_REVIEW**. Kiểm toán chỉ đọc toàn bộ website Super EZ Tour (`45` route khai báo Web + Admin, `38` page templates, `40` screens, `81` active animated modules + `10` orphan legacy, `892` điểm gating JS/CSS) trên đủ **11 viewport** (`2560×1440` → `360×800`), KO/VI, Keyboard và thực nghiệm đối chứng WebGL-OFF / 3G / Save-Data / iOS Safari / Android 4c4GB / `prefers-reduced-motion` (0 thay đổi source code ứng dụng). Kết quả **57 hiệu ứng** (54 đã kiểm thử, 3 nhóm yêu cầu đăng nhập ghi `NOT TESTED`): `10/54` (**19%**) đạt `FULL` mọi thiết bị, `32/54` giảm trên Tablet, `44/54` giảm trên Mobile (`38` Viewport Breakpoint, `12` Hardware/Tier/Network, `11` WebGL, `12` Mouse/Hover, `16` Static Fallback, `4` bug logic). Xác định 3 nguyên nhân gốc P0 (`AdaptiveRenderingEngine.js` ép 100% iOS Safari & máy tắt WebGL/3G xuống `LITE` xóa cả hiệu ứng thuần CSS/2D; `FLOW_MEDIA_QUERY <=1024px / <=767px` làm Đà Nẵng rơi từ 7/7 xuống 1/7 pin trên mobile; bug destructure `isLite` undefined & empty `<canvas>`). Đã đề xuất lộ trình khắc phục P0–P3 và tạm dừng các nhiệm vụ phát triển UI mới chờ PO xem xét. [Báo cáo](../docs/reports/web/WEB-PERF-06_GLOBAL_WEBSITE_ANIMATION_AUDIT_REPORT.md).

### WEB-PQ-04 · WEB_AGENT · REVIEW
2026-12-17 · **WEB-PQ-04_INTO_THE_BLUE_READY_FOR_OWNER_REVIEW**. Triển khai **SC04 Phú Quốc — Into the Blue (Immersive Underwater Descent)** tại `/destinations/phu-quoc#into-the-blue` (`PhuQuocIntoTheBlueScene.jsx`/`.css`, lazy chunk `15.65 KB` raw / `4.94 KB` gz, `0 KB` `vendor-three`, gắn trong `ViewportSceneController` giữ `DORMANT` ở `y=0`, `refreshPriority: -6`): hành trình lặn xuống lòng đại dương điều khiển bằng cuộn 5 pha tiến/ngược không autoplay (`00–15%` The Surface, `15–35%` Beneath the Waves với waterline peel + dải khúc xạ mặt nước alpha-feathered + bọt khí & tia nắng, `35–55%` Into the Blue với chữ lớn depth-masked sau đàn cá nhiệt đới tiền cảnh RGBA tách nền sạch, `55–85%` The Coral Kingdom với 2 tầng san hô parallax & caustics, `85–100%` Discover Another World giới thiệu snorkeling/scuba/khám phá đại dương, không giá/CTA thương mại/số liệu độ sâu giả) kèm Signature Depth Indicator tối giản (không ghi mét, click nhảy mượt). 6 tài sản phẳng `WEB-ASSET-01` (`phu-quoc.media.js` + `responsiveMedia.js`, gắn `aiArtwork: true` & ghi chú minh bạch KO/VI). Xác minh 65/65 unit & perf governance tests, build PASS (`8.98s`), Chrome production build `DORMANT` ở `y=0`, 5 mốc `0–100%` + click + cuộn ngược, 12/12 6 viewport × KO/VI, `BALANCED` mobile (`258.3 KB`), `LITE` WebGL-off & `prefers-reduced-motion` (`isStatic: true`, `hasCanvas: false`), non-regression SC01/SC02/SC03/SC07. Chưa triển khai SC05 và chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PQ-04_PHU-QUOC-INTO-THE-BLUE_REPORT.md).

### WEB-PQ-03 · WEB_AGENT · REVIEW
2026-12-13 · **WEB-PQ-03_READY_FOR_OWNER_UI_UX_REVIEW**. Triển khai **SC03 Phú Quốc — Your Perfect Season (Signature Tropical Climate)** tại `/destinations/phu-quoc#season`, tái sử dụng trực tiếp nền tảng `SignatureClimateExplorer` (không sao chép component, không ảnh hưởng Đà Nẵng) với chế độ 3 phân cảnh nhiệt đới (`540vh`, `refreshPriority: -4`, Ocean Wave Masking Transition `45–55%`, bảng màu Phú Quốc, không phủ tối panorama): Scene 01 The Changing Island (cùng bãi biển/góc máy, nắng/mây/mưa/sóng biển, biểu đồ `22°–32°C`/`600 mm`, Signature Weather Icons, timeline 12 tháng hover/click/scrub/touch), Scene 02 Find Your Island Season (6 trải nghiệm & 6 ảnh chất lượng cao đồng bộ highlight timeline), Scene 03 Island Travel Guide (6 chủ đề có An toàn biển đảo + Premium Accordion + Custom Month Selector 4×3). Dữ liệu khí hậu xác minh **WMO 48917 Phú Quốc (1991–2020) & QCVN 02:2022/BXD**, phân biệt trung bình 30 năm với dự báo ngày & không cam kết biển êm chỉ theo tháng. Cập nhật lộ trình gỡ `SC04 — Into the Blue` theo xác nhận PO. Xác minh progressive `DORMANT` tại `y=0`, deep-link `#season` (`rectTop: 62px`), 12/12 6 viewport × KO/VI, cuộn ngược, `LITE`/reduced-motion, non-regression Đà Nẵng, 65/65 tests & production build PASS (`10.20s`). Chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PQ-03_PHU-QUOC-SIGNATURE-TROPICAL-CLIMATE_REPORT.md).

### WEB-PQ-02 · WEB_AGENT · REVIEW
2026-12-19 · **`WEB-PQ-02_INTERACTIVE_POSTCARDS_READY_FOR_OWNER_UI_UX_REVIEW`** — Nâng cấp **Phú Quốc SC02 — Interactive Signature Island Postcards** (`/destinations/phu-quoc#pearl-island`): sửa dứt điểm toàn bộ lỗi bố cục (gỡ nhãn kỹ thuật `PHÂN CẢNH 02`/`CHAPTER 02`, sắp thứ tự chuẩn A→G loại hoàn toàn lỗi Journey Line đè CTA với khoảng thoáng `+155px`, không cắt nhãn bưu thiếp 04, phóng lớn bưu thiếp Desktop +20.3% động theo khung), mở tương tác bấm xem câu chuyện chi tiết xuyên suốt 0–100% timeline + cuộn ngược + chống ghost click (`islandPostcardsModel.js`), xây dựng 1 component dùng chung `SignaturePostcardDetail.jsx` với shared-element FLIP mở/đóng & bảo vệ tiến độ cuộn (`0px` drift), bổ sung 5 ảnh chụp thực tế Phú Quốc CC BY-SA 4.0/CC0 chuẩn `WEB-ASSET-01`. Xác minh 32/32 viewports PASS, 10× soak `ΔDOM = 0` (`60.9 FPS`), WebGL OFF & Reduced Motion PASS, dual builds PASS, 8 video A–H + Before/After đã xuất tại artifact phiên. Chưa commit/push/deploy. [Báo cáo](../docs/reports/web/WEB-PQ-02_PHU-QUOC-PEARL-ISLAND-POSTCARDS_REPORT.md).

### WEB-PQ-01 V2 / REFINE · WEB_AGENT · REVIEW
2026-12-19 · **`WEB-PQ-01_SEAMLESS_ISLAND_EXPANSION_READY_FOR_OWNER_REVIEW`** — Nâng cấp đoạn chuyển tiếp bãi biển→toàn cảnh đảo của **SC01 Phú Quốc — The Living Island** (`/destinations/phu-quoc`) sang kiến trúc **One Island — One Continuous Visual — Seamless Expansion** (`livingIslandExpansion.js` + `PhuQuocLivingIslandScene.jsx`/`.css`): hủy bỏ và dọn sạch toàn bộ 24 ảnh flycam trung gian `living-flight-*` & `living-distant-islands.webp` (~4.1 MB), tách 1 lớp hình khối đảo nguyên bản `phu-quoc-living-island-cutout.webp` trực tiếp từ panorama chuẩn `phu-quoc-living-island-panorama.webp`, điều khiển 1 container GPU liên tục (`scale: 0.22 → 1.00`, `0` đổi ảnh, `0` đường chân trời kép nhờ khóa `liveHorizon = 0.48 - 0.24*s + ty`, `0` viền chữ nhật, giữ Grand Hold sạch trước khi hiện `PHU QUOC`). Bảo toàn nguyên vẹn mở đầu tán dừa, bãi biển, ảnh toàn cảnh cuối, typography, Welcome panel, CTA, KO/VI và SC02–SC07. Xác minh 19/19 tests SC01+Media+GOV PASS, dual builds PASS, contact sheet từng mốc 5% + video Before/After Desktop & Mobile, 7/7 thiết bị (`390×844`→`4K`/`Ultrawide`), `60.91 FPS`, WebGL OFF & Reduced Motion PASS, `0` lỗi. Chưa commit/push/deploy. [Báo cáo](../docs/reports/web/WEB-PQ-01_PHU-QUOC-ARRIVAL-IN-PARADISE_REPORT.md).

### WEB-PERF-04 · WEB_AGENT · REVIEW
2026-12-13 · **WEB-PERF-04_READY_FOR_FINAL_WEB_LEAD_REVIEW**. Giai đoạn cuối chuỗi `WEB-PERF-01`→`04`: xác định GC root rò rỉ 10 vòng SPA (`Blink HTMLImageElement::ViewportChangeListener` gắn với thuộc tính HTML `sizes`), chuyển `responsiveMedia.js` sang DPR density `srcSet` (`1x`/`2x`) không dùng `sizes` → **10 vòng SPA đạt `-8` DOM nodes, `-2` listeners (mục tiêu `< 25` ĐẠT), `0` `.pin-spacer`** (heap `+1.62 MB`, đi ngang `+0.00 MB` vòng 9→10); bổ sung branded HTML/CSS boot shell (`~1.1 KB`), parallel active-route pre-warm, hoãn `FloatingActions`, lazy `Footer`/`ProductCollection` (`minHeight="680px"`), tách `vendor-lenis`, nâng cấp media `DestinationCommerceHub`, bảo vệ `vite:preloadError` stale-chunk reload và `getCurrencyStatus()`. Kết quả production build: Slow 4G + 6× CPU HTML Boot Shell FCP **`1,576–1,620 ms`** (`< 3.2s` ĐẠT; tách bạch Content Mount `10.3–10.4s` & Actual LCP `14.3–18.4s` — ghi nhận trung thực chưa đạt mục tiêu phụ `−30%` Content Mount); Desktop Cold Đà Nẵng VI TBT **`61 ms`** / LCP **`460 ms`** / CLS **`0.000`**, Home `1.17 MB`, Hà Nội `1.26 MB`, `0 KB` `vendor-three` trên tier yếu; **5/5** fault-injection recovery, **5/5** deep-link `rectTop: 62px`, **24/24** 6 viewport × KO/VI, hồi quy Commerce/PDP/Consultation/Blog/My Trip PASS; audit chỉ đọc Nginx/deploy cho `ADMIN_AGENT`; khóa Performance Governance tại `docs/guidelines/DEVELOPMENT.md` + `npm --workspace @superez/web run test:perf` (**23/23** + **39/39** = **62/62 PASS**, build PASS `4.79s`). Không tự tuyên bố Production GO; chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PERF-04_GLOBAL-HARDENING-FINAL-QA_REPORT.md).

### WEB-PERF-03 · WEB_AGENT · REVIEW
2026-12-13 · **WEB-PERF-03_READY_FOR_WEB_LEAD_REVIEW**. Rollout `ViewportSceneController` + Scroll Geometry Protection cho đủ 7 Screen Đà Nẵng, 10 Scene Hà Nội (`HanoiExperiencePage` `253.2 KB` → **`32.27 KB` raw**, −87.3%) và 6 section nặng Homepage; xây dựng Responsive Media System (`responsiveMedia.js`, `ResponsiveImage.jsx`, 30 biến thể WebP `480w`/`768w`/`1280w` chuẩn phẳng `WEB-ASSET-01`), thay 4 ảnh Unsplash `AirplanePortalScene` bằng media local `DA_NANG_MEDIA_REGISTRY`; bỏ chặn boot `loadCurrency()` tại `main.jsx`; tăng cường cleanup GSAP (`cleanupDetachedRouteAnimations`), Three.js (`forceContextLoss`), LRU cache và gỡ Blink `HTMLSourceElement::Listener` tại `HanoiAwakeningHero`. Kết quả production build: Đà Nẵng Cold TBT **`67 ms` (VI) / `141 ms` (KO)** (−98%), ảnh ban đầu Home `1.17 MB` / Đà Nẵng `1.33 MB` / Hà Nội `2.01 MB` (Mobile `0.02–0.16 MB`), CLS Đà Nẵng Reduced-Motion `0.0014`, `0/sec` offscreen rAF, `0 KB` `vendor-three` trên Lite/Mobile/WebGL-off/Reduced-Motion, 5/5 deep-link `rectTop: 62px`, 24/24 kiểm tra 6 viewport × KO/VI + PDP `SignatureItineraryViewer` + Consultation PASS, 54/54 unit tests & build PASS. Báo cáo trung thực 2 mục tiêu chưa đạt tuyệt đối: 5 vòng SPA `+1.68 MB` / `+253` listeners (Đà Nẵng Discovery/Commerce/Blog đạt `+0/+0`, phần dư do `swiper/react` ở `HomeRoute`) và Slow 4G + 6× CPU FCP `3,196–3,776 ms`. Chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PERF-03_PROGRESSIVE-MEDIA-LIFECYCLE_REPORT.md).

### WEB-PERF-02 · WEB_AGENT · REVIEW
2026-12-13 · **WEB-PERF-02_READY_FOR_WEB_LEAD_REVIEW**. Triển khai Shared Performance Foundation (`apps/web/src/core/performance/`: `AdaptiveRenderingEngine` `HIGH`/`BALANCED`/`LITE` + `reducedMotion` độc lập, `CriticalResourceReadiness` `LOADING`/`READY`/`DEGRADED`/`ERROR`, `SmartLoadingShell` `signature`/`local`, `AnimationLifecycleManager` + `createManagedRafLoop`, `ViewportSceneController`, `ProgressiveScenePreloader`, `lazyWithRetry`, `SectionErrorBoundary`, `localeFontLoader`) và tối ưu Critical Path: dynamic-import `vendor-three` trên Homepage (`0.0 KB` trên Mobile/Lite/WebGL-off/Reduced-Motion/Slide 0, tải động trên Slide 2 `HIGH` tier), bỏ `preserveDrawingBuffer: true`, favicon `741.4 KB` → `6.22 KB`, mascot navbar `112.4 KB` → `9.66 KB` WebP (bảo toàn `zizi-mascot.png` gốc cho Brand Ending), `Noto Serif KR` non-blocking chỉ tải khi `lang="ko"` (`0.0 KB` trên VI), `0/sec` rAF ngoài viewport trên 3 canvas + `lenisManager` theo tier, sửa CLS Đà Nẵng `prefers-reduced-motion` từ **`1.712` → `0.0004`** (−99.98%), bỏ màn hình trắng `>7s` trên Slow 4G + 6× CPU (FCP `3,524–3,604 ms`, báo cáo trung thực `~324–404 ms` trên mục tiêu `< 3.2s` và tách riêng Shell vs Content paint), kiểm chứng `ViewportSceneController` trên `journal` & `final-cta` (giữ rollout 7 màn Đà Nẵng / 10 cảnh Hà Nội cho `WEB-PERF-03`). 6/6 + 39/39 unit tests, production build PASS, Chrome CDP 15 cấu hình + 6 viewport × KO/VI + deep-link + chunk retry PASS. Chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PERF-02_SMART-LOADING-CRITICAL-PATH_REPORT.md).

### WEB-PERF-01 · WEB_AGENT · REVIEW
2026-12-13 · **READY_FOR_WEB_LEAD_REVIEW**. Audit hiệu năng chỉ đọc trên production build (`apps/web/dist`: 98 JS chunks `3,021 KB` raw / `950.5 KB` gz, 32 CSS chunks `863 KB` raw / `179.5 KB` gz, `apps/web/public` `64.88 MB`, MapLibre GL `0 KB`) qua 19 cấu hình Chrome CDP (Normal, Warm Cache, CPU 4×/6×, Fast/Slow 4G, WebGL tắt, `prefers-reduced-motion`, cuộn sớm, deep-link `#nature`/`#attractions`/`#culinary`, hủy route giữa chừng, kiểm tra rò rỉ bộ nhớ SPA và đủ 10 điểm đến). Khoanh vùng 9 điểm nghẽn P0–P2 kèm source files và đề xuất kiến trúc dùng chung `WEB-PERF-02` / `WEB-PERF-03` (Smart Loading System, Critical Resource Readiness, Progressive Scene Preloading, Adaptive Rendering Engine `High/Balanced/Lite`, Static Fallback & Viewport Resource Policy). Không chỉnh sửa source, UI, API hay DB; chưa deploy Production. [Báo cáo](../docs/reports/web/WEB-PERF-01_GLOBAL-PERFORMANCE-BASELINE_REPORT.md).

### PRODUCT-DETAIL-ITINERARY-VIEWER · WEB_AGENT · REVIEW
2026-12-13 · **READY_FOR_OWNER_UI_UX_REVIEW (V2 Global Visual Upgrade)**. Nâng cấp toàn diện shared component `SignatureItineraryViewer` (`apps/web/src/features/commerce/product-detail/SignatureItineraryViewer.jsx`, `SignatureItineraryViewer.css`, `itineraryViewerModel.js`, `itineraryViewerModel.test.js`) dùng chung cho mọi loại tour/sản phẩm có lịch trình tại cả 10 điểm đến (tích hợp cả `PrivateTourExperience` và fallback `ProductDetailFoundation`, xóa sạch `InteractiveSignatureJourney` & `TourItinerary` cũ): nền Ivory White chủ đạo kết hợp Deep Navy `#122D4C` & Champagne Gold `#C8A86B`, cột ngày cố định với số ngày lớn + tên chủ đề đầy đủ + animated active indicator trượt mượt `260ms`, Day Header editorial không badge thừa, timeline bỏ card viền với bố cục `60% text / 40% ảnh 16:10` (không ảnh dùng 100% chiều rộng), reveal theo cuộn nội bộ + scroll chaining tự nhiên (không scroll trap, reset scroll nội bộ khi đổi ngày, giữ nguyên `window.scrollY`), thanh Ngày trước/Ngày tiếp theo + progress bar cố định bên dưới, tự ẩn điều hướng thừa ở tour 1 ngày, Tablet/Mobile thanh ngày ngang vuốt sticky dưới sub-navbar. Xác minh 4/4 + 39/39 unit tests, production build PASS (`✓ built in 9.42s`), Chrome 6 viewport × KO/VI trên Đà Nẵng 4N3Đ (có ảnh), Phú Quốc 4N3Đ, Đà Nẵng 5N4Đ (không ảnh), Đà Lạt Honeymoon và Daily Tour 1 ngày PASS (`0` `overflowX`/`pageErrors`/legacy UI). Chưa deploy Production.

### PQ-MORE-TOURS · WEB_AGENT · PUBLISHED
Đã mở hai tour Phú Quốc qua Admin và Shared Media. Đối chiếu 48 hoạt động, 15 ảnh, giá và hai vị trí công khai.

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

### PRODUCT-IDENTITY · WEB_AGENT · RELEASED 69105e3
Migration 046, 91 mã duy nhất. Xem docs/PROJECT_STATUS.md.

### PRODUCT-MANAGEMENT-ERP-01 · WEB_AGENT · RELEASED 1966310
Bảng ERP dùng chung 10 danh mục. Xem docs/PROJECT_STATUS.md và .agents/HANDOFF.md về giá PT-PQC-0007.
