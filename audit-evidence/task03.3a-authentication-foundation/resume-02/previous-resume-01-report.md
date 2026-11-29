# Task 03.3A · Admin Authentication Foundation

**TASK03_3A_BLOCKED · IMPLEMENTATION_BLOCKED · STAGE_A0_BLOCKED**

## A–B. Executive summary and approved scope

The approved monorepo mapping is verified. PostgreSQL Portable 17.12 was acquired from EDB, verified against the vendor SHA-256, and used for separate development and integration-test clusters. The existing public PostgreSQL integration suite passed. During Stage A0, the active checkout independently moved from `refactor/enterprise-monorepo` to `main`, including protected API and contract file changes. The source protection gate did not pass and Admin implementation was not started.

## Previous blocked execution

The prior run stopped on the old directory assumptions and absence of a verified PostgreSQL runtime. Its baseline had 10 backend and 39 web tests passing, without real PostgreSQL verification. Its report was preserved byte-for-byte before this update. [Historical snapshot](audit-evidence/task03.3a-authentication-foundation/resume-01/previous-blocked-report.md).

## Owner-approved remediation

The API is in `apps/api/`, public frontend in `apps/web/`, shared contracts in `packages/contracts/`, and `apps/admin/` is reserved for 03.3C. The 25 decisions authorize an official portable ZIP, isolated local runtime and continued implementation only after all Stage A0 gates pass. [Decision register](audit-evidence/task03.3a-authentication-foundation/resume-01/remediation-requirement-traceability.md).

## C–E. Stage A0 gate, repository integrity and PostgreSQL

| Gate | Result |
|---|---|
| Approved monorepo, API, customer web and contracts paths | VERIFIED |
| Fresh source and index baselines, canonical traceability | CREATED |
| Verified vendor integrity and binary compatibility | PASSED |
| Development and integration-test loopback isolation | VERIFIED |
| Migration/runtime role separation, schema and migration checksum | VERIFIED for the two isolated targets |
| Existing PostgreSQL integration, API and frontend baseline | PASSED |
| Stable protected source and Git state through preflight | BLOCKED |
| Production database, VPS or ViVu access | NONE |

Initial branch and HEAD were `refactor/enterprise-monorepo` and `96e4788f7d1e951eba40a35a519f315d2c3e2dd3`. The API migration entry point disappeared during a preflight invocation and was visible again after the branch moved to `main` at `c98f35df4a2fa4afba6b9835ae7095e290754873`. The initial staged deletion entry was no longer present. This task did not change branches or the index, restore files, or replace the baseline. The final byte-level comparison shows 117 unchanged paths, 216 changed paths and 22 added paths. These counts measure bytes, not semantic diffs. The drift affects implementation input paths, including the API and contracts. The final `git diff --check` passed. [Hash comparison](audit-evidence/task03.3a-authentication-foundation/resume-01/hash-comparison.txt) · [Git baseline](audit-evidence/task03.3a-authentication-foundation/resume-01/git-baseline.txt) · [Final Git state](audit-evidence/task03.3a-authentication-foundation/resume-01/git-final.txt).

### PostgreSQL Portable provenance

EDB PostgreSQL 17.12-2 Windows x64 archive matched the published checksum `520c8c6f19abb3b31fa83ec5e486e2f769eedd7593d94e60a7cda8a5bfb4df91`. Its scoped ZIP structure and required tools were inspected before extraction and execution. Running PostgreSQL reported 17.12 and x86_64 Windows. [EDB binaries](https://www.enterprisedb.com/download-postgresql-binaries) · [Vendor checksum](https://get.enterprisedb.com/postgresql/postgresql-17.12-2-windows-x64-binaries.zip.sha256) · [Integrity evidence](audit-evidence/task03.3a-authentication-foundation/resume-01/postgresql-binary-integrity.txt).

| Cluster | Bind | Database | Roles |
|---|---|---|---|
| Development | 127.0.0.1:55431 | superez_lead_dev | superez_dev_bootstrap, superez_dev_migrator, superez_dev_runtime |
| Integration | 127.0.0.1:55432 | superez_lead_test | superez_test_bootstrap, superez_test_migrator, superez_test_runtime |

Both clusters have separate data directories and credentials, loopback SCRAM rules, UTF-8 encoding and UTC. Catalog queries verified the migrator owns the application schema, the runtime role can insert leads, and the runtime role cannot create objects in that schema or update migration history. The existing migration 001 matched its normalized SQL checksum and a repeat migration applied nothing. [Development catalog](audit-evidence/task03.3a-authentication-foundation/resume-01/postgresql-dev-verification.txt) · [Integration catalog](audit-evidence/task03.3a-authentication-foundation/resume-01/postgresql-runtime-verification.txt).

## F–U. Resumed implementation

| Required report area | Result |
|---|---|
| F Architecture | Fastify monorepo paths verified. Admin plugin deferred at A0 gate. |
| G Database migrations | Existing 001 exercised. No additive migration. |
| H Employee identity model | A1 blocked. |
| I Argon2id | Provider selection, settings and benchmark pending. |
| J First-ADMIN bootstrap | A2 blocked. |
| K Employee provisioning | A2 blocked. |
| L Authentication API | No endpoints added. |
| M Session architecture | A3 blocked. |
| N Cookie security | A3 blocked. |
| O CSRF | A3 blocked. |
| P RBAC | A4 blocked. |
| Q Employee management API | No endpoints added. |
| R Last-ADMIN protection | A4 blocked. |
| S Security audit | No Admin audit table or transaction changes. |
| T Logging and data protection | Existing synthetic public log verification passed. Admin logging pending. |
| U Contracts and OpenAPI | Public V1 validated. No Admin contracts or Swagger changes. |

## V–Y. Tests, concurrency, failure recovery and regression

- API typecheck passed. Backend unit/injection **10/10**, customer web **39/39**, and public contract validation **4/4** passed. [Baseline transcript](audit-evidence/task03.3a-authentication-foundation/resume-01/baseline-tests.txt).
- Real PostgreSQL public intake **1/1** passed. It exercised a concurrent one-create/nine-replay case, conflicting payloads, persistence across pool/listener restart, and rollback after an outbox write failure. [Integration transcript](audit-evidence/task03.3a-authentication-foundation/resume-01/public-postgresql-baseline.txt).
- Task 03.2 model, consultation transport and public API compatibility baselines passed. Full browser-to-database verification was not rerun.
- Admin auth, employee concurrence, last-ADMIN, session revocation, audit atomicity and outage/recovery verification are pending. A5 captured baseline evidence only.

## Z. Updated requirement traceability

[58 parent requirements](audit-evidence/task03.3a-authentication-foundation/resume-01/parent-requirement-traceability.md) · [49 Task 03.3A requirements](audit-evidence/task03.3a-authentication-foundation/resume-01/task03.3a-requirement-traceability.md) · [25 remediation decisions](audit-evidence/task03.3a-authentication-foundation/resume-01/remediation-requirement-traceability.md). Lead management and Admin UI remain deferred.

## AA–AD. Dependencies, performance, blockers and final Git verification

No package or lockfile edits were made by this task. Argon2id benchmarking and Admin performance verification are pending. The task changed the canonical report, added resume evidence and created project-ignored portable/test runtime files under `.local/postgres/`. The source reconciliation conflict is the implementation blocker. No Admin or frontend code was changed by this task. [Change comparison](audit-evidence/task03.3a-authentication-foundation/resume-01/hash-comparison.txt).

### Final runtime state

Both project-owned clusters were stopped with targeted `pg_ctl stop -m fast` and each status check returned no server running. The portable archive, verified distribution and cluster data were preserved under `.local/postgres/`. PostgreSQL was launched using the absolute verified `postgres.exe -D <absolute-cluster-dir>` path because `pg_ctl start` could not create its restricted token in this environment. Check the exact configured loopback port, data directory and readiness before connecting. Reuse the corresponding ignored dev/test environment file without disclosing its values. From `apps/api`, run `node --env-file=../../.local/postgres/test.env --test tests/integration/postgres.test.ts` only after verifying the test cluster and role. The integration suite closed the HTTP listeners it created. [Shutdown evidence](audit-evidence/task03.3a-authentication-foundation/resume-01/runtime-final-state.txt).

## AE. Handoff

Resume A0 on the intended stable checkout, comparing against the captured drift and collecting a new explicitly identified baseline. Restart and verify the preserved local test clusters as needed. Proceed to A1 only once the source and DB gates pass together. Task 03.3B remains dependent on implementation and security verification of 03.3A.
