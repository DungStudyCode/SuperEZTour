# SUPER EZ TOUR — DA NANG CONTEXTUAL COMMERCE IMPLEMENTATION PLAN V2

- **Document ID:** `DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2`
- **Companion Audit:** `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md`
- **Target Route:** `/destinations/da-nang`
- **Target Workspace:** `@superez/web` (`apps/web/`)
- **Execution Mode:** `AUDIT_AND_PLAN_ONLY`
- **Implementation Authorization:** `IMPLEMENTATION_NOT_APPROVED`

---

## 1. Executive Summary

Implementation Plan V2 upgrades `/destinations/da-nang` into Super EZ Tour's first **Contextual Commerce** destination experience while establishing a clean, minimal **Shared Commerce Foundation** (`apps/web/src/features/commerce/`) reusable across all future Vietnam destinations.

Plan V2 preserves the stakeholder-approved **12-section narrative rhythm** and **four distinct editorial commerce layouts** (`04 Private Packages` Asymmetric Bento, `06 Private Daily Tours` Horizontal Experience Collection, `08 Restaurant & Spa Vouchers` Local Lifestyle Split, `10 Travel Essentials` Compact Service Hub), while resolving eleven architectural weaknesses in Plan V1 and incorporating key source-code audit findings (`#hero-portal` anchor alignment, `DestinationFooter` broken-anchor remediation, Lenis-safe Quick Preview drawer lifecycle, publication/mock-data safety gates, pure integer KRW pricing, and strict isolation from Task 03.3B backend remediation).

---

## 2. Business Context

Super EZ Tour serves **South Korean inbound travelers (`market = 'KR'`)** seeking 100% private, no-join-group travel across Vietnam. As the platform evolves across five long-term business pillars—(1) Private Packages, (2) Private Daily Tours, (3) Travel Services, (4) Super EZ Magazine, and (5) Group Tour & MICE—destination pages must bridge **emotional luxury storytelling** and **transparent product discovery** without degenerating into cluttered mass-market grids.

Formula:
> **Immersive Destination Experience × Contextual Commerce × Shared Commerce Foundation**

While the architecture is designed to scale across all 10 registered Vietnam destinations (`ha-noi`, `sa-pa`, `ha-long`, `ninh-binh`, `da-nang`, `hue`, `nha-trang`, `da-lat`, `ho-chi-minh`, `phu-quoc`), **this initiative implements Da Nang only** plus the minimum shared frontend commerce foundation required by Da Nang.

---

## 3. Approved Scope

1. **Shared Commerce Foundation (`apps/web/src/features/commerce/`):**
   - Minimal normalized frontend Product & Collection types/validators.
   - Local fixture-backed catalog adapter with publication status (`DRAFT | PREVIEW | PUBLISHED | UNAVAILABLE`) and mock-data (`isIllustrative`) safety controls.
   - Pure, framework-independent integer KRW pricing calculator supporting `TIERED_PER_PERSON`, `PER_PERSON`, `PER_VEHICLE`, `PER_UNIT`, and `QUOTE_ONLY` with product-configurable rules.
   - Booking capability resolver mapping `intendedBookingMode` against verified runtime capabilities (`CONSULTATION` only today).
   - Shared accessible `ProductQuickPreview` overlay (Desktop Slide-over Drawer / Mobile Bottom Sheet) with Lenis scroll locking, focus trapping, and semantic scroll restoration.
   - Frontend Consultation Adapter mapping selected product context into supported `ConsultationContext` fields (`openNewConsultation`).
2. **Da Nang Contextual Commerce Presentation (`apps/web/src/features/destinations/`):**
   - Approved 12-section composition in `DaNangExperiencePage.jsx` (removing 6 secondary storytelling scenes from the render tree while retaining their source files).
   - Four bespoke Da Nang commerce sections (`DaNangPrivatePackages`, `DaNangDailyTours`, `DaNangVouchers`, `DaNangEssentials`).
   - Updated Da Nang Quick Navigation in `destinationNav.config.js` (7 anchors including `#essentials`) and Da Nang-scoped anchor updates in `DestinationFooter.jsx`.
   - Zero Fake Reviews enforcement on Section 11 (`CustomerStories`).
   - Full Korean-first (`ko`) and Vietnamese (`vi`) localization parity passing `npm run validate:locales`.

---

## 4. Explicit Non-Goals

- **DO NOT** implement commerce sections or page changes for the other 9 destinations (`ha-noi`, `sa-pa`, `ha-long`, `ninh-binh`, `hue`, `nha-trang`, `da-lat`, `ho-chi-minh`, `phu-quoc`).
- **DO NOT** modify Homepage (`/`) layout, global `Header.jsx`, or `MegaMenu.jsx` in this initiative.
- **DO NOT** build a shopping cart, payment checkout, order management system, QR/voucher generator, or live supplier inventory engine.
- **DO NOT** modify `@superez/api` (`apps/api/**`), `@superez/contracts` (`packages/contracts/**`), PostgreSQL schemas, migrations, or Task 03.3B artifacts.
- **DO NOT** build full standalone Product Listing Pages (`/private-packages`, `/daily-tours`) or full SEO Product Detail Pages during this Da Nang-scoped prototype (explicitly deferred with safe interim navigation).
- **DO NOT** install new npm packages or modify `package.json` / `package-lock.json`.
- **DO NOT** delete removed scene source files or touch legacy root `src/**`.

---

## 5. V1-to-V2 Change Matrix

| # | Original V1 Proposal | Identified Weakness | Proposed V2 Revision | Reason for Revision | Affected Modules | Risk Level | Acceptance Criteria |
|---|---|---|---|---|---|---|---|
| **01** | Bundle all data, pricing, and UI inside `DaNang/Commerce/*` and `da-nang-commerce.data.js`. | Couples reusable commerce rules to Da Nang; forces copy-paste across 9 future destinations. | Split **Shared Commerce Foundation** (`features/commerce/`) from **Da Nang Presentation** (`destinations/components/DaNang/Commerce/`). | Enforce *Destination-specific presentation, shared commerce behavior*. | `features/commerce/**`, `DaNang/Commerce/**` | Medium | Zero imports from `DaNang/*` inside `features/commerce/*`; Da Nang UI contains zero pricing/validation formulas. |
| **02** | Single `DaNangProductSheet` acting as PDP, multi-product catalog browser (`collection` mode), and calculator. | Turns one drawer into a monolithic mini-marketplace; violates single responsibility and degrades UX. | Restrict `ProductQuickPreview` strictly to single-product preview, supported quick options, price estimate, and primary CTAs. | Keep Quick Preview fast, accessible, and focused on a single product. | `features/commerce/components/ProductQuickPreview*` | Medium | `ProductQuickPreview` accepts a single `product` entity only; never renders multi-category grids. |
| **03** | Drawer-only product flow with no Product Detail Page architecture. | No shareable URLs or path to SEO-friendly full itinerary/cancellation pages. | Adopt **Hybrid Quick Preview + Canonical PDP Direction**; define canonical route strategy and safe interim behavior while full PDP is deferred. | Prevent dead routes today while guaranteeing clean future PDP upgrade without rewriting cards/preview. | `features/commerce/booking/*`, `ProductQuickPreview` | Low | Zero broken `<Link>` tags; PDP CTA renders only when `product.detailRoute` is active/enabled. |
| **04** | Treat all priced items as "reserve/hold slot" (`예약 신청`) vs `문의하기`. | Misleads users into thinking live inventory or instant booking exists when backend only supports consultation. | Introduce **Booking Mode Architecture** (`INSTANT_BOOKING`, `REQUEST_BOOKING`, `REQUEST_QUOTE`, `CONSULTATION`) + **Capability Resolver** downgrading to honest consultation CTAs today. | Maintain strict business transparency; never simulate booking, payment, or QR issuance. | `features/commerce/booking/bookingModeResolver.js` | High | Every CTA reflects verified runtime capability (`맞춤 견적 · 상담 신청`); zero fake order confirmations. |
| **05** | Inline tier math and globally hardcoded child-height (`<100cm`, `100-139cm`) / `7인 이상` rules inside `DaNangProductSheet.jsx`. | React-coupled math; child height rules do not apply to eSIM, Airport Transfer, or Golf; floating-point hazards. | Extract pure `calculateProductPrice()` in `features/commerce/pricing/` using integer KRW and per-product configurable option/rule definitions. | Testability in isolation, zero `NaN` / float bugs, and multi-category extensibility. | `features/commerce/pricing/*` | High | 100% pure JS unit test coverage for all implemented pricing models and edge cases. |
| **06** | Update `destinationNav.config.js` with 6 anchors (`#discover`, `#private-packages`, `#attractions`, `#daily-tours`, `#vouchers`, `#trip-builder`), omitting `#essentials`. | Leaves Section 10 (`Travel Essentials`) unreachable from quick navigation; also missed broken `#guide`, `#flights`, `#transportation` links in `DestinationFooter.jsx` and `#hero-portal` ID in `AirplanePortalScene.jsx`. | Add `#essentials` (`여행 필수템` / `Dịch vụ thiết yếu`) to Da Nang quick nav (7 targets), align Hero anchor (`#hero` wrapper around `#hero-portal`), and remap Da Nang footer service links to `#essentials`. | Complete quick-jump coverage for high-intent buyers and zero dead anchor links. | `destinationNav.config.js`, `DestinationFooter.jsx`, `locales/{ko,vi}.json` | Medium | All 7 quick-nav items + all footer links scroll accurately with `-76px` sticky header offset and zero horizontal overflow. |
| **07** | Simple `isIllustrativePricing: true` comment/flag in `da-nang-commerce.data.js`; unverified claims (`무제한 고속 eSIM`, `정식 라이선스`, `최저가`). | Mock prices and unverified operational promises could be exposed as binding public offers in production builds (`vite build`). | Enforce **Publication Status** (`DRAFT | PREVIEW | PUBLISHED | UNAVAILABLE`), explicit runtime preview gating (`VITE_ENABLE_COMMERCE_PREVIEW` + illustrative badge), and **Strict Claims Policy** removing unverified supplier promises. | Prevent legal/commercial exposure and prevent mock data from polluting real customer flows. | `features/commerce/catalog/*` | Critical | Unverified mock items never appear as binding purchasable offers; zero fabricated discounts, ratings, or supplier guarantees. |
| **08** | Basic `ScrollTrigger.refresh()` mention and `document.body.style.overflow = 'hidden'` on sheet open. | Audit proved `TourQuickPreview` & `ExperienceDrawer` fail to pause `Lenis`, allowing wheel scroll behind overlays; root-level sheet state in `DaNangExperiencePage` could re-render Three.js/MapLibre wrappers; semantic scroll restoration was undefined. | Isolate overlay state in a dedicated host, enforce `QuoteModal`-grade `Lenis` pause/resume + `inert` siblings + `data-lenis-prevent`, fixed height on filterable shelves, and semantic `{ sectionId, productId }` scroll restoration. | Protect 60fps Three.js/MapLibre scenes and prevent pin-spacer offset drift or scroll resets to `(0,0)`. | `ProductQuickPreview`, `DaNangExperiencePage.jsx`, `DaNangDailyTours` | High | Zero duplicate `ScrollTrigger` instances, zero WebGL re-mounts on card click, exact scroll & focus restoration. |
| **09** | Brief 3-point verification summary (`validate:locales`, `test`, `build:web`). | Insufficient coverage for pricing edge cases, mock gating, responsive viewports (`375px–1920px`), GSAP pin interactions, accessibility, and cross-page regressions. | Expand into a **9-dimension Verification Matrix** (Unit, Integration, 16-step E2E, 6-viewport Responsive, GSAP Regression, Cross-Page Regression, Performance, Accessibility, Git Diff Gate). | Guarantee measurable, reproducible quality before release recommendation. | Task 02–06 test suites | Medium | All mandatory test suites pass or have documented environment evidence before Task 06 sign-off. |
| **10** | Single monolithic implementation pass. | High blast radius if pricing, UI, and GSAP page rewiring happen simultaneously without checkpoints. | Divide into **Six Controlled Tasks (Tasks 01–06)** with strict entry/exit criteria, rollback strategies, and approval gates. | Incremental verification and safe rollback at every boundary. | Project execution | Low | Each task stops at its checkpoint until verification criteria pass. |
| **11** | Assumed `openNewConsultation` seamlessly transmits full structured product data for Da Nang. | Audit proved `apps/api/src/modules/leads/validation.ts` rejects `'da-nang'` (`DESTINATION_DISABLED`) and `ConsultationContext` ignores `options.departureDate`; Task 03.3B has active uncommitted backend files. | Freeze `apps/api/**` and `packages/contracts/**` (`PROTECTED`); build frontend `commerceConsultationAdapter` using only supported `ConsultationContext` fields and valid `ENTRY_SOURCES`; document live Da Nang API intake as a deferred post-03.3B backend task. | Zero interference with Task 03.3B Lead Management remediation. | `commerceConsultationAdapter.js`, `ConsultationContext.jsx` | Critical | `git status` shows zero changes in `apps/api/**` and `packages/contracts/**` across all tasks. |

---

## 6. Verified Existing Architecture

All paths below were verified directly against `d:\workplace\SuperEZTour`:

```mermaid
flowchart TD
    subgraph Monorepo["SuperEZTour Monorepo (VERIFIED)"]
        APP["apps/web/src/App.jsx\nRoutes: /, /destinations/da-nang, /destinations/:slug"]
        LANG["LanguageContext.jsx\nko (default) / vi + localStorage"]
        CONSULT["ConsultationContext.jsx\nRAM quickDrafts + legacy draft"]
        QMODAL["QuoteModal.jsx\nha-noi -> QuickConsultationForm\nda-nang -> LegacyQuoteForm (unavailable stub)"]
        DPAGE["DestinationPage.jsx\n3-Lifecycle Coordinator + LenisManager"]
        TBCTX["TripBuilderContext.jsx\nAttractions, Culinary, Accommodation, Vehicle"]
        DNPAGE["DaNangExperiencePage.jsx\n14 Current Elements (12 Pinned/Immersive + Stories + Footer)"]
        DNCONF["da-nang.config.js + locales/destinations/da-nang/vi.json\n472 Verified Parity Keys"]
        CONTRACTS["packages/contracts (PROTECTED)\nConsultation v1 + Admin Leads v1"]
        API["apps/api (PROTECTED - Active Task 03.3B)\nPOST /api/v1/leads (ha-noi only) + Admin Leads"]
    end

    APP --> LANG
    LANG --> CONSULT
    CONSULT --> DPAGE
    CONSULT --> QMODAL
    DPAGE --> TBCTX
    DPAGE --> DNCONF
    TBCTX --> DNPAGE
    QMODAL --> CONTRACTS
    CONTRACTS --> API
```

---

## 7. Proposed Architecture

### 7.1 Shared Commerce Foundation Architecture (`PROPOSED`)

```mermaid
flowchart TD
    subgraph SharedCommerce["apps/web/src/features/commerce/ (PROPOSED SHARED)"]
        CAT["catalog/\nproductTypes.js\ndaNangCatalog.fixtures.js\ncatalogRepository.js\npublicationPolicy.js"]
        PRICE["pricing/\npriceCalculator.js\npriceFormatter.js"]
        BOOK["booking/\nbookingModeResolver.js\nproductRoutingPolicy.js"]
        ADAPT["adapters/\ncommerceConsultationAdapter.js"]
        UI["components/\nProductQuickPreview.jsx + .css\nPriceSummaryBlock.jsx"]
        HOOKS["hooks/\nuseCommercePreview.js"]
    end

    CAT --> BOOK
    CAT --> PRICE
    PRICE --> UI
    BOOK --> UI
    HOOKS --> UI
    UI --> ADAPT
```

### 7.2 Dependency Direction (`PROPOSED` — Strictly Unidirectional)

```mermaid
flowchart LR
    subgraph DaNangLayer["Da Nang Presentation Layer\n(features/destinations/components/DaNang/)"]
        DNP["DaNangExperiencePage.jsx"]
        S04["DaNangPrivatePackages.jsx"]
        S06["DaNangDailyTours.jsx"]
        S08["DaNangVouchers.jsx"]
        S10["DaNangEssentials.jsx"]
    end

    subgraph CommerceLayer["Shared Commerce Foundation\n(features/commerce/)"]
        REPO["catalogRepository + publicationPolicy"]
        CALC["priceCalculator + priceFormatter"]
        RES["bookingModeResolver"]
        QPV["ProductQuickPreview"]
        CAD["commerceConsultationAdapter"]
    end

    subgraph CoreContexts["Existing Shared Web Contexts\n(context/)"]
        LCTX["LanguageContext"]
        CCTX["ConsultationContext"]
    end

    DNP --> S04 & S06 & S08 & S10
    DNP --> QPV
    S04 & S06 & S08 & S10 --> REPO
    S04 & S06 & S08 & S10 --> CALC
    QPV --> CALC & RES & CAD
    CAD --> CCTX
    S04 & S06 & S08 & S10 & QPV --> LCTX
```

- **Hard Architectural Rule:** `apps/web/src/features/commerce/**` **must never** import anything from `apps/web/src/features/destinations/components/DaNang/**`.

---

## 8. Approved 12-Section Composition

```mermaid
flowchart TD
    H["DestinationHeader (Sticky Smart Nav: 7 Da Nang Anchors)"] --> S01["01. Hero Experience (#hero -> AirplanePortalScene)\n[Immersive - Dark]"]
    S01 --> S02["02. Fly Through Scene (#discover -> FlyThroughScene)\n[Immersive 3D Three.js - Dark]"]
    S02 --> S03["03. Accommodation Experience (#accommodation -> Accommodation3DScene)\n[Immersive 3D - Dark]"]
    S03 --> S04["04. Private Packages (#private-packages -> DaNangPrivatePackages)\n[Commerce 01 - Warm Ivory Bento]"]
    S04 --> S05["05. Attractions & Interactive Map (#attractions -> Interactive3DMap)\n[Immersive 3D MapLibre - Dark]"]
    S05 --> S06["06. Private Daily Tours (#daily-tours -> DaNangDailyTours)\n[Commerce 02 - White/Ivory Horizontal Track]"]
    S06 --> S07["07. Culinary Experience (#culinary -> CulinaryFilmScene)\n[Immersive Pinned Film - Dark]"]
    S07 --> S08["08. Restaurant & Spa Vouchers (#vouchers -> DaNangVouchers)\n[Commerce 03 - Warm Ivory 2-Column Lifestyle]"]
    S08 --> S09["09. Itinerary Experience (#itinerary -> ItineraryStickyTimeline)\n[Immersive Pinned Timeline - Dark]"]
    S09 --> S10["10. Travel Essentials (#essentials -> DaNangEssentials)\n[Commerce 04 - Clean Service Hub List]"]
    S10 --> S11["11. Customer Stories (#stories -> CustomerStories)\n[Social Proof - Conditional: Hidden when verifiedStories is empty]"]
    S11 --> S12["12. Super EZ Tour Consultation (#trip-builder -> TripBuilderMorph)\n[Conversion - 7-Step Customizer]"]
    S12 --> FT["DestinationFooter (#footer)\n[Closing Element - Updated Da Nang Anchors]"]
```

### 8.1 Disposition of Removed Secondary Scenes (`VERIFIED` Safe to Unmount on Da Nang)
1. **`ExperiencesCinematicSequence` (`#services`):** Da Nang-only; not used by Hanoi. Remove from `DaNangExperiencePage.jsx`; retain source file. Remove `services` item from `'da-nang'` in `destinationNav.config.js`.
2. **`LocalGuideDocuScene` (`#guide`):** Da Nang-only. Remove from render tree; retain source file. Update `DestinationFooter.jsx` line 44 (`#guide` → `#essentials` when `destination?.id === 'da-nang'`).
3. **`Flight3DScene` (`#flights`):** Da Nang-only. Remove from render tree; retain source file. Update `DestinationFooter.jsx` line 49 (`#flights` → `#essentials` when `destination?.id === 'da-nang'`).
4. **`VehicleShowcase3D` (`#transportation`):** Da Nang-only. Remove from render tree; retain source file. Update `DestinationFooter.jsx` line 56 (`#transportation` → `#essentials` when `destination?.id === 'da-nang'`).
5. **`TimeTransformationScene` (`#why-private`):** Da Nang-only; zero external anchor references. Remove from render tree; retain source file.
6. **`CinematicEndingScene` (`#final-cta`):** **Shared with Hanoi (`HanoiExperiencePage.jsx` line 79).** Remove import/JSX **only** in `DaNangExperiencePage.jsx`; keep `CinematicEndingScene.jsx` 100% untouched so Hanoi is unaffected.
7. **Hero Anchor Alignment (`#hero`):** Because `AirplanePortalScene.jsx` renders `id="hero-portal"` internally (line 575), wrap Section 01 in `<div id="hero">` inside `DaNangExperiencePage.jsx` so both `#hero` (Plan V2 contract) and `#hero-portal` resolve without modifying `AirplanePortalScene.jsx` internals unnecessarily.

---

## 9. Shared Commerce Foundation

Proposed minimal module layout under `apps/web/src/features/commerce/`:

```text
apps/web/src/features/commerce/
├── catalog/
│   ├── productSchema.js            # Validation & canonical enums (categories, publication states, pricing types)
│   ├── publicationPolicy.js        # Visibility & preview-mode gating (DRAFT / PREVIEW / PUBLISHED / UNAVAILABLE)
│   ├── catalogRepository.js        # Read interface: getProductById, getProductBySlug, getDestinationCollection
│   └── fixtures/
│       └── daNangCatalog.fixtures.js # Illustrative Da Nang products & curated section collections
├── pricing/
│   ├── priceCalculator.js          # Pure integer KRW calculation engine (zero React imports)
│   └── priceFormatter.js           # Pure KRW & localized unit/basis formatters (ko / vi)
├── booking/
│   ├── bookingModeResolver.js      # Resolves intendedBookingMode -> permitted runtime CTA capability
│   └── productRoutingPolicy.js     # Canonical future PDP/listing route helpers + safe interim fallback
├── adapters/
│   └── commerceConsultationAdapter.js # Maps product + options + estimate -> ConsultationContextsupported draft
├── hooks/
│   └── useCommerceQuickPreview.js  # Manages active product, trigger ref, semantic scroll snapshot, KO/VI persistence
└── components/
    ├── ProductQuickPreview.jsx     # Shared accessible Slide-over Drawer (Desktop) / Bottom Sheet (Mobile)
    └── ProductQuickPreview.css     # Scoped `.sez-qp-*` styles honoring destination tokens & reduced motion
```

No empty placeholder directories, no premature monorepo package extraction, and zero circular dependencies.

---

## 10. Product Model

Each catalog entry conforms to a single normalized schema (`productSchema.js`):

```js
{
  id: 'dn-pkg-pool-villa-4n5d',           // Stable immutable ID (^[a-z0-9-]+$)
  slug: 'da-nang-private-pool-villa-4n5d',// Canonical URL-safe slug
  destinationId: 'da-nang',               // Matches KNOWN_DESTINATIONS in @superez/contracts
  category: 'PRIVATE_PACKAGE',            // 'PRIVATE_PACKAGE' | 'DAILY_TOUR' | 'VOUCHER' | 'TRAVEL_ESSENTIAL'
  subtype: 'LUXURY_RESORT',               // e.g. 'LUXURY_RESORT' | 'FAMILY' | 'GOLF' | 'HONEYMOON' | 'FULL_DAY' | 'HALF_DAY' | 'MORNING' | 'CHECKOUT' | 'DINING' | 'WELLNESS' | 'AIRPORT_TRANSFER' | 'ESIM' | 'FAST_TRACK' | 'TICKET' | 'LOCAL_GUIDE'
  publicationStatus: 'PREVIEW',           // 'DRAFT' | 'PREVIEW' | 'PUBLISHED' | 'UNAVAILABLE'
  dataSource: 'FIXTURE',                  // 'FIXTURE' | 'API'
  isIllustrative: true,                   // Explicit mock-data marker (mandatory true for all prototype fixtures)
  intendedBookingMode: 'REQUEST_QUOTE',   // 'INSTANT_BOOKING' | 'REQUEST_BOOKING' | 'REQUEST_QUOTE' | 'CONSULTATION'
  detailRoute: null,                      // Null until canonical PDP route is implemented & enabled
  duration: {
    type: 'NIGHTS_DAYS',                  // 'NIGHTS_DAYS' | 'HOURS' | 'FLEXIBLE' | 'SINGLE_USE'
    nights: 4,
    days: 5,
    hours: null,
    consultationDurationKey: '5d4n',      // Maps cleanly to ConsultationContext ('3d2n' | '4d3n' | '5d4n' | 'custom')
    label: { ko: '4박 5일', vi: '5 ngày 4 đêm' }
  },
  title: { ko: '다낭 프라이빗 풀빌라 휴양 패키지', vi: 'Gói Nghỉ Dưỡng Pool Villa Đà Nẵng Riêng Tư' },
  subtitle: { ko: '전용 차량 · 미케비치 리조트 선택형 맞춤 여정', vi: 'Xe riêng đưa đón · Lịch trình nghỉ dưỡng biển Mỹ Khê linh hoạt' },
  description: { ko: '...', vi: '...' },
  images: [
    { src: '...', alt: { ko: '...', vi: '...' }, attribution: null }
  ],
  highlights: { ko: ['...', '...'], vi: ['...', '...'] },
  included: { ko: ['...', '...'], vi: ['...', '...'] },
  excluded: { ko: ['...', '...'], vi: ['...', '...'] },
  voucherTerms: null,                     // Optional { ko: [...], vi: [...] } for VOUCHER items
  pricingConfig: { /* Pure config consumed by priceCalculator.js — see §17 */ },
  optionGroups: [ /* Configurable per-product option selectors — see §17 */ ]
}
```

---

## 11. Catalog and Collection Strategy

1. **Product Catalog (`daNangCatalog.fixtures.js`):** Holds normalized product entities once in a `PRODUCTS_BY_ID` map.
2. **Destination Collections (`DA_NANG_COLLECTIONS`):** Curated ordered lists of `productId`s mapped to each Da Nang commerce slot:
   - `privatePackages`: `{ featuredId, secondaryIds: [id1, id2], allIds: [id1, id2, id3, id4_honeymoon] }`
   - `dailyTours`: `{ featuredIds: [...], filterCategories: ['all', 'FULL_DAY', 'HALF_DAY', 'MORNING', 'CHECKOUT'] }`
   - `vouchers`: `{ diningId, wellnessId }`
   - `essentials`: `{ orderedIds: [...] }`
3. **Adapter Boundary (`catalogRepository.js`):** Presentation components call `getDestinationCollection('da-nang', 'privatePackages', { previewContext })`. When a real backend catalog API is introduced in a future milestone, only `catalogRepository.js` changes—zero presentation rewrites.

---

## 12. Publication and Mock-Data Control

```mermaid
flowchart TD
    RAW["Catalog Item\n(publicationStatus + isIllustrative)"] --> GATE{"publicationStatus?"}
    GATE -->|"DRAFT"| HIDE["Hidden Everywhere\nTransaction: NONE"]
    GATE -->|"UNAVAILABLE"| UNAV["Hidden from Curated Shelves\n(Or Explicit Unavailable Badge)\nTransaction: NONE"]
    GATE -->|"PREVIEW"| PREV_CHECK{"Preview Mode Enabled?\n(DEV or VITE_ENABLE_COMMERCE_PREVIEW === 'true')"}
    PREV_CHECK -->|"No (Default Public Prod)"| SAFE_HIDE["Hidden from Public Pricing/Checkout\nSection Gracefully Collapses or Shows Consultation-Only"]
    PREV_CHECK -->|"Yes (Authorized Stakeholder Review)"| SHOW_PREV["Visible with Mandatory Illustrative Badge:\n'예시 구성 · 상담 기준 참고 요금'\nTransaction: Consultation Preview Only (No Real Checkout)"]
    GATE -->|"PUBLISHED"| VERIFY_MOCK{"isIllustrative === true?"}
    VERIFY_MOCK -->|"Yes (Invalid Config!)"| DOWNGRADE["Fail-Safe Downgrade to PREVIEW\n(Mock data can NEVER be PUBLISHED)"]
    VERIFY_MOCK -->|"No (Verified Commercial Item)"| PUB["Publicly Visible\nCTA Resolved via bookingModeResolver"]
```

### 12.1 Preview Gate Independent of `NODE_ENV`
Because Super EZ Tour stakeholders review production builds (`npm run build:web` / `vite preview`), relying solely on `import.meta.env.DEV` would hide commerce sections during production-build staging reviews, while exposing unguarded mock prices in public production would create commercial risk.
- **Proposed Mechanism (`publicationPolicy.js`):**
  - Preview items (`publicationStatus === 'PREVIEW'`) are visible when `import.meta.env.DEV === true` **OR** `import.meta.env.VITE_ENABLE_COMMERCE_PREVIEW === 'true'` (or an explicit read-only URL query `?sez_preview=1` restricted to non-indexed preview sessions if enabled by stakeholder decision—see §31 Open Decision OD-01).
  - **Hard Invariant:** Any item with `isIllustrative === true` is **automatically downgraded** from `PUBLISHED` to `PREVIEW` by `publicationPolicy.js` so mock prices can never be published as binding offers by mistake.
  - Whenever `isIllustrative === true` is displayed in preview mode, cards and Quick Preview display a subtle, unmistakable disclosure label (`예시 요금 · 실제 견적은 일정에 따라 안내됩니다` / `Giá minh họa thiết kế · Báo giá thực tế theo lịch trình`).

### 12.2 Strict Product Claims Policy
All fixture copy is audited before commit to exclude unverified operational promises:
- **Forbidden unless contractually verified per product:** artificial strikethrough discounts (`300,000원 -> 223,750원`), fake star ratings (`★ 4.9 (213)`), "unlimited high-speed" eSIM speed guarantees, guaranteed immigration clearance minutes on Fast Track, instant confirmation promises, or unverified restaurant brand partnerships.
- **Permitted Brand Positioning:** Core private-tour structure (`우리 일행 단독 진행 · 합승 없음`, `전용 차량 이동`, `1:1 맞춤 일정 조율`) where intrinsic to the service format.

---

## 13. Four Commerce UI Sections

All four sections live under `apps/web/src/features/destinations/components/DaNang/Commerce/`, scoped strictly to `.dn-commerce-*` classes using existing tokens from `destination-theme.css` (`--dest-navy`, `--dest-ivory`, `--dest-ivory-light`, `--dest-ivory-border`, `--dest-orange`, `--dest-gold`, `--font-serif`, `--font-sans`).

1. **Section 04 — `DaNangPrivatePackages` (`#private-packages` · `01 / PRIVATE COLLECTION`):**
   - **Layout:** Asymmetric Editorial Bento on warm ivory (`--dest-ivory-light`): 1 tall primary card (left, `~55%` width desktop) + 2 horizontal/stacked supporting cards (right, `~45%` width desktop); stacks cleanly into single-column editorial cards below `992px`.
   - **Price Clarity:** Displays starting price (`890,000원~`) paired immediately with explicit unit & group basis (`1인 기준 · 4인 출발 예시`).
   - **Footer Strip:** `100% PRIVATE · NO JOIN GROUP` on left + `전체 패키지 상담 · 구성 보기 ↗` CTA on right.
2. **Section 06 — `DaNangDailyTours` (`#daily-tours` · `02 / EXPLORE MORE`):**
   - **Layout:** Natural horizontal scroll track (`overflow-x: auto`, `scroll-snap-type: x mandatory`, `overscroll-behavior-x: contain`) with desktop Prev/Next arrow buttons and pill category filters (`전체`, `종일투어`, `반나절`, `모닝투어`, `체크아웃`).
   - **Zero Pinning / Stable Height:** No GSAP pinning, no wheel hijacking. The card track wrapper enforces a stable `min-height` so switching filter pills does not collapse vertical height above pinned Section `07` (`CulinaryFilmScene`).
3. **Section 08 — `DaNangVouchers` (`#vouchers` · `03 / TASTE & RELAX`):**
   - **Layout:** Two-column `4:3` lifestyle split (`DINING EXPERIENCE` — curated local seafood dining voucher category; `WELLNESS EXPERIENCE` — curated spa & massage voucher category; zero fabricated third-party brand logos), stacking vertically below `768px`.
   - **Clarity:** Explicit unit (`1인 기준`) and concise voucher usage summary.
4. **Section 10 — `DaNangEssentials` (`#essentials` · `04 / TRAVEL ESSENTIALS`):**
   - **Layout:** Clean, high-legibility horizontal utility rows (`min-height: 72px`, `>=48px` touch target) with crisp `lucide-react` icons:
     1. Airport Pickup & Drop-off (`공항 픽업 & 샌딩` — `19,000원~ · 1대 기준`)
     2. Vietnam Data eSIM (`베트남 데이터 eSIM` — `4,900원~ · 1매 기준`)
     3. Airport Fast Track (`공항 패스트트랙 지원` — `25,000원~ · 1인 기준`)
     4. Attraction Tickets (`주요 관광지 입장권` — `32,000원~ · 1인 기준`)
     5. Korean-speaking Local Guide (`한국어 현지 가이드` — `맞춤 견적 문의 >`)

---

## 14. Hybrid Product Interaction

```mermaid
flowchart TD
    SEC["Da Nang Commerce Section\n(04, 06, 08, 10)"] -->|"Click Product Card / Row"| PREVIEW_CHECK{"Product Mode?"}
    PREVIEW_CHECK -->|"CONSULTATION-only Row\n(e.g. Local Guide)"| DIRECT_ADAPT["commerceConsultationAdapter\n(Prefill Destination + Service Context)"]
    PREVIEW_CHECK -->|"Standard Product Card"| QP["ProductQuickPreview\n(Desktop Slide-over Drawer / Mobile Bottom Sheet)"]
    QP --> OPT["Select Supported Quick Options\n(Guests / Vehicle / Package Tier / Date)"]
    OPT --> CALC["Live Pure Pricing Estimate\n(Integer KRW + Unit Breakdown)"]
    QP -->|"Secondary CTA\n(Only if detailRoute enabled)"| PDP["Canonical Product Detail Page\n(DEFERRED in Da Nang V2)"]
    CALC -->|"Primary CTA\n(Resolved via bookingModeResolver)"| DIRECT_ADAPT
    DIRECT_ADAPT --> MODAL["Existing QuoteModal\n(ConsultationContext)"]
```

### 14.1 `ProductQuickPreview` Strict Scope
- Displays **one** selected product: hero image/gallery, localized title & duration, illustrative/preview notice (when applicable), max 4 highlights, concise included/excluded lists, product-defined quick option controls, transparent estimated price breakdown (`예상 총액`), and the resolved primary CTA.
- **Explicitly excluded from `ProductQuickPreview`:** multi-product grids, category browsing tabs, related-product carousels, payment inputs, or fake booking receipts.

### 14.2 Interim `View All` Behavior (Zero Broken Navigation)
Because standalone Product Listing routes (`/private-packages`, `/daily-tours`, etc.) do not exist yet in `App.jsx`:
- **Section 06 (`전체 데이투어 보기`):** Resets active filter pill to `'all'` and scrolls horizontally/focuses the full curated Da Nang Daily Tour track, or opens consultation prefilled with `'da-nang'` Daily Tour inquiry when the user requests unlisted custom routes.
- **Section 04 (`전체 패키지 문의 · 맞춤 구성`):** Opens `ConsultationContext` prefilled with `destinationId: 'da-nang'` and package category selection note (explicitly labeled as Custom Package Inquiry `전체 패키지 맞춤 견적 문의` rather than a dead listing link) until `/private-packages?destination=da-nang` is built in the broader Commerce initiative.

---

## 15. Product Detail Routing Strategy

### 15.1 Recommended Canonical Routing Strategy (Future Platform Standard)
Audit of `App.jsx` confirmed zero existing product routes. To avoid duplicate destination-prefixed URLs (such as `/destinations/da-nang/tours/:slug` vs `/daily-tours/:slug` causing SEO cannibalization when a Hue/Hoi An tour spans two destinations), Plan V2 recommends **pillar-aligned canonical routes** at the platform root:
- `/private-packages/:slug` (Pillar 1)
- `/daily-tours/:slug` (Pillar 2)
- `/travel-services/:category/:slug` (Pillar 3: `vouchers`, `transfers`, `esim`, `fast-track`, `tickets`, `guides`)

### 15.2 Scope Split: Da Nang Initiative vs. Deferred Commerce Initiative
- **Implemented in Da Nang Initiative (`productRoutingPolicy.js`):** Canonical URL builder helper `resolveProductDetailHref(product)` returning `string | null`, gated by `ENABLE_PRODUCT_DETAIL_ROUTES = false` while PDP routes are unimplemented.
- **Deferred to Future Commerce Initiative:** Registering `/private-packages/:slug`, `/daily-tours/:slug`, and `/travel-services/:category/:slug` in `App.jsx` and building the full long-form SEO Product Detail Page (day-by-day timeline, cancellation tables, verified product reviews).
- **Safe Interim Behavior:** While `resolveProductDetailHref(product)` returns `null`, `ProductQuickPreview` hides the "View Full Product Page" link completely (zero dead links, zero accidental fallback redirects to `/`).

---

## 16. Booking Mode Architecture

```mermaid
flowchart LR
    INT["Product intendedBookingMode\n- INSTANT_BOOKING\n- REQUEST_BOOKING\n- REQUEST_QUOTE\n- CONSULTATION"] --> RES["bookingModeResolver.js\nChecks:\n1. publicationStatus\n2. isIllustrative\n3. Verified Backend Capabilities"]
    RES -->|"UNAVAILABLE or DRAFT"| BLOCKED_CTA["Disabled CTA:\n'현재 예약 준비 중'"]
    RES -->|"PREVIEW or CONSULTATION_ONLY Backend\n(Current Verified State)"| CONSULT_CTA["Permitted Action: OPEN_CONSULTATION\nLabels:\n- Package/Golf: '맞춤 견적 상담 신청'\n- Tour/Service: '예약 가능 여부 · 상담 문의'"]
    RES -.->|"Future Verified Checkout Backend\n(DEFERRED)"| FUTURE_CTA["Future Actions:\nINSTANT_CHECKOUT / BOOKING_REQUEST"]
```

- **Strict Honesty Invariant:** Even if an eSIM or Voucher has `intendedBookingMode: 'INSTANT_BOOKING'`, `bookingModeResolver.js` inspects `VERIFIED_RUNTIME_CAPABILITIES` (`{ instantCheckout: false, bookingRequestApi: false, consultationModal: true }`) and resolves the live action to `OPEN_CONSULTATION` with honest consultation inquiry wording—never simulating instant purchase, payment, availability confirmation, or QR code delivery.

---

## 17. Pricing Architecture

```mermaid
flowchart LR
    IN["Inputs:\n1. product.pricingConfig\n2. selectedOptions\n3. guests / quantity\n4. requestedDate"] --> VAL{"Validate Inputs &\nProduct Rules"}
    VAL -->|"QUOTE_ONLY Model"| QO["status: 'QUOTE_REQUIRED'\nestimatedTotal: null"]
    VAL -->|"Invalid / Out-of-Bounds\n(e.g. > maxGroupSize)"| MANUAL["status: 'MANUAL_QUOTE_REQUIRED'\nreasonCode (e.g. 'GROUP_EXCEEDS_TIER_MAX')"]
    VAL -->|"Missing Required Option"| INCOMP["status: 'INCOMPLETE_SELECTION'\nvalidationErrors: [...]"]
    VAL -->|"Valid Config & Inputs"| MATH["Integer KRW Calculation:\n- TIERED_PER_PERSON\n- PER_PERSON\n- PER_VEHICLE\n- PER_UNIT"]
    MATH --> GUARD{"Safe Positive Integer?\nNumber.isSafeInteger(total) && total > 0"}
    GUARD -->|"No"| ERR["status: 'UNAVAILABLE'\nNever emit NaN / <= 0"]
    GUARD -->|"Yes"| OK["status: 'ESTIMATED'\ncurrency: 'KRW'\nunitPrice, estimatedTotal,\nbreakdown[], basisLabel"]
```

### 17.1 Implemented Models (Minimum Required for Da Nang Prototype)
1. **`TIERED_PER_PERSON`:** Product defines explicit integer KRW per-person tiers by adult count (e.g., `{ 2: 99000, 3: 89000, 4: 79000, 5: 75000, 6: 72000 }`, configurable `minAdults`, `maxAdults` before `MANUAL_QUOTE_REQUIRED`), optional product-defined child pricing bands (configured per product—not hardcoded globally), and optional additive package tier delta (e.g., `숙박 포함` vs `투어팩`).
2. **`PER_PERSON`:** Integer KRW `unitPrice * quantity` with configurable `minQuantity` / `maxQuantity` (used for Vouchers, Fast Track, Attraction Tickets).
3. **`PER_VEHICLE`:** Integer KRW price mapped by selected vehicle option ID (e.g., `suv-7`: `19000`, `limousine-9`: `39000`, `van-16`: `35000`) multiplied by trip count (`편도` 1 vs `왕복` 2), validating passenger capacity per vehicle option.
4. **`PER_UNIT`:** Integer KRW price mapped by unit/plan option (e.g., eSIM data days/plan * `quantity`).
5. **`QUOTE_ONLY`:** Returns `status: 'QUOTE_REQUIRED'` immediately (used for Korean-speaking Local Guide and custom Golf/MICE inquiries).
- *Documented Extension Points (Not Implemented Prematurely):* `PER_HOUR`, `SEASONAL_PRICING` date-table overrides, and live `GOLF_TEE_TIME_MATRIX` (Golf prototype package uses starting-price display + `REQUEST_QUOTE` / `QUOTE_ONLY` for weekend/tee-time accuracy).

---

## 18. Consultation Integration

```mermaid
flowchart TD
    QP["ProductQuickPreview / Service Row"] -->|"User Clicks Consultation CTA"| ADAPTER["commerceConsultationAdapter.js"]
    ADAPTER -->|"1. Map canonical fields"| OPTS["openNewConsultation({\n  source: 'signature-journey' | 'premium-services',\n  destinationId: 'da-nang',\n  tourId: product.id,\n  tourTitle: localizedTitle,\n  duration: mappedDurationKey,\n  travelers: mappedTravelerBucket,\n  departureDate: validIsoDateOrEmpty,\n  specialRequests: boundedSummary (<= 1000 chars)\n})"]
    OPTS --> CCTX["ConsultationContext.jsx\n(Minor safe update in apps/web: honor options.departureDate)"]
    CCTX --> QM["QuoteModal.jsx\nRenders LegacyQuoteForm on Da Nang\n(Safe preview state; zero backend/contract changes)"]
```

### 18.1 Adapter Rules & Contract Fidelity
- **Allowed `source` values:** Uses only existing frozen values from `ENTRY_SOURCES` in `packages/contracts/index.js`: `'signature-journey'` (for Packages & Daily Tours) and `'premium-services'` (for Vouchers & Travel Essentials).
- **Structured Summary Serialization (`specialRequests`):** Generates a clean, human-readable localized summary (`<= 900` chars, NFC-normalized, stripped of control characters, leaving room for user additions within the `1,000`-char `notesLimit`):
  - If `product.isIllustrative === true`, prepends `[예시 상품 상담 / 참고 견적]` (`[Tư vấn sản phẩm minh họa]`) so neither the user nor future staff review can mistake an illustrative estimate for a binding quote.
  - Includes: Product Title (`product.id`), Selected Options / Vehicle Type, Exact Traveler Count, and Estimated KRW Reference Total (if calculated).
- **Targeted Web Context Enhancement:** Update line 252 of `apps/web/src/context/ConsultationContext.jsx` (`departureDate: options.departureDate || ''`) so a date chosen in `ProductQuickPreview` carries cleanly into `QuoteModal` without touching `@superez/contracts` or `apps/api`.

---

## 19. Destination Quick Navigation

Update `'da-nang'` in `apps/web/src/features/destinations/data/destinationNav.config.js` (leaving `'ha-noi'` and `'default'` completely untouched):

| Order | `id` / `sectionId` | `labelKey` | Korean Label (`ko`) | Vietnamese Label (`vi`) | Highlight |
|---|---|---|---|---|---|
| 1 | `discover` | `destinationNav.daNang.discover` | `다낭 탐방` | `Khám phá Đà Nẵng` | `false` |
| 2 | `private-packages` | `destinationNav.daNang.packages` | `단독 패키지` | `Tour riêng trọn gói` | `false` |
| 3 | `attractions` | `destinationNav.daNang.attractions` | `주요 명소` | `Điểm tham quan` | `false` |
| 4 | `daily-tours` | `destinationNav.daNang.dailyTours` | `데이투어` | `Tour trong ngày` | `false` |
| 5 | `vouchers` | `destinationNav.daNang.vouchers` | `미식 · 스파` | `Ẩm thực · Spa` | `false` |
| 6 | `essentials` | `destinationNav.daNang.essentials` | `여행 필수템` | `Dịch vụ thiết yếu` | `false` |
| 7 | `trip-builder` | `destinationNav.daNang.tripBuilder` | `맞춤여행 문의` | `Tư vấn tour riêng` | `true` |

### 19.1 Navigation & Responsive Safeguards
1. **Desktop Width Fit (`1024px–1440px`):** Scope compact horizontal gap/padding rules under `.dest-header[data-destination="da-nang"]` in `DestinationHeader.css` (and switch to hamburger drawer cleanly below `1180px` if needed for Da Nang's 7 items + hotline) so zero horizontal overflow occurs at `1024px`, `1280px`, `1440px`, and `1920px`.
2. **Direct Hash & History Support:** Enhance `DestinationHeader.jsx` `scrollToSection(id)` to update URL hash via `window.history.replaceState(null, '', '#' + id)` without triggering a router remount, and support initial `#hash` deep-linking after `ScrollTrigger.refresh()` on `DestinationPage` mount when `window.location.hash` matches an existing section ID.
3. **Conditional Sections Excluded:** `#stories` (Section 11) is intentionally excluded from `destinationNav` because it is conditionally hidden when `verifiedStories` is empty.

---

## 20. GSAP and Drawer Lifecycle

1. **Commerce Section Rules:** Sections `04, 06, 08, 10` use 100% normal vertical document flow (`position: relative`). Zero `ScrollTrigger` pinning, zero scroll hijacking, zero WebGL canvases.
2. **Isolating Quick Preview State from WebGL Scenes:** Instead of storing `activePreviewProduct` state directly at the top of `DaNangExperiencePage` in a way that re-renders `FlyThroughScene` or `Interactive3DMap` props, encapsulate commerce state cleanly or memoize scene props so opening/closing `ProductQuickPreview` causes **zero** re-renders on `AirplanePortalScene`, `FlyThroughScene`, `Accommodation3DScene`, `Interactive3DMap`, `CulinaryFilmScene`, and `ItineraryStickyTimeline`.
3. **Drawer Lifecycle (`ProductQuickPreview.jsx`):** Replicates the battle-tested `QuoteModal.jsx` (lines 784–828) overlay discipline:
   - `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `data-lenis-prevent` on scroll body.
   - Sets `el.inert = true` on sibling root nodes.
   - Locks `document.body.style.overflow = 'hidden'` AND pauses `Lenis` (`const lenis = getLenis(); if (lenis && !lenis.isStopped) lenis.stop()`).
   - Traps `Tab` / `Shift+Tab`, dismisses on `Escape` and backdrop click.
   - On close: restores `inert`, restores `body.style.overflow`, resumes `lenis.start()`, and restores focus to the exact triggering card/button with `{ preventScroll: true }`.
4. **Filter Reflow Sync:** In `DaNangDailyTours`, after a category filter change, invoke a single `requestAnimationFrame(() => ScrollTrigger.refresh())` only if `sectionRef.current.offsetHeight` actually changed. Never call `ScrollTrigger.killAll()`.
5. **Reduced Motion (`prefers-reduced-motion: reduce`):** Disable drawer slide/backdrop transitions and card hover transforms via `@media (prefers-reduced-motion: reduce)`.

---

## 21. Scroll Restoration

| Scenario | Restoration Strategy |
|---|---|
| **Open / Close Quick Preview** | Record `{ scrollY: window.scrollY, sectionId, productId, triggerElement }` on open. Lock `Lenis` + `body` overflow. On close, restore focus with `{ preventScroll: true }` so browser does not jump; verify `Math.abs(window.scrollY - snapshot.scrollY) <= 2` (correcting via `window.scrollTo(0, snapshot.scrollY)` if mobile browser address-bar shift occurred). |
| **Switch `KO ↔ VI` (with or without Quick Preview open)** | `LanguageContext` updates in place without unmounting `DestinationPage` or `ProductQuickPreview`. Selected options and pricing state inside `useCommerceQuickPreview` are keyed by `productId` (not language!), so selected options and KRW totals persist intact while `DestinationPage` Lifecycle 3 refreshes `ScrollTrigger` after `document.fonts.ready`. |
| **Direct Hash Entry / Browser Back-Forward** | Semantic hash resolution (`#private-packages`, `#daily-tours`, `#vouchers`, `#essentials`, `#trip-builder`) scrolls to `document.getElementById(hash)` with `-76px` header offset after initial `ScrollTrigger.sort(); ScrollTrigger.refresh()`. |
| **Viewport Resize / Mobile Orientation Change** | Preserve current active section context; rely on existing `gsap.matchMedia()` breakpoint handlers + `ScrollTrigger.refresh()` without resetting scroll to `(0, 0)`. |

---

## 22. Korean-First Localization

1. **Primary Language:** Korean (`ko`) is default; Vietnamese (`vi`) has 100% key and structural parity for internal stakeholder review.
2. **Zero Language Mixing:** Every product field (`title`, `subtitle`, `description`, `highlights`, `included`, `excluded`, `duration.label`, option labels) resolves strictly via `language === 'ko' ? field.ko : field.vi`. No Vietnamese substrings ever appear in `ko` mode and vice versa.
3. **Standardized KRW & Basis Formatting (`priceFormatter.js`):**
   - `formatKrw(amount, locale)` → `ko`: `'890,000원'`, `vi`: `'890,000 KRW'` (or `'890,000원'` with clear KRW unit per Korean-market unified flow—standardized consistently across cards and Quick Preview: `ko` `'890,000원~'`, `vi` `'Từ 890,000원'`).
   - Explicit basis labels: `ko` `'1인 기준 (4인 출발)'` / `'1대 기준'` / `'1매 기준'` / `'예상 총액'`; `vi` `'Giá / khách (nhóm 4 khách)'` / `'Giá / 1 xe'` / `'Giá / 1 eSIM'` / `'Tổng tạm tính'`.
4. **Locale Validation Gate:** All global keys added to `apps/web/src/locales/ko.json` and `apps/web/src/locales/vi.json` maintain exact key/type parity verified by `npm run validate:locales`.

---

## 23. Customer Stories Policy

- **Zero Fake Reviews:** `DaNangExperiencePage.jsx` **must not** pass `destination.customerStories` (the pre-authored editorial sample testimonials in `da-nang.config.js`) into `<CustomerStories />`.
- Instead, `DaNangExperiencePage.jsx` passes `verifiedStories` from `catalogRepository.getVerifiedDestinationStories('da-nang')`, which defaults to `[]` until genuine, customer-approved testimonials are added.
- Verified in audit (`CustomerStories.jsx` line 10): `if (!stories.length) return null;` renders zero DOM nodes and zero extra vertical padding, creating a seamless visual transition from Section `10` (`Travel Essentials`) directly into Section `12` (`Super EZ Tour Consultation`).

---

## 24. Six-Task Roadmap

```mermaid
flowchart LR
    T01["TASK 01 (CURRENT)\nAudit & Plan V2\n[COMPLETE - Awaiting Approval]"] -->|"Gate 1:\nStakeholder Approval"| T02["TASK 02\nShared Commerce Foundation\n(Models, Pricing, Booking, Unit Tests)"]
    T02 -->|"Gate 2:\n100% Isolated Unit Tests Pass"| T03["TASK 03\nContextual Commerce UI\n(4 Da Nang Sections + Responsive/KO-VI)"]
    T03 -->|"Gate 3:\nDesktop & Mobile Visual Check"| T04["TASK 04\nProduct Interaction\n(Quick Preview Drawer + Consultation Adapter)"]
    T04 -->|"Gate 4:\nA11y, Pricing & Adapter Tests Pass"| T05["TASK 05\nDa Nang Page Integration\n(12-Section Tree, Nav, Footer, GSAP)"]
    T05 -->|"Gate 5:\nGSAP, Scroll & Cross-Page Check"| T06["TASK 06\nVerification & Acceptance\n(E2E, Perf, Diff Audit, Final Report)"]
```

### TASK 01 — Pre-Implementation Audit *(Current Authorized Task)*
- **Objective:** Verify repository state, protect Task 03.3B boundaries, and deliver Pre-Implementation Audit + Implementation Plan V2.
- **Scope:** Read-only code inspection, non-mutating baseline checks, and two Markdown deliverables in `docs/audits/`.
- **Dependencies:** None.
- **Existing Modules Reused:** Read-only inspection of `apps/web/`, `apps/api/`, `packages/contracts/`, `docs/`.
- **Proposed New Files:** `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md`, `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md`.
- **Proposed Modified Files:** None.
- **Protected Files:** All application source, configs, contracts, tests, and lockfiles.
- **Implementation Steps:** Audit Git/remediation state → Audit commerce/consultation/i18n → Audit Da Nang 15 components & GSAP/WebGL → Run baseline checks → Write Docs A & B → Verify workspace integrity.
- **Risks:** `RSK-15` (prevented via strict read-only commands).
- **Verification Commands:** `npm run validate:locales`, `npm run validate:contracts`, `npm run test --workspace @superez/web`, `npm run test --workspace @superez/api`, `npm run typecheck`, `npm run build:web`, `git status --short`.
- **Acceptance Criteria:** All assumptions verified with file/line evidence; zero application source files modified.
- **Rollback Strategy:** Remove the two untracked files in `docs/audits/` if rejected.
- **Completion Evidence:** Baseline command logs + `git status --short` + Docs A & B.
- **Approval Checkpoint:** **STOP** — Stakeholder must approve Plan V2 before Task 02 begins.

### TASK 02 — Shared Commerce Foundation *(Estimated Complexity: Medium)*
- **Objective:** Build framework-independent commerce domain logic (product schema, fixture catalog, publication/mock gate, booking mode resolver, integer KRW pricing calculator, KRW formatter) with isolated unit tests.
- **Scope:** `apps/web/src/features/commerce/{catalog,pricing,booking}/*` + `apps/web/package.json` test script registration (or test runner invocation without adding dependencies). *Note:* Keep `apps/web/package.json` untouched if prohibited, running commerce unit tests via `node --test apps/web/src/features/commerce/**/*.test.js` until approved!
- **Dependencies:** Task 01 approval.
- **Existing Modules Reused:** `@superez/contracts` (`KNOWN_DESTINATIONS`, `isValidCalendarDate`, `seoulToday` — read-only import).
- **Proposed New Files:**
  - `apps/web/src/features/commerce/catalog/productSchema.js`
  - `apps/web/src/features/commerce/catalog/publicationPolicy.js`
  - `apps/web/src/features/commerce/catalog/catalogRepository.js`
  - `apps/web/src/features/commerce/catalog/fixtures/daNangCatalog.fixtures.js`
  - `apps/web/src/features/commerce/pricing/priceCalculator.js`
  - `apps/web/src/features/commerce/pricing/priceFormatter.js`
  - `apps/web/src/features/commerce/booking/bookingModeResolver.js`
  - `apps/web/src/features/commerce/booking/productRoutingPolicy.js`
  - `apps/web/src/features/commerce/commerceFoundation.test.js`
- **Proposed Modified Files:** None.
- **Protected Files:** `apps/api/**`, `packages/contracts/**`, `package.json`, `package-lock.json`, all existing React components.
- **Implementation Steps:** Implement product schema & publication gate → Implement Da Nang illustrative fixtures (strictly adhering to Claims Policy) → Implement pure `priceCalculator.js` & `priceFormatter.js` → Implement `bookingModeResolver.js` & `productRoutingPolicy.js` → Write & run comprehensive `node:test` unit suite.
- **Risks:** `RSK-04`, `RSK-05`, `RSK-06`.
- **Verification Commands:** `node --test apps/web/src/features/commerce/commerceFoundation.test.js`, `npm run test --workspace @superez/web`, `npm run build:web`.
- **Acceptance Criteria:** 100% unit test pass on tiered, per-person, per-vehicle, per-unit, quote-only, invalid inputs, mock downgrade, and booking capability resolution; zero `NaN` or negative outputs.
- **Rollback Strategy:** Remove `apps/web/src/features/commerce/` directory.
- **Completion Evidence:** Unit test runner output + Git diff showing only `apps/web/src/features/commerce/*`.
- **Approval Checkpoint:** Isolated foundation tests pass before Task 03 UI work starts.

### TASK 03 — Contextual Commerce UI *(Estimated Complexity: Medium)*
- **Objective:** Implement the four distinct Da Nang commerce presentation components (`DaNangPrivatePackages`, `DaNangDailyTours`, `DaNangVouchers`, `DaNangEssentials`) with Korean-first editorial styling and full KO/VI parity.
- **Scope:** `apps/web/src/features/destinations/components/DaNang/Commerce/*`.
- **Dependencies:** Task 02 checkpoint passed.
- **Existing Modules Reused:** `LanguageContext.jsx`, `destination-theme.css` tokens (`--dest-*`), `features/commerce/catalog/*`, `features/commerce/pricing/priceFormatter.js`.
- **Proposed New Files:**
  - `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangPrivatePackages.jsx` & `.css`
  - `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangDailyTours.jsx` & `.css`
  - `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangVouchers.jsx` & `.css`
  - `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangEssentials.jsx` & `.css`
- **Proposed Modified Files:** None yet (wired into page in Task 05).
- **Protected Files:** `apps/api/**`, `packages/contracts/**`, `Hanoi/**`, global CSS (`src/styles/*`).
- **Implementation Steps:** Build Asymmetric Bento (`04`) → Build Horizontal Filterable Track (`06`) with stable height & CSS scroll-snap → Build 2-Column Lifestyle Split (`08`) → Build Compact Service Hub (`10`) → Enforce `:lang(ko)` `word-break: keep-all`, illustrative badges, and `@media (prefers-reduced-motion: reduce)`.
- **Risks:** `RSK-01`, `RSK-12`, `RSK-14`.
- **Verification Commands:** `npm run validate:locales`, `npm run build:web`.
- **Acceptance Criteria:** Zero pricing math inside UI components; zero global CSS leakage; clean responsive rules across `375px–1920px`.
- **Rollback Strategy:** Remove `apps/web/src/features/destinations/components/DaNang/Commerce/`.
- **Completion Evidence:** Component build check + CSS scope audit.
- **Approval Checkpoint:** Visual & structural review of all 4 sections before Task 04 interaction wiring.

### TASK 04 — Product Interaction *(Estimated Complexity: Medium–High)*
- **Objective:** Implement shared `ProductQuickPreview` (Desktop Slide-over Drawer / Mobile Bottom Sheet), `useCommerceQuickPreview` hook, and `commerceConsultationAdapter` connecting to `ConsultationContext`.
- **Scope:** `apps/web/src/features/commerce/{components,hooks,adapters}/*` and targeted 1-line `departureDate` prefill support in `apps/web/src/context/ConsultationContext.jsx`.
- **Dependencies:** Tasks 02 & 03 checkpoints passed.
- **Existing Modules Reused:** `ConsultationContext.jsx`, `LanguageContext.jsx`, `lenisManager.js` (`getLenis`), `@superez/contracts` (`ENTRY_SOURCES` read-only).
- **Proposed New Files:**
  - `apps/web/src/features/commerce/components/ProductQuickPreview.jsx` & `.css`
  - `apps/web/src/features/commerce/hooks/useCommerceQuickPreview.js`
  - `apps/web/src/features/commerce/adapters/commerceConsultationAdapter.js`
  - `apps/web/src/features/commerce/commerceInteraction.test.js`
- **Proposed Modified Files:**
  - `apps/web/src/context/ConsultationContext.jsx` (honor `options.departureDate` in `openNewConsultation` while preserving 100% backward compatibility).
- **Protected Files:** `apps/api/**`, `packages/contracts/**`, `TourQuickPreview.jsx` (preserved untouched for Homepage), `QuickConsultationForm.jsx`, `consultationModel.js`.
- **Implementation Steps:** Build `commerceConsultationAdapter.js` (valid `ENTRY_SOURCES`, `<=1000` char NFC summary, preview marker) → Build `useCommerceQuickPreview.js` (product-keyed option state surviving KO/VI switch + semantic scroll snapshot) → Build accessible `ProductQuickPreview.jsx` (`inert` siblings, `Lenis` pause/resume, focus trap, ESC, reduced motion) → Run adapter & interaction integration tests.
- **Risks:** `RSK-07`, `RSK-08`, `RSK-10`.
- **Verification Commands:** `node --test apps/web/src/features/commerce/*.test.js`, `npm run test --workspace @superez/web`, `npm run build:web`.
- **Acceptance Criteria:** Quick Preview preserves options across KO/VI toggle, locks/unlocks Lenis cleanly, restores focus without scroll jump, and maps supported fields cleanly into `QuoteModal`.
- **Rollback Strategy:** Revert `ConsultationContext.jsx` line and remove Task 04 files in `features/commerce/`.
- **Completion Evidence:** Passing integration tests + existing 39 web tests passing.
- **Approval Checkpoint:** Functional, accessibility, and consultation adapter checks pass before Task 05 page rewiring.

### TASK 05 — Da Nang Page Integration *(Estimated Complexity: Medium–High)*
- **Objective:** Assemble the approved 12-section `/destinations/da-nang` page, update Da Nang Quick Navigation (7 anchors including `#essentials`), update Da Nang footer anchor links, enforce Zero Fake Reviews on Section 11, and verify GSAP/ScrollTrigger/WebGL harmony.
- **Scope:** `DaNangExperiencePage.jsx`, `destinationNav.config.js`, `DestinationHeader.jsx` / `.css` (Da Nang responsive nav fit & hash support), `DestinationFooter.jsx` (Da Nang `#essentials` anchor mapping), `locales/{ko,vi}.json`.
- **Dependencies:** Task 04 checkpoint passed.
- **Existing Modules Reused:** `AirplanePortalScene`, `FlyThroughScene`, `Accommodation3DScene`, `Interactive3DMap`, `CulinaryFilmScene`, `ItineraryStickyTimeline`, `CustomerStories`, `TripBuilderMorph`, `DestinationHeader`, `DestinationFooter`, `ErrorBoundary`.
- **Proposed New Files:**
  - `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangCommerceHost.jsx` (isolates Quick Preview state so WebGL/pinned sibling scenes in `DaNangExperiencePage` never re-render when opening/closing a product!).
- **Proposed Modified Files:**
  - `apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx`
  - `apps/web/src/features/destinations/data/destinationNav.config.js`
  - `apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx`
  - `apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css`
  - `apps/web/src/features/destinations/components/DestinationFooter/DestinationFooter.jsx`
  - `apps/web/src/locales/ko.json`
  - `apps/web/src/locales/vi.json`
- **Protected Files:** `HanoiExperiencePage.jsx`, `ha-noi.config.js`, all 6 unmounted scene source files, `apps/api/**`, `packages/contracts/**`.
- **Implementation Steps:** Update `ko.json` & `vi.json` with 7 Da Nang nav labels → Update `destinationNav.config.js` (`'da-nang'` only) → Update `DestinationHeader` responsive spacing for `[data-destination="da-nang"]` & hash sync → Update `DestinationFooter.jsx` Da Nang `#guide/#flights/#transportation` links to `#essentials` → Recompose `DaNangExperiencePage.jsx` into exact 12-section order with `verifiedStories` (`[]`) and isolated `DaNangCommerceHost`.
- **Risks:** `RSK-09`, `RSK-11`, `RSK-13`.
- **Verification Commands:** `npm run validate:locales`, `npm run test --workspace @superez/web`, `npm run build:web`.
- **Acceptance Criteria:** Exact 12-section order rendered (Section 11 hidden cleanly while `verifiedStories` is empty); all 7 quick-nav anchors + footer anchors work; Hanoi (`/destinations/ha-noi`) and Homepage (`/`) unaffected; zero GSAP pin overlap.
- **Rollback Strategy:** `git checkout --` on the 7 modified `apps/web/` files and remove `DaNangCommerceHost.jsx`.
- **Completion Evidence:** Locale parity PASS, web tests PASS, production build PASS, browser scroll/anchor inspection.
- **Approval Checkpoint:** Full Da Nang page integration verified before Task 06 final QA.

### TASK 06 — Verification & Acceptance *(Estimated Complexity: Medium)*
- **Objective:** Execute the complete expanded verification matrix (Unit, Integration, E2E browser scenarios, 6-viewport Responsive, GSAP/WebGL lifecycle, Cross-page regression, Performance bundle/runtime comparison, Accessibility, and Git diff audit) and produce the Final Acceptance Report.
- **Scope:** Read-only verification, automated frontend tests, Playwright browser verification against local Vite server (without touching Task 03.3B PostgreSQL clusters), and acceptance report in `docs/audits/`.
- **Dependencies:** Task 05 checkpoint passed.
- **Existing Modules Reused:** Validation scripts, `node:test`, Vite build/preview, Playwright MCP.
- **Proposed New Files:** `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_ACCEPTANCE_REPORT.md` (and any new `*.test.js` files under `apps/web/src/features/commerce/`).
- **Proposed Modified Files:** Bug fixes strictly within Task 02–05 `apps/web/` scope if defects are found.
- **Protected Files:** `apps/api/**`, `packages/contracts/**`, `package.json`, `package-lock.json`, root `src/**`, Task 03.3B files.
- **Implementation Steps:** Run all unit & integration tests → Run production build & record bundle delta against Task 01 baseline → Run 16-step E2E & 6-viewport responsive checks → Run Hanoi & Homepage regression checks → Audit `git status --short` & `git diff --name-only` → Publish Acceptance Report.
- **Risks:** `RSK-14`, `RSK-15`.
- **Verification Commands:** Full suite in §26.
- **Acceptance Criteria:** 100% mandatory acceptance criteria (§27) satisfied; zero unauthorized file diffs.
- **Rollback Strategy:** Full rollback procedure in §29 if blocking regressions remain.
- **Completion Evidence:** `DA_NANG_CONTEXTUAL_COMMERCE_ACCEPTANCE_REPORT.md` with measured metrics.
- **Approval Checkpoint:** Stakeholder final release sign-off.

---

## 25. File Change Matrix

### 25.1 Verified Existing Paths (`d:\workplace\SuperEZTour\...`)

| Verified Existing Path | Action | Responsibility | Related Task | Reason for Action | Shared Impact | Risk Level | Verification Requirement |
|---|---|---|---|---|---|---|---|
| `apps/web/src/features/destinations/components/DaNang/DaNangExperiencePage.jsx` | `MODIFY` | Da Nang 12-section orchestrator | Task 05 | Replace 6 secondary scenes with 4 commerce sections + verified stories feed | Da Nang only | Medium | E2E 12-section order & GSAP pin check |
| `apps/web/src/features/destinations/data/destinationNav.config.js` | `MODIFY` | Destination quick-nav registry | Task 05 | Update `'da-nang'` to 7 approved anchors including `#essentials` | `'ha-noi'` & `'default'` untouched | Low | Nav unit/DOM check on Da Nang & Hanoi |
| `apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.jsx` | `MODIFY` | Shared destination sticky header | Task 05 | Support URL `#hash` sync / initial hash jump safely after `ScrollTrigger.refresh()` | Shared (`da-nang`, `ha-noi`) | Medium | Cross-page regression on `/destinations/ha-noi` |
| `apps/web/src/features/destinations/components/DestinationHeader/DestinationHeader.css` | `MODIFY` | Destination header styles | Task 05 | Scope `[data-destination="da-nang"]` 7-item responsive spacing (`1024px–1440px`) | Scoped to `da-nang` attribute | Low | Responsive check (`375px–1920px`) |
| `apps/web/src/features/destinations/components/DestinationFooter/DestinationFooter.jsx` | `MODIFY` | Shared destination footer | Task 05 | Point Da Nang `#guide`, `#flights`, `#transportation` links to `#essentials` | Hanoi branch (`id === 'ha-noi'`) untouched | Low | Footer link click check on Da Nang & Hanoi |
| `apps/web/src/context/ConsultationContext.jsx` | `MODIFY` | Unified consultation draft state | Task 04 | Honor `options.departureDate` in `openNewConsultation` | Shared (`/` & destinations) | Low | Existing `consultationModel.test.js` + new adapter test |
| `apps/web/src/locales/ko.json` | `MODIFY` | Global Korean UI dictionary | Task 05 | Add `destinationNav.daNang.{packages,dailyTours,vouchers,essentials}` | Global i18n | Low | `npm run validate:locales` |
| `apps/web/src/locales/vi.json` | `MODIFY` | Global Vietnamese UI dictionary | Task 05 | 100% parity keys matching `ko.json` | Global i18n | Low | `npm run validate:locales` |
| `apps/web/src/features/destinations/components/AirplanePortal/AirplanePortalScene.jsx` | `KEEP` | Section 01 Hero Experience | Task 05 | Preserved intact (wrapped with `#hero` anchor in `DaNangExperiencePage`) | Da Nang | Low | Hero scrub & CTA check |
| `apps/web/src/features/destinations/components/FlyThrough/FlyThroughScene.jsx` | `KEEP` | Section 02 Three.js FlyThrough | Task 05 | Preserved intact in async chunk | Da Nang | Low | WebGL mount/dispose check |
| `apps/web/src/features/destinations/components/Accommodation3D/Accommodation3DScene.jsx` | `KEEP` | Section 03 Accommodation | Task 05 | Preserved intact | Da Nang | Low | Pin & hotel preselect check |
| `apps/web/src/features/destinations/components/Interactive3DMap/Interactive3DMap.jsx` | `KEEP` | Section 05 MapLibre 3D Atlas | Task 05 | Preserved intact | Shared (`da-nang`, `ha-noi`) | Low | MapLibre render & Hanoi regression |
| `apps/web/src/features/destinations/components/CulinaryFilm/CulinaryFilmScene.jsx` | `KEEP` | Section 07 Culinary Film | Task 05 | Preserved intact | Da Nang | Low | Pin offset check below Section 06 |
| `apps/web/src/features/destinations/components/ItinerarySticky/ItineraryStickyTimeline.jsx` | `KEEP` | Section 09 Itinerary Timeline | Task 05 | Preserved intact | Shared (`da-nang`, `ha-noi`) | Low | Pin offset check below Section 08 |
| `apps/web/src/features/destinations/components/CustomerStories/CustomerStories.jsx` | `REUSE` | Section 11 Social Proof | Task 05 | Reused as-is (`if (!stories.length) return null`) with verified-only stories | Shared (`da-nang`, `ha-noi`) | Low | Empty-state collapse & non-empty render test |
| `apps/web/src/features/destinations/components/TripBuilderMorph/TripBuilderMorph.jsx` | `KEEP` | Section 12 Customizer | Task 05 | Preserved intact | Shared (`da-nang`, `ha-noi`) | Low | Step navigation & preselect check |
| `apps/web/src/features/destinations/components/ExperiencesSequence/ExperiencesCinematicSequence.jsx` | `REMOVE_FROM_RENDER_TREE` | Secondary ecosystem scene | Task 05 | Unmounted from `DaNangExperiencePage`; file retained | None | Low | Verify file untouched on disk |
| `apps/web/src/features/destinations/components/LocalGuideDocu/LocalGuideDocuScene.jsx` | `REMOVE_FROM_RENDER_TREE` | Secondary guide scene | Task 05 | Unmounted from `DaNangExperiencePage`; file retained | None | Low | Verify file untouched on disk |
| `apps/web/src/features/destinations/components/Flight3D/Flight3DScene.jsx` | `REMOVE_FROM_RENDER_TREE` | Secondary flight scene | Task 05 | Unmounted from `DaNangExperiencePage`; file retained | None | Low | Verify file untouched on disk |
| `apps/web/src/features/destinations/components/VehicleShowcase3D/VehicleShowcase3D.jsx` | `REMOVE_FROM_RENDER_TREE` | Secondary vehicle scene | Task 05 | Unmounted from `DaNangExperiencePage`; file retained | None | Low | Verify file untouched on disk |
| `apps/web/src/features/destinations/components/TimeTransformation/TimeTransformationScene.jsx` | `REMOVE_FROM_RENDER_TREE` | Secondary 24h scene | Task 05 | Unmounted from `DaNangExperiencePage`; file retained | None | Low | Verify file untouched on disk |
| `apps/web/src/features/destinations/components/CinematicEnding/CinematicEndingScene.jsx` | `REMOVE_FROM_RENDER_TREE` | Closing sunset scene | Task 05 | Unmounted on Da Nang only; **file retained & active on Hanoi** | Shared (`ha-noi` active!) | Medium | Verify `/destinations/ha-noi` ending scene intact |
| `apps/web/src/components/common/TourQuickPreview/TourQuickPreview.jsx` | `KEEP` | Homepage journey preview modal | — | Left untouched so Homepage `SignatureJourneys` cannot regress | Homepage (`/`) | Low | Homepage regression check |
| `apps/web/src/App.jsx` | `KEEP` (`DEFER` PDP routes) | Root SPA router | — | Standalone PDP/Listing routes deferred to broader Commerce initiative | Global | Low | Route regression check |
| `apps/api/**` | `PROTECTED` | Fastify API & Task 03.3B Lead Management | — | Protected backend remediation boundary (§15) | Backend | Critical | `git diff` must show zero new changes |
| `packages/contracts/**` | `PROTECTED` | Shared v1 JSON Schemas & Admin schemas | — | Protected contract boundary (§15) | Monorepo | Critical | `npm run validate:contracts` + `git diff` |
| `package.json`, `apps/web/package.json`, `apps/api/package.json`, `package-lock.json` | `PROTECTED` | Workspace & dependency manifests | — | Zero dependency / lockfile changes permitted | Monorepo | Critical | `git diff` check |
| `src/**` (Legacy root directory) | `PROTECTED` | Inactive pre-monorepo files | — | Prevent accidental shadow edits | None | Low | `git status` check |

### 25.2 Proposed New Paths (`d:\workplace\SuperEZTour\...`)

| Proposed Path | Action | Responsibility | Related Task | Shared Impact | Risk Level | Verification Requirement |
|---|---|---|---|---|---|---|
| `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md` | `CREATE` | Pre-Implementation Source Audit (Doc A) | Task 01 | Docs only | Low | Completed in Task 01 |
| `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md` | `CREATE` | Implementation Plan V2 (Doc B) | Task 01 | Docs only | Low | Completed in Task 01 |
| `apps/web/src/features/commerce/catalog/productSchema.js` | `CREATE` | Canonical frontend product & option validators | Task 02 | Reusable across 10 destinations | Low | `commerceFoundation.test.js` |
| `apps/web/src/features/commerce/catalog/publicationPolicy.js` | `CREATE` | `DRAFT/PREVIEW/PUBLISHED/UNAVAILABLE` & mock safety gate | Task 02 | Reusable across 10 destinations | High | `commerceFoundation.test.js` |
| `apps/web/src/features/commerce/catalog/catalogRepository.js` | `CREATE` | Catalog & curated collection query interface | Task 02 | Reusable across 10 destinations | Low | `commerceFoundation.test.js` |
| `apps/web/src/features/commerce/catalog/fixtures/daNangCatalog.fixtures.js` | `CREATE` | Illustrative Da Nang products & collections (`isIllustrative: true`) | Task 02 | Da Nang catalog data | Medium | Schema & claims validation test |
| `apps/web/src/features/commerce/pricing/priceCalculator.js` | `CREATE` | Pure integer KRW pricing calculator | Task 02 | Reusable across 10 destinations | High | Exhaustive unit tests |
| `apps/web/src/features/commerce/pricing/priceFormatter.js` | `CREATE` | KRW & localized unit/basis formatting | Task 02 | Reusable across 10 destinations | Low | Formatter unit tests (`ko`/`vi`) |
| `apps/web/src/features/commerce/booking/bookingModeResolver.js` | `CREATE` | Resolves intended mode vs runtime capability | Task 02 | Reusable across 10 destinations | Medium | Resolver unit tests |
| `apps/web/src/features/commerce/booking/productRoutingPolicy.js` | `CREATE` | Canonical PDP route helper (`null` while deferred) | Task 02 | Reusable across 10 destinations | Low | Routing policy unit tests |
| `apps/web/src/features/commerce/commerceFoundation.test.js` | `CREATE` | Unit test suite for Task 02 modules | Task 02 | Test-only | Low | `node --test` |
| `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangPrivatePackages.jsx` + `.css` | `CREATE` | Section 04 Asymmetric Bento UI | Task 03 | Da Nang only | Low | Responsive & i18n check |
| `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangDailyTours.jsx` + `.css` | `CREATE` | Section 06 Filterable Horizontal Track UI | Task 03 | Da Nang only | Medium | Filter height stability & touch scroll |
| `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangVouchers.jsx` + `.css` | `CREATE` | Section 08 2-Column Lifestyle Split UI | Task 03 | Da Nang only | Low | Responsive & i18n check |
| `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangEssentials.jsx` + `.css` | `CREATE` | Section 10 Compact Service Hub UI | Task 03 | Da Nang only | Low | Touch target & unit clarity check |
| `apps/web/src/features/commerce/components/ProductQuickPreview.jsx` + `.css` | `CREATE` | Shared accessible Slide-over Drawer / Bottom Sheet | Task 04 | Reusable across 10 destinations | Medium | A11y, Lenis lock, KO/VI persistence |
| `apps/web/src/features/commerce/hooks/useCommerceQuickPreview.js` | `CREATE` | Option state & semantic scroll restoration hook | Task 04 | Reusable across 10 destinations | Medium | Hook & state persistence tests |
| `apps/web/src/features/commerce/adapters/commerceConsultationAdapter.js` | `CREATE` | Maps product/options/estimate to `ConsultationContext` | Task 04 | Reusable across 10 destinations | Medium | Contract & `<=1000` char adapter tests |
| `apps/web/src/features/commerce/commerceInteraction.test.js` | `CREATE` | Integration tests for adapter, preview state, and mock gating | Task 04 | Test-only | Low | `node --test` |
| `apps/web/src/features/destinations/components/DaNang/Commerce/DaNangCommerceHost.jsx` | `CREATE` | Isolated Quick Preview state host preventing WebGL sibling re-renders | Task 05 | Da Nang only | Low | Render-isolation & E2E check |
| `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_ACCEPTANCE_REPORT.md` | `CREATE` | Final QA, bundle diff, and acceptance evidence report | Task 06 | Docs only | Low | Task 06 exit gate |

---

## 26. Verification Plan

1. **Unit Testing (`node --test apps/web/src/features/commerce/commerceFoundation.test.js`):**
   - Schema validation, `TIERED_PER_PERSON` (2–6 adults, >6 manual quote, optional child tiers, package inclusion delta), `PER_PERSON`, `PER_VEHICLE` (capacity overflow guard), `PER_UNIT`, `QUOTE_ONLY`, invalid/negative/missing inputs (never `NaN` or `<= 0`), `formatKrw` (`ko`/`vi`), `bookingModeResolver` capability downgrade, and `publicationPolicy` (`DRAFT`/`UNAVAILABLE` hiding + automatic `PUBLISHED -> PREVIEW` downgrade when `isIllustrative: true`).
2. **Integration Testing (`node --test apps/web/src/features/commerce/commerceInteraction.test.js` + `npm run test --workspace @superez/web`):**
   - Curated collection resolution, empty/unavailable/preview collection handling, Quick Preview state persistence across `KO ↔ VI` switches, `commerceConsultationAdapter` mapping (`ENTRY_SOURCES` compliance, `<=1000` char truncation, `[PREVIEW]` tagging, `departureDate` prefill), plus all 39 existing web tests.
3. **End-to-End Browser Scenarios (16 Mandatory Steps in Task 06 against local Vite preview with `VITE_ENABLE_COMMERCE_PREVIEW=true`):**
   - (1) Open `/destinations/da-nang` → (2) Quick-nav to `#private-packages` → (3) Open package Quick Preview → (4) Change guest/tier options → (5) Verify integer KRW estimated total & breakdown → (6) Switch `KO ↔ VI` inside open Quick Preview and verify options/total persist with zero mixed language → (7) Close Quick Preview via `ESC` / button → (8) Verify exact scroll position & trigger focus restored → (9) Quick-nav to `#daily-tours` → (10) Apply category filter (`반나절`, `체크아웃`, `전체`) and verify horizontal track & stable vertical layout → (11) Quick-nav to `#essentials` → (12) Click consultation CTA from Quick Preview / Local Guide row → (13) Verify `QuoteModal` opens prefilled with `'da-nang'`, duration, travelers, date, and bounded summary note (without submitting fake leads to any production CRM) → (14) Navigate to `/` and `/destinations/ha-noi` → (15) Return to `/destinations/da-nang` → (16) Verify clean re-initialization, navigation, and scroll behavior.
4. **Responsive Matrix:** Verify `375px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px` viewports (`document.documentElement.scrollWidth <= window.innerWidth`, readable Korean typography with `keep-all`, Drawer as Bottom Sheet `<768px` and Slide-over `>=768px`, `>=44px` touch targets).
5. **GSAP & WebGL Regression:** Verify active `ScrollTrigger.getAll().length` returns to `0` after navigating away from `/destinations/da-nang` to `/`; verify opening/closing Quick Preview adjacent to pinned scenes (`#discover`, `#accommodation`, `#culinary`, `#itinerary`) causes zero pin-spacer jump; verify `prefers-reduced-motion: reduce` disables scrub pinning and drawer motion cleanly.
6. **Cross-Page Regression:** Smoke-verify `/`, `/destinations/ha-noi`, and `/destinations/phu-quoc` (Coming Soon card + consultation modal).
7. **Performance Comparison:** Compare post-Task-05 `npm run build:web` chunk sizes against Task 01 recorded baseline (`DaNangExperiencePage` `57.99 kB` JS / `66.94 kB` CSS) and record local Lighthouse/Performance API LCP, CLS, long-task, and WebGL context metrics (reporting `NOT_RUN` for any metric unavailable in headless environment with manual runbook).
8. **Accessibility Verification:** Verify `role="dialog"`, `aria-modal="true"`, `inert` background isolation, `Tab`/`Shift+Tab` trap, `Escape` close, focus restoration, form `<label>` associations, image `alt` text, and WCAG AA text contrast on warm ivory surfaces.
9. **Git Diff Verification:** Execute `git status --short` and `git diff --name-only` against the approved File Change Matrix (§25), confirming zero touches to `apps/api/**`, `packages/contracts/**`, `*package*.json`, root `src/**`, or `de_kiem_tra_cay_quyet_dinh_C45_hoan_thanh.ipynb`.

---

## 27. Acceptance Criteria

1. All 12 sections on `/destinations/da-nang` render in the exact approved order; Section 11 (`CustomerStories`) collapses with zero residual spacing while verified stories are empty.
2. All 4 commerce sections exhibit distinct approved editorial layouts (`Bento`, `Horizontal Filter Track`, `2-Column Lifestyle`, `Compact Service Hub`) with zero duplicated pricing/booking logic inside presentation files.
3. All prototype products carry `isIllustrative: true` and `publicationStatus: 'PREVIEW'`, cannot appear as verified `PUBLISHED` instant-checkout items, and carry zero fabricated ratings, artificial discounts, or unverified supplier promises.
4. `priceCalculator.js` uses integer KRW math only and passes 100% of unit tests with zero `NaN`, negative, or zero-price defects.
5. `DestinationHeader` displays all 7 Da Nang quick-nav items (including `#essentials`) without horizontal overflow; `DestinationFooter` has zero broken `#guide/#flights/#transportation` links.
6. `ProductQuickPreview` locks/unlocks `Lenis`, traps/restores focus, preserves selected options across `KO ↔ VI` switches, and hands off cleanly to `QuoteModal` via `commerceConsultationAdapter`.
7. `npm run validate:locales`, `npm run validate:contracts`, `npm run test --workspace @superez/web`, commerce test suites, and `npm run build:web` all exit `0`.
8. `/` and `/destinations/ha-noi` pass regression verification, and `git status` confirms 100% isolation from Task 03.3B backend files.

---

## 28. Risk Register

See the complete 16-item Risk Register (`RSK-01` through `RSK-16`) in Companion Audit Document A (`docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md`, Section 15). All 16 risks are mapped directly to Task 02–06 prevention controls and verification gates above.

---

## 29. Rollback Strategy

Because all work in Tasks 02–06 is strictly confined to `apps/web/` and `docs/audits/`:
1. **Per-Task Rollback:** Revert only the task's newly created files under `apps/web/src/features/commerce/` or `apps/web/src/features/destinations/components/DaNang/Commerce/` and restore any modified tracked `apps/web/` file via targeted `git checkout -- <apps/web/path>`.
2. **Emergency Da Nang Page Rollback:** Restoring `DaNangExperiencePage.jsx`, `destinationNav.config.js`, `DestinationFooter.jsx`, and `locales/{ko,vi}.json` immediately returns `/destinations/da-nang` to its exact pre-upgrade 14-element state in `< 1 minute` without affecting `apps/api/` or Task 03.3B uncommitted work.
3. **Forbidden Rollback Commands:** Never run `git reset --hard`, `git clean -fd`, or `git checkout .` at repo root while Task 03.3B uncommitted work exists.

---

## 30. Deferred Features

1. **Live Da Nang Lead Submission (`POST /api/v1/leads`):** Enabling `'da-nang'` and `/destinations/da-nang` in `apps/api/src/modules/leads/validation.ts` and `QuickConsultationForm` (`consultationModel.js`), plus additive structured product fields in `@superez/contracts` (Deferred until Task 03.3B closes).
2. **Standalone Product Detail Pages (`/private-packages/:slug`, `/daily-tours/:slug`, `/travel-services/:category/:slug`) & Category Listing Pages:** Deferred to the platform-wide Commerce initiative.
3. **Cart, Online Payment Gateway (Toss/Stripe), Instant QR/eSIM Issuance, and Real-Time Supplier Inventory:** Deferred to future transactional commerce milestones.
4. **Local License-Verified WebP Asset Migration for Da Nang:** Replacing remaining Unsplash URLs in Da Nang with locally hosted, license-audited WebP assets (tracked in `docs/features/DA_NANG.md` §2.1).
5. **Contextual Commerce Rollout to Other 9 Destinations:** Deferred until Da Nang V2 passes stakeholder acceptance in Task 06.

---

## 31. Open Decisions

Stakeholder confirmation on these three items will finalize Task 02 configuration defaults:

- **OD-01 — Preview Visibility Flag in Staging/Review Builds:** By default in Plan V2, `PREVIEW` (`isIllustrative: true`) commerce sections render automatically in `npm run dev:web` (`DEV`) and when `VITE_ENABLE_COMMERCE_PREVIEW=true` is set at build time (hidden in unflagged public production builds). Confirm whether you also want a read-only query parameter fallback (e.g., `/destinations/da-nang?preview=commerce`) for ad-hoc stakeholder review on static preview deployments, or strictly build-time `VITE_ENABLE_COMMERCE_PREVIEW=true` only.
- **OD-02 — Canonical Future PDP URL Pattern:** Confirm preference for **pillar-based canonical URLs** (`/private-packages/:slug`, `/daily-tours/:slug`, `/travel-services/:category/:slug`) vs. a single flat namespace (`/products/:slug`) for future Task extensions.
- **OD-03 — Da Nang Header Hotline (`1900 8899`):** `DestinationHeader.jsx` (line 277) currently hides `1900 8899` on Hanoi (`!isHanoi`) because the business hotline was unverified, while still showing it on Da Nang. Confirm whether `DestinationHeader.jsx` should also hide the unverified `1900 8899` hotline on Da Nang during Task 05 (which simultaneously frees ~140px of horizontal space for the 7 Da Nang quick-nav links!).

---

## 32. Approval Checklist

- [ ] Companion Audit (`DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md`) reviewed.
- [ ] V1-to-V2 Change Matrix (11 architectural revisions) approved.
- [ ] Shared Commerce Foundation (`apps/web/src/features/commerce/`) vs. Da Nang Presentation boundary approved.
- [ ] Publication Status & Mock-Data Safety policy (`OD-01`) confirmed.
- [ ] Future Canonical PDP Routing direction (`OD-02`) and Da Nang Hotline visibility (`OD-03`) confirmed.
- [ ] Explicit authorization granted to proceed to **TASK 02 — Shared Commerce Foundation**.

---

## 33. Final Status

- **Plan Status:** `APPROVED_AND_UPDATED_FOR_TASK_05_1`
- **Implementation Authorization:** `TASK_05_1_AUTHORIZED`
- **Next Action:** `TASK_05_1_IMPLEMENTATION_AND_REVIEW_GATE_BEFORE_TASK_06`

---

## 34. Addendum — Task 05.1: Compact Navbar, 13-Section Architecture, Travel Journal & Task 07 Roadmap

Following Product Owner review of Task 05 (`2026-11-30`), the `/destinations/da-nang` page architecture is refined prior to Task 06:

### 34.1 Compact Da Nang Navbar (Scoped to `da-nang`; Zero Hanoi Impact)
- Replaces the 7-item Commerce anchor strip on Da Nang with an editorial **4-item Compact Navbar**:
  1. **다낭 탐방 / Khám phá** → `#discover`
  2. **추천 일정 / Lịch trình** → `#itinerary`
  3. **트래블 저널 / Blog** → `#journal` (dynamically hidden via `mountedSectionIds` when `#journal` preview articles are hidden in unflagged `PUBLIC` builds, guaranteeing zero dead anchors)
  4. **맞춤 상담 / Tư vấn** → `action: 'consultation'` (`isHighlight: true`), opening in-place consultation modal with `destinationId: 'da-nang'` while preserving `window.scrollY` and `Lenis` state.
- Removes the redundant `100% 프라이빗 투어 / Tour Riêng 100%` header pill badge and the duplicate right-side `나만의 여행 만들기 / Thiết kế chuyến đi` CTA button on Da Nang (`[data-destination="da-nang"]`), keeping Logo, Destination Name, `KO/VI` switcher, and Scroll Progress bar. Hanoi (`ha-noi`) keeps its 6-item editorial navbar and header CTA unchanged.

### 34.2 Expanded 13-Section Render Order on `/destinations/da-nang`
| # | DOM ID | Component | Role |
|---|---|---|---|
| `01` | `#hero` (`#hero-portal`) | `AirplanePortalScene` | Opening Portal Hero |
| `02` | `#discover` | `FlyThroughScene` | 3D Fly-Through Narrative *(Nav 1)* |
| `03` | `#accommodation` | `Accommodation3DScene` | 5-Star Villa & Resort Showcase |
| `04` | `#private-packages` | `DaNangPrivatePackages` | Commerce — Luxury Editorial Bento |
| `05` | `#attractions` | `Interactive3DMap` | Interactive 3D Landmark Atlas |
| `06` | `#daily-tours` | `DaNangDailyTours` | Commerce — Horizontal Experience Collection |
| `07` | `#culinary` | `CulinaryFilmScene` | Culinary Documentary Scene |
| `08` | `#vouchers` | `DaNangVouchers` | Commerce — Dining & Spa Lifestyle Split |
| `09` | `#itinerary` | `ItineraryStickyTimeline` | Curated Sticky Timeline *(Nav 2)* |
| `10` | `#essentials` | `DaNangEssentials` | Commerce — Compact Service Hub |
| `11` | `#journal` | `DaNangTravelJournal` | **NEW** — Korean-First Travel Magazine / Editorial *(Nav 3)* |
| `12` | `#stories` | `CustomerStories` | Verified Traveler Stories (`storiesData={[]}`, hidden until verified) |
| `13` | `#trip-builder` | `TripBuilderMorph` | Interactive Trip Builder Conversion |

### 34.3 Travel Journal Architecture & Production Safety (`DaNangTravelJournal`)
- **Existing Blog Audit:** Verified `apps/web/src/` has no standalone `/blog` route or reusable article CMS module (only Homepage `TravelReviews` customer review modals and `CinematicJournalStop` timeline steps).
- **Editorial Design:** Asymmetric **Travel Magazine Spread** (`1` Lead Feature Essay + `3` numbered Editorial Dispatches separated by fine hairlines, serif Korean/Vietnamese typography, reading-time metadata, and an in-place **Editorial Article Reader Dialog** with `data-lenis-prevent`, `Escape` close, focus trap, and `KO ↔ VI` state preservation — strictly distinct from all 4 Commerce layouts and creating zero fake `/blog/*` routes).
- **Zero Sample Leakage on Production:** All prototype editorial dispatches carry `publicationStatus: 'PREVIEW'` and `isSampleEditorial: true`, gated by `resolveDaNangCommerceVisibilityContext()`. Default production builds (`npm run build:web`) fail closed (`null`), exposing zero unapproved sample articles or fake reviews on production.

### 34.4 Future Consultation System Roadmap (Deferred Post-Task 06)
- **Task 07.1 — Shared Consultation System:** Generalize destination consultation draft/form architecture across all destinations (decoupling Hanoi-specific media/copy in `QuickConsultationForm` & `consultationModel`).
- **Task 07.2 — Dedicated `/consultation` Page:** Standalone full-page consultation experience.
- **Task 07.3 — Website-wide Consultation Integration:** Unified consultation entry points across Homepage, Destination Pages, Travel Journal, and Commerce.
- **Governance Gate:** Must evaluate architecture and coordinate with `ADMIN_LEAD` before modifying any backend API, `@superez/contracts`, or lead intake lifecycle. Live lead submission remains closed in Task 05.1.
