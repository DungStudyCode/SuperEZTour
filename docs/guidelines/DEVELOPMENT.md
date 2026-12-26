# Development & Repository Hygiene Guidelines

## 1. Monorepo Workflow & Commands

All dependency installation and verification run from the repository root (`D:\workplace\SuperEZTour`) using **Node.js 24 LTS (`>=24 <25`)** and **npm Workspaces**:

| Command | Description |
|---|---|
| `npm ci` | Clean, deterministic install of all workspace dependencies from root `package-lock.json` |
| `.\scripts\local\start-development.ps1` | Start shared development at `https://localhost:3443/` |
| `./scripts/local/stop-development.ps1` | Stop launcher-owned frontends and bridge |
| `npm run build` | Build shared checks, `@superez/web` (`apps/web/dist`), and `@superez/api` (`apps/api/dist`) |
| `npm run build:web` | Build `@superez/web` production SPA bundle |
| `npm run build:api` | Compile `@superez/api` TypeScript to `apps/api/dist` |
| `npm test` | Run the root web and API test commands. Run Admin tests separately. |
| `npm run typecheck` | Run API TypeScript checks. Admin has its own typecheck. |
| `npm run dev --workspace @superez/admin` | Internal Admin Vite component command |
| `npm run build --workspace @superez/admin` | Typecheck and build Admin |
| `npm test --workspace @superez/admin` | Run Admin unit tests |
| `npm run e2e --workspace @superez/admin` | Run Playwright with the verified disposable setup in the Admin README |
| `npm run validate:contracts` | Validate JSON schemas and frontend/backend consultation contract conformance |
| `npm run validate:locales` | Verify 100% KO/VI dictionary key & type parity and empty-string cleanliness |

---

## 2. Workspace & Code Ownership Rules

1. **Declare Direct Dependencies Explicitly:** Every workspace (`apps/web`, `apps/api`, `packages/contracts`) must list every package it imports in its own `package.json`. Never rely on accidental npm root hoisting.
2. **Use Workspace Imports, Never Cross-App Relative Paths:** Import shared schemas and domain constants from `@superez/contracts` (e.g., `import receiptSchema from '@superez/contracts/consultation/v1/receipt.schema.json' with { type: 'json' }`), never via `../../../packages/...`.
3. **Frontend Internal Alias:** Inside `apps/web/src`, `@/` resolves to `apps/web/src/`. Keep `common/` components free of upward imports into `features/destinations/`.
4. **CSS & Design Token Ownership:**
   - `apps/web/src/styles/variables.css`: Global layout & Homepage tokens.
   - `apps/web/src/constants/brand.config.js`: Brand identity & verified company metadata (`null` fields must never render publicly).
   - `apps/web/src/features/destinations/styles/destination-theme.css` + scene CSS files: Scoped destination editorial palettes (preserving distinct Da Nang coastal navy/gold and Hanoi archival charcoal/ivory/bronze identities).

---

## 3. Permanent Repository Hygiene Rules (Mandatory)

All engineers and AI coding agents working in this repository **must** enforce the following 15 permanent hygiene rules:

1. **Do not generate a new Markdown report for every task.** Summarize task outcomes in pull requests / agent responses and update canonical files under `docs/` when architecture or behavior changes.
2. **Do not store temporary screenshots in the repository root.**
3. **Retain browser evidence by purpose.** Keep temporary captures, traces, recordings and Playwright outputs outside Git or in ignored scratch directories. Delete debug captures and failed-run artifacts after the associated issue is resolved. Delete successful-run output and intermediate or superseded screenshots after acceptance when they add no traceability. Deduplicate by content hash and update links to the retained copy. Keep the minimum acceptance evidence, preserve forensic and active-task evidence, and treat uploaded and product media separately.
4. **Do not create `backup/`, `old/`, `temp/` or `archive/` folders for dead source code.** Git history is the recovery mechanism for tracked files.
5. **Do not commit generated build output** (`dist/`, `.vite/`, `coverage/`, compiled artifacts).
6. **Do not commit `node_modules`.**
7. **Do not commit real environment files** (`.env`, `.env.local`, `.env.production`). Only sanitized `.env.example` templates with safe placeholders may be tracked.
8. **Do not introduce dependencies without clear architectural justification.**
9. **Remove obsolete imports, props, and styles immediately when removing or refactoring features.**
10. **Remove confirmed unused static assets** and verify SHA-256 hashes to prevent duplicate binary files.
11. **Reuse existing modules and shared contracts** (`@superez/contracts`) instead of duplicating validation regexes, canonical IDs, or schema definitions.
12. **Keep architecture documentation (`docs/`) synchronized with actual code implementation.**
13. **Keep database migrations (`apps/api/migrations/`) and contracts (`packages/contracts/`) strictly versioned and forward-compatible.**
14. **Prefer clear code ownership over premature abstraction.** Do not extract shared packages (`ui`, `config`, `i18n`) until at least two active applications genuinely share the exact code.
15. **Do not create empty scaffolding or placeholder directories for unimplemented features.**

---

## 4. Destination Media & Centralized Image Registry Rules (WEB-ASSET-01)

All destination static imagery must follow these permanent rules:

1. **One Flat Static Folder per Destination:** Store all static images for a destination in ONE flat directory `/assets/destinations/{destination}/` (e.g., `apps/web/public/assets/destinations/da-nang/`). Never create subfolders by task, version, screen, scene, or temporary campaign (`film/`, `nature/`, `climate/`, `covers/`, `inside/`, `v2/`, etc.).
2. **Semantic Content-Based Naming:** Name every static image by its actual subject using `{destination}-{category}-{subject}-{variant}.webp` (e.g., `da-nang-beach-my-khe-dawn.webp`, `da-nang-forest-son-tra-canopy.webp`). Never use generic names (`image-01`, `final-v2`, `new-image`, `backup`, `copy`, `screenshot`, `screen04-scene02`).
3. **Single Physical Source & Centralized Registry:** Register every destination image in `apps/web/src/features/destinations/data/media/{destination}.media.js` using `createDestinationMediaRegistry` (`destinationMediaRegistry.js`). Check the registry before adding any new image. Components must import from the registry and apply per-component overrides (`objectPosition`, `aspectRatio`, etc.) rather than duplicating files or hardcoding asset paths.
4. **No Test or Temporary Images in Repository:** Keep screenshots, visual probes, and experiment images outside the repository (e.g., external scratch folders).
5. **Clean Up Replaced Assets Immediately:** Whenever replacing an image, audit all references and delete the superseded asset if it is no longer used.
6. **Mandatory Pre-Completion Verification:** Before completing any task that adds, moves, renames, or replaces media, run the registry unit test (`node --test apps/web/src/features/destinations/data/media/da-nang.media.test.js`), verify zero broken asset references across the codebase, and verify zero HTTP 404 image responses at runtime.

---

## 5. Customer Web Performance Governance (Mandatory · WEB-PERF-01–11 Permanent Standard — CLOSED IN VERIFIED SCOPE)

Officially locked on **2026-12-19** (`WEB_PERF_PROGRAM_CLOSED_IN_VERIFIED_SCOPE`, no `WEB-PERF-12`). Applies permanently to all 10 current and future Destination pages (starting with `WEB-PQ-05` Phú Quốc SC05), Homepage, Commerce Hub, Product Detail, Blog, My Trip, and shared Customer Web components under the standard **ONE WEBSITE · ONE DESIGN · ONE EXPERIENCE · ALL DEVICES · ALL SCREEN SIZES · ALL EFFECTS · ALL INPUT METHODS**:

1. **Shared Performance Foundation Only (All 13 Locked Primitives):** Every new Page, Scene, heavy section, or Animated Component must inherit `apps/web/src/core/performance/`: `AdaptiveRenderingEngine`, `ResponsiveCinematicContract`, `UniversalRendererContract`, `UniversalInputContract`, `SmartLoadingShell`, `CriticalResourceReadiness`, `ViewportSceneController`, `ProgressiveScenePreloader`, `AnimationLifecycleManager`, `ResponsiveImage`, `SectionErrorBoundary`, `Canvas Pixel Budget` (`computeOptimalCanvasSize`), and permanent guardrails **`GOV-01`..`GOV-12`**. Never build per-city lazy loaders, Desktop-only effects, or separate loading shells. Never disable effects based on CPU, GPU, RAM, WebGL, viewport, network, or touchscreen.
2. **No Eager Full-Destination Mounting (`GOV-02`):** Mount only Screen 01 (above-the-fold Hero) eagerly. Wrap all downstream screens and heavy sections in `ViewportSceneController` (`DORMANT` → `LOOKAHEAD` → `ACTIVE`) with a stable `sceneOrder` array so deep-links (`#hash`) hydrate upstream pins deterministically without mounting downstream screens.
3. **Universal Renderer System & Zero Static Three.js (`GOV-01` / `GOV-09`):** WebGL is an optional acceleration backend, NEVER a gate for whether a user experiences a designed visual effect. Always lazy-load WebGL/Three.js modules via dynamic `import()` behind `useUniversalRenderer()`, with a separate zero-Three.js Canvas 2D / CSS GPU fallback renderer and live `webglcontextlost` failover (`cooldown` hysteresis + progress snapshot preservation). Never ship `vendor-three` on `LITE`, `BALANCED`, Mobile, WebGL-off, or `prefers-reduced-motion`, and NEVER hide fallback stages behind mobile `display: none` or `window.innerWidth < 768` kill-switches.
4. **Universal Touch & Input Interaction Parity (`GOV-10`):** Never infer mouse/touch capability from `window.innerWidth`, and never disable designed interactions solely for `(pointer: coarse)`. Use Pointer Events + `UniversalInputContract` (`bindScrollDrivenParallax`, `getNormalizedPointerCoords`) so Mouse, Trackpad, Touch, Stylus, Keyboard Focus, and live Hybrid switching work smoothly with `pointercancel` cleanup (zero sticky hover, zero scroll hijacking, zero double-tap traps, zero hit-target shift).
5. **Zero Offscreen rAF Loops (`GOV-04`) & Canvas Pixel Budget:** Every canvas or WebGL render loop must use `createManagedRafLoop()` (`0/sec` offscreen/hidden) and `computeOptimalCanvasSize()` so 4K/Ultrawide/high-DPR viewports stay within safe fill-rate budgets without clipping or disabling animations.
6. **Explicit Media Dimensions & Responsive Variants (`GOV-07`):** Use `getResponsiveImageProps` / `<ResponsiveImage />` with explicit `width`/`height`, `priority` (`fetchPriority="high"`) for Hero LCP only, and `loading="lazy" decoding="async"` below the fold. Use DPR density `srcSet` (`1x`/`2x`) rather than media-query HTML `sizes` attributes to prevent Chromium Blink `ViewportChangeListener` SPA retention.
7. **No Fake Loading Percentages:** Never show synthetic `0% → 99%` progress bars or block the whole site waiting for below-the-fold media/animations. Always measure and report Shell Paint separately from Content Mount and Actual Content LCP.
8. **Responsive Adaptation, Not Effect Removal (`GOV-11`):** Use `useResponsiveCinematicProfile()` to adapt framing, pin distance, and motion travel across Desktop, Ultrawide, Tablet, and Mobile Portrait/Landscape. **ONLY** `prefers-reduced-motion: reduce` may trigger static fallback (`CLS < 0.05`). Never permanently downgrade FPS (`requestSafeRecovery`).
9. **Single Lenis Instance (`GOV-03`) & Lifecycle Cleanup (`GOV-12`):** Never instantiate `new Lenis()` outside `apps/web/src/utils/lenisManager.js`; ensure route changes sweep detached animations (`cleanupDetachedRouteAnimations`) and minor resizes do not reset timelines.
10. **Mandatory Future UI Development Checklist (Post-`WEB-PERF-11` Closure):** Every new Page, Scene, or Animated Component task (including `WEB-PQ-05` Phú Quốc SC05 onward) MUST include an **Effect Inventory** and pass this checklist BEFORE review (never defer Mobile/Touch/WebGL-OFF until the end of a page):
    - [ ] Inherits all required `core/performance` primitives (`AdaptiveRenderingEngine`, `ResponsiveCinematicContract`, `UniversalRendererContract`, `UniversalInputContract`, `SmartLoadingShell`, `CriticalResourceReadiness`, `ViewportSceneController`, `ProgressiveScenePreloader`, `AnimationLifecycleManager`, `ResponsiveImage`, `SectionErrorBoundary`, `Canvas Pixel Budget`) — zero duplicate framework or per-city loader.
    - [ ] Zero Desktop-only effects and zero CPU/GPU/RAM/WebGL/viewport/network/touchscreen effect kill-switches; static fallback strictly gated on `prefers-reduced-motion`.
    - [ ] Any WebGL effect ships with a zero-Three.js Canvas 2D / CSS GPU equivalent and live `webglcontextlost` failover.
    - [ ] Full Mouse, Trackpad, Touch (`pointercancel` + 0 sticky hover + 0 scroll hijacking), Stylus, Keyboard (`focus-visible`), and Hybrid input parity.
    - [ ] Full KO/VI parity, `0` `overflowX`, `0/sec` offscreen rAF, Canvas Pixel Budget enforced, and all **`GOV-01`..`GOV-12`** guardrails PASS.
    - [ ] Verified on Desktop/Ultrawide, Tablet, Mobile Portrait & Landscape, WebGL OFF, `prefers-reduced-motion`, plus `npm --workspace @superez/web run test:perf`, `npm --workspace @superez/web test`, `npm --workspace @superez/admin test`, and dual-config `vite build` (`VITE_MARKETPLACE_ENABLED=true` & `false`).

## Runtime ownership and demo

Use `https://localhost:3443/` for Customer, `/marketplace` for Catalog and `/admin/` for Admin. API and WSS HMR cross the same TLS gateway. Docker Desktop, workstation device enrollment and localhost trust are prerequisites. The launcher checks canonical JSON readiness and the unauthenticated Admin challenge.

| Runtime | Port |
|---|---|
| Shared HTTPS gateway | 3443 |
| Customer and Admin Vite | 3000 / 4302, internal |
| Protected connector | 4443, inside bridge container |
| Historical Local PostgreSQL | 55431 if already running, retained until G4 |
| Disposable PostgreSQL | 55432, test only |

The shared launcher starts neither Fastify nor PostgreSQL. For backend work, use workspace API commands with explicit isolated DB/media configuration. Use the [Admin README](../../apps/admin/README.md) and [Lead Management runbook](../../apps/api/LEAD_MANAGEMENT_LOCAL.md) for test provisioning. An occupied port stops launcher startup so its owner can release it safely.

For feature demos report URL/route, startup, private access instructions for synthetic accounts, checklist and limitations. Notify `READY_FOR_OWNER_REVIEW` when the demo is available. Distinguish passing tests from explicit Product Owner acceptance. Report current runtime owner and any intentional left-running processes. Keep secrets and customer data out of reports.
