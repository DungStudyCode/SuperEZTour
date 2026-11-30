# Task 03.3A · Admin Authentication Foundation

**TASK03_3A_COMPLETE_WITH_LIMITATIONS · READY_FOR_OWNER_REVIEW · STAGE_A0_PASS**

## A. Executive summary

Resume 02 reconciled the stable monorepo on `main`, reused two verified PostgreSQL Portable clusters and completed the local authentication, session, employee RBAC and security audit foundation. Real PostgreSQL tests exercised concurrent credential and employee mutations, audit rollback and outage recovery. Task 03.3B and 03.3C remain deferred.

## B. Approved scope and prior executions

The original run stopped on stale directory assumptions and lack of verified PostgreSQL. Resume 01 resolved both, then stopped when branch, HEAD and protected-source bytes changed during preflight. That report is preserved as an [exact snapshot](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/previous-resume-01-report.md). Resume 02 authorizes the existing monorepo, explicitly selects `main` and reuses the portable distribution. [26 Resume 02 decisions](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/resume-02-decision-traceability.md).

## C. Preflight and Stage A0

Current paths are `apps/api/`, `apps/web/` and `packages/contracts/`. `apps/admin/` is reserved for future work. The phase verified branch, HEAD, index, source baseline, history, prior evidence, database authenticity, both cluster targets and roles, migration checksum, test schema, API/web/contracts and real-PG intake. No production database, VPS or ViVu was contacted. [Stage A0 gate](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/stage-a0-gate.txt).

## D. Git reconciliation

HEAD is `c98f35df4a2fa4afba6b9835ae7095e290754873`. The earlier `96e4788` and `c98f35d` each have one unique commit relative to common base `e32bfc3`. The logs do not indicate a merge between them. Matching both old hashes against the current bytes normalized to LF or CRLF identifies all **216** historical modifications as line-ending-only. The **22** additions belong to the committed monorepo state and **117** historical paths were unchanged. The classification uses the two preserved working-tree manifests, current content and Git evidence. [Git history](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/git-history.txt) · [Per-path classifications](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/historical-path-classification.txt).

## E. PostgreSQL reuse

EDB Windows x64 distribution 17.12-2 matched the vendor archive digest again. Executables used for startup/shutdown were compared with the corresponding verified archive entries. SQL and filesystem checks verified the data directories, startup identity, loopback host, version, roles, UTF-8, UTC and SCRAM. Dev is on 55431 with `superez_lead_dev`; test is on 55432 with `superez_lead_test`. Each has its own bootstrap, migration and runtime role. No new installation, cluster initialization or system service. [Vendor SHA-256](https://get.enterprisedb.com/postgresql/postgresql-17.12-2-windows-x64-binaries.zip.sha256) · [Dev identity](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/postgresql-dev.txt) · [Test identity](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/postgresql-test.txt).

## F. Architecture and files

Fastify registers the separate Admin plugin only when explicitly enabled for local synthetic work. The configuration gate is independent from public intake and refuses production activation. New Admin code lives in `apps/api/src/modules/admin/{bootstrap,password,routes,store}.ts`. API composition, config and example env were extended. The phase also added the local benchmark, API docs, PostgreSQL integration tests, Admin V1 contract schemas and documentation. The contracts package now exports Admin V1. [File-level integrity](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/hash-comparison.txt).

## G. Database migrations

Migration `002_admin_identity.sql` adds `superez_admin` with employees, employee sessions, employee security audit and bounded anonymous login challenges. Migration 001 and the public consultation V1 contract files retain their baseline hashes. Applied 002 to the two isolated databases. Migration replay applied no further changes. [Dev schema and privileges](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/admin-schema-dev.txt) · [Test schema and privileges](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/admin-schema-test.txt).

## H. Employee identity model

Normalized work email is unique. Roles are ADMIN and CONSULTANT. Active/disabled status, credential generation, temporary expiry/consumption and record version are stored explicitly. Validators bound length, reject context-invalid changes, and use explicit safe DTOs. Employee actions use If-Match and return 428 for omitted preconditions and 412 for stale versions.

## I. Argon2id

The local password provider is Node v24.11.0 asynchronous Argon2id because npm registry access failed in the sandbox. No packages were added. The selected profile uses 64 MiB, three passes, four lanes, 16-byte salts and 32-byte outputs in versioned PHC format. Two jobs are allowed concurrently. Measured 118.6 ms hash, 122.3 ms verification and 212.2 ms for two concurrent verifications on the local Ryzen 7 7435HS. Observed peak RSS delta was 65.4 MiB during the sampled burst. Public readiness was 1.6 ms baseline and 1.8 ms peak sampled under load. The third job was rejected. [Benchmark](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/argon2-benchmark.txt).

## J. First-ADMIN bootstrap

The local CLI checks the expected role, cluster marker and database identity. It prompts for account identity and masked password confirmation. The database bootstrap operation creates the first ADMIN and audit record atomically. A real PostgreSQL race verified that only one bootstrap can succeed. The interactive console masking itself was not manually exercised.

## K. Employee provisioning

An ADMIN provisions staff or resets their credentials with a one-time random password returned only in that issuance response. It lasts 24 hours, is consumed atomically and creates a restricted session. The employee must set a permanent password to gain normal permissions. Reactivation never restores revoked sessions or expired credentials. No delivery service was added.

## L. Authentication API

Under `/api/v1/admin`, GET `/auth/csrf`, POST `/auth/login`, GET `/auth/me`, POST `/auth/change-password` and POST `/auth/logout` implement the approved flow. Unauthorized login outcomes expose a generic error. Capacity and rate failures provide safe retry guidance.

## M. Session architecture

Sessions use fresh 32-byte opaque tokens with persisted digests only and a separate CSRF digest. Database time enforces 30-minute idle and eight-hour absolute expiration. Updates are bounded to once per minute. Credential changes rotate the current session and revoke others. Role changes, disablement, reset and explicit revocation check current status and credential generation.

## N. Cookies

Session and anonymous cookies are HttpOnly, host-only and SameSite Strict with the Admin API path. HTTPS local verification exercised Secure and the `__Secure-sez_admin` naming policy. Authorized loopback HTTP uses a separate name. Logout clears the matching cookie.

## O. CSRF

Anonymous CSRF tokens bind to an independent browser cookie, expire after five minutes and are consumed once with an atomic delete. Mutations require exact Origin, JSON and the session synchronizer header. No credentialed CORS was enabled. Tests cover expiry, replay, concurrent consumption, browser binding, cross-session token rejection, rotation and Origin denial.

## P. RBAC

An authenticated CONSULTANT or ADMIN can access their own session endpoints. Employee routes require an active unrestricted ADMIN. A password-change-required session can only access its own identity, CSRF, logout and password change. Security writes recheck the actor inside the transaction. There is no Lead Management API in this phase.

## Q. Employee API

GET/POST `/employees`, GET `/employees/:employeeId`, PATCH `/employees/:employeeId/profile` and explicit POST actions `change-role`, `disable`, `reactivate`, `reset-password` and `revoke-sessions` are implemented.

## R. Last-ADMIN concurrency

Bootstrap and security-sensitive writes share a transaction-scoped lock. Each mutation rereads actor and target under that lock. Parallel disablement and demotion returned one success and left one active ADMIN in PostgreSQL. The last ADMIN with a usable permanent credential is also protected from removal or reset.

## S. Security audit

Successful authentication and protected writes commit with mandatory audit. Fault injection revoked audit INSERT to verify transaction rollback and absence of a successful login cookie. Catalog checks confirmed runtime INSERT with no audit SELECT, UPDATE or DELETE. Some rejected requests are audited with bounded per-IP write limits.

## T. Logging and data protection

Operational logs carry route templates, status, duration and request IDs. The integration test checked captured logs and audit for synthetic credentials, session/CSRF values and email. Responses use no-store and explicit serialization schemas. Temporary passwords are returned only on creation/reset.

## U. Contracts and OpenAPI

Admin V1 schemas live in `packages/contracts/admin/v1/`. The local OpenAPI endpoint was exercised and displayed auth and employee operations. Public V1 remains separate and production docs stay disabled. [Admin contract](../../../packages/contracts/admin/v1/README.md).

## V. Tests

API typecheck/build and four public contract artifacts passed. API unit/injection **10/10**, web **39/39**, public PostgreSQL **1/1**, and Admin PostgreSQL **2/2** passed. Each Admin test case contains multiple assertions and concurrent operations. [API/web/contracts](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/final-regression.txt) · [Admin integration](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/admin-postgresql-final.txt).

## W. Concurrency verification

Ran PostgreSQL races for first bootstrap, duplicate normalized employee creation, temporary credential consumption, login versus reset, password change versus reset and last-ADMIN removal. Verified persisted administrator count, unique employee outcome, stale versions and revocation of affected credentials or sessions. Audit failure restored the pre-mutation employee state.

## X. Real database failure and recovery

Stopped only the test cluster. Admin login, identity and mutation returned 503, liveness returned 200 and readiness returned 503. Restarting the same test cluster restored readiness and authorized sessions. Previously revoked sessions stayed invalid.

## Y. Task 03.1 and Task 03.2 regression

Public PostgreSQL replay, conflict, durable receipt and six-table atomicity tests passed. Chrome DevTools opened the Korean Hanoi consultation form, submitted synthetic inputs with consent, received same-origin HTTP 201 and displayed the localized receipt. The isolated PostgreSQL join verified one corresponding complete lead, private record, consent, idempotency record, activity and outbox event. No comprehensive cinematic visual suite was run. [Public PostgreSQL](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/public-postgresql-final.txt) · [Browser smoke](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/browser-postgresql-smoke.txt).

## Z. Traceability

[58 parent requirements](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/parent-requirement-traceability.md) · [49 Task 03.3A requirements](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/task03.3a-requirement-traceability.md) · [25 Resume 01 decisions](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/resume-01-decision-traceability.md) · [26 Resume 02 decisions](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/resume-02-decision-traceability.md).

## AA. Dependencies

No dependency or lockfile changes. The shared contracts package gained an Admin V1 export. Native Argon2 uses the existing pinned Node 24 major path. Benchmark the target host before changing its workload cap or enabling future production use. [Node Crypto API](https://nodejs.org/docs/latest-v24.x/api/crypto.html).

## AB. Performance

The local benchmark sampled elapsed time, RSS, process CPU, readiness latency and saturation. It is a local smoke measurement, not a production capacity assessment. Rate limiting and KDF caps apply per process. The synthetic browser lead regression was measured separately from KDF load.

## AC. Limitations

Manual password prompt interaction and production-host performance were not exercised. The preferred third-party Argon2 package could not be fetched in the restricted npm environment, so implementation uses Node's Argon2id. No production infrastructure, Docker service deployment, or Admin UI verification was in this milestone. Limited browser regression covered the Hanoi submission flow.

## AD. Final integrity and runtime

HEAD and index comparison passed. Only allowlisted Admin sources, documentation, contract export and evidence changed. Existing frontend, migration 001, consultation V1 and historical evidence were preserved. Both PostgreSQL clusters and all temporary API/Vite listeners were stopped. The portable distribution and isolated database files remain available under `.local/postgres/`. [Source comparison](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/hash-comparison.txt) · [Runtime shutdown](../../../audit-evidence/task03.3a-authentication-foundation/resume-02/runtime-final-state.txt).

## AE. Handoff

Review 03.3A and confirm acceptance before starting 03.3B. The next subphase depends on scoped lead authorization, masked responses, contact-reveal audit and concurrent lead mutation tests atop this foundation. [Local operation and recovery](../../../apps/api/ADMIN_AUTHENTICATION.md).
