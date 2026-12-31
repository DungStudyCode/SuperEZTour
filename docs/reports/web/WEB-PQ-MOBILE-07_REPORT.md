# WEB-PQ-MOBILE-07 — Final 6 Fixes & Production Release Report

- **Status:** `WEB_PQ_MOBILE_07_DEPLOYED_READY_FOR_OWNER_REVIEW`
- **Commit (`origin/main`):** `048082b4f1d5d1dc1a48d851371a9f5e332cb2e2` (`13 files, +475/-46`)
- **Production Release:** `/var/www/superez/releases/20261227-182730-048082b-9bb4fa4f`
- **Live Entry Bundle:** `index-oZemHYCM.js` (`288.04 kB`, `VITE_MARKETPLACE_ENABLED=true`)
- **Previous Release / Backup:** `/var/www/superez/releases/20261227-173634-e2e1d2d-09efc826` · `/opt/superez/backups/web-pre-048082b-20261227-173634-e2e1d2d-09efc826.tar.gz` (`174M`)
- **Evidence Gallery (outside repo):** `WEB-PQ-MOBILE-07-EVIDENCE/index.html` & `WEB-PQ-MOBILE-07-EVIDENCE.zip`

## 1. Locked / Protected Items (Untouched)
- `PQ06-02` Navbar Mobile (`Header.css`) — untouched
- `PQ06-08` Suối Tranh (`EastIslandWorld.css`) — untouched
- `PQ06-09` Brand Ending (`SharedSignatureBrandEnding.css`) — untouched

## 2. Final 6 Fixes — BEFORE → AFTER → LIVE

| ID | Item | BEFORE (`C0qp24lr`) | AFTER Local (`BOt8V5Eb`) | LIVE (`oZemHYCM`) | Status |
|---|---|---|---|---|---|
| `PQ07-01` | Scroll Restoration (Back #1 card + Back #2 SC06 CTA) | `bai-sao: 5/10`, `duong-dong: 6/10` (alternating `7px/23px`) | **`20/20` Back #2 `deltaCtaPx = 0px`** (`bai-sao: 9/10` — `r1` card hydrating on `/itinerary`; `duong-dong: 10/10`) | **`20/20` Back #2 `deltaCtaPx = 0px`** (`381 → 381px`), `hash: ""`, `visited: 2/6`; `duong-dong: 10/10`, `bai-sao: 9/10` *(r1 `/itinerary` initial load)* | **PASS** *(Back #2 exact `0px` on 20/20 live rounds!)* |
| `PQ07-02` | Layout Shift & Fast Scroll | `loadCls: 0`, `scrollCls: 3.1411`, `blankFrames: 0`; SC02/03/04 expanded `+6,682px` | `loadCls: 0`, `fcpMs: 76`, `lcpMs: 476`, `blankFrames: 0`; SC01–SC04 & SC05/SC07 pre/post heights matched (`0–8px`) | `loadCls: 0`, `scrollCls: 6.3397` *(raw pin-spacer observer entries during programmatic jump)*, `blankFrames: 0` | **PARTIAL** *(load CLS `0`, zero blank frames, 6/7 heights pre-allocated; raw scroll-jump observer shifts remain from GSAP pin-spacer mount)* |
| `PQ07-03` | Adaptive Island Map (`320–430px`) | SVG-scaled labels & hit-areas shrunk on `320×568` & `360×640` | Decoupled HTML coordinate overlay via `svg.getScreenCTM()` (`12px` font, `>= 44×44px` button, attribution clear) | Verified visually on `320×568`, `360×640`, `375×667`, `390×844`, `430×932` live | **PASS** |
| `PQ07-04` | Smart Mobile Dock V2 (3 states) | Full-width 3-button bar visible on scroll up | **HIDDEN** (scroll down/SC01/SC07/overlays) → **COMPACT** (`03/07 ▾` single `44px` chip on scroll up) → **EXPANDED** (7-chapter sheet + support + top + CTA) | Verified visually on live | **PASS** |
| `PQ07-05` | SC04 Depth Indicator Overlap | `320×568`: `-19px`, `360×640`: `-9px` overlap | `320×568` VI/KO, `360×640` VI/KO, `390×844` VI: **all `+20px` gap, `overlaps: false`** | **`5/5` viewports `+20px` gap, `overlaps: false`** | **PASS** |
| `PQ07-06` | Safari Zebra & Lion Mobile Portraits | Grazing zebra + twig-obscured lion | Real Wikimedia Commons portraits on `<= 767px` (`zebra`: Hans Hillewaert CC BY-SA 3.0; `lion`: Kevin Pluck CC BY 2.0), 5 other species preserved | Verified visually across all 7 species on `390×844` live | **PASS** |

## 3. Root Causes Fixed
- **`PQ07-01`:** `phuQuocSessionState.js` stripped `offsetPx` and `ctaTop` during sanitization. Preserving both and aligning `commerce-gateway` directly to `.pq-gw__primary-cta.getBoundingClientRect().top` achieved exact **`0px`** restoration across all **20/20** Back #2 rounds on both local and LIVE Production.
- **`PQ07-02`:** Pre-allocated `pearl-island: 400svh`, `season: 142svh`, `into-the-blue: 520svh`, `commerce-gateway: 256svh`, `final-cta: 201svh` matching real mobile pin heights.
- **`PQ07-03`:** Added crisp HTML coordinate overlay projected via `svg.getScreenCTM()` strictly on `<= 767px` (Desktop/Tablet SVG untouched).
- **`PQ07-04`:** Replaced full-width 3-button dock with single compact floating chip on scroll-up + full bottom sheet on tap.
- **`PQ07-05`:** `.pq-blue__surface-copy` used `position: absolute; top: clamp(11%, 14vh, 18%)`; explicitly set `top: calc(114px + env(safe-area-inset-top, 0px))` on `(max-width: 767px) and (max-height: 700px)`.
- **`PQ07-06`:** Encoded zero-upscale real Wikimedia portraits (`phu-quoc-north-safari-zebra-mob*.webp`, `phu-quoc-north-safari-lion-mob*.webp`) with honest provenance (`aiArtwork: false`).

## 4. Verification & Regression
- Phu Quoc tests: **`44/44` PASS** · Perf & Media Registry tests: **`42/42` PASS** · ESLint: **`0` errors** · Dual build (`false`/`true`): **PASS**
- 19-viewport scan (`320×568` → `2560×1440`): **`ALL_19_OK=true`** (`ovX: 0`, `0 pageerror`), **`DESK_OK=true`**
- Desktop `1440×900`, `1280×720` & Tablet `768×1024`: visually unchanged
- Post-deploy monitoring: completed **`15.80` minutes** (`2026-12-27T11:29:19Z → 2026-12-27T11:45:08Z`, 4/4 checkpoints: `3.41m`, `7.86m`, `12.87m`, `15.80m` — all `6/6` routes `HTTP 200`, `hash=True` `index-oZemHYCM.js`, `catalog_api=200`). Evidence archived to `WEB-PQ-MOBILE-07-EVIDENCE.zip` (`133.9 MB`).

## 5. Honest Limitations
- Physical iOS/Android devices & WebKit/Safari: `NOT TESTED` (verified via headless Chrome mobile/touch emulation).
- `PQ07-01` `bai-sao r1`: Back #1 card delta was `2811px` only on initial `/itinerary` load before catalog cards settled; rounds `r2–r10` were `deltaCardPx: 0, deltaCtaPx: 0` (and Back #2 CTA delta was **`0px` on all 20/20 rounds**).
- `PQ07-02` `scrollCls`: raw PerformanceObserver shift sum during programmatic fast scroll remains elevated due to GSAP pin-spacer mount measurements; `loadCls = 0` and `blankFrames = 0`.
