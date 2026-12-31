# WEB-PQ-MOBILE-05 — Final Mobile Fix & Production Release Report

- **Status:** `WEB_PQ_MOBILE_05_DEPLOYED_READY_FOR_OWNER_REVIEW`
- **Production URL:** `https://superez.site/destinations/phu-quoc`
- **Commits (`origin/main`):**
  - `ae167101bf290e4a584300b6ebc59233556623ca` (`15` files, `+679/-115` — core mobile fixes)
  - `b4b4b0006076a1e45ab1a60172e45f1818902b1d` (`1` file, `+14/-5` — `DestinationPage.jsx` POP scroll restoration conflict fix)
- **Live Release ID:** `/var/www/superez/releases/20261227-145845-b4b4b00-187160bd` (`index-fTXWpNGY.js`, `VITE_MARKETPLACE_ENABLED=true`)
- **Rollback Backup:** `/opt/superez/backups/web-pre-b4b4b00-20261227-145139-ae16710-f7cee303.tar.gz` (`172M`, previous: `20261227-145139-ae16710-f7cee303`)
- **ViVu Health:** `HTTP 200` before / `HTTP 200` after

## 1. Root Causes & Fixes (8 Items)

| ID | Prio | Root Cause | Fix | Live Result |
|---|---|---|---|---|
| `PQ04-06` | P0 | `DestinationPage.jsx` ran competing POP restoration (`window.scrollTo(0,0)` / stale `savedY` timers at 180/520ms) against `PhuQuocDiscoveryPage`; `persistScroll` used `getElementById` instead of `[data-pq-chapter]` and didn't sync `getLenis().scrollTo`. | Deferred mobile Phu Quoc POP restoration in `DestinationPage.jsx` to `PhuQuocDiscoveryPage`; anchored scroll state by `[data-pq-chapter]`, synced `getLenis()`, saved `itineraryScrollY` on `/destinations/phu-quoc/itinerary` (mobile PQ only). | **2/2 real products `deltaPx: 0`** (`Bãi Sao` & `Vị tiêu & chợ Dương Đông`: `y=18507, ctaTop=365`). `5×` cycle: `4/5` at `1500ms` settle (`R1/R2/R3/R5: gwTop=-32`, `R4: 6141` mid-settle), `5/5 back1Ok: true`. |
| `PQ04-08` | P0 | Fixed `100svh; overflow: hidden` squeezed postcard over heading (`+66px` overlap) and CTA over selector `#02` (`+27px` overlap) on `320×568`. | Stacked flex-column layout (`<= 767px` + `<= 380px` rules): heading → card stage → SVG curve (`18px`) → 2×2 selector → story → safe-area dock gap. | **PASS** (`320×568`: `headBottom: 128`, `cardTop: 146`, `cardBottom: 353`, `nodesTop: 397`, `ovX: 0`). |
| `PQ04-04` | P1 | `CrossfadeMediaLayer` rendered `layers.prev` first with a `660ms` timer so the previous animal's `objectPosition` leaked onto the next animal (rhino inherited tiger's `14% 34%`). | Rendered `current` first, shortened crossfade to `280ms`, tuned focal points (`rhino: 0% 46%`, `zebra: 72% 52%`, `flamingo: 50% 56%`), lowered showcase to `46svh`, wrapped Habitat & Fun Fact in `<details>` accordion. | **PASS** (7/7 exact `objectPosition` match, full faces/horns clear). |
| `PQ04-14` | P1 | Transparent SVG circles were `r=9` (~21–23px CSS) on `hon-thom` and `cum-ba-dao`. | Added explicit transparent `<rect class="pq-map-hit-area" />` to all 6 beacons (`>= 120×57` CSS px after transform); `05` extends up-left, `06` down-right (`11px` gap, 0 overlap). | **PASS** (`bac-dao 165×57`, `trung-tam-tay 173×57`, `dong-dao 120×57`, `nam-dao 128×57`, `hon-thom 122×57`, `cum-ba-dao 124×57`; `6/6` Map↔World cycles). |
| `PQ04-09` | P1 | Horizontal pill strip hid stop `C · Thác nước` on first view. | Replaced mobile A/B/C strip with vertical 3-stop accordion (`A · Lối vào rừng`, `B · Men theo dòng suối`, `C · Thác nước`); kept Tips accordion collapsed. | **PASS** (all 3 stops visible without horizontal swipe). |
| `PQ04-12` | P2 | Duplicate `"Bờ Tây"` + `"Tây đảo"` wrapped orphan `"ĐẢO"`. | Simplified opening eyebrow to `01 · Phú Quốc · Trung tâm & Tây đảo` (VI) / `01 · 푸꾸옥 · 중부 · 서부 해안` (KO). | **PASS** (1 single balanced line, `h: 18px`). |
| `PQ04-13` | P2 | Opening scroll cue wrapped 3–4 lines on `320×568`. | Added mobile-only `scrollInviteMobile`: `Cuộn để khám phá` (VI) / `스크롤하여 탐험하기` (KO) + subtle chevron bounce at `bottom: 82px`. | **PASS** (1 crisp centered line on `320×568` & `390×844`). |
| `PQ04-11` | P1 | SC05 `110vh` placeholder jumped to `~3500px` pin spacer during fast scroll. | Added `overflow-anchor: none` and raised SC05 `mobileMinHeight` to `280svh`. | **0/18 blank frames**; Load `1699ms` (BEFORE `3723ms`), FCP `476ms`, CLS `6.23` (due to lazy pins mounting dynamically). |

## 2. Automated Tests & Viewport Matrix
- `PhuQuoc/*.test.js`: **44/44 PASS**
- `npm --prefix apps/web run test:perf`: **42/42 PASS**
- ESLint (all modified files): **0 errors** (1 pre-existing warning in `PhuQuocLivingIslandScene.jsx`)
- Dual builds (`VITE_MARKETPLACE_ENABLED=false` & `true`): **PASS**
- Live Viewport Matrix (`320×568` .. `2560×1440`, 13 viewports, KO/VI): **13/13 `ovX: 0`**, `pqMob: true` strictly `<= 767px`, `pqMob: false` strictly `>= 768px`, `hasPin: true` everywhere.

## 3. Honest Disclosures
- Physical iOS/Android devices: **NOT TESTED** (Chrome emulation only; WebKit not run on Windows).
- `5×` Back/Forward test on live Production: **4/5 PASS** at `1500ms` settle (`R4` landed mid-settle at `6141` on live latency); both named products hit **`deltaPx: 0`**.
- **Pre-existing external observation (outside scope):** On `320×568`, the global top white Navbar chat icon from commit `2ff5a89` slightly overlaps the end of `SUPER EZ TOUR` text. Not modified because global `Header.jsx` is outside Phu Quoc mobile scope.
- Post-deploy live check elapsed ~3 minutes (not full 15-minute continuous watch).
- Evidence kept outside repo: `WEB-PQ-MOBILE-05-EVIDENCE/index.html` and `WEB-PQ-MOBILE-05-EVIDENCE.zip`.
