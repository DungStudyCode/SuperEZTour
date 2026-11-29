# Binding decisions

| ID | Decision | Disposition |
|---|---|---|
| B1 | Accept the previous Task 03.3B AUDIT_BLOCKED report. | VERIFIED |
| B2 | Reuse the B1–B8 design without repeating the full audit. | VERIFIED |
| B3 | Continue on main and preserve Enterprise Monorepo. | VERIFIED |
| B4 | Reconcile Git history between c98f35d and ccea808. | VERIFIED |
| B5 | Classify all 67 reported changed paths. | VERIFIED |
| B6 | Do not rollback, restore or overwrite existing owner source changes. | VERIFIED |
| B7 | Create a new SHA-256 baseline after reconciliation. | VERIFIED |
| B8 | Preserve all evidence from the BLOCKED audit. | VERIFIED |
| B9 | Reuse PostgreSQL Portable 17.12 and both existing clusters. | VERIFIED |
| B10 | Continue B1–B8 immediately after all B0 gates pass. | VERIFIED in stage-b0-gate.txt |
| B11 | Use Keyset/Cursor Pagination. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B12 | Default page size 25, maximum 100. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B13 | Support exact public lead-reference search only. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B14 | Do not support name, phone or email search. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B15 | Support status, destination, date and assignment filters. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B16 | Support newest-first and oldest-first sorting only. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B17 | ADMIN manages all leads; CONSULTANT manages assigned leads only. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B18 | Use centralized authorization and SQL-level scope. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B19 | Return the same 404 behavior for inaccessible and nonexistent leads. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B20 | Mask customer name, phone and email by default. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B21 | Contact reveal uses POST, CSRF, exact Origin and no-store. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B22 | Require a disclosure reason and committed audit before returning PII. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B23 | Permit authorized full-name disclosure. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B24 | Implement a separate audited specialRequests disclosure group. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B25 | Do not support Kakao reveal until the contact channel is verified. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B26 | Rate-limit disclosure by actor and lead. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B27 | Only active CONSULTANT employees may receive assignments. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B28 | ADMIN may assign, reassign and unassign. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B29 | Preserve assignment history when an employee is disabled. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B30 | Do not change assignment of CLOSED leads. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B31 | Use NEW → CONTACTED → CONSULTING → QUOTED → CONFIRMED. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B32 | Permit adjacent forward transitions only. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B33 | Use the seven approved closure reasons. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B34 | OTHER requires an explanation. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B35 | ADMIN-only reopen with a mandatory reason. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B36 | Restore the exact previous active status on reopen. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B37 | No permanent lead deletion. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B38 | Append-only internal notes, maximum 2,000 characters. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B39 | Operation UUID prevents duplicate notes on retry. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B40 | Note creation does not increment lead version. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B41 | CLOSED leads have read-only notes. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B42 | Separate Operational Activity from Security Audit. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B43 | Dashboard queries actual PostgreSQL data. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B44 | Dashboard default 30 days, maximum 90 days. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B45 | Asia/Seoul reporting boundaries and UTC storage. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B46 | Strong ETag and If-Match mutation preconditions using 428/412. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B47 | Revalidate session, role and assignment inside transactions. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B48 | Verify lock ordering, deadlocks and contention. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B49 | Business mutation, activity and mandatory audit are atomic. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B50 | Separate Admin Lead Management runtime role and connection pool. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B51 | Use additive migrations 003–005 after schema verification. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B52 | Preserve migrations 001 and 002. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B53 | Extend existing packages/contracts/admin/v1/. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B54 | Preserve Node native Argon2id; do not implement 03.3A.1 immediately. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B55 | Execute real PostgreSQL integration and concurrency tests. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B56 | Verify IDOR, PII leakage, audit failure and database outage. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B57 | Execute Task 03.1, 03.2 and 03.3A regression. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B58 | Preserve all 58 canonical Task 03.3 requirements. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B59 | Do not modify customer frontend. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B60 | Do not implement Admin UI. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B61 | Do not implement notification, booking or payment. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B62 | Do not access production Supabase, VPS or ViVu. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B63 | Do not commit, push, stage or deploy. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B64 | Defer production-specific limitations to Task 03.5. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
| B65 | Produce implementation report, test evidence and final hash verification. | IMPLEMENTED or preserved; see B7, B8 and final integrity evidence |
