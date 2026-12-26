# WEB-PQ-04 — PHÚ QUỐC SC04: INTO THE BLUE (IMMERSIVE UNDERWATER DESCENT)

- **Task ID:** `WEB-PQ-04`
- **Status:** `WEB-PQ-04_INTERACTIVE_LIVING_OCEAN_V2_READY_FOR_OWNER_REVIEW` (updated 2026-12-20; supersedes prior review stop points)
- **Date:** 2026-12-17
- **Route:** `/destinations/phu-quoc` (deep-link `#into-the-blue`)
- **Owner / Executor:** `WEB_AGENT` (Full-stack Product Development)
- **Protected Scope Verified:** SC01 (`The Living Island`), SC02 (`The Pearl Island`), SC03 (`Your Perfect Season`), Navbar, Global Typography (`Times New Roman` + `Noto Serif KR`), Shared Signature Brand Ending (`SC07`), Commerce, Blog, Đà Nẵng, Hà Nội, Backend/API/Database untouched. SC05 not started. No Production deployment.

---

## 1. Architecture & Scroll-Driven Underwater Descent

Implemented as a standalone lazy chunk [`PhuQuocIntoTheBlueScene.jsx`](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.jsx) + [`PhuQuocIntoTheBlueScene.css`](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.css), mounted inside `<ViewportSceneController id="into-the-blue">` in [`PhuQuocDiscoveryPage.jsx`](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx) between SC03 (`#season`) and SC07 (`#final-cta`), with `ScrollTrigger` `refreshPriority: -6` (strictly after SC03's `-4`), single global Lenis instance (`GOV-03`), zero autoplay, zero wheel lock, and 1:1 reverse scroll restoration.

### 5-Phase Underwater Descent Timeline (`00–100%`)

| Phase | Scroll Range | Motion & Visual Composition |
|---|---|---|
| **01. The Surface** | `00–15%` | Sea-level ocean horizon with sunlit lagoon ripples, distant forested islands, clean sky, and Pearl Sand editorial lead + dive cue. |
| **02. Beneath the Waves** | `15–35%` | True waterline plunge: surface layer peels bottom → top (`clip-path: inset(0% 0% X%)`) paired with a feathered optical refraction meniscus (`.pq-blue__waterline-band` with vertical alpha mask), rising specular bubbles, and volumetric underwater sunbeams. No flat crossfade. |
| **03. Into the Blue** | `35–55%` | Pelagic dive into sunlit Ocean Teal / Deep Blue water; multi-layer depth-masked composition sandwiches giant `INTO THE BLUE` typography (`z: 5`) between blurred background fish (`z: 3`) and crisp foreground tropical fish schools (`z: 6`) that visibly swim in front of the letters. |
| **04. The Coral Kingdom** | `55–85%` | Midground coral reef panorama (`z: 4`) and faster parallax foreground coral cutout (`z: 7`) rise organically from below with shimmering water caustics and upper-column ecosystem storytelling, keeping the reef bright and un-darkened. |
| **05. Discover Another World** | `85–100%` | Serene sunlit coral panorama reading hold introducing snorkeling, scuba diving, and southern archipelago marine exploration (Discovery-only: zero fake prices, booking CTAs, or fabricated ecological/depth numbers), transitioning smoothly to the next section. |

### Signature Depth Indicator

- **Desktop:** Minimalist right-edge translucent rail displaying 4 bilingual milestones (`Surface`, `Beneath the Waves`, `Into the Blue`, `Coral Kingdom`) with a live Champagne/Sunset Gold fill bar, gliding anchor dot (`0% → 98.5%`), and direct smooth click-to-jump navigation. Zero meters (`m`), zero bulky dive gauges.
- **Mobile (`≤ 900px`):** Compact top depth pill syncing milestone label and fill bar without obstructing content.

---

## 2. Centralized Media (`WEB-ASSET-01`) & Data Honesty

All 6 underwater assets live flat inside `apps/web/public/assets/destinations/phu-quoc/`, registered in [`phu-quoc.media.js`](../../../apps/web/src/features/destinations/data/media/phu-quoc.media.js) and [`responsiveMedia.js`](../../../apps/web/src/core/performance/responsiveMedia.js) with `768w` and `1280w` responsive variants for full-bleed layers:

| Registry Key | Filename (`assets/destinations/phu-quoc/`) | Full / 1280w / 768w Size | Role & Provenance |
|---|---|---|---|
| `PQ_OCEAN_SURFACE_HORIZON` | `phu-quoc-ocean-surface-horizon.webp` | 122 KB / 96 KB / 42 KB | 00–35% sea-level ocean horizon (`aiArtwork: true`) |
| `PQ_UNDERWATER_SUNLIGHT` | `phu-quoc-underwater-sunlight.webp` | 118 KB / 92 KB / 40 KB | 15–80% Snell's window & sunlit pelagic water (`aiArtwork: true`) |
| `PQ_UNDERWATER_CORAL_KINGDOM` | `phu-quoc-underwater-coral-kingdom.webp` | 239 KB / 191 KB / 82 KB | 55–100% coral reef panorama (`aiArtwork: true`) |
| `PQ_UNDERWATER_FISH_RIGHT` | `phu-quoc-underwater-fish-right.webp` | 70 KB (RGBA cutout) | Foreground butterflyfish & chromis school (`aiArtwork: true`) |
| `PQ_UNDERWATER_FISH_LEFT` | `phu-quoc-underwater-fish-left.webp` | 50 KB (RGBA cutout) | Foreground anthias & blue tangs + blurred bg layer (`aiArtwork: true`) |
| `PQ_UNDERWATER_CORAL_FOREGROUND` | `phu-quoc-underwater-coral-foreground.webp` | 187 KB (RGBA cutout) | Bottom-edge parallax coral cluster (`aiArtwork: true`) |

- **Honest Provenance:** Every asset is explicitly tagged `aiArtwork: true` in the registry and accompanied by a subtle editorial disclosure in KO & VI inside Phase 05 stating that the visuals are artistic marine concepts and real underwater visibility depends on daily sea conditions. No AI visual is claimed as documentary field photography.
- **Zero Fabricated Metrics:** No invented dive depths (`m`), species counts, or reef square-kilometer statistics appear in copy or UI.

---

## 3. Adaptive Performance & Verification Report

### Build & Automated Test Suite
- `npm --workspace @superez/web run test:perf`: **26/26 PASS** (including `GOV-01` zero Three.js import, `GOV-04` `createManagedRafLoop` 0/sec offscreen, and `phu-quoc.media.test.js` flat disk parity for all 19 Phú Quốc assets).
- `npm --workspace @superez/web test`: **39/39 PASS** (**65/65 total PASS**).
- `npm --workspace @superez/web run build`: **PASS** (`✓ built in 8.98s`).
- **Lazy Chunk Size:** `PhuQuocIntoTheBlueScene-Ya_6CiY6.js` = **`15.65 KB` raw / `4.94 KB` gzip** (`0 KB` `vendor-three`).

### Chrome Headless QA (Production Build)

| Check | Result | Measured Details |
|---|---|---|
| **Progressive Isolation (`y = 0` at SC01)** | **PASS** | `hasSc04DomAtY0: false`, `lifecycleAtY0: "DORMANT"`, `sc04ChunkAtY0: 0`, `sc04ImgAtY0: 0`, `threeAtY0: 0` |
| **Deep-link (`#into-the-blue`)** | **PASS** | `mounted: true`, `mode: "high"`, `threeBytesHigh: 0`, `imgKBHigh: 310.3 KB`, `pageErrors: []` |
| **Scroll Checkpoints (`0 / 25 / 50 / 75 / 100%`)** | **PASS** | Phases `surface → beneath → blue → coral → finale`; waterline `inset(0%) → inset(0% 0% 55.12%) → inset(0% 0% 100%)`; anchor `0% → 25% → 50% → 75% → 98.5%`; `0` broken images; `0` overflowX |
| **Depth Indicator Click Jump** | **PASS** | Click `Beneath the Waves` → smoothly lands on `phase: "beneath"`, `anchorTop: "25%"` |
| **Reverse Scroll (`100% → 0%`)** | **PASS** | Restores `phase: "surface"`, `surfaceClipPath: "inset(0%)"`, `finaleOpacity: "0.00"` |
| **6 Viewports × KO/VI (12 Matrix Checks)** | **12/12 PASS** | `1920×1080`, `1536×864`, `1440×900`, `1366×768` (`HIGH`); `768×1024`, `390×844` (`BALANCED`) — `0` overflowX, `0` broken images, `0` console/page errors |
| **`BALANCED` Mobile (`4× CPU + Fast 4G`)** | **PASS** | `mode: "balanced"`, `hasBgFishLayer: false`, `sc04ImgKB: 258.3 KB`, `overflowX: false` |
| **`LITE` Tier (`WebGL Disabled`)** | **PASS** | `mode: "lite"`, `isStatic: true`, `hasCanvas: false`, `threeBytes: 0`, `overflowX: false` |
| **`prefers-reduced-motion`** | **PASS** | `mode: "lite"`, `isStatic: true`, `hasCanvas: false`, `overflowX: false` |
| **Prior Screens Non-Regression** | **PASS** | SC01 (`.pq-li`), SC02 (`.pq-pc`), SC03 (`#season-explorer`), SC07 (`#final-cta`) all intact |

### Visual Evidence (Stored Outside Repo per Artifact Retention Policy)
- `0%` Surface, `25%` Beneath the Waves, `50%` Into the Blue (foreground fish over typography), `75%` The Coral Kingdom, and `100%` Discover Another World screenshots captured at `1440×900` in the session artifact directory (not committed to git).

---

## 4. Localhost Demo
- Full Discovery Flow: `https://localhost:3443/destinations/phu-quoc`
- Direct SC04 Anchor: `https://localhost:3443/destinations/phu-quoc#into-the-blue`


---

## 5. `WEB-PQ-04-UPGRADE` — INTO THE BLUE: THE LIVING OCEAN (2026-12-20)

- **Upgrade Status:** `WEB-PQ-04_THE_LIVING_OCEAN_READY_FOR_OWNER_UI_UX_REVIEW`
- **Scope Verified:** Only SC04 (`#into-the-blue`) + 1-prop wire (`onOpenConsultModal`) in [`PhuQuocDiscoveryPage.jsx`](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx). SC01–SC03, SC05–SC07, Commerce Gateway, Shared Header, Mascot, Backend/API/DB untouched. No commit/push/deploy.

### Key Architectural Upgrades

1. **Continuous 6-Phase Underwater Documentary Timeline** (`pinDistance` `560%` desktop / `420%` compact, `scrub: 0.7`, `refreshPriority: -6`, zero autoplay/wheel lock, 1:1 reverse scroll):
   - `00–15%` **The Ocean Awaits** — Sunlit horizon, elevated borderless `INTO THE BLUE` surface copy (`top: clamp(12%, 15vh, 19%)`).
   - `15–30%` **Breaking the Surface** — Live waterline refraction meniscus peel + plunge bubbles.
   - `30–45%` **Beneath the Light** — Swaying god rays, 3-depth marine snow, rising bubbles, distant schools, crisp `INTO THE BLUE`.
   - `45–65%` **The Coral Kingdom** — Multi-depth reef parallax, uncropped foreground coral (`object-fit: contain; object-position: center bottom; height: auto` eliminating flat tip clipping), Discovery Markers A & D.
   - `65–85%` **The Living Ocean (Climax)** — 26 coordinated photorealistic undulating fish (`12 bg` / `9 mid` / `5 fg`), Discovery Markers B & C (`marine-life` at `left: 66%, top: 53%` clearing finale CTAs).
   - `85–100%` **Discover Your Ocean** — Serene coral hold, borderless editorial headline + copy, Primary CTA (`Khám phá trải nghiệm biển` → `/marketplace?destination=phu-quoc`), Secondary CTA (`Tư vấn hành trình riêng` → consult modal), Scroll Continuation → `#island-wonders`.
2. **Photorealistic Undulating Fish & Flood-Fill Isolation Engine** ([`livingOceanEngine.js`](../../../apps/web/src/features/destinations/components/PhuQuoc/livingOceanEngine.js)):
   - Exact alpha bboxes for 8 isolated reef fish (Yellow Butterflyfish ×3, Turquoise Chromis ×2, Coral Anthias ×2, Blue Tang ×1) extracted from existing RGBA cutouts (`fishRight`, `fishLeft`).
   - One-time connected-component flood-fill (`buildCleanFishCanvases`) strips any stray neighboring fin pixels inside rectangular sprite crops.
   - Progressive vertical sine-wave body/tail slicing (`drawUndulatingFish`) with natural pitch banking, edge fading, and strict reef clearance clamps (`y <= 0.48 / 0.54 / 0.59`).
   - Single-pass 2D Canvas `drawLivingOceanFrame(...)` — pure CSS + 2D Canvas (`0 KB` WebGL/Three.js).
3. **Interactive Discovery Overlay** ([`OceanDiscoveryOverlay.jsx`](../../../apps/web/src/features/destinations/components/PhuQuoc/OceanDiscoveryOverlay.jsx) + [`.css`](../../../apps/web/src/features/destinations/components/PhuQuoc/OceanDiscoveryOverlay.css)):
   - 4 progressive bilingual topics (`Coral Kingdom`, `Marine Life`, `Ocean Experiences`, `Ocean Conservation`) unlocked along scroll, accessible via mouse, touch, keyboard, and focus.
   - `Escape` / backdrop close restores exact `scrollY` (`scrollDelta: 0`) and returns focus; mobile hides marker text labels to prevent overlap.
4. **Honest Provenance & Copy Cleanup** ([`phu-quoc.config.js`](../../../apps/web/src/features/destinations/data/phu-quoc.config.js)):
   - Removed all technical labels (`PHASE 01`, `SC04`, `CHAPTER 04`) and fake depth meters.
   - Added `coralDocumentary` (`phu-quoc-climate-coral-reef.webp`, NOAA Public Domain) and `archipelago` (`phu-quoc-wonder-hon-thom-aerial.webp`) to `BASE_INTO_THE_BLUE_MEDIA`; kept `aiArtwork: true` disclosure for the 6 underwater scene images.
5. **Minimal Hairline Depth Indicator:** 4 semantic milestones (`Surface`, `Beneath the Surface`, `Coral Kingdom`, `Living Ocean`) with smooth click-to-jump.

### Verification Summary (`WEB-PQ-04-UPGRADE`)

- **Automated Tests:** **18/18 PASS** (`livingOceanEngine.test.js`, `phu-quoc.media.test.js`, `performanceGovernance.test.js`).
- **Dual Production Builds:**
  - `VITE_MARKETPLACE_ENABLED=false`: **PASS** (`✓ built in 10.46s`, `PhuQuocIntoTheBlueScene-uKd9nlyH.js` `27.19 kB` / `9.08 kB` gzip, CSS `17.54 kB` / `4.17 kB` gzip).
  - `VITE_MARKETPLACE_ENABLED=true`: **PASS** (`✓ built in 9.97s`, `PhuQuocIntoTheBlueScene-BzItAgWl.js` `27.19 kB` / `9.08 kB` gzip, CSS `17.54 kB` / `4.17 kB` gzip).
- **Live Chrome Verification (`https://localhost:3443/destinations/phu-quoc#into-the-blue`):**
  - Viewport matrix (`1280×720`, `3440×1440`, `768×1024`, `390×844`): **PASS** — `overflowX: 0`, `phase: "discover-ocean"`, `hasCanvas: true`, `markers: 4`.
  - Interaction (`1440×900`): `coral-kingdom` overlay opened & closed with `Escape` (`scrollBefore: 21550 → scrollAfter: 21550`, `scrollDelta: 0`); `primaryHref: "/marketplace?destination=phu-quoc"`; `consultOpened: true`; reverse scroll to `8%` restored `revPhase: "ocean-awaits"`.
  - `prefers-reduced-motion`: **PASS** — `{ isStatic: true, markers: 4, overflowX: 0 }`.
  - Visual review (outside repo in session artifact directory): verified VI/KO (`1440×900`), 21-tile contact sheet (`0%–100%`), Before/After composites (`waterline`, `coral`, `finale`), `1920`, `3440`, `768`, `390`, plus 3 WebM recordings (`desktop`, `reverse`, `discovery`).
  - Minor observation on `390×844` portrait: undulating foreground fish occasionally pass behind the bottom continuation text (`Tiếp tục khám phá những kỳ quan Đảo Ngọc ↓`); desktop, ultrawide, and tablet remain completely clear.
- **Not Tested:** Physical iOS/Android/4K hardware, real DPR 2–3 devices, and a fresh post-upgrade live WebGL-OFF browser run (note: SC04 uses pure CSS + 2D Canvas, zero WebGL).

### Changed Files
- `apps/web/src/features/destinations/components/PhuQuoc/livingOceanEngine.js` (new)
- `apps/web/src/features/destinations/components/PhuQuoc/livingOceanEngine.test.js` (new)
- `apps/web/src/features/destinations/components/PhuQuoc/OceanDiscoveryOverlay.jsx` (new)
- `apps/web/src/features/destinations/components/PhuQuoc/OceanDiscoveryOverlay.css` (new)
- `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.jsx` (updated)
- `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.css` (updated)
- `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx` (1-prop wire: `onOpenConsultModal`)
- `apps/web/src/features/destinations/data/phu-quoc.config.js` (updated `intoTheBlue` copy, media keys & Discovery Topics)


---

## 6. `WEB-PQ-04-INTERACTIVE` — THE LIVING OCEAN EXPERIENCE 2.0 (2026-12-20)

- **Upgrade Status:** `WEB-PQ-04_INTERACTIVE_LIVING_OCEAN_V2_READY_FOR_OWNER_REVIEW`
- **Scope Verified:** Exclusively SC04 Phú Quốc (`#into-the-blue`) + 2 new registered flat underwater WebP assets (`underwater-coral-degraded`, `underwater-coral-macro`, each with `768w`/`1280w` responsive variants). SC01–SC03, SC05–SC07, Shared Header, Mascot, Backend/API/DB untouched. No commit/push/deploy.

### Architectural Upgrades & Defect Fixes

1. **Unified Underwater Camera Architecture** ([`PhuQuocIntoTheBlueScene.jsx`](../../../apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.jsx)):
   - Separates master scroll progress, ambient pointer/touch parallax, and bounded interactive exploration offset (`clampExploreOffset` ensures zero blank edges ever appear).
   - Opening/closing any experience preserves exact `scrollY`, restores focus, eases the camera back smoothly, and never remounts SC04.
   - Editorial copy & CTAs sit outside the camera rig so ambient parallax never shakes typography.
2. **All 5 Visual Defects Resolved**:
   - **A. Coral image seam:** Removed dark top drop-shadow shelf on foreground coral; matched cool underwater color grading (`saturate(0.84) brightness(0.94) contrast(0.93) hue-rotate(4deg)` + soft-light water veil) and applied an organic elliptical valley mask turning foreground coral into natural side-framing wings with an unbroken center sandy channel.
   - **B. Fish transparency:** Normalized solid interior body pixels (`alpha >= 175 → 255`) inside `buildCleanFishCanvases`; kept foreground hero fish **100% solid opaque (`alpha = 1.0`)** and midground fish `0.96–0.99` (distant `bg` fish attenuated by color/contrast instead of ghostly transparency).
   - **C. Fish overlap:** Persistent reactive simulation (`createFishSimulation` / `stepFishSimulation`) with depth-aware pairwise separation (`22` well-spaced swimmers: `10 bg / 8 mid / 4 fg`), gentle pointer/touch avoidance (including dead-center `dist === 0`), speed surge, smooth regrouping, and safe visual corridor in Finale.
   - **D. UI collision & generic hotspots removed:** Replaced the 4 generic dark pills/golden dots with 4 distinct custom-SVG marine-inspired contextual affordances (branching coral, wave-fin, diamond compass, dashed conservation wave-leaf), hidden automatically during `ocean-awaits` / `breaking-surface` and mobile text labels hidden below `900px`. Fixed `h3` global color override inside `OceanExperienceLayer.css` (`color: #fffdf8`).
   - **E. Quiet depth indicator:** Minimal single-label hairline rail with zero gaming HUD clutter.
   - **Bonus surface polish:** Widened `.pq-blue__surface-copy` so `"INTO THE BLUE"` stays crisp on one line on desktop.
3. **Four Distinct In-Scene Interactive Modes** ([`OceanExperienceLayer.jsx`](../../../apps/web/src/features/destinations/components/PhuQuoc/OceanExperienceLayer.jsx) + [`.css`](../../../apps/web/src/features/destinations/components/PhuQuoc/OceanExperienceLayer.css)):
   - **Coral Kingdom:** Live zoomed reef + caustic focus cone + 3 tabs (`hard-coral` macro artwork, `soft-coral` NOAA Public Domain photo, `reef-balance` live sunlit reef).
   - **Marine Life:** Open-water observer + 3 trackable fish groups (`butterflyfish`, `chromis`, `anthias`) that slow/highlight softly while ambient avoidance & water ripples remain active.
   - **Ocean Exploration Mode:** Holds master scroll cleanly (`Lenis.stop()`), enables bounded drag/touch/Arrow-key pan + Snorkeling/Scuba toggle + verified CTA (`/marketplace?destination=phu-quoc`) & Consult button.
   - **Ocean Conservation Comparison:** Pixel-aligned Healthy vs. Degraded/Bleached reef split comparison slider (`role="slider"`, mouse/touch/keyboard), 4 responsible-travel rules, and explicit honest educational simulation disclaimer.

### Verification Summary (`WEB-PQ-04-INTERACTIVE`)

- **Automated Tests:** **20/20 PASS** (`GOV-01..12`, `OCEAN-01..05` including reactive pointer avoidance & bounded camera clamping, and `phu-quoc.media.test.js` verifying all `8` flat underwater assets + responsive variants).
- **Dual Production Builds:**
  - `VITE_MARKETPLACE_ENABLED=false`: **PASS** (`✓ built in 11.33s`, `PhuQuocIntoTheBlueScene-Dv6CFUfA.js` `43.60 kB` / `14.04 kB` gzip, CSS `25.50 kB` / `5.77 kB` gzip).
  - `VITE_MARKETPLACE_ENABLED=true`: **PASS** (`✓ built in 11.16s`, `PhuQuocIntoTheBlueScene-DmHndQAy.js` `43.60 kB` / `14.05 kB` gzip, CSS `25.50 kB` / `5.77 kB` gzip).
- **Live Chrome QA (`https://localhost:3443/destinations/phu-quoc#into-the-blue`):**
  - Desktop `1440×900` (VI & KO), Ultrawide `3440×1440`, Tablet `768×1024` (`mode: "balanced", phase: "discover-ocean", aff: 4`), Mobile `390×844` (`mode: "balanced", phase: "living-ocean", aff: 4` + Coral Close-Up + Conservation Slider).
  - Visually verified side-by-side Before/After (`pq04-v2-before-after-p92.png`), all 4 distinct interactive modes, explicit white `h3` headings on Explore & Conservation docks, and zero coral seam / zero ghostly fish.
- **Known Limitations:**
  - On narrow `390px` portrait Mobile inside Conservation Comparison, the two bottom edge labels (`SAN HÔ KHỎE MẠNH` / `SAN HÔ SUY THOÁI / TẨY TRẮNG`) sit tight near the center divider and the global Mascot slightly touches the bottom-right simulation note.
  - Physical iOS/Android/4K hardware, real DPR 2–3 displays, and a separate WebGL-OFF run specifically for V2 remain **NOT TESTED** (note: SC04 uses pure CSS + Canvas 2D, `0 KB` WebGL/Three.js).

### New / Changed Files
- `apps/web/public/assets/destinations/phu-quoc/phu-quoc-underwater-coral-degraded{,-768w,-1280w}.webp` (new, `aiArtwork: true`, matched educational simulation)
- `apps/web/public/assets/destinations/phu-quoc/phu-quoc-underwater-coral-macro{,-768w,-1280w}.webp` (new, `aiArtwork: true`, editorial macro)
- `apps/web/src/features/destinations/components/PhuQuoc/OceanExperienceLayer.jsx` & `.css` (new)
- `apps/web/src/features/destinations/components/PhuQuoc/livingOceanEngine.js` & `.test.js` (upgraded)
- `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocIntoTheBlueScene.jsx` & `.css` (upgraded)
- `apps/web/src/features/destinations/data/phu-quoc.config.js` (added KO/VI interactive mode content)
- `apps/web/src/features/destinations/data/media/phu-quoc.media.js` & `.test.js` (registered 2 new underwater assets)
- `apps/web/src/core/performance/responsiveMedia.js` (added responsive variants)
