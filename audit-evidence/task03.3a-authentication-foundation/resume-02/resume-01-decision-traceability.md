# Remediation decision traceability

| ID | Owner-approved decision | Disposition |
|---|---|---|
| R1 | Accept the previous `TASK03_3A_BLOCKED` report. | VERIFIED |
| R2 | Officially adopt the current Enterprise Monorepo architecture. | VERIFIED |
| R3 | Use `apps/api/` instead of `backend/`. | VERIFIED |
| R4 | Use `packages/contracts/` instead of `contracts/`. | VERIFIED |
| R5 | Place the future Admin application in `apps/admin/`. | DEFERRED_BY_SCOPE |
| R6 | Verify the actual customer frontend location without moving it. | VERIFIED |
| R7 | Do not restore the old repository structure. | VERIFIED |
| R8 | Preserve all staged, unstaged and untracked owner changes. | VERIFIED for task writes; external source changed |
| R9 | Do not restore or overwrite `Interactive3DMap.jsx`. | VERIFIED |
| R10 | Establish an isolated local PostgreSQL environment from an official source. | VERIFIED |
| R11 | Verify PostgreSQL version and binary integrity before execution. | VERIFIED |
| R12 | Separate development and integration-test databases. | VERIFIED |
| R13 | Separate runtime and migration database roles. | VERIFIED |
| R14 | Do not install Windows Services or modify global PATH. | VERIFIED |
| R15 | Do not use Administrator privileges without separate approval. | VERIFIED |
| R16 | Use synthetic data only. | VERIFIED |
| R17 | Verify PostgreSQL catalogs, migration checksums and database privileges. | VERIFIED |
| R18 | Rerun the complete applicable baseline tests, including real PostgreSQL integration tests. | PASSED for unit, contract and real PostgreSQL baseline; full browser E2E not run |
| R19 | Generate a new SHA-256 source baseline before implementation. | VERIFIED |
| R20 | Automatically continue Stage A1–A5 after all mandatory Stage A0 gates pass. | BLOCKED by concurrent branch, HEAD and protected source change |
| R21 | Preserve all 49 Task 03.3A requirements and all 58 parent Task 03.3 requirements. | VERIFIED |
| R22 | Do not implement Task 03.3B or Task 03.3C. | VERIFIED |
| R23 | Do not connect to production Supabase, VPS or ViVu. | VERIFIED |
| R24 | Do not commit, push, stage or deploy. | VERIFIED |
| R25 | Update the implementation report and test evidence. | IMPLEMENTED |
