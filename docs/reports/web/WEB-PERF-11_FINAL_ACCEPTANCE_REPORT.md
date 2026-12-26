# WEB-PERF-11-FINAL — ACCEPTANCE CLOSURE REPORT

**Status:** `WEB_PERF_PROGRAM_CLOSED_IN_VERIFIED_SCOPE`  
**Next Task:** `WEB-PQ-05_READY_FOR_DESIGN_BRIEF` (Phú Quốc SC05 — Island Wonders; awaiting Product Owner UI/UX Design Brief)  
**Date:** 2026-12-19  
**Owner:** `WEB_AGENT` (Customer Web, Admin Portal, Performance Architecture & Governance)  
**Scope:** Official program closure for `WEB-PERF-06` → `WEB-PERF-11` (`EF-01`..`EF-57`) per Product Owner decision. No `WEB-PERF-12`, no source-code changes during closure, no redesign, no Backend/API/Database edits, no Production deploy.

---

## 1. Strict Classification Legend (Honest Evidence Separation)

| Label | Meaning |
|---|---|
| **`VERIFIED`** | Executed and observed live on production builds (`apps/web/dist`, `apps/admin/dist`) or Disposable PostgreSQL `55432` E2E with recorded metrics/screenshots. |
| **`OWNER APPROVED`** | Explicitly approved by Product Owner in prior stages (`WEB-PERF-07`, `WEB-PERF-08`, `WEB-PERF-09`, `WEB-PERF-10` in tested scope; `EF-04` & `EF-17` correction brief). |
| **`NOT TESTED`** | Physical hardware or runtime surfaces unavailable on this workstation — never claimed as passed. |
| **`KNOWN LIMITATION`** | Verified architectural or environment boundary documented transparently without workarounds or bypasses. |

> **Official Product Owner Closure Decision (2026-12-19):**
> - **Approved (`OWNER APPROVED`):** Responsive equivalence for `EF-02` (`Header` / `MegaMenu`), `EF-03` (`DestinationHeader`), and `EF-41` (`TripBuilderMorph`) — existing responsive layouts retained without change.
> - **Accepted in Verified Scope (`OWNER APPROVED`):** `EF-04` (`FloatingActions` mobile mascot speech bubble) and `EF-17` (`PremiumServices` mobile vertical step connector).
> - **Program Closed in Verified Scope:** `WEB-PERF-06` → `WEB-PERF-11` officially closed (`WEB_PERF_PROGRAM_CLOSED_IN_VERIFIED_SCOPE`). No `WEB-PERF-12` opened.
> - **Honest Boundaries Retained:** `EF-55` remains **`PARTIAL (KNOWN LIMITATION)`** (`4/5` active Admin Preview Wrappers verified; `1/5` legacy Catalog Preview logged to **Admin Functional Backlog** — not declared absolute FULL). Physical devices (iPhone/iPad Safari, Android Chrome, physical 4K/Ultrawide monitors) remain **`NOT TESTED`**.

---

## 2. Final Official Effect Parity Matrix (`EF-01`..`EF-57`)

Baseline from `WEB-PERF-11`: `49 FULL`, `5 PARTIAL`, `0 DISABLED`, `0 STATIC`, `0 BROKEN`, `3 NOT TESTED` (`89/89` tests).

### Final Closure Totals (Distinguishing `VERIFIED` vs `OWNER APPROVED` vs `KNOWN LIMITATION`)

| Category | Count | Share | Groups / Basis |
|---|---:|---:|---|
| **`VERIFIED FULL`** | **53** | **93.0%** | `49` baseline + `EF-04` (`VERIFIED` & `OWNER APPROVED`) + `EF-17` (`VERIFIED` & `OWNER APPROVED`) + `EF-54` (`VERIFIED`) + `EF-57` (`VERIFIED`) |
| **`OWNER APPROVED FULL` (Responsive Equivalence)** | **3** | **5.3%** | `EF-02` (Header/MegaMenu), `EF-03` (DestinationHeader), `EF-41` (TripBuilderMorph) — existing responsive layouts kept |
| **Combined `FULL` (`VERIFIED` + `OWNER APPROVED`)** | **56** | **98.2%** | `53 + 3 = 56` |
| **`PARTIAL` (`KNOWN LIMITATION` → Admin Functional Backlog)** | **1** | **1.8%** | `EF-55`: `4/5` active Admin Preview Wrappers `VERIFIED FULL` (`accommodation`, `daily-tours`, `golf`, `private-tour`); `1/5` legacy `/marketplace/admin-preview/catalog/:productId` fails closed (`admin_approved_draft_preview` view absent in migrations `001–044`) — not declared absolute FULL until formally retired or provisioned |
| **`DISABLED`** | **0** | **0.0%** | None |
| **`STATIC`** | **0** | **0.0%** | None (`prefers-reduced-motion` static mode is intentional accessibility compliance) |
| **`BROKEN`** | **0** | **0.0%** | None |
| **`NOT TESTED` (Effect Groups)** | **0** | **0.0%** | All 57 effect groups exercised in lab/disposable E2E; **physical hardware devices remain `NOT TESTED`** (see Section 7) |
| **Total Canonical Groups** | **57** | **100.0%** | `53 + 3 + 1 + 0 + 0 + 0 + 0 = 57` |

### Program Closure Verification Summary

| Verification Dimension | Result | Classification |
|---|---|---|
| Automated Tests (`test:perf` 35 + `@superez/web` 39 + `@superez/admin` 19) | **`93 / 93 PASS`** | `VERIFIED` |
| Production Builds (`VITE_MARKETPLACE_ENABLED=false`, `true`, `@superez/admin`) | **`3 / 3 PASS`** | `VERIFIED` |
| Responsive Viewport Matrix (`12` Desktop/Ultrawide + `20` Mobile/Tablet) | **`32 / 32 PASS`** (`0` overflowX) | `VERIFIED` |
| Long-Session Production Soak Test (`97` cycles, `577` navigations) | **`30.22 min PASS`** (`ΔNodes = 0`, `ΔListeners = 0`, `0` orphan pin, `0` pageerror) | `VERIFIED` |
| Live WebGL → Canvas 2D Failover Recovery (Soak + Cross-Browser) | **`49 / 49 PASS`** (Chrome soak) + Firefox 144 & WebKit 26 PASS | `VERIFIED` |
| Cross-Browser Desktop Engines | Chrome `159`, Edge `159`, Firefox `144.0.2`, Playwright WebKit `26.0` | `VERIFIED` |
| Responsive Equivalence (`EF-02`, `EF-03`, `EF-41`) & Minor Fixes (`EF-04`, `EF-17`) | Accepted by Product Owner | `OWNER APPROVED` |
| `EF-55` Legacy Catalog Preview (`/marketplace/admin-preview/catalog/:productId`) | `4/5` active wrappers PASS; `1/5` legacy view logged to Admin Functional Backlog | `KNOWN LIMITATION` |
| Physical Hardware Devices (iPhone/iPad Safari, Android Chrome, Physical 4K/Ultrawide) | Requires Product Owner physical spot-check (Section 10) | `NOT TESTED` |

---

## 3. Responsive Layout Equivalence (`EF-02`, `EF-03`, `EF-41`) — `OWNER APPROVED`

Approved by Product Owner on 2026-12-19. Existing responsive layouts are retained without forcing desktop layout onto mobile viewports:

| Group | Component | Desktop Behavior | Mobile Responsive Equivalent | Evidence (Outside Repo) | Final Status |
|---|---|---|---|---|---|
| **`EF-02`** | `Header` / `MegaMenu` | Horizontal top navbar + hover/focus dropdown mega-menu | Slide-in drawer navigation + expandable accordion groups, full KO/VI & search | `perf11-ef02-04-desktop.png`, `perf11-ef02-04-mobile.png` | **`OWNER APPROVED FULL` (Responsive Equivalence)** |
| **`EF-03`** | `DestinationHeader` | Sticky multi-link destination anchor bar | Compact horizontal scrollable anchor pills + back-to-home, zero overflow | Verified across 32 viewports (`0` overflowX) | **`OWNER APPROVED FULL` (Responsive Equivalence)** |
| **`EF-41`** | `TripBuilderMorph` | Floating desktop Trip Builder morph bar | Compact mobile bottom action bar + sheet transition preserving all selections | `perf11-ef41-mobile.png` | **`OWNER APPROVED FULL` (Responsive Equivalence)** |

---

## 4. Two Approved Minor Responsive Corrections (`EF-04` & `EF-17`) — `VERIFIED FULL`

### 4.1 `EF-04` — `FloatingActions` (Mobile Mascot Speech Bubble Restored)

- **Files Updated:**
  - [FloatingActions.jsx](../../../apps/web/src/components/layout/FloatingActions/FloatingActions.jsx)
  - [FloatingActions.css](../../../apps/web/src/components/layout/FloatingActions/FloatingActions.css)
  - Permanent regression lock added in [performanceGovernance.test.js](../../../apps/web/src/core/performance/performanceGovernance.test.js) (`GOV-11`).
- **Implementation Summary:**
  - Removed `.seza-speech-bubble { display: none; }` inside `@media (max-width: 640px)` and replaced it with a compact non-blocking speech pill (`max-width: min(210px, calc(100vw - 92px))`, `font-size: 0.76rem`, `touch-action: pan-y`) using dedicated `@keyframes sezaBubbleFadeIn` that preserves vertical centering (`translateY(-50%)`).
  - Preserved official Mascot artwork, position, smart left/right flip, drag-and-drop, and exact KO/VI copy (`여행에 도움이 필요하신가요?` / VI equivalent).
  - Compact mobile lifecycle: appears gently after `2.2s`, auto-collapses cleanly after `5.0s` (measured `4,523 ms` live) and sets `bubbleDismissed = true` so it never repeats or annoys.
  - Added `.seza-speech-bubble` to `@media (prefers-reduced-motion: reduce)`.
- **Live Chrome Verification (`390×844` Touch Mobile + `1440×900` Desktop):**
  - Mobile visible state: `display: flex`, `198×36 px` at `left: 112..310` cleanly beside Mascot (`318..376`), `inViewport: true`, `touchAction: pan-y`, `overflowX: 0`.
  - Auto-collapse verified: detached cleanly after `4,523 ms`.
  - Single-tap verified: 1 tap on `.seza-mascot-trigger` immediately opens `.seza-support-panel` (`panelOpen: true`, zero double-tap).
  - `prefers-reduced-motion: reduce`: `animationName: "none"`.
  - Desktop `1440×900`: unchanged (`display: flex`, `width: 223px`), `0` page errors.
  - Visual evidence (outside repo): `perf11-final-ef04-mobile.png`.

### 4.2 `EF-17` — `PremiumServices` (Mobile Vertical Connecting Line Restored)

- **Files Updated:**
  - [PremiumServices.css](../../../apps/web/src/pages/Home/sections/PremiumServices/PremiumServices.css)
  - Permanent regression lock added in [performanceGovernance.test.js](../../../apps/web/src/core/performance/performanceGovernance.test.js) (`GOV-11`).
- **Implementation Summary:**
  - Replaced `.how-it-works-steps::before { display: none; }` at `@media (max-width: 768px)` with a centered vertical dashed connector (`border-left: 1.5px dashed #C7D8EA`, `transform: translateX(-50%) scaleY(var(--line-scale, 1))`, `transform-origin: top center`), driven directly by the existing GSAP ScrollTrigger `--line-scale` animation in [Home.jsx](../../../apps/web/src/pages/Home/Home.jsx).
  - Masked the connector cleanly behind `.how-step-item` (`background-color: var(--home-bg, #FFFFFF)`) with `gap: 36px` so crisp vertical dashed segments connect `01 → 02` and `02 → 03` without crossing readable text and with zero section redesign.
- **Live Chrome Verification (`390×844` Mobile + `1440×900` Desktop):**
  - Mobile: `beforeDisplay: "block"`, `borderLeftStyle: "dashed"`, `borderLeftColor: rgb(199, 216, 234)` (`#C7D8EA`), `borderTopStyle: "none"`, `beforeHeight: "494.5px"`, `--line-scale: 1`, `overflowX: 0`, `0` errors.
  - Desktop: horizontal dashed line (`borderTopStyle: "dashed"`, `borderLeftStyle: "none"`, 3-column `440px` grid) completely untouched.
  - Visual evidence (outside repo): `perf11-final-ef17-mobile.png`, `perf11-final-ef17-desktop.png`.

---

## 5. Authenticated Route Runtime E2E (`EF-54`, `EF-55`, `EF-57`) — `VERIFIED`

- **Environment & Isolation Guarantee:**
  - Ephemeral Docker `postgres:17-bookworm` container (`superez-perf11-e2e-pg`) bound strictly to `127.0.0.1:55432` (`/superez_lead_test`), zero host disk bind mounts, zero access to canonical DB, Historical Local DB (`55431`), or live `superez-local-shared-api` (`3443`).
  - All **44 SQL migrations** (`001`..`044`) + `customer-runtime-grants.sql` applied cleanly.
  - Real Fastify API (`buildApp`) served behind local HTTPS `https://localhost:3444` using existing local TLS cert; **zero auth/RBAC bypasses**; synthetic `@example.test` accounts only (`perf11-customer@example.test`, `perf11-admin@example.test`, `perf11-staff-*@example.test`).
  - **Post-test Cleanup Confirmed:** `docker rm -f superez-perf11-e2e-pg` executed; `docker ps` verified only `superez-local-shared-api 127.0.0.1:3443->3443/tcp` running; temporary media directory removed.

### 5.1 `EF-54` — Signed-In Customer Account (`VERIFIED FULL`)

- Unauthenticated `GET /api/v1/customer/session` failed closed (`HTTP 401`).
- Real `POST /api/v1/customer/register` / `login` issued HttpOnly Secure `__Host-superez-customer` cookie.
- Verified `/account` (header badge `PS 계정`, profile form populated with `Perf11 Synthetic Customer` & `perf11-customer@example.test`) and `/account/requests` on Desktop `1440×900` & Mobile `390×844`: `overflowX: 0`, `pageErrors: 0`.
- Visual evidence (outside repo): `perf11-final-ef54-account.png`.

### 5.2 `EF-55` — Admin Preview Wrappers (`PARTIAL — KNOWN LIMITATION → Admin Functional Backlog`)

- Unauthenticated Admin Preview API failed closed (`401`/`404`).
- Signed in as synthetic `ADMIN` via real `/admin/login` form (CSRF + `sez_admin_local` HttpOnly Secure cookie) and tested all 5 routes on Desktop `1440×900` & Mobile `390×844`:

| Wrapper Route | Seeded Source | Desktop `h1` / Render | Desktop `overflowX` | Mobile `overflowX` | Result |
|---|---|---|---:|---:|---|
| `/marketplace/admin-preview/accommodation/:id` | Real Admin API draft | `다낭 리조트 E2E` (`926` chars) | `0` | `0` | **VERIFIED PASS** |
| `/marketplace/admin-preview/daily-tours/:id` | `saveDaily(dailyFixture())` | `테스트 일정` (`470` chars) | `0` | `0` | **VERIFIED PASS** |
| `/marketplace/admin-preview/golf/:id` | `saveGolf(...)` | `Sân Golf Đà Nẵng Kiểm Thử` (`259` chars) | `0` | `0` | **VERIFIED PASS** |
| `/marketplace/admin-preview/:id` (Private Tour) | Real Admin API draft | `다낭 프라이빗 투어 E2E` (`261` chars) | `0` | `0` | **VERIFIED PASS** |
| `/marketplace/admin-preview/catalog/:id` | Legacy `admin_approved_draft_preview` | Guarded fallback (`24` chars, `0` errors) | `0` | `0` | **KNOWN LIMITATION** (view absent in migrations 001–044) |

- Visual evidence (outside repo): `perf11-final-ef55-preview.png`.

### 5.3 `EF-57` — All 26 Authenticated Admin Portal Routes + RBAC (`VERIFIED FULL`)

- Unauthenticated `/admin/dashboard` redirected cleanly to `/admin/login`.
- Signed in as synthetic `ADMIN` and verified all **26 Admin routes**:
  - `/admin/login`, `/admin/change-password`, `/admin/dashboard`, `/admin/leads`, `/admin/leads/:leadId`, `/admin/customers`, `/admin/customers/:customerId`, `/admin/notifications`, `/admin/employees`, `/admin/account`, `/admin/settings/currency`, `/admin/products/prices`, `/admin/products`, `/admin/products/private-tours`, `/admin/products/private-tours/new`, `/admin/products/accommodation/:id/preview`, `/admin/products/private-tours/:id`, **`/admin/media` (Media Library)**, `/admin/blog`, `/admin/blog/new`, `/admin/blog/:articleId`, `/admin/suppliers`, `/admin/destinations`, `/admin/website`, `/admin/reports`, `/admin/forbidden`.
  - Every route rendered Admin Shell (`hasShell: true`), `overflowX: 0`, `pageErrors: 0`.
- **Real RBAC Enforcement Verified:** Provisioned synthetic `CONSULTANT` (`POST /api/v1/admin/employees`, `HTTP 201`) → signed in → forced `/admin/change-password` → completed password change → navigated to Admin-only `/admin/employees` → automatically redirected to **`/admin/forbidden`**.
- Visual evidence (outside repo): `perf11-final-ef57-admin-dashboard.png`, `perf11-final-ef57-admin-media.png`.

---

## 6. Real 30-Minute Continuous Production Soak Test — `VERIFIED PASS`

Executed continuously on an immutable snapshot of the verified production build (`apps/web/dist`) in real Chrome (`--js-flags=--expose-gc --enable-precise-memory-info`) with CDP `Performance.getMetrics` and `HeapProfiler.collectGarbage`. **Zero shortening, zero simulation.**

- **Workload Executed (`05:15:28Z → 05:45:45Z`, `30.22 min` active soak / `31m 17s` wall-clock):**
  - **`97`** full route cycles · **`577`** route navigations (`/`, `/destinations/da-nang`, `/destinations/phu-quoc`, `/destinations/ha-noi`, `/marketplace`, `/marketplace/products/da-nang-premium-private-4d3n`)
  - **`192`** Browser Back/Forward operations · **`288`** viewport resizes (`1440×900 ↔ 390×844 ↔ 1024×768`)
  - **`96`** background/foreground `visibilitychange` toggles · **`97`** Hybrid Mouse↔Touch pointer switches
  - **`49 / 49 (100%)`** live WebGL `webglcontextlost` → Hero Canvas 2D failover recoveries
  - **`0`** uncaught JavaScript `pageerror` exceptions (`589` expected unauthenticated `/api/v1/customer/session` `401` responses + `50` capped local proxy `404/422` resource status logs)

### Checkpoint Telemetry Table (`T00` → `T_FINAL_30MIN`)

| Checkpoint | Elapsed (min) | Cycles | Heap Before GC (MB) | Heap After GC (MB) | CDP Nodes | CDP Listeners | Orphan `.pin-spacer` | Active rAF | Frame P50 / P95 / P99 (ms) | Failover Pass | Page Errors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|
| `T00_BASELINE` | `0.00` | `0` | `5.55` | `5.41` | `1,113` | `480` | `0` | `2` | `16.7 / 17.1 / 17.3` | `0/0` | `0` |
| `T01_CHECKPOINT` | `3.01` | `10` | `20.71` | `6.17` | `606` | `408` | `0` | `2` | `16.7 / 16.8 / 16.8` | `5/5` | `0` |
| `T02_CHECKPOINT` | `6.08` | `19` | `13.34` | `6.19` | `606` | `408` | `0` | `2` | `16.7 / 17.0 / 17.1` | `10/10` | `0` |
| `T03_CHECKPOINT` | `9.15` | `29` | `24.84` | `6.31` | `1,113` | `480` | `0` | `2` | `16.7 / 16.8 / 16.8` | `15/15` | `0` |
| `T04_CHECKPOINT` | `12.25` | `39` | `15.21` | `6.46` | `1,116` | `483` | `0` | `2` | `16.7 / 16.8 / 17.5` | `20/20` | `0` |
| `T05_CHECKPOINT` | `15.34` | `49` | `15.17` | `6.45` | `1,116` | `483` | `0` | `2` | `16.7 / 17.0 / 17.1` | `25/25` | `0` |
| `T06_CHECKPOINT` | `18.41` | `59` | `13.66` | `6.41` | `1,113` | `480` | `0` | `2` | `16.7 / 17.0 / 17.3` | `30/30` | `0` |
| `T07_CHECKPOINT` | `21.52` | `70` | `22.19` | `6.46` | `1,113` | `480` | `0` | `2` | `16.6 / 17.1 / 17.1` | `35/35` | `0` |
| `T08_CHECKPOINT` | `24.61` | `79` | `26.61` | `6.14` | `606` | `408` | `0` | `2` | `16.7 / 17.0 / 17.1` | `40/40` | `0` |
| `T09_CHECKPOINT` | `27.68` | `89` | `12.86` | `6.36` | `606` | `408` | `0` | `2` | `16.7 / 16.9 / 17.3` | `45/45` | `0` |
| **`T_FINAL_30MIN`** | **`30.22`** | **`97`** | **`24.12`** | **`6.44`** | **`1,113`** | **`480`** | **`0`** | **`2`** | **`16.7 / 17.0 / 17.2`** | **`49/49`** | **`0`** |

- **Stability Verdict (`VERIFIED`):**
  - Post-GC Heap plateaued firmly inside `6.14–6.46 MB` from Minute 3 through Minute 30.22 (`Δ T01 → T_FINAL = +0.27 MB`, `Δ T00 → T_FINAL = +1.03 MB` after `577` navigations & `49` WebGL failovers — zero runaway leak).
  - Net CDP DOM Nodes delta: **`0`** (`1,113 → 1,113`).
  - Net CDP Event Listeners delta: **`0`** (`480 → 480`).
  - Orphan `.pin-spacer`: **`0`** across every checkpoint.
  - Resting Frame Time locked at `~60 FPS` (`P50 16.7 ms`, `P99 16.8–17.5 ms`) across the entire 30.22 minutes; cumulative route-load Long Tasks totaled `2,297` across `577` full loads (`~3.98` per navigation during initial route mount/scroll).

---

## 7. Cross-Browser Engine Verification — `VERIFIED` (Desktop Engines Only)

Tested on all 5 representative routes (`/`, `/destinations/da-nang`, `/destinations/phu-quoc`, `/marketplace`, `/marketplace/products/da-nang-premium-private-4d3n`), Mobile `390×844` layout, scroll/pins, and WebGL-absent Hero Canvas 2D failover:

| Browser / Engine | Version | Status | Representative Routes | WebGL-Absent Canvas 2D Failover | Mobile `390×844` | Page Errors |
|---|---|---|---|---|---|---:|
| **Windows Chrome (Blink)** | `159.0.8154.108` | `VERIFIED` | All PASS + 30.22m soak | `49/49` live recovery (`[data-renderer="canvas2d"]`) | `0` overflowX, pins active | `0` |
| **Windows Edge (Blink)** | `159.0.4402.55` | `VERIFIED` *(WEB-PERF-11)* | Cold Start + Restart PASS | Live recovery `59.0 ms` | Verified | `0` |
| **Playwright Firefox (Gecko)** | `144.0.2` | `VERIFIED` | 5/5 PASS (`midPins: 1`, `overflowX: 0`) | `heroCanvases: 1`, `data-renderer="canvas2d"`, `isActive: true` | `0` overflowX, Da Nang `pins: 1` | `0` |
| **Playwright WebKit (Desktop)** | `26.0` | `VERIFIED` *(Engine Only)* | 5/5 PASS (`midPins: 1`, `overflowX <= 0`) | `heroCanvases: 1`, `data-renderer="canvas2d"`, `isActive: true` | `overflowX <= 0`, Da Nang `pins: 1` | `0` |
| **Physical iPhone / iPad Safari** | — | **`NOT TESTED`** | Playwright WebKit ≠ real iOS Safari | — | — | — |
| **Physical Android Chrome** | — | **`NOT TESTED`** | Requires physical device | — | — | — |
| **Physical 4K / Super Ultrawide Monitor** | — | **`NOT TESTED`** | Tested via Chromium viewport emulation only | — | — | — |

---

## 8. Known Limitations & Transparent Notes (`KNOWN LIMITATION`)

1. **Legacy Admin Catalog Preview SQL View (`EF-55` 5th route):** `/marketplace/admin-preview/catalog/:productId` calls `/api/v1/admin/catalog/preview/products/:productId` backed by `superez_catalog.admin_approved_draft_preview`, which is not provisioned in migrations `001`..`044`. The route fails closed cleanly with zero console/page errors and zero overflow; all 4 active product preview wrappers (`accommodation`, `daily-tours`, `golf`, `private-tour`) rendered live draft data end-to-end.
2. **Physical Devices Remain `NOT TESTED`:** Real iPhone/iPad Safari (iOS touch inertia, dynamic address bar, WebGL thermal throttling), physical Android Chrome, and native 4K/Ultrawide hardware monitors have not been physically tested on this workstation; Product Owner testing checklist is provided in Section 10.
3. **Local Gateway Loopback Security Boundary:** `./scripts/local/start-development.ps1` binds `superez-local-shared-api` strictly to `127.0.0.1:3443` with a `localhost`-scoped local TLS certificate. This is an intentional security boundary protecting Admin/API and is not modified.

---

## 9. Permanent Governance & Build/Test Verification (`VERIFIED`)

- **Permanent Guardrails (`GOV-01`..`GOV-12`):** All 12 governance assertions active in [performanceGovernance.test.js](../../../apps/web/src/core/performance/performanceGovernance.test.js), now strengthened with permanent CSS kill-switch locks for `EF-04` (`.seza-speech-bubble`) and `EF-17` (`.how-it-works-steps::before`).
- **Automated Test Suite (`93 / 93 PASS`):**
  - `npm --workspace @superez/web run test:perf`: **`35 / 35 PASS`** (`GOV-01..12` + Foundation + Media + Itinerary)
  - `npm --workspace @superez/web test`: **`39 / 39 PASS`**
  - `npm --workspace @superez/admin test`: **`19 / 19 PASS`**
- **Production Builds (All 3 PASS):**
  - `VITE_MARKETPLACE_ENABLED=false` (`@superez/web`): **PASS** (`11.20s`)
  - `VITE_MARKETPLACE_ENABLED=true` (`@superez/web`): **PASS** (`10.28s`)
  - `@superez/admin` (`tsc --noEmit && vite build`): **PASS** (`9.72s`)

---

## 10. Product Owner Local Device Testing Guide (Safe Local, LAN/USB & OS Restart)

### 10.1 PC & Laptop (Windows — Direct Local HTTPS Entry Point)

1. Open PowerShell in `D:\workplace\SuperEZTour` and run:
   ```powershell
   ./scripts/local/start-development.ps1
   ```
   *(The launcher automatically starts Docker Desktop if stopped, verifies the local device certificate, starts `superez-local-shared-api` on `127.0.0.1:3443`, and starts Customer Web & Admin Vite servers.)*
2. Open Chrome or Edge and visit: **`https://localhost:3443/`**.
3. To stop cleanly:
   ```powershell
   ./scripts/local/stop-development.ps1
   ```

### 10.2 OS Restart Verification Checklist (PC / Laptop)

After restarting Windows completely:
1. Run `./scripts/local/start-development.ps1` and wait until `https://localhost:3443/` reports ready.
2. Open a fresh browser window (hard reload `Ctrl+Shift+R`) and verify:
   - Homepage (`/`) Hero Stage transitions + `EF-17` 3-step horizontal dashed line + `EF-04` Mascot speech bubble.
   - Da Nang (`/destinations/da-nang`) SC01 → SC07 smooth scrub + reverse scroll + Bottom Navigation Dock.
   - Phu Quoc (`/destinations/phu-quoc`) SC01 Living Island + SC04 Into the Blue underwater descent.
   - Marketplace (`/marketplace`) & Product Detail Shared Itinerary Viewer.
   - Close browser completely, reopen `https://localhost:3443/` to confirm warm/cold restart parity.

### 10.3 Why `https://localhost:3443/` Does Not Open Directly on Phones / Tablets — and Safe Alternatives

- On an iPhone, iPad, or Android device, `localhost` refers to **the phone itself**, not the Windows PC.
- Furthermore, `superez-local-shared-api` is intentionally locked to `127.0.0.1:3443` with a `localhost` certificate to prevent exposing Admin/API to the network.
- **Strictly Prohibited:** Do **not** open public tunnels (`ngrok`, `cloudflared`), do **not** change Windows Firewall rules, do **not** bind Admin/API to `0.0.0.0`, and do **not** disable TLS/security checks.

#### Safe Option A — Android Phone / Tablet via USB Cable (Recommended, Zero Network/Firewall Exposure)

1. Enable **USB Debugging** on the Android device and connect via USB cable to the Windows PC.
2. Run ADB reverse port forwarding on the PC (maps phone's `localhost:3443` directly over USB to PC's `127.0.0.1:3443` — zero Wi-Fi/LAN/Firewall exposure!):
   ```powershell
   adb reverse tcp:3443 tcp:3443
   ```
3. On Android Chrome, open **`https://localhost:3443/`** (accept local dev cert prompt if shown; remove mapping afterward with `adb reverse --remove-all`).

#### Safe Option B — iPhone / iPad / Android via Approved Online Dev Environment (`https://superez.site`)

- Per Product Owner Online Development Policy (`AGENTS.md`, 2026-12-17), `https://superez.site` is the sanctioned HTTPS online dev environment with valid public TLS trusted natively by iOS Safari & Android Chrome (zero LAN cert installs, zero firewall changes, zero tunnels).
- When Product Owner authorizes deployment of the `WEB-PERF` branch to `https://superez.site`, iPhone, iPad, Android, and external 4K/Ultrawide devices can immediately test every route over native HTTPS.

### 10.4 Device Acceptance Checklist for Product Owner

| Check | PC / Laptop | Tablet | iPhone (Safari) | Android (Chrome) |
|---|:---:|:---:|:---:|:---:|
| Homepage Hero + `EF-17` step connector (horizontal Desktop / vertical Mobile) | [ ] | [ ] | [ ] | [ ] |
| `EF-04` Mascot speech bubble appears briefly, auto-collapses, 1-tap opens Support | [ ] | [ ] | [ ] | [ ] |
| `EF-02` / `EF-03` / `EF-41` responsive navigation & Trip Builder equivalence sign-off | [ ] | [ ] | [ ] | [ ] |
| Da Nang SC01–SC07 & Phu Quoc SC01–SC04 forward/reverse scroll, zero freeze/blank | [ ] | [ ] | [ ] | [ ] |
| Touch interactions (Hero parallax, cards, Ocean drag, Dock preview, Itinerary tabs) | [ ] | [ ] | [ ] | [ ] |
| Portrait ↔ Landscape rotation & browser background/foreground return | [ ] | [ ] | [ ] | [ ] |
| KO / VI language switching & `prefers-reduced-motion` toggle | [ ] | [ ] | [ ] | [ ] |

---

## 11. Official Program Closure & Next Development Milestone

- **Program Status:** **`WEB_PERF_PROGRAM_CLOSED_IN_VERIFIED_SCOPE`** (`WEB-PERF-06` → `WEB-PERF-11` closed per Product Owner decision; no `WEB-PERF-12`).
- **Permanent Architecture Standard Locked:** All future Pages, Scenes, and Animated Components MUST inherit `AdaptiveRenderingEngine`, `ResponsiveCinematicContract`, `UniversalRendererContract`, `UniversalInputContract`, `SmartLoadingShell`, `CriticalResourceReadiness`, `ViewportSceneController`, `ProgressiveScenePreloader`, `AnimationLifecycleManager`, `ResponsiveImage`, `SectionErrorBoundary`, `Canvas Pixel Budget`, and `GOV-01`..`GOV-12` (documented in [SYSTEM_ARCHITECTURE.md](../../architecture/SYSTEM_ARCHITECTURE.md) and [DEVELOPMENT.md](../../guidelines/DEVELOPMENT.md)).
- **Admin Functional Backlog Item Logged:** Audit and decide disposition (formally retire route vs provision view) of legacy `/marketplace/admin-preview/catalog/:productId` (`superez_catalog.admin_approved_draft_preview`, `EF-55` Known Limitation). No Backend/Database changes performed during closure.
- **Remaining Physical-Device Verification:** Real iPhone/iPad Safari, Android Chrome, and physical 4K/Ultrawide monitors remain `NOT TESTED` until Product Owner spot-checks using Section 10.
- **Next Product Development Task:** **`NEXT_TASK: WEB-PQ-05_READY_FOR_DESIGN_BRIEF`** — Phú Quốc SC05 — Island Wonders (not started until Product Owner issues a dedicated UI/UX Design Brief).
