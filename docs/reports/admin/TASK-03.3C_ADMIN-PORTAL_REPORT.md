# Task 03.3C · Super EZ Tour Admin Portal

**TASK03_3C_COMPLETE_WITH_LIMITATIONS · READY_FOR_OWNER_REVIEW**

## Summary

C1–C9 delivered an independent Vietnamese CRM at `/admin/`, connected to the existing Fastify Admin API and PostgreSQL. The local technical preflight verified current auth, Lead Management, migration and dedicated-role contracts on a registered disposable database. C0's historical report status did not substitute for that verification. The app runs locally and follows the existing production availability gates.

## Startup and architecture

From the repository root, start the verified local PostgreSQL development cluster and existing Fastify API on loopback 3103. Load the API's ignored local settings with Admin and Lead Management enabled, separate lead DB credentials, and exact `ADMIN_ORIGIN=http://127.0.0.1:4302`. Create a local operator through the existing interactive bootstrap procedure. For E2E, provision a fresh disposable DB using the documented test-only harness, then provide synthetic account values via ignored local configuration or process environment.

Run `npm run dev --workspace @superez/admin`; local URL `http://127.0.0.1:4302/admin/`. Vite serves the independent package and proxies only the Admin API namespace. The application is divided into providers, API/validation, features, shared dialog/panel components and scoped CSS Modules. Production build emits a base-relative Admin SPA. Future production ingress must route Admin assets and deep links to that package and API paths to Fastify. [Admin runbook](../../../apps/admin/README.md) · [Backend local runbook](../../../apps/api/LEAD_MANAGEMENT_LOCAL.md).

| Dependency | Installed |
|---|---|
| React / React DOM | 18.3.1 |
| React Router | 6.30.6 |
| Vite / React plugin / TypeScript | 6.4.6 / 4.7.0 / 5.9.3 |
| TanStack Query / Table | 5.108.4 / 8.21.3 |
| React Hook Form / Radix Dialog | 7.92.0 / 1.1.23 |
| Lucide / Ajv / Playwright | 0.460.0 / 8.20.0 / 1.57.0 |

The existing npm lockfile gained Admin dependencies. Existing lockfile entries remained identical. [Installed tree](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/dependencies.txt).

## Implemented stages and routes

| Stage | Result |
|---|---|
| C1 | Independent React/Vite/TypeScript workspace, centralized same-origin API client, standalone validators built from shared JSON Schema and reusable design tokens. |
| C2 | `/login`, `/change-password`, `/auth/me` boot, anonymous challenge and session CSRF, mandatory first login setup, expiry and logout. |
| C3 | Collapsible 248/72 px sidebar, 64 px header, accessibility skip link, responsive navigation, role gates, `/forbidden` and fallback state. |
| C4 | `/dashboard` uses actual scoped PostgreSQL cohort metrics, Seoul calendar filters, count bars and masked recent leads. |
| C5 | `/leads` uses TanStack Table, exact lead reference, lifecycle/destination/date/assignment filters, sorting and server cursor pagination. |
| C6 | `/leads/:leadId` deep-linkable drawer, masked overview, separate disclosures, assignment, lifecycle, optimistic conflict recovery, notes and activity. |
| C7 | ADMIN `/employees` paging, create/profile/role, disable/reactivate, reset and revoke. `/account` presents own identity and password change. |
| C8 | Runtime privacy, cancellation, stale-result protection, transient credential display, cross-tab invalidation, focus and responsive controls. |
| C9 | Real Playwright Admin/Consultant, stale-write and outage coverage, protected PostgreSQL verification and customer regression. |

Authenticated identity comes from GET `/api/v1/admin/auth/me`. The browser owns HttpOnly session cookies. Exact Origin and CSRF are handled by existing Fastify; the client keeps only the CSRF value in memory and rotates it after auth changes. No auto-retry for privileged writes or disclosure. Centralized errors cover expiry, permission, conflict, stale/missing version, throttling and network/unavailability. The request reference is sanitized.

Lead detail uses server permissions, sends the exact mutation tag for assignment/status/close/reopen, and stops on 412 until the operator reloads. Notes use a stable operation UUID through same-body retries. Reveals and one-time credentials are outside Query caches and persistent browser storage. They clear on close, context loss, tab/pagehide or timeout. Notes render as plain text. No automated clipboard writes or PII copy buttons exist. Role and assignment remain server enforced. No new backend endpoint, migration, auth rule or public UI was changed.

## Verification

| Check | Current result |
|---|---|
| Admin typecheck and production build | PASS |
| Admin unit | 2/2 |
| API typecheck/build and customer build | PASS |
| API unit/injection and customer web | 13/13 and 39/39 |
| Public contract artifacts | 4/4 |
| Actual PostgreSQL existing Admin/public suite | 3/3 |
| Actual PostgreSQL Lead Management suite | 1/1 |
| Playwright against actual Admin, Fastify, PostgreSQL | 3/3 with owned test-cluster outage. Both feature workflows passed again on final UI. |
| Korean Hanoi customer regression | HTTP 201 through same-origin Vite, with six persisted synthetic records verified in the disposable DB. |

Admin browser checks include valid/invalid login, page refresh, real dashboard, exact search/paging, create and one-time password, assignment, contact and special requests, notes/activity, stale 412 review, close/reopen, profile/role/disable/reactivate/reset/revoke, personal password change and cross-tab logout. CONSULTANT browser checks include mandatory first change, hidden global counters, employee-route denial, assigned detail, status update and logout on 390 px. Separate real PostgreSQL tests cover transactional authority, mandatory audit rollback and least privilege. The third browser case verified actual PostgreSQL stop, readiness 503/liveness 200 and recovered UI. [Three browser cases](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/playwright.txt) · [Final UI rerun](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/playwright-final-ui.txt) · [Backend regression](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/backend-regression.txt) · [Lead regression](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/lead-regression.txt) · [Customer browser](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/customer-browser-regression.txt) · [Final builds](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/final-build-and-tests.txt) · [Latest Admin build and unit](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/admin-final-verification.txt).

## Visual and performance evidence

Desktop, tablet and mobile layout checks used 1440 / 820 / 390 px. Screenshots contain only login or masked/operational synthetic dashboard state. The initial route bundle reported about 469.5 kB JS and 114.8 kB gzip; Dashboard, Leads and Employees load separate route chunks. This is local build/functional evidence, not production latency or an exhaustive assistive-technology audit.

[Desktop dashboard](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/dashboard-desktop.png) · [Tablet dashboard](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/dashboard-tablet.png) · [Mobile dashboard](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/dashboard-mobile.png) · [Desktop login](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/login-desktop.png) · [Mobile login](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/login-mobile.png).

## Source, data and runtime

The protected test database OID, original migration history, pre-existing lead rows and login challenge match the preserved inventory after browser and backend verification. Development PostgreSQL was not started or used. Registered disposable databases were retained. All task-owned Vite, Fastify and test PostgreSQL listeners were stopped. HEAD stayed at `000f18b`. All 304 tracked customer/API/contract/migration hashes matched the initial baseline. This task changed `apps/admin/`, the root lockfile, this report and new evidence. Existing audit/commerce work was preserved. [Database preservation](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/protected-database-verification.txt) · [Source comparison](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/source-integrity.txt) · [Runtime shutdown](../../../audit-evidence/task03.3c-admin-portal-ui-implementation/runtime-final-state.txt).

## Limitations and handoff

Eligible assignment uses the existing paginated ADMIN employee endpoint and filters ACTIVE CONSULTANT entries per page. That contract has no server-side eligibility/search directory. The personal account exposes own identity and password change; self-service profile editing is unsupported by the current API. Browser evidence is Chromium on local synthetic data. Deployment, production ingress and broader accessibility/browser matrices remain outside this run. Review the local portal and approve any later milestone separately.
