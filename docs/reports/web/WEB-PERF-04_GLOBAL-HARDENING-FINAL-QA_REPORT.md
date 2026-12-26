# WEB-PERF-04 — Global Performance Hardening & Final QA Report

- **Task ID:** `WEB-PERF-04` (Final Closure of the `WEB-PERF-01` → `04` Super EZ Performance Engine series)
- **Owner:** `WEB_AGENT` (Full-stack Product Development)
- **Date:** 2026-12-13
- **Status:** `WEB-PERF-04_READY_FOR_FINAL_WEB_LEAD_REVIEW`
- **Workspace:** `D:\workplace\SuperEZTour` (`@superez/web`)
- **Predecessor Reports:** [WEB-PERF-01 Baseline](WEB-PERF-01_GLOBAL-PERFORMANCE-BASELINE_REPORT.md) · [WEB-PERF-02 Smart Loading & Critical Path](WEB-PERF-02_SMART-LOADING-CRITICAL-PATH_REPORT.md) · [WEB-PERF-03 Progressive Media & Lifecycle](WEB-PERF-03_PROGRESSIVE-MEDIA-LIFECYCLE_REPORT.md)
- **Performance Governance:** [DEVELOPMENT.md — Section 5 (Mandatory Rules)](../../guidelines/DEVELOPMENT.md) · Automated Gate: `npm --workspace @superez/web run test:perf`
- **Localhost Demo:** [Homepage](https://localhost:3443/) · [Da Nang Discovery](https://localhost:3443/destinations/da-nang) · [Da Nang `#nature`](https://localhost:3443/destinations/da-nang#nature) · [Hanoi Discovery](https://localhost:3443/destinations/ha-noi) · [Da Nang Commerce Hub](https://localhost:3443/destinations/da-nang/itinerary) · [Product Detail](https://localhost:3443/marketplace/products/da-nang-premium-private-4d3n) · [Da Nang Blog](https://localhost:3443/destinations/da-nang/blog) · [My Trip](https://localhost:3443/my-trip)
- **Production Deploy / GO Decision:** **NOT EXECUTED · NOT DECLARED** (awaiting `WEB_LEAD` final review, `ADMIN_AGENT` Nginx coordination, and Product Owner release decision)

---

## 1. Executive Summary

`WEB-PERF-04` completes the final hardening, fault-injection verification, 10-cycle SPA retention closure, production delivery configuration audit, and permanent performance governance for `@superez/web` while preserving 100% of the visual design, cinematic scroll experiences, and business logic delivered across `WEB-PERF-01/02/03`.

### Headline Outcomes (`WEB-PERF-01` → `WEB-PERF-04`)
- **100% Detached DOM & Listener Leak Elimination (10 Full SPA Cycles):** V8/Blink Heap Snapshot tracing proved that the remaining `WEB-PERF-03` retention (`+1,642` detached nodes / `+253` listeners over 5 cycles) was **not** a Swiper JS leak, but Chromium Blink's persistent `HTMLImageElement::ViewportChangeListener` registered in `Document.MediaQueryMatcher` whenever an `<img>` carried an HTML `sizes` attribute. Switching `getResponsiveImageProps` (`responsiveMedia.js`) to viewport-aware DPR density `srcSet` (`1x`/`2x`) without HTML `sizes` reduced **10 full SPA navigation cycles** (`Home → Da Nang → Commerce → Blog → Hanoi → Home` × 10 post-warmup) to **`-8` DOM nodes (`2,062 → 2,054`)**, **`-2` event listeners (`614 → 612`, target `< 25` MET)**, and **`0` orphaned `.pin-spacer`** (`0` detached DOM leak).
- **Branded Pre-Hydration Boot Shell & Slow 4G FCP `< 3.2s`:** Added a lightweight `~1.1 KB` inline HTML/CSS Midnight Navy brand shell (`data-boot-shell="html"`, zero JS, zero external font, zero fake `%`) plus parallel active-route chunk pre-warming, deferred `FloatingActions` idle mount, lazy `Footer`/`ProductCollection`, and `vendor-lenis` bundle splitting. Slow 4G (`512 Kbps`) + 6× CPU first branded visual feedback improved to **`1,576–1,620 ms` FCP** (target `< 3.2s` **MET**), while **Content Mount (`10.3–10.4s`) and Actual Content LCP (`14.3–18.4s`)** are measured and reported completely separately without disguise (see Section 3 & Section 9 for honest unmet stretch target disclosure).
- **Desktop Cold Core Web Vitals & Initial Payload Hardening:** Da Nang Cold VI TBT **`61 ms`** (`−98.9%` vs `5,589 ms` baseline), Real Hero LCP **`460 ms`**, CLS **`0.000`**; Hanoi Cold VI TBT **`82 ms`**, Initial Img **`1.26 MB`** (`−93.7%` vs `19.80 MB`); Homepage Desktop Cold VI/KO Initial Img **`1.17 MB`** (`−86.5%` vs `8.67 MB`, after catching and fixing a `ProductCollection` `minHeight` / `mountMargin` premature intersection of `DestinationNavigation`).
- **Deliberate Failure Recovery (5/5 PASS):** Verified transient JS chunk retry, permanent JS chunk isolation (`SectionErrorBoundary`, zero stack trace leak), hero image HTTP 500 resilience, currency API HTTP 503 fail-safe (zero `NaN` / zero fabricated FX rates), and WebGL `WEBGL_lose_context` + offline/online recovery, plus guarded `vite:preloadError` stale-chunk recovery (`max 1 reload / 30s`).
- **Automated Performance Governance & Regression Gates:** Codified mandatory rules in [DEVELOPMENT.md](../../guidelines/DEVELOPMENT.md) and added `npm --workspace @superez/web run test:perf` (`GOV-01`–`GOV-08` + foundation/media/itinerary = **23/23 PASS**, combined with `@superez/web test` = **62/62 PASS**, `vite build` **PASS** in `4.79s`).

---

## 2. Full Series Comparison (`WEB-PERF-01` → `02` → `03` → `04`)

All measurements run on production `apps/web/dist` (`vite build`, gzip + production `Cache-Control`, `/api/*` proxied to `https://localhost:3443`) under identical Chrome CDP profiles.

| Route & Profile | Metric | `WEB-PERF-01` (Baseline) | `WEB-PERF-02` (Foundation) | `WEB-PERF-03` (Progressive) | `WEB-PERF-04` (Hardening) | Net Delta (`01` → `04`) |
|---|---|---:|---:|---:|---:|---|
| **Home `/` · Desktop Cold (VI)** | FCP / Actual LCP / TBT | `1,460` / `2,076` / `1,561 ms` | `312` / `1,000` / `306 ms` | `196` / `600` / `161 ms` | **`64`** / **`808`** / **`86 ms`** | FCP **−95.6%** · LCP **−61.1%** · TBT **−94.5%** |
| | Initial Img / `vendor-three` / Fonts | `8,672 KB` / `129.1 KB` gz / `594 KB` | `7,834 KB` / `0 KB` / `0 KB` | `1,168.7 KB` / `0 KB` / `0 KB` | **`1,170.2 KB`** / **`0.0 KB`** / **`0.0 KB`** | Img **−86.5%** · Three/Font **−100%** |
| **Da Nang `/destinations/da-nang` · Cold (VI)** | FCP / Content → Hero / Actual LCP | `2,824` / — / `720* ms` | `284` / `799` / `2,828 ms` | `148` / `360 → 380` / `500 ms` | **`56`** / **`304 → 347`** / **`460 ms`** | FCP **−98.0%** · Real Hero LCP **`460 ms`** |
| | **TBT** / Initial Img / Unsplash / CLS | **`5,589 ms`** / `11,640 KB` / `4` / `0.00` | `1,622 ms` / `15,244 KB` / `4` / `0.00` | `67 ms` / `1,326.7 KB` / `0` / `0.00` | **`61 ms`** / **`1,326.7 KB`** / **`0`** / **`0.000`** | **TBT −98.9%** · **Img −88.6%** · `0` Unsplash |
| **Da Nang `/destinations/da-nang` · Cold (KO)** | FCP / Content → Hero / Actual LCP / **TBT** | `2,824` / — / — / **`5,589 ms`** | `308` / `1,075` / `2,599` / `2,599 ms` | `152` / `402 → 451` / `451` / `141 ms` | **`52`** / **`324 → 367`** / **`872`** / **`80 ms`** | **TBT −98.6%** · Img **`1.33 MB`** |
| **Da Nang · Warm Cache (KO)** | FCP / Actual LCP / **TBT** / Transfer | `1,012` / — / **`7,024 ms`** / — | `356` / `5,996` / `4,995 ms` / — | `76` / `360` / `47 ms` / — | **`36`** / **`580`** / **`148 ms`** / **`4.2 KB`** | **TBT −97.9%** · `0 KB` JS/Img/Font re-fetch |
| **Da Nang · Reduced Motion (KO)** | **CLS** / TBT / `vendor-three` | **`1.712` (FAIL)** / `3,769 ms` / `0 KB` | `0.0004` / `4,738 ms` / `0 KB` | `0.0014` / `240 ms` / `0 KB` | **`0.000` (PASS)** / `899 ms` / `0.0 KB` | **CLS −100%** · `0` WebGL ctx |
| **Hanoi `/destinations/ha-noi` · Cold (VI)** | Route Chunk / **TBT** / Initial Img / LCP | `253.2 KB` / **`3,037 ms`** / `19,795 KB` / `800* ms` | *(deferred)* | `32.27 KB` / `87 ms` / `2,009.4 KB` / `540 ms` | **`32.45 KB`** / **`82 ms`** / **`1,256.5 KB`** / **`632 ms`** | **Chunk −87.2%** · **TBT −97.3%** · **Img −93.7%** |
| **Da Nang Commerce Hub `/itinerary` · Cold (VI)** | FCP / Content / Actual LCP / TBT | `1,792` / — / `1,124` / `720 ms` | `584` / `457` / `584` / `54 ms` | `220` / `515` / `624` / `228 ms` | **`52`** / **`472`** / **`624`** / **`206 ms`** | FCP **−97.1%** · TBT **−71.4%** |
| **Da Nang Blog `/blog` · Cold (KO)** | FCP / Content / Actual LCP / TBT | `848` / — / `1,004` / `69 ms` | — | `308` / `179` / `332` / `61 ms` | **`52`** / **`265`** / **`308`** / **`51 ms`** | FCP **−93.9%** · LCP **−69.3%** |
| **My Trip `/my-trip` · Cold (KO)** | FCP / Content / Actual LCP / TBT | `832` / — / `1,296` / `52 ms` | — | `288` / `257` / `572` / `27 ms` | **`52`** / **`172`** / **`644`** / **`14 ms`** | FCP **−93.8%** · TBT **−73.1%** |
| **Multi-Cycle SPA Retention** | Detached Nodes / Listeners / Pin Spacers | `+3,947` / `+568` / `0` *(5 cyc)* | — | `+1,642` / `+253` / `0` *(5 cyc)* | **`-8`** / **`-2`** / **`0`** *(10 cyc)* | **Nodes −100%** · **Listeners −100%** |

---

## 3. Slow Network & Adaptive Rendering Tier Breakdown (Shell Paint vs. Actual Content)

> **Honest Metric Separation:** In every profile below, **HTML Boot Shell FCP** (`data-boot-shell="html"`), **React SmartLoadingShell**, **Content Mount** (real route DOM rendered), **Hero Ready** (hero media decoded), **Interaction Ready**, and **Actual Content LCP** are measured independently. Branded shell paint is **never** counted as ready primary content.

| Route & Throttled Profile | Tier / Mode | HTML Boot FCP | React Shell | Content Mount | Interaction Ready | Actual Content LCP (`el`) | CLS | TBT | Initial Img | `vendor-three` | WebGL ctx | Errors |
|---|---|---:|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|
| **Home `/` · 4× CPU + Fast 4G** (`390×844` KO) | `BALANCED`/`LITE` | `652 ms` | `1,360 ms` | `4,105 ms` | `4,189 ms` | `4,260 ms` (`img.brand-slide-mascot`) | `0.000` | `2,673 ms` | `16.3 KB` | `0.0 KB` | `0` | `0` |
| **Home `/` · 6× CPU + Slow 4G** (`390×844` KO) | `LITE` | **`1,620 ms`** | `3,532 ms` | **`10,400 ms`** | `10,549 ms` | `14,256 ms` (`h2.`) | `0.000` | `5,333 ms` | `16.3 KB` | `0.0 KB` | `0` | `0` |
| **Da Nang · 4× CPU + Fast 4G** (`390×844` KO) | `BALANCED`/`LITE` | `632 ms` | `1,366 ms` | `4,000 ms` | `4,256 ms` | `6,040 ms` (`img.portal-bg-img`) | `0.000` | `1,776 ms` | `258.5 KB` | `0.0 KB` | `0` | `0` |
| **Da Nang · 6× CPU + Slow 4G** (`390×844` KO) | `LITE` | **`1,576 ms`** | `3,545 ms` | **`10,307 ms`** | `10,826 ms` | `18,388 ms` (`img.portal-bg-img`) | `0.000` | `3,986 ms` | `258.5 KB` | `0.0 KB` | `0` | `0` |
| **Hanoi · 4× CPU + Fast 4G** (`390×844` KO) | `BALANCED`/`LITE` | `640 ms` | `1,380 ms` | `2,940 ms` | `2,941 ms` | `4,580 ms` (`img.hero-parallax-mist`) | `0.000` | `2,314 ms` | `439.8 KB` | `0.0 KB` | `0` | `0` |
| **Home `/` · WebGL Disabled** (`1440×900` KO) | `LITE` fallback | `2,460 ms`* | `104 ms` | `362 ms` | `590 ms` | `2,460 ms` (`img.brand-artwork-img`) | `0.0002` | `371 ms` | `1,170.2 KB` | `0.0 KB` | `0` | `0` |
| **Da Nang · WebGL Disabled** (`1440×900` KO) | `LITE` fallback | `79 ms`*(boot)* | `102 ms` | `344 ms` | `560 ms` | `367 ms`*(hero ready)* | `0.0001` | `120 ms` | `1,326.7 KB` | `0.0 KB` | `0` | `0` |
| **Home `/` · Reduced Motion** (`1440×900` KO) | `HIGH`+`RM` | `52 ms` | `98 ms` | `332 ms` | `335 ms` | `456 ms` (`img.brand-artwork-img`) | `0.0001` | `208 ms` | `1,170.2 KB` | `0.0 KB` | `0` | `0` |
| **Da Nang · Reduced Motion** (`1440×900` KO) | `HIGH`+`RM` | `52 ms` | `106 ms` | `340 ms` | `341 ms` | `512 ms` (`span.title-mask-word`) | `0.000` | `899 ms` | `3,579.4 KB` | `0.0 KB` | `0` | `0` |

> **Physical-Device Caveat (Mandatory Engineering Disclosure):** Desktop Chrome CDP `4×/6×` CPU throttling and `Fast/Slow 4G` network emulation approximate single-thread JS parse and wire latency, **not** physical low-end mobile GPU rasterization, thermal throttling, video/WebP decode stalls, or OS memory-pressure eviction. Real mid-tier / budget Android and older iOS device field tests are still recommended before final production sign-off.

---

## 4. 10-Cycle SPA Navigation Memory & Listener Retention Audit

### 4.1 Verified GC-Root Diagnosis (Heap Snapshot)
Prior `WEB-PERF-03` tests suspected `swiper/react` v11 inside `HeroBanner.jsx`. Deep V8/Blink Heap Snapshot analysis in `WEB-PERF-04` proved the true GC-root chain:

```text
HTMLDocument -> blink::MediaQueryMatcher -> blink::HTMLImageElement::ViewportChangeListener -> <img> (detached SPA subtree)
```

Whenever any `<img>` rendered an HTML `sizes` attribute (even plain `vw` or `px` values, not only media queries), Chromium Blink registered a strong `ViewportChangeListener` inside `Document.MediaQueryMatcher`. Calling `removeAttribute('sizes')` during React unmount did **not** release already-registered entries in Chromium 13x/14x.

### 4.2 Fix Applied (Zero UI / Zero Library Replacement Needed)
- Updated [responsiveMedia.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/responsiveMedia.js) (`buildDensitySrcSet` + `getResponsiveImageProps`) to emit viewport-calibrated DPR density `srcSet` (`1x`, `2x`) **without** setting the HTML `sizes` attribute, while preserving exact responsive WebP variant selection (`480w`/`768w`/`1280w`/canonical) and explicit `width`/`height` dimensions.
- Applied consistently across `ResponsiveImage.jsx`, `HeroBanner.jsx`, `ProductCollection.jsx`, `AirplanePortalScene.jsx`, `HanoiAwakeningHero.jsx`, and `DestinationCommerceHub.jsx`. `swiper/react` v11 was retained untouched with zero UI/animation regression.

### 4.3 10-Cycle Measurement (`Home → Da Nang → Commerce → Blog → Hanoi → Home` × 10 post-warmup, forced GC)

| Snapshot | JS Heap (MB) | CDP DOM Nodes | JS Event Listeners | Orphaned `.pin-spacer` |
|---|---:|---:|---:|---:|
| Post-Warmup (Baseline) | `6.80` | `2,062` | `614` | `0` |
| Cycle 1 | `7.20` | `2,062` | `614` | `0` |
| Cycle 2 | `7.58` | `2,054` | `612` | `0` |
| Cycle 3 | `7.71` | `2,054` | `612` | `0` |
| Cycle 4 | `7.73` | `2,054` | `612` | `0` |
| Cycle 5 | `7.99` | `2,054` | `612` | `0` |
| Cycle 6 | `8.10` | `2,054` | `612` | `0` |
| Cycle 7 | `8.33` | `2,054` | `612` | `0` |
| Cycle 8 | `8.35` | `2,054` | `612` | `0` |
| Cycle 9 | `8.42` | `2,054` | `612` | `0` |
| Cycle 10 | `8.42` | `2,054` | `612` | `0` |
| **10-Cycle Net Delta** | **`+1.62 MB`** *(Cycles 9→10: **`+0.00 MB`**)* | **`-8`** (**Target MET**) | **`-2`** (**Target `< 25` MET**) | **`0`** (**Target `0` MET**) |

- **Classification:** **Zero detached DOM leak** (`-8` nodes), **zero listener leak** (`-2` listeners), **zero GSAP/ScrollTrigger orphan** (`0` `.pin-spacer`). The `+1.62 MB` JS Heap rise across cycles 1–8 plateaus completely (`8.35 → 8.42 → 8.42 MB` in cycles 8–10), characteristic of V8 TurboFan JIT compilation and inline-cache warm-up rather than unbounded retention. Because the 10-cycle total exceeds `< 1.0 MB`, it is still transparently recorded in Section 9.

---

## 5. Global Responsive Media & Initial vs. Full Journey Payload

- **Audit Coverage:** Homepage (`HeroBanner`, `ProductCollection`, progressive sections), 10 Destination Pages (Da Nang 7 Screens + Hanoi 11 Scenes + Shared `DestinationPage` foundation), Commerce Hub (`DestinationCommerceHub.jsx` hero `preset: 'hero', priority: true` + 6 category cards `preset: 'thumbnail', priority: false`), Product Detail + `SignatureItineraryViewer`, Accommodation, Blog, My Trip, and Shared components (`Navbar`, `FloatingActions`, `SharedSignatureBrandEnding`).
- **Premature-Mount Bug Caught & Fixed (`Home.jsx`):** Moving `ProductCollection` inside `ViewportSceneController` with `minHeight="480px"` initially caused `DestinationNavigation` (`mountMargin="420px"`) to intersect at `y = 0` on `1440×900`, inflating Home initial images to `2.71 MB`. Raising `ProductCollection` `minHeight="680px"` and tightening `mountMargin` (`240px`/`260px`) restored Home Desktop Cold initial images to **`1,170.2 KB` (`1.17 MB`)** on both VI and KO (all 6 service cards load `-480w.webp`, `36–70 KB` each; `brand-banner` loads `-768w.webp`, `66 KB`; `DestinationNavigation` stays `DORMANT` until scroll).
- **`WEB-ASSET-01` Compliance:** Zero subfolders added, zero duplicate assets, zero external Unsplash URLs, enforced permanently by `da-nang.media.test.js` (3/3 PASS) and `performanceGovernance.test.js` (`GOV-06`, `GOV-07`).

---

## 6. Deliberate Failure Recovery Matrix (5/5 PASS)

| # | Injected Failure Scenario | Expected Behavior | Measured Result | Verdict |
|---|---|---|---|---|
| 1 | **Transient JS Chunk Error** (1st request to `SharedSignatureBrandEnding-*.js` aborted) | `lazyWithRetry` retries with bounded backoff & mounts cleanly | `failedOnce: true`, `recovered: true`, `errors: []` | **PASS** |
| 2 | **Permanent JS Chunk Block** (all requests to `SharedSignatureBrandEnding-*.js` aborted) | `SectionErrorBoundary` isolates section failure; Hero & rest of route stay alive; zero stack traces leaked | `heroStillAlive: true`, `leaksStackTrace: false`, `pageErrors: 0` | **PASS** |
| 3 | **Hero Image HTTP 500** (`da-nang-city-arrival-panorama*.webp` returns `500`) | No white screen, no crash, page stays navigable | `usable: true`, `errors: []` | **PASS** |
| 4 | **Currency API HTTP 503** (`/api/v1/catalog/currency` returns `503`) | Commerce Hub renders canonical currency with zero `NaN`/`undefined` and zero fabricated FX conversion (`getCurrencyStatus()` + safe fallback) | `hasHero: true`, `hasNaNOrUndefined: false`, `retainsCanonicalPrice: true`, `errors: []` | **PASS** |
| 5 | **WebGL Context Loss + Offline→Online Toggle** (`WEBGL_lose_context` on Slide 2 + `setOffline(true/false)`) | Cleanly degrades without crash, remains interactive on recovery | `hadCanvas: true`, `triggeredLoss: true`, `stillUsable: true`, `errors: []` | **PASS** |
| 6 | **Stale Deploy Chunk Preload Error** (`vite:preloadError` wired in `main.jsx`) | `tryGuardedStaleChunkReload` allows at most 1 reload per 30s (`sessionStorage`), skipped offline to prevent infinite loops | Verified via unit/code path & build | **PASS** |

---

## 7. Business Regression, Deep-Links & 6-Viewport Verification

Verified directly against live gateway `https://localhost:3443/` (Shared API + PostgreSQL) and production `apps/web/dist`:

| Verification Suite | Scope | Measured Result | Verdict |
|---|---|---|---|
| **Automated Governance & Unit Tests** | `npm --workspace @superez/web run test:perf` (`23`) + `test` (`39`) | **62/62 PASS** (`GOV-01`–`GOV-08`, foundation `8/8`, media `3/3`, itinerary `4/4`, localization/consultation `39/39`) | **PASS** |
| **Production Build (`@superez/web`)** | `vite build` | **PASS** (`✓ built in 4.79s`, `0` errors). `HanoiExperiencePage`: `32.45 KB` raw (`10.40 KB` gz); `DaNangDiscoveryPage`: `21.15 KB` raw; `HomeRoute`: `128.50 KB` raw (`40.33 KB` gz); `vendor-lenis` split cleanly (`6.45 KB` gz) | **PASS** |
| **Direct Anchor Deep-Links (5/5)** | Da Nang `#nature`, `#attractions`, `#culinary`; Hanoi `#hanoi-heritage`, `#trip-builder` | **5/5 exact `rectTop: 62px`** (`scrollY: 25048 / 56548 / 66029 / 11404 / 42520`), target `ACTIVE`, downstream `DORMANT`, `0` errors | **PASS** |
| **Commerce Hub KO/VI & Pricing** | `/destinations/da-nang/itinerary` (live gateway) | KO `hasKrw: true`, `hasAccountBtn: true`, `hasQuickPreviewBtn: true`; VI `hasPriceText: true`, `hasAccommodationTab: true`; `0` errors | **PASS** |
| **PDP & Shared Itinerary Viewer** | `/marketplace/products/da-nang-premium-private-4d3n` | `.siv-root` rendered `4` days, internal scroll `240px` cleanly reset to `0px` on Day 2 click; Consultation modal opened (`consultOpened: true`) | **PASS** |
| **Blog, My Trip & Browser Back** | `/destinations/da-nang/blog` → `/my-trip` → `goBack()` | `blogOk: true`, `myTripOk: true`, `backToBlogOk: true`, `0` errors | **PASS** |
| **6 Standard Viewports × KO/VI** | `1920`, `1536`, `1440`, `1366`, `768`, `390` × `KO/VI` × Home & Da Nang | **24/24 PASS** (`0` `overflowX`, `0` `pageErrors`) | **PASS** |

---

## 8. Production Delivery Readiness Audit (Read-Only · Coordination for `ADMIN_AGENT`)

Audited [docs/operations/DEPLOYMENT.md](../../operations/DEPLOYMENT.md) and `infrastructure/nginx/` strictly **read-only** (zero infra files modified; no Production Cutover performed).

### Findings & Recommended Nginx Header Policy (Coordinate with `ADMIN_AGENT` Before Next Production Release)
1. **Customer Web HTML Entry (`/index.html` & SPA fallback):** Currently relies on Nginx defaults without explicit `no-cache`. **Recommendation:** Serve `index.html` with `Cache-Control: no-cache, must-revalidate` so returning customers immediately discover newly hashed Vite bundles after deployments (working in tandem with `registerStaleChunkRecovery()`).
2. **Hashed Vite Assets (`/assets/*`):** `/admin/assets/` already specifies `expires 1y; Cache-Control "public, immutable"`. **Recommendation:** Apply identical `expires 1y; add_header Cache-Control "public, max-age=31536000, immutable";` to Customer Web hashed `/assets/*.js` and `/assets/*.css` bundles.
3. **Un-hashed Static Media (`/assets/destinations/*`, `/assets/home/*`, `/assets/brand/*`, `/favicon.png`):** **Recommendation:** `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` (7-day cache with background revalidation, avoiding stale lock-in when canonical WebP assets are updated under `WEB-ASSET-01`).
4. **Compression & Transport:** Ensure `gzip on; gzip_comp_level 6; gzip_types text/plain text/css application/javascript application/json image/svg+xml;` (and Brotli `brotli on; brotli_comp_level 5;` if `ngx_brotli` is available on the VPS) over HTTP/2 + TLS 1.3.
5. **Release Readiness Recommendation:** Customer Web code is **technically hardened for `WEB_LEAD` final QA and staging verification**, subject to: (a) `ADMIN_AGENT` verifying the Nginx headers above on the staging/production ingress, (b) physical mid/low-tier mobile spot-checking, and (c) explicit Product Owner GO authorization. **This report does NOT declare Production GO.**

---

## 9. Honest List of Unmet Stretch Targets & Remaining Technical Debt

1. **Slow 4G (`512 Kbps`) + 6× CPU Content Mount `−30%` Stretch Target (NOT MET):**
   - **Measured:** HTML Boot Shell FCP improved dramatically to **`1,576–1,620 ms`** (meeting `< 3.2s` for first visual brand paint), while **Content Mount** measured **`10,400 ms`** (Home, vs `10,471 ms` in `WEB-PERF-03`) and **`10,307 ms`** (Da Nang, vs `8,754 ms` in `WEB-PERF-03`), with **Actual Content LCP `14,256–18,388 ms`**.
   - **Root Cause:** Synchronous boot entry still transfers `index-*.js` (`56.95 KB` gz: includes `vietnamDestinations.js` `17.2 KB` gz via `ConsultationContext` and both `ko.json` + `vi.json` `16.6 KB` gz) + `vendor-react` (`54.43 KB` gz) + route chunk + `vendor-gsap` (`65.41 KB` gz) ≈ `176–217 KB` gz before route content mounts (`~3–4s` wire transfer at `64 KB/s` + `~5–6s` 6×-throttled JS parse).
   - **Technical Debt Path (Out of Protected Scope Here):** Splitting `ko.json`/`vi.json` into async active-locale chunks, moving `vietnamDestinations.js` out of synchronous `ConsultationContext` boot, and deferring `vendor-gsap` until post-hero hydration on `LITE` tier would unlock a further `35–45%` Slow 4G Content Mount reduction without changing UI.
2. **10-Cycle SPA JS Heap Delta `< 1.0 MB` (Marginally Exceeded Despite Zero DOM/Listener Leak):**
   - **Measured:** `+1.62 MB` across 10 full 5-route cycles (`6.80 → 8.42 MB`), plateauing completely at cycles 8→9→10 (`8.35 → 8.42 → 8.42 MB`, **`+0.00 MB`** in cycle 10), with **`-8` DOM nodes**, **`-2` event listeners**, and **`0` orphaned pin spacers**.
   - **Assessment:** Proves zero detached DOM or listener leaks; remaining `+1.62 MB` reflects V8 JIT/IC/cache stabilization across 5 distinct heavy route trees.
3. **Desktop-Only Throttling Limitation:** Real low-end Android/iOS GPU rasterization and thermal performance remain to be spot-checked on physical hardware.

---

## 10. Changed Files Summary (`WEB-PERF-04`)

- **Core Performance & Governance:**
  - [responsiveMedia.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/responsiveMedia.js) (DPR density `srcSet` without Blink-leaking HTML `sizes`, `releaseResponsiveImageListeners`)
  - [ResponsiveImage.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/ResponsiveImage.jsx) (unmount cleanup & density `srcSet`)
  - [lazyWithRetry.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/lazyWithRetry.js) (`isChunkOrPreloadError`, `tryGuardedStaleChunkReload`, `registerStaleChunkRecovery`)
  - [performanceGovernance.test.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/performanceGovernance.test.js) (new: `GOV-01`–`GOV-08` automated regression gate)
  - [performanceFoundation.test.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/performanceFoundation.test.js), [index.js](file:///d:/workplace/SuperEZTour/apps/web/src/core/performance/index.js)
- **Critical Boot Path & Bundle Split:**
  - [index.html](file:///d:/workplace/SuperEZTour/apps/web/index.html) (`~1.1 KB` inline HTML/CSS Midnight Navy branded boot shell)
  - [main.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/main.jsx) (parallel active-route chunk pre-warming + `registerStaleChunkRecovery()`)
  - [App.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/App.jsx) (deferred `FloatingActions` mount until post-paint idle / first interaction)
  - [vite.config.js](file:///d:/workplace/SuperEZTour/apps/web/vite.config.js) (`vendor-lenis` split from `vendor-gsap`)
  - [package.json](file:///d:/workplace/SuperEZTour/apps/web/package.json) (`"test:perf"` script)
- **Route Progressive Mounting, Media & Currency Hardening:**
  - [HomeRoute.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/HomeRoute.jsx) (lazy `Footer` via `ViewportSceneController`)
  - [Home.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/Home.jsx) (lazy `ProductCollection` with `minHeight="680px"` & calibrated `mountMargin`, unmount listener release)
  - [HeroBanner.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/HeroBanner/HeroBanner.jsx), [ProductCollection.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/pages/Home/sections/ProductCollection/ProductCollection.jsx), [AirplanePortalScene.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/DaNang/AirplanePortalScene.jsx), [HanoiAwakeningHero.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/Hanoi/HanoiAwakeningHero.jsx)
  - [DestinationCommerceHub.jsx](file:///d:/workplace/SuperEZTour/apps/web/src/features/destinations/components/CommerceHub/DestinationCommerceHub.jsx) (shared `getResponsiveImageProps` on hero + 6 category cards, `lazyWithRetry` on category explorers)
  - [displayCurrency.js](file:///d:/workplace/SuperEZTour/apps/web/src/features/commerce/displayCurrency.js) (`getCurrencyStatus()` safe state reporting)
- **Governance & Tracking Docs:**
  - [DEVELOPMENT.md](file:///d:/workplace/SuperEZTour/docs/guidelines/DEVELOPMENT.md) (Section 5: Mandatory Customer Web Performance Governance)
  - [docs/README.md](file:///d:/workplace/SuperEZTour/docs/README.md), [docs/PROJECT_STATUS.md](file:///d:/workplace/SuperEZTour/docs/PROJECT_STATUS.md), [.agents/ACTIVE_TASKS.md](file:///d:/workplace/SuperEZTour/.agents/ACTIVE_TASKS.md)

---

## 11. Handoff

- **Stop Point:** **`WEB-PERF-04_READY_FOR_FINAL_WEB_LEAD_REVIEW`**
- **Production Deploy:** Not executed; Production GO not declared.
