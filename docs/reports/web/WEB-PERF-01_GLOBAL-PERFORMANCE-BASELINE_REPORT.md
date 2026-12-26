# WEB-PERF-01 — Global Performance Baseline & Optimization Architecture

- **Task ID:** `WEB-PERF-01`
- **Owner:** `WEB_AGENT` (Full-stack Product Development · Read-Only Audit & Architecture Proposal)
- **Date:** 2026-12-13
- **Status:** `READY_FOR_WEB_LEAD_REVIEW`
- **Scope:** Customer Web (`@superez/web`) — Homepage, 10 Destination Discovery pages (priority: Da Nang & Hanoi), Da Nang Commerce Hub (`/destinations/da-nang/itinerary`), Product Detail (`/marketplace/products/:slug`), Blog (`/destinations/da-nang/blog`), My Trip (`/my-trip`), Consultation modal, Shared Navbar & shared components.
- **Constraints Respected:** Read-only measurement & architecture proposal; zero UI/UX, animation, API, DB, or active-task source modifications; zero Production deploy.

---

## 1. Executive Summary & Production Build Result

### 1.1 Production Build Verification (`@superez/web`)
- **Command:** `npm --workspace @superez/web run build` (`vite v6.4.6`)
- **Result:** **PASS** (`✓ built in 8.98s`, `1,921` modules transformed, `0` build errors)
- **Bundle Footprint (`apps/web/dist/assets`):**
  - **JavaScript:** `98` chunks · **`3,021.0 KB` raw** · **`950.5 KB` gzip**
  - **CSS:** `32` chunks · **`863.0 KB` raw** · **`179.5 KB` gzip**
  - **Static Public Assets (`apps/web/public`):** `244` files · **`64.88 MB`** (`228` WebP = `63.78 MB`, `2` PNG = `0.83 MB`, `10` JPG = `0.24 MB`, `3` JSON = `0.02 MB`, `1` SVG)
  - **MapLibre GL Status (Verified):** Already removed from Customer Web under `SHARED-MAP-01` (`0 KB` in `apps/web/dist`).

#### Top Production Chunks (`apps/web/dist/assets`)

| Chunk | Raw (KB) | Gzip (KB) | Loaded On | Risk |
|---|---:|---:|---|---|
| `vendor-three-*.js` | **518.56** | **129.14** | Homepage (`/`) statically — even on Mobile/WebGL-off/Reduced-Motion | **P0** |
| `HanoiExperiencePage-*.js` | **253.21** | **77.76** | `/destinations/ha-noi` (all 10 scenes bundled statically) | **P0** |
| `HomeRoute-*.js` | **219.39** | **68.36** | `/` (all Homepage sections bundled eagerly) | **P0** |
| `vendor-motion-*.js` | **187.48** | **71.30** | GSAP + Lenis loaded on almost every route | **P1** |
| `SignatureNatureLandscapes-*.js` | **181.34** | **55.97** | `/destinations/da-nang` (eagerly mounted at `y=0` via bare `<Suspense>`) | **P0** |
| `index-*.js` | **169.90** | **56.96** | Global app shell | **P1** |
| `vendor-react-*.js` | **166.77** | **54.43** | Global React/Router runtime | Baseline |
| `DaNangItineraryPage-*.js` | **165.68** | **43.49** | `/destinations/da-nang/itinerary` | **P1** |
| `SignatureIconicAttractions-*.js` | **93.38** | **28.99** | `/destinations/da-nang` (eagerly mounted at `y=0`) | **P0** |
| `SignatureClimateExplorer-*.js` | **86.42** | **26.44** | `/destinations/da-nang` (eagerly mounted at `y=0`) | **P0** |
| `HanoiExperiencePage-*.css` / `SignatureNatureLandscapes-*.css` | **92.91** / **91.65** | **15.82** / **17.45** | Monolithic destination CSS | **P1** |

---

## 2. Measurement Methodology (Measured vs. Environment-Estimated)

To maintain strict empirical accuracy, every metric in this report distinguishes between:

1. **Direct Production-Build CDP Measurements (Measured):**
   - Served `apps/web/dist` over local HTTP with production-equivalent `gzip` compression and `Cache-Control` (`immutable` on hashed `/assets/*`, `no-cache` on `index.html`), proxying `/api/*` to the live local Shared API (`https://localhost:3443/api/*`).
   - Instrumented via Playwright + Chrome DevTools Protocol (`Performance.getMetrics`, `Network.emulateNetworkConditions`, `Emulation.setCPUThrottlingRate`, `HeapProfiler.collectGarbage`, `PerformanceObserver` for `paint`, `largest-contentful-paint`, `layout-shift`, `longtask`, `event` INP, plus `HTMLCanvasElement.prototype.getContext` hook for WebGL/2D context counting).
   - Product Detail (`/marketplace/products/da-nang-premium-private-4d3n`) was measured on the running local gateway where `VITE_MARKETPLACE_ENABLED=true` (note: default `npm --workspace @superez/web run build` without `VITE_MARKETPLACE_ENABLED=true` redirects `/marketplace/*` to `/`, confirmed in `apps/web/src/pages/Marketplace/paths.js:3`).
2. **Test-Environment Approximations / Estimates (Estimated):**
   - **CPU 4x / 6x throttling** and **Fast 4G (`1.6 Mbps / 150ms RTT`) / Slow 4G (`512 Kbps / 400ms RTT`)** emulate low-end Android hardware and congested mobile networks on a desktop host CPU/GPU. Real budget mobile GPUs (Adreno 610 / Mali-G52) experience **1.5×–2.5× higher shader/compositor cost** than desktop GPU emulation; real-world mobile FPS on WebGL/2D Canvas scenes should therefore be treated as lower than desktop-emulated rAF FPS.
   - **Local API & asset TTFB (`3–11 ms` unthrottled)** excludes real WAN TLS handshake and origin-to-Korea/Vietnam latency (~`60–180 ms` additional TTFB in production).

---

## 3. Performance Baseline (Measured on Production Build)

### 3.1 Desktop Normal (`1440×900`, CPU 1×, Cold Cache vs. Warm Cache)

| Route | Cache | FCP (ms) | LCP (ms · element) | CLS | INP (ms) | TBT (ms) | Max Long Task (ms) | Scroll FPS (jank) | Total Transfer (KB) | Image Transfer (KB · reqs) | Font Transfer (KB) | JS Transfer (KB) | Heap (MB) | DOM Nodes | WebGL / Canvas |
|---|---|---:|---|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|---|
| `/` Homepage | Cold | 1,460 | **2,076** (`brand-banner.webp`) | 0.000 | **1,208** (CTA: `128`) | **1,561** | **711** | **23 FPS** (8 jank) | **9,815** | **8,672** (44) | **594** | 412 (`three`) | 8.4 | 3,308 | **4** ctx / 2 |
| `/` Homepage | Warm | 1,080 | — | 0.000 | 64 | **1,079** | **513** | 99 FPS (1 jank) | 1,710 | 1,152 (44) | 555 | 0 (cached) | 8.0 | 3,198 | **4** ctx / 2 |
| `/destinations/da-nang` | Cold | **2,824** | 720* (`zizi-mascot.png`, hero delayed) | 0.000 | **880** | **5,589** | **2,433** | 91 FPS (3 jank) | **13,236** | **11,640** (31) | **1,016** | 409 | 8.7 | 3,977 | 0 / 3 |
| `/destinations/da-nang` | Warm | 1,012 | — | 0.000 | **3,232** | **7,024** | **3,280** | 60 FPS (stalled) | 3,401 | 3,397 (52) | 0 | 0 (cached) | 13.9 | **8,158** | 0 / 3 |
| `/destinations/ha-noi` | Cold | 800 | 800* (`zizi-mascot.png`) | 0.000 | **568** | **3,037** | **1,301** | 110 FPS (3 jank) | **21,617** | **19,795** (50) | **1,331** | 349 | 9.1 | 4,325 | 0 / 1 |
| `/destinations/da-nang/itinerary` | Cold | 1,792 | 1,124 (`da-nang-city-arrival-panorama.webp`) | 0.000 | 200 | **720** | 298 | 139 FPS (1 jank) | **7,718** | 2,665 + **3,904** API media | **679** | 334 | 5.1 | 1,613 | 0 / 0 |
| `/marketplace/products/da-nang-premium-private-4d3n` | Cold (gw) | — | **1,908** (catalog media `745.6 KB`) | 0.000 | — | — | — | — | — | Top 5 media `3.67 MB` | **686** | — | — | — | 0 / 0 |
| `/destinations/da-nang/blog` | Cold | 848 | 1,004 (`h1`) | 0.001 | 24 | 69 | 119 | 144 FPS (0 jank) | 1,596 | 854 (2) | 371 | 244 | 3.9 | 429 | 0 / 0 |
| `/my-trip` | Cold | 832 | 1,296 (empty bg) | 0.001 | 0 | 52 | 102 | 144 FPS (0 jank) | 1,635 | 1,027 (3) | 246 | 243 | 3.4 | 275 | 0 / 0 |
| Consultation Modal (on `/`) | Cold | — | — | — | **128** (`681 ms` wall open) | — | — | — | — | — | — | Lazy chunk | — | — | 0 |

*\*Note on Discovery LCP:* On `/destinations/da-nang` and `/destinations/ha-noi`, `zizi-mascot.png` (navbar/floating) reported early LCP (`720–800 ms`) because the true hero imagery (`AirplanePortalScene` Unsplash `w=2000`, `821 KB` / `610 KB`) rendered via CSS `background-image` or deferred reveal after the initial paint gate.

### 3.2 Remaining 8 Destinations Coverage (`1440×900`, Cold)
All 8 remaining destination discovery routes (`sa-pa`, `ha-long`, `ninh-binh`, `hue`, `nha-trang`, `da-lat`, `ho-chi-minh`, `phu-quoc`) currently render the lightweight Coming-Soon shell + lazy `SharedSignatureBrandEnding`:
- **Load Wall:** `524–534 ms` (`sa-pa` first warm-up `913 ms`), **LCP:** `268–428 ms` (`sa-pa` `748 ms`), **CLS:** `0.0000–0.0004`, **Canvas:** `1` (`SharedSignatureBrandEnding`, pauses rAF off-viewport).
- **Architectural Implication:** When these 8 destinations evolve into full multi-screen Discovery experiences like Da Nang/Hanoi, adopting the shared `WEB-PERF-02/03` foundation *beforehand* prevents multiplying Da Nang's `5.6s TBT / 13 MB` problem across all 10 routes.

### 3.3 Weak Device, Slow Network, WebGL-Disabled & Reduced-Motion Simulations

| Profile & Route | Viewport | CPU / Net | FCP (ms) | CLS | INP (ms) | TBT (ms) | Max Long Task (ms) | Rendered Text / Status at Load+2.2s | `vendor-three` Loaded? | Notes / Observed Failure |
|---|---|---|---:|---:|---:|---:|---:|---|---|---|
| `/` Homepage | 390×844 | **4× / Fast 4G** | **4,452** | 0.000 | 16 | **3,999** | **3,090** | `3,741` chars (OK after 4.5s) | **YES (wasted!)** | Downloads `518 KB` Three.js even though Mobile disables WebGL (`0` ctx) |
| `/` Homepage | 390×844 | **6× / Slow 4G** | **> 7,000 (null)** | 0.000 | 24 | 457* | 302* | **`0` chars (BLANK SCREEN)** | Pending | Blank screen > 7s waiting for JS chunks + render-blocking Google Fonts |
| `/destinations/da-nang` | 390×844 | **4× / Fast 4G** | **2,628** | 0.000 | 16 | **2,388** | **1,621** | `860` chars (partial) | No | Only partial Screen 01 mounted after 4s; heavy TBT spike |
| `/destinations/da-nang` | 390×844 | **6× / Slow 4G** | **7,072** | 0.000 | 32 | 500* | 317* | **`0` chars (BLANK DARK `#061426`)** | No | Blank dark `#061426` fallback > 7s; no user feedback |
| `/destinations/da-nang/itinerary` | 390×844 | **4× / Fast 4G** | **2,640** | 0.000 | 16 | 211 | 183 | `964` chars | No | Responsive and clean; API media still heavy |
| `/` Homepage | 1440×900 | **WebGL Off** | 792 | 0.0004 | 224 | **1,191** | 572 | `3,809` chars · **0 pageErrors** | **YES (wasted!)** | Graceful fallback to native `<img>`, but logs 4 extra console WebGL errors & wastes `518 KB` Three.js |
| `/destinations/da-nang` | 1440×900 | **WebGL Off** | 2,072 | 0.000 | 264 | **6,218** | **3,789** | `6,364` chars · **0 pageErrors** | No | `NatureOceanShaderCanvas` falls back cleanly to 2D Canvas; main thread still blocked 6.2s by GSAP pins |
| `/` Homepage | 1440×900 | **Reduced Motion** | 720 | 0.0004 | 40 | 817 | 420 | `3,809` chars · **143 FPS** | **YES (wasted!)** | Disables WebGL & motion cleanly, but still downloads `518 KB` Three.js + `8.67 MB` images |
| `/destinations/da-nang` | 1440×900 | **Reduced Motion** | 700 | **1.712 (FAIL)** | 208 | **3,769** | **2,558** | `17,197` chars · **150 `<img>`** | No | **Catastrophic CLS `1.712`** & `16.09 MB` images as all unpinned static scenes expand & load together |

### 3.4 Edge Cases, Deep-Links & Route Cleanup Audit

1. **Early Scroll on Weak Device (`4× CPU + Fast 4G`, scroll `1,200 px` at `150 ms` post-DCL on `/destinations/da-nang`):**
   - Result: `yImmediately: 0`, `scrollY: 0`, `docHeight: 900`, `busyPlaceholders: 1`, `errors: []`.
   - Finding: At `150 ms`, React is still blocked inside `RouteLoadingFallback` (`minHeight: 100vh; background: #061426`). The user cannot scroll at all until lazy route + config chunks finish hydrating; once mounted, no crash occurred, but perceived startup feels frozen.
2. **Direct Anchor Deep-Links on Cold Load (`/destinations/da-nang#nature`, `#attractions`, `#culinary`):**
   - `#nature` → landed at `scrollY = 25,048`, `rectTop = 62px` (exact below compact navbar), `CLS = 0.0002`, `0` errors.
   - `#attractions` → landed at `scrollY = 56,548`, `rectTop = 62px`, `CLS = 0.0002`, `0` errors.
   - `#culinary` → landed at `scrollY = 66,029`, `rectTop = 62px`, `CLS = 0.0002`, `0` errors.
   - Finding: Current deep-links land accurately **only because** all 7 screens mount eagerly at load (the exact root cause of the `5.6s–7.0s` TBT!). When `WEB-PERF-02/03` introduces progressive viewport mounting, anchor deep-link resolution MUST preserve exact landing accuracy using deterministic height skeletons + targeted anchor hydration.
3. **Mid-Load Route Abort & SPA Cleanup / Memory Retention (`Home → Da Nang [abort 300ms] → Commerce → Da Nang → Hanoi → Home` + SPA `Home → Da Nang → Back to Home`):**
   - **Zero uncaught `pageErrors`** on mid-load route abort (`0` orphaned `.pin-spacer` on return to `/` or `/itinerary`).
   - **SPA Memory/DOM Retention Warning:** After client-side SPA round-trip `Home (step 1) → Da Nang Discovery (step 7) → Back to Home (step 8)` with forced CDP `HeapProfiler.collectGarbage`:
     - `JSHeapUsedSize`: `6.1 MB → 9.7 MB` (**`+3.6 MB` / `+59%` retained**)
     - `DOM Nodes`: `3,198 → 4,626` (**`+1,428` retained nodes**)
     - `JSEventListeners`: `677 → 881` (**`+204` retained listeners**)
   - Indicates retained closures / listeners / module caches (e.g. `destinationConfigCache`, GSAP ScrollTrigger cached instances, Swiper/observer references) across SPA hops.

---

## 4. Identified Bottlenecks, Root Causes & Severity Matrix

| ID | Severity | Area | Measured Impact | Exact Source Files | Root Cause |
|---|---|---|---|---|---|
| **B01** | **P0 Critical** | Da Nang Discovery All-at-Once Mounting & GSAP Thrashing | **TBT `5,589–7,024 ms`**, **Max Long Task `2,433–3,280 ms`**, **INP `880–3,232 ms`**, **8,158 DOM nodes**, **7 `.pin-spacer`** at `y=0` | [DaNangDiscoveryPage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx#L62-L172), [ViewportLazySection.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/DaNang/ViewportLazySection.jsx) | Screens 02–07 are wrapped in bare `<Suspense>` instead of `ViewportLazySection`, so all 6 heavy chunks (`~470 KB` raw JS, `~200 KB` CSS, `108` images) fetch, mount, and trigger cascading `ScrollTrigger.refresh()` simultaneously at `y=0`. |
| **B02** | **P0 Critical** | Homepage Eager `vendor-three` (`518.6 KB`) & WebGL Overhead | **518.6 KB raw (`129.1 KB` gz)** downloaded on Mobile/WebGL-off/Reduced-Motion; **4 WebGL ctx**, **23 FPS** initial scroll, **TBT `1,561 ms`** (`3,999 ms` on 4× CPU) | [HeroWebGLStage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/HeroBanner/HeroWebGLStage.jsx#L2), [SignaturePhotoWebGL.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/SignatureJourneys/SignaturePhotoWebGL.jsx#L2), [HeroBanner.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.jsx#L11) | Static `import * as THREE from 'three'` pulls `vendor-three` synchronously into `HomeRoute`. Both stages also use `preserveDrawingBuffer: true` (extra GPU copy/frame) and `powerPreference: 'high-performance'`. |
| **B03** | **P0 Critical** | Massive Un-Responsive Image & Favicon Payloads | Hanoi **`19.8 MB`**, Da Nang **`11.6–16.1 MB`**, Homepage **`8.7 MB`**, Product Detail media up to **`1,022 KB/img`**; `/logo.png` **`741.4 KB`** loaded on **every route** | [index.html](file:///d:/workplace/SuperEZTour/apps/web/index.html#L5-L6), [AirplanePortalScene.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/AirplanePortal/AirplanePortalScene.jsx#L55-L65), [da-nang.config.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/data/da-nang.config.js#L35-L48), [brand.config.js](file:///d:/workplace/SuperEZTour/apps/web/src/constants/brand.config.js#L1) | `logo.png` (`741 KB`) used as 16px favicon; `zizi-mascot.png` (`112 KB` PNG) rendered at `40×39px`; 3 external Unsplash `w=2000` photos (`821 KB` + `610 KB`) eagerly fetched on Da Nang Screen 01; zero responsive `srcset`/mobile variants on static WebPs or `/api/v1/catalog/media/*`. |
| **B04** | **P0 Critical** | Blank Screen > 7s on Slow 4G + Render-Blocking Google Fonts | **FCP `> 7,000 ms`**, `0` rendered text at 7s on Slow 4G + 6× CPU; **594–1,331 KB** (`15–30` requests) for `Noto Serif KR` even on Vietnamese pages | [index.html](file:///d:/workplace/SuperEZTour/apps/web/index.html#L15-L17), [App.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/App.jsx#L29-L31), [DestinationPage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/DestinationPage.jsx#L321-L323) | Render-blocking `<link rel="stylesheet">` to Google Fonts in `<head>` downloads up to 30 Korean font slices on cold load; bare `#061426` `RouteLoadingFallback` gives zero visual/branded readiness cue while route chunks stream. |
| **B05** | **P0 Critical** | Catastrophic CLS (`1.712`) on Da Nang Reduced-Motion | **CLS `1.712`** (`> 17×` Google Poor threshold `0.1`), `150` `<img>` tags (`16.09 MB`) | [DaNangDiscoveryPage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/DaNang/DaNangDiscoveryPage.jsx), Screens 02–06 static fallbacks | Under `prefers-reduced-motion`, unpinned sections expand into vertical flow without reserved container aspect ratios / explicit image `width`/`height`, causing large layout shifts as 42 images decode. |
| **B06** | **P1 High** | Hanoi Monolithic Bundle (Zero Lazy Splitting) | **`253.2 KB` JS + `92.9 KB` CSS** monolithic chunk; **`21.6 MB`** cold transfer; **TBT `3,037 ms`** | [HanoiExperiencePage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/Hanoi/HanoiExperiencePage.jsx#L4-L13) | All 10 Hanoi scenes (`HanoiOldQuarterWalk`, `HanoiHeritageChamber`, `HanoiTaste3D`, `HanoiSeasons3D`, `TripBuilderMorph`, etc.) are statically imported and mounted immediately. |
| **B07** | **P1 High** | Offscreen 60Hz `rAF` Loops & Lenis `lagSmoothing(0)` | Continuous 60Hz JS wakeups when off-viewport or tab hidden; scroll frame skips on throttled CPU | [ClimateAtmosphereCanvas.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/ClimateExplorer/ClimateAtmosphereCanvas.jsx#L99-L104), [NatureOceanShaderCanvas.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/NatureLandscapes/NatureOceanShaderCanvas.jsx#L191), [lenisManager.js](file:///d:/workplace/SuperEZTour/apps/web/src/utils/lenisManager.js#L48) | Both canvases queue `requestAnimationFrame` unconditionally before checking `!inViewport \|\| document.hidden` (contrast with `SharedSignatureBrandEnding.jsx:157`, which properly cancels rAF). `gsap.ticker.lagSmoothing(0)` amplifies catch-up jumps after long tasks on weak CPUs. |
| **B08** | **P1 High** | SPA Route Transition Heap / Node / Listener Retention | **`+3.6 MB` heap**, **`+1,428` DOM nodes**, **`+204` event listeners** retained after `Home → Da Nang → Home` | [DestinationPage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/DestinationPage.jsx#L39), [HeroWebGLStage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/HeroBanner/HeroWebGLStage.jsx), [SignaturePhotoWebGL.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/SignatureJourneys/SignaturePhotoWebGL.jsx) | Unbounded module caches + WebGL texture/renderer re-init across StrictMode/SPA mounts + residual document/window listeners. |
| **B09** | **P2 Medium** | Missing `fetchPriority="high"` on LCP Images & Unreferenced 3D Source Files | Delayed LCP (`2,076 ms` Home, `1,908 ms` PDP) | [HeroBanner.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.jsx#L767-L813), `FlyThroughScene.jsx`, `ProductCollectionWebGL.jsx` | Slide 0 (`brand-banner.webp`) lacks `fetchPriority="high"` and `<link rel="preload">`. Dead unreferenced Three.js files (`FlyThroughScene.jsx`, `ProductCollectionWebGL.jsx`, `proceduralTravelObjects.js`) remain on disk (tree-shaken in build, cleanup debt). |

---

## 5. Prioritized Optimization Roadmap

| Priority | Action | Target Metric Impact (Estimated) | Target Phase |
|---|---|---|---|
| **1 (P0)** | **Defer `vendor-three` via dynamic `import()`** gated by Adaptive Rendering Tier (`High` only, desktop `>= 1024px`, WebGL available, `!reducedMotion`); remove `preserveDrawingBuffer: true` | Homepage Mobile/Lite JS **−518 KB raw (−129 KB gz)**; eliminate 4× WebGL cold init overhead; Home TBT **−50% to −65%** | `WEB-PERF-02` |
| **2 (P0)** | **Non-blocking Font & Favicon Optimization:** Replace `741 KB` `/logo.png` favicon with `~4–8 KB` 32×32/180×180 icon; optimize `zizi-mascot` to WebP `~8–12 KB`; load `Noto Serif KR` asynchronously (`media="print" onload="this.media='all'"` or lazy-load only when `lang === 'ko'`) | **−735 KB** on every route cold load; **−594 to −1,330 KB** font transfer on VI routes; Slow 4G FCP **−3.0s to −4.5s** | `WEB-PERF-02` |
| **3 (P0)** | **Windowed Progressive Mounting on Da Nang & Hanoi Discovery** via upgraded `ViewportLazySection` (mount Screen 01 immediately; mount Screen 02 when approaching or idle; mount Screens 03–07 strictly by proximity or anchor target) with deterministic reserved heights | Da Nang cold TBT **`5,589 ms` → `< 450 ms`**; cold image transfer **`11.6 MB` → `< 1.8 MB`**; Reduced-Motion CLS **`1.712` → `< 0.05`** | `WEB-PERF-02` / `WEB-PERF-03` |
| **4 (P0)** | **Shared Smart Loading System + Critical Resource Readiness** replacing bare `#061426` `RouteLoadingFallback` with instant lightweight above-the-fold shell (real readiness milestones only, zero fake progress bar, max-wait safety timeout) | Eliminates 7s blank screen on Slow 4G; immediate brand orientation & interactive navbar | `WEB-PERF-02` |
| **5 (P1)** | **Stop Offscreen rAF Loops & Enable Bounded GSAP Lag Smoothing:** Refactor `ClimateAtmosphereCanvas` & `NatureOceanShaderCanvas` to cancel/restart rAF cleanly on `IntersectionObserver` + `visibilitychange`; set `gsap.ticker.lagSmoothing(500, 33)` on `Balanced`/`Lite` tiers | Zero idle offscreen CPU/battery wakeups; smoother scroll recovery after long tasks | `WEB-PERF-02` |
| **6 (P1)** | **Responsive Media Variants & Lazy Decoding:** Replace external `w=2000` Unsplash URLs in `AirplanePortalScene` with local optimized WebP (`desktop 1600w` / `mobile 768w`); add `fetchPriority="high"` to LCP hero images; enforce `loading="lazy" decoding="async"` + explicit aspect ratios on all below-the-fold images; add thumbnail/width query support for `/api/v1/catalog/media/*` (with API coordination) | Homepage & Discovery mobile image payload **−60% to −75%**; LCP `< 1.5s` Desktop / `< 2.5s` Fast 4G | `WEB-PERF-03` |
| **7 (P1)** | **Strict SPA Route Cleanup & Unmount Disposal:** Enforce WebGL `forceContextLoss()` + `renderer.dispose()` + texture disposal, bounded LRU config cache, and listener audit across `Home ↔ Discovery ↔ Commerce ↔ PDP` | Zero heap/listener/DOM growth across repeated SPA navigation cycles | `WEB-PERF-03` |
| **8 (P2)** | **Code-Split Hanoi Scenes & Prune Dead 3D Modules:** Split `HanoiExperiencePage` scenes identically to Da Nang; remove unreferenced `FlyThroughScene.jsx` / `ProductCollectionWebGL.jsx` after ownership confirmation | Hanoi initial chunk **`253 KB` → `< 45 KB`** | `WEB-PERF-03` |

---

## 6. Proposed Shared Performance Architecture (`WEB-PERF-02` & `WEB-PERF-03`)

All performance infrastructure must live in a single shared layer under `apps/web/src/core/performance/` (or `apps/web/src/features/performance/`), reused across Homepage, all 10 Destinations, Commerce Hub, Product Detail, Blog, and My Trip — with **zero per-route duplication**.

```mermaid
flowchart TD
  App["App Shell (Instant Navbar + Theme)"] --> Cap["Adaptive Rendering Engine (High / Balanced / Lite)"]
  App --> Load["Shared Smart Loading System (Real Critical Readiness)"]
  Cap -->|"Tier + Device Signals"| SceneMgr["Progressive Scene Preloader & Viewport Lifecycle Manager"]
  Load -->|"Ready: Shell + LCP Media + Active Route Chunk"| AboveFold["Above-the-Fold Immediate Render"]
  SceneMgr -->|"1. Active Viewport"| ActiveScene["Mounted Scene (Animations + Canvas/WebGL per Tier)"]
  SceneMgr -->|"2. Lookahead Buffer (+1 viewport)"| PreloadScene["Chunk + Critical Cover Prefetch Only"]
  SceneMgr -->|"3. Distant (>2 viewports away)"| Dormant["Deterministic Height Skeleton (rAF Stopped / GPU Released)"]
  ActiveScene -->|"WebGL Lost / Chunk Fail / Lite Tier"| Fallback["Static Editorial Fallback & Retry Recovery"]
```

### 6.1 Shared Smart Loading System (Zero Fake Progress · Zero Infinite Wait)
- **Principle:** Never show a synthetic percentage bar (`0% → 99%`) and never block the customer waiting for the entire website to download.
- **Real Readiness Milestones (Route-Scoped):**
  1. **Stage 0 (`0 ms`, Synchronous):** Render lightweight branded shell (Navbar + semantic layout skeleton matching exact hero height/background, no blank `#061426` black hole).
  2. **Stage 1 (`Critical Route Ready`):** Resolves as soon as **ONLY** the active route chunk + above-the-fold hero image (or primary API JSON for Commerce/PDP) settles — OR immediately when a **soft readiness timeout (`1,800 ms` on Fast 4G / `2,500 ms` on Slow 4G)** fires so the customer is never trapped behind a loader.
  3. **Stage 2 (`Background Hydration`):** Remaining below-the-fold scenes and secondary API widgets hydrate silently during idle frames (`requestIdleCallback` with fallback `setTimeout`) without blocking user clicks or scrolling.

### 6.2 Critical Resource Readiness
- Define a declarative `routeReadinessManifest` per route family:
  - **Homepage (`/`):** `HomeRoute` core shell + Hero Slide 0 (`brand-banner.webp` with `fetchPriority="high"`). Never waits for Slides 2–11, `vendor-three`, or sections below `#hero`.
  - **Destination Discovery (`/destinations/:slug`):** Active destination config + Screen 01 hero visual (or directly the targeted `#hash` section if a deep link is present!). Never waits for Screens 02–07.
  - **Commerce Hub / Product Detail / Blog:** Active canonical API response + hero/cover image only; related products, reviews, and quick-view drawers load lazily.
- **Font Readiness Rule:** System `Times New Roman` paints immediately on VI/EN; `Noto Serif KR` loads non-blocking (`font-display: swap`) and prioritizes Korean locale (`lang="ko"`), eliminating render-blocking font waterfalls.

### 6.3 Adaptive Rendering Engine (`High` / `Balanced` / `Lite`)
A single deterministic hook/store (`useRenderingTier()`) computed once at boot and updated dynamically on `prefers-reduced-motion`, `saveData`, or sustained frame-drop detection:

| Tier | Detection Criteria | WebGL / Three.js | 2D Atmospheric Canvas | ScrollTrigger Pins & Motion | Image Strategy |
|---|---|---|---|---|---|
| **`High`** | Desktop `>= 1024px`, `hardwareConcurrency >= 6`, `deviceMemory >= 8` (when exposed), WebGL2 OK, `!saveData`, `!reducedMotion`, `effectiveType === '4g'` | Enabled (lazy-loaded via dynamic `import()`, max **1** active WebGL context per route, DPR capped at `1.5`, `preserveDrawingBuffer: false`) | Full resolution (`DPR <= 1.25`), strictly paused when off-viewport | Full approved GSAP ScrollTrigger timelines + Lenis | Full desktop WebP + lookahead 1 screen ahead |
| **`Balanced`** | Standard laptops / tablets (`4–5` cores or `4 GB` RAM or `768–1023px`), or `High` downgraded after sustained `< 35 FPS` for `2s` | **Disabled** (never imports `vendor-three`; clean CSS/2D parallax equivalent) | Throttled to `30 FPS`, `DPR 1.0`, paused off-viewport | Approved GSAP ScrollTrigger timelines with `lagSmoothing(500, 33)`; Lenis optional | Medium WebP (`<= 1280w`), strict viewport lazy load |
| **`Lite`** | Mobile `< 768px`, low-end CPU (`<= 4` cores + `<= 4 GB` RAM), `Slow 4G` / `2g` / `3g`, `navigator.connection.saveData === true`, WebGL unavailable, or `prefers-reduced-motion: reduce` | **Disabled** (zero WebGL/Three.js download) | **Disabled** (clean CSS gradient / static atmosphere) | Lightweight CSS / non-pinned or simplified reveal; zero Lenis; reserved aspect ratios (`CLS < 0.05`) | Compact WebP (`<= 768w`), on-demand decoding only |

### 6.4 Progressive Scene Preloading & Viewport Resource Lifecycle Policy
- **3-Zone Viewport Policy (for multi-screen Discovery pages):**
  - **Zone A — Active Viewport (`0px` margin):** Full scene mounted, active ScrollTrigger & animations running, Canvas/WebGL active (per tier).
  - **Zone B — Lookahead Buffer (`±1.2 × viewportHeight`):** Prefetch JS/CSS chunk and primary cover image (`link rel="prefetch"` / `Image.decode()` at low priority); do NOT start `rAF` or allocate WebGL context yet.
  - **Zone C — Distant (`> 2 × viewportHeight` away):**
    - Before first visit: lightweight deterministic-height placeholder preserving exact section `id` and minimum height for anchor math.
    - After scroll-past: **hard-cancel `rAF`**, pause CSS infinite animations (`content-visibility: auto` where safe on non-pinned sections), and release WebGL/large offscreen canvas backing stores (`canvas.width = 1; canvas.height = 1`) on `Balanced`/`Lite` tiers to bound GPU memory.
- **Anchor Deep-Link Coordination (`#nature`, `#attractions`, `#culinary`):**
  - On cold load with a hash, immediately prioritize mounting the **target `#hash` section** (bypassing sequential waits for screens below it), hydrate upstream pinned heights deterministically before final scroll alignment, and settle within `< 1` frame without blank flash.

### 6.5 Static Fallback & Error Recovery
- **WebGL Context Loss / Disabled WebGL:** Every WebGL component listens for `webglcontextlost`, cancels its rAF, disposes Three.js resources, and seamlessly reveals its underlying crisp static `<img>` (zero console spam, zero broken black canvas).
- **Dynamic Chunk Fetch Failure (Slow/Flaky 4G):** Shared `lazyWithRetry(importer, retries = 2)` wrapper retries failed ES module chunk imports with jittered backoff (`600 ms`, `1,500 ms`); if still offline, an isolated section `ErrorBoundary` displays a customer-friendly retry action (KO/VI) without crashing the page or exposing technical details.

### 6.6 Split Between `WEB-PERF-02` and `WEB-PERF-03`

| Phase | Scope | Concrete Acceptance Targets (Production Build) |
|---|---|---|
| **`WEB-PERF-02`** *(Foundation & Critical Path)* | 1. Build `core/performance/` (`AdaptiveRenderingEngine`, `SmartLoadingShell`, `lazyWithRetry`, `ViewportSceneController`, rAF lifecycle helper).<br>2. Dynamically import `vendor-three` on Homepage (gated to `High` tier only); remove `preserveDrawingBuffer: true`.<br>3. Optimize favicon (`logo.png` `741 KB` → `< 10 KB`), mascot (`zizi-mascot` → WebP `< 15 KB`), non-blocking `Noto Serif KR` font loading, and `fetchPriority="high"` LCP tags.<br>4. Stop offscreen 60Hz rAF in `ClimateAtmosphereCanvas` & `NatureOceanShaderCanvas`; tune `lenisManager` lag smoothing.<br>5. Fix Da Nang Reduced-Motion CLS (`1.712` → `< 0.05`). | • `vendor-three` transfer on Mobile/Lite/WebGL-off/Reduced-Motion: **`0 KB`**<br>• Slow 4G + 6× CPU FCP on `/` and `/destinations/da-nang`: **`< 3,200 ms`** (zero 7s blank screen)<br>• Da Nang Reduced-Motion CLS: **`< 0.05`**<br>• Offscreen idle rAF callbacks: **`0/sec`** |
| **`WEB-PERF-03`** *(Multi-Screen Lifecycle, Media & Cleanup Rollout)* | 1. Roll out `ViewportSceneController` + progressive lookahead preloading across all 7 Da Nang Discovery screens and all 10 Hanoi scenes (splitting monolithic `HanoiExperiencePage.jsx`).<br>2. Replace external `w=2000` Unsplash photos in `AirplanePortalScene` with responsive local WebP variants; introduce responsive `srcset` (`768w` / `1440w`) across heavy Destination & Homepage assets.<br>3. Enforce strict SPA unmount cleanup (WebGL `forceContextLoss` + dispose, bounded caches, listener cleanup) verified over 3× SPA round-trips.<br>4. Prune dead unreferenced 3D files (`FlyThroughScene.jsx`, `ProductCollectionWebGL.jsx`) after ownership check. | • Da Nang Discovery Cold TBT (Desktop): **`< 500 ms`** (from `5,589 ms`)<br>• Initial cold image transfer on `/` and `/destinations/da-nang`: **`< 2.5 MB`** Desktop / **`< 1.2 MB`** Mobile<br>• Hanoi initial JS chunk: **`< 60 KB` raw** (from `253 KB`)<br>• SPA round-trip retained heap delta: **`< 1.0 MB`**; retained listeners delta: **`< 25`**<br>• Direct anchor deep-links (`#nature`, `#attractions`, `#culinary`): **`100%` accurate landing, `CLS < 0.05`** |

---

## 7. Governance & Next Step

- Zero source code, UI/UX, animation, API, or database files were modified during `WEB-PERF-01`.
- All temporary benchmark scripts and raw JSON telemetry files outside the repository have been cleaned up per Artifact Retention Policy.
- **Handoff Status:** **`READY_FOR_WEB_LEAD_REVIEW`** — awaiting `WEB_LEAD` architectural approval to begin `WEB-PERF-02`.
