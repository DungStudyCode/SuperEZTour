# WEB-PERF-02 — Shared Smart Loading & Critical Path Optimization Report

- **Task ID:** `WEB-PERF-02`
- **Owner:** `WEB_AGENT` (Full-stack Product Development)
- **Date:** 2026-12-13
- **Status:** `WEB-PERF-02_READY_FOR_WEB_LEAD_REVIEW`
- **Workspace:** `D:\workplace\SuperEZTour` (`@superez/web`)
- **Predecessor Baseline:** [WEB-PERF-01 Global Performance Baseline](WEB-PERF-01_GLOBAL-PERFORMANCE-BASELINE_REPORT.md)
- **Localhost Demo:** [Homepage](https://localhost:3443/) · [Da Nang Discovery](https://localhost:3443/destinations/da-nang) · [Da Nang `#nature`](https://localhost:3443/destinations/da-nang#nature) · [Da Nang Commerce Hub](https://localhost:3443/destinations/da-nang/itinerary)
- **Production Deploy:** None (strictly local verification per directive)

---

## 1. Executive Summary

`WEB-PERF-02` establishes the single shared performance foundation under `apps/web/src/core/performance/` and eliminates the highest-priority critical-path bottlenecks identified in `WEB-PERF-01` (**B02**, **B03 brand/favicon**, **B04**, **B05**, **B07**, and **B09 LCP priority**) without modifying business logic, pricing, Shared Catalog, TPMS, My Trip, Consultation, Backend/API, Database, or feature flags.

Key verified outcomes on the production build (`apps/web/dist`):
- **`vendor-three` (`518.56 KB` raw / `129.14 KB` gzip) on Mobile / Lite / WebGL-Off / Reduced-Motion / Homepage Slide 0:** **`0.0 KB`** (down from `129.14 KB` gzip wasted on every Homepage load). Dynamically imports on desktop `HIGH` tier only when the visitor switches to Slide 2+ or scrolls to an interactive WebGL card (`0` errors).
- **Da Nang `prefers-reduced-motion` CLS:** **`0.0004`** (down from **`1.712`**, **−99.98%**, well below `< 0.05` target).
- **Favicon & Navbar Mascot:** Favicon reduced from `741.4 KB` (`logo.png`) → **`6.22 KB`** (`favicon.png`, `6.41 KB` wire, **−99.1%**). Navbar & Floating Assistant mascot reduced from `112.4 KB` (`zizi-mascot.png`) → **`9.66 KB`** (`mascot-navbar.webp`, **−91.4%**) while preserving the full-resolution official mascot for `SharedSignatureBrandEnding`.
- **Non-Blocking Locale-Aware Fonts:** `Noto Serif KR` removed from render-blocking `<head>` and loaded asynchronously only when `language === 'ko'`. Vietnamese routes now transfer **`0.0 KB`** of Korean fonts (down from `594–1,016 KB`), cutting Homepage VI Desktop Cold FCP **`1,460 ms → 312 ms`** and TBT **`1,561 ms → 306 ms`**.
- **Offscreen Idle Canvas / rAF:** **`0/sec`** verified both by unit tests (`cancelAnimationFrame` on viewport exit & `document.hidden`) and live CDP hook (`offscreenCanvasDrawsIn1200ms: 0` on `/destinations/da-nang` at `y = 0`).
- **Signature Smart Loading (`SmartLoadingShell`):** Replaced the blank `#061426` dark fallback with a lightweight Midnight Navy + `SUPER EZ TOUR` (`EZ` Brand Orange) + Champagne Gold branded shell for Homepage/Discovery (`signature` mode) and subtle Ivory local skeleton (`local` mode) for Commerce, Product Detail, Blog, My Trip, and Consultation — zero fake percentages, zero Three.js/GSAP/external font dependencies.
- **Zero 7-Second Blank Screen on Slow 4G + 6× CPU:** Eliminated the `> 7,000 ms` blank screen on `/` and `/destinations/da-nang`; Signature Loading Shell paints at `3,429–3,495 ms` (`FCP 3,524–3,604 ms`, `0` errors). See Section 4 for honest reporting against the `< 3,200 ms` stretch target.

---

## 2. Shared Performance Foundation (`apps/web/src/core/performance/`)

A single reusable foundation serves Homepage, all 10 Destination Discovery pages, Commerce Hub, Product Detail, Blog, My Trip, and Consultation — zero per-destination loading or tier duplication:

| Module | Responsibility |
|---|---|
| [AdaptiveRenderingEngine.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/AdaptiveRenderingEngine.js) | Classifies devices into `HIGH` / `BALANCED` / `LITE` using hardware concurrency, device memory, WebGL capability (gated so Mobile/Lite/Reduced-Motion never allocate even a probe WebGL context), `saveData`, and network `effectiveType` — never viewport width alone. Keeps `reducedMotion` independent, safely handles missing Safari/Firefox signals, provides one-way cooldown hysteresis downgrade (`requestSafeDowngrade`), and runs an idle-pausing passive FPS health monitor (`0` idle rAF at rest). |
| [CriticalResourceReadiness.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/CriticalResourceReadiness.js) | Route-family readiness manifests (`home`, `discovery`, `commerce`, `product-detail`, `blog`, `my-trip`, `consultation`) with explicit `LOADING` / `READY` / `DEGRADED` / `ERROR` state machine. Soft timeouts transition strictly to `DEGRADED` (never `READY`), allowing usable fallback UI while gating animations until required resources resolve. |
| [SmartLoadingShell.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/SmartLoadingShell.jsx) & [SmartLoadingShell.css](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/SmartLoadingShell.css) | Route-aware loading shell (`data-loading-shell="signature"` Midnight Navy branded shell for Homepage & Discovery; `data-loading-shell="local"` Ivory skeleton for Commerce/PDP/Blog/My Trip/Consultation). Zero fake `%`, zero external fonts, zero Three.js/GSAP imports; natural KO/VI messaging; respects `prefers-reduced-motion`. |
| [AnimationLifecycleManager.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/AnimationLifecycleManager.js) | `createManagedRafLoop()` truly cancels `requestAnimationFrame` on viewport exit (`IntersectionObserver`) and `document.hidden` (`visibilitychange`) with adaptive FPS caps (`60` HIGH / `30` BALANCED / `0` LITE or reduced-motion). Also enforces global concurrent WebGL slot limits (`acquireWebGLSlot` / `releaseWebGLSlot`). |
| [ViewportSceneController.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/ViewportSceneController.jsx) | 3-state viewport lifecycle wrapper (`DORMANT` / `LOOKAHEAD` / `ACTIVE`) separating lookahead chunk/cover prefetch from React mount, preserving deterministic `minHeight` & section `id`, and activating immediately on matching URL `#hash` deep-links. Verified on Da Nang Discovery `journal` & `final-cta` (full 7-screen / 10-scene rollout intentionally deferred to `WEB-PERF-03`). |
| [ProgressiveScenePreloader.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/ProgressiveScenePreloader.js) | Deduplicated scene chunk & cover prefetch registry (`IDLE` / `PRELOADING` / `PRELOADED` / `ERROR`) that never mounts React components and auto-skips on `saveData` or slow networks. |
| [lazyWithRetry.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/lazyWithRetry.js) | Resilient `React.lazy` wrapper (`importWithRetry`) with exponential backoff + jitter for flaky mobile/4G chunk fetches. |
| [SectionErrorBoundary.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/SectionErrorBoundary.jsx) | Isolated section error boundary with customer-safe KO/VI retry UI (zero internal technical jargon). |
| [localeFontLoader.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/localeFontLoader.js) | Injects `Noto Serif KR` asynchronously (`media="print"` → `onload` swap to `all`) strictly when `locale === 'ko'`; loads `0 KB` on `vi`. |
| [performanceFoundation.test.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/performanceFoundation.test.js) | Unit tests covering tier classification + `reducedMotion` independence, `LOADING`/`READY`/`DEGRADED`/`ERROR` readiness semantics, `importWithRetry`, deduplicated preloading, true offscreen/hidden `cancelAnimationFrame`, and WebGL slot management (**6/6 PASS**). |

---

## 3. Before (`WEB-PERF-01`) vs. After (`WEB-PERF-02`) Benchmark Comparison

All metrics were measured directly on `apps/web/dist` (`vite build`, gzip + production-equivalent `Cache-Control`, `/api/*` proxied to live `https://localhost:3443`) using identical Chrome CDP throttling profiles (`Fast 4G: 1.6 Mbps / 150ms RTT`, `Slow 4G: 512 Kbps / 400ms RTT`, CPU `4×`/`6×`).

> **Measurement Transparency:** Loading Shell first appearance (`Shell Paint`) and first actual route content mount (`Content Mount`) are recorded and reported **separately** so Loading Shell paint times are never confused with real content readiness or used to mask Total Blocking Time (TBT).

### 3.1 Desktop Normal, Warm Cache, WebGL-Off & Reduced-Motion (`1440×900`, CPU `1×`)

| Profile & Route | Metric | Before (`WEB-PERF-01`) | After (`WEB-PERF-02`) | Delta / Outcome |
|---|---|---:|---:|---|
| **Home `/` · Desktop Cold (VI)** | FCP / Shell → Content / LCP | `1,460 ms` / — / `2,076 ms` | **`312 ms`** / `285 → 648 ms` / **`1,000 ms`** | FCP **−78.6%** · LCP **−51.8%** |
| | TBT / `vendor-three` / Fonts / Favicon | `1,561 ms` / `129.1 KB` gz / `594 KB` / `741.4 KB` | **`306 ms`** / **`0.0 KB`** / **`0.0 KB`** / **`6.41 KB`** | TBT **−80.4%** · Three/Font **−100%** · Favicon **−99.1%** |
| **Home `/` · Desktop Cold (KO)** | FCP / Shell → Content / LCP | `1,460 ms` / — / `2,076 ms` | **`1,044 ms`** / `656 → 1,287 ms` / **`1,816 ms`** | FCP **−28.5%** · LCP **−12.5%** |
| | TBT / `vendor-three` / WebGL ctx | `1,561 ms` / `129.1 KB` gz / `4` ctx | **`977 ms`** / **`0.0 KB`** / `1` probe (`0` live) | TBT **−37.4%** · `vendor-three` **−100%** at Slide 0 |
| **Home `/` · Desktop Warm (KO)** | FCP / Shell → Content / Scroll FPS | `1,080 ms` / — / `99 FPS` (1 jank) | **`364 ms`** / `328 → 954 ms` / **`132 FPS`** (`0` jank) | FCP **−66.3%** · `0` WebGL ctx at Slide 0 |
| **Home `/` · WebGL Disabled** | FCP / Shell → Content / `vendor-three` | `792 ms` / — / `129.1 KB` gz (wasted) | **`348 ms`** / `315 → 918 ms` / **`0.0 KB`** | `0` WebGL ctx · `0` pageErrors |
| **Home `/` · Reduced Motion** | FCP / Shell → Content / `vendor-three` / FPS | `720 ms` / — / `129.1 KB` gz / `143 FPS` | **`356 ms`** / `326 → 811 ms` / **`0.0 KB`** / **`143 FPS`** | `0` WebGL ctx · `0` `vendor-three` |
| **Da Nang `/destinations/da-nang` · Cold (VI)** | FCP / Shell → Content / TBT / Fonts | `2,824 ms` / — / `5,589 ms` / `1,016 KB` | **`284 ms`** / `262 → 799 ms` / **`1,622 ms`** / **`0.0 KB`** | FCP **−89.9%** · TBT **−71.0%** · Fonts **−100%** |
| **Da Nang `/destinations/da-nang` · Cold (KO)** | FCP / Shell → Content / TBT | `2,824 ms` / — / `5,589 ms` | **`308 ms`** / `272 → 1,075 ms` / **`2,599 ms`** | FCP **−89.1%** · TBT **−53.5%** (Screens 02–06 deferred to `WEB-PERF-03`) |
| **Da Nang · Reduced Motion** | **CLS** / WebGL ctx / `vendor-three` | **`1.712` (FAIL)** / `0` / `0` | **`0.0004` (PASS)** / **`0`** / **`0.0 KB`** | **CLS −99.98%** (target `< 0.05` achieved) |
| **Da Nang · WebGL Disabled** | FCP / Shell → Content / CLS / `pageErrors` | `2,072 ms` / — / `0.000` / `0` | **`336 ms`** / `304 → 1,430 ms` / `0.0002` / `0` | Clean 2D/static fallback · `0` WebGL ctx |
| **Da Nang Commerce Hub `/itinerary` · Cold (VI)** | FCP / Shell (`local`) → Content / LCP / TBT | `1,792 ms` / — / `1,124 ms` / `720 ms` | **`584 ms`** / `257 → 457 ms` / **`584 ms`** / **`54 ms`** | FCP **−67.4%** · LCP **−48.0%** · TBT **−92.5%** · `144 FPS` |

### 3.2 Weak Device & Throttled Mobile Networks (`390×844`, KO)

| Profile & Route | Metric | Before (`WEB-PERF-01`) | After (`WEB-PERF-02`) | Delta / Outcome |
|---|---|---:|---:|---|
| **Home `/` · 4× CPU + Fast 4G** | FCP / Shell → Content | `4,452 ms` / — | **`1,436 ms`** / `1,374 → 4,494 ms` | FCP **−67.7%** · Signature Shell at `1.37s` |
| | TBT / `vendor-three` / WebGL ctx / CLS | `3,999 ms` / `129.1 KB` gz / `0` / `0.000` | **`1,807 ms`** / **`0.0 KB`** / **`0`** / **`0.000`** | TBT **−54.8%** · Three.js **−100%** |
| **Home `/` · 6× CPU + Slow 4G** | FCP / Shell Paint / Status | **`> 7,000 ms` (BLANK SCREEN)** | **`3,524 ms`** / `3,429 ms` (`signature` shell) | **Eliminated >7s blank screen** · `0` errors · `vendor-three: 0 KB` · *(see Section 4 re `< 3.2s`)* |
| **Da Nang · 4× CPU + Fast 4G** | FCP / Shell → Content / TBT | `2,628 ms` / — / `2,388 ms` | **`1,416 ms`** / `1,362 → 4,839 ms` / **`1,227 ms`** | FCP **−46.1%** · TBT **−48.6%** · `0` WebGL ctx |
| **Da Nang · 6× CPU + Slow 4G** | FCP / Shell Paint / Status | **`7,072 ms` (BLANK `#061426`)** | **`3,604 ms`** / `3,495 ms` (`signature` shell) | **Eliminated 7s dark blank screen** · `0` errors · *(see Section 4 re `< 3.2s`)* |

### 3.3 Functional, Lifecycle & Edge-Case Verification Matrix

| Verification Check | Result | Measured Evidence |
|---|---|---|
| **Production Build (`@superez/web`)** | **PASS** | `vite build` (`✓ built in 8.84s`, `0` errors). `index-*.js` shrank `169.90 KB → 158.58 KB` (`54.73 KB` gz); `HomeRoute-*.js` shrank `219.39 KB → 204.30 KB`; `HeroWebGLStage` (`9.59 KB`), `SignaturePhotoWebGL` (`7.18 KB`), and `FloatingActions` (`20.00 KB`) split cleanly. |
| **Unit Tests** | **PASS** | `performanceFoundation.test.js`: **6/6 PASS**; `npm --workspace @superez/web test`: **39/39 PASS**. |
| **HIGH Tier Homepage WebGL Non-Regression** | **PASS** | Slide 0 (`brand-banner.webp`): `threeLoadedOnSlide0: false`. Clicking Slide 2 (`Đà Nẵng`): `threeLoadedOnSlide2: true`, `hasWebGLCanvas: true`, `errors: []`. |
| **Offscreen Canvas / rAF (`0/sec`)** | **PASS** | Live hook on `/destinations/da-nang` at `y = 0`: `offscreenCanvasDrawsIn1200ms: 0`; `ClimateAtmosphereCanvas` (`y = 17,457px`) paused; `journal` & `final-cta` `ViewportSceneController` state = `DORMANT`. |
| **Direct Anchor Deep-Links (`#nature`, `#attractions`, `#culinary`)** | **PASS** | `#nature` (`scrollY: 25,010`, `rectTop: 100`, `0` errors), `#attractions` (`scrollY: 56,548`, `rectTop: 62`, `0` errors), `#culinary` (`scrollY: 66,029`, `rectTop: 62`, `0` errors). |
| **Chunk Fetch Failure Recovery (`lazyWithRetry`)** | **PASS** | Aborted first request to `SharedSignatureBrandEnding-*.js` → `failedOnce: true`, `recovered: true`, `errors: []`. |
| **Early Scroll & Mid-Load Route Switching** | **PASS** | Early scroll at `250 ms` on `/destinations/da-nang` (Fast 4G) → abort to `/destinations/da-nang/itinerary` (`commerceOk: true`, `0` `.pin-spacer`) → `/` (`homeOk: true`, `0` `.pin-spacer`, `errors: []`). |
| **6 Standard Viewports × KO/VI (`1920`, `1536`, `1440`, `1366`, `768`, `390`)** | **PASS** | `12/12` checks passed with `overflowX: false` and `0` `pageErrors`. |
| **SmartLoadingShell Mode Isolation** | **PASS** | `/` & `/destinations/da-nang` render `data-loading-shell="signature"`; `/destinations/da-nang/itinerary` renders `data-loading-shell="local"`. |

---

## 4. Target Attainment — Honest Assessment

### 4.1 Targets Met
- `vendor-three` transfer on Lite / Mobile / WebGL-Off / Reduced-Motion / Homepage Slide 0: **`0.0 KB`** (Target: `0 KB`).
- Da Nang `prefers-reduced-motion` CLS: **`0.0004`** (Target: `< 0.05`).
- Offscreen idle rAF / canvas draw callbacks: **`0/sec`** (Target: `0/sec`).
- Favicon size: **`6.22 KB` disk / `6.41 KB` wire** (Target: `< 10 KB`); Navbar mascot: **`9.66 KB`** WebP (Target: `< 15 KB`).
- Eliminated `> 7,000 ms` blank screens on Slow 4G + 6× CPU with branded `SmartLoadingShell` and zero console/page errors.
- Preserved approved `HIGH` tier Homepage WebGL effects, all anchor deep-links, KO/VI typography (`Times New Roman` + non-blocking `Noto Serif KR`), and zero regressions across 6 viewports.

### 4.2 Targets Not Yet Met (With Root Cause)
1. **Slow 4G (`512 Kbps`) + 6× CPU FCP `< 3,200 ms` Stretch Target:**
   - **Measured:** **`3,524 ms`** on `/` (`shellSeenAt: 3,429 ms`) and **`3,604 ms`** on `/destinations/da-nang` (`shellSeenAt: 3,495 ms`) — exceeding `< 3,200 ms` by **`324–404 ms`**.
   - **Root Cause:** Core React SPA entry bundle (`index-*.js` `54.73 KB` gz + `vendor-react` `54.43 KB` gz + `index-*.css` `12.2 KB` gz ≈ `121.4 KB` gz) requires `~2.4s` wire transfer over `64 KB/s` Slow 4G plus `~1.0s` JS parse/eval under 6× CPU throttling before React mounts `SmartLoadingShell`.
   - **Governance Compliance:** Per `WEB-PERF-02` rules, we deliberately did **not** inject an artificial inline HTML loader in `index.html` just to fabricate a lower FCP while React is still parsing. Reaching `< 3,200 ms` honestly on 6× CPU + Slow 4G requires further shrinking `index-*.js` (e.g., splitting non-critical locale dictionaries / context modules from the root entry in `WEB-PERF-03`).
2. **Da Nang Discovery Multi-Screen TBT (`1,622–2,599 ms`) & Cold Image Transfer (`10.8–15.2 MB`):**
   - Expected and in-scope for **`WEB-PERF-03`**: `WEB-PERF-02` intentionally verified `ViewportSceneController` on `journal` + `final-cta` only and did not expand rollout to Da Nang Screens 02–06 or Hanoi's 10 scenes.

---

## 5. Complete List of Created & Modified Files (`WEB-PERF-02`)

### Created Files
- `apps/web/src/core/performance/AdaptiveRenderingEngine.js`
- `apps/web/src/core/performance/AnimationLifecycleManager.js`
- `apps/web/src/core/performance/CriticalResourceReadiness.js`
- `apps/web/src/core/performance/ProgressiveScenePreloader.js`
- `apps/web/src/core/performance/SectionErrorBoundary.jsx`
- `apps/web/src/core/performance/SmartLoadingShell.jsx`
- `apps/web/src/core/performance/SmartLoadingShell.css`
- `apps/web/src/core/performance/ViewportSceneController.jsx`
- `apps/web/src/core/performance/lazyWithRetry.js`
- `apps/web/src/core/performance/localeFontLoader.js`
- `apps/web/src/core/performance/index.js`
- `apps/web/src/core/performance/performanceFoundation.test.js`
- `apps/web/public/favicon.png` (`6.22 KB`, 48×48)
- `apps/web/public/apple-touch-icon.png` (180×180)
- `apps/web/public/assets/brand/mascot-navbar.webp` (`9.66 KB`, 120×117 WebP)

### Modified Files
- `apps/web/index.html` — replaced `741 KB` `/logo.png` favicon with `favicon.png` / `apple-touch-icon.png`; removed render-blocking Google Fonts `<link>`.
- `apps/web/src/App.jsx` — wired route-aware `SmartLoadingShell`, `lazyWithRetry` for routes and `FloatingActions`, and `startFpsHealthMonitor()`.
- `apps/web/src/constants/brand.config.js` — added `mascotNavbar` (`mascot-navbar.webp`) while preserving original `mascot` (`zizi-mascot.png`) for `SharedSignatureBrandEnding`.
- `apps/web/src/components/common/BrandLogo/BrandLogo.jsx` — uses `mascotNavbar` with explicit `width`/`height` and `decoding="async"`.
- `apps/web/src/components/layout/FloatingActions/travelAssistantContract.js` — uses `mascotNavbar` (`9.66 KB`).
- `apps/web/src/context/LanguageContext.jsx` — invokes `ensureLocaleFonts(language)` so `Noto Serif KR` loads non-blocking only for `ko`.
- `apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.jsx` — dynamically imports `HeroWebGLStage` via `lazyWithRetry` only on `HIGH` tier (`canUseWebGL && !reducedMotion && activeIndex > 0`); added `fetchPriority="high"` to Slide 0 `brand-banner.webp`.
- `apps/web/src/pages/Home/sections/HeroBanner/HeroWebGLStage.jsx` — removed `preserveDrawingBuffer: true`, `powerPreference: 'default'`, WebGL slot gating, DPR cap, `webglcontextlost` recovery, `createManagedRafLoop`.
- `apps/web/src/pages/Home/sections/SignatureJourneys/SignatureJourneys.jsx` — dynamically imports `SignaturePhotoWebGL` only when visible, interactive, and `canUseWebGL`.
- `apps/web/src/pages/Home/sections/SignatureJourneys/SignaturePhotoWebGL.jsx` — removed `preserveDrawingBuffer: true`, WebGL slot gating, DPR cap, `webglcontextlost`, `createManagedRafLoop`.
- `apps/web/src/features/destinations/DestinationPage.jsx` — replaced blank fallback with `SmartLoadingShell` and `lazyWithRetry`.
- `apps/web/src/features/destinations/components/AirplanePortal/AirplanePortalScene.jsx` — switched GSAP setup to `useLayoutEffect` and rendered static arrived hero without `+=750%` pin spacer under `prefers-reduced-motion: reduce` (eliminating `1.712` CLS).
- `apps/web/src/features/destinations/components/ClimateExplorer/ClimateAtmosphereCanvas.jsx` — migrated to `createManagedRafLoop` + `useRenderingTier()` (`0/sec` offscreen, 30 FPS on `BALANCED`, static on `LITE`/reduced-motion).
- `apps/web/src/features/destinations/components/NatureLandscapes/NatureOceanShaderCanvas.jsx` — migrated to `createManagedRafLoop` + `useRenderingTier()`.
- `apps/web/src/features/destinations/components/BrandEnding/SharedSignatureBrandEnding.jsx` — migrated starfield canvas to `createManagedRafLoop` + `useRenderingTier()`.
- `apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx` — switched screen imports to `lazyWithRetry` and verified `ViewportSceneController` on `journal` & `final-cta` (Screens 02–06 intentionally preserved for `WEB-PERF-03`).
- `apps/web/src/utils/lenisManager.js` — skips Lenis on `LITE`/`reducedMotion`; applies bounded `gsap.ticker.lagSmoothing(500, 33)` on `BALANCED`.

---

## 6. Protected Scope & Known Remaining Limitations

### Business Logic Untouched
Zero changes were made to Shared Catalog, Pricing Logic, Booking Mode, My Trip, Consultation, TPMS Accommodation/Golf, Customer Account, Backend API, Database schema/migrations, Publication/Sales status, or `VITE_MARKETPLACE_ENABLED`.

### Known Remaining Limitations (Scoped for `WEB-PERF-03`)
1. **Multi-Screen Discovery Rollout:** Da Nang Screens 02–06 (`DaNangDestinationFilm`, `SignatureClimateExplorer`, `SignatureNatureLandscapes`, `SignatureIconicAttractions`, `SignatureCulinaryJourney`) and Hanoi's 10 static scenes (`HanoiExperiencePage.jsx`) are still eagerly mounted and remain the primary source of Discovery TBT (`1.6–2.6s`) and initial image payload (`10.8–15.2 MB`).
2. **Responsive Media & External Hero URLs:** `AirplanePortalScene` still loads `w=2000` external photos and static destination WebPs lack responsive `768w`/`1440w` `srcset` variants.
3. **Korean Font Slice Weight:** Although non-blocking (`0 KB` on VI), full Korean pages trigger `~1.55–2.41 MB` of Google Fonts `Noto Serif KR` unicode slices asynchronously; self-hosted subsetted WOFF2 can be evaluated in `WEB-PERF-03`.
4. **Core Entry Size on Slow 4G + 6× CPU:** Splitting non-active locale JSON / secondary shell providers out of `index-*.js` (`54.7 KB` gz) can shave the final `~350–400 ms` needed to bring Slow 4G + 6× CPU FCP below `< 3,200 ms`.
5. **SPA Round-Trip Memory Cleanup & Dead 3D File Pruning:** Bounded caches and unused legacy 3D files (`FlyThroughScene.jsx`, `ProductCollectionWebGL.jsx`) remain scoped for `WEB-PERF-03`.

---

## 7. Handoff

- **Stop Point:** **`WEB-PERF-02_READY_FOR_WEB_LEAD_REVIEW`**
- **Next Step:** Await `WEB_LEAD` review before opening `WEB-PERF-03`.
