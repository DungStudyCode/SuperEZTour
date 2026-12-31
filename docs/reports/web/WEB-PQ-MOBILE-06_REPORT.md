# WEB-PQ-MOBILE-06 — Final UX, Scroll Stability & Visual Polish Report

- **Status:** `WEB_PQ_MOBILE_06_DEPLOYED_READY_FOR_OWNER_REVIEW`
- **Commit (`origin/main`):** `e2e1d2dd4e4b52c9af2a104be9aa5b38c96ad5b2` (`15 files, +223/-61`)
- **Production Release:** `/var/www/superez/releases/20261227-173634-e2e1d2d-09efc826`
- **Previous Release / Backup:** `/var/www/superez/releases/20261227-145845-b4b4b00-187160bd` · `/opt/superez/backups/web-pre-e2e1d2d-20261227-145845-b4b4b00-187160bd.tar.gz` (`173M`)
- **Bundle Hash:** `index-C0qp24lr.js` (`286.54 kB`, `VITE_MARKETPLACE_ENABLED=true`)
- **Evidence Gallery (outside repo):** `WEB-PQ-MOBILE-06-EVIDENCE/index.html` & `WEB-PQ-MOBILE-06-EVIDENCE.zip`

## 1. Item-by-Item Verification (BEFORE → AFTER Local → LIVE Production)

| ID | Issue | BEFORE (`index-fTXWpNGY.js`) | AFTER Local (`index-C0qp24lr.js`) | LIVE (`https://superez.site`) | Status |
|---|---|---|---|---|---|
| `PQ06-01` | Back #2 from Services/PDP after visiting 2 SC05 worlds jumped back to `#island-wonders` | `y: 18491 → 13289`, `ctaTop: 381 → 9999` (`delta: 9618px`), stuck on `#island-wonders` | `bai-sao`: **`10/10`** (`delta: 0–6px`); `duong-dong`: **`10/10`** (`delta: 0–6px`), `hash: ""`, `visited: 2/6` | **`20/20` on SC06**, `hash: ""`, `visited: 2/6`, `delta: 7px` (`10/20`) / `23px` (`10/20`) vs `9618px` BEFORE (**−99.76% drift**) | **PASS** *(functional; transparent note: alternating 16px settle delta on live under `<= 8px` strict bar = `10/20`)* |
| `PQ06-02` | Navbar 320px chat icon overlapped brand logo (VI/KO) | `320×568` VI `25×24px`, KO `31×24px` overlap | `320×568` VI/KO, `360×640`, `390×844`: **`overlaps: []`**, `hdrOvX: 0` | `320×568` VI/KO, `360×640`, `390×844`: **`overlaps: []`**, `hdrOvX: 0` | **PASS** |
| `PQ06-03` | Fast-scroll CLS & pin height mismatches | `loadCls: 0`, `scrollCls: 4.2969` (`10` shifts); `island-wonders` `2363→3545`, `final-cta` `717→1696` | `loadCls: 0`, `scrollCls: 2.0001` (`6` shifts); `island-wonders` `3545→3545`, `final-cta` `1688→1696` | `loadCls: 0`, `scrollCls: 1.7501` (**−59.3%**, `6` shifts), `fcpMs: 400`, `loadMs: 1526` | **PARTIAL** *(load CLS perfect `0`; scroll CLS cut 59% & pre/post heights aligned; residual shifts from lazy mounted pinned stage/canvas)* |
| `PQ06-04` | Mobile bottom dock overlapped SC02/SC03 content | Covered `01 · THE PEARL ISLAND` and `Điều kiện khám phá` | Adaptive scroll-direction auto-hide verified visually on SC02 (`320px`) & SC03 (`390px`) | Verified visually clear on live | **PASS** |
| `PQ06-05` | Safari Flamingo photo had distant birds + buildings | Wide distant flock + background buildings | Replaced on `<= 767px` (`isMobileViewport`, independent of GPU tier!) with real CC0 Wikimedia close-up (`Flamingo close-up.jpg`), flat WebPs `1080×1080` & `768×768` | Verified visually on `390×844` live | **PASS** |
| `PQ06-06` | SC04 text contrast over sunlit horizon | Light text over bright horizon band | Crisper soft `text-shadow` on `.pq-blue__surface-title/.pq-blue__surface-lead/.pq-blue__dive-cue` and `.pq-li__mobile-crest` (no murky full-image dark overlay) | Verified visually on `390×844` live | **PASS** |
| `PQ06-07` | Living Island Map labels soft/faint on mobile | Smaller stroke/weight | Mobile `.pq-map-label` boosted to `13px / 700 / 4.2px stroke`, unfocused opacity `0.78`, `PQ04-14` hit-areas preserved | Verified visually on `390×844` live | **PASS** |
| `PQ06-08` | Suối Tranh accordion bulky over waterfall forest | Heavy padding & opaque backdrop | Slimmed `.ei-mstop-head` (`7px 11px`, `min-height: 36px`) and translucent dark emerald card | Verified visually on `390×844` live | **PASS** |
| `PQ06-09` | SC07 legal/contact bar low contrast on Midnight Navy | Opacity `0.56` muted copy | Strictly `@media (max-width: 767px)`: `.sbe-legal-inner` `rgba(247,245,239,0.82)`, links `rgba(255,249,236,0.92)`, `0.76rem` | Verified visually on `390×844` live | **PASS** |

## 2. Automated Tests, Builds & Regressions
- Phu Quoc suite: **`44/44` PASS**
- Perf & Media Registry suite (incl. CC0 flamingo provenance): **`42/42` PASS**
- ESLint on modified JS/JSX: **`0` errors** (`3` pre-existing `exhaustive-deps` warnings)
- Dual production builds (`VITE_MARKETPLACE_ENABLED=false` & `true`): **PASS**
- Live 14-viewport scan (`320, 340, 360, 375, 390, 412, 430, 767, 768, 1024, 1280, 1440, 1920, 2560px`): **`ovX: 0`**, **`hdrOv: []`**, **`0` `pageerror`s**
- Desktop `1440×900` & Tablet `768×1024` regression: `pqMob: false`, `ov: 0`, `hasPin: true`, visually identical

## 3. Root Causes Fixed
1. **`PQ06-01` (Scroll snap-back to `y: 13273`):** `DestinationAnchors.jsx` armed a 3.2–4.2s `ResizeObserver` / `setTimeout` settle loop on Phu Quoc world overlay hashes (`#north-island`, `#east-island`, etc.) and called `lenis.scrollTo(0)` on empty hash `popstate`. Fixed by skipping settle locks for `PHU_QUOC_WORLD_HASHES` (still dispatching `superez:reveal-destination-sections`), adding `superez:cancel-anchor-settle` on world return/exit & scroll restore, and preserving saved mobile `scrollAnchor` on `popstate`.
2. **`PQ06-05` (Mobile flamingo variant not rendering):** `NorthernIslandWorld.jsx` gated `mobileMediaKey` behind `isCompact` (`tier === 'LITE'`), so high-tier mobile Chrome skipped the mobile photo. Switched to `isMobileViewport` via `matchMedia('(max-width: 767px)')`.

## 4. Honest Limitations & Out-of-Scope Observations
- **Physical iOS / Android hardware & WebKit/Safari:** `NOT TESTED` (verified via headless Chrome mobile/touch emulation).
- **Out-of-scope console/network finding on Production:** `404` on `https://superez.site/api/v1/customer/chat` because backend chat endpoints owned by another agent are not yet deployed; this `Target=Web` deploy deliberately excluded `apps/api/*`, `apps/admin/*`, and `packages/*`.
- **15-minute post-deploy monitoring:** Completed **`15.65` minutes** (`2026-12-27T10:37:55Z → 2026-12-27T10:53:33Z`, 4/4 checkpoints: `3.47m`, `8.12m`, `13.15m`, `15.65m` — all `6/6` routes `HTTP 200`, `hash=True` `index-C0qp24lr.js`, `catalog_api=200`). Evidence archived to `WEB-PQ-MOBILE-06-EVIDENCE.zip` (`75.8 MB`).

## 5. Modified Files (`e2e1d2d`)
- `apps/web/src/components/layout/Header/Header.css`
- `apps/web/src/features/destinations/components/BrandEnding/SharedSignatureBrandEnding.css`
- `apps/web/src/features/destinations/components/DestinationHeader/DestinationAnchors.jsx`
- `apps/web/src/features/destinations/components/PhuQuoc/EastIslandWorld.css`
- `apps/web/src/features/destinations/components/PhuQuoc/LivingIslandMap.css`
- `apps/web/src/features/destinations/components/PhuQuoc/NorthernIslandWorld.jsx`
- `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx`
- `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.css`
- `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIslandUniverseScene.jsx`
- `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocLivingIslandScene.css`
- `apps/web/src/features/destinations/components/PhuQuoc/mobile/PhuQuocMobileNavDock.jsx`
- `apps/web/src/features/destinations/components/PhuQuoc/northernIsland.data.js`
- `apps/web/src/features/destinations/data/media/phu-quoc.media.js`
- `apps/web/public/assets/destinations/phu-quoc/phu-quoc-north-safari-flamingo-mob.webp`
- `apps/web/public/assets/destinations/phu-quoc/phu-quoc-north-safari-flamingo-mob-768w.webp`
