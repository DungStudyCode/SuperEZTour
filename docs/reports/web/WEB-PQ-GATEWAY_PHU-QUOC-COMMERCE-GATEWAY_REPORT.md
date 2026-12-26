# WEB-PQ-GATEWAY — PHU QUOC COMMERCE GATEWAY (YOUR ISLAND, YOUR JOURNEY)

- **Task ID:** `WEB-PQ-GATEWAY`
- **Status:** **`WEB-PQ_GATEWAY_READY_FOR_OWNER_UI_UX_REVIEW`**
- **Date:** `2026-12-19`
- **Owner / Agent:** `WEB_AGENT` (Full-stack Product Development)
- **Target Route:** `https://localhost:3443/destinations/phu-quoc` (`#commerce-gateway`, positioned immediately between SC06 `#island-taste` and SC07 `#final-cta`)
- **Production Deployment:** **Chưa deploy Production** (local review only; zero commit/push; zero Backend/API/DB modifications)

---

## 1. Existing System & Route Audit

Prior to implementation, the existing routing, Marketplace flag, catalog API, and database publication rules were audited directly from source:

| System Component | Verified Source | Behavior & Contract |
|---|---|---|
| **Phu Quoc Discovery Route** | `apps/web/src/App.jsx`, `DestinationPage.jsx`, `destinationRoutes.config.js` | `/destinations/phu-quoc` (`mode="discovery"`, split experience enabled for `da-nang` and `phu-quoc`). |
| **Phu Quoc Services / Commerce Route** | `apps/web/src/App.jsx:L164`, `PhuQuocItineraryPage.jsx`, `PhuQuocCatalog.jsx` | **`/destinations/phu-quoc/itinerary`** — canonical Destination Services route active regardless of `VITE_MARKETPLACE_ENABLED`, rendering live `PhuQuocCatalog` behind unified `DestinationHeader`. |
| **Global Marketplace Route** | `apps/web/src/App.jsx:L119`, `pages/Marketplace/paths.js`, `Marketplace.jsx` | **`/marketplace`** (and `/marketplace/products/:slug`), strictly gated by `VITE_MARKETPLACE_ENABLED === 'true'`. Supports `?destination=phu-quoc&category=<key>` (`private-tours` maps to query key `tours` per `marketplaceData.js:categoryKey`). |
| **Canonical Category Contract** | `packages/contracts/marketplace.js` | 10 authoritative display groups (`private-tours`, `golf`, `daily-tours`, `honeymoon`, `attraction-tickets`, `cruises`, `accommodation`, `private-transport`, `spa-wellness`, `local-guides`) with KO/VI labels and `marketCategory(product)` classification (`daily-tours` & `honeymoon` derived cleanly from `serviceFormat`/`styles`/`slug`). |
| **Canonical Data Source & Publication Guard** | `apps/api/src/modules/catalog/routes.ts`, `migrations/030_catalog_demo_publication.sql`, `migrations/041_product_trash.sql` | Public endpoints `/api/v1/catalog/products` & `/api/v1/catalog/products/featured` read strictly from `superez_catalog.published_products` (`security_barrier=true`, excludes illustrative non-approved items) over `superez_catalog.products` protected by restrictive RLS `active_products` (`deleted_at IS NULL`). |
| **Da Nang Shared Gateway** | `apps/web/src/features/destinations/components/CommerceGateway/DestinationCommerceGateway.jsx` | Left 100% untouched (zero regression to Da Nang). Phu Quoc implements its own dedicated live-catalog editorial gateway (`PhuQuocCommerceGateway.jsx`) reusing the shared `useCatalog` client, `marketCategories` contract, and `PHU_QUOC_MEDIA_REGISTRY`. |

---

## 2. Service Category Mapping & Real Data Integrity

- **Zero Hardcoded Products / Zero Fake Categories:** `buildPhuQuocGatewayCategories()` in `phuQuocGatewayModel.js` derives rendered categories dynamically from live canonical `useCatalog` API results (`data.items`). Categories without at least one eligible published Phu Quoc product are **never** rendered.
- **Client-Side Defense-in-Depth (`isEligiblePhuQuocGatewayProduct`):** Mirrors backend publication & lifecycle rules by explicitly rejecting any record with:
  - `deletedAt` / `deleted_at` (soft-deleted items)
  - `publication !== 'published'` or `status` / `salesStatus` in `['draft', 'archived', 'deleted', 'unpublished']`
  - `illustrative === true` / `isIllustrative === true`
  - `destinationIds` not containing `'phu-quoc'`
  - Unknown category IDs outside `marketCategories`
- **Zero Fabricated Commercial Metrics:** Displays **zero** fake prices, ratings, discounts, availability badges, or booking counts.
- **Zero New Physical Image Files:** Reuses existing verified WebP assets & `768w`/`1280w` responsive variants from `PHU_QUOC_MEDIA_REGISTRY` (`WEB-ASSET-01`).
- **Graceful Degradation (No Fake Fallback):** When the catalog API returns `503`/unavailable or `[]` (empty), renders a calm Pearl Sand notice with a Retry button (when unavailable) and preserves direct access to `/destinations/phu-quoc/itinerary` without fabricating any category cards.

---

## 3. CTA Destinations & Marketplace Feature Flag Behavior

| Build Configuration | Live Catalog Endpoint Used | Category Card Destination | Primary CTA (`Khám phá dịch vụ` / `여행 상품 둘러보기`) | Secondary Marketplace CTA |
|---|---|---|---|---|
| **`VITE_MARKETPLACE_ENABLED=true`** | `/api/v1/catalog/products?destination=phu-quoc&privateTourPlacement=marketplace&limit=50` | `/marketplace?destination=phu-quoc&category=<key>` (e.g., `category=tours`, `golf`, `daily-tours`, `honeymoon`, `accommodation`) | `/destinations/phu-quoc/itinerary` | `/marketplace?destination=phu-quoc` |
| **`VITE_MARKETPLACE_ENABLED=false`** | `/api/v1/catalog/products/featured?destination=phu-quoc&placement=destination&limit=50` | `/destinations/phu-quoc/itinerary#pq-cat-<categoryId>` *(never links to disabled `/marketplace`)* | `/destinations/phu-quoc/itinerary` | **Omitted** (`null`) |

---

## 4. Art Direction, Editorial Mosaic & 4-Phase Scroll Experience

- **Concept:** *Your Island, Your Journey* — Luxury Tropical Travel Editorial on **Pearl Sand (`#F5EFE1`)** with **Ocean Teal (`#087F8C`)**, **Tropical Green (`#28513D`)**, **Sunset Gold (`#E7AD68`)**, and **Deep Navy (`#102238`)**; project typography (`Times New Roman` / `Noto Serif KR`).
- **Zero Full-Image Dark Overlay:** Bright photography stays fully unobstructed; localized frosted Pearl Sand plinths anchor typography cleanly at the bottom edge of each card.
- **Responsive Asymmetric Mosaic (`assignEditorialLayoutRole`):**
  - **Desktop (`>= 1024px`):** 12-column asymmetric mosaic (Row 1 hero pair `7 + 5`, balanced supporting trio/half/feature rows dynamically adapted to live category count `1..10`).
  - **Tablet (`768–1023px`):** 2-column responsive editorial mosaic preserving all live categories.
  - **Mobile (`<= 767px`):** Full-width editorial stacked mosaic — zero hidden categories, zero horizontal overflow, generous touch targets (`touch-action: pan-y`).
- **4-Phase Natural Scrubbed Scroll Choreography (NO long pin, NO wheel trap, immediate CTA interactivity):**
  1. **Phase 01 — Invitation (`0–20%`):** Scrubbed eyebrow, masked headline lines (`당신의 섬, 당신만의 푸꾸옥 여정` / `Hòn đảo của bạn, Hành trình của riêng bạn`), and warm lead paragraph.
  2. **Phase 02 — Discover Your Options (`20–65%`):** Staggered `clip-path` photographic reveal, subtle image scale settle (`1.09 → 1.01`), and per-card vertical scroll parallax (`refreshPriority: -11`).
  3. **Phase 03 — Make It Yours (`65–90%`):** Full interactive mosaic with Mouse hover zoom, Touch tactile feedback (`data-input-active` + `onPointerCancel` cleanup), and Keyboard `:focus-visible` parity.
  4. **Phase 04 — Commerce Entry (`90–100%`):** Immediately actionable primary CTA (`Khám phá dịch vụ` / `여행 상품 둘러보기`) + optional Marketplace filter link + official slogan (`100% 단독 투어 · 다른 팀과 합류 없이` / `Tour riêng 100% · Không ghép đoàn.`).

---

## 5. Verification Summary (Production Builds `apps/web/dist` on Chrome)

| Verification Gate | Result | Measured Evidence |
|---|---|---|
| **Cold Start Lazy Check (SC01 `y = 0`)** | **PASS** | `0` `/api/v1/catalog/products` requests, `0` `PhuQuocCommerceGateway` chunk loaded, `0 B vendor-three` at initial load. |
| **Marketplace ON (`VITE_MARKETPLACE_ENABLED=true`)** | **PASS** | `5/5` eligible categories rendered (`private-tours`, `golf`, `daily-tours`, `honeymoon`, `accommodation`); `5/5` polluted deleted/archived/draft/illustrative/da-nang records excluded; clicking Private Tours navigated to `/marketplace?destination=phu-quoc&category=tours`; clicking Primary CTA navigated to `/destinations/phu-quoc/itinerary`; `0` fake prices/ratings; `0` CTA overlap. |
| **Marketplace OFF (`VITE_MARKETPLACE_ENABLED=false`)** | **PASS** | `data-marketplace-enabled="false"`, secondary CTA omitted (`null`), all 5 category links pointed to `/destinations/phu-quoc/itinerary#pq-cat-*`, Primary CTA navigated to `/destinations/phu-quoc/itinerary`, `0` errors. |
| **API Unavailable (`503`) & Empty (`[]`) Protection** | **PASS** | `catalogState: "unavailable"` (`0` fake cards, Retry + Primary CTA active) and `catalogState: "empty"` (`0` fake cards, Primary CTA active). |
| **KO / VI Bilingual & Visual Inspection** | **PASS** | Desktop KO, Desktop VI (`Khám phá dịch vụ`), and Mobile `390×844` (`inputMode: "touch"`) visually inspected across 5 screenshots; zero clipping, zero dark overlays, clean transition into SC07 Brand Ending. |
| **Da Nang Gateway Non-Regression** | **PASS** | `/destinations/da-nang` renders `DestinationCommerceGateway` (`5/5` cards, `0` errors). |
| **`prefers-reduced-motion: reduce`** | **PASS** | `data-renderer="static"`, `5/5` categories visible immediately with `0` broken images. |
| **Canonical 32-Viewport Matrix** | **32/32 PASS** | 12 Desktop/QHD/4K/Ultrawide (`1280×720` → `5120×1440`) + 20 Mobile/Tablet Portrait & Landscape (`320×568` → `1366×1024`): `0` failures, `0` `overflowX`, `0` broken images, `0` CTA overlap, `0` page errors. |
| **Performance Benchmarks (3 runs × 1.5s)** | **PASS** | Desktop `1440×900`: **`60.11 FPS`** (`P50 16.7 / P95 17.0 / P99 17.4 ms`). Mobile `390×844`: **`60.18 FPS`** (`P50 16.7 / P95 17.0 / P99 17.2 ms`). |
| **Automated Test Suites** | **96/96 PASS** | `38/38` `test:perf` (`GOV-01..12` + `PQ-GW-01..03` + `da-nang`/`phu-quoc` media), `39/39` `@superez/web`, `19/19` `@superez/admin`. |
| **Dual Production Builds** | **PASS** | `VITE_MARKETPLACE_ENABLED=false` (`9.80s`) & `VITE_MARKETPLACE_ENABLED=true` (`9.63s`); lazy chunk `PhuQuocCommerceGateway` `15.69 kB` (`6.56 kB` gz) + CSS `11.20 kB` (`2.84 kB` gz), `0 B vendor-three`. |

---

## 6. Source Files Created / Updated

- **Created:**
  - `apps/web/src/features/destinations/components/PhuQuoc/phuQuocGatewayModel.js`
  - `apps/web/src/features/destinations/components/PhuQuoc/phuQuocGatewayModel.test.js`
  - `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocCommerceGateway.jsx`
  - `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocCommerceGateway.css`
- **Updated:**
  - `apps/web/src/features/destinations/components/PhuQuoc/PhuQuocDiscoveryPage.jsx`
  - `apps/web/src/features/destinations/PhuQuocCatalog.jsx` (added semantic `id="pq-cat-${category.id}"` section anchors for Marketplace-OFF deep linking)
  - `apps/web/src/core/performance/performanceGovernance.test.js` (`GOV-01`, `GOV-10`, `GOV-11`)
  - `apps/web/package.json` (wired `phuQuocGatewayModel.test.js` into `test:perf`)

---

## 7. Honest Known Limitations & Operational Note

1. **Localhost Upstream Shared API Status (`502 Bad Gateway` during audit):** During the live audit probe on `https://localhost:3443/api/v1/catalog/*`, the externally managed container `superez-local-shared-api` (`nginx/1.31.10`) returned `HTTP 502` because the upstream API backend service inside the dev stack was not running at audit time (per `AGENTS.md`, we did not restart or modify external runtime processes). In consequence:
   - End-to-end browser verification used the exact canonical `/api/v1/catalog/products` JSON schema from `apps/api/src/modules/catalog/routes.ts` served by the verification harness (including polluted soft-deleted/archived/draft/illustrative/non-Phu-Quoc records and `503`/`empty` resilience checks).
   - When the local API backend is started via `./scripts/local/start-development.ps1`, `PhuQuocCommerceGateway` automatically displays live published Phu Quoc categories directly from PostgreSQL `superez_catalog.published_products`; when the API is unavailable (`502`/`503`), it fails cleanly with zero fake categories, a Retry button, and a working Primary CTA to `/destinations/phu-quoc/itinerary`.
2. **Physical Hardware Devices (`NOT TESTED`):** Verification ran on Desktop Chrome 159 (with Mobile/Tablet DPR, touch emulation, and `prefers-reduced-motion`). Real physical iOS/Android devices and physical 4K/Ultrawide monitors remain **`NOT TESTED`** until Owner device check.
3. **Full Phu Quoc Commerce Page Scope:** Per task boundaries, `/destinations/phu-quoc/itinerary` retains its existing canonical `PhuQuocCatalog` implementation (not redesigned in `WEB-PQ-GATEWAY`).
