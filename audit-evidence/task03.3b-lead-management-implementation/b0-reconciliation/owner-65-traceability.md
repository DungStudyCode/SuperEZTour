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
| B10 | Continue B1–B8 immediately after all B0 gates pass. | BLOCKED in B0 |
| B11 | Use Keyset/Cursor Pagination. | PENDING implementation |
| B12 | Default page size 25, maximum 100. | PENDING implementation |
| B13 | Support exact public lead-reference search only. | PENDING implementation |
| B14 | Do not support name, phone or email search. | PENDING implementation |
| B15 | Support status, destination, date and assignment filters. | PENDING implementation |
| B16 | Support newest-first and oldest-first sorting only. | PENDING implementation |
| B17 | ADMIN manages all leads; CONSULTANT manages assigned leads only. | PENDING implementation |
| B18 | Use centralized authorization and SQL-level scope. | PENDING implementation |
| B19 | Return the same 404 behavior for inaccessible and nonexistent leads. | PENDING implementation |
| B20 | Mask customer name, phone and email by default. | PENDING implementation |
| B21 | Contact reveal uses POST, CSRF, exact Origin and no-store. | PENDING implementation |
| B22 | Require a disclosure reason and committed audit before returning PII. | PENDING implementation |
| B23 | Permit authorized full-name disclosure. | PENDING implementation |
| B24 | Implement a separate audited specialRequests disclosure group. | PENDING implementation |
| B25 | Do not support Kakao reveal until the contact channel is verified. | PENDING implementation |
| B26 | Rate-limit disclosure by actor and lead. | PENDING implementation |
| B27 | Only active CONSULTANT employees may receive assignments. | PENDING implementation |
| B28 | ADMIN may assign, reassign and unassign. | PENDING implementation |
| B29 | Preserve assignment history when an employee is disabled. | PENDING implementation |
| B30 | Do not change assignment of CLOSED leads. | PENDING implementation |
| B31 | Use NEW → CONTACTED → CONSULTING → QUOTED → CONFIRMED. | PENDING implementation |
| B32 | Permit adjacent forward transitions only. | PENDING implementation |
| B33 | Use the seven approved closure reasons. | PENDING implementation |
| B34 | OTHER requires an explanation. | PENDING implementation |
| B35 | ADMIN-only reopen with a mandatory reason. | PENDING implementation |
| B36 | Restore the exact previous active status on reopen. | PENDING implementation |
| B37 | No permanent lead deletion. | PENDING implementation |
| B38 | Append-only internal notes, maximum 2,000 characters. | PENDING implementation |
| B39 | Operation UUID prevents duplicate notes on retry. | PENDING implementation |
| B40 | Note creation does not increment lead version. | PENDING implementation |
| B41 | CLOSED leads have read-only notes. | PENDING implementation |
| B42 | Separate Operational Activity from Security Audit. | PENDING implementation |
| B43 | Dashboard queries actual PostgreSQL data. | PENDING implementation |
| B44 | Dashboard default 30 days, maximum 90 days. | PENDING implementation |
| B45 | Asia/Seoul reporting boundaries and UTC storage. | PENDING implementation |
| B46 | Strong ETag and If-Match mutation preconditions using 428/412. | PENDING implementation |
| B47 | Revalidate session, role and assignment inside transactions. | PENDING implementation |
| B48 | Verify lock ordering, deadlocks and contention. | PENDING implementation |
| B49 | Business mutation, activity and mandatory audit are atomic. | PENDING implementation |
| B50 | Separate Admin Lead Management runtime role and connection pool. | PENDING implementation |
| B51 | Use additive migrations 003–005 after schema verification. | PENDING implementation |
| B52 | Preserve migrations 001 and 002. | PENDING implementation |
| B53 | Extend existing packages/contracts/admin/v1/. | PENDING implementation |
| B54 | Preserve Node native Argon2id; do not implement 03.3A.1 immediately. | PENDING implementation |
| B55 | Execute real PostgreSQL integration and concurrency tests. | PENDING implementation |
| B56 | Verify IDOR, PII leakage, audit failure and database outage. | PENDING implementation |
| B57 | Execute Task 03.1, 03.2 and 03.3A regression. | PENDING implementation |
| B58 | Preserve all 58 canonical Task 03.3 requirements. | PENDING implementation |
| B59 | Do not modify customer frontend. | PENDING implementation |
| B60 | Do not implement Admin UI. | PENDING implementation |
| B61 | Do not implement notification, booking or payment. | PENDING implementation |
| B62 | Do not access production Supabase, VPS or ViVu. | PENDING implementation |
| B63 | Do not commit, push, stage or deploy. | PENDING implementation |
| B64 | Defer production-specific limitations to Task 03.5. | PENDING implementation |
| B65 | Produce implementation report, test evidence and final hash verification. | PENDING implementation |
