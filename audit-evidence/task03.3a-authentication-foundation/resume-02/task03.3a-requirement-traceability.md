# Task 03.3A requirement traceability

| ID | Requirement | Preflight result |
|---|---|---|
| A1 | Accept Source Audit COMPLETE_WITH_LIMITATIONS. | VERIFIED |
| A2 | Inspect the four modified frontend files and twelve removed paths without restoring them. | VERIFIED |
| A3 | Generate a new SHA-256 baseline for tracked and untracked source. | VERIFIED |
| A4 | Reconcile the canonical 58 parent requirements. | VERIFIED |
| A5 | Restore isolated local PostgreSQL testing capability before implementation. | VERIFIED |
| A6 | Work email as login identifier. | IMPLEMENTED |
| A7 | Argon2id with configuration benchmarking. | IMPLEMENTED |
| A8 | Prefer the `argon2` package if compatible. | VERIFIED fallback to Node native Argon2id following npm registry denial in sandbox |
| A9 | Secure CLI bootstrap for the first ADMIN. | IMPLEMENTED, PostgreSQL bootstrap behavior tested, manual masked console not exercised |
| A10 | No default accounts or passwords. | IMPLEMENTED |
| A11 | ADMIN provisions employee accounts. | IMPLEMENTED |
| A12 | Single-use temporary passwords with 24-hour validity. | IMPLEMENTED |
| A13 | Mandatory first-login password change. | IMPLEMENTED |
| A14 | ADMIN-assisted password reset without automatic email. | IMPLEMENTED |
| A15 | Protect the last active ADMIN from disablement or demotion. | IMPLEMENTED |
| A16 | Cryptographically random 32-byte opaque session tokens. | IMPLEMENTED |
| A17 | Persist only session token digests in PostgreSQL. | IMPLEMENTED |
| A18 | Thirty-minute idle session timeout. | IMPLEMENTED |
| A19 | Eight-hour absolute session timeout. | IMPLEMENTED |
| A20 | HttpOnly, Secure production and SameSite Strict cookies. | IMPLEMENTED |
| A21 | Cookie Path `/api/v1/admin/`. | IMPLEMENTED |
| A22 | Production cookie name `__Secure-sez_admin`. | IMPLEMENTED |
| A23 | Synchronizer CSRF tokens and Origin validation. | IMPLEMENTED |
| A24 | Anonymous login CSRF challenge. | IMPLEMENTED |
| A25 | Session rotation and revocation. | IMPLEMENTED |
| A26 | Revoke sessions on disablement, password reset and role changes. | IMPLEMENTED |
| A27 | Login rate limiting and bounded Argon2 concurrency. | IMPLEMENTED |
| A28 | ADMIN and CONSULTANT roles only. | IMPLEMENTED |
| A29 | Deny-by-default Fastify authorization. | IMPLEMENTED |
| A30 | Current employee status and role verification on protected requests. | IMPLEMENTED |
| A31 | Additive employees, employee sessions and security audit migrations. | IMPLEMENTED |
| A32 | Preserve migration 001 unchanged. | IMPLEMENTED |
| A33 | Shared Admin contracts under `packages/contracts/admin/v1/`. | IMPLEMENTED |
| A34 | Admin availability independent of public intake. | IMPLEMENTED |
| A35 | Employee management API included. | IMPLEMENTED |
| A36 | No Lead Management API. | VERIFIED |
| A37 | Authentication tests against real PostgreSQL. | PASSED in local tests and browser smoke |
| A38 | Session fixation, rotation, expiration and revocation tests. | PASSED in local tests and browser smoke |
| A39 | CSRF and unauthorized access tests. | PASSED in local tests and browser smoke |
| A40 | Concurrent last-ADMIN protection tests. | PASSED in local tests and browser smoke |
| A41 | Password reset and employee disablement tests. | PASSED in local tests and browser smoke |
| A42 | Database outage and fail-closed tests. | PASSED in local tests and browser smoke |
| A43 | Task 03.1 and Task 03.2 regression. | PASSED in local tests and browser smoke |
| A44 | No Admin UI. | VERIFIED |
| A45 | No customer frontend changes. | VERIFIED |
| A46 | No production Supabase connection or real PII. | VERIFIED |
| A47 | No Task 03.3B, 03.3C, 03.4, 04 or 05. | VERIFIED |
| A48 | No commit, push, deployment or ViVu impact. | VERIFIED |
| A49 | Implementation report, test evidence and final hash verification. | VERIFIED |
