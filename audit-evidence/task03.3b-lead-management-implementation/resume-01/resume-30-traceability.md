# Resume 01 owner decisions

| ID | Exact decision | Evidence |
|---|---|---|
| R1 | Accept the current Task 03.3B BLOCKED report. | r0-resume-preflight and final-source-integrity |
| R2 | Accept reconciliation of 67 changed paths and 436 protected files. | r0-resume-preflight and final-source-integrity |
| R3 | Continue on branch main. | r0-resume-preflight and final-source-integrity |
| R4 | Reuse the B0 baseline if HEAD, index and SHA-256 remain consistent. | r0-resume-preflight and final-source-integrity |
| R5 | Do not repeat the full Focused Source & Security Audit. | r0-resume-preflight and final-source-integrity |
| R6 | Reuse PostgreSQL Portable 17.12. | protected inventory and disposable registration |
| R7 | Preserve both existing clusters and ports. | protected inventory and disposable registration |
| R8 | Protect superez_lead_dev and superez_lead_test. | protected inventory and disposable registration |
| R9 | Do not delete the pre-existing login challenge. | protected inventory and disposable registration |
| R10 | Create a disposable test database inside the existing test cluster. | protected inventory and disposable registration |
| R11 | Use a unique database name containing an execution ID. | protected inventory and disposable registration |
| R12 | Use dedicated least-privilege test roles. | protected inventory and disposable registration |
| R13 | Apply migrations 001 and 002 to the disposable database. | protected inventory and disposable registration |
| R14 | Preserve migrations 001 and 002 unchanged. | protected inventory and disposable registration |
| R15 | Permit narrowly scoped test infrastructure changes before B0 PASS. | test-only hash ledger, guarded cleanup and unit suite |
| R16 | Do not change Authentication business logic to pass tests. | test-only hash ledger, guarded cleanup and unit suite |
| R17 | Standardize database target guards and fail-closed checks. | test-only hash ledger, guarded cleanup and unit suite |
| R18 | Permit table-wide cleanup only inside a verified disposable database. | test-only hash ledger, guarded cleanup and unit suite |
| R19 | Verify host, port, cluster identity, database name and role before cleanup. | test-only hash ledger, guarded cleanup and unit suite |
| R20 | Execute the complete real PostgreSQL Authentication regression and OpenAPI integration. | Admin regression, protected inventory and B0 gate |
| R21 | Verify that pre-existing data in both original databases is not deleted or overwritten. | Admin regression, protected inventory and B0 gate |
| R22 | Preserve all evidence from the BLOCKED attempt. | Admin regression, protected inventory and B0 gate |
| R23 | Create a resume-01 evidence directory. | Admin regression, protected inventory and B0 gate |
| R24 | Revalidate all mandatory B0 gates on a stable checkout. | Admin regression, protected inventory and B0 gate |
| R25 | Automatically continue B1–B8 after B0 PASS. | final verification and canonical report |
| R26 | Preserve all 65 Task 03.3B decisions and 58 canonical requirements. | final verification and canonical report |
| R27 | Do not modify customer frontend or implement Admin UI. | final verification and canonical report |
| R28 | Do not access production Supabase, VPS or ViVu. | final verification and canonical report |
| R29 | Do not commit, push, stage or deploy. | final verification and canonical report |
| R30 | Update the canonical implementation report and final SHA-256 verification. | final verification and canonical report |
