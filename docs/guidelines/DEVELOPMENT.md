# Development & Repository Hygiene Guidelines

## 1. Monorepo Workflow & Commands

All dependency installation and verification run from the repository root (`D:\workplace\SuperEZTour`) using **Node.js 24 LTS (`>=24 <25`)** and **npm Workspaces**:

| Command | Description |
|---|---|
| `npm ci` | Clean, deterministic install of all workspace dependencies from root `package-lock.json` |
| `.\scripts\local\start-development.ps1` | Start or reuse the shared development system at `http://localhost:3000/` |
| `npm run dev:web`, `npm run dev:api` | Component commands for runtime maintenance |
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

## Runtime ownership and demo

The single-entry launcher is prepared. Same-origin Web integration waits for the WEB_AGENT handoff in [UNIFIED-RUNTIME-WEB](../../.agents/HANDOFF.md#unified-runtime-web).

Use `http://localhost:3000/` for Customer and destinations, `/marketplace` for Catalog, `/admin/` for Admin, and `/api/` for API routes. The launcher verifies readiness at `/api/health/ready`, checks Catalog JSON and confirms that unauthenticated SSE is rejected.

| Runtime | Loopback port | Owner |
|---|---|---|
| Customer Vite and shared proxy | 3000 | WEB_AGENT and ADMIN_AGENT coordination |
| Fastify, including Catalog | 3103 | ADMIN_AGENT |
| Admin Vite | 4302 | ADMIN_AGENT |
| PostgreSQL `superez_lead_dev` | 55431 | ADMIN_AGENT |
| PostgreSQL integration and disposable targets | 55432 | ADMIN_AGENT, test use only |

The launcher uses the existing verified PostgreSQL installation and ignored `.local/postgres/dev.env` and `dev-managed.env`. It prepares additive Catalog schema changes and inserts labeled illustrative fixtures if the Catalog is empty. Keep CRM and Catalog data in the development cluster. Use [Admin README](../../apps/admin/README.md) and [Lead Management local runbook](../../apps/api/LEAD_MANAGEMENT_LOCAL.md) for account and test provisioning. Recheck listeners and process identity before startup or shutdown. A listener that fails readiness is reported for its owner to inspect. Use the separate test cluster and verified disposable databases for destructive tests.

For feature demos report URL/route, startup, private access instructions for synthetic accounts, checklist and limitations. Notify `READY_FOR_OWNER_REVIEW` when the demo is available. Distinguish passing tests from explicit Product Owner acceptance. Report current runtime owner and any intentional left-running processes. Keep secrets and customer data out of reports.
