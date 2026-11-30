# Task 03.3B · Lead Management API focused source and security audit

**TASK03_3B_AUDIT_BLOCKED · IMPLEMENTATION_BLOCKED**

## Executive summary

The accepted 03.3A foundation is reusable for local Lead Management. No confirmed critical or high-severity defect in current authentication was identified in this focused review. Lead operations need a centralized object scope, a protected disclosure path that commits audit before returning data, and a single lock order shared with employee security mutations. This report proposes those controls and identifies decisions requiring owner approval.

## Scope, accepted baseline and owner decisions

The brief accepts local 03.3A with native Argon2id and defers production hardening to 03.5. ADMIN can manage all leads. CONSULTANT can manage only currently assigned leads. Mask data by default, audit full contact disclosure, use manual assignment and controlled status changes, restrict reopen to ADMIN, support notes/history and real PostgreSQL metrics, and require optimistic locking. Permanent lead deletion and Admin UI are outside B. Only this report and new evidence are written. [Accepted 03.3A report](../reports/backend/TASK-03.3A_ADMIN-AUTHENTICATION_REPORT.md) · [27 owner decisions](../../audit-evidence/task03.3b-focused-source-security-audit/owner-decision-traceability.md).

## Git, source protection and monorepo

The last successful checkout checkpoint was the initial `main` baseline at `c98f35df4a2fa4afba6b9835ae7095e290754873`. Final checkout verification found HEAD `ccea808c8d7eee2f0712ac5d774b89c6ac088777` and a changed index. Both protected manifests contain 415 paths and match byte-for-byte. The new commit changed 67 indexed paths relative to the prior HEAD. This audit made no Git mutations and preserved rather than replaced the original baseline. Under §10 the findings and design are retained as review material while the audit stops at the source-integrity gate. API lives in `apps/api/`, web in `apps/web/`, and contracts in `packages/contracts/`. Future Admin UI belongs in `apps/admin/`. [Git baseline](../../audit-evidence/task03.3b-focused-source-security-audit/git-baseline.txt) · [Affected Git paths](../../audit-evidence/task03.3b-focused-source-security-audit/concurrent-git-change.txt).

## Authentication, sessions, CSRF and RBAC

Fastify encapsulates the local-only Admin plugin with independent production/intake gates. Employee auth uses native Argon2id with 64 MiB, three passes, four lanes, random salts, PHC storage, bounded input/profile/worker load and dummy verification. Login rate limits are process-local. Secure cookies use a distinct name; loopback HTTP uses a local-only name. Requests revalidate live employee status, credential generation, revocation and database idle/absolute expiration. CSRF separates one-time browser-bound challenges from authenticated session-bound tokens. Mutations require exact Origin, JSON and a validated CSRF token. Existing Admin employee operations use an unrestricted role gate and revalidate security-sensitive mutations under the advisory guard. References are [Admin routes](../../apps/api/src/modules/admin/routes.ts), [auth store](../../apps/api/src/modules/admin/store.ts), [password provider](../../apps/api/src/modules/admin/password.ts) and [configuration](../../apps/api/src/config/env.ts).

Medium findings include privileged identity objects carrying credential fields, request-start permission snapshots unsuitable for future lead mutations, process-local limiter and shared lock contention, and the audit table's employee-only target FK. Proposed B gates include minimal principals, statement-level lead scoping, locked rechecks and a typed lead audit store. No finding automatically reopens 03.3A. [Security findings](../../audit-evidence/task03.3b-focused-source-security-audit/security-findings.md).

## Database, migration integrity, ERD and privileges

Verified EDB PostgreSQL Portable 17.12 against recorded vendor archive and executable hashes before startup. Both clusters were authenticated on loopback (dev 55431, test 55432), with separate identities and data directories, role separation, SCRAM config, UTC, UTF-8 and explicit read-only transactions. SQL catalogs verified migrations `001_lead_foundation.sql` and `002_admin_identity.sql` match normalized repository checksums on both clusters. Checked catalog constraints, columns, ownership, indexes, grants and aggregate lead counts. The test database has 17 synthetic leads and zero assignments. No PII, credentials or digests were selected.

Lead has one-to-one links to private, consent and idempotency records, and one-to-many links to activity and outbox. Employees link to sessions and security audit. Nullable `assignee_id` and operational `actor_id` have no employee FK today. Public intake is a transaction over all six lead records, with scoped idempotency and a production block. Runtime has current intake grants and Admin audit INSERT, without schema CREATE. Broad new private read grants on the public pool would widen exposure. [Dev catalog](../../audit-evidence/task03.3b-focused-source-security-audit/database-dev.txt) · [Test catalog](../../audit-evidence/task03.3b-focused-source-security-audit/database-test.txt) · [ERD and privilege design](../../audit-evidence/task03.3b-focused-source-security-audit/database-and-lock-design.md) · [Public intake repository](../../apps/api/src/modules/leads/repository.ts).

## B1 · Query engine and masked DTOs

Use parameterized keyset pagination, default 25/max 100, ordered by `received_at DESC,id DESC`. An authenticated cursor carries sort, last exact timestamp/UUID, normalized filter fingerprint and scope binding. Use exact serialized timestamp precision from PostgreSQL to avoid boundary loss. Re-evaluate current employee and scope in SQL on each page. Fetch limit+1 and avoid an unbounded total count. Accept status, destination, bounded date range and role-appropriate assignment filters. Recommend newest/oldest only, with exact public-reference search. Exclude wildcard, name/email/phone search and caller-supplied ORDER BY.

Lead list projects safe trip summary, status/version, approved assignment descriptor and masked name/contact only if useful and server-produced. Detail adds structured travel and consent summaries, assignment state and permissions. Whitelist enumerated preference fields instead of serializing jsonb. Limit staff identity to ID and display name when needed. Omit private notes, special requests, audit detail and outbox/idempotency data from ordinary lead responses. No SQL debug strings or raw current version for inaccessible leads.

Read-only EXPLAIN on the existing status query showed `leads_status_recent` with an incremental sort. Candidate indexes are global `(received_at DESC,id DESC)`, scoped `(assignee_id,received_at DESC,id DESC)`, narrower composites only for measured filters, notes/activity `(lead_id,created_at,id)`. The unique reference index already supports exact lookup. Validate representative scope selectivity and cursor boundaries with synthetic volume later. Tiny-cluster EXPLAIN provides no capacity estimate. [PostgreSQL index ordering](https://www.postgresql.org/docs/17/indexes-ordering.html) · [Actual plan](../../audit-evidence/task03.3b-focused-source-security-audit/database-test.txt).

## B2 · Authorization, PII and disclosure

| Capability | ADMIN | CONSULTANT |
|---|---|---|
| List, detail, history and scoped dashboard | All leads | Current assignment only |
| Reveal, permitted status, close, notes | All leads | Current assignment only |
| Assign, reassign, unassign, reopen | Yes | Denied |
| Permanently delete | Denied | Denied |

Restricted, disabled or revoked identities have no access. Lead, notes, activity and counts use the same scoped parent predicate; absent and out-of-scope objects share one 404. The frontend cannot grant permission. Disclosure is a CSRF-protected POST with explicit reason code, selected field group, read under locked authorization, mandatory audit and commit before response. Fail closed on missing audit permission or database outage. Cap by actor and lead. Use request correlation without copying PII. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) · [Endpoint matrix](../../audit-evidence/task03.3b-focused-source-security-audit/proposed-api-inventory.md).

| Field | Normal view | Controlled handling |
|---|---|---|
| Customer name | First Unicode grapheme plus mask, preserve spelling | Full name only on explicitly approved reason/scope |
| Phone | Last two digits plus mask | Exact normalized stored phone only under reveal |
| Email | Mask local part and domain; emit no rare domain labels | Exact stored value only under reveal |
| Kakao ID | Mask in full | Reveal only if the existing contact channel exists and owner approves |
| Special request | Presence flag | Keep outside contact reveal V1. Separate future controlled flow if approved. |
| Closure explanation, internal notes | Bounded sensitive text visible only to lead scope where approved | Escape plain text, exclude from logs, exports and audit metadata |
| Consent | Version/acceptance/time/locale only | No raw intake body or transport metadata |

Treat travel dates, guest counts, reference, staff identity and route metadata as internal. Use safe allowlists for all public-derived values. Future UI keeps disclosed values in RAM only, clears on navigation, close, scope change, logout and expiry, disables telemetry and cache, and displays text without HTML injection. Audit covers lead, reason, selected field group, actor, timestamp and request ID, never payload contents.

## B3 · Manual assignment

Only ADMIN may assign an active eligible employee, reassign or set null. Recommend active CONSULTANT only, preserving ADMIN global access independently. Closed lead assignment changes are denied until reopened. Preserve a disabled assignee for history; their revoked sessions see nothing and ADMIN may reassign eligible active leads. Assignment reads target eligibility and lead version under the same guard. On no-op, keep version and avoid duplicate events.

## B4 · Lifecycle and closure

Proposed strict adjacent forward transitions; S is ADMIN or assigned CONSULTANT. C is dedicated close with typed reason; R is ADMIN-only reopen to the stored prior active status. Every mutation requires If-Match, records safe actor, time, from/to metadata, appends operational and audit events, and increments version once. N is a validated no-op with no event or version change; dash is denied.

| From / to | NEW | CONTACTED | CONSULTING | QUOTED | CONFIRMED | CLOSED |
|---|---|---|---|---|---|---|
| NEW | N | S | — | — | — | C |
| CONTACTED | — | N | S | — | — | C |
| CONSULTING | — | — | N | S | — | C |
| QUOTED | — | — | — | N | S | C |
| CONFIRMED | — | — | — | — | N | C |
| CLOSED | R* | R* | R* | R* | R* | — |

R* allows only the exact stored previous state. Legacy records missing it return a conflict pending explicit recovery policy. C accepts CUSTOMER_CANCELLED, NO_RESPONSE, NOT_INTERESTED, DUPLICATE, INVALID_REQUEST, SPAM, OTHER. OTHER requires bounded reason detail. Preserve assignment and historical closure events on reopen; clear current closure fields. CONFIRMED signifies consultation intent and confers no booking or payment. Audit and activity store reason codes, never free-text closure details.

## B5 · Notes and activity

Append-only scoped notes with author, timestamp, operation UUID and bounded plain text (proposed 1–2,000 characters). Note creation locks and rechecks parent scope, but does not bump lead version. Exact operation replay returns the existing note, changed payload conflicts. Recommend closed notes read-only. Operational history is a separate safe projection of receipt, assignment, status, closure, reopening and note-creation metadata. Keep security-only disclosure decisions and failed privileged requests in restricted audit.

## B6 · Dashboard

Compute real scoped SQL aggregates with one MVCC snapshot and UTC storage. Propose Seoul reporting boundaries and half-open `[from,to)`, default 30/max 90 days. Use received count in the window, current-status breakdown for that same cohort, recent masked lead summaries, and ADMIN unassigned count. Include explicit `asOf`, time zone and denominators. Zero-safe empty result, no cross-scope totals. Prefer direct indexed queries, with separate performance validation before projections or cache.

## B7 · Transactions, optimistic locking, grants and threat controls

Use strong version ETags and 428/412 for missing/stale preconditions after scope authorization. Keep mutation and mandatory audit in one transaction. Treat changes to assignment and employee status as security boundaries. Order locks by shared 03.3A guard, live session/role, scoped lead row, then target employee, and append audit/activity before commit. Bound lock waits. Use separate Admin data credentials or another explicitly reviewed containment model. Use typed, parameterized values, bounded filters/date windows, route/IP/actor caps and safe request correlation. Threats evaluated include object-scope violations, contact leakage, stale permissions, retry duplication, schema overgrants, audit tampering and aggregate enumeration. [Transactions and migrations](../../audit-evidence/task03.3b-focused-source-security-audit/database-and-lock-design.md) · [Threat and findings](../../audit-evidence/task03.3b-focused-source-security-audit/security-findings.md).

## B8 · Verification and regression

Phase 0 passed API typecheck, 10 backend unit/injection tests, 39 web tests and four public contract validations. Mutating PostgreSQL and browser suites were reviewed from prior evidence and deferred to implementation. Future gates cover exact scope and masked fields, audit failure, lifecycle, note retry, dashboard timezone, real races and outage recovery, plus 03.1, 03.2 and 03.3A regression. [Nonmutating tests](../../audit-evidence/task03.3b-focused-source-security-audit/nonmutating-checks.txt) · [Verification plan](../../audit-evidence/task03.3b-focused-source-security-audit/verification-plan.md).

## API, migrations and release sequence

Proposed 11 endpoint contracts and additive plan 003–005 are included in the evidence. Preserve existing public V1 and migration checksums. Future sequence is B0 stable checkout and live regression baseline, B1 additive/query foundation, B2 privacy authorization, B3 assignment, B4 lifecycle, B5 notes/history, B6 dashboard, B7 concurrency/security and B8 public/auth regression plus handoff. Each stage requires dedicated synthetic SQL coverage before downstream reliance. [API and contracts](../../audit-evidence/task03.3b-focused-source-security-audit/proposed-api-inventory.md) · [Additive ERD](../../audit-evidence/task03.3b-focused-source-security-audit/database-and-lock-design.md).

## Canonical scope, owner choices and production limitations

All 58 requirements use the preserved canonical wording, with separate dispositions for current foundation, proposed B, deferred C and cross-phase checks. The owner decision register covers the 30 unresolved choices with defaults for review. Production-only work in 03.5 includes Supabase privilege/RLS and TLS checks, connection/multi-instance limiter topology, Argon2 host load, proxy cookie/Origin routing, audit retention, incident recovery, session cleanup and operational backups. No production evidence is claimed. [58 requirements](../../audit-evidence/task03.3b-focused-source-security-audit/parent-requirement-traceability.md) · [Decision register](../../audit-evidence/task03.3b-focused-source-security-audit/owner-decision-register.md).

## Final source and runtime integrity

No application implementation, migration execution, persistent test writes or dependency changes occurred. Both task-owned PostgreSQL processes were stopped by verified identity. The preserved portable distribution and cluster data remain available. [Hash comparison](../../audit-evidence/task03.3b-focused-source-security-audit/hash-comparison.txt) · [Git final](../../audit-evidence/task03.3b-focused-source-security-audit/git-final.txt) · [Runtime shutdown](../../audit-evidence/task03.3b-focused-source-security-audit/runtime-final-state.txt).

## Readiness

The final checkout integrity gate failed. Reconcile the reported HEAD and index transition on the intended stable checkout before accepting this audit as an implementation baseline. Review the proposed disclosure, lifecycle, time semantics and privileges before separately authorizing B implementation.
