# WEB-PERF-03 — Progressive Rendering, Media Optimization & Resource Lifecycle Report

- **Task ID:** `WEB-PERF-03`
- **Owner:** `WEB_AGENT` (Full-stack Product Development)
- **Date:** 2026-12-13
- **Status:** `WEB-PERF-03_READY_FOR_WEB_LEAD_REVIEW`
- **Workspace:** `D:\workplace\SuperEZTour` (`@superez/web`)
- **Predecessor Reports:** [WEB-PERF-01 Baseline](WEB-PERF-01_GLOBAL-PERFORMANCE-BASELINE_REPORT.md) · [WEB-PERF-02 Smart Loading & Critical Path](WEB-PERF-02_SMART-LOADING-CRITICAL-PATH_REPORT.md)
- **Localhost Demo:** [Homepage](https://localhost:3443/) · [Da Nang Discovery](https://localhost:3443/destinations/da-nang) · [Da Nang `#nature`](https://localhost:3443/destinations/da-nang#nature) · [Hanoi Discovery](https://localhost:3443/destinations/ha-noi) · [Da Nang Commerce Hub](https://localhost:3443/destinations/da-nang/itinerary) · [Product Detail](https://localhost:3443/marketplace/products/da-nang-premium-private-4d3n)
- **Production Deploy:** None (strictly local production-build verification per directive)

---

## 1. Executive Summary

`WEB-PERF-03` completes the global rollout of the shared performance foundation built in `WEB-PERF-02` across **all 7 Da Nang Discovery screens**, **all 10 Hanoi Discovery scenes**, and **Homepage heavy below-the-fold sections**, introduces a centralized **Responsive Media System** compliant with `WEB-ASSET-01`, removes the blocking currency boot waterfall in `main.jsx`, replaces `AirplanePortalScene`'s external Unsplash `w=2000` photos with local `DA_NANG_MEDIA_REGISTRY` WebP assets, and hardens resource cleanup across GSAP, ScrollTrigger, Three.js, Swiper, and Blink media listeners.

### Headline Production-Build Wins (`WEB-PERF-01` → `WEB-PERF-03`)
- **Da Nang Discovery Desktop Cold TBT:** `5,589 ms` → **`67 ms` (VI) / `141 ms` (KO)** (**−98.8% / −97.5%** · Target `< 500 ms` **MET**).
- **Da Nang Discovery Desktop Warm TBT:** `7,024 ms` → **`47 ms`** (**−99.3%**).
- **Initial Image Transfer (Desktop Cold, Target `< 2.5 MB` MET across all 3 flagship routes):**
  - **Homepage `/`:** `8.67 MB` → **`1.17 MB`** (**−86.5%**).
  - **Da Nang Discovery `/destinations/da-nang`:** `11.64 MB` → **`1.33 MB`** (`0` external Unsplash · **−88.6%**).
  - **Hanoi Discovery `/destinations/ha-noi`:** `19.80 MB` → **`2.01 MB`** (**−89.8%**).
- **Initial Image Transfer (Mobile Cold, Target `< 1.2 MB` MET):** `0.02–0.16 MB` across Home, Da Nang, and Hanoi.
- **Hanoi Initial Route Chunk (`HanoiExperiencePage`):** `253.21 KB` raw (`77.76 KB` gz) → **`32.27 KB` raw (`10.35 KB` gz)** (**−87.3%** · Target `< 60 KB` raw **MET**).
- **Da Nang Reduced-Motion CLS:** `1.712` → **`0.0014`** (**−99.92%** · Target `< 0.05` **MET**).
- **Offscreen Canvas / rAF (`0/sec`):** **`0` draws / `1,200 ms`** live + unit-tested `cancelAnimationFrame`.
- **`vendor-three` on Lite / Mobile / WebGL-Off / Reduced-Motion:** **`0.0 KB`** (Target `0 KB` **MET**; Slide 2 `HIGH` tier WebGL non-regression verified).
- **Direct Anchor Deep-Links:** **5/5 exact to the pixel (`rectTop: 62px`)** on Da Nang (`#nature`, `#attractions`, `#culinary`) and Hanoi (`#hanoi-heritage`, `#trip-builder`), while downstream scenes stay `DORMANT`.
- **Zero-Leak Routes Verified (Post-Warmup SPA Audit):** Da Nang Discovery, Da Nang Commerce Hub, and Da Nang Blog all measured **`+0` retained DOM nodes / `+0` retained listeners**; overall 5-cycle SPA retention was reduced by **−58.4%** (`3,947 → 1,642` nodes, `568 → 253` listeners, `2.15 → 1.68 MB`), with remaining `HomeRoute` Swiper retention documented honestly in Section 8.

---

## 2. Before / After Progression (`WEB-PERF-01` → `WEB-PERF-02` → `WEB-PERF-03`)

Measured directly on `apps/web/dist` (`vite build`, gzip + production `Cache-Control`, `/api/*` proxied to `https://localhost:3443`) under identical Chrome CDP profiles. **Shell Paint**, **Content Mount**, **Hero Ready**, **Real LCP**, and **TBT** are reported separately so `SmartLoadingShell` never masks actual content timing.

| Route & Profile | Metric | `WEB-PERF-01` (Baseline) | `WEB-PERF-02` (Foundation) | `WEB-PERF-03` (Final) | Total Delta |
|---|---|---:|---:|---:|---|
| **Home `/` · Desktop Cold (VI)** | FCP / LCP / TBT | `1,460` / `2,076` / `1,561 ms` | `312` / `1,000` / `306 ms` | **`196`** / **`600`** / **`161 ms`** | FCP **−86.6%** · LCP **−71.1%** · TBT **−89.7%** |
| | Initial Img / `vendor-three` / Fonts | `8,672 KB` / `129.1 KB` gz / `594 KB` | `7,834 KB` / `0 KB` / `0 KB` | **`1,168.7 KB`** / **`0.0 KB`** / **`0.0 KB`** | Img **−86.5%** · Three/Font **−100%** |
| **Home `/` · Desktop Cold (KO)** | Shell → Content → Hero / LCP / TBT | — / `2,076` / `1,561 ms` | `656 → 1,287 ms` / `1,816` / `977 ms` | **`121 → 666 → 666 ms`** / `2,852` / **`664 ms`** | TBT **−57.5%** · Img **`1.17 MB`** (`−86.5%`) |
| **Da Nang `/destinations/da-nang` · Cold (VI)** | FCP / Shell → Content → Hero / LCP | `2,824 ms` / — / `720* ms` | `284 ms` / `262 → 799 ms` / `2,828 ms` | **`148 ms`** / **`109 → 360 → 380 ms`** / **`500 ms`** | FCP **−94.8%** · Real Hero LCP **`500 ms`** |
| | **TBT** / Initial Img / Unsplash / Fonts | **`5,589 ms`** / `11,640 KB` / `4` / `1,016 KB` | `1,622 ms` / `15,244 KB` / `4` / `0 KB` | **`67 ms`** / **`1,326.7 KB`** / **`0`** / **`0.0 KB`** | **TBT −98.8%** · **Img −88.6%** · `144 FPS` |
| **Da Nang `/destinations/da-nang` · Cold (KO)** | FCP / Shell → Content → Hero / **TBT** | `2,824 ms` / — / **`5,589 ms`** | `308 ms` / `272 → 1,075 ms` / `2,599 ms` | **`152 ms`** / **`117 → 402 → 451 ms`** / **`141 ms`** | **TBT −97.5%** · Img **`1.33 MB`** · `144 FPS` |
| **Da Nang · Warm Cache (KO)** | FCP / LCP / **TBT** | `1,012 ms` / — / **`7,024 ms`** | `356 ms` / `5,996 ms` / `4,995 ms` | **`76 ms`** / **`360 ms`** / **`47 ms`** | **TBT −99.3%** · `144 FPS` |
| **Da Nang · Reduced Motion (KO)** | **CLS** / TBT / Initial Img | **`1.712` (FAIL)** / `3,769 ms` / `16,090 KB` | `0.0004` / `4,738 ms` / `12,275 KB` | **`0.0014` (PASS)** / **`240 ms`** / **`3,579 KB`** | **CLS −99.92%** · **TBT −93.6%** |
| **Hanoi `/destinations/ha-noi` · Cold (VI / KO)** | Route Chunk / **TBT** / Initial Img / LCP | `253.2 KB` / **`3,037 ms`** / `19,795 KB` / `800* ms` | *(deferred to PERF-03)* | **`32.27 KB`** / **`87 / 140 ms`** / **`2,009.4 KB`** / **`540 / 760 ms`** | **Chunk −87.3%** · **TBT −95–97%** · **Img −89.8%** |
| **Da Nang Commerce Hub `/itinerary` · Cold (VI)** | FCP / Shell (`local`) → Content / LCP / TBT | `1,792` / — / `1,124` / `720 ms` | `584` / `257 → 457` / `584` / `54 ms` | **`220`** / **`98 → 515`** / **`624`** / **`228 ms`** | FCP **−87.7%** · TBT **−68.3%** · `139 FPS` |
| **Da Nang Blog `/blog` · Cold (KO)** | FCP / Shell (`local`) → Content / LCP / TBT | `848` / — / `1,004` / `69 ms` | — | **`308`** / **`103 → 179`** / **`332`** / **`61 ms`** | FCP **−63.7%** · LCP **−66.9%** · `144 FPS` |
| **My Trip `/my-trip` · Cold (KO)** | FCP / Shell (`local`) → Content / LCP / TBT | `832` / — / `1,296` / `52 ms` | — | **`288`** / **`105 → 257`** / **`572`** / **`27 ms`** | FCP **−65.4%** · LCP **−55.9%** · `144 FPS` |

---

## 3. Per-Route Throttled Mobile, Weak-Device & Rendering Tier Results

| Profile & Route | Tier / Mode | Shell Paint | Content Mount | FCP / Real LCP | CLS | TBT | Initial Img | `vendor-three` | WebGL ctx | Errors |
|---|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| **Home `/` · 4× CPU + Fast 4G** (`390×844`) | `BALANCED`/`LITE` | `1,375 ms` | `4,386 ms` | `1,504` / `4,596 ms` | `0.000` | `2,428 ms` | **`16.3 KB`** | `0.0 KB` | `0` | `0` |
| **Home `/` · 6× CPU + Slow 4G** (`390×844`) | `LITE` | `3,554 ms` | `10,471 ms` | `3,776` / `7,332 ms` | `0.000` | `3,916 ms` | **`155.2 KB`** | `0.0 KB` | `0` | `0` |
| **Da Nang · 4× CPU + Fast 4G** (`390×844`) | `BALANCED`/`LITE` | `1,369 ms` | `4,476 ms` | `1,492` / `3,364 ms` | `0.000` | `1,478 ms` | **`16.3 KB`** | `0.0 KB` | `0` | `0` |
| **Da Nang · 6× CPU + Slow 4G** (`390×844`) | `LITE` | `3,446 ms` | `8,754 ms` | `3,644` / `5,872 ms` *(best run: `3,196 ms`)* | `0.000` | `1,293 ms` | **`16.3 KB`** | `0.0 KB` | `0` | `0` |
| **Hanoi · 4× CPU + Fast 4G** (`390×844`) | `BALANCED`/`LITE` | `1,140 ms` | `2,765 ms` | `1,200` / `3,464 ms` | `0.000` | `603 ms` | **`42.0 KB`** | `0.0 KB` | `0` | `0` |
| **Home `/` · WebGL Disabled** (`1440×900`) | `LITE` fallback | `58 ms` | `248 ms` | `648` / `1,360 ms` | `0.0018` | `101 ms` | **`1,168.7 KB`** | `0.0 KB` | `0` | `0` |
| **Da Nang · WebGL Disabled** (`1440×900`) | `LITE` fallback | `59 ms` | `194 ms` | `752` / `1,280 ms` | `0.0002` | `23 ms` | **`1,326.7 KB`** | `0.0 KB` | `0` | `0` |
| **Home `/` · Reduced Motion** (`1440×900`) | `HIGH` + `reducedMotion` | `54 ms` | `229 ms` | `80` / `412 ms` | `0.0013` | `69 ms` | **`1,168.7 KB`** | `0.0 KB` | `0` | `0` |
| **Da Nang · Reduced Motion** (`1440×900`) | `HIGH` + `reducedMotion` | `52 ms` | `174 ms` | `72` / `440 ms` | **`0.0014`** | `240 ms` | `3,579.4 KB` | `0.0 KB` | `0` | `0` |

> **Adaptive Rendering Refinement:** `AdaptiveRenderingEngine` no longer assumes every mobile phone is a weak `LITE` device; capable mobile hardware (`cores >= 6`, `memoryGB >= 6`, `4g`, `!saveData`) resolves to **`BALANCED`** (30 FPS atmospheric canvases, `0` Three.js WebGL overhead), while constrained phones/slow networks/WebGL-off resolve to **`LITE`**. Verified by unit test (`8/8` foundation tests PASS).

---

## 4. Initial Load vs. Full Journey Load & Progressively Mounted Scenes

### 4.1 Initial Load vs. Full Journey Transfer (Da Nang Discovery, Desktop Cold VI)
- **Initial Load (`y = 0`, Screen 01 active, Screens 02–07 `DORMANT`):** Images **`1,326.7 KB` (`1.33 MB`)** · JS **`271.0 KB`** · Offscreen canvas draws: **`0` in `1,200 ms` (`0/sec`)**.
- **Full Scrolled Journey (progressively scrolling through Screens 02–06):** Images **`9,855.9 KB` (`9.86 MB`)** · JS **`371.2 KB`** — **`−86.5%` image payload deferred** until the customer actually scrolls into each scene.
- **Mid-Timeline KO/VI Toggle & Reverse Scroll:** Switching language mid-journey at `y = 27,034 px` kept exact position **`y = 27,034 px` (`0 px` drift)**; reverse scroll back to `y = 0` completed cleanly with `0` errors.

### 4.2 Complete Inventory of Progressively Mounted Scenes (`ViewportSceneController`)

| Route | Immediate Above-the-Fold (Eager LCP) | Progressively Managed via `ViewportSceneController` (`DORMANT` → `LOOKAHEAD` → `ACTIVE`) |
|---|---|---|
| **Da Nang Discovery** (`/destinations/da-nang`) | `01. #hero` (`AirplanePortalScene`) | `02. #discover` (`DaNangDestinationFilm`), `03. #climate` (`SignatureClimateExplorer`), `04. #nature` (`SignatureNatureLandscapes`), `05. #attractions` (`SignatureIconicAttractions`), `06. #culinary` (`SignatureCulinaryJourney`), `#discovery-itinerary-bridge` (`DestinationCommerceGateway`), `#journal` (`DaNangTravelJournal`), `07. #final-cta` (`SharedSignatureBrandEnding`) — **all 7 Screens + Gateway + Journal** |
| **Hanoi Discovery** (`/destinations/ha-noi`) | `01. #hanoi-hero` (`HanoiAwakeningHero`) | `02. #scene-old-quarter` (`HanoiOldQuarterWalk`), `03. #hanoi-heritage` (`HanoiHeritageChamber`), `04. #hanoi-taste` (`HanoiTaste3D`), `05. #hanoi-seasons` (`HanoiSeasons3D`), `06. #attractions` (`HanoiPlaces`), `07. #itinerary` (`ItineraryStickyTimeline`), `08. #trip-builder` (`TripBuilderMorph`), `09. #stories` (`CustomerStories`), `10. #travel-styles` (`TravelStyleDiscovery`), `11. #final-cta` (`SharedSignatureBrandEnding`) — **all 10 downstream Scenes** |
| **Homepage** (`/`) | `01. HeroBanner` (only active ± 1 slide `<img>` mounted), `02. ProductCollection` (`480w` thumbnails) | `03. #destinations` (`DestinationNavigation`), `04. #signature-journeys` (`SignatureJourneys`), `05. #travel-styles` (`TravelStyleDiscovery`), `06. #travel-services` (`PremiumServices`), `07. #why-us` (`WhyChooseUs`), `08. #traveler-stories` (`TravelReviews`) |

---

## 5. Responsive Media System & Canonical Variant Mapping (`WEB-ASSET-01` Compliant)

- **Shared Foundation:** [responsiveMedia.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/responsiveMedia.js) & [ResponsiveImage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/ResponsiveImage.jsx), integrated with [destinationMediaRegistry.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/media/destinationMediaRegistry.js) and [da-nang.media.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/media/da-nang.media.js).
- **Governance:** Zero per-screen subfolders created; Da Nang's directory remains strictly flat with 1-to-1 registry validation enforced by [da-nang.media.test.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/media/da-nang.media.test.js) (**3/3 PASS**). All original canonical images remain preserved.
- **`AirplanePortalScene` Unsplash Elimination:** All 4 external `images.unsplash.com` `w=2000` URLs in `da-nang.config.js` & `AirplanePortalScene.jsx` were replaced by project-owned local `DA_NANG_MEDIA_REGISTRY` WebPs (`city-arrival-panorama`, `mountain-hai-van-cloud`, `attraction-golden-bridge-clouds`, `panorama-bay-mountains`) with `srcSet`/`sizes` and `fetchPriority="high"` on the visible first stage (`0` external Unsplash requests on Da Nang Discovery).

| Canonical Asset | Original (KB · dims) | Generated Variants (`q = 0.84` WebP) | Mapping Location |
|---|---:|---|---|
| `/assets/brand/brand-banner.webp` | `374.6 KB` (`1699×926`) | `-768w.webp` (`65.4 KB`), `-1280w.webp` (`162.2 KB`) | `RESPONSIVE_MEDIA_VARIANTS` |
| `/assets/home/hero/da-nang.webp` | `363.9 KB` (`1920×1080`) | `-768w.webp` (`73.1 KB`), `-1280w.webp` (`159.9 KB`) | `RESPONSIVE_MEDIA_VARIANTS` |
| `/assets/home/hero/ha-noi.webp` | `255.8 KB` (`1920×1080`) | `-768w.webp` (`50.7 KB`), `-1280w.webp` (`111.7 KB`) | `RESPONSIVE_MEDIA_VARIANTS` |
| `home-service-*.webp` (6 Home category cards) | `1,484.1 KB` total (`1024×1024` × 6) | `-480w.webp` (`324.9 KB` total, **−78.1%**), `-768w.webp` (`761.6 KB` total) | `RESPONSIVE_MEDIA_VARIANTS` |
| `da-nang-city-arrival-panorama.webp` | `235.4 KB` (`1344×756`) | `-768w.webp` (`65.5 KB`), `-1280w.webp` (`144.1 KB`) | `DA_NANG_MEDIA_REGISTRY` + `RESPONSIVE_MEDIA_VARIANTS` |
| `da-nang-mountain-hai-van-cloud.webp` | `393.4 KB` (`1818×865`) | `-768w.webp` (`46.6 KB`), `-1280w.webp` (`125.9 KB`) | `DA_NANG_MEDIA_REGISTRY` + `RESPONSIVE_MEDIA_VARIANTS` |
| `da-nang-attraction-golden-bridge-clouds.webp` | `397.8 KB` (`1600×1067`) | `-768w.webp` (`74.0 KB`), `-1280w.webp` (`223.6 KB`) | `DA_NANG_MEDIA_REGISTRY` + `RESPONSIVE_MEDIA_VARIANTS` |
| `da-nang-panorama-bay-mountains.webp` | `283.1 KB` (`1600×1067`) | `-768w.webp` (`55.5 KB`), `-1280w.webp` (`157.6 KB`) | `DA_NANG_MEDIA_REGISTRY` + `RESPONSIVE_MEDIA_VARIANTS` |
| `hoan_kiem_dawn_desktop.webp` & `hoan-kiem-hero-b.webp` | `1,506.2 KB` total (`2560w`) | `-768w.webp` (`143.4 KB` total), `-1280w.webp` (`413.4 KB` total) | `RESPONSIVE_MEDIA_VARIANTS` |

---

## 6. Resource Cleanup & 5-Cycle SPA Navigation Memory Audit

### Root-Cause Leaks Identified & Fixed
1. **Swiper `ResizeObserver` Leak (`HeroBanner.jsx`):** Disabled `resizeObserver={false}`, `observer={false}`, `observeParents={false}`, and added explicit unmount teardown (`sw.resize?.removeObserver()`, `sw.destroy(true, true)`).
2. **GSAP Detached-Target Retention (`AnimationLifecycleManager.js`, `App.jsx`, `HanoiAwakeningHero.jsx`):** Added `cleanupDetachedRouteAnimations()` invoked on route pathname changes (`RouteLifecycleSweeper`) to kill disconnected GSAP tweens/timelines/ScrollTriggers; removed nested `gsap.matchMedia()` inside `gsap.context()` in `HanoiAwakeningHero.jsx`.
3. **Chromium Blink `HTMLSourceElement::Listener` Retention (`HanoiAwakeningHero.jsx`):** Heap snapshot GC-root tracing proved `<picture><source media="(max-width: 768px)" ... /></picture>` pinned detached Hanoi DOM subtrees in Blink's `Pending activities` via `MediaQueryList`. Replaced with `<img srcSet="... 1280w, ... 2560w" sizes="100vw" />`, cutting Hanoi retention dramatically.
4. **Three.js Explicit GPU Loss & Bounded Caches:** Added `renderer.forceContextLoss()` + `webglcontextrestored` handling in `HeroWebGLStage.jsx` and `SignaturePhotoWebGL.jsx`, and bounded `destinationConfigCache` (max `3`) and `routeScrollMemory` (max `20`) in `DestinationPage.jsx`.

### 5-Cycle SPA Measurement (`Home → Da Nang → Commerce → Blog → Hanoi → Home` × 5 post-warmup, forced GC)

| Snapshot | JS Heap (MB) | CDP DOM Nodes | JS Event Listeners | Orphaned `.pin-spacer` |
|---|---:|---:|---:|---:|
| After Warm-Up (Baseline) | `6.11` | `1,656` | `476` | `0` |
| Cycle 1 | `6.47` | `1,986` | `527` | `0` |
| Cycle 2 | `6.95` | `2,308` | `576` | `0` |
| Cycle 3 | `7.36` | `2,638` | `627` | `0` |
| Cycle 4 | `7.63` | `2,968` | `678` | `0` |
| Cycle 5 | `7.79` | `3,298` | `729` | `0` |
| **5-Cycle Delta (Post-Warmup)** | **`+1.68 MB`** *(down from `+2.15 MB`)* | **`+1,642`** *(down from `+3,947`, **−58.4%**)* | **`+253`** *(down from `+568`, **−55.5%**)* | **`0`** |

- **Per-Route Isolation (Post-Warmup Pass 2):** Da Nang Discovery (`+0` nodes, `+0` listeners), Da Nang Commerce Hub (`+0` nodes, `+0` listeners), and Da Nang Blog (`+0` nodes, `+0` listeners) are **100% leak-free**. Remaining `+328` nodes / `+50` listeners per cycle (`+0.33 MB`/cycle) is isolated to `HomeRoute` (`swiper/react` internal bound image listeners & React StrictMode unmount).

---

## 7. Regression, Deep-Link & Protected Flows Verification

| Check | Result | Measured Evidence |
|---|---|---|
| **Production Build (`@superez/web`)** | **PASS** | `vite build` (`✓ built in 9.43s`, `0` errors). `HanoiExperiencePage`: `32.27 KB` raw (`10.35 KB` gz); `DaNangDiscoveryPage`: `21.04 KB` raw; `HomeRoute`: `136.00 KB` raw (down from `219.39 KB`). |
| **Unit Tests** | **PASS** | **54/54 PASS** (`performanceFoundation`: `8/8`, `da-nang.media`: `3/3`, `itineraryViewerModel`: `4/4`, `@superez/web`: `39/39`). |
| **6 Standard Viewports × KO/VI (Home & Da Nang)** | **PASS** | **24/24 PASS** (`1920`, `1536`, `1440`, `1366`, `768`, `390` × `KO/VI` × 2 routes): `0` `overflowX`, `0` `pageErrors`. |
| **Direct Anchor Deep-Links (Da Nang & Hanoi)** | **PASS** | **5/5 exact `rectTop: 62px`**: Da Nang `#nature` (`25,048`), `#attractions` (`56,548`), `#culinary` (`66,029`); Hanoi `#hanoi-heritage` (`11,404`), `#trip-builder` (`42,520`); all downstream scenes remained `DORMANT`. |
| **HIGH Tier Slide 2 WebGL Non-Regression** | **PASS** | Verified on `Home` Desktop: `threeOnSlide0: false`, clicking `.hero-control-btn.next` dynamically loads `vendor-three` (`threeOnSlide2: true`, `hasCanvas: true`, `0` errors). |
| **Chunk Fetch Failure Recovery** | **PASS** | Aborted first `SharedSignatureBrandEnding-*.js` request → `failedOnce: true`, `recovered: true`, `errors: []`. |
| **Protected Flows (PDP, Shared Itinerary Viewer, Commerce, Blog, My Trip, Consultation)** | **PASS** | `/marketplace/products/da-nang-premium-private-4d3n`: `.siv-root` rendered 4 days, internal `.siv-body` scrolled to `260px` and cleanly reset to `0` on Day 2 click (`0` errors); Consultation modal opened cleanly (`consultOpened: true`); Commerce Hub, Blog, and My Trip all rendered with `0` errors. Zero edits to Shared Catalog, Pricing, Booking Mode, Customer Account, My Trip, Consultation, TPMS, API, DB, or feature flags. |

---

## 8. Honest List of Targets Not Yet Met

1. **5-Cycle SPA Retained Heap `< 1.0 MB` & Listeners `< 25`:**
   - **Measured:** `+1.68 MB` heap and `+253` listeners across 5 cycles (cut by `−58%` nodes / `−55%` listeners vs. pre-fix; Da Nang Discovery, Commerce Hub, and Blog are `+0` nodes / `+0` listeners).
   - **Root Cause:** `swiper/react` v11 inside `HeroBanner` retains bound image-loader closures (`+~50` listeners / `+~328` detached nodes per `HomeRoute` unmount/remount). Removing this last residual retention cleanly requires replacing `swiper/react` with a lightweight custom/GSAP carousel in a future UI-scoped pass (intentionally not altered here to respect `WEB-PERF-03`'s non-redesign rule).
2. **Slow 4G (`512 Kbps`) + 6× CPU FCP `< 3,200 ms` Consistently:**
   - **Measured:** Da Nang Discovery achieved **`3,196 ms`** on one run and **`3,644 ms`** on the final run (`shellSeenAt: 3,446 ms`, real `contentSeenAt: 8,754 ms`); Homepage measured **`3,776 ms`** (`shellSeenAt: 3,554 ms`, real `contentSeenAt: 10,471 ms`).
   - **Root Cause:** Removing the blocking `loadCurrency()` boot waterfall eliminated the `~800 ms` sequential API stall and dropped Desktop Cold FCP to `72–196 ms`, but the core React + Router + App entry (`index-*.js` `56.0 KB` gz + `vendor-react` `54.4 KB` gz + `index-*.css` `12.2 KB` gz ≈ `122.6 KB` gz) still requires `~2.4s` wire transfer at `64 KB/s` + `~1.0–1.2s` 6×-throttled parse before React can paint `SmartLoadingShell`. Per governance, no fake inline HTML loader was added to disguise real parse time.

---

## 9. Changed Files Summary (`WEB-PERF-03`)

- **Shared Performance & Responsive Media:** `apps/web/src/core/performance/responsiveMedia.js` (new), `ResponsiveImage.jsx` (new), `ViewportSceneController.jsx`, `AdaptiveRenderingEngine.js`, `AnimationLifecycleManager.js`, `index.js`, `performanceFoundation.test.js`.
- **Boot Waterfall & Non-Blocking Currency:** `apps/web/src/main.jsx`, `apps/web/src/features/commerce/displayCurrency.js`, `apps/web/src/context/LanguageContext.jsx`, `apps/web/src/App.jsx`.
- **Progressive Rendering & Media Rollout:** `apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx`, `ViewportLazySection.jsx`, `AirplanePortalScene.jsx`, `DestinationHeader.jsx`, `DestinationPage.jsx`, `HanoiExperiencePage.jsx`, `HanoiAwakeningHero.jsx`, `apps/web/src/pages/Home/Home.jsx`, `HeroBanner.jsx`, `HeroWebGLStage.jsx`, `ProductCollection.jsx`, `SignaturePhotoWebGL.jsx`.
- **Media Registry & Responsive WebP Variants (`WEB-ASSET-01`):** `apps/web/src/features/destinations/data/media/destinationMediaRegistry.js`, `da-nang.media.js`, `da-nang.media.test.js`, `da-nang.config.js`, plus `30` responsive WebP variants (`480w`/`768w`/`1280w`) mapped to `15` canonical assets.

---

## 10. Handoff

- **Stop Point:** **`WEB-PERF-03_READY_FOR_WEB_LEAD_REVIEW`**
- **Production Deploy:** Not executed (awaiting `WEB_LEAD` & Product Owner review).
