# WEB-PERF-11 — GLOBAL VERIFICATION & PERMANENT GOVERNANCE REPORT

- **Task ID:** `WEB-PERF-11` (Final Closure of `WEB-PERF-06` → `WEB-PERF-11`)
- **Status:** `WEB-PERF-11_GLOBAL_VERIFICATION_AND_GOVERNANCE_READY_FOR_OWNER_FINAL_ACCEPTANCE`
- **Date:** 2026-12-19
- **Permanent Product Standard:** **ONE WEBSITE · ONE DESIGN · ONE EXPERIENCE · ALL DEVICES · ALL SCREEN SIZES · ALL EFFECTS · ALL INPUT METHODS** *(tôn trọng `prefers-reduced-motion`; chỉ tối ưu renderer/độ phân giải nội bộ/tài nguyên/bố cục responsive — cấm xóa hiệu ứng vì phần cứng, WebGL, mạng, viewport hay touchscreen)*.
- **Protected Scope Verified:** Không redesign · Không đổi màu sắc/hình ảnh/typography/nội dung/choreography đã nghiệm thu · Không đổi Backend/API/DB · Không sửa quản lý sản phẩm · Không triển khai Phú Quốc SC05/SC06 · Không xóa legacy ngoài phạm vi · Không deploy Production · **Không tự nghiệm thu Global Effect Parity**.

---

## 1. Executive Summary

| Chỉ số chương trình `WEB-PERF-06` → `WEB-PERF-11` | `WEB-PERF-06` (Baseline) | `WEB-PERF-08` (Responsive) | `WEB-PERF-09` (Renderer) | `WEB-PERF-10` (Input) | `WEB-PERF-11` (Final Verification) | Mục tiêu cuối (cần PO + real auth/device) |
|---|---:|---:|---:|---:|---:|---:|
| **`FULL` (đã xác minh live)** | `10 / 54` (`18.5%`) | `35 / 54` (`64.8%`) | `37 / 54` (`68.5%`) | `49 / 54` (`90.7%`) | **`49 / 54` (`90.7%`)** | `57 / 57` *(sau PO duyệt 5 layout & test auth)* |
| **`PARTIAL` (chờ PO quyết định 5 layout)** | `23 / 54` | `17 / 54` | `17 / 54` | `5 / 54` | **`5 / 54`** (`EF-02/03/04/17/41`) | `0` |
| **`DISABLED` (ngoài `reduced-motion`)** | `11 / 54` | `2 / 54` | `0 / 54` | `0 / 54` | **`0 / 54`** | `0` |
| **`STATIC` (ngoài `reduced-motion`)** | `10 / 54` | `0 / 54` | `0 / 54` | `0 / 54` | **`0 / 54`** | `0` |
| **Lỗi logic (`BROKEN`)** | `4` *(riêng)* | `0` | `0` | `0` | **`0`** | `0` |
| **`NOT TESTED` (auth routes `EF-54/55/57`)** | `3` | `3` | `3` | `3` | **`3`** *(blocker phiên auth cô lập)* | `0` |
| **Tổng Canonical Effect Groups** | **57** | **57** | **57** | **57** | **57** (`49 + 5 + 0 + 0 + 3 = 57`) | **57** |
| **Automated Tests (`test:perf` + Web + Admin)** | — | `67/67` | `69/69` | `71/71` | **`89 / 89 PASS`** (`GOV-01..12`) | 100% PASS |

---

## 2. Global Route Inventory (Quét mới trực tiếp 2026-12-19 — 46 `<Route>`)

### 2.1 Customer Website (`apps/web/src/App.jsx` — 19 `<Route>`)
- **Công khai cố định (12 routes):** `/`, `/blog`, `/blog/:slug`, `/my-trip`, `/account/:section?/:requestId?`, `/destinations/da-nang`, `/destinations/da-nang/itinerary`, `/destinations/:slug/blog/:articleSlug`, `/destinations/:slug/blog`, `/destinations/:slug/itinerary`, `/destinations/:slug` (10 điểm đến), `*` (redirect về `/`).
- **Gated theo `VITE_MARKETPLACE_ENABLED` (2 routes — đã build & kiểm chứng cả hai trạng thái `true` & `false`):** `/marketplace`, `/marketplace/products/:slug`.
- **Admin Preview Wrappers (5 routes — fail-closed 401, `EF-55` `NOT TESTED`):** `/marketplace/admin-preview/{accommodation,daily-tours,golf,catalog,}/:productId`.

### 2.2 Admin Portal (`apps/admin/src/main.tsx` — 27 `<Route>`)
- **Phát hiện route mới so với `WEB-PERF-06`:** `/admin/media` đã được nâng từ `ComingSoon` lên component thật `MediaLibraryPage` (`apps/admin/src/features/products/MediaLibrary.tsx`, 0 WebGL/GSAP/visual gating).
- **Guest (1 route):** `/admin/login` (`EF-56`, đã xác minh `FULL`).
- **Authenticated Workspace (26 routes — `EF-57` `NOT TESTED` runtime, 15/15 unit test PASS):** `index`, `change-password`, `dashboard`, `leads`, `leads/:leadId`, `customers/:customerId?`, `notifications`, `employees`, `account`, `settings/currency`, `products/prices`, `products`, `products/:category`, `products/:category/new`, `products/accommodation/:productId/preview`, `products/:category/:productId`, `media`, `blog`, `blog/new`, `blog/:articleId`, 4 route `ComingSoon` (`deferred.filter(path!=='/media')`), `forbidden`, `*`.

---

## 3. Final Effect Parity Matrix (`EF-01`..`EF-57` — Toàn Bộ 57 Nhóm)

*Chú thích môi trường kiểm thử:* **B** = Real Browser Engine (Windows Chrome 159 + Edge 159), **C** = Browser Emulation (32 viewports + DPR 1–2 + Zoom + Touch), **D** = Capability Simulation (WebGL OFF, Context Loss, Reduced Motion). Chưa có thiết bị vật lý **A** (iPhone/iPad/Android/4K vật lý) — xem Mục 6 & 18.

| ID | Route & Component | Effect & Choreography | Primary → Fallback Renderer | Desktop / Tablet / Mobile | Mouse / Touch / Keyboard | Reduced Motion | Perf & Evidence | Env | Final Status |
|---|---|---|---|---|---|---|---|---|---|
| `EF-01` | All · `lenisManager` | Smooth Scroll Engine | JS/RAF → Native | FULL / FULL / FULL | Wheel / Touch / Keys | Native scroll | `GOV-03` single instance | B,C,D | **FULL** |
| `EF-02` | All · `Header / MegaMenu` | Sticky hide-on-scroll + MegaMenu → Mobile drawer | CSS | FULL / Drawer / Drawer | Hover / Tap / Tab | Instant | `perf11-ef02-04-*.png` | B,C | **PARTIAL** *(PO A)* |
| `EF-03` | Destinations · `DestinationHeader` | Scroll progress bar + sub-nav → Mobile burger | CSS | FULL / FULL / Drawer | Click / Tap / Tab | Static bar | `perf11-ef41-mobile.png` | B,C | **PARTIAL** *(PO A)* |
| `EF-04` | All · `FloatingActions` | Draggable Mascot FAB + support panel + bubble | CSS/Pointer | FULL / FULL / Bubble hidden `<=640px` | Drag+Click / Drag+Tap / Tab | Static FAB | `perf11-ef02-04-*.png` | B,C | **PARTIAL** *(PO Proposal)* |
| `EF-05` | All · `SmartLoadingShell` | Branded loading ring & indicator | CSS | FULL / FULL / FULL | N/A | Static mark | Zero Three.js/GSAP | B,C,D | **FULL** |
| `EF-06` | All · `QuoteModal / Drawer` | Consultation modal/sheet + Lenis pause | CSS | FULL / FULL / FULL | Click / Tap / Esc+Tab | Instant | Focus-trapped | B,C | **FULL** |
| `EF-07` | 10 Discovery · `SharedSignatureBrandEnding` | Starfield orbital 2D Canvas | Canvas 2D | FULL / FULL / FULL | N/A | Unmounted `<canvas>` | `0/sec` offscreen (`GOV-04`) | B,C,D | **FULL** |
| `EF-08` | 10 Discovery · `SharedSignatureBrandEnding` | Pinned globe, SVG orbits, mascot, EZ sheen (`165/130/115/105vh`) | GSAP/SVG/CSS | FULL / FULL / FULL | Scroll / Touch / Keys | Settled static | 17/17 + 12/12 PASS | B,C,D | **FULL** |
| `EF-09` | `/` · `HeroBanner` | Swiper carousel & masked editorial typography | GSAP/CSS | FULL / FULL / FULL | Click+Drag / Swipe / Arrows | Instant switch | 32/32 viewports PASS | B,C | **FULL** |
| `EF-10` | `/` · `HeroWebGLStage` ↔ `HeroCanvas2DStage` | Ken Burns, liquid wave curtain, depth parallax | WebGL → Canvas 2D (`6.08 KB`) | FULL / FULL / FULL | Pointer / Touch / Keys | Static `<img>` | `perf09-hero-*.png`, `59–159ms` recovery, `0 B` Three.js on 2D | B,C,D | **FULL** |
| `EF-11` | `/` · `HeroBanner` | Multi-plane Brand artwork & mascot parallax | GSAP/Pointer+Scroll | FULL / FULL / FULL | Pointer / Touch+Scroll / Scroll | Disabled | `matrix(...,9.65,-4.31)→0` | B,C | **FULL** |
| `EF-12` | Shared · `useMagnetic` | CTA magnetic pull / 0-shift touch compression / focus lift | GSAP/Pointer | FULL / FULL / FULL | Pull / Tactile `0px` shift / Focus | Disabled | Hybrid Mouse↔Touch↔Mouse PASS | B,C | **FULL** |
| `EF-13` | `/` · `ProductCollection` | 3D perspective card tilt & specular sheen | GSAP/CSS | FULL / FULL / FULL | Pointer / Touch+`cancel` / Focus | Disabled | `perf10-prodcoll-touch-390.png`, 0 sticky hover | B,C | **FULL** |
| `EF-14` | `/` · `DestinationNavigation` | Stagger entrance + active card expand & glow | GSAP/CSS | FULL / FULL / FULL | Hover / Tap / Focus+Arrows | Instant | Active glow `boxShadow` verified | B,C | **FULL** |
| `EF-15` | `/` · `SignatureJourneys` | Wave clip-path reveal & GSAP Flip style filter | GSAP Flip | FULL / FULL / FULL | Click / Tap / Tab | Instant | 32/32 viewports PASS | B,C | **FULL** |
| `EF-16` | `/` · `SignaturePhotoWebGL` ↔ `SignaturePhotoCanvas2D` | 2.5D depth parallax & radial studio spotlight | WebGL → Canvas 2D (`3.90 KB`) | FULL / FULL / FULL | Hover / Pointer / Focus | Disabled | `perf09-sig-*.png`, `1,728/1,728` px, `0 B` Three.js | B,C,D | **FULL** |
| `EF-17` | `/` · `PremiumServices / WhyChooseUs / TravelReviews` | Step reveal, comparison pairs, video modal | GSAP/CSS | FULL / FULL / No vertical step line | Click / Tap / Tab | Instant | `perf11-ef17-mobile.png` | B,C | **PARTIAL** *(PO Proposal)* |
| `EF-18` | `/destinations/da-nang` · `AirplanePortalScene` | Pinned airplane window expansion & clouds | GSAP/CSS | FULL / FULL / FULL | Scroll / Touch / Keys | Expanded static | 12/12 + 20/20 PASS | B,C | **FULL** |
| `EF-19` | `/destinations/da-nang` · `AirplanePortalScene` | Cabin `-4px` vs Landscape `+10px` parallax + CTAs | GSAP/Pointer+Scroll | FULL / FULL / FULL | Pointer / Touch+Scroll / Focus | Disabled | `(-1.31,+0.72)` vs `(+3.27,-1.68)` → `0` | B,C | **FULL** |
| `EF-20` | `/destinations/da-nang` · `DaNangDestinationFilm` | 5-scene pinned film (Son Tra mask, collage, horizontal) | GSAP/CSS | FULL / FULL / FULL | Scroll / Touch / Keys | Static flow | `perf08-*-dn-sc02.png` | B,C | **FULL** |
| `EF-21` | `/destinations/da-nang` · `SignatureClimateExplorer` | 4-scene pinned climate & 12-month timeline | GSAP/SVG | FULL / FULL / FULL | Hover+Click / Tap+Scrub / Keys | Static flow | 17/17 + 12/12 PASS | B,C | **FULL** |
| `EF-22` | `/destinations/da-nang` · `ClimateAtmosphereCanvas` | 2D weather particles (sun/rain/cloud) | Canvas 2D | FULL / FULL / FULL | N/A | Disabled | `computeOptimalCanvasSize` + `0/sec` offscreen | B,C,D | **FULL** |
| `EF-23` | `/destinations/da-nang` · `SignatureNatureLandscapes` | Master pinned 800vh timeline (clouds, 4 SVG annotations, 6 topics) | GSAP/SVG | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static flow | Chrome & Edge `#nature` PASS | B,C | **FULL** |
| `EF-24` | `/destinations/da-nang` · `NatureOceanShaderCanvas` | Water refraction caustics & dawn/day glitter | WebGL → Canvas 2D (`key` remount) | FULL / FULL / FULL | Pointer / Touch / N/A | Disabled | Live failover `1380×862` `canvas2d` | B,C,D | **FULL** |
| `EF-25` | `/destinations/da-nang` · `NatureElementsStage` | Ocean split comparison + Mountain/River SVG paths | GSAP/SVG/Pointer | FULL / FULL / FULL | Mouse/Pen follow / `pan-y` intent drag / Arrows | Manual | Zero vertical scroll lock | B,C | **FULL** |
| `EF-26` | `/destinations/da-nang` · `CinematicNavigationDock` | Sliding pill, 3-seg progress, 16:9 Scene Preview | GSAP/SVG/CSS | FULL / FULL / FULL | Hover / Long-press `240ms` + 1-tap / Focus+Esc | Instant pill | `previewWidth: 149px`, `closedAfterCancel: true` | B,C | **FULL** |
| `EF-27` | `/destinations/da-nang` · `SignatureIconicAttractions` | Pinned 6-landmark Spotlight (Dragon SVG, Mikazuki water) | GSAP/SVG | FULL / FULL / FULL | Scroll+Click / Touch+Swipe / Keys | Static flow | 17/17 + 12/12 PASS | B,C | **FULL** |
| `EF-28` | `/destinations/da-nang` · `SignatureCulinaryJourney` | Overhead Feast tilt-to-top, Signature Flavors & annotations | GSAP/CSS | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static flow | 17/17 + 12/12 PASS | B,C | **FULL** |
| `EF-29` | `/destinations/da-nang` · `DestinationCommerceGateway` | 5-category editorial service bridge reveal | GSAP/CSS | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Instant | Height-adaptive PASS | B,C | **FULL** |
| `EF-30` | `/destinations/phu-quoc` · `PhuQuocLivingIslandScene` | 7-layer tropical palm parting, caustics canvas & depth mask | GSAP/Canvas 2D | FULL / FULL / FULL | Scroll / Touch / Keys | Static panorama | DPR 1–2, 4K, Zoom 125–150% PASS | B,C,D | **FULL** |
| `EF-31` | `/destinations/phu-quoc` · `PhuQuocLivingIslandScene` | Multi-layer palm foliage parallax | GSAP/Pointer+Scroll | FULL / FULL / FULL | Pointer / Touch+Scroll / Scroll | Disabled | `marginLeft: 0px → -9px → 0px` | B,C | **FULL** |
| `EF-32` | `/destinations/phu-quoc` · `SignatureIslandPostcards` | 6-stage pinned postcards & SVG pearl route | GSAP/SVG | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static grid | 17/17 + WebGL OFF PASS | B,C,D | **FULL** |
| `EF-33` | `/destinations/phu-quoc` · `SignatureClimateExplorer (Tropical)` | 3-scene pinned climate + Ocean Wave Mask + 2D weather | GSAP/Canvas 2D | FULL / FULL / FULL | Hover+Click / Tap+Scrub / Keys | Static flow | 17/17 + WebGL OFF PASS | B,C,D | **FULL** |
| `EF-34` | `/destinations/phu-quoc` · `PhuQuocIntoTheBlueScene` | 5-phase underwater dive, 3 fish layers, refraction, 2D optics | GSAP/Canvas 2D | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static coral | **7-point scrub `0–100%` + reverse** (`255–371` px) | B,C,D | **FULL** |
| `EF-35` | `/destinations/ha-noi` · `HanoiAwakeningHero` | Pinned hero inset clip-path & reveal | GSAP/CSS | FULL / FULL / FULL | Scroll / Touch / Keys | Static hero | 17/17 PASS | B,C | **FULL** |
| `EF-36` | `/destinations/ha-noi` · `HanoiOldQuarterWalk` | Pinned 3-beat editorial chapter transitions | GSAP/CSS | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static | 17/17 PASS | B,C | **FULL** |
| `EF-37` | `/destinations/ha-noi` · `HanoiHeritageChamber` | Pinned architectural documentary & mask reveal | GSAP/CSS | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static | 17/17 PASS | B,C | **FULL** |
| `EF-38` | `/destinations/ha-noi` · `HanoiTaste3D` | Pinned culinary showcase & steam atmosphere | GSAP/CSS | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static | 17/17 PASS | B,C | **FULL** |
| `EF-39` | `/destinations/ha-noi` · `HanoiSeasons3D` | Pinned 4-season environmental scroll morph | GSAP/CSS | FULL / FULL / FULL | Scroll / Touch / Keys | Static | 17/17 PASS | B,C | **FULL** |
| `EF-40` | `/destinations/ha-noi` · `ItineraryStickyTimeline` | Pinned sticky day timeline & SVG path draw | GSAP/SVG | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static SVG | 17/17 PASS | B,C | **FULL** |
| `EF-41` | `/destinations/ha-noi` & DN · `TripBuilderMorph` | 4/7-step morphing designer + summary | CSS | FULL / FULL / Collapsible bar | Click / Tap / Tab | Instant | `perf11-ef41-mobile.png` | B,C | **PARTIAL** *(PO A)* |
| `EF-42` | 7 Coming Soon Destinations · `DestinationPage` | Coming Soon shell + `SharedSignatureBrandEnding` | GSAP/Canvas 2D | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static | Inherits `EF-07/08` | B,C | **FULL** |
| `EF-43` | `/destinations/da-nang/itinerary` · `DestinationCommerceHub` | 6-category image zoom `1.08` & golden border | CSS | FULL / FULL / FULL | Hover / Tap+Active / Focus | Instant | `perf10-commerce-hub-390.png` | B,C | **FULL** |
| `EF-44` | `/destinations/da-nang/itinerary` · `DaNangEssentials` | Height-adaptive sequential row reveal | GSAP | FULL / FULL / FULL | Scroll / Touch / Keys | Instant | 0 overflow | B,C | **FULL** |
| `EF-45` | `/destinations/da-nang/itinerary` · `CommerceQuickPreviewDrawer` | Slide-over / bottom sheet + Lenis lock | CSS | FULL / FULL / FULL | Click / Tap / Esc | Instant | 0 overflow | B,C | **FULL** |
| `EF-46` | `/destinations/phu-quoc/itinerary` · `PhuQuocCatalog` | Catalog cards + `SharedSignatureBrandEnding` | GSAP/Canvas 2D | FULL / FULL / FULL | Scroll+Click / Touch / Keys | Static | Inherits `EF-07/08` | B,C | **FULL** |
| `EF-47` | `/marketplace` & Shared · `PremiumProductCard` | Pointer tilt, lift, zoom `1.05` & arrow slide | CSS/Pointer | FULL / FULL / FULL | Hover / Touch+`cancel` / Focus | Instant | `data-input-active`, `--ppc-rx: 1.34deg → 0deg` | B,C | **FULL** |
| `EF-48` | `/marketplace/products/:slug` · `SignatureItineraryViewer` | Animated day active indicator (vertical ↔ horizontal `260ms`) | CSS | FULL / FULL / FULL | Click / Tap+Swipe / Arrows | Instant | `perf10-pdp-itinerary-390.png` (`12px→232px`) | B,C | **FULL** |
| `EF-49` | `/marketplace/products/:slug` · `SignatureConciergeCta` | Dynamic radial spotlight + CTA tactile + Mascot flight | GSAP/CSS/Pointer | FULL / FULL / FULL | Pointer / Touch / Focus | Static | `perf10-pdp-concierge-390.png` (`op: 1/0.9 → 0`) | B,C | **FULL** |
| `EF-50` | `/marketplace/products/:slug` · `ProductMediaGallery` | Touch swipe gallery, lightbox zoom & GSAP reveal | GSAP/CSS | FULL / FULL / FULL | Click / Swipe / Keys | Instant | Full parity | B,C | **FULL** |
| `EF-51` | `/blog` & `/destinations/:slug/blog` · `SignatureTravelJournal` | 9-category sticky sliding indicator & GSAP stagger | GSAP/CSS | FULL / FULL / FULL | Click / Swipe / Keys | Instant | Full parity | B,C | **FULL** |
| `EF-52` | `/my-trip` · `MyTrip` | Drawer/accordion & summary transitions | CSS | FULL / FULL / FULL | Click / Tap / Keys | Instant | Full parity | B,C | **FULL** |
| `EF-53` | `/account` · `AccountDialog` (Guest) | Auth dialog transitions & focus ring | CSS | FULL / FULL / FULL | Click / Tap / Keys | Instant | Full parity | B,C | **FULL** |
| `EF-54` | `/account/:section?` · `AccountWorkspace` (Signed-in) | Signed-in customer request/profile tabs | CSS | — | — | CSS | Blocker: cần phiên khách hàng cô lập | — | **NOT TESTED** |
| `EF-55` | `/marketplace/admin-preview/*` · 5 Preview Wrappers | Admin preview PDP rendering | Inherits PDP | — | — | Inherits PDP | Blocker: fail-closed 401 Admin session | — | **NOT TESTED** |
| `EF-56` | `/admin/login` · `Access (Login)` | Operational form focus & button transitions | CSS | FULL / FULL / FULL | Click / Tap / Keys | CSS | Static & runtime PASS | B,C | **FULL** |
| `EF-57` | `/admin/*` (26 routes incl. `/admin/media`) · Admin Workspace | Operational sidebar/modal/table/rAF scroll sync | CSS/rAF | — | — | CSS | 15/15 Admin unit test PASS; 0 WebGL/GSAP; blocker phiên Admin cô lập | — | **NOT TESTED** |

---

## 4. Five Responsive Layout Decisions (`EF-02`, `EF-03`, `EF-04`, `EF-17`, `EF-41`)

- **Đề xuất Product Owner nghiệm thu tương đương (`PARTIAL → FULL`) cho 3 nhóm loại A (đã có bằng chứng ảnh trực quan):**
  1. **`EF-02` Header / MegaMenu** (`perf11-ef02-04-desktop.png` ↔ `perf11-ef02-04-mobile.png`): Mobile giữ trọn 100% thương hiệu, KO/VI, tài khoản và menu drawer có đầy đủ 10 điểm đến & dịch vụ.
  2. **`EF-03` DestinationHeader** (`perf11-ef41-mobile.png`): Mobile giữ nguyên thanh tiến trình cuộn màu Brand Orange & đầy đủ điều hướng.
  3. **`EF-41` TripBuilderMorph** (`perf11-ef41-mobile.png`): Mobile thay cột phải bằng hộp `.td-mobile-summary` thu gọn (`나의 맞춤 여행 요약 · 다낭 · 4N3Đ · 2명`), giữ nguyên 100% các bước & hiệu ứng chuyển bước.
- **Hai phương án đề xuất chờ Product Owner xác nhận trước khi sửa giao diện (chưa sửa trong `WEB-PERF-11`):**
  4. **`EF-04` FloatingActions (Bong bóng lời thoại Mascot trên Mobile `<=640px`):** Đề xuất hiển thị một **non-blocking mini speech pill** (tự động ló nhẹ phía trên Mascot `3.5s` sau khi vào trang rồi tự thu gọn để không che nội dung, hoặc mở ngay khi nhấn vào Mascot mà không bắt chạm 2 lần để vào hỗ trợ).
  5. **`EF-17` PremiumServices (Đường nối trang trí giữa 3 bước trên Mobile `<=768px`):** Đề xuất giữ nguyên 1 cột dọc (`perf11-ef17-mobile.png`) và thay đường nét đứt ngang `::before` thành **đường nét đứt dọc mảnh (`1.5px dashed`) chạy dọc tâm giữa 3 vòng tròn `01 → 02 → 03`**, kích hoạt vẽ dần khi cuộn tương tự Desktop.

---

## 5. Authenticated Route Verification (`EF-54`, `EF-55`, `EF-57`)

- **Trạng thái:** **`NOT TESTED` (Runtime)** — báo cáo blocker minh bạch thay vì bypass authentication hay đụng dữ liệu thật:
  - Các route `EF-54` (`/account` sau đăng nhập), `EF-55` (5 `/marketplace/admin-preview/*` fail-closed 401) và `EF-57` (26 route `/admin/*` bao gồm `/admin/media` mới) yêu cầu cụm PostgreSQL cô lập `55432` + bộ tài khoản synthetic `@example.test` (`SUPEREZ_ADMIN_E2E_ENV` theo `apps/admin/README.md`).
  - **Bằng chứng tĩnh & unit test bổ trợ:** `@superez/admin` đạt **15/15 unit tests PASS**; quét toàn bộ `apps/admin/src` (bao gồm `MediaLibrary.tsx`) xác nhận **0 WebGL, 0 Three.js, 0 GSAP, 0 viewport/hardware visual kill-switch**.

---

## 6 & 7. Real Device & Cross-Browser Verification (Phân Tách Rõ A / B / C / D)

| Danh mục kiểm chứng | Trình duyệt / Thiết bị | Phân loại | Kết quả thực đo | Ghi chú trung thực |
|---|---|---|---|---|
| **Windows Chrome** | Chrome `159.0.8154.108` | **B (Real Browser Engine)** | **PASS** (`0` lỗi, WebGL→2D recovery **`158.9 ms`**, restart PASS) | Chạy thật trên Windows workstation |
| **Windows Edge** | Edge `159.0.4402.55` | **B (Real Browser Engine)** | **PASS** (`0` lỗi, WebGL→2D recovery **`59.0 ms`**, restart PASS) | Chạy thật trên Windows workstation |
| **Firefox** | Không cài trên máy | **B — NOT INSTALLED** | **`NOT TESTED`** | Không đánh dấu PASS giả |
| **macOS Safari / iPhone Safari / iPad Safari / Android Chrome / Samsung Internet / Physical 4K & Ultrawide / Touch Laptop / Stylus** | Không kết nối thiết bị vật lý | **A — NOT AVAILABLE** | **`NOT TESTED (Real Physical Device)`** | Các bài 32 viewport, Touch & DPR 1–2 thuộc loại **C/D** — cần PO nghiệm thu trên thiết bị thật theo Checklist Mục 20 |

---

## 8, 9, 10, 11 & 12. 32-Viewport Matrix, Cold Start/Restart, Soak Stability, Recovery & Input

- **32 Viewports (12 Desktop/Ultrawide `1280×720`→`5120×1440` + 20 Mobile/Tablet `320×568`→`1180×820` gồm `600×960`, `1180×820`, `932×430`):** **32/32 PASS** (`0` overflowX, `0` lỗi, `0 B` `vendor-three` trên Mobile/Tablet).
- **DPR 1 / 1.5 / 2 + 4K (`3840×2160 DPR 1.5`) + Browser Zoom (`125%`, `150%`):** **6/6 PASS** (`maxCanvasMP`: `2.07 MP` FHD, `2.40 MP` 4K, `0.83 MP` Zoom 125%, `0.58 MP` Zoom 150%; `0` overflowX).
- **7-Point Cinematic Scrub (`0%, 10%, 25%, 50%, 75%, 90%, 100%`) + Reverse trên Mobile `390×844` (Phú Quốc SC04):** `surface → surface → beneath (324 px) → blue (338 px) → coral (371 px) → coral (354 px) → finale (255 px)` → Reverse về `surface` ✅.
- **Cold Start, Browser Process Restart & Background/Foreground:** Đóng hẳn tiến trình trình duyệt và mở lại tiến trình mới trên cả **Chrome** lẫn **Edge** → **0 mất hiệu ứng vĩnh viễn** (`hasLivingIsland: true`, `canvasCount: 1`, `0` lỗi); `visibilitychange` hidden→visible phục hồi sạch.
- **Sustained Multi-Route Soak Test (`6` vòng × `6` tuyến nặng = `36` lượt điều hướng trong `23.7s`):**
  - `orphanPinSpacers`: **`0`** · `domNodes`: **`478 → 153`** (không tích lũy DOM) · `errors`: **`0`** · `heapDeltaMB`: `+8.96 MB` (`6.37 → 15.33 MB` trước major GC).
  - *(Minh bạch: Đây là lab soak tự động 36 lượt điều hướng trong 23.7s, chưa thay thế phiên giữ tab 15–30 phút liên tục trên thiết bị thật — đưa vào Checklist PO Mục 20.)*
- **Renderer Failover & Input Parity:** Failover WebGL→Canvas 2D đạt **`158.9 ms` (Chrome)** / **`59.0 ms` (Edge)** không màn hình đen, không mất slide/scroll; 12/12 nhóm Input Parity & Hybrid Mouse↔Touch↔Mouse đã xác minh live ở `WEB-PERF-10`.

---

## 13. Final Multi-Run Performance Benchmarks (`apps/web/dist`, `1440×900`, 3 Runs × 2.5s)

| Chỉ số đo (Trung bình 3 lượt đo độc lập) | WebGL ON (`HIGH` SwiftShader ANGLE) | Canvas 2D Fallback (`WebGL OFF`) | Ghi chú trung thực |
|---|---:|---:|---|
| **LCP** | `489 ms` | **`441 ms`** | Đo trên local production server |
| **CLS** | **`0.0000`** | **`0.0000`** | Không giật bố cục |
| **TBT** | `197 ms` | **`169 ms`** | Tổng thời gian long task >50ms |
| **Lab Interaction Latency** *(khác Field INP)* | `78.00 ms` | **`62.47 ms`** | Click quick-pill → paint frame kế tiếp trong lab |
| **Average FPS (2.5s × 3 runs)** | `57.30 FPS` | **`57.37 FPS`** | Ổn định ~60fps trên cả hai renderer |
| **Frame Time P50 / P95 / P99** | `16.70 / 22.30 / 33.40 ms` | **`16.70 / 16.80 / 38.97 ms`** | P95 Canvas 2D bám sát ngưỡng 60fps (`16.8ms`) |
| **JS Heap (Used)** | `7.23 MB` | **`6.43 MB`** | Tiết kiệm ~11% RAM |
| **Bundle `vendor-three` trên đĩa / truyền mạng** | `518.56 KB` (`129.14 KB` gz) | **`0 B`** | Zero Three.js trên non-WebGL & Mobile |
| **Hero Canvas Pixel Budget** | `1240×478` (`0.59 MP`) | `1240×478` (`0.59 MP`) | Trong trần `computeOptimalCanvasSize` |
| **Offscreen rAF** | **`0 / sec`** | **`0 / sec`** | Khóa cứng bởi `createManagedRafLoop` (`GOV-04`) |
| **Renderer Recovery Time (`webglcontextlost`)** | **`158.9 ms` (Chrome) / `59.0 ms` (Edge)** | N/A | Chuyển ngay sang Canvas 2D không màn hình đen |

---

## 14, 15, 16 & 17. Before/After Evidence, Automated Tests, Dual Builds & Changed Files

- **Before (`WEB-PERF-06`) → After (`WEB-PERF-11`) Visual Evidence (lưu ngoài repo):**
  - `WEB-PERF-08`: `perf08-{mob390,land844,tab768}-{pq-sc04-50,dn-sc02}.png` (6 ảnh)
  - `WEB-PERF-09`: `perf09-hero-{webgl,canvas2d-desktop,canvas2d-mobile390,canvas2d-tablet768}.png` & `perf09-sig-{webgl,canvas2d-desktop}.png` (6 ảnh)
  - `WEB-PERF-10`: `perf10-{prodcoll-touch,commerce-hub,pdp-itinerary,pdp-concierge}-390.png` (4 ảnh)
  - `WEB-PERF-11`: `perf11-ef02-04-{desktop,mobile}.png`, `perf11-ef17-mobile.png`, `perf11-ef41-mobile.png` (4 ảnh)
- **Automated Tests (`89 / 89 PASS`):**
  - `npm --workspace @superez/web run test:perf`: **35/35 PASS** (gồm đủ 12 khóa quản trị vĩnh viễn **`GOV-01`..`GOV-12`**!)
  - `npm --workspace @superez/web test`: **39/39 PASS**
  - `npm --workspace @superez/admin test`: **15/15 PASS**
- **Dual Production Builds:**
  - `VITE_MARKETPLACE_ENABLED=false npm --workspace @superez/web run build`: **PASS**
  - `VITE_MARKETPLACE_ENABLED=true npm --workspace @superez/web run build`: **PASS (`10.11s`)**
- **Source Files Changed in `WEB-PERF-11`:**
  - `apps/web/src/core/performance/performanceFoundation.test.js` (thêm runtime test `requestSafeRecovery`)
  - `apps/web/src/core/performance/performanceGovernance.test.js` (thêm `GOV-11` & `GOV-12`)
  - Cập nhật tài liệu quản trị: `docs/guidelines/DEVELOPMENT.md` (bổ sung **Future UI Development Checklist** bắt buộc), `docs/ROADMAP.md`, `docs/README.md`, `docs/PROJECT_STATUS.md`, `.agents/ACTIVE_TASKS.md`.

---

## 18 & 19. Remaining Blockers & Known Limitations

1. **Real Physical Devices (`NOT TESTED`):** Chưa kiểm thử trực tiếp trên iPhone/iPad Safari thật, Android thật, Firefox thật, màn hình 4K/Ultrawide vật lý và Stylus thật.
2. **Authenticated Routes (`EF-54`, `EF-55`, `EF-57` — `NOT TESTED`):** Cần phiên đăng nhập kiểm thử cô lập trên disposable DB `55432` nếu PO muốn chạy browser E2E cho các route sau đăng nhập.
3. **5 Nhóm Layout (`EF-02`, `EF-03`, `EF-04`, `EF-17`, `EF-41` — `PARTIAL`):** Chờ PO xác nhận tương đương cho `EF-02/03/41` và duyệt phương án sửa `EF-04` (mobile speech pill) & `EF-17` (vertical dashed connector) nếu muốn đạt `54/54` công khai.
4. **Long-Session 15–30 phút:** Lab soak đã chạy 36 lượt điều hướng liên tiếp (`0` leak DOM/`0` orphan pin); phiên treo tab 15–30 phút trên thiết bị thật chờ xác nhận thủ công.

---

## 20. Product Owner Acceptance Checklist (Hướng Dẫn Kiểm Tra Trực Tiếp Localhost)

**Entry point local duy nhất:** `https://localhost:3443/`

- [ ] **PC / Màn hình lớn / Ultrawide (Chrome & Edge):** Mở `https://localhost:3443/`, chuyển Slide 1→2 trên Hero, hover thẻ `SignatureJourneys`, mở `https://localhost:3443/destinations/da-nang` (cuộn xuyên suốt SC01→SC07 & thử kéo thanh Biển ở SC04), mở `https://localhost:3443/destinations/phu-quoc` (cuộn SC01→SC04→SC07 và cuộn ngược). Thử **đóng hẳn trình duyệt rồi mở lại** xác nhận hiệu ứng vẫn đủ 100%.
- [ ] **Laptop cảm ứng / Hybrid:** Di chuột qua nút CTA Hero, sau đó chạm trực tiếp vào màn hình rồi quay lại dùng chuột — xác nhận chuyển mượt không khựng và không dính hover.
- [ ] **Tablet (Portrait & Landscape) & Mobile (iPhone Safari / Android Chrome):** Mở `https://localhost:3443/`, trượt Hero Slide 2 (xác nhận Canvas 2D mượt), chạm thẻ `ProductCollection` & `SignatureJourneys` (xác nhận tilt/glare nhả tay là sạch, 1 chạm mở ngay), mở `/destinations/phu-quoc` (cuộn lặn xuống đáy biển SC04 và xoay ngang màn hình), mở `/destinations/da-nang#nature` (giữ nhẹ nút trên Dock để xem preview, chạm nhanh để chuyển cảnh ngay), mở `/marketplace/products/da-nang-premium-private-4d3n` (chuyển Ngày 1→2→3 xem thanh chỉ báo trượt ngang và chạm khung Concierge cuối trang).
- [ ] **Quyết định PO cho 5 nhóm layout:** Xác nhận nghiệm thu tương đương `EF-02`, `EF-03`, `EF-41`, và chốt triển khai hay giữ nguyên cho `EF-04` (bong bóng Mascot mobile) & `EF-17` (đường nối dọc 3 bước).

**WEB-PERF-11_GLOBAL_VERIFICATION_AND_GOVERNANCE_READY_FOR_OWNER_FINAL_ACCEPTANCE**
