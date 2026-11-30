# DA NANG CONTEXTUAL COMMERCE — PRE-IMPLEMENTATION SOURCE CODE AUDIT

- **Document ID:** `DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT`
- **Target Route:** `/destinations/da-nang`
- **Target Workspace:** `@superez/web` (`apps/web/`)
- **Execution Mode:** `AUDIT_AND_PLAN_ONLY`
- **Implementation Authorization:** `IMPLEMENTATION_NOT_APPROVED`

---

## 1. Executive Summary

This read-only pre-implementation audit verifies the live `SuperEZTour` monorepo against Implementation Plan V1 for `/destinations/da-nang` and establishes an authoritative architectural baseline for Implementation Plan V2.

Key audit conclusions (`VERIFIED`):
1. **Active Monorepo & Remediation State:** Active work on branch `main` (`HEAD: ccea808c8d7eee2f0712ac5d774b89c6ac088777`) contains uncommitted backend and contract changes belonging exclusively to **Task 03.3B — Lead Management API** (`apps/api/*`, `packages/contracts/admin/v1/*`, `audit-evidence/task03.3b-*`) plus one tracked root notebook deletion (`de_kiem_tra_cay_quyet_dinh_C45_hoan_thanh.ipynb`) flagged as `UNEXPECTED_REMOVAL` in Task 03.3B's integrity report. `apps/web/` currently has zero uncommitted modifications.
2. **Legacy Root `src/` Duplicate Directory (`VERIFIED`):** A residual root `src/` directory (13 files) coexists beside the authoritative `apps/web/src/` workspace (155 files). All changes must target `apps/web/src/` exclusively; root `src/` must never be edited or imported.
3. **Existing Commerce & Preview Primitives Missed by V1 (`VERIFIED`):** `TourQuickPreview.jsx` (`apps/web/src/components/common/TourQuickPreview/TourQuickPreview.jsx`) and `ExperienceDrawer.jsx` (`apps/web/src/components/common/ExperienceDrawer/ExperienceDrawer.jsx`) already exist, alongside `SIGNATURE_JOURNEYS`, `TRAVEL_THEMES`, and `CORE_TRAVEL_SERVICES` in `apps/web/src/data/vietnamDestinations.js`. However, no shared pricing calculator, booking-mode resolver, publication-status filter, or product detail route currently exists.
4. **Hanoi-Only Backend Consultation Gate (`VERIFIED` / `BLOCKED` for live DB intake on Da Nang):** Both frontend (`consultationModel.js` lines 35–52; `consultationIntake.js` lines 1–13) and backend (`apps/api/src/modules/leads/validation.ts` lines 54–56) strictly gate live `POST /api/v1/leads` persistence to `destinationId === 'ha-noi'` and Hanoi/Home routes. On `/destinations/da-nang`, `QuoteModal` renders `LegacyQuoteForm`, which safely displays `unavailableCopy` without network transmission (and disables inputs when `import.meta.env.PROD === true`). Live Da Nang lead persistence and structured product payload fields require a separate future backend task after Task 03.3B closes.
5. **Da Nang Anchor & Footer Discrepancies (`VERIFIED`):** `AirplanePortalScene.jsx` renders `id="hero-portal"` (line 575), not `#hero`. `DestinationFooter.jsx` (lines 44–58) hardcodes Da Nang anchor links to `#guide`, `#flights`, and `#transportation`—which would become broken anchors if `LocalGuideDocuScene`, `Flight3DScene`, and `VehicleShowcase3D` are removed from `DaNangExperiencePage.jsx` without updating `DestinationFooter.jsx`.
6. **Baseline Verification (`VERIFIED`):** All non-mutating baseline checks passed (`validate:locales`: PASS, `validate:contracts`: PASS, `@superez/web` unit tests: 39/39 PASS, `@superez/api` unit tests: 13/13 PASS, `typecheck`: PASS, `build:web`: PASS).

---

## 2. Repository State

### 2.1 Git & Workspace Snapshot (`VERIFIED`)
- **Repository Root:** `d:\workplace\SuperEZTour`
- **Monorepo Manager:** Native npm Workspaces (`package.json` lines 9–12: `"workspaces": ["apps/*", "packages/*"]`, Node engine `>=24 <25`).
- **Current Branch:** `main`
- **Current HEAD:** `ccea808c8d7eee2f0712ac5d774b89c6ac088777` (`ccea808 update source code`)
- **Recent Commit History (`git log -5 --oneline`):**
  - `ccea808` — `update source code`
  - `c98f35d` — `feat: initialize api and web applications with monorepo structure`
  - `e32bfc3` — `feat: implement Screen 7 Cinematic Travel Journey and destination page architecture for Hanoi`
  - `63a77ef` — `feat: implement Hanoi Screen 6 interactive 3D map with smooth exploration and runtime stabilization`
  - `032b248` — `fix map3D`

### 2.2 Pre-Existing Uncommitted Changes (`VERIFIED`)
Inspected via `git status --short` and `git diff --stat`:
- **Modified tracked files (7 in `apps/api/`, 0 in `apps/web/`):**
  - `apps/api/.env.example`
  - `apps/api/package.json`
  - `apps/api/src/app.ts`
  - `apps/api/src/config/env.ts`
  - `apps/api/src/modules/admin/routes.ts`
  - `apps/api/tests/integration/admin.test.ts`
  - `apps/api/tests/integration/postgres.test.ts`
- **Deleted tracked file (1 at repo root):**
  - `de_kiem_tra_cay_quyet_dinh_C45_hoan_thanh.ipynb` (recorded as `UNEXPECTED_REMOVAL` in `audit-evidence/task03.3b-lead-management-implementation/resume-01/final-source-integrity.txt` line 34).
- **Untracked paths (Task 03.3B artifacts, migrations, modules, contracts, and evidence):**
  - `TASK03_3B_LEAD_MANAGEMENT_API_IMPLEMENTATION_REPORT.md`
  - `TASK03_3B_LEAD_MANAGEMENT_FOCUSED_SOURCE_SECURITY_AUDIT.md`
  - `apps/api/LEAD_MANAGEMENT_LOCAL.md`
  - `apps/api/migrations/003_lead_management_state.sql`, `004_lead_management_history.sql`, `005_lead_management_indexes.sql`
  - `apps/api/src/modules/admin-leads/`
  - `apps/api/tests/integration/admin-leads.test.ts`, `apps/api/tests/support/`, `apps/api/tests/unit/disposable-target.test.ts`
  - `audit-evidence/task03.3b-focused-source-security-audit/`, `audit-evidence/task03.3b-lead-management-implementation/`
  - `packages/contracts/admin/v1/LEADS.md`, `packages/contracts/admin/v1/lead-schemas.json`

### 2.3 Documentation Conventions (`VERIFIED`)
Canonical project documentation resides under `docs/`:
- `docs/architecture/` (`SYSTEM_ARCHITECTURE.md`, `DATABASE_ARCHITECTURE.md`)
- `docs/audits/` (`SUPER_EZ_FULL_ARCHITECTURE_AUDIT.md`, `TASK03_3_ADMIN_AUTHENTICATION_LEAD_MANAGEMENT_SOURCE_ARCHITECTURE_AUDIT.md`)
- `docs/decisions/` (`ADR.md`)
- `docs/features/` (`CONSULTATION.md`, `DA_NANG.md`, `HANOI.md`)
- `docs/guidelines/` (`DEVELOPMENT.md`, `LOCALIZATION.md`)
- `docs/operations/` (`DEPLOYMENT.md`, `SUPABASE.md`)

Following `docs/audits/` conventions, both Task 01 deliverables are placed inside `docs/audits/`.

---

## 3. Verified Architecture

### 3.1 Workspace Boundaries (`VERIFIED`)
- **`@superez/web` (`apps/web/`):** React 18.3.1, Vite 6.0.1, `react-router-dom` 6.28.0, `gsap` 3.15.1, `lenis` 1.3.27, `three` 0.187.0, `maplibre-gl` 6.18.0, `swiper` 11.1.15, `lucide-react` 0.460.0 (`apps/web/package.json` lines 12–23).
- **`@superez/api` (`apps/api/`):** Fastify 5, TypeScript ~5.9, `pg` 8 (`apps/api/package.json` lines 20–32).
- **`@superez/contracts` (`packages/contracts/`):** Zero-dependency shared schemas and pure validators (`packages/contracts/index.js` lines 1–90; `consultation/v1/*.json`; `admin/v1/*`).
- **Residual Orphan Root `src/` (`VERIFIED`):** Contains 13 legacy pre-monorepo files (`src/App.jsx`, `src/context/ConsultationContext.jsx`, etc.). Root `package.json` delegates `dev:web`, `build:web`, and `test` exclusively to `--workspace @superez/web` (`package.json` lines 14–19). Root `src/` is inactive dead weight and must remain untouched until an authorized cleanup task.

### 3.2 Routing Conventions (`VERIFIED`)
Inspected in `apps/web/src/App.jsx` (lines 23–45):
- `/` → `<HomeRoute />`
- `/destinations/da-nang` → `<DestinationPage slugProp="da-nang" />`
- `/destinations/:slug` → `<DestinationPage />` (publishes `'ha-noi'` and `'da-nang'`; renders Coming Soon consultation card for the other 8 destinations in `DestinationPage.jsx` lines 17–26, 163–208)
- `*` → `<Navigate to="/" replace />`
- **Finding (`VERIFIED`):** Zero product listing routes (`/private-packages`, `/daily-tours`, etc.), zero product detail routes (`/products/:slug`, etc.), and zero cart/checkout routes exist in `apps/web/src/App.jsx`.

---

## 4. Existing Commerce Capabilities

| Capability | Status | Repository Evidence | Reusability Assessment |
|---|---|---|---|
| **Destination Registry** | `VERIFIED` (Exists) | `apps/web/src/data/vietnamDestinations.js` (`VIETNAM_REGIONS`, `VIETNAM_DESTINATIONS`, lines 11–365) | **REUSE** canonical destination IDs (`'da-nang'`, etc.). |
| **Homepage Curated Journeys & Themes** | `VERIFIED` (Exists, Partial) | `apps/web/src/data/vietnamDestinations.js` (`SIGNATURE_JOURNEYS` lines 370–695, `TRAVEL_THEMES` lines 700–974, `CORE_TRAVEL_SERVICES` lines 979–1068) | **ADAPT / ALIGN** concepts, but lacks structured pricing models, publication states, mock-data flags, and booking-mode metadata. |
| **Product Catalog / Collection Service** | `NOT_FOUND` | No `features/commerce/` or catalog service exists in `apps/web/src/` | **CREATE** minimal shared catalog & collection module. |
| **Product Quick Preview** | `VERIFIED` (Exists, Partial) | `apps/web/src/components/common/TourQuickPreview/TourQuickPreview.jsx` (lines 1–476) | Centered modal used by Homepage `SignatureJourneys.jsx`. Does **not** pause `Lenis` (`getLenis()`), hardcodes tour-only service icons/badges, lacks Desktop Slide-over / Mobile Bottom Sheet layout, and lacks option/pricing support. Keep untouched for Homepage stability; build shared commerce `ProductQuickPreview` drawer/sheet (reusing `ExperienceDrawer` + `QuoteModal` Lenis/inert accessibility patterns). |
| **Theme Discovery Drawer** | `VERIFIED` (Exists) | `apps/web/src/components/common/ExperienceDrawer/ExperienceDrawer.jsx` (lines 1–409) | Right slide-in drawer (Desktop) / Bottom sheet (Mobile) bound to `TRAVEL_THEMES`. Demonstrates responsive sheet CSS pattern, though missing `getLenis()?.stop()`. |
| **Product Detail Page** | `NOT_FOUND` | `SignatureJourneys.jsx` line 58 navigates `tour.route` to `/destinations/da-nang` (destination hub, not a PDP) | **DEFER** full standalone PDP route or implement safe interim behavior per Plan V2 §15. |
| **Pricing Calculator** | `NOT_FOUND` | Only static display strings (`priceFromKr` / `priceFromVi` in `TourQuickPreview.jsx` line 210) | **CREATE** pure framework-independent pricing module. |
| **Booking / Checkout / Cart / Order / Availability** | `NOT_FOUND` | Zero cart, checkout, payment, availability, or order modules exist in `apps/web/` or `apps/api/` | **OUT OF SCOPE / DEFERRED**; resolve CTAs strictly against verified consultation capability. |
| **Consultation & Lead Intake** | `VERIFIED` (Exists, Protected) | `ConsultationContext.jsx`, `QuoteModal.jsx`, `QuickConsultationForm.jsx`, `consultationModel.js`, `apps/api/src/modules/leads/*` | **REUSE** frontend `openNewConsultation` via adapter; backend is **PROTECTED**. |

> **Domain Directory Check (`VERIFIED`):** Inspection of `apps/web/src/features/` confirms only `destinations/` exists today. Introducing `apps/web/src/features/commerce/` creates **zero** duplicate domain conflict.

---

## 5. Da Nang Component Audit

All 15 components referenced in Implementation Plan V1 were verified directly in `apps/web/src/features/destinations/`:

| # | Component | Verified Path (`apps/web/src/features/destinations/...`) | Shared Usage | DOM `id` | State / Context Dependencies | GSAP / ScrollTrigger | WebGL / Canvas | Cleanup Mechanism | Proposed Disposition |
|---|---|---|---|---|---|---|---|---|---|
| 0 | `DaNangExperiencePage` | `components/DaNang/DaNangExperiencePage.jsx` (L1–91) | Da Nang only | Wrapper `.dest-theme-da-nang` | Props: `destination`, `onOpenConsultModal` | Lazy-loads `FlyThroughScene` | Indirect | Child `ErrorBoundary isolated` | **ADAPT** (12-section orchestrator) |
| 1 | `AirplanePortalScene` | `components/AirplanePortal/AirplanePortalScene.jsx` (L1–773) | Da Nang only (`HanoiExperiencePage` uses `HanoiAwakeningHero`) | `id="hero-portal"` (L575) — **Note:** V1 assumed `#hero`! | Props: `heroData`; scrolls to `#trip-builder` (L694) & `#discover` (L570) | `gsap.context()` pinned scrub timeline + mouse/magnetic listeners | None (DOM layers) | `ctx.revert()` (L566) + listener removal (L109, L157) | **KEEP** (provide `#hero` wrapper or preserve `#hero-portal` mapping) |
| 2 | `FlyThroughScene` | `components/FlyThrough/FlyThroughScene.jsx` (L1–698) | Da Nang only (lazy chunk) | `id="discover"` (L580) | Props: `introData`; local `activeStage`, `stageName` | `ScrollTrigger.create` (`pin: true` when `!reduceMotion`) + `ScrollTrigger.refresh()` on resize | **Three.js `WebGLRenderer`** (`vendor-three` async chunk) | `cancelAnimationFrame`, `scrollTriggerInstance.kill()`, mesh/material/texture `.dispose()`, `renderer.forceContextLoss()` (L547–576) | **KEEP** |
| 3 | `Accommodation3DScene` | `components/Accommodation3D/Accommodation3DScene.jsx` (L1–593) | Da Nang only currently | `id="accommodation"` (L420) | `useTripBuilder()` (`preselectService`), `useLanguage()` | `gsap.matchMedia()` (`pin: true`, `+=240%` desktop / `+=150%` mobile, skipped on `reduceMotion`) | **2D `<canvas>`** water ripple loop (L72–117; **missing** `reduceMotion` guard) | `mm.revert()`, `cancelAnimationFrame`, resize removal | **KEEP** |
| 4 | `Interactive3DMap` | `components/Interactive3DMap/Interactive3DMap.jsx` (L1–1536) | **SHARED** with `HanoiExperiencePage` (L56) | `id="attractions"` | `useTripBuilder()` (`toggleAttraction`), `useLanguage()` | `useAtlasScrollDiscovery` (`ScrollTrigger` pin on Hanoi `travel-atlas`; unpinned `legacy-3d` on Da Nang) | **MapLibre GL WebGL** (`esri-satellite` + `terrain-dem`) | `map.remove()`, observer & listener teardown | **KEEP / PROTECTED SHARED** (do not alter Hanoi behavior) |
| 5 | `CulinaryFilmScene` | `components/CulinaryFilm/CulinaryFilmScene.jsx` (L1–466) | Da Nang only (`Hanoi` uses `HanoiTaste3D`) | `id="culinary"` (L265) | `useTripBuilder()` (`toggleCulinary`), `useLanguage()` | `gsap.matchMedia()` (`pin: true`, `+=360%` desktop / `+=260%` tablet; deps `[dishes.length]`) | None | `mm.revert()` (L259) | **KEEP** |
| 6 | `ItineraryStickyTimeline` | `components/ItinerarySticky/ItineraryStickyTimeline.jsx` (L1–639) | **SHARED** with `HanoiExperiencePage` (L61; branches `cinematic-journal` vs Da Nang `legacy-sticky`) | `id="itinerary"` (L410) | `useTripBuilder()` (`applyItinerary`), `useLanguage()`, `getLenis()` | `gsap.matchMedia()` (`pin: true`, `+=${totalDays * 85}%` desktop; deps `[days.length, activeItineraryId]`) | SVG stroke progress | `mm.revert()` (L406) | **KEEP / PROTECTED SHARED** |
| 7 | `ExperiencesCinematicSequence` | `components/ExperiencesSequence/ExperiencesCinematicSequence.jsx` (L1–133) | Da Nang only | `id="services"` (L70) | Props: `ecosystemData`; clicks scroll to `srv.targetId` | `gsap.matchMedia()` (`pin: true`, horizontal scrub) | None | `mm.revert()` (L59) | **REMOVE_FROM_RENDER_TREE** (retain source file) |
| 8 | `LocalGuideDocuScene` | `components/LocalGuideDocu/LocalGuideDocuScene.jsx` (L1–178) | Da Nang only | `id="guide"` (L76) | `useTripBuilder()` (`preselectService('guide')`), `useLanguage()` | `gsap.context()` (`pin: true`, `+=130%` unconditional on mobile too!) | None | `ctx.revert()` (L68) | **REMOVE_FROM_RENDER_TREE** (retain source file; update `DestinationFooter` `#guide` link) |
| 9 | `Flight3DScene` | `components/Flight3D/Flight3DScene.jsx` (L1–203) | Da Nang only | `id="flights"` (L85) | `useTripBuilder()` (`preselectService('flights')`) | `gsap.matchMedia()` (`pin: true`, `+=140%`) | SVG path | `mm.revert()` (L77) | **REMOVE_FROM_RENDER_TREE** (retain source file; update `DestinationFooter` `#flights` link) |
| 10 | `VehicleShowcase3D` | `components/VehicleShowcase3D/VehicleShowcase3D.jsx` (L1–212) | Da Nang only | `id="transportation"` (L70) | `useTripBuilder()` (`preselectService('transportation')`), `useLanguage()` | `gsap.context()` (`pin: true`, `+=120%` unconditional on mobile too!) | None | `ctx.revert()` (L56) | **REMOVE_FROM_RENDER_TREE** (retain source file; update `DestinationFooter` `#transportation` link) |
| 11 | `TimeTransformationScene` | `components/TimeTransformation/TimeTransformationScene.jsx` (L1–184) | Da Nang only | `id="why-private"` (L115) | Props: `privateValuesData`, `useLanguage()` | `gsap.matchMedia()` (`pin: true`, `+=200%`) | None | `mm.revert()` (L108) | **REMOVE_FROM_RENDER_TREE** (retain source file) |
| 12 | `CinematicEndingScene` | `components/CinematicEnding/CinematicEndingScene.jsx` (L1–122) | **SHARED** with `HanoiExperiencePage` (L79) | `id="final-cta"` (L65) | `useConsultation()`, `useLanguage()` | `gsap.context()` (`pin: true`, `+=120%`, `refreshPriority: -20`) | None | `ctx.revert()` (L49) | **REMOVE_FROM_RENDER_TREE** on Da Nang only (retain file untouched for Hanoi!) |
| 13 | `CustomerStories` | `components/CustomerStories/CustomerStories.jsx` (L1–95) | **SHARED** with `HanoiExperiencePage` (L74) | `id="stories"` (L13) | Props: `storiesData`, `useLanguage()` | None (normal document flow) | None | Returns `null` cleanly when `!stories.length` (L10) | **REUSE** (pass verified stories only; `[]` hides cleanly) |
| 14 | `TripBuilderMorph` | `components/TripBuilderMorph/TripBuilderMorph.jsx` (L1–877) | **SHARED** with `HanoiExperiencePage` (L69) | `id="trip-builder"` | `useTripBuilder()`, `useLanguage()`, `submitConsultation` | Calls `ScrollTrigger.refresh()` on step height change | None | Standard React unmount | **KEEP / PROTECTED SHARED** |
| 15 | `DestinationFooter` | `components/DestinationFooter/DestinationFooter.jsx` (L1–168) | **SHARED** with `HanoiExperiencePage` (L83) | `id="footer"` (L18) | Props: `destination`, `useLanguage()`, `companyInfo` | None | None | Standard React unmount | **ADAPT** (fix Da Nang `#guide`, `#flights`, `#transportation` links on L44–58 so they point to `#essentials` instead of removed scenes, leaving Hanoi branch untouched) |

---

## 6. Navigation Audit

1. **`DestinationHeader.jsx` (`apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx`, lines 1–469) — `VERIFIED`:**
   - Consumes `getDestinationNav(destination?.id || destination?.slug)` from `destinationNav.config.js` (line 30).
   - **Scroll Spy:** Uses `IntersectionObserver` (`rootMargin: '-80px 0px -55% 0px'`, `threshold: [0, 0.2, 0.5]`, lines 85–100) observing `navItems.map(i => i.sectionId)`. Missing DOM elements are safely filtered out via `.filter(Boolean)` (line 81).
   - **Anchor Scrolling:** `scrollToSection(id)` (lines 132–155) calls `ScrollTrigger.sort()` and `ScrollTrigger.refresh()`, then scrolls via `lenis.scrollTo(element, { offset: -76, duration: 1.2 })` (or `window.scrollTo` fallback). Note: `scrollToSection` currently uses `<button>` elements and does **not** update `window.history.replaceState(null, '', '#' + id)` or handle initial URL `#hash` deep-linking on `DestinationPage` mount (`DestinationPage.jsx` line 75 unconditionally calls `window.scrollTo(0, 0)` on `[slug]`).
   - **Mobile Drawer:** Locks `document.body.style.overflow = 'hidden'` and traps `Escape`, rendering numbered items `01. ... 07.` automatically from `navItems` (lines 404–425).
   - **Desktop Overflow Risk (`VERIFIED`):** Increasing Da Nang `navItems` from 6 items to 7 items (`#discover`, `#private-packages`, `#attractions`, `#daily-tours`, `#vouchers`, `#essentials`, `#trip-builder`) alongside the logo, destination badge, KO/VI switcher, `1900 8899` hotline (`!isHanoi`), and primary CTA button requires responsive CSS breakpoint verification at `1024px–1366px` so `.dest-header-nav` never overflows horizontally.
2. **`destinationNav.config.js` (`apps/web/src/features/destinations/data/destinationNav.config.js`, lines 9–101) — `VERIFIED`:**
   - `'da-nang'` (lines 10–54) is cleanly isolated from `'ha-noi'` (lines 56–100) and `'default'` (lines 102–132). Updating `'da-nang'` entries has zero effect on `'ha-noi'`.
3. **Global Home Header (`Header.jsx`, `MegaMenu.jsx`, `MobileMenu.jsx`) — `VERIFIED`:**
   - Rendered only inside `HomeRoute.jsx` (`/`), not on `/destinations/:slug`. Out of scope for Da Nang page internal navigation, though `MegaMenu.jsx` links to `/destinations/da-nang`.

---

## 7. Consultation Integration Audit

### 7.1 Actual Function Signatures & Draft Model (`VERIFIED`)
- **`openNewConsultation(rawOptions = {})` (`ConsultationContext.jsx` lines 166–269):**
  - Supported `options` properties read by `openNewConsultation`:
    - `source` (string; falls back to `'travel-theme' | 'signature-journey' | 'destination-card' | 'direct'`)
    - `destinationId` / `destinationSlug` / `destination` / `id` → canonicalized via `resolveCanonicalDestinationId(...)` (`'da-nang'`)
    - `themeId`, `themeTitle`
    - `tourId` / `journeyId`, `tourTitle` / `journeyTitle`
    - `duration` (e.g., `'3d2n' | '4d3n' | '5d4n' | 'custom'`)
    - `travelers` / `groupSize` (string, e.g., `'2'`, `'3-5'`, `'6-10'`)
    - `contactMethod` (`'phone' | 'kakao' | 'zalo'` in legacy form)
    - `specialRequests` (string)
  - **Audit Finding (`VERIFIED`):** `openNewConsultation` at line 252 hardcodes `departureDate: ''` even if `options.departureDate` is passed! Calling `updateConsultation({ departureDate })` immediately after `openNewConsultation`, or reading `options.departureDate || ''` inside `ConsultationContext.jsx` (`apps/web/`), is required if departure date prefill is desired in `LegacyQuoteForm`.

### 7.2 Contract & Backend Capability Matrix (`VERIFIED`)
Inspected against `packages/contracts/consultation/v1/request.schema.json` (`additionalProperties: false`), `packages/contracts/index.js` (`ENTRY_SOURCES`), `consultationModel.js`, and `apps/api/src/modules/leads/validation.ts`:

| Field Requirement (§3.5) | Frontend `LegacyQuoteForm` (`da-nang` today) | Canonical v1 Schema (`request.schema.json`) | `@superez/api` Domain Validation (`validation.ts`) | Status |
|---|---|---|---|---|
| **Destination (`'da-nang'`)** | Supported (`formData.destinationId = 'da-nang'`) | Allowed by JSON Schema (`maxLength: 64`) | **REJECTED** at line 54 (`input.destinationId !== 'ha-noi'` → `422 DESTINATION_DISABLED`) and line 56 (`INVALID_ENTRY_ROUTE`) | **FRONTEND_SUPPORTED / BACKEND_BLOCKED** |
| **Product identifier** | Stored in `draft.journeyId` (in-memory UI context) | Only `trip.itineraryId` (`string \| null`, max 80) | **REJECTED** unless in `HANOI_ITINERARIES` (`'3d2n'`, `'hanoi-halong-5d4n'`) at line 73 | **ADAPTER_VIA_NOTES / BACKEND_DEFERRED** |
| **Product name** | Displayed in header badge via `draft.journeyTitle` | No dedicated field (`additionalProperties: false`) | No dedicated column | **FRONTEND_SUPPORTED (UI + `specialRequests` adapter)** |
| **Requested date** | Supported (`formData.travelDate`, requires `departureDate` prefill fix in `ConsultationContext`) | `trip.departure: { status, date }` (`YYYY-MM-DD`) | Supported (`>= seoulToday()`) | **FRONTEND_SUPPORTED** |
| **Number of travelers** | Coarse string buckets (`'1'`, `'2'`, `'3-5'`, `'6-10'`, `'10+'`) in `LegacyQuoteForm` | `trip.guests: { adults: 1..999, children: 0..999 }` | Supported | **FRONTEND_ADAPTER_REQUIRED** (map exact headcount to bucket + structured note) |
| **Selected product options** | No dedicated field; serializable into `notes` (`specialRequests`) | No dedicated field; `trip.specialRequests` (`<= 1000` chars) | `trip.specialRequests` (rejects `\0`) | **ADAPTER_VIA_NOTES (`<= 1000` chars)** |
| **Vehicle type** | No dedicated field in `QuoteModal` (exists only in `TripBuilderMorph`) | No dedicated field | No dedicated field | **ADAPTER_VIA_NOTES** |
| **Estimated price & Currency** | No dedicated field | No dedicated field | No dedicated field | **ADAPTER_VIA_NOTES (Explicitly tagged illustrative)** |
| **Customer notes** | Supported (`formData.notes`) | `trip.specialRequests` (`maxLength: 1000`) | Supported (`<= 1000` chars) | **SUPPORTED** |

> **Critical Conclusion (`VERIFIED`):** On `/destinations/da-nang`, `QuoteModal` currently renders `LegacyQuoteForm`, whose `submitConsultation()` (`consultationModel.js` line 60) returns `{ status: 'unavailable' }` without sending network traffic, and disables PII inputs in production builds (`QuoteModal.jsx` lines 700, 756). Under **Section 15 (Backend Remediation Protection)**, we must **not** modify `apps/api` or `packages/contracts`. Instead, Plan V2 defines a clean **Frontend Consultation Adapter** (`commerceConsultationAdapter.js`) that maps product context into `ConsultationContext` using valid `ENTRY_SOURCES` (`'signature-journey'`, `'premium-services'`, `'destination-page'`) and structured, bounded `specialRequests` (`<= 1000` chars), ready for zero-rewrite handoff once a future backend task enables `'da-nang'` in `QuickConsultationForm` and `@superez/api`.

---

## 8. Localization Audit

1. **Architecture & Persistence (`VERIFIED`):**
   - `LanguageContext.jsx` (lines 18–46) defaults to `'ko'`, persists to `localStorage['superez_language']`, updates `document.documentElement.lang`, and exposes `{ language, setLanguage, toggleLanguage, t, isKorean }`.
2. **Dictionary Parity Validator (`VERIFIED`):**
   - `scripts/validation/validate-locales.mjs` strictly enforces 100% key, nesting, non-empty string, and array-length parity across:
     1. `apps/web/src/locales/ko.json` ↔ `apps/web/src/locales/vi.json` (`429` keys verified).
     2. `apps/web/src/locales/destinations/da-nang/ko.json` ↔ `apps/web/src/locales/destinations/da-nang/vi.json` (`472` keys verified).
3. **Catalog & Destination Localization Convention (`VERIFIED`):**
   - Global UI chrome (`nav`, `destinationNav`, `modal`, `tourPreview`) uses `ko.json` / `vi.json` via `t('...')`.
   - Destination-scoped content (`da-nang.config.js` + `locales/destinations/da-nang/{ko,vi}.json`) loads lazily inside the destination chunk (`docs/guidelines/LOCALIZATION.md` line 19) so Homepage visitors never download destination payloads.
   - Product/catalog entities in `vietnamDestinations.js` use structured localized fields (`{ ko: '...', vi: '...' }` or `*Kr`/`*Vi`).
   - **Recommendation for V2:** Place shared commerce UI chrome strings (labels like `예상 총액`, `1인 기준`, `1대 기준`, `맞춤 견적 요청`, filter labels, validation notices) in a lazily imported commerce locale module (or `destinations/da-nang/{ko,vi}.json` + `ko.json`/`vi.json` with strict 1:1 parity), and use structured `{ ko, vi }` localized objects on catalog items so **zero** KO/VI mixing can ever occur.

---

## 9. GSAP and WebGL Audit

1. **Coordinator Lifecycle (`DestinationPage.jsx` lines 73–157) — `VERIFIED`:**
   - Lifecycle 1 (`[slug]`): `window.scrollTo(0, 0)`, `initSmoothScroll()`, 250ms `ScrollTrigger.sort()` + `ScrollTrigger.refresh()`, and `destroySmoothScroll()` on unmount.
   - Lifecycle 3 (`[language, destination]`): Waits for `document.fonts.ready` + double `requestAnimationFrame` before `ScrollTrigger.refresh()`—preserving scroll position and WebGL contexts on `KO ↔ VI` switches.
2. **Active Pinned Scenes Remaining in the Approved 12-Section Da Nang Tree (`VERIFIED`):**
   - `01 AirplanePortalScene` (`gsap.context`, pinned scrub)
   - `02 FlyThroughScene` (`ScrollTrigger.create`, pinned Three.js camera scrub when `!reduceMotion`)
   - `03 Accommodation3DScene` (`gsap.matchMedia`, pinned `+=240%` desktop / `+=150%` mobile)
   - `05 Interactive3DMap` (`legacy-3d` mode on Da Nang — **not** pinned on Da Nang; MapLibre WebGL canvas)
   - `07 CulinaryFilmScene` (`gsap.matchMedia`, pinned `+=360%` desktop / `+=260%` tablet; `deps: [dishes.length]`)
   - `09 ItineraryStickyTimeline` (`gsap.matchMedia`, pinned `+=${totalDays * 85}%` desktop / `65%` tablet; `deps: [days.length, activeItineraryId]`)
3. **Identified Lifecycle Weaknesses to Address in V2 (`VERIFIED`):**
   - **Overlay vs. Lenis Mismatch:** `QuoteModal.jsx` (lines 792–794, 820) properly pauses/resumes `getLenis()` and sets `inert` on background siblings, whereas `TourQuickPreview.jsx` and `ExperienceDrawer.jsx` only set `document.body.style.overflow = 'hidden'` (leaving Lenis smooth wheel active behind the overlay!). Any Quick Preview drawer opened on `/destinations/da-nang` **must** stop `Lenis`, apply `data-lenis-prevent`, lock `body` overflow, set `inert` on background siblings, and restore focus + Lenis without triggering spurious `ScrollTrigger.refresh()` jumps.
   - **Dynamic Height Changes Above Pinned Sections:** Section `06` (`DaNangDailyTours`) sits **above** pinned Sections `07` (`CulinaryFilmScene`) and `09` (`ItineraryStickyTimeline`). If category filtering in Section `06` changes the vertical height of Section `06`, `CulinaryFilmScene` and `ItineraryStickyTimeline` pin start/end offsets below it would become stale unless (a) Section `06` maintains a stable single-row horizontal track height across non-empty filters and (b) triggers a debounced `requestAnimationFrame(() => ScrollTrigger.refresh())` whenever height changes.
   - **Reduced Motion Gap in `Accommodation3DScene`:** `Accommodation3DScene.jsx` (lines 72–117) runs an infinite 2D canvas `requestAnimationFrame` water-ripple loop even when `prefers-reduced-motion: reduce` is active. All new commerce components and Quick Preview transitions must strictly honor `@media (prefers-reduced-motion: reduce)`.

---

## 10. Backend Remediation Protection

1. **Active Remediation Status (`VERIFIED`):**
   - `TASK03_3B_LEAD_MANAGEMENT_API_IMPLEMENTATION_REPORT.md` (line 3) is currently in state **`TASK03_3B_PARTIALLY_COMPLETE · REMEDIATION_REQUIRED · STAGE_B0_PASS`**.
   - Uncommitted work spans `apps/api/`, `packages/contracts/admin/v1/`, and `audit-evidence/task03.3b-*`, plus the tracked deletion of `de_kiem_tra_cay_quyet_dinh_C45_hoan_thanh.ipynb`.
2. **Strict Protection Rules Enforced:**
   - Zero modifications to `apps/api/**`, `packages/contracts/**`, `audit-evidence/task03.3*`, root `TASK03_3*` reports, `package.json`, or `package-lock.json`.
   - **Source-Integrity Manifest Note:** Task 03.3B's `protected-files-baseline-b.sha256` hashes all 13 existing files in `docs/**`. This audit did **not** modify any existing file in `docs/**`; it only created two new standalone files in `docs/audits/`. Before re-running Task 03.3B's own final checkout gate, the repository owner should be aware of these two new untracked planning documents alongside Task 03.3B's untracked files.

---

## 11. Baseline Verification

Executed in read-only / non-DB mode on `2026-11-29`:

| Check | Command | Status | Result / Evidence | Pre-existing Issues / Warnings |
|---|---|---|---|---|
| **Locale Parity** | `npm run validate:locales` | **PASS** (`0`) | Global UI `429` keys PASS; Da Nang `472` keys PASS | None |
| **Public Contracts** | `npm run validate:contracts` | **PASS** (`0`) | Verified 4 v1 schemas in `packages/contracts/consultation/v1` | None |
| **Frontend Unit & Integration Tests** | `npm run test --workspace @superez/web` | **PASS** (`0`) | **39 / 39 passed** (`149.5ms`) across `consultationModel.test.js`, `consultationIntegration.test.js`, `destinations.localization.test.js` | None |
| **Backend Unit & Injection Tests** | `npm run test --workspace @superez/api` | **PASS** (`0`) | **13 / 13 passed** (`714.9ms`) across `tests/unit/*.test.ts` | None |
| **Backend Typecheck** | `npm run typecheck` | **PASS** (`0`) | `tsc -p tsconfig.typecheck.json --noEmit` clean | None |
| **Frontend Production Build** | `npm run build:web` | **PASS** (`0`) | Built in `7.20s` (`1,770` modules). Baseline chunks: `DaNangExperiencePage`: `57.99 kB` JS (`16.64 kB` gzip) + `66.94 kB` CSS (`11.66 kB` gzip); `da-nang.config`: `82.26 kB` (`29.74 kB` gzip); `FlyThroughScene`: `13.72 kB` (`5.77 kB` gzip) | Pre-existing Vite warning: `vendor-three` (`529.28 kB`) and `maplibre-gl` (`1,114.54 kB`) exceed 500 kB chunk warning threshold |
| **Whitespace / Patch Check** | `git diff --check` | **PASS** (`0`) | Zero whitespace errors | Pre-existing Git CRLF advisory warning on 3 modified `apps/api` files |
| **Lint Script** | `npm run lint` | **NOT_RUN** (`NOT_FOUND`) | Inspected root, `apps/web`, and `apps/api` `package.json`: no `lint` script or ESLint dependency exists | Pre-existing absence of linter |
| **API PostgreSQL Integration Suites** | `npm run test:integration --workspace @superez/api` | **NOT_RUN** | Skipped intentionally to avoid starting/mutating local PostgreSQL clusters owned by Task 03.3B remediation | Protected by §0 & §15 |
| **Live Browser Web Vitals / Runtime** | Dev server + Playwright runtime metrics | **NOT_RUN** | No dev server started during static audit; baseline JS/CSS transfer sizes recorded above; runtime LCP/CLS/INP procedure defined for Task 06 | Deferred to Task 06 |

---

## 12. Verified Findings

1. **`VERIFIED` — Monorepo Active Frontend Path:** `apps/web/src/` is the sole active web source root; root `src/` is an unused pre-monorepo remnant.
2. **`VERIFIED` — Existing Overlay Primitives:** `QuoteModal.jsx` implements the gold-standard overlay pattern for Destination pages (`inert` sibling isolation + `getLenis()` pause/resume + safe focus fallback), whereas `TourQuickPreview.jsx` and `ExperienceDrawer.jsx` omit `Lenis` pause/resume.
3. **`VERIFIED` — Anchor ID Mismatch in Hero:** `AirplanePortalScene.jsx` renders `id="hero-portal"`, not `id="hero"`.
4. **`VERIFIED` — Broken Footer Anchor Risk:** `DestinationFooter.jsx` (lines 44, 49, 56) links to `#guide`, `#flights`, and `#transportation` on Da Nang, which correspond to scenes scheduled for removal from `DaNangExperiencePage.jsx`.
5. **`VERIFIED` — Da Nang Customer Stories Fake/Editorial Data:** `da-nang.config.js` (`customerStories`, line 1019) and `locales/destinations/da-nang/{ko,vi}.json` currently contain 3 pre-authored editorial sample testimonials with Unsplash avatars/photos. Passing `destination.customerStories` directly violates the Zero Fake Reviews policy (§13); `CustomerStories` must instead receive verified-only stories (currently `[]`, which `CustomerStories.jsx` line 10 cleanly renders as `null`).
6. **`VERIFIED` — Hanoi-Only Consultation Backend:** `apps/api/src/modules/leads/validation.ts` lines 54–56 and `consultationModel.js` lines 35–52 restrict live `QuickConsultationForm` submission to `'ha-noi'`.

---

## 13. Unverified Assumptions

1. **`NOT_RUN` — Live Runtime ScrollTrigger Count & GPU Memory:** Static audit verified all `ScrollTrigger` registrations and Three.js/MapLibre cleanup handlers in code, but live frame-timing, LCP/CLS/INP, and active `ScrollTrigger.getAll().length` counts require browser execution in Task 05/06.
2. **`ASSUMED` — Commercial Supplier Contracts & Legal Verification:** Actual supplier contracts, real KRW selling tariffs, licensed guide rosters, restaurant/spa voucher redemption agreements, and Vietnam travel license metadata (`companyInfo.legal.isVerified` in `brand.config.js`) are business inputs not yet verified in repository data. Consequently, all prototype catalog items must default to illustrative `PREVIEW` / mock-safe state rather than verified `PUBLISHED` instant-checkout state.
3. **`ASSUMED` — Canonical Product URL Namespace Across Future Pillars:** Because no product listing or PDP routes exist yet in `App.jsx`, canonical URL patterns (`/private-packages/:slug`, `/daily-tours/:slug`, `/travel-services/:category/:slug`) remain an architectural proposal requiring stakeholder sign-off before adding public routes.

---

## 14. Blockers

| ID | Scope Impact | Description | Status | Resolution Path |
|---|---|---|---|---|
| **BLK-01** | Live Da Nang Lead Persistence (`POST /api/v1/leads`) | `apps/api/src/modules/leads/validation.ts` (L54–56) rejects `destinationId: 'da-nang'` (`DESTINATION_DISABLED`) and `/destinations/da-nang` (`INVALID_ENTRY_ROUTE`), and `packages/contracts/consultation/v1/request.schema.json` forbids custom product fields (`additionalProperties: false`). Backend/contracts are frozen under §15. | **DEFERRED / NON-BLOCKING FOR PROTOTYPE UI** (Blocks live CRM submission on Da Nang) | Use frontend Consultation Adapter → `openNewConsultation` (`LegacyQuoteForm` safe preview state) during Tasks 02–06; schedule dedicated backend task after Task 03.3B to enable `'da-nang'` and Consultation Schema v2/additive product fields. |
| **BLK-02** | Instant Booking / Payment / Live Voucher Issuance | Zero cart, payment gateway, order table, or supplier availability API exists in `@superez/web` or `@superez/api`. | **DEFERRED** | Enforce Booking Capability Resolver (§9.1): downgrade `INSTANT_BOOKING` / `REQUEST_BOOKING` intentions to honest consultation/quote inquiry CTAs; never simulate checkout, payment, or QR issuance. |
| **BLK-03** | Task 03.3B Pre-Existing Checkout Drift | Root `de_kiem_tra_cay_quyet_dinh_C45_hoan_thanh.ipynb` is deleted in the working tree (`TASK03_3B_LEAD_MANAGEMENT_API_IMPLEMENTATION_REPORT.md` L63). | **NON-BLOCKING FOR TASK 01** (Must not be touched by frontend tasks) | Owner resolves Task 03.3B git state independently; frontend Tasks 02–06 must strictly isolate `git diff` to `apps/web/` and approved `docs/`. |

---

## 15. Risk Register

| Risk ID | Description | Severity | Likelihood | Affected Modules | Prevention Strategy | Detection Method | Mitigation | Rollback Strategy | Blocking Status |
|---|---|---|---|---|---|---|---|---|---|
| **RSK-01** | **Duplicate Commerce Architecture:** Destination-specific logic hardcoded inside `DaNang/Commerce/*` prevents reuse across 9 remaining destinations. | High | Medium | `features/commerce/*`, `DaNang/Commerce/*` | Enforce strict unidirectional boundary: models, pricing, booking resolver, and Quick Preview live in `features/commerce/`; `DaNang/Commerce/*` owns layout only. | Code review & import graph check (`DaNang` → `commerce`, never `commerce` → `DaNang`). | Extract leaked logic into `features/commerce/` in Task 02 before Task 03 UI work. | Revert offending component imports to shared hooks. | Non-blocking |
| **RSK-02** | **Product Data Duplication:** Maintaining separate product copies for Da Nang shelves, Quick Preview, Homepage, and future PDPs. | High | Medium | `features/commerce/catalog/*`, `vietnamDestinations.js` | Single normalized fixture catalog indexed by `productId`; Da Nang sections reference curated collection ID lists only. | Unit test asserting unique `id`/`slug` and single source resolution. | Normalize collection references via `getProductsByCollection()`. | Restore single catalog map. | Non-blocking |
| **RSK-03** | **Broken Product / View-All Routes:** Adding `<Link>` to nonexistent `/products/:slug` or `/daily-tours` routes triggers `App.jsx` `*` redirect to `/`. | High | High | `App.jsx`, `DaNang/Commerce/*`, `ProductQuickPreview` | Do not render dead `<Link>` targets; either gate behind explicit interim handler (filter scroll / consultation prefill) or approved route. | Automated link/CTA integration test verifying zero unintended redirects to `/`. | Disable or replace dead links with explicit interim action. | Revert CTA target handler. | Non-blocking |
| **RSK-04** | **Accidental Mock Product Publication:** Illustrative KRW prices (`79,000원~`, `890,000원~`) mistaken by real Korean travelers as binding commercial offers in production builds. | Critical | Medium | `features/commerce/catalog/*`, `publicationPolicy.js` | Mandatory `isIllustrative: true` + `publicationStatus: 'PREVIEW'` metadata; explicit illustrative price badge (`예시 요금 · 맞춤 견적 기준`) and preview gate independent of `NODE_ENV`. | Unit & integration tests asserting `isIllustrative` products never expose instant-purchase CTAs or unlabelled prices. | Default public build to hide unverified `PREVIEW` items unless preview flag/mode is active, or display mandatory illustrative disclaimer. | Flip `publicationStatus` to `DRAFT` / `UNAVAILABLE`. | Gate for Task 02 |
| **RSK-05** | **Incorrect Price Calculations:** Floating-point drift, `NaN`, negative totals, or hardcoded child-height/7-adult rules applied to incompatible products (e.g., eSIM or Per-Vehicle transfer). | High | Medium | `features/commerce/pricing/*` | Pure integer KRW math (`Number.isSafeInteger`), product-scoped rule schemas, explicit `CALCULATION_STATUS` return union. | Exhaustive unit tests in Task 02 covering missing options, zero/negative quantities, quote-only, and boundary tiers. | Fallback to `QUOTE_REQUIRED` display whenever validation fails; never render `NaN` or `0원`. | Revert calculator module; fall back to starting-price display. | Gate for Task 02 |
| **RSK-06** | **Unsupported Booking Actions:** Rendering "Buy Now / Instant Confirm / Issue QR" when no checkout or inventory backend exists. | Critical | Low | `features/commerce/booking/*`, `ProductQuickPreview` | `resolveBookingCapability()` intersects `intendedBookingMode` with `VERIFIED_SYSTEM_CAPABILITIES` (currently `CONSULTATION_ONLY`). | Unit & E2E tests verifying zero instant-payment or fake confirmation states. | Force CTA fallback to localized consultation inquiry. | Revert capability map to `CONSULTATION_ONLY`. | Gate for Task 02 |
| **RSK-07** | **Consultation Contract Incompatibility:** Passing unsupported `entry.source` or unaccepted payload properties to `ConsultationContext` / `@superez/contracts`. | High | Medium | `commerceConsultationAdapter.js`, `ConsultationContext.jsx` | Restrict `source` to frozen `ENTRY_SOURCES` in `@superez/contracts`; serialize structured product selections into bounded `specialRequests` (`<= 1000` chars, NFC, no `\0`). | Integration test validating adapter output against `ConsultationContext` and `consultationModel.test.js`. | Truncate/sanitize summary string safely within 1,000 chars. | Revert adapter to basic destination consultation call. | Non-blocking |
| **RSK-08** | **CRM Pollution with Mock Data:** Submitting illustrative prototype prices or test leads into production PostgreSQL / Supabase. | Critical | Low | `commerceConsultationAdapter.js`, `QuoteModal.jsx`, `consultationIntake.js` | Preserve existing `import.meta.env.PROD` hard disable, Hanoi-only `syntheticPolicy`, and prefix any adapter note from preview items with `[PREVIEW/예시상품]`. | Verify `consultationIntegration.test.js` (`intake is Hanoi-only and fails closed on build, source, and policy`) stays green. | Block submission when `product.isIllustrative && !isSyntheticDev`. | Disable adapter prefill. | Non-blocking |
| **RSK-09** | **GSAP Pinning & Scroll Offset Conflicts:** Removing 6 pinned scenes or filtering Daily Tours above `CulinaryFilmScene` / `ItineraryStickyTimeline` corrupts pin-spacer positions. | High | Medium | `DaNangExperiencePage.jsx`, `DaNangDailyTours`, `CulinaryFilmScene`, `ItineraryStickyTimeline` | Zero GSAP pinning inside all 4 commerce sections; fixed track height on `DaNangDailyTours`; scoped `requestAnimationFrame(() => ScrollTrigger.refresh())` on height change; never call `ScrollTrigger.killAll()`. | Task 05/06 GSAP regression suite checking pin start/end order and `ScrollTrigger.getAll()` count across mount/unmount. | Lock minimum container height on filterable shelves and call `ScrollTrigger.sort(); ScrollTrigger.refresh()`. | Restore `DaNangExperiencePage.jsx` render tree. | Gate for Task 05 |
| **RSK-10** | **Drawer vs. Lenis & Scroll Restoration Failure:** Opening/closing Quick Preview jumps scroll to Hero (`0,0`) or allows background wheel scrolling through pinned scenes. | High | Medium | `ProductQuickPreview`, `lenisManager.js`, `DestinationPage.jsx` | Pause `getLenis()` (`lenis.stop()`), apply `data-lenis-prevent` + `inert` on siblings, record `{ sectionId, productId, scrollY }` before open, restore focus with `{ preventScroll: true }`. | E2E test opening/closing Quick Preview mid-scroll and adjacent to pinned scenes. | Restore exact `scrollY` / semantic anchor if browser layout shifts. | Revert overlay component. | Gate for Task 04 |
| **RSK-11** | **WebGL Resource Leaks:** Repeated navigation or drawer state changes re-mounting `FlyThroughScene` (Three.js) or `Interactive3DMap` (MapLibre). | High | Low | `DaNangExperiencePage.jsx`, `FlyThroughScene.jsx`, `Interactive3DMap.jsx` | Keep Quick Preview state isolated from WebGL parent keys; never mount `DaNangExperiencePage` with dynamic `key={language}` or `key={productId}`. | Verify single WebGL initialization per route visit and clean `forceContextLoss()` / `map.remove()` on unmount. | Lift Quick Preview state into isolated sibling container (`DaNangCommerceOverlayHost`) so scene wrappers do not re-render on card click! | Move state out of `DaNangExperiencePage` root if needed. | Non-blocking |
| **RSK-12** | **KO/VI Layout & Parity Regressions:** Missing keys breaking `validate:locales`, mixed KO/VI copy on cards, or Korean word-breaking mid-syllable. | Medium | Medium | `locales/{ko,vi}.json`, `destinations/da-nang/{ko,vi}.json`, commerce CSS | Enforce `word-break: keep-all` for `:lang(ko)`, 100% localized object parity, and run `npm run validate:locales` at every task gate. | Automated `npm run validate:locales` + `destinations.localization.test.js`. | Fix missing/mismatched keys immediately before checkpoint pass. | Revert locale JSON edits. | Gate for Tasks 02–06 |
| **RSK-13** | **Shared `DestinationHeader` & `DestinationFooter` Regressions:** Adding 7th nav item (`#essentials`) overflows desktop header at `1024px–1280px`, or changing footer breaks Hanoi (`/destinations/ha-noi`). | Medium | Medium | `DestinationHeader.css`, `destinationNav.config.js`, `DestinationFooter.jsx` | Scope nav config changes strictly to `'da-nang'`; scope footer anchor updates strictly to `destination?.id === 'da-nang'`; test header at `1024px`, `1280px`, `1440px`. | Visual & DOM assertions on both `/destinations/da-nang` and `/destinations/ha-noi`. | Compact nav gap/font-size exclusively under `[data-destination="da-nang"]` if tight at `1024px`. | Revert `destinationNav.config.js` & `DestinationFooter.jsx`. | Gate for Task 05 |
| **RSK-14** | **Mobile Performance Degradation:** Large unoptimized Unsplash images in 4 new commerce sections increasing LCP/CLS or memory pressure alongside WebGL. | Medium | Medium | `DaNang/Commerce/*` | Use `loading="lazy"`, `decoding="async"`, explicit `width`/`height` or `aspect-ratio` containers (zero CLS), and bounded `w=800..1200` image parameters; zero WebGL in commerce sections. | Build bundle diff + mobile viewport CLS/LCP inspection in Task 06. | Reduce visible card count or image resolution on `<768px`. | Revert heavy media assets. | Non-blocking |
| **RSK-15** | **Backend Remediation Conflict (Task 03.3B):** Accidental edit to `apps/api/`, `packages/contracts/`, root `package.json`, or `de_kiem_tra_cay_quyet_dinh_C45_hoan_thanh.ipynb`. | Critical | Low | `apps/api/**`, `packages/contracts/**`, root files | Hard path allowlist (`apps/web/**` and `docs/**` only) verified via `git status --short` and `git diff --name-only` before and after every task. | Mandatory Git diff gate in every task checkpoint. | Immediately abort and restore any unauthorized file touch before proceeding. | `git checkout -- <unauthorized-web-path>` (never touch pre-existing `apps/api` changes). | **HARD BLOCKER** if violated |
| **RSK-16** | **Root `src/` Shadow Modification:** Accidentally editing legacy `d:\workplace\SuperEZTour\src\*` instead of `d:\workplace\SuperEZTour\apps\web\src\*`. | Medium | Low | `src/**` vs `apps/web/src/**` | Mark root `src/**` as `PROTECTED / DO NOT TOUCH` in File Change Matrix. | `git diff --name-only` check asserting zero `^src/` paths. | Move edit to `apps/web/src/` and restore root `src/`. | Revert root `src/` edit. | Non-blocking |

---

## 16. Audit Conclusion

The repository architecture is clean, modular, and well-suited for upgrading `/destinations/da-nang` into Super EZ Tour's reference **Contextual Commerce** destination page—provided the weaknesses identified in Implementation Plan V1 (Da Nang-coupled commerce logic, overloaded `ProductSheet`, hardcoded pricing assumptions, missing `#essentials` quick-nav target, broken `#guide/#flights/#transportation` footer links, `#hero-portal` ID mismatch, Lenis drawer lock omission, and Hanoi-only backend consultation constraints) are resolved as specified in **Implementation Plan V2** (`docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md`).

- **Audit Status:** `COMPLETE`
- **Authorized Next Step:** Review `DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md` and await explicit stakeholder approval before any Task 02 code changes.
