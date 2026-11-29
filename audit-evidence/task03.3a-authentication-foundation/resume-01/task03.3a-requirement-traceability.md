# Task 03.3A requirement traceability

| ID | Requirement | Preflight result |
|---|---|---|
| A1 | Accept Source Audit COMPLETE_WITH_LIMITATIONS. | Reviewed in preflight |
| A2 | Inspect the four modified frontend files and twelve removed paths without restoring them. | Reviewed in preflight |
| A3 | Generate a new SHA-256 baseline for tracked and untracked source. | Reviewed in preflight |
| A4 | Reconcile the canonical 58 parent requirements. | Reviewed in preflight |
| A5 | Restore isolated local PostgreSQL testing capability before implementation. | PASSED. Two PostgreSQL 17.12 clusters verified. |
| A6 | Work email as login identifier. | BLOCKED by source drift during Stage A0. |
| A7 | Argon2id with configuration benchmarking. | BLOCKED by source drift during Stage A0. |
| A8 | Prefer the `argon2` package if compatible. | BLOCKED by source drift during Stage A0. |
| A9 | Secure CLI bootstrap for the first ADMIN. | BLOCKED by source drift during Stage A0. |
| A10 | No default accounts or passwords. | BLOCKED by source drift during Stage A0. |
| A11 | ADMIN provisions employee accounts. | BLOCKED by source drift during Stage A0. |
| A12 | Single-use temporary passwords with 24-hour validity. | BLOCKED by source drift during Stage A0. |
| A13 | Mandatory first-login password change. | BLOCKED by source drift during Stage A0. |
| A14 | ADMIN-assisted password reset without automatic email. | BLOCKED by source drift during Stage A0. |
| A15 | Protect the last active ADMIN from disablement or demotion. | BLOCKED by source drift during Stage A0. |
| A16 | Cryptographically random 32-byte opaque session tokens. | BLOCKED by source drift during Stage A0. |
| A17 | Persist only session token digests in PostgreSQL. | BLOCKED by source drift during Stage A0. |
| A18 | Thirty-minute idle session timeout. | BLOCKED by source drift during Stage A0. |
| A19 | Eight-hour absolute session timeout. | BLOCKED by source drift during Stage A0. |
| A20 | HttpOnly, Secure production and SameSite Strict cookies. | BLOCKED by source drift during Stage A0. |
| A21 | Cookie Path `/api/v1/admin/`. | BLOCKED by source drift during Stage A0. |
| A22 | Production cookie name `__Secure-sez_admin`. | BLOCKED by source drift during Stage A0. |
| A23 | Synchronizer CSRF tokens and Origin validation. | BLOCKED by source drift during Stage A0. |
| A24 | Anonymous login CSRF challenge. | BLOCKED by source drift during Stage A0. |
| A25 | Session rotation and revocation. | BLOCKED by source drift during Stage A0. |
| A26 | Revoke sessions on disablement, password reset and role changes. | BLOCKED by source drift during Stage A0. |
| A27 | Login rate limiting and bounded Argon2 concurrency. | BLOCKED by source drift during Stage A0. |
| A28 | ADMIN and CONSULTANT roles only. | BLOCKED by source drift during Stage A0. |
| A29 | Deny-by-default Fastify authorization. | BLOCKED by source drift during Stage A0. |
| A30 | Current employee status and role verification on protected requests. | BLOCKED by source drift during Stage A0. |
| A31 | Additive employees, employee sessions and security audit migrations. | BLOCKED by source drift during Stage A0. |
| A32 | Preserve migration 001 unchanged. | BLOCKED by source drift during Stage A0. |
| A33 | Shared Admin contracts under `packages/contracts/admin/v1/`. | BLOCKED by source drift during Stage A0. |
| A34 | Admin availability independent of public intake. | BLOCKED by source drift during Stage A0. |
| A35 | Employee management API included. | BLOCKED by source drift during Stage A0. |
| A36 | No Lead Management API. | BLOCKED by source drift during Stage A0. |
| A37 | Authentication tests against real PostgreSQL. | BLOCKED by source drift during Stage A0. |
| A38 | Session fixation, rotation, expiration and revocation tests. | BLOCKED by source drift during Stage A0. |
| A39 | CSRF and unauthorized access tests. | BLOCKED by source drift during Stage A0. |
| A40 | Concurrent last-ADMIN protection tests. | BLOCKED by source drift during Stage A0. |
| A41 | Password reset and employee disablement tests. | BLOCKED by source drift during Stage A0. |
| A42 | Database outage and fail-closed tests. | BLOCKED by source drift during Stage A0. |
| A43 | Task 03.1 and Task 03.2 regression. | 49 unit/injection/model tests and contract validation passed. PostgreSQL public integration passed. |
| A44 | No Admin UI. | Boundary observed |
| A45 | No customer frontend changes. | Boundary observed |
| A46 | No production Supabase connection or real PII. | Boundary observed |
| A47 | No Task 03.3B, 03.3C, 03.4, 04 or 05. | Boundary observed |
| A48 | No commit, push, deployment or ViVu impact. | Boundary observed |
| A49 | Implementation report, test evidence and final hash verification. | Preflight report, evidence and final hashes recorded |
