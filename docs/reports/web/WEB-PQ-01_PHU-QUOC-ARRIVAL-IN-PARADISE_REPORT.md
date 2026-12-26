# WEB-PQ-01 — Phu Quoc Signature Island Journey · SC01 Arrival in Paradise Report

- **Task ID:** `WEB-PQ-01`
- **Owner:** `WEB_AGENT` (Full-stack Product Development)
- **Date:** 2026-12-13
- **Status:** `WEB-PQ-01_READY_FOR_OWNER_UI_UX_REVIEW`
- **Workspace:** `D:\workplace\SuperEZTour` (`@superez/web`)
- **Localhost Demo:** [Phu Quoc Discovery (SC01)](https://localhost:3443/destinations/phu-quoc) · [Phu Quoc Services (Live Catalog)](https://localhost:3443/destinations/phu-quoc/itinerary) · [Phu Quoc Blog](https://localhost:3443/destinations/phu-quoc/blog)
- **Scope:** SC01 — Arrival in Paradise + Phu Quoc Discovery foundation + Shared Signature Brand Ending (`SC07`). SC02–SC06 & Commerce Gateway intentionally deferred per roadmap.
- **Production Deploy:** Not executed (awaiting Product Owner UI/UX review)

---

## 1. Executive Summary & Approved Master Roadmap

Implemented the initial **Phu Quoc — Signature Island Journey (PA4)** foundation and **Screen 01 — Arrival in Paradise** at `/destinations/phu-quoc`, built on the `WEB-PERF-01`–`04` Shared Performance Engine and `WEB-ASSET-01` centralized flat media standard without modifying Homepage, Da Nang, Hanoi, other destinations, Shared Catalog, Pricing, Booking Mode, My Trip, Consultation, or Backend/API/Database.

### Official Phu Quoc Discovery Roadmap (Recorded in [ROADMAP.md](../../ROADMAP.md))
1. **SC01 — Arrival in Paradise (`#hero`)** — **Implemented & Verified (`WEB-PQ-01`)**
2. **SC02 — The Pearl Island** — Planned
3. **SC03 — Your Perfect Season** — Planned
4. **SC04 — Into the Blue** — Planned
5. **SC05 — Island Wonders** — Planned
6. **SC06 — Taste of the Island** — Planned
7. **Commerce Gateway** — Planned
8. **SC07 — Shared Signature Brand Ending (`#final-cta`)** — **Active (reused shared component, progressively mounted)**

---

## 2. Art Direction & SC01 Scroll-Driven Descent Architecture

Crafted a distinct Phu Quoc luxury tropical identity (never cloning Da Nang's dark navy portal):
- **Approved Palette Applied (`dest-theme-phu-quoc`):** Ocean Teal `#087F8C` · Lagoon Blue `#65C9C3` · Pearl Sand `#F5EFE1` · Tropical Green `#28513D` · Sunset Gold `#E7AD68` · Deep Navy `#102238`.
- **Typography:** Global `Times New Roman` + `Noto Serif KR` fallback (`--font-primary`), Korean-first with complete KO/VI localization.
- **Zero Dark Fullscreen Overlay:** All 5 descent vistas retain crisp natural tropical daylight; compact Pearl Sand frosted editorial card appears only at `85–100%`.

### Verified 6-Phase Scroll-Driven Timeline (`PhuQuocArrivalScene.jsx`)
Controlled exclusively by GSAP ScrollTrigger (`pin: true`, `scrub: 1.25`, `refreshPriority: 10`, single shared Lenis instance, zero autoplay, zero wheel lock, 100% reversible):

| Progress | Stage & Visual Behavior | Verified DOM / Opacity State (`1440×900`) |
|---|---|---|
| **00–15%** | Private Pearl-Sand & Sunset-Gold cabin window over `PQ-01` Ocean Teal sea & natural wispy clouds; subtle desktop cabin parallax (`HIGH`) | `y = 0`: `cabinOp: 1.0`, `s1Op: 1.0`, `editorialOp: 0`, chapter `01 구름 위의 바다` (`3,600 m`) |
| **15–35%** | `PQ-02` Phu Quoc emerald hills & white-sand coastline emerge and draw closer; window scales in mathematically locked sync with `clip-path` | `y = 1530`: `cabinOp: 1.0`, `s2Op: 1.0`, `s1Op: 0`, chapter `02 진주 섬의 윤곽` (`1,800 m`) |
| **35–55%** | Window portal expands smoothly (`scale 1.24 → 2.6`) descending over `PQ-03` An Thoi archipelago & translucent Lagoon Blue reefs | `y = 2754`: `cabinOp: 1.0`, `s3Op: 1.0`, `s2Op: 0`, chapter `03 안토이 군도` (`650 m`) |
| **55–75%** | Cabin frame retracts past viewport edges (`scale → 5.8`, `opacity → 0`); low tropical glide over `PQ-04` waves & leaning palms | `y = 3978`: `cabinOp: 0`, `s4Op: 1.0`, `s3Op: 0`, chapter `04 열대 해변으로` (`120 m`) |
| **75–85%** | Fullscreen `PQ-05` beach panorama + monumental **`PHU QUOC`** display title rising from behind the clipped emerald cape horizon (zero extra image download — reuses exact `PQ-05` asset) | `y = 4896`: `cabinOp: 0`, `s5Op: 1.0`, `titleOp: 1.0`, `greetingOp: 0`, chapter `05 푸꾸옥 도착` (`0 m`) |
| **85–100%** | Staggered reveal of eyebrow badges, KO/VI welcome greeting, concise intro, live Services/Consult CTAs, 3 island highlights, and rock-solid **Reading Hold** leading cleanly to `SC02`/`SC07` | `y = 5506`: `s5Op: 1.0`, `titleOp: 1.0`, `greetingOp: 1.0` |
| **Reverse (`96% → 0%`)** | Full reverse restoration tested on Chrome | `y = 0`: `cabinOp: 1.0`, `s1Op: 1.0`, `s5Op: 0`, `editorialOp: 0`, `brokenImgs: 0` |

---

## 3. Centralized Media Registry (`WEB-ASSET-01`) & Asset Provenance Disclosure

All Phu Quoc static assets live in **one flat directory** `apps/web/public/assets/destinations/phu-quoc/` (zero screen subfolders, zero duplicates, enforced 1-to-1 by [phu-quoc.media.test.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/media/phu-quoc.media.test.js)) and are registered in [phu-quoc.media.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/media/phu-quoc.media.js) + [responsiveMedia.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/responsiveMedia.js) (DPR density `srcSet` `1x`/`2x` without Blink-leaking HTML `sizes`).

> **Honest Provenance Disclosure:** Source recovery found only one pre-existing Phu Quoc image in the repo (`apps/web/public/assets/home/hero/phu-quoc.webp`, protected by Homepage scope). To deliver a cohesive, lighting-matched 5-stage aerial descent without placeholder frames or wrong-location photos, `PQ-01`–`PQ-05` were generated as cohesive **Editorial AI Concept Visuals** and explicitly flagged `aiArtwork: true` / `isAiReconstructed: true` in `PHU_QUOC_MEDIA_REGISTRY` (never presented as documentary photography). If `WEB_LEAD` / Product Owner prefers licensed real aerial photography for production, drop-in replacements map 1-to-1 to the specification table below with zero code changes:

| Code | Registry ID & Flat Filename | Dimensions & WebP Payload (`1344w` / `1280w` / `768w`) | Camera Angle & Masking Specification (For Optional Licensed Photo Swap) |
|---|---|---|---|
| **PQ-01** | `arrival-ocean-sky` (`phu-quoc-arrival-ocean-sky.webp`) | `1344×756` (`129.0` / `83.0` / `32.0 KB`) | 16:9 high-altitude downward ocean view (no wing/window baked in), crisp Ocean Teal sea & wispy clouds |
| **PQ-02** | `arrival-island-coastline` (`phu-quoc-arrival-island-coastline.webp`) | `1344×756` (`167.6` / `104.3` / `41.3 KB`) | 16:9 medium-high aerial approach showing emerald Phu Quoc hills & curved pearl-white bays centered |
| **PQ-03** | `arrival-an-thoi-archipelago` (`phu-quoc-arrival-an-thoi-archipelago.webp`) | `1344×756` (`238.5` / `162.7` / `64.0 KB`) | 16:9 descending aerial panorama of An Thoi islets, shallow Lagoon Blue coral reefs & sandbars |
| **PQ-04** | `arrival-beach-approach` (`phu-quoc-arrival-beach-approach.webp`) | `1344×756` (`206.7` / `137.7` / `55.7 KB`) | 16:9 low coastal aerial glide over clear turquoise waves approaching white sand & leaning palms |
| **PQ-05** | `arrival-beach-panorama` (`phu-quoc-arrival-beach-panorama.webp`) | `1344×756` (`146.6` / `96.5` / `38.5 KB`) | 16:9 fullscreen sunlit beach panorama with **clean open sky in upper ~48%**, horizontal cape/sea horizon at ~50% for `PHU QUOC` depth masking, palms framing far edges only |

---

## 4. Shared Navigation & Performance Engine Integration

- **Shared Navigation (Zero Custom Navbar, Zero Dead Routes, Zero Fake Commerce Data):**
  - Reuses `DestinationHeader` via `destinationNav.config.js` & `destinationRoutes.config.js`: `Khám phá` (`/destinations/phu-quoc`), `Khám phá dịch vụ` (`/destinations/phu-quoc/itinerary` → preserves live canonical `PhuQuocCatalog`), `Blog` (`/destinations/phu-quoc/blog`), `Tài khoản`, `Chuyến đi`, `KO/VI`, `Tư vấn`.
  - Uses existing `SharedSignatureBrandEnding` (`SC07`) mounted progressively via `ViewportSceneController` (zero traditional Footer).
- **Shared Performance Foundation (`WEB-PERF-01`–`04`):**
  - `SmartLoadingShell` (`signature` / `local`), `AdaptiveRenderingEngine` (`HIGH` / `BALANCED` / `LITE` + `reducedMotion`), `ViewportSceneController` (`SC07` stays `DORMANT` at `y = 0`), `SectionErrorBoundary`, `lazyWithRetry`, `responsiveMedia`, `createManagedRafLoop` (`HIGH`-tier sun-glitter canvas guarantees `0/sec` offscreen rAF), and parallel active-route chunk pre-warming in `main.jsx`.
  - `PhuQuocDiscoveryPage` bundle weight: **`17.58 KB` raw (`4.82 KB` gz)** · `vendor-three`: **`0.0 KB`**.

---

## 5. Verification Results (Build, Unit/Governance Tests, 6 Viewports & Performance Tiers)

### 5.1 Automated Tests & Production Build
- `npm --workspace @superez/web run test:perf`: **26/26 PASS** (including `phu-quoc.media.test.js` 3/3 flat-directory & provenance checks, `GOV-01` zero static Three.js on Phu Quoc, `GOV-03` single Lenis, `GOV-04` `createManagedRafLoop`, `GOV-07` zero Blink `sizes` leak).
- `npm --workspace @superez/web test`: **39/39 PASS** (**65/65 total PASS**).
- `npm --workspace @superez/web run build`: **PASS** (`0` errors).

### 5.2 Live Routes, 6 Standard Viewports × KO/VI & Adaptive Performance Profiles

| Profile / Suite | Tier / Mode | FCP | Content Mount | Actual Content LCP | CLS | TBT | Initial Img | `vendor-three` | SC07 State | Overflow / Errors |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| **Desktop Cold KO (`1440×900`)** | `HIGH` | `52 ms` | `403 ms` | `420 ms` (`img`) | `0.000` | `72 ms` | `906.4 KB` | `0.0 KB` | `DORMANT` | `false` / `0` |
| **Desktop Cold VI (`1440×900`)** | `HIGH` | `48 ms` | `394 ms` | `424 ms` (`img`) | `0.000` | `72 ms` | `906.4 KB` | `0.0 KB` | `DORMANT` | `false` / `0` |
| **Mobile 4× CPU + Fast 4G (`390×844`)** | `BALANCED` | `616 ms` | `4,327 ms` | `4,320 ms` (`img`) | `0.000` | `1,742 ms` | `42.2 KB` | `0.0 KB` | `DORMANT` | `false` / `0` |
| **Mobile 6× CPU + Slow 4G (`390×844`)** | `LITE` | `1,612 ms` | `9,244 ms` | `8,460 ms` (`h1`) | `0.000` | `2,335 ms` | `55.3 KB` | `0.0 KB` | `ACTIVE`* | `false` / `0` |
| **Desktop WebGL Disabled (`1440×900`)** | `LITE` | `48 ms` | `385 ms` | `348 ms` (`h1`) | `0.0002` | `59 ms` | `276.1 KB` | `0.0 KB` | `ACTIVE`* | `false` / `0` |
| **Desktop Reduced Motion (`1440×900`)** | `reduced-motion` | `48 ms` | `353 ms` | `392 ms` (`h1`) | `0.0002` | `69 ms` | `276.1 KB` | `0.0 KB` | `ACTIVE`* | `false` / `0` |

*\*In `LITE` / `reduced-motion`, SC01 renders static unpinned `100svh` height (zero pin trap), so SC07 sits within `mountMargin="650px"` immediately below the fold; `HIGH` and `BALANCED` keep SC07 `DORMANT` until scroll approaches.*

- **6 Standard Viewports × KO/VI (`1920×1080`, `1536×864`, `1440×900`, `1366×768`, `768×1024`, `390×844`):** **12/12 PASS** (`0` `overflowX`, `0` broken images, `12/12` `DestinationHeader`, `0` page errors).
- **Live Gateway Flows (`https://localhost:3443/`):** KO ↔ VI toggle (`Chào mừng đến với Phú Quốc — Miền biển ngọc an yên`), Consultation modal open (`consultOpened: true`), `/destinations/phu-quoc/itinerary` (`hasCatalog: true`, `0` overflow), `/destinations/phu-quoc/blog` (`hasHeading: true`, `0` overflow), `Times New Roman` computed font verified, `0` console/page errors.

---

## 6. Changed Files Summary

- **New Phu Quoc Assets & Registry (`WEB-ASSET-01`):**
  - `apps/web/public/assets/destinations/phu-quoc/` (5 canonical WebPs + 10 responsive `768w`/`1280w` WebP variants = 15 flat files)
  - [phu-quoc.media.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/media/phu-quoc.media.js), [phu-quoc.media.test.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/media/phu-quoc.media.test.js), [phu-quoc.config.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/phu-quoc.config.js)
- **New Phu Quoc Components:**
  - [PhuQuocArrivalScene.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/PhuQuoc/PhuQuocArrivalScene.jsx), [PhuQuocArrivalScene.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/PhuQuoc/PhuQuocArrivalScene.css)
  - [PhuQuocDiscoveryPage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx), [PhuQuocItineraryPage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/PhuQuoc/PhuQuocItineraryPage.jsx)
- **Minimal Scoped Integration (Zero impact on Homepage, Da Nang, Hanoi, Catalog, API, DB):**
  - [DestinationPage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/DestinationPage.jsx), [destinationRoutes.config.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/destinationRoutes.config.js), [destinationNav.config.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/destinationNav.config.js)
  - [DestinationHeader.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx), [DestinationHeader.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css), [destination-theme.css](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/styles/destination-theme.css)
  - [responsiveMedia.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/responsiveMedia.js), [main.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/main.jsx), [performanceGovernance.test.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/performanceGovernance.test.js), [package.json](file:///d:/workplace/SuperEZTour/apps/web/package.json)
- **Governance & Roadmap Docs:**
  - [ROADMAP.md](file:///d:/workplace/SuperEZTour/docs/ROADMAP.md), [README.md](file:///d:/workplace/SuperEZTour/docs/README.md), [PROJECT_STATUS.md](file:///d:/workplace/SuperEZTour/docs/PROJECT_STATUS.md), [ACTIVE_TASKS.md](file:///d:/workplace/SuperEZTour/.agents/ACTIVE_TASKS.md)

---

## 7. Handoff (V1 Historical)

- **V1 Stop Point:** `WEB-PQ-01_READY_FOR_OWNER_UI_UX_REVIEW` (superseded by V2 below).

---

## 8. WEB-PQ-01 V2 — PA5: THE LIVING ISLAND (Complete SC01 Concept Replacement · 2026-12-13)

- **Trạng thái hiện hành:** **`WEB-PQ-01_V2_THE_LIVING_ISLAND_READY_FOR_OWNER_REVIEW`**
- **Quyết định Product Owner:** Chọn **PA5 — The Living Island**, thay thế hoàn toàn concept hàng không (*Arrival in Paradise*) ở SC01 Phú Quốc.

### 8.1 Loại bỏ hoàn toàn thành phần hàng không cũ
- Gỡ bỏ hoàn toàn `PhuQuocArrivalScene.jsx`, `PhuQuocArrivalScene.css` và toàn bộ `15` tệp `phu-quoc-arrival-*.webp` (cửa sổ máy bay, khung cabin, viền cửa sổ, hiệu ứng mở rộng cửa sổ, hành trình hạ cánh, thông số độ cao).
- Không ảnh hưởng Airplane Portal của Đà Nẵng (`AirplanePortalScene.jsx`/`.css` đã kiểm chứng nguyên vẹn), SC02 Phú Quốc (`SignatureIslandPostcards.jsx`), SC07 Brand Ending, Navbar, Commerce, Blog, API hay DB.

### 8.2 Kiến trúc 7 lớp & Hiệu ứng cuộn (`PhuQuocLivingIslandScene`)
- **Component mới:** `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.jsx` & `PhuQuocLivingIslandScene.css` (tổng chunk `PhuQuocDiscoveryPage`: `16.35 KB` raw / `5.20 KB` gz, `0 KB` `vendor-three`).
- **7 lớp đồ họa đồng nhất phối cảnh & ánh sáng sáng trong (0 dark overlay, 0 vignette, 0 khung viền, 0 3D low-poly, 0 dashboard card):**
  1. Bầu trời & mây trôi tự nhiên (CSS GPU drift).
  2. Các hòn đảo xa nơi đường chân trời (`phu-quoc-living-distant-islands.webp`, RGBA cắt sát đường chân trời biển).
  3. Toàn cảnh bãi biển cát trắng & biển xanh ngọc (`phu-quoc-living-beach-panorama.webp` + `1280w`/`768w`).
  4. Canvas quang học 2D (`createManagedRafLoop` — `0/sec` ngoài viewport, tắt hoàn toàn trên `LITE`/`reduced-motion`): bóng lá dừa chuyển động trên cát trắng (`00–48%`), vệt sáng nắng mềm lọc qua tán lá (`08–42%`), ánh sáng khúc xạ nước nông (water caustics) & vệt bọt sóng mềm ven bờ (`18–68%`).
  5. Ba lớp tán lá dừa tách nền RGBA thật (`phu-quoc-living-palm-left.webp`, `phu-quoc-living-palm-right.webp`, `phu-quoc-living-palm-canopy.webp`, xử lý khử viền trắng `0` halo) với hiệu ứng gió đung đưa tự nhiên theo nhịp lệch pha và tách sang hai bên / mở lên trên theo tiến độ cuộn (`15–30%`).
  6. Toàn cảnh Đảo Ngọc từ trên cao (`phu-quoc-living-island-panorama.webp` + `1280w`/`768w`) mở ra theo chuyển động nâng camera (`60–75%`).
  7. **Depth-Masked Typography (`75–85%`):** Tiêu đề `PHU QUOC` cỡ lớn kèm phụ đề `THE PEARL ISLAND` nổi lên từ phía sau dãy núi rừng xanh bằng mặt nạ chiều sâu cắt khớp từng pixel (`phu-quoc-living-island-ridge-mask.webp`), tiếp nối bằng **Reading Hold (`85–100%`)** với khung lời chào Pearl Sand sáng thoáng KO/VI, 2 nút CTA và nhịp chuyển tiếp mượt sang SC02.
- **Tương tác & Hiệu năng:** 100% điều khiển bằng GSAP ScrollTrigger (`refreshPriority: 0` trước SC02 `-2`), cuộn ngược khôi phục chính xác, mouse parallax nhẹ damped bằng `gsap.quickTo` trên desktop, không autoplay, không khóa wheel, không tạo Lenis mới, hỗ trợ đủ `HIGH` / `BALANCED` / `LITE` & `prefers-reduced-motion`.

### 8.3 Tài sản `WEB-ASSET-01` & Provenance minh bạch
- Toàn bộ `7` nhóm tài sản Living Island (`11` tệp WebP phẳng) nằm cùng `apps/web/public/assets/destinations/phu-quoc/` với `4` bộ ảnh chụp thực tế SC02 CC BY-SA 4.0 (`12` tệp) → tổng `23` tệp WebP phẳng, đối chiếu 1–1 trong `phu-quoc.media.js`, `responsiveMedia.js` và `phu-quoc.media.test.js`.
- Toàn bộ 7 lớp concept nghệ thuật Living Island đều gắn nhãn minh bạch `aiArtwork: true` (`Super EZ Tour Editorial Art (AI)`), không giả mạo ảnh tư liệu thực tế.

### 8.4 Kết quả kiểm thử V2 (Production Build `apps/web/dist` & Chrome)
- `npm --workspace @superez/web run test:perf`: **26/26 PASS** (`GOV-01`..`GOV-08` + `phu-quoc.media.test.js` kiểm soát 7 asset `living` & `0` asset `arrival` cũ).
- `npm --workspace @superez/web test`: **39/39 PASS** (**65/65 tổng PASS**).
- `npm --workspace @superez/web run build`: **PASS** (`✓ built in 4.88s`, `PhuQuocDiscoveryPage` `16.35 KB` raw / `5.20 KB` gz, `0` lỗi).
- **Chrome trực quan đủ 7 mốc cuộn (`04%`, `22%`, `38%`, `52%`, `68%`, `81%`, `94%`) + cuộn ngược + KO/VI + SC02 handoff:** Đạt 100% (`aviationDom: 0`, `brokenCount: 0`, `threeBytes: 0`, `pageErrors: []`, cuộn ngược từ `94%` về `04%` khôi phục đúng pha `canopy`, chuyển tiếp sang SC02 `.pq-pc` thông suốt).
- **6 viewport tiêu chuẩn × KO/VI (`390×844` → `1920×1080`):** **12/12 PASS** (`0` `overflowX`, `0` ảnh vỡ, `0` aviation DOM, `0` lỗi).
- **Reduced Motion / LITE & Non-regression Đà Nẵng:** `mode: "lite"`, `isStatic: true`, `hasCanvas: false`, `overflowX: false`; `/destinations/da-nang` giữ nguyên `.portal-scene` và `.cabin-window-oval`.

- **Localhost Demo:** https://localhost:3443/destinations/phu-quoc
- **Stop Point:** **`WEB-PQ-01_V2_THE_LIVING_ISLAND_READY_FOR_OWNER_REVIEW`**
- **Production Deploy:** Không thực hiện.

---

## 9. WEB-PQ-01-REFINE — SEAMLESS ISLAND EXPANSION (2026-12-19)

- **Trạng thái bàn giao mới:** **`WEB-PQ-01_SEAMLESS_ISLAND_EXPANSION_READY_FOR_OWNER_REVIEW`**
- **Chỉ đạo Product Owner:** Hủy hướng *Continuous Island Flight* nhiều ảnh trung gian; chuyển sang **ONE ISLAND — ONE CONTINUOUS VISUAL — SEAMLESS EXPANSION**. Chỉ chỉnh sửa đoạn chuyển tiếp từ bãi biển sang toàn cảnh hòn đảo trong SC01; bảo toàn nguyên vẹn mở đầu tán dừa, bãi biển, ảnh toàn cảnh cuối, typography `PHU QUOC` phía sau địa hình, `THE PEARL ISLAND`, Welcome panel, CTA, KO/VI và các scene SC02–SC07.

### 9.1 Root Cause & Thiết kế Single Canonical Visual
- **Nguyên nhân gốc của phiên bản trước:** Dùng 7 khung ảnh góc máy flycam khác nhau (`living-flight-01..05` + crossfade) và ảnh đảo xa `living-distant-islands.webp` có đường nét khác hẳn hòn đảo cuối, tạo cảm giác liên tục đổi ảnh / thay góc nhìn thay vì một hòn đảo lớn dần tự nhiên.
- **Canonical Island Asset duy nhất:** `phu-quoc-living-island-panorama.webp` (`1344×756`, `1280w`/`768w`). Tách thêm đúng 1 lớp hình khối đảo nguyên bản (`phu-quoc-living-island-cutout.webp` + `1280w`/`768w`, cắt từng pixel từ chính panorama chuẩn bằng connected-component + feather mềm ven rạn san hô, giữ nguyên 100% silhouette, dãy núi, hai vịnh cát trắng và hướng sáng).
- **Loại bỏ tài sản trung gian cũ:** Xóa toàn bộ `livingIslandFlight.js`/`.test.js`, `phu-quoc-living-distant-islands.webp` và 24 tệp WebP `phu-quoc-living-flight-*.webp` (~4.1 MB).

### 9.2 Cấu trúc lớp & Timeline chuyển động liên tục (`livingIslandExpansion.js`)
- **Layer 0 (`pq-li__backdrop-canvas`):** Nền trời & biển liền mạch toàn màn hình lấy đúng dải màu RGB từ panorama chuẩn, khóa chính xác đường chân trời `liveHorizon = 0.48 - 0.24 * scale + yPercent/100` → triệt tiêu tuyệt đối đường chân trời kép.
- **Layer 1 (`pq-li__beach-camera`):** Bãi biển gốc phóng tiến nhẹ quanh đúng trục chân trời `transform-origin: 50% 50%` và mờ rời mượt mà (`revealT: 0.14→0.36`).
- **Layer 2 (`pq-li__island-camera` — 1 container transform GPU duy nhất, `transform-origin: 50% 48%`):**
  - **Phase A — Distant Island (`0–15%` reveal · `24.0–31.8%` SC01):** Hòn đảo xuất hiện nhỏ (`scale: 0.22→0.26`), ngồi sát đúng đường chân trời biển (`y = 0.50`, `xPercent: +9%`, `yPercent: +2.8%`) với mặt nạ waterline mềm & haze khí quyển tự nhiên.
  - **Phase B — Island Approach (`15–40%` reveal · `31.8–44.8%` SC01):** Hòn đảo lớn dần (`scale: 0.26→0.56`) tiến về trung tâm, mở lộ hai vịnh cát trắng & rạn san hô khi bãi biển rời khung hình.
  - **Phase C — Seamless Expansion (`40–80%` reveal · `44.8–65.6%` SC01):** Mở rộng liên tục `scale: 0.56→0.998` với gia tốc/giảm tốc mượt (`smootherstep`), panorama đầy đủ chỉ bloom từ `revealT ≥ 0.58` trong mặt nạ elip an toàn (`Rx ≤ 48%` khi `scale < 0.992` → `0` viền chữ nhật).
  - **Phase D — Grand Island Reveal & Hold (`80–100%` reveal · `65.6–76.0%` SC01):** Giảm tốc ổn định tại `scale: 1.000`, `x: 0`, `y: 0`, giữ nguyên khung toàn cảnh sạch (`titleOpacity: 0`) trước khi sang Phase E.
  - **Phase E — Signature Welcome (`76–100%` SC01):** Giữ nguyên `THE PEARL ISLAND` → `PHU QUOC` sau `island-ridge-mask` → Welcome panel & CTAs.

### 9.3 Kết quả kiểm thử & Bằng chứng trực quan
- **Automated Tests:** `livingIslandExpansion.test.js` **4/4 PASS**, `phu-quoc.media.test.js` **3/3 PASS** (100% khớp 1–1 thư mục phẳng `WEB-ASSET-01`), `performanceGovernance.test.js` (`GOV-01..12`) **12/12 PASS**.
- **Dual Production Builds:** `VITE_MARKETPLACE_ENABLED=false` & `true` **PASS** (`PhuQuocDiscoveryPage` giảm từ `26.56 kB` → **`25.44 kB`** raw / `8.02 kB` gz; `phu-quoc.media` giảm `21.75 kB` → **`19.21 kB`**; `0 B` `vendor-three`).
- **Live Chrome Verification:** `singleSource: true` (1 URL duy nhất `phu-quoc-living-island-panorama.webp`), `holdTitleZero: true`, reverse scroll `100%→24%` thu nhỏ chuẩn về `scale: 0.22`, **`60.91 FPS`**, `0` pageerrors, **7/7 thiết bị PASS** (`Mobile 390×844`, `Tablet 768×1024`, `Laptop 1366×768`, `Desktop 1440×900`, `FHD 1920×1080`, `Ultrawide 3440×1440`, `4K 3840×2160`), `prefers-reduced-motion` **PASS**, WebGL OFF (`--disable-webgl`, `mode: lite`, `pin: true`) **PASS**.
- **Visual Evidence (artifact phiên, ngoài repo):** Contact sheet 24 khung hình từng mốc 5% (`pq01-v3-expansion-contact-sheet-5pct.png`), video Before (`pq01-v3-before-desktop.webm`), video After Desktop (`pq01-v3-after-desktop.webm`) & Mobile (`pq01-v3-after-mobile.webm`).


---

## WEB-PQ-01-FINAL — Cinematic Editorial Welcome (2026-12-19)

**Trạng thái:** **`WEB-PQ-01_CINEMATIC_EDITORIAL_WELCOME_READY_FOR_OWNER_REVIEW`** (chờ Product Owner nghiệm thu; chưa commit/push/deploy).

### 1. Thay đổi triển khai (Chỉ SC01 Final Welcome State)
- **`apps/web/src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.jsx`**:
  - Gỡ bỏ hoàn toàn khung thẻ kem `.pq-li__greeting-card`; chuyển sang bố cục **Borderless Cinematic Editorial Welcome** gồm `.pq-li__bottom-scrim` (gradient biển ngọc tinh tế) + `.pq-li__editorial-welcome` với phân cấp dọc chặt chẽ: A. Sunset Gold Eyebrow → B. Headline → C. Supporting Description → D. Primary CTA (`Khám phá dịch vụ Phú Quốc` / Ocean Teal `#087F8C`) + Secondary CTA (`Tư vấn hành trình riêng` / Transparent Outline) → E. Scroll Continuation Link (`Tiếp nối bốn tấm bưu thiếp Đảo Ngọc ↓`) nằm tách dòng riêng bên dưới cụm CTA.
  - Chuỗi animation tuần tự đảo ngược 100% sau Grand Island Hold (`65.6%–76.0%`): `PHU QUOC` (`76.0%–81.5%`) → `THE PEARL ISLAND` (`80.2%–83.6%`) → Bottom Scrim (`82.2%–86.4%`) → Eyebrow & Headline (`84.6%–88.2%`) → Supporting Description (`87.2%–90.4%`) → Primary & Secondary CTAs (`89.4%–92.4%`) → Scroll Continuation Link (`90.8%–93.4%`) → Final Welcome Hold (`93.4%–100%`). Không bounce/overshoot, không thay đổi timeline mở rộng đảo `livingIslandExpansion.js` (`24%–76%`).
- **`apps/web/src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.css`**:
  - Loại bỏ hoàn toàn khung pill màu kem trên `THE PEARL ISLAND` (`background: transparent; border: none; border-radius: 0`), tăng letter-spacing editorial `0.36em` và text-shadow nhẹ.
  - Hiệu chỉnh vị trí & cỡ chữ `.pq-li__depth-title` (`top: clamp(10.4%, 11.8vh, 13.6%)`, `font-size: clamp(3.1rem, 8.6vw, 7.9rem)`, mở rộng mượt tới 4K/Ultrawide) sao cho đỉnh núi chỉ chạm nhẹ phần chân chữ (`~10–12%`), bảo toàn 100% độ sắc nét toàn chữ `PHU QUOC` (đặc biệt phần đuôi chữ `Q`).
  - Tinh chỉnh bề rộng dòng (`width: min(740px, 100%)`, `max-width: 34ch`) để tiêu đề VI/KO gói gọn 2 dòng cân đối trên nền biển xanh, không đè lên dải cát sáng; cân đối khoảng trống đáy trên Mobile (`390×844`) để không chồng lấn bong bóng thoại Mascot.

### 2. Xác minh & Bằng chứng
- **Automated Tests:** `19/19 PASS` (`livingIslandExpansion.test.js`, `phu-quoc.media.test.js`, `performanceGovernance.test.js`).
- **Dual Production Builds:** `VITE_MARKETPLACE_ENABLED=false` PASS & `VITE_MARKETPLACE_ENABLED=true` PASS.
- **Chrome Live Verification:**
  - Tuần tự 8 mốc (`72% → 78% → 82% → 85% → 88% → 91% → 94% → 97.5%`) và cuộn ngược về `72%` (`opacity` về `0` hoàn toàn), `hasLegacyCard: false`, `eyebrowStyle: transparent / none / 0px`.
  - Ma trận viewport: `1280×720`, `1366×768`, `1440×900` (VI & KO), `1536×864`, `1920×1080`, `2560×1440`, `3440×1440` (Ultrawide), `3840×2160` (4K), `768×1024` (Tablet), `390×844` (Mobile Portrait), `844×390` (Mobile Landscape), WebGL OFF (`1440×900`), và `prefers-reduced-motion: reduce` — toàn bộ `overflowX = 0`, `nextBelowActions = true`, `primaryHref = /destinations/phu-quoc/itinerary`, nút Tư vấn mở đúng modal, `0` lỗi ứng dụng.
  - **Giới hạn thiết bị thật:** Kiểm thử thực hiện trên Chrome headless/desktop & mobile emulation; thiết bị vật lý (iPhone/iPad Safari, Android Chrome, màn hình 4K/Ultrawide vật lý) giữ trạng thái `NOT TESTED`.
- **Visual Evidence (artifact phiên, ngoài repo):** `pq01-final-before-after.png`, `pq01-final-after-1440-vi.png`, `pq01-final-after-1440-ko.png`, `pq01-final-after-1920-vi.png`, `pq01-final-after-768-vi.png`, `pq01-final-after-390-vi.png`, `pq01-final-after-3440-vi.png`, `pq01-final-after-3840-vi.png`, `pq01-final-after-reduced-motion-1440-vi.png`, `pq01-final-welcome-desktop.webm`, `pq01-final-welcome-mobile.webm`.
