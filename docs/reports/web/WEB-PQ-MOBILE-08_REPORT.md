# WEB-PQ-MOBILE-08 — Final Scroll Stability & Navigation Fix Report

- **Date:** 2026-12-28
- **Scope:** Mobile Phú Quốc (`<= 767px`) & direct two-level Back restoration (`/destinations/phu-quoc` ↔ `/destinations/phu-quoc/itinerary` ↔ `/marketplace/products/:slug`)
- **Production URL:** https://superez.site/destinations/phu-quoc
- **Release Commits (`origin/main`):**
  - `3fa32ee` (integrated base fixes in `PhuQuocIntoTheBlueScene.jsx`, `PhuQuocDiscoveryPage.jsx`, `LivingIslandMap.jsx`, `LivingIslandMap.css`, `PhuQuocMobileNavDock.jsx`, `DestinationPage.jsx`, `DestinationCommerceHub.jsx`)
  - `31d7f670f046f46c1c814c6d6ba64caf51f5dd17` (mobile itinerary history single-owner coordination & bounded missing-card retry)
  - **`91ec4ce81812860b97259090c73c46832b05fe25`** (mobile map onboarding hint pill clearance strictly inside `@media (max-width: 767px)`)
- **LIVE Production Release:** `/var/www/superez/releases/20261228-160418-91ec4ce-4134e891`
- **Entry Bundle:** `index-B2b4aqg_.js` (`292.08 kB`)
- **Rollback Release:** `/var/www/superez/releases/20261228-155145-31d7f67-db3be92c`
- **ViVu Health:** Before `HTTP 200` / After `HTTP 200`
- **Evidence Gallery (outside repo):** `WEB-PQ-MOBILE-08-EVIDENCE/index.html` & `WEB-PQ-MOBILE-08-EVIDENCE.zip`

## 1. Item Status Summary

| ID | Requirement | BEFORE (`048082b`) | AFTER Local (`31d7f67`) | LIVE Prod (`91ec4ce`) | Status |
|---|---|---|---|---|---|
| **PQ08-01** | Scroll continuity, fast reverse `INTO THE BLUE`, resize SC05, CWV CLS vs raw shifts, FPS | CLS `0`, `bothVisible: false`, resize `15101→15101`, `26.8 fps`, `p95: 200.1ms`, `11` long tasks (`max 252ms`), `rawShiftSum: 4.116` (`7` shifts) | CLS `0`, `bothVisible: false`, resize `15085→15085`, `27.9 fps`, `p95: 195.5ms`, `12` long tasks (`max 462ms`), `rawShiftSum: 4.0554` (`7` shifts) | CLS **`0`**, FCP `988ms`, `bothVisible: false`, resize **`15085→15085`**, **`37.9 fps`** (+41%), **`p95: 100.1ms`** (2× smoother), **`7` long tasks (`max 87ms`)**, `rawShiftSum: 5.0234` (`8` shifts) | **PARTIAL** (CWV `loadCls = 0`, visual/FPS/SC04/resize all strong; raw pin-spacer scroll shift sum separated & remains non-zero during synthetic instant scroll) |
| **PQ08-02** | Two-level Back restoration (50 rounds: 20× Bãi Sao + 20× Dương Đông + 10× Other, `delta ≤ 8px`) | Quick baseline: B1 `4/5` (`max 2811px`), B2 `5/5` (`max 0px`) | B1 `48/50` (`max 2375px`), B2 `49/50` (`max 237px`) *(2 misses traced to test script reading `cardTop` before auto-scroll)* | **B2: `50/50 PASS` (`maxD2 = 0px`, `hash=''`, `visited=2`)** · **B1: `48/50`** (`48/48` non-rate-limited rounds **`d1 = 0px`**; `bai-sao #2` & `#3` hit **HTTP `429`** from Production API sliding-window rate limit, `rateLimit429 = 2`) | **PARTIAL** (`Back #2`: **50/50 PASS at 0px**; `Back #1`: **48/48 PASS at 0px** when API responds 200, 2 rounds throttled by Production HTTP `429`) |
| **PQ08-03** | Small mobile map hit-targets (`320×568` VI/KO, `360×640` VI, `390×844` VI — `>= 44×44px`, font `>= 12px`, `0` collisions) + onboarding hint clearance | `320×568` VI: **6 collisions** · `320×568` KO: **6 collisions** · `360×640` VI: **2 collisions** · `390×844` VI: `0` | **0 collisions** on all 4 viewports (`minHitH=44`, `minHitW=88–96`); caught `.pq-onboarding-pill` overlap on `390×844` (`SC05_AFTER_RESIZE_LIVE`) and fixed in `91ec4ce` | **0 collisions** on all 4 viewports (`minHitH=44`, `minHitW=88–96`). Hint pill clearance verified live: `360×740` (`+12px` / `+16px`), `390×844` (`+12px` / `+32px`), `412×915` (`+12px` / `+44px`). | **PASS** |
| **PQ08-04** | Smart Mobile Dock idle auto-hide (`SC03 320×568`) | `dockOnScrollUp: true`, `dockAfterIdle: true` (stayed visible forever) | `dockOnScrollUp: true`, `dockAfterIdle: false` | `dockOnScrollUp: true`, **`dockAfterIdle: false`** | **PASS** |

## 2. Files Changed (Scoped Strictly to Phú Quốc Mobile & Direct Restoration)

1. `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.jsx` (`3fa32ee`) — instant phase visibility gates in `syncDepthUI(p)` & `scrub: isCompact ? 0.3 : 0.7`.
2. `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx` (`3fa32ee`) — `ScrollTrigger.config({ ignoreMobileResize: true })`, `navigationType === 'POP'` guard, exact `ctaTop` capture, extended lookahead/mount margins.
3. `apps/web/src/features/destinations/DestinationPage.jsx` (`31d7f67`) — include `/destinations/phu-quoc/itinerary` in `isPqMobileManaged` so single-owner restoration never fights `DestinationCommerceHub`.
4. `apps/web/src/features/destinations/components/CommerceHub/DestinationCommerceHub.jsx` (`31d7f67`) — `POP`-only card-anchored restoration (`superez_pq_itinerary_anchor_v1`), bounded retry, clears stale anchor on `PUSH`.
5. `apps/web/src/features/destinations/components/PhuQuoc/LivingIslandMap.jsx` (`3fa32ee`) — 2-pass strict vertical pitch solver (`minPitch = 49px`) + SVG geo leader lines back to true island anchors.
6. `apps/web/src/features/destinations/components/PhuQuoc/LivingIslandMap.css` (`3fa32ee` + `91ec4ce`) — horizontal top-right mobile zoom controls clear of right-lane pins + `.pq-onboarding-pill` placed at `top: 6px; padding: 5px 11px; font-size: 10.5px; z-index: 10;` strictly inside `@media (max-width: 767px)`.
7. `apps/web/src/features/destinations/components/PhuQuoc/mobile/PhuQuocMobileNavDock.jsx` (`3fa32ee`) — `1450ms` reading-idle auto-hide, preserved on `sheetOpen || focusActive`, closes sheet on `Escape`.

## 3. Regressions & Unrelated Notes

- **Locked Scope Preserved:** Desktop `1440×900` (`pqMob: false, ovX: 0`), Tablet `768×1024` (`pqMob: false, ovX: 0`), and `19/19` viewports (`320×568` → `2560×1440`, captured on `31d7f67`) all `ovX: 0, pageErrs: 0`.
- **Dual Builds:** `VITE_MARKETPLACE_ENABLED=false` (`11.31s`) and `VITE_MARKETPLACE_ENABLED=true` (`10.59s`) both PASS on `91ec4ce`.
- **Unrelated Live API Observations (out of scope, not modified):**
  - Production `/api/v1/catalog/products?destination=phu-quoc&privateTourPlacement=destination&limit=50` enforces an IP sliding-window **HTTP `429`** limit (~30 rapid Back/Forward cycles/min in automated stress testing). Normal human browsing is unaffected.
  - During diagnostic network capture, `/api/v1/customer/session` returned `401` (expected signed-out guest) and `/api/v1/customer/chat` returned `500` (3× — backend chat service, untouched).
- **Working Tree Hygiene:** Unrelated dirty files left untouched (`apps/web/src/main.jsx`, `apps/web/src/pages/Marketplace/Marketplace.jsx`, `apps/web/src/pages/Marketplace/Marketplace.css`, `.agents/ACTIVE_TASKS.md`). Deploy used `-Target Web -WebRevision 91ec4ce81812860b97259090c73c46832b05fe25`.

## 4. Explicit Limitations (`NOT TESTED`)

- Physical iOS Safari & physical Android Chrome devices: **NOT TESTED** (verified in headless Desktop Chrome mobile emulation with touch enabled).
- WebKit / Safari rendering engine: **NOT TESTED**.
- `rawShiftSum` during synthetic instant scroll jumps (`5.0234`, `8` shifts) is distinct from CWV page-load `CLS = 0` and reflects GSAP pin-spacer mount geometry during rapid jumps.

## 5. Post-Deploy Health Monitoring

- **Window:** `>= 15.0 min` elapsed from initial `WEB-PQ-MOBILE-08` live deploy (`2026-12-28T08:54:41Z` → final check after `2026-12-28T09:10:12Z`).
- Full log recorded inside `WEB-PQ-MOBILE-08-EVIDENCE/monitor_15m.log` (6/6 customer routes `HTTP 200`, matching live bundle hash, `catalog_api=200` using the exact `/api/v1/catalog/products?...` endpoint; CHECK 2 used an unrouted `/api/public/catalog` probe returning 404 before switching to the verified endpoint in CHECK 3–5).
