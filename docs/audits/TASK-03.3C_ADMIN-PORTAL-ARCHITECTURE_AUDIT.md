# Task 03.3C · C0 Focused Source & UI Architecture Audit

**TASK03_3C_C0_AUDIT_BLOCKED · IMPLEMENTATION_BLOCKED**

## Executive summary, scope and acceptance gate

The current API supports the proposed Vietnamese Admin CRM across authentication, lead work, Dashboard, employees and account. C0 recorded source-grounded architecture and wireframes before stopping at the mandatory final integrity checkpoint. C1–C9 also remains blocked by the separate 03.3B acceptance gate and requires explicit implementation authorization.

The canonical 03.3B report still says `TASK03_3B_PARTIALLY_COMPLETE · REMEDIATION_REQUIRED · STAGE_B0_PASS`, with matching historical evidence of 26 authorized differences plus the notebook removal. Commit `000f18b` records the deletion and the API work. Neither the committed deletion nor successful historical test transcripts establishes the missing owner acceptance and a replacement final integrity disposition. No authoritative standalone 20-decision final acceptance record was located. Preserve the notebook's current disposition. [03.3B report](../reports/backend/TASK-03.3B_LEAD-MANAGEMENT-API_REPORT.md) · [Acceptance evidence](../../audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/task03.3b-acceptance.txt).

Audit scope is source and read-only inspection, with ephemeral Fastify injection and no SQL connection, no package installation, scaffold or application changes. Prior 03.3A validation, 03.3B 12-route, auth/outage and public smoke results are historical. The current ephemeral OpenAPI check registered the Admin auth, lead and employee surfaces and returned 401 for anonymous identity, lead and employee requests. Migrations 001/002 have identical Git blobs at `ccea808` and current HEAD. [03.3A report](../reports/backend/TASK-03.3A_ADMIN-AUTHENTICATION_REPORT.md) · [OpenAPI transcript](../../audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/openapi-injection.txt) · [Migration blobs](../../audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/migration-blob-identities.txt).

## Git, monorepo and dependencies

Initial branch `main`, HEAD `000f18b47e10ae14440be13c2006802852c79f48`, clean tracked/untracked state before audit additions. Workspace root controls `apps/*` and `packages/*` under one npm lockfile; it currently has web, API and contracts, with no `apps/admin`. Web already uses React, Vite and React Router; API uses TypeScript, Fastify and pg. No Admin-specific scripts or dependencies selected in C0. [Git baseline](../../audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/initial-git-state.txt) · [Workspace manifest](../../package.json) · [Web dependencies](../../apps/web/package.json) · [API dependencies](../../apps/api/package.json).

## Proposed application and routing

Independent `apps/admin/` uses React/TypeScript/Vite, `base: '/admin/'` and a router basename. Proposed directories are `src/app` (providers/router/shell), `src/api` (typed client/keys/errors), `src/features/{auth,dashboard,leads,employees,account}`, `src/components/ui`, `src/styles`, `src/i18n` and `tests/`. Feature modules consume `packages/contracts/admin/v1` via its public exports. Derive types from shared JSON Schema in C1 and validate at integration boundaries. Avoid imports from customer UI and Fastify internals.

Prefer React Router, optional TanStack Query for cancellable masked reads and request caching, native semantic table and accessible dialog primitives, small shared style library only if necessary. Use CSS count bars and accessible numeric summaries initially. Defer table/chart/form frameworks until complexity justifies them. Lock versions after compatibility review during C1. [Technology decisions](../../audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/findings-and-decisions.md) · [Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation).

Navigation under `/admin/` includes login, password-change, dashboard, leads, `leads/:leadId`, employees, account, and explicit error routes. Lead detail is route-backed: desktop drawer over the list, direct deep-link fallback and full-screen mobile. Preserve safe list filters in the URL and the opaque cursor chain in memory. Browser back closes an overlay only when it was opened from the list.

Local Admin Vite gets its own loopback port and proxies only `/api/v1/admin/` to Fastify, preserving browser Origin and cookie path. Configure exact loopback Admin Origin. Customer Vite remains independent. Nginx proposal gives API the API location, serves scoped Admin assets and Admin history fallback within `/admin/`, and preserves existing public fallback. Cache hashed static assets and keep authenticated traffic and Admin HTML suitably uncached. Check CSP, nosniff, frame protection, no-referrer, HTTPS, secure cookies and no remote analytics before deployment. [Existing Nginx example](../../infrastructure/nginx/superez.site.conf.example) · [Vite proxy documentation](https://vite.dev/config/server-options.html#server-proxy).

## Authentication, roles and frontend security

Boot with `GET /auth/me` in a blocking state. 401 leads to login, 503 offers a retry state, restricted identity routes exclusively to mandatory password change, unrestricted identity permits authorized routes. Login first obtains an anonymous CSRF challenge; the single-use cookie/header pair is replaced after failure or expiry. Password rotation clears the old token and reacquires authenticated CSRF. Logout invokes the server and clears local UI; on uncertain response, block sensitive UI and offer deliberate retry/revalidation. Own identity shows display name, role and password change/logout. The current DTO does not support self-editing account details.

| Role or session | Dashboard / Lead | Employees / Account |
|---|---|---|
| ADMIN | Global dashboard and permitted operations on all leads | Employee list/create/profile/role/disable/reactivate/reset/revoke; own account |
| CONSULTANT | Assigned cohort and scoped lead operations | Own account only; no assignment or reopen |
| Restricted | Password setup, own identity/CSRF/logout | No employee or lead access |
| Anonymous / revoked | Login or unavailable state | No portal data |

Client uses relative paths and same-origin credentials, strict JSON for writes, CSRF header from RAM, correlation IDs without raw values and version headers when applicable. Browser never reads or persists the HttpOnly session cookie. Server idle/absolute rules remain authoritative; avoid polling that keeps idle sessions active. Tab focus rechecks identity on appropriate events. Send only invalidation/logout signals across tabs. [Auth routes](../../apps/api/src/modules/admin/routes.ts) · [Session store](../../apps/api/src/modules/admin/store.ts) · [Complete endpoint matrix](../../audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/api-integration-matrix.md).

Threats include XSS, same-origin script compromise, unauthorized deep links, stale scope, stale mutation version, duplicate notes, CSRF, accidental clipboard disclosure and secret logging. Keep raw contact, special requests, notes and temporary passwords out of general query caches, URL, local/session storage, IndexedDB, service worker, telemetry and persisted Redux/query state. Contact and special requests are separate reason-required dialogs. No raw PII in toast or analytics. Clear sensitive state on dismiss, lead change, reassignment, tab hide, short expiry, login/logout, authorization error and navigation. Use a request identity plus AbortSignal to prevent a late reveal from reappearing after cleanup. Notes render as plain text. Never automatically reveal or retry a disclosure.

## Design system, accessibility and screens

Light enterprise CRM with neutral surfaces, compact table hierarchy and one accessible action accent. Proposed tokens: background #F6F8FB, surface #FFFFFF, text #182230, muted #475569, accent #1D4ED8, border #D7DEE8, danger #B42318. Start with a 4/8 px spacing scale, 8 px radii, 14–16 px UI text and 24 px screen heading. Vietnamese system font with Korean fallback, preserve original UTF-8 customer wording. Validate contrast, zoom, keyboard, focus visibility, labels, reduced motion and status text in C8. Reusable components include shell/sidebar/header, button, filter bar, table, status badge, cursor controls, dialog/drawer, empty state, field error, toast and live region. Desktop rail and large detail drawer, compact tablet rail, mobile menu sheet and full-screen detail. Dialog focus traps, Escape, proper labelling and return to opener. [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

### Text wireframes

All reference values are synthetic placeholders. Brackets indicate actions.

| Screen | Wireframe |
|---|---|
| Login | Super EZ Tour → Email công việc → Mật khẩu → [Đăng nhập] → inline error |
| Mandatory password change | Đặt mật khẩu mới → New / confirmation → [Lưu] or [Đăng xuất] |
| Admin shell | Sidebar [Tổng quan, Lead, Nhân viên, Tài khoản] → Header [Menu, page title, user] → Content |
| ADMIN Dashboard | [Khoảng ngày Seoul] → Tổng số / Chưa phân công → Trạng thái → Lead gần đây |
| CONSULTANT Dashboard | [Khoảng ngày Seoul] → Lead được giao → Trạng thái → Lead gần đây |
| Lead list | [Mã lead chính xác], [Trạng thái], [Điểm đến], [Ngày], [Phân công], [Sắp xếp] → Table → [Trước/Sau] |
| Lead Detail Drawer | [Đóng] → Lead mẫu + trạng thái → Tổng quan / Ghi chú / Hoạt động → applicable actions |
| Contact disclosure | [Trường cần mở] → [Lý do] → explanation if OTHER → [Xác nhận] → transient selected value |
| Special requests | [Lý do] → explanation if OTHER → [Mở yêu cầu] → isolated plain text |
| Assignment | [Nhân viên tư vấn đủ điều kiện] / [Bỏ phân công] → [Lưu] |
| Close lead | [Lý do đóng] → explanation if OTHER → [Đóng lead] |
| Reopen lead | [Lý do mở lại] → [Khôi phục trạng thái trước] |
| Notes tab | Notes list + pagination → text area / character count → [Thêm ghi chú] |
| Activity tab | Time → actor → safe event/from/to → [Xem thêm] |
| Employee list | Table [Tên, Email, Vai trò, Trạng thái] → [Tạo nhân viên] → scoped row actions |
| Create employee | Email / tên / vai trò → [Tạo] |
| Temporary password | One-time secret → [Đã lưu an toàn] → clear at close/timeout |
| Personal Account | Tên + vai trò → Current / new / confirmation → [Đổi mật khẩu] [Đăng xuất] |
| Mobile navigation | Compact header [Menu] → sheet links filtered by role |
| Mobile Lead Detail | [Quay lại danh sách] → stacked lead overview → disclosure and action dialogs → Notes/Activity tabs |

## Operational flows and cache behavior

Dashboard represents the same received cohort across totals by status and recent masked leads. ADMIN alone can see unassigned. Show Seoul date window, as-of, bounded 90 days and explicit empty case; represent counts with accessible bars/table. No trend series exists. List columns include reference, status, destination, timestamp, masked identity/contact and assignment. Search exact reference, keep filters/sort server-side and use opaque prev-stack while query values are stable. Reset cursors on changed scope/filter/order, never derive page numbers. Preserve scroll and focus on return.

Drawer overview includes masked customer/consent, travel dates, party size, duration, itinerary and whitelisted preferences. Disclosure workflow requests explicit reason and chosen field, then puts result only into a dedicated transient surface. Assignment dialog surfaces ACTIVE CONSULTANT choices with honest pagination, and ADMIN alone can assign/unassign. Forward changes are adjacent; dedicated close with required approved reason and OTHER explanation; ADMIN reopen needs reason and restores prior state. No delete. Notes use an operation UUID held in RAM through uncertain retry, and only send same body for the same UUID. CLOSED notes are read-only. Activity is the safe operational chronology, not the security audit. Employee reset/create shows the temporary secret once; disable/revoke are explicit confirmation actions. Keep unsaved notes/forms in RAM and prompt before discarding.

Mask-safe caches use short lifetimes, with keys including identity/role and filter. No persisted cache. Invalidate list/detail/dashboard after state edits, notes/activity after append and employee assignment options after workforce changes. Abort obsolete results, avoid optimistically changing assignment or status, and re-check current permission after 403, 404 or tab focus. 428 requests current revision; 412 reloads and offers review without silently resubmitting. 409 displays domain conflict; 422 fields; 429 Retry-After; 503 retryable unavailable. Automatically retry limited idempotent reads only. Note retries maintain the operation ID. Do not auto-retry login, one-time passwords, disclosures or mutations. Clear authenticated caches when identity/role changes and on logout. [Lead schemas and workflows](../../packages/contracts/admin/v1/LEADS.md).

## Verification, stages and decision gate

No PostgreSQL process or browser was started in C0. Reuse verified project-local PostgreSQL Portable 17.12 and registered disposable database with dedicated roles in future tests. Protect original databases and migration histories. Historical 03.3B data fingerprints and outage/recovery are evidence for previous work only. [Local database/test runbook](../../apps/api/LEAD_MANAGEMENT_LOCAL.md).

| Stage | Future gate and dependencies |
|---|---|
| C1 | Accepted 03.3B and explicit approval → Admin package/routing/contracts, isolated dependencies, build/typecheck |
| C2 | C1 → login, boot, restricted setup, logout, expiry and CSRF |
| C3 | C2 → shell, navigation, role routes, localization, keyboard and responsive primitives |
| C4 | C3 → real scoped dashboard, Seoul dates and state feedback |
| C5 | C3 → masked lead list, exact reference, filters and cursor |
| C6 | C5 → drawer, disclosure, assignment, status/close/reopen, concurrency, notes/activity |
| C7 | C3 → employee/account workflows, one-time secret and role restrictions |
| C8 | C4/C6/C7 → cache/privacy, cross-tab, error states, responsive/accessibility and race hardening |
| C9 | C8 → real PostgreSQL browser/Admin+Consultant E2E and public regression, final acceptance |

Future E2E must verify invalid/valid login, restricted first-login, security-token rotation, session expiry, role deep-link denial, scope changes, disclosure audit failure and PII storage/clipboard behavior, assignment/status/reopen and 412 recovery, note replay, unique temporary issuance, last ADMIN, actual DB outage and recovery where safe, public Hanoi smoke and unmodified other destinations. Verify loading/no data/errors/permissions on desktop/tablet/mobile, keyboard and automated accessibility. Measure initial Admin route transfer, route chunk size, render latency, table keyboard latency, dashboard SQL latency and 90-day read cost with representative disposable volume before asserting performance.

Record gaps, design defaults and production-specific work in the linked register. Stages remain unapproved. Settle F01 first and confirm assignment lookup, copy policy, transient reveal duration and C1 library decisions. Production acceptance later covers ingress CSP/TLS, fixed Origin, session secrets, privilege verification, shared limits, audit retention, recovery and monitoring. [Findings, API gaps and owner decisions](../../audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/findings-and-decisions.md) · [46 decisions and inherited registers](../../audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/requirements-traceability.md).

## Final source integrity and runtime

This task wrote only the report and sanitized evidence. Branch, HEAD and index matched. The initial 516 protected paths still match; the final inventory also contains one independently added protected document, `docs/audits/DA_NANG_CONTEXTUAL_COMMERCE_PRE_IMPLEMENTATION_AUDIT.md`, SHA-256 `3be68d10649e6fdf95c71b7d18217861a59818706e41031108be58ec0adede03`. Under §15 the addition is preserved and C0 stops at the failed final checkpoint. The initial manifest was retained. Ephemeral Fastify instances were closed; no task listeners or PostgreSQL processes were started. [Final integrity](../../audit-evidence/task03.3c-admin-portal-focused-source-ui-architecture/final-integrity.txt).
