# WEB-PQ-05 — PHU QUOC SC05: ISLAND WONDERS (THE ISLAND EXPEDITION)

**Status:** `WEB-PQ-05_ISLAND_WONDERS_READY_FOR_OWNER_UI_UX_REVIEW`  
**Date:** 2026-12-19  
**Route / Demo:** `https://localhost:3443/destinations/phu-quoc` (`#island-wonders`, immediately following SC04 `#into-the-blue`)  
**Owner:** `WEB_AGENT`  
**Scope:** Strictly SC05 (`Phu Quoc Island Wonders — The Island Expedition`). Preserves SC01–SC04, Shared Signature Brand Ending (`#final-cta`), Da Nang, Hanoi, and all other routes untouched. No SC06 created, no Backend/API/DB changes, no Production deploy.

---

## 1. Scene Architecture (`THE ISLAND EXPEDITION`)

Built as a single self-contained, code-split cinematic expedition chunk (`PhuQuocIslandWondersScene`: **`20.8 kB` / `6.1 kB` gzip**, `0 B vendor-three`), mounted progressively via `<ViewportSceneController id="island-wonders">` inside [PhuQuocDiscoveryPage.jsx](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx):

- **Master Scroll Timeline (`00–100%`, `pin: true`, `refreshPriority: -8` after SC04's `-6`, `scrub: 0.55`):**
  1. **Phase 01 — Return to the Surface (`00–10%`):** Continues seamlessly from SC04's underwater `#086878` teal tone; an optical refraction waterline SVG sweeps cleanly top-to-bottom (`clip-path: inset(0% → 100% 0 0 0)`) revealing bright daylight sky and the Hon Thom horizon — zero hard cut.
  2. **Phase 02 — Hon Thom (`10–27%`):** Sweeping aerial vista across the An Thoi Archipelago with crane push-in/pan camera movement, Canvas 2D gliding cable car cabins aligned directly to the Hon Thom pylon trajectory, and ocean sunlight glints. No airplane window frame.
  3. **Phase 03 — Bai Sao (`27–44%`):** Smooth horizontal clip-path reveal into authentic CC BY-SA 4.0 Bai Sao photography with feathered foreground palm fronds parting in multi-layer depth parallax (`living-palm-left` / `living-palm-right` reused from `PHU_QUOC_MEDIA_REGISTRY`) and shoreline light sparkles.
  4. **Phase 04 — Phu Quoc National Park (`44–61%`):** Vertical transition from coast to evergreen tropical rainforest with feathered foreground canopy parallax (`living-palm-canopy`) and diagonal volumetric morning sunbeams drawn on Canvas 2D. Strictly zero unverified claims (no waterfalls, wildlife, or unverified experiences).
  5. **Phase 05 — Sunset Town (`61–78%`):** Editorial architectural wipe into golden-hour Mediterranean hillside villas and Kiss Bridge with restrained natural lighting (no oversaturation) and golden sea shimmer.
  6. **Phase 06 — Grand World (`78–94%`):** Twilight blue-hour transition into Grand World's colorful waterfront canal with warm architectural lighting and animated Canvas 2D water reflection ripples. Strictly zero fireworks or unverified performances.
  7. **Phase 07 — Island Journey Completion (`94–100%`):** Luxury editorial reading hold summarizing all 5 destinations with soft bottom twilight gradient blending into `#051122` for a safe exit transition to the next mounted section (`SharedSignatureBrandEnding` `#final-cta` until SC06 exists). **Zero commerce CTAs.**

- **Signature Expedition Indicator (5 Symbolic Stops — Zero Fake Coordinates/Distances/Times):**
  - **Desktop (`> 900px`):** Vertical translucent glass progress rail on the right with animated Teal→Sunset Gold fill line, glowing anchor dot synced 1:1 with scroll progress, and 5 clickable/keyboard-focusable buttons (`01 Hon Thom` → `05 Grand World`).
  - **Mobile / Compact (`<= 900px` or `<= 540px` height):** Compact horizontal 5-stop touch progress bar anchored cleanly in the upper safe zone (`top: 64px`), unobstructed by the bottom-right Floating Mascot and completely clear of lower editorial captions (`barClearOfCaption: true`).

- **Permanent `WEB-PERF-01`–`11` Architecture Compliance:**
  - Inherits `AdaptiveRenderingEngine`, `ResponsiveCinematicContract`, `UniversalRendererContract` (`canvas2d → css-gpu`, `static` **strictly** on `prefers-reduced-motion: reduce`), `UniversalInputContract` (`getNormalizedPointerCoords` + `bindScrollDrivenParallax` + `pointercancel`), `ViewportSceneController`, `ProgressiveScenePreloader`, `AnimationLifecycleManager` (`createManagedRafLoop`, `0/sec` offscreen rAF), `ResponsiveImage` props (`getResponsiveImageProps` + `releaseResponsiveImageListeners`), `SectionErrorBoundary`, `Canvas Pixel Budget` (`computeOptimalCanvasSize` capped at `<= 2.20 MP`), and `GOV-01..12` (locked directly into `GOV-04` and `GOV-11`).
  - Palette: `#087F8C` · `#65C9C3` · `#F5EFE1` · `#28513D` · `#E7AD68` · `#102238`.
  - Typography: `var(--font-primary)` (`"Times New Roman", "Noto Serif KR", ...`). Zero full-image dark overlays (localized scrims only).

---

## 2. Asset Inventory (`WEB-ASSET-01` Flat Directory & Registry)

All assets reside inside the single flat directory `apps/web/public/assets/destinations/phu-quoc/` and are registered in [phu-quoc.media.js](../../../apps/web/src/features/destinations/data/media/phu-quoc.media.js) (verified 1-to-1 by [phu-quoc.media.test.js](../../../apps/web/src/features/destinations/data/media/phu-quoc.media.test.js)):

| Registry ID | Canonical File + Responsive Variants | Resolution / Size | Type / Provenance | `aiArtwork` |
|---|---|---|---|---|
| `wonder-hon-thom-aerial` | `phu-quoc-wonder-hon-thom-aerial.webp` (`1280w`, `768w`) | `1440×810` (`153 KB` / `123 KB` / `46 KB`) | Super EZ Tour Editorial Art (AI) — An Thoi & Hon Thom aerial vista | `true` |
| `postcard-pearl-nature` *(reused)* | `phu-quoc-postcard-pearl-nature.webp` (`1280w`, `768w`) | `1440×810` | **Documentary Photo:** Trantuonglam (`CC BY-SA 4.0`, Wikimedia Commons `Bai-sao-phu-quoc-tuonglamphotos.jpg`) | `false` |
| `wonder-national-park` | `phu-quoc-wonder-national-park.webp` (`1280w`, `768w`) | `1440×810` (`255 KB` / `212 KB` / `79 KB`) | Super EZ Tour Editorial Art (AI) — Evergreen rainforest canopy & misty ridges | `true` |
| `wonder-sunset-town` | `phu-quoc-wonder-sunset-town.webp` (`1280w`, `768w`) | `1440×810` (`138 KB` / `114 KB` / `43 KB`) | Super EZ Tour Editorial Art (AI) — Sunset Town Mediterranean coast & Kiss Bridge | `true` |
| `wonder-grand-world` | `phu-quoc-wonder-grand-world.webp` (`1280w`, `768w`) | `1440×810` (`135 KB` / `114 KB` / `46 KB`) | Super EZ Tour Editorial Art (AI) — Grand World Venice Canal blue hour | `true` |
| `underwater-sunlight` *(reused)* | `phu-quoc-underwater-sunlight.webp` (`1280w`, `768w`) | `1344×756` | Reused from SC04 for Phase 01 seamless underwater emergence | `true` |
| `living-palm-left`, `living-palm-right`, `living-palm-canopy` *(reused)* | Existing transparent cutouts in flat registry | Reused (0 duplicate files) | Reused for Phase 03 palms & Phase 04 rainforest foreground parallax | `true` |

---

## 3. Effect Inventory & Cross-Device Effect Parity

| Effect ID | Layer / Interaction | Renderer | Desktop / 4K / Ultrawide | Tablet / Mobile Portrait & Landscape | WebGL OFF | `prefers-reduced-motion` |
|---|---|---|---|---|---|---|
| `PQ05-01` | Phase 01 Return to the Surface waterline emergence | CSS `clip-path` + SVG + GSAP | FULL | FULL (scaled travel) | FULL | Clean static editorial header |
| `PQ05-02` | 5-Destination seamless `clip-path` & camera glide | CSS GPU + GSAP ScrollTrigger | FULL | FULL (`100dvh`, scaled pin) | FULL | 5-card editorial grid |
| `PQ05-03` | Multi-layer foreground palm & rainforest canopy parallax | CSS GPU + GSAP + feathered mask | FULL | FULL | FULL | Omitted cleanly in static mode |
| `PQ05-04` | Environmental 2D Canvas (Hon Thom cabins, glints, sunbeams, Grand World canal reflections) | Canvas 2D (`createManagedRafLoop` + `computeOptimalCanvasSize`) | FULL (`<=2.20 MP`, `0/sec` offscreen) | FULL (`<=2.20 MP`, `0/sec` offscreen) | FULL (zero WebGL dependency) | Disabled (`data-renderer="static"`) |
| `PQ05-05` | Multi-device micro-parallax (`UniversalInputContract`) | Pointer Events + `bindScrollDrivenParallax` | FULL (Mouse/Trackpad/Keyboard) | FULL (Touch/Scroll + `pointercancel`) | FULL | Disabled |
| `PQ05-06` | 5-Stop Signature Expedition Indicator | CSS + GSAP progress sync + Lenis `scrollTo` | FULL (Vertical right rail) | FULL (Compact top 5-stop touch bar) | FULL | Static vertical cards |

---

## 4. Verification Evidence (Production Build `apps/web/dist` on Chrome)

- **Cold Start & Progressive Lazy Loading (`VERIFIED`):**
  - At `/destinations/phu-quoc` initial load (`2,366 ms`), **`0` SC05 `phu-quoc-wonder-*` assets** and **`0 B` `vendor-three`** were loaded while viewing SC01.
- **All 7 Scroll Phases + Forward/Reverse Scroll (`VERIFIED`):**
  - Forward scrub `0% → 100%` verified all 7 phases (`phase01-emerge` through `phase07-completion`), live non-zero Canvas 2D pixel rendering on every phase (`1440×900`), `0` broken images, `0` commerce links, `0` `overflowX`.
  - Reverse scrub `100% → 18.5% → 2%` cleanly restored `01 혼똔` (`completionOpacity: 0`) and Phase 01 (`emergeOpacity: 1`).
  - Clicking Destination 04 (`Sunset Town`) on the 5-stop indicator smoothly jumped and updated active state to `04 선셋 타운`.
- **KO / VI Localization (`VERIFIED`):**
  - Verified full Korean default and Vietnamese (`Vườn quốc gia Phú Quốc`, `03 Vườn quốc gia`) runtime switching with zero internal debug text (`hasInternalDebugText: false`).
- **Desktop vs Mobile Visual Comparison (Screenshots Saved Outside Repo):**
  - Desktop 7-phase sequence: `pq05-phase01-emerge.png` .. `pq05-phase07-completion.png`.
  - Mobile `390×844` touch comparison: `pq05-mobile-hon-thom.png`, `pq05-mobile-sunset-town.png` (`mobileBarVisible: true`, `mobileStopsCount: 5`, `barClearOfCaption: true`, `overflowX: 0`).
- **Canonical 32-Viewport Matrix (`VERIFIED`):**
  - **`32 / 32 PASS`** across all 12 Desktop/Laptop/Ultrawide/4K (`1280×720` → `5120×1440`) and 20 Mobile/Tablet Portrait & Landscape (`320×568` → `1180×820`) viewports: `0` `overflowX`, Canvas Pixel Budget `<= 2.20 MP`, `0` uncaught `pageErrors`.
- **WebGL OFF & `prefers-reduced-motion` (`VERIFIED`):**
  - WebGL disabled: `data-renderer="canvas2d"`, `canvasPresent: true`, `0` errors.
  - `prefers-reduced-motion: reduce`: `data-renderer="static"`, `5` destination cards + completion summary rendered cleanly, `0` `overflowX`.
- **Performance Benchmarks (3 Runs × 1.5s, Chrome Production Build):**
  - Desktop `1440×900`: **`59.97 FPS` avg** (`P50 16.7 ms` / `P95 17.1 ms` / `P99 17.3–17.4 ms`).
  - Mobile `390×844`: **`59.96 FPS`** (`P50 16.7 ms` / `P95 17.1 ms` / `P99 17.2 ms`).
- **Automated Tests & Dual Production Builds (`VERIFIED`):**
  - `npm --workspace @superez/web run test:perf`: **`35 / 35 PASS`** (including `phu-quoc.media.test.js` + `GOV-01..12` locking SC05).
  - `npm --workspace @superez/web test`: **`39 / 39 PASS`**.
  - `npm --workspace @superez/admin test`: **`19 / 19 PASS`**.
  - Total: **`93 / 93 PASS`**.
  - Production builds: `VITE_MARKETPLACE_ENABLED=false` **PASS** & `VITE_MARKETPLACE_ENABLED=true` **PASS** (`9.32s`).

---

## 5. Source Files Changed

- `apps/web/public/assets/destinations/phu-quoc/phu-quoc-wonder-{hon-thom-aerial,national-park,sunset-town,grand-world}{,-1280w,-768w}.webp` *(12 new semantic WebP files)*
- [phu-quoc.media.js](../../../apps/web/src/features/destinations/data/media/phu-quoc.media.js) *(4 `wonders` registry entries with `aiArtwork: true` metadata & variants)*
- [phu-quoc.media.test.js](../../../apps/web/src/features/destinations/data/media/phu-quoc.media.test.js) *(updated 1-to-1 asset count & `wonders` assertions)*
- [phu-quoc.config.js](../../../apps/web/src/features/destinations/data/phu-quoc.config.js) *(KO/VI `islandWonders` copy & roadmap status `active`)*
- [PhuQuocIslandWondersScene.jsx](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIslandWondersScene.jsx) *(new SC05 component)*
- [PhuQuocIslandWondersScene.css](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIslandWondersScene.css) *(new SC05 styling)*
- [PhuQuocDiscoveryPage.jsx](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx) *(wired SC05 via `ViewportSceneController` between SC04 and `#final-cta`)*
- [performanceGovernance.test.js](../../../apps/web/src/core/performance/performanceGovernance.test.js) *(added SC05 to `GOV-04` and `GOV-11` permanent locks)*

---

## 6. Known Limitations

1. **AI Editorial Visuals (4 of 5 Destinations):** Wikimedia Commons rate-limited bulk file downloads (`HTTP 429`) and lacked clean open-licensed wide editorial shots for Hon Thom cable car, Phu Quoc National Park canopy, Sunset Town without fireworks, and Grand World twilight. Those 4 landscapes use cohesive AI editorial visuals transparently flagged `aiArtwork: true` in `PHU_QUOC_MEDIA_REGISTRY` (never presented as documentary field photography); Bai Sao reuses the authentic CC BY-SA 4.0 field photograph (`Trantuonglam`).
2. **Physical Hardware Devices (`NOT TESTED`):** Real iPhone/iPad Safari, physical Android Chrome, and physical 4K/Ultrawide monitors remain `NOT TESTED` on this workstation and await Product Owner review on local/target devices.
3. **SC06 Placeholder Handoff:** Because SC06 (`Taste of the Island`) is intentionally out of scope for `WEB-PQ-05`, Phase 07 transitions safely into `SharedSignatureBrandEnding` (`#final-cta`) via a twilight bottom gradient.

---

**Stop State:** `WEB-PQ-05_ISLAND_WONDERS_READY_FOR_OWNER_UI_UX_REVIEW`
