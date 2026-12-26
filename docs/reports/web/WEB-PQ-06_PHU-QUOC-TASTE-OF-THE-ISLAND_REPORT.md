# WEB-PQ-06 — PHU QUOC SC06: TASTE OF THE ISLAND (FROM OCEAN TO TABLE)

- **Task ID:** `WEB-PQ-06`
- **Status:** **`WEB-PQ-06_TASTE_OF_THE_ISLAND_READY_FOR_OWNER_UI_UX_REVIEW`**
- **Date:** `2026-12-19`
- **Owner / Agent:** `WEB_AGENT` (Full-stack Product Development)
- **Target Route:** `https://localhost:3443/destinations/phu-quoc` (`#island-taste`, immediately following SC05 `#island-wonders`, preceding Shared Signature Brand Ending `#final-cta`)
- **Production Deployment:** **Chưa deploy Production** (local review only; zero commit/push)

---

## 1. Culinary Storytelling Architecture — *From Ocean to Table*

SC06 establishes an original Phu Quoc luxury culinary editorial identity (**Pearl Sand `#F5EFE1`, Sunset Gold `#E7AD68`, Tropical Green `#28513D`, Ocean Teal `#087F8C`, Deep Navy `#102238`**, global typography `"Times New Roman", "Noto Serif KR", serif`). It does **not** reuse Da Nang's Culinary Journey layout, does **not** use a food card grid or horizontal dish slider, contains **zero** full-image dark overlays, **zero** cartoon/low-poly 3D assets, and **zero** order buttons, restaurant menus, fake brand names, certifications, or fabricated dish prices.

| Scroll Window | Phase | Narrative & Visual Composition | Motion & Atmospheric Behavior |
|---|---|---|---|
| **00–12%** | **Phase 01 — From the Ocean** | Morning fishing boats at An Thoi harbor (reusing authentic CC BY-SA 4.0 asset from registry — zero duplication). | Wide coastal harbor → macro camera push (`scale 1.02 → 1.15`) + restrained Canvas 2D morning water reflections. |
| **12–30%** | **Phase 02 — The Island's Essence** | Sunlit amber fish sauce cruet, tasting spoon, fresh green peppercorns, sea salt on pearl-sand linen with soft-focus wooden barrels behind (zero fake brand labels). | Horizontal photographic clip-path wipe + slow camera glide + golden coastal sunlight beam on Canvas 2D + staggered dual ingredient notes. |
| **30–48%** | **Phase 03 — Herring Salad** (`Gỏi cá trích`) | Macro editorial presentation of fresh herring fillets, shredded coconut, herbs, shallots, rice paper & peanut-lime dipping sauce. | Photographic clip-path reveal + scroll-driven sequential emergence of all 4 natural ingredient layers (zero fake exploded 3D). |
| **48–66%** | **Phase 04 — The Seafood Grill** | Split spiky sea urchins (`Nhum biển`) with scallion oil & peanuts beside charcoal-grilled squid and tiger prawns over glowing embers. | Macro camera settle + Canvas 2D restrained rising steam wisps & subtle warm ember shimmer (never heavy opaque smoke; active on both Desktop & Mobile). |
| **66–84%** | **Phase 05 — The Island Table** | Overhead editorial banquet on pearl-sand linen unifying Herring Salad, Sea Urchin, Grilled Seafood, and Fish Sauce & Pepper. | Center-out radial reveal (`circle 24% → 48% → 85%`) + sequential 4-course editorial strip; portrait Mobile uses grounded pearl-sand linen stage with `object-fit: contain` + vertical feathering so **zero main dish is ever cropped**. |
| **84–100%** | **Phase 06 — Dinner by the Sea** | Exact table & linen continuity placed on white sand beside calm golden-hour Phu Quoc waves. | Gentle golden-hour reading hold + soft Canvas 2D candle/wave glints + safe midnight-navy exit wash into `#final-cta` (zero premature Commerce Gateway). |

### Signature Culinary Indicator (5 Editorial Themes)
- Minimal editorial 5-stop progress indicator: **`01 Ocean` · `02 Local Ingredients` · `03 Herring Salad` · `04 Seafood Grill` · `05 Island Table`** (KO/VI bilingual, not a restaurant menu).
- Desktop: right editorial rail with vertical Ocean-Teal-to-Sunset-Gold progress fill & gliding anchor dot.
- Mobile / Compact: top progress pill (`top: calc(64px + env(safe-area-inset-top, 0px))`) keeping complete clearance from both bottom-left editorial captions and the bottom-right Floating Mascot.
- Supports Mouse click, Touch tap, and Keyboard focus/Enter (`jumpToProgress` via single shared Lenis instance or native fallback).

---

## 2. Asset Inventory & Provenance (`WEB-ASSET-01`)

All files live in the single flat directory `apps/web/public/assets/destinations/phu-quoc/` with semantic WebP names and `768w` / `1280w` responsive variants registered in `phu-quoc.media.js` and verified 1-to-1 by `phu-quoc.media.test.js`:

| Registry ID | Base Asset (`1440×810`) | Variants (`1280w` / `768w`) | Sizes (`base / 1280 / 768`) | Provenance & Disclosure |
|---|---|---|---|---|
| `postcard-island-rhythm` *(reused)* | `phu-quoc-village-an-thoi-harbor.webp` | `-1280w`, `-768w` | Reused (0 extra bytes) | Authentic CC BY-SA 4.0 photograph (Wikimedia Commons) · `aiArtwork: false` |
| `culinary-essence` | `phu-quoc-culinary-essence.webp` | `-1280w`, `-768w` | `114 KB / 94 KB / 41 KB` | AI editorial culinary photography · **`aiArtwork: true`** (zero brand labels/certifications) |
| `culinary-herring-salad` | `phu-quoc-culinary-herring-salad.webp` | `-1280w`, `-768w` | `139 KB / 115 KB / 47 KB` | AI editorial culinary photography · **`aiArtwork: true`** |
| `culinary-seafood-grill` | `phu-quoc-culinary-seafood-grill.webp` | `-1280w`, `-768w` | `182 KB / 152 KB / 71 KB` | AI editorial culinary photography · **`aiArtwork: true`** |
| `culinary-island-table` | `phu-quoc-culinary-island-table.webp` | `-1280w`, `-768w` | `165 KB / 134 KB / 51 KB` | AI editorial culinary photography · **`aiArtwork: true`** (safe central dish layout) |
| `culinary-dinner-sea` | `phu-quoc-culinary-dinner-sea.webp` | `-1280w`, `-768w` | `127 KB / 104 KB / 40 KB` | AI editorial culinary photography · **`aiArtwork: true`** |

---

## 3. Permanent Architecture Compliance (`WEB-PERF-01`–`11`)

SC06 inherits all locked `core/performance` contracts and is enforced permanently under `GOV-01`, `GOV-04`, and `GOV-11`:

- **Progressive Mounting (`ViewportSceneController` + `lazyWithRetry`):** SC06 mounts lazily as its own `20.02 KB` raw (`5.64 KB` gzip) JS chunk + `11.61 KB` (`3.00 KB` gzip) CSS chunk with **`0 B vendor-three`**.
- **Cold Start Verified at SC01 (`y = 0`):** `0` `phu-quoc-culinary-*` images requested, `0` SC06 chunk requested, `0` Three.js chunk requested.
- **Scroll Geometry Protection:** `pin: true` on `<section data-scene-id="island-taste">`, `refreshPriority: -10` (ordered cleanly after SC03 `-4` → SC04 `-6` → SC05 `-8`), single shared Lenis instance (`GOV-03`), `ctx.revert()` cleanup on unmount.
- **Universal Renderer & Input Parity:** `useUniversalRenderer` (`CANVAS_2D → CSS_GPU`, `preferWebGL: false`, `STATIC` **ONLY** on `prefers-reduced-motion`), `createManagedRafLoop` (`0/sec` offscreen/tab-hidden rAF), `computeOptimalCanvasSize` (hard budget `<= 1.20 MP` across QHD/4K/Ultrawide `5120×1440`), `useUniversalInput` (`activeInputMode: mouse | touch | keyboard` without `innerWidth` heuristics), and `releaseResponsiveImageListeners` (`GOV-07`).

---

## 4. Verification Summary (Production Build `apps/web/dist` on Chrome)

| Verification Gate | Result | Measured Evidence |
|---|---|---|
| **Cold Start Lazy Check (SC01 `y = 0`)** | **PASS** | `0` culinary images, `0` SC06 chunk, `0` `vendor-three` loaded at initial page load. |
| **Desktop 6-Phase Scroll (`1440×900`)** | **PASS** | All 6 phases (`04%`, `22%`, `41%`, `57%`, `77%`, `94%`) visually inspected; `0` broken images, `0` `overflowX`, `0` commerce links/prices, live Canvas 2D draws (`5,258` px sunlight in Phase 02, `1,153` px steam in Phase 04, `153` px wave/candle glints in Phase 06), all 4 Herring Salad ingredients & all 4 Table course pills revealed cleanly. |
| **Reverse Scroll & Indicator Click** | **PASS** | Reverse `94% → 41% → 4%` cleanly reverses theme (`4 → 2 → 0`) & visual layers; clicking stop `04` smoothly navigates to Seafood Grill (`activeDesktopIdx: 3`). |
| **Bilingual KO / VI Localization** | **PASS** | KO default & VI (`Gỏi cá trích Phú Quốc`, `Thưởng thức hương vị Đảo Ngọc dưới ánh hoàng hôn`) verified with zero debug/internal text and zero fabricated prices. |
| **Mobile `390×844` Touch & Food Composition** | **PASS** | `inputMode: "touch"`, live rising steam on Mobile Phase 04 (`369` sampled non-zero pixels), `barClearOfCaption: true`; **Phase 05 overhead table** renders with `object-fit: contain` inside pearl-sand linen stage — visually confirmed **zero main dish cropped** on portrait Mobile. |
| **WebGL OFF (`--disable-webgl`)** | **PASS** | `data-renderer="canvas2d"`, `canvasPresent: true`, `3,724` live canvas pixels, `0` page errors. |
| **`prefers-reduced-motion: reduce`** | **PASS** | `data-renderer="static"`, `6` static editorial cards, `0` broken images, zero scroll traps. |
| **Canonical 32-Viewport Matrix** | **32/32 PASS** | 12 Desktop/QHD/4K/Ultrawide (`1280×720` → `5120×1440`, canvas `<= 1.20 MP`) + 20 Mobile/Tablet Portrait & Landscape (`320×568` → `1366×1024`): `0` failures, `0` `overflowX`, `0` broken images, `0` page errors, `barClear: true` on all 32 viewports. |
| **Performance Benchmarks (3 runs × 1.5s)** | **PASS** | Desktop `1440×900`: **`60.14 FPS`** (`P50 16.7 ms`, `P95 17.2 ms`, `P99 17.6 ms`). Mobile `390×844`: **`60.22 FPS`** (`P50 16.7 ms`, `P95 17.2 ms`, `P99 17.4 ms`). |
| **Automated Test Suites** | **93/93 PASS** | `35/35` `test:perf` (`GOV-01..12` + `phu-quoc.media.test.js`), `39/39` `@superez/web`, `19/19` `@superez/admin`. |
| **Dual Production Builds** | **PASS** | `VITE_MARKETPLACE_ENABLED=false` (`4.83s`) & `VITE_MARKETPLACE_ENABLED=true` (`4.95s`). |

---

## 5. Source Files Created / Updated

- **Created:**
  - `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocTasteOfIslandScene.jsx`
  - `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocTasteOfIslandScene.css`
  - 15 semantic WebP culinary assets in `apps/web/public/assets/destinations/phu-quoc/` (`phu-quoc-culinary-{essence,herring-salad,seafood-grill,island-table,dinner-sea}{,-1280w,-768w}.webp`)
- **Updated:**
  - `apps/web/src/features/destinations/data/media/phu-quoc.media.js`
  - `apps/web/src/features/destinations/data/media/phu-quoc.media.test.js`
  - `apps/web/src/features/destinations/data/phu-quoc.config.js`
  - `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx`
  - `apps/web/src/core/performance/performanceGovernance.test.js` (`GOV-01`, `GOV-04`, `GOV-11`)

---

## 6. Honest Known Limitations & Review Notes

1. **AI-Generated Editorial Photography Disclosure:** Five culinary photographs (`culinary-essence`, `culinary-herring-salad`, `culinary-seafood-grill`, `culinary-island-table`, `culinary-dinner-sea`) are AI-generated photorealistic editorial visuals explicitly tagged `aiArtwork: true` in `phu-quoc.media.js` (zero fabricated brand logos or certifications). Phase 01 reuses an authentic CC BY-SA 4.0 photograph of An Thoi fishing harbor (`aiArtwork: false`).
2. **Physical Hardware Devices (`NOT TESTED`):** Verification ran on real Desktop Chrome 159 (with Mobile/Tablet DPR, touch emulation, WebGL-OFF, and `prefers-reduced-motion`). Real physical iPhone/iPad Safari, physical Android Chrome, and physical 4K/Ultrawide displays remain **`NOT TESTED`** until Owner device check.
3. **Commerce Gateway Scope:** Per Product Owner roadmap, SC06 transitions safely into `#final-cta` (`SharedSignatureBrandEnding`) until the dedicated Phu Quoc Commerce Gateway task is authorized.
