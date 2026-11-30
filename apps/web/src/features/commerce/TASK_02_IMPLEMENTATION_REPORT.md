# SUPER EZ TOUR — TASK 02 IMPLEMENTATION REPORT: SHARED COMMERCE FOUNDATION

- **Task ID:** `DA_NANG_CONTEXTUAL_COMMERCE_TASK_02`
- **Task Name:** Shared Commerce Foundation
- **Target Workspace:** `@superez/web` (`apps/web/`)
- **Authorized Directory:** `apps/web/src/features/commerce/`
- **Execution Mode:** `IMPLEMENTATION_AND_VERIFICATION` (`TASK_02_ONLY`)

---

## A. Executive Summary

- **Task ID:** `DA_NANG_CONTEXTUAL_COMMERCE_TASK_02`
- **Execution Date:** `2026-11-29`
- **Final Status:**
  - `TASK_02_COMPLETE`
  - `AWAITING_STAKEHOLDER_APPROVAL`
  - `TASK_03_NOT_STARTED`
- **Implementation Scope:**
  Implemented a minimal, deterministic, framework-independent Shared Commerce Foundation strictly confined to `apps/web/src/features/commerce/` with zero modifications to existing frontend components, routes, locales, styles, package manifests, lockfiles, backend services (`apps/api/**`), or shared contracts (`packages/contracts/**`).
- **Summary of Completed Modules (11 New Files in `apps/web/src/features/commerce/`):**
  1. `catalog/productSchema.js` — Normalized Product & Collection models, canonical enums (reusing `KNOWN_DESTINATIONS` from `@superez/contracts`), KO/VI structural parity checks, and deterministic catalog/pricing/option validators.
  2. `catalog/publicationPolicy.js` — Fail-closed visibility & commercial verification boundary (`PUBLIC` default; blocks all illustrative and unverified products from public commerce; rejects browser-derived preview flags).
  3. `catalog/catalogRepository.js` — Dataset-agnostic, deep-frozen read-only catalog and collection query interface enforcing publication policy on every lookup (`ID`, `slug`, `destination`, `category`, `collection`, `destination slot`) and explicitly excluding Customer Stories.
  4. `catalog/fixtures/daNangCatalog.fixtures.js` — Illustrative Da Nang prototype catalog (`16` products across `4` curated collections supporting future Da Nang Sections `04`, `06`, `08`, and `10`; all `dataSource: "FIXTURE"`, `isIllustrative: true`, `publicationStatus: "PREVIEW"`, zero fabricated reviews/ratings/discounts).
  5. `__fixtures__/crossDestination.fixtures.js` — Synthetic test-only fixtures for `ha-noi` and `phu-quoc` demonstrating cross-destination reusability and independent pricing rules without touching Hanoi runtime files.
  6. `pricing/priceCalculator.js` — Pure safe-integer KRW pricing engine supporting all five pricing models (`TIERED_PER_PERSON`, `PER_PERSON`, `PER_VEHICLE`, `PER_UNIT`, `QUOTE_ONLY`) without mutating inputs or emitting `CONFIRMED_PRICE`.
  7. `pricing/priceFormatter.js` — Pure Korean (`ko`) and Vietnamese (`vi`) KRW display formatter preventing `NaN원`, `undefined원`, `null KRW`, or `0원` fallbacks and performing zero currency conversion or pricing math.
  8. `booking/bookingModeResolver.js` — Runtime capability resolver separating business intent (`intendedBookingMode`) from runtime capability (`effectiveBookingMode`, `actionAvailability`), keeping Da Nang live submission disabled (`PREVIEW_ONLY`, `canSubmit: false`).
  9. `booking/productRoutingPolicy.js` — Fail-closed PDP routing guard returning `null` for `getProductDetailRoute(product)` until verified PDP routes exist in `App.jsx` (never trusting fixture route strings or redirecting to `/`).
  10. `commerceFoundation.test.js` — Native `node:test` verification suite (`26` test cases across schema, publication, pricing, formatting, booking, routing, cross-destination reusability, and pure Node architecture).
  11. `TASK_02_IMPLEMENTATION_REPORT.md` — Authoritative Task 02 implementation, verification, integrity, and Task 03 handoff report.

---

## B. Source Baseline

- **Actual Branch:** `main`
- **Actual HEAD:** `000f18b47e10ae14440be13c2006802852c79f48` (`000f18b implement lead management api, database migrations, and audit evidence reports`)
  - *Revalidation against Task 01 Audit:* During Task 01 (`19:19`), `HEAD` was `ccea808c8d7eee2f0712ac5d774b89c6ac088777` with uncommitted Task 03.3B Lead Management API files and a deleted root notebook. Prior to Task 02 start (`19:41`), an external backend remediation session committed Task 03.3B as `000f18b` and began concurrent work on **Task 03.3C — Admin Portal UI** in `apps/admin/`.
- **Initial Working-Tree State at Stage 02.A (`19:41`):**
  - Tracked modified files: `M package-lock.json` (pre-existing from Task 03.3C workspace setup).
  - Staged files (`git diff --cached --name-status`): Empty (`0` staged files).
  - Pre-existing untracked paths:
    - `TASK03_3C_ADMIN_PORTAL_FOCUSED_SOURCE_UI_ARCHITECTURE_AUDIT.md`
    - `apps/admin/`
    - `audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/`
    - `audit-evidence/task03.3c-admin-portal-implementation/`
    - `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md` (from Task 01; protected during Task 02)
    - `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_IMPLEMENTATION_PLAN_V2.md` (from Task 01; protected during Task 02)
  - Authorized directory check: `apps/web/src/features/commerce/` did not exist prior to Stage 02.B.
- **Protected-File Verification Method:**
  - Before writing any code, computed SHA-256 cryptographic digests of all `553` pre-existing workspace files (tracked, modified, and untracked—excluding `.git`, `node_modules`, `dist`, `.vite`, `.local*`) and stored the snapshot outside the repository in scratch storage (`task02-baseline.json`), combined with `git status --short`, `git diff --name-status`, `git diff --cached --name-status`, and `git ls-files --others --exclude-standard`.

---

## C. Architecture

### 1. Final Directory Tree

```text
apps/web/src/features/commerce/
├── __fixtures__/
│   └── crossDestination.fixtures.js
├── booking/
│   ├── bookingModeResolver.js
│   └── productRoutingPolicy.js
├── catalog/
│   ├── fixtures/
│   │   └── daNangCatalog.fixtures.js
│   ├── catalogRepository.js
│   ├── productSchema.js
│   └── publicationPolicy.js
├── pricing/
│   ├── priceCalculator.js
│   └── priceFormatter.js
├── commerceFoundation.test.js
└── TASK_02_IMPLEMENTATION_REPORT.md
```

### 2. Module Responsibilities

| Module | Single Responsibility |
|---|---|
| `catalog/productSchema.js` | Defines canonical commerce enums, normalized product/collection schemas, KO/VI parity checks, option-group validation, and model-specific pricing rule validation. |
| `catalog/publicationPolicy.js` | Enforces fail-closed visibility (`PUBLIC` vs authorized `INTERNAL_PREVIEW`), commercial verification checks, and illustrative-product blocking/downgrading. |
| `catalog/catalogRepository.js` | Provides an immutable, dataset-injected read-only query API over validated products and ordered ID-referenced collections, enforcing publication policy on every lookup. |
| `catalog/fixtures/daNangCatalog.fixtures.js` | Supplies illustrative (`PREVIEW`) Da Nang reference products (`16`) and curated section collections (`4`) aligned with Plan V2's approved 4 commerce layouts. |
| `__fixtures__/crossDestination.fixtures.js` | Supplies test-only synthetic products/collections for `ha-noi` and `phu-quoc` with distinct group bounds and vehicle/unit rules. Never imported by runtime code. |
| `pricing/priceCalculator.js` | Evaluates pure safe-integer KRW starting prices and selection estimates across all 5 pricing models without mutating inputs or emitting `CONFIRMED_PRICE`. |
| `pricing/priceFormatter.js` | Formats integer KRW amounts, starting prices, estimated totals, price bases, quote-required labels, and illustrative notices in `ko` and `vi`. |
| `booking/bookingModeResolver.js` | Resolves `intendedBookingMode`, `effectiveBookingMode`, `actionAvailability`, and boolean capability flags against destination/route/runtime capabilities. |
| `booking/productRoutingPolicy.js` | Enforces fail-closed PDP URL resolution (`null` until real PDP routes are registered and verified) while preserving canonical future path builders. |

### 3. Dependency Direction

```text
Future Destination Presentation (Task 03+ — NOT IMPLEMENTED IN TASK 02)
              │
              ▼
    catalog/catalogRepository.js ──► catalog/publicationPolicy.js
    booking/bookingModeResolver.js        │
    booking/productRoutingPolicy.js       ▼
    pricing/priceFormatter.js ◄─── pricing/priceCalculator.js
              │                           │
              └─────────────┬─────────────┘
                            ▼
                 catalog/productSchema.js
                            │
                            ▼
        @superez/contracts (KNOWN_DESTINATIONS, isValidCalendarDate)
```

Verified by automated test `A01`:
- Zero React, React Router, GSAP, Lenis, Three.js, MapLibre, or `lucide-react` imports.
- Zero imports from `features/destinations/**` or legacy root `src/**`.
- Zero browser globals (`window`, `document`, `localStorage`, `sessionStorage`, `navigator`) in runtime executable code.
- Zero runtime imports of `__fixtures__/crossDestination.fixtures.js`.
- Zero circular dependencies across the 8 runtime `.js` modules.

### 4. Exported Public Symbols & Functions

- **`catalog/productSchema.js`:**
  `CANONICAL_DESTINATIONS`, `PRODUCT_CATEGORIES`, `PRODUCT_SUBTYPES_BY_CATEGORY`, `PUBLICATION_STATUSES`, `DATA_SOURCES`, `INTENDED_BOOKING_MODES`, `PRICING_MODELS`, `PRICE_BASIS_TYPES`, `DURATION_TYPES`, `OPTION_GROUP_KINDS`, `OPTION_PRICE_EFFECT_TYPES`, `COLLECTION_LAYOUT_TYPES`, `SUPPORTED_LOCALES`, `validateLocalizedText()`, `validateLocalizedStringArray()`, `validateOptionGroups()`, `validatePricingConfig()`, `validateProduct()`, `validateCollection()`, `validateCatalog()`.
- **`catalog/publicationPolicy.js`:**
  `VISIBILITY_MODES`, `PUBLICATION_REASON_CODES`, `createInternalPreviewContext()`, `resolveVisibilityContext()`, `isCommerciallyVerified()`, `evaluateProductPublication()`, `isProductVisible()`.
- **`catalog/catalogRepository.js`:**
  `createCatalogRepository()` returning `{ getProductById, getProductBySlug, getProductsByDestination, getProductsByCategory, getProductsByCollection, getDestinationCollection }`.
- **`catalog/fixtures/daNangCatalog.fixtures.js`:**
  `DA_NANG_FIXTURE_PRODUCTS`, `DA_NANG_FIXTURE_COLLECTIONS`.
- **`pricing/priceCalculator.js`:**
  `CALCULATION_STATUS`, `PRICING_REASON_CODES`, `getProductStartingPrice()`, `calculateProductPrice()`.
- **`pricing/priceFormatter.js`:**
  `formatKrwAmount()`, `formatStartingPrice()`, `formatEstimatedTotal()`, `getEstimatedTotalLabel()`, `formatPriceBasis()`, `formatQuoteRequired()`, `formatIllustrativeNotice()`, `formatCalculationOutcome()`.
- **`booking/bookingModeResolver.js`:**
  `EFFECTIVE_BOOKING_MODES`, `ACTION_AVAILABILITY`, `BOOKING_REASON_CODES`, `DEFAULT_RUNTIME_CAPABILITIES`, `resolveBookingCapability()`.
- **`booking/productRoutingPolicy.js`:**
  `PROPOSED_CANONICAL_ROUTE_TEMPLATES`, `DEFAULT_ROUTING_CAPABILITIES`, `buildProposedCanonicalDetailPath()`, `getProductDetailRoute()`.

### 5. Architectural Conflict Resolutions & Controlled Deviations from Plan V2

Per Section 1 precedence (`Explicit Stakeholder Prompt > Protected Boundaries > Verified Source Code > Plan V2 > Audit`), four explicit adjustments over Plan V2 were applied and recorded:

1. **`CR-01` — Exclusion of Customer Stories from Catalog Repository:**
   Plan V2 (§23) proposed `catalogRepository.getVerifiedDestinationStories(destinationId)`. Per Stakeholder Prompt §4.8 and §10.5, Customer Stories is an independent domain and `getVerifiedDestinationStories()` was intentionally **not** implemented in `catalogRepository.js`.
2. **`CR-02` — Fail-Closed Internal Preview Authorization & Explicit Commercial Verification:**
   Plan V2 (§12.1) discussed build-time/env preview flags (`VITE_ENABLE_COMMERCE_PREVIEW`). Per Stakeholder Prompt §8.4 and §9.1–9.3, `publicationPolicy.js` defaults strictly to `PUBLIC`, rejects any context containing untrusted browser/env keys (`queryParam`, `urlHash`, `localStorage`, `sessionStorage`, `cookie`, `nodeEnv`), authorizes `INTERNAL_PREVIEW` only via explicit in-memory `createInternalPreviewContext()` token (`Symbol.for('superez.commerce.internalPreviewAuthorized')`), and requires explicit `commercialVerification: { isVerified: true, pricingReference, verifiedBy }` + `isIllustrative: false` before any `PUBLISHED` item can become visible.
3. **`CR-03` — Standardized KO/VI KRW Currency Suffixes:**
   Adopted Stakeholder Prompt §14 standardized formatting (`ko`: `890,000원`, `890,000원~`, `1인 기준`, `1대 기준`, `1매 기준`, `예상 총액`, `맞춤 견적 필요`; `vi`: `890.000 KRW`, `Từ 890.000 KRW`, `Giá / khách`, `Giá / xe`, `Giá / đơn vị`, `Tổng tạm tính`, `Cần báo giá riêng`), avoiding mixed Hangul `원` symbols inside Vietnamese copy.
4. **`CR-04` — Deferral of `components/`, `hooks/`, `adapters/` & Package Manifest Edits:**
   Plan V2 (§6.1) showed the full multi-task folder tree including `components/`, `hooks/`, and `adapters/`. Per Stakeholder Prompt §6.2, §7, and §19, those UI/adapter directories were **not** created in Task 02, and `apps/web/package.json` was **not** modified to append `commerceFoundation.test.js`.

---

## D. Product Model

### 1. Normalized Product Schema (`catalog/productSchema.js`)

Each product record conforms to a strict normalized structure:
- **Identity & Taxonomy:**
  - `id` (`^[a-z0-9]+(?:-[a-z0-9]+)*$`, unique across catalog)
  - `slug` (URL-safe kebab-case, unique across catalog)
  - `destinationId` (validated against `@superez/contracts` `KNOWN_DESTINATIONS`: `ha-noi`, `sa-pa`, `ha-long`, `ninh-binh`, `da-nang`, `hue`, `nha-trang`, `da-lat`, `ho-chi-minh`, `phu-quoc`)
  - `category` (`PRIVATE_PACKAGE | DAILY_TOUR | VOUCHER | TRAVEL_ESSENTIAL`)
  - `subtype` (strictly validated per category: `LUXURY_RESORT | FAMILY | GOLF | HONEYMOON` for `PRIVATE_PACKAGE`; `FULL_DAY | HALF_DAY | MORNING | CHECKOUT` for `DAILY_TOUR`; `DINING | WELLNESS` for `VOUCHER`; `AIRPORT_TRANSFER | ESIM | FAST_TRACK | TICKET | LOCAL_GUIDE` for `TRAVEL_ESSENTIAL`)
- **Publication & Verification Metadata:**
  - `publicationStatus` (`DRAFT | PREVIEW | PUBLISHED | UNAVAILABLE`)
  - `dataSource` (`FIXTURE | API`)
  - `isIllustrative` (`boolean`)
  - `commercialVerification` (`null` for fixtures; required `{ isVerified: true, pricingReference, verifiedBy }` when `publicationStatus === "PUBLISHED"`)
- **Booking & Routing Metadata:**
  - `intendedBookingMode` (`INSTANT_BOOKING | REQUEST_BOOKING | REQUEST_QUOTE | CONSULTATION`)
  - `detailRoute` (`null` or canonical path string—never trusted directly by routing policy)
- **Duration & Content:**
  - `duration` (`NIGHTS_DAYS | HOURS | FLEXIBLE | SINGLE_USE`, optional `consultationDurationKey`, localized `label: { ko, vi }`)
  - `title`, `subtitle`, `description` (`{ ko, vi }`)
  - `images` (non-empty array of `{ src, alt: { ko, vi } }`)
  - `highlights`, `included`, `excluded` (`{ ko: string[], vi: string[] }` with matching array lengths)
  - `voucherTerms` (required localized array for `VOUCHER` category; optional/null elsewhere)
  - `notices` (optional localized string array)
- **Options & Pricing:**
  - `optionGroups` (`SINGLE_SELECT | MULTI_ADDON`, localized labels, globally unique option IDs within product, typed `priceEffect`: `NONE | PER_PERSON_DELTA | FLAT_DELTA | REPLACE_UNIT_PRICE | MULTIPLIER`)
  - `pricingConfig` (validated per `model`)

### 2. Normalized Collection Schema

Collections store **ordered `productIds` references only** (embedded product objects are explicitly rejected with `EMBEDDED_PRODUCT_FORBIDDEN`):
- `id`, `destinationId`, `slotKey`, optional `category`, `layoutType` (`ASYMMETRIC_BENTO | HORIZONTAL_CAROUSEL | LIFESTYLE_SPLIT | COMPACT_SERVICE_HUB`), `title: { ko, vi }`, `subtitle: { ko, vi }`, `productIds: string[]`, and optional `presentation` (`eyebrow`, `featuredProductId`, `secondaryProductIds`, `filterSubtypes`).
- `validateCatalog({ products, collections })` checks cross-entity uniqueness (`id`, `slug`, `collection.id`, `destinationId::slotKey`) and verifies every `productIds`, `featuredProductId`, and `secondaryProductIds` reference exists and belongs to the same `destinationId`.

---

## E. Publication Policy

### 1. Enforced Visibility Matrix (`catalog/publicationPolicy.js`)

| Product State | `INTERNAL_PREVIEW` (Authorized via `createInternalPreviewContext()`) | `PUBLIC` (Default & Fail-Closed Fallback) |
|---|---|---|
| `DRAFT` | **Hidden** (`HIDDEN_DRAFT`) | **Hidden** (`HIDDEN_DRAFT`) |
| `PREVIEW` (`isIllustrative: false`) | **Visible** (`VISIBLE_AUTHORIZED_PREVIEW`) | **Hidden** (`HIDDEN_PREVIEW_IN_PUBLIC`) |
| `PREVIEW` (`isIllustrative: true`) | **Visible** with `requiresIllustrativeWarning: true` (unless `allowIllustrative: false`) | **Hidden** (`HIDDEN_ILLUSTRATIVE_IN_PUBLIC`) |
| `PUBLISHED` + Verified + `isIllustrative: false` | **Visible** (`VISIBLE_VERIFIED_PUBLISHED`) | **Visible** (`VISIBLE_VERIFIED_PUBLISHED`) |
| `PUBLISHED` + Unverified (`commercialVerification` missing/incomplete) | **Hidden** (`HIDDEN_UNVERIFIED_PUBLISHED`) | **Hidden** (`HIDDEN_UNVERIFIED_PUBLISHED`) |
| `PUBLISHED` + `isIllustrative: true` (Misconfigured) | Rejected by `validateProduct()`; downgraded to `PREVIEW` with warning | **Always Hidden** (`HIDDEN_ILLUSTRATIVE_IN_PUBLIC`) |
| `UNAVAILABLE` | **Hidden** (`HIDDEN_UNAVAILABLE`) | **Hidden** (`HIDDEN_UNAVAILABLE`) |

### 2. Internal Preview Security & Public Production Behavior

- Missing, malformed, forged plain-object (`{ mode: "INTERNAL_PREVIEW" }` without internal Symbol), or browser/env-tainted contexts (`queryParam`, `urlHash`, `localStorage`, `sessionStorage`, `cookie`, `nodeEnv`, etc.) fail closed to `PUBLIC`.
- In `PUBLIC` mode, `createCatalogRepository` returns `null` / `[]` across **all six** repository query methods for the entire Da Nang fixture catalog (`0` of `16` illustrative products exposed).
- **Documented Security Limitation:** `createInternalPreviewContext()` is an in-memory test/development helper, **not** an authentication mechanism. Server-authenticated preview sessions are out of scope for Task 02, and illustrative fixtures must never be wired into public production entry points without separate stakeholder authorization.

---

## F. Pricing Engine

### 1. Supported Pricing Models (`pricing/priceCalculator.js`)

1. **`TIERED_PER_PERSON`:** Data-driven `minAdults`, `maxAdults`, `quoteThresholdAdults`, contiguous `adultTiers`, optional `childPolicy` (`FLAT` or product-specific `HEIGHT_BANDS` with `FIXED` or `ADULT_UNIT_PRICE`), and product-configured `optionGroups`.
2. **`PER_PERSON`:** Data-driven `unitPrice`, `minGuests`, `maxGuests`, optional `childPolicy`, and allowed option deltas.
3. **`PER_VEHICLE`:** Driven by `vehicleOptionGroupId` (`REPLACE_UNIT_PRICE` + `maxPassengers`), `minVehicles..maxVehicles`, and optional direction multiplier (`MULTIPLIER`, e.g. one-way `1` vs round-trip `2`). Never inherits adult/child tour rules; returns `QUOTE_REQUIRED` (`VEHICLE_CAPACITY_EXCEEDED`) rather than silently adding extra vehicles when passenger count exceeds capacity.
4. **`PER_UNIT`:** Driven by fixed `unitPrice` or `unitOptionGroupId` (`REPLACE_UNIT_PRICE`) across `minQuantity..maxQuantity` (eSIMs, vouchers, tickets). Rejects tour-specific `adults`/`children` fields (`UNKNOWN_SELECTION_FIELD`).
5. **`QUOTE_ONLY`:** Always returns `status: "QUOTE_REQUIRED"`, `amount: null`, `reasonCode: "PRODUCT_QUOTE_ONLY"`.

### 2. Calculation Interfaces & Monetary Safety

- **Input:** `calculateProductPrice(product, selection)` where `selection` supports model-appropriate fields (`adults`, `children`, `childHeightsCm`, `passengers`, `vehicles`, `quantity`, `options`, `requestedDate`). Any caller-supplied price override field (`price`, `unitPrice`, `amount`, `total`, `discount`, `customPrice`, `overridePrice`, `currency`) is immediately rejected (`CALLER_PRICE_OVERRIDE_FORBIDDEN`).
- **Output:** Frozen structured result `{ status, currency: "KRW", pricingModel, basisType, basisGroupSize, unitAmount, amount, isIllustrative, breakdown, selectedOptionIds, reasonCode }`, where `status` is strictly one of:
  - `STARTING_PRICE` (from `getProductStartingPrice(product)`)
  - `ESTIMATED_PRICE`
  - `QUOTE_REQUIRED`
  - `INCOMPLETE_SELECTION`
  - `INVALID_SELECTION`
- **Monetary Invariants:** Every input, intermediate product (`checkedMultiply`), intermediate sum (`checkedAdd`), and output is verified via `Number.isSafeInteger()`. `NaN`, `Infinity`, floats, negative numbers, zero quantities, arithmetic overflows (`> Number.MAX_SAFE_INTEGER`), and non-positive final totals are deterministically rejected. `CONFIRMED_PRICE` is never emitted.

---

## G. Booking Resolver & Product Routing Policy

### 1. Booking Capability Resolver (`booking/bookingModeResolver.js`)

- Preserves `product.intendedBookingMode` (`INSTANT_BOOKING | REQUEST_BOOKING | REQUEST_QUOTE | CONSULTATION`) untouched while computing runtime `{ intendedBookingMode, effectiveBookingMode, actionAvailability, isDowngraded, isIllustrative, canSubmit, canCheckout, canPay, canReserveInventory, canIssueVoucher, reasonCode }`.
- **Current Verified System Restrictions (`DEFAULT_RUNTIME_CAPABILITIES`):**
  - `checkoutEnabled: false`, `paymentEnabled: false`, `liveInventoryEnabled: false`, `voucherIssuanceEnabled: false`, `instantBookingDestinations: []`, `requestBookingDestinations: []`, `liveConsultationDestinations: []`.
  - For visible Da Nang preview fixtures (e.g. an eSIM with `intendedBookingMode: "INSTANT_BOOKING"` in `INTERNAL_PREVIEW`): resolves to `{ intendedBookingMode: "INSTANT_BOOKING", effectiveBookingMode: "CONSULTATION", actionAvailability: "PREVIEW_ONLY", canSubmit: false }`.
  - For any hidden/illustrative product in `PUBLIC` mode or any `UNAVAILABLE` product: resolves to `{ effectiveBookingMode: null, actionAvailability: "UNAVAILABLE", canSubmit: false }`.
- **Future Extensibility:** Explicit `runtimeCapabilities` configuration keys allow future authorized backend tasks to enable live consultation, request booking, or instant booking per destination without rewriting domain logic, while still blocking any `isIllustrative: true` product from ever receiving `LIVE_ACTION_AVAILABLE`.

### 2. Fail-Closed Product Routing Policy (`booking/productRoutingPolicy.js`)

- Because `apps/web/src/App.jsx` currently registers zero PDP, listing, cart, or checkout routes, `DEFAULT_ROUTING_CAPABILITIES.pdpRoutesRegistered` is `false` and `getProductDetailRoute(product)` returns `null` for all products in both `PUBLIC` and `INTERNAL_PREVIEW` contexts.
- Injected `product.detailRoute` strings on fixtures are ignored; invalid/hidden products return `null`; homepage `'/'` is never returned as a fallback. `buildProposedCanonicalDetailPath(product)` preserves Plan V2's future URL patterns (`/private-packages/:slug`, `/daily-tours/:slug`, `/travel-services/:segment/:slug`) purely for future Task 04+ alignment.

---

## H. Cross-Destination Verification

Implemented synthetic test-only fixtures in `__fixtures__/crossDestination.fixtures.js` covering **`ha-noi`** and **`phu-quoc`** without modifying any Hanoi/Phu Quoc runtime files:
1. **`syn-hn-heritage-walk-2n3d` (`ha-noi`, `PRIVATE_PACKAGE`, `TIERED_PER_PERSON`):** Configured with solo-friendly `1..10` adult bounds (`1` adult = `780,000원`, `2..3` = `490,000원`, `4..6` = `410,000원`, `7..10` = `370,000원`, quote threshold `11+`) and `FLAT` child pricing (`190,000원`), proving the shared calculator does not hardcode Da Nang's `2..6` or `3..8` group ranges or height bands.
2. **`syn-hn-noibai-sedan-transfer` (`ha-noi`, `TRAVEL_ESSENTIAL`, `PER_VEHICLE`):** Configured for `1..2` vehicles (`Sedan` max 3 pax @ `24,000원`, `Minivan` max 8 pax @ `44,000원`), proving multi-vehicle support (`2` sedans for `5` passengers = `48,000원`) and strict rejection of tour-only `adults` selection fields.
3. **`syn-pq-sunset-dining-pass` (`phu-quoc`, `VOUCHER`, `PER_UNIT`):** Configured with fixed unit pricing (`45,000원`, `1..8` units), proving destination catalog isolation (`getProductsByDestination('da-nang' | 'ha-noi' | 'phu-quoc')`) and shared publication/booking behavior across multiple canonical destinations.

---

## I. Test Results

### 1. Verification Summary Table

| Verification | Command | Status | Evidence |
|---|---|---|---|
| **Commerce Foundation Unit & Architecture Suite** | `node --test apps/web/src/features/commerce/commerceFoundation.test.js` | **PASS** | `26` total / `26` passed / `0` failed / `0` skipped (`138.2ms`) covering §18.1–18.8 (`S01–S08`, `P01–P06`, `C01–C04`, `F01–F02`, `B01–B03`, `R01`, `X01`, `A01`) |
| **Commerce Node Coverage Measurement (Separate Metric)** | `node --test --experimental-test-coverage apps/web/src/features/commerce/commerceFoundation.test.js` | **PASS** | Actual Node v24 measured coverage across loaded modules: `82.01%` line, `67.66%` branch, `92.47%` function (`100%` function coverage on `productSchema`, `publicationPolicy`, `priceFormatter`, `bookingModeResolver`, `productRoutingPolicy`, and fixtures) |
| **Locale Parity Validation** | `npm run validate:locales` | **PASS** | Global UI (`ko.json` ↔ `vi.json`): `429` keys PASS; Da Nang (`da-nang/ko.json` ↔ `da-nang/vi.json`): `472` keys PASS |
| **Shared Contract Validation** | `npm run validate:contracts` | **PASS** | Verified `4` v1 contract artifacts in `packages/contracts/consultation/v1` -> PASS |
| **Frontend Workspace Regression Tests** | `npm run test --workspace @superez/web` | **PASS** | `39` total / `39` passed / `0` failed / `0` skipped (`consultationModel`, `consultationIntegration`, `destinations.localization`) |
| **Backend Non-DB Unit Regression Tests** | `npm run test --workspace @superez/api` | **PASS** | `13` total / `13` passed / `0` failed / `0` skipped (`disposable-target.test.ts`, `validation.test.ts`) |
| **API TypeScript Typecheck** | `npm run typecheck` | **PASS** | `tsc -p tsconfig.typecheck.json --noEmit` exited `0` with zero errors |
| **Frontend Production Build Regression** | `npm run build:web` | **PASS** | `vite build` transformed `1770` modules and built cleanly in `6.61s` *(regression check for existing app only; Task 02 Commerce modules are not yet wired into UI)* |
| **Git Whitespace & Conflict Marker Check** | `git diff --check` | **PASS** | Exited `0` with zero whitespace errors or conflict markers |
| **Backend PostgreSQL Integration Suites** | `npm run test:integration --workspace @superez/api` / `test:integration:leads` | **NOT_RUN** | Intentionally skipped per Task 02 §0 & §19 prohibition against PostgreSQL database cluster initialization or mutation |
| **Workspace Lint Script** | `npm run lint` | **NOT_RUN** | Script does not exist (`NOT_FOUND`) in root `package.json` or `apps/web/package.json` |

---

## J. File Change Matrix

All Task 02 changes are strictly new file creations inside `apps/web/src/features/commerce/`:

| File | Action | Responsibility | Verification |
|---|---|---|---|
| `apps/web/src/features/commerce/catalog/productSchema.js` | `CREATE` | Canonical enums, normalized Product/Collection models, KO/VI parity & pricing config validators | `S01–S08`, `P04`, `X01`, `A01` |
| `apps/web/src/features/commerce/catalog/publicationPolicy.js` | `CREATE` | Fail-closed `PUBLIC` / `INTERNAL_PREVIEW` visibility policy & commercial verification guard | `P01–P06`, `B01–B03`, `R01`, `A01` |
| `apps/web/src/features/commerce/catalog/catalogRepository.js` | `CREATE` | Immutable dataset-injected catalog & ordered collection query repository (excludes Customer Stories) | `S08`, `P04`, `P06`, `B03`, `X01`, `A01` |
| `apps/web/src/features/commerce/catalog/fixtures/daNangCatalog.fixtures.js` | `CREATE` | `16` illustrative Da Nang `PREVIEW` products and `4` curated section collections | `S01`, `P06`, `C01–C04`, `B01`, `R01`, `X01`, `A01` |
| `apps/web/src/features/commerce/__fixtures__/crossDestination.fixtures.js` | `CREATE` | Test-only synthetic `ha-noi` & `phu-quoc` products and collections proving cross-destination reuse | `B02`, `X01`, `A01` |
| `apps/web/src/features/commerce/pricing/priceCalculator.js` | `CREATE` | Pure safe-integer KRW pricing engine for all 5 pricing models without `CONFIRMED_PRICE` | `C01–C04`, `X01`, `A01` |
| `apps/web/src/features/commerce/pricing/priceFormatter.js` | `CREATE` | Pure `ko` / `vi` KRW formatter preventing `NaN원` / `0원` / `null KRW` fallbacks | `F01–F02`, `A01` |
| `apps/web/src/features/commerce/booking/bookingModeResolver.js` | `CREATE` | Separates `intendedBookingMode` from `effectiveBookingMode` & `actionAvailability` (`PREVIEW_ONLY` for Da Nang) | `B01–B03`, `X01`, `A01` |
| `apps/web/src/features/commerce/booking/productRoutingPolicy.js` | `CREATE` | Fail-closed PDP route resolver returning `null` until real PDP routes exist in `App.jsx` | `R01`, `A01` |
| `apps/web/src/features/commerce/commerceFoundation.test.js` | `CREATE` | `26` isolated `node:test` unit, cross-destination, and architecture boundary tests | `node --test` (`26/26 PASS`) |
| `apps/web/src/features/commerce/TASK_02_IMPLEMENTATION_REPORT.md` | `CREATE` | Authoritative Task 02 implementation, verification, integrity, and Task 03 handoff report | Final Integrity Gate |

---

## K. Repository Integrity

Verified after implementation by comparing current workspace SHA-256 file hashes against the Stage 02.A baseline (`553` files in `task02-baseline.json`) alongside `git status --short`, `git diff --name-status`, `git diff --cached --name-status`, and `git ls-files --others --exclude-standard`:

1. **Protected Paths Hash Verification (`PASS` — `0` Changes):**
   - `apps/api/**`: **100% unchanged** (`0` modified, `0` added, `0` deleted).
   - `packages/contracts/**`: **100% unchanged**.
   - `src/**` (legacy root duplicate directory): **100% unchanged** and never imported.
   - `docs/**` (including both Task 01 audit/plan documents in `docs/audits/`): **100% unchanged**.
   - `audit-evidence/task03.3a-*`, `audit-evidence/task03.3b-*`, `TASK03_3A_*`, `TASK03_3B_*`: **100% unchanged**.
   - `package.json`, `package-lock.json`, `apps/web/package.json`, `apps/api/package.json`: **100% unchanged** relative to the Stage 02.A baseline (`package-lock.json` retains its exact pre-existing SHA-256 hash).
   - Existing `apps/web/src/**` files (`App.jsx`, `context/**`, `locales/**`, `components/**`, `features/destinations/**`, `styles/**`, `services/**`, `data/**`): **100% unchanged**.
2. **Staged Changes Comparison (`PASS`):**
   - Before Stage 02.A: `0` staged files.
   - After Stage 02.F: `0` staged files (`git diff --cached --name-status` is empty).
3. **Concurrent External Task 03.3C Session Activity (Accurately Separated from Task 02 Delta):**
   - While Task 02 ran in `apps/web/src/features/commerce/`, the concurrent external **Task 03.3C — Admin Portal UI** session completed its own isolated untracked work inside `apps/admin/**`, `audit-evidence/task03.3c-admin-portal-ui-implementation/**` (superseding its earlier draft folder `audit-evidence/task03.3c-admin-portal-implementation/`), and `TASK03_3C_ADMIN_PORTAL_UI_IMPLEMENTATION_REPORT.md`. Task 02 did not read-modify, touch, stage, or interfere with any `apps/admin/` or `task03.3c` file.
4. **Task 02 Attributable Delta:**
   - Exactly **11 new files**, **100% inside `apps/web/src/features/commerce/`**.
   - **Unauthorized changes count attributable to Task 02:** `0`.
   - **Task 03.3B & Protected Baseline Result:** `INTEGRITY_GATE_PASSED`.

---

## L. Blockers and Limitations

Task 02 establishes the isolated frontend Commerce domain layer only. The following platform and operational limitations remain in effect and are **not** masked or simulated:

1. **No Live Da Nang Consultation Persistence:** Backend `/api/v1/leads` (`@superez/api`) remains gated exclusively to Hanoi synthetic/dev intake; Da Nang consultation remains a non-submitting preview flow (`actionAvailability: "PREVIEW_ONLY"`, `canSubmit: false`).
2. **No Verified Commercial Supplier Inventory or Pricing:** All `16` Da Nang fixture products carry `dataSource: "FIXTURE"`, `isIllustrative: true`, `publicationStatus: "PREVIEW"`, and `commercialVerification: null`. None are commercially operational or publicly visible.
3. **No Instant Booking, Cart, Checkout, Payment, or Voucher Issuance:** Zero order, inventory, payment gateway, or QR voucher systems exist in the repository; `bookingModeResolver.js` blocks `canCheckout`, `canPay`, `canReserveInventory`, and `canIssueVoucher` (`false`).
4. **No Active Product Detail Pages (PDP) or Category Listing Routes:** `App.jsx` was not modified and registers zero PDP routes; `getProductDetailRoute(product)` returns `null` in all default runtime states.
5. **No Server-Authenticated Internal Preview Infrastructure:** `createInternalPreviewContext()` is an explicit in-memory test/development helper, not user authentication. Wiring preview fixtures into any browser surface requires explicit future Task 03+ authorization controls.
6. **No UI Integration in Task 02:** Zero React components, hooks, CSS modules, or Da Nang scene integrations were built in Task 02. Passing `npm run build:web` confirms zero regressions in the existing web app, not future Commerce UI bundle integration.
7. **Unexecuted Checks:** PostgreSQL integration tests (`npm run test:integration`, `npm run test:integration:leads`) were intentionally `NOT_RUN` per database non-mutation rules; `npm run lint` was `NOT_RUN` because no lint script exists in `package.json`.
8. **Plan V2 Deviations:** Recorded transparently in Section C.5 (`CR-01` through `CR-04`).
9. **Unresolved Blockers:** None within Task 02's authorized scope.

---

## M. Task 03 Handoff (Documentation Only — Task 03 Not Started)

### 1. Available Commerce Foundation APIs for Future Tasks

- **Catalog & Collections (`catalog/catalogRepository.js`):**
  Instantiate via `createCatalogRepository({ products, collections })` and query with `getDestinationCollection(destinationId, slotKey, visibilityContext)`, `getProductsByCollection(collectionId, visibilityContext)`, `getProductsByCategory(destinationId, category, visibilityContext)`, `getProductsByDestination(destinationId, visibilityContext)`, `getProductById(id, visibilityContext)`, and `getProductBySlug(slug, visibilityContext)`.
- **Curated Da Nang Fixture Collections (`catalog/fixtures/daNangCatalog.fixtures.js`):**
  - `slotKey: "privatePackages"` (`dn-col-private-packages`, layout `ASYMMETRIC_BENTO`, `4` products) -> Future Section 04
  - `slotKey: "dailyTours"` (`dn-col-daily-tours`, layout `HORIZONTAL_CAROUSEL`, `5` products across `FULL_DAY`, `HALF_DAY`, `MORNING`, `CHECKOUT`) -> Future Section 06
  - `slotKey: "vouchers"` (`dn-col-vouchers`, layout `LIFESTYLE_SPLIT`, `2` products across `DINING`, `WELLNESS`) -> Future Section 08
  - `slotKey: "essentials"` (`dn-col-essentials`, layout `COMPACT_SERVICE_HUB`, `5` products across `AIRPORT_TRANSFER`, `ESIM`, `FAST_TRACK`, `TICKET`, `LOCAL_GUIDE`) -> Future Section 10
- **Pricing & Formatting (`pricing/priceCalculator.js`, `pricing/priceFormatter.js`):**
  UI components must never compute arithmetic inline. Call `getProductStartingPrice(product)` for cards and `calculateProductPrice(product, selection)` for interactive drawers, then pass the structured outcome into `formatCalculationOutcome(outcome, locale)` (or `formatStartingPrice` / `formatEstimatedTotal` / `formatPriceBasis`).
- **Booking & Routing Guards (`booking/bookingModeResolver.js`, `booking/productRoutingPolicy.js`):**
  Always resolve CTAs via `resolveBookingCapability(product, { visibilityContext, entryRoute })` and render PDP links **only** when `getProductDetailRoute(product, { visibilityContext }) !== null`.

### 2. Mandatory Restrictions Task 03 Must Preserve

- Never import illustrative fixtures into a public production render path without enforcing `publicationPolicy` (`PUBLIC` mode must render zero illustrative commerce sections cleanly without empty-shell layout breakage).
- Never authorize `INTERNAL_PREVIEW` from public URL query parameters, hashes, `localStorage`, `sessionStorage`, or untrusted cookies.
- Keep Customer Stories (`Section 11`) completely separate from `catalogRepository` and free of fabricated reviews.
- Preserve all four approved editorial section layouts (`Asymmetric Bento`, `Horizontal Experience Collection`, `Local Lifestyle Split`, `Compact Service Hub`) rather than collapsing them into uniform 4-card grids.
- Never display fake payment, checkout, instant confirmation, or live Da Nang lead submission states while `canSubmit === false`.
