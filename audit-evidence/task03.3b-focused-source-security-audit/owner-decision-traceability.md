# Binding audit decisions

| ID | Exact decision | Disposition |
|---|---|---|
| B-AUD-1 | Accept Task 03.3A COMPLETE_WITH_LIMITATIONS. | VERIFIED |
| B-AUD-2 | Accept Node native Argon2id in the current environment. | VERIFIED |
| B-AUD-3 | Do not immediately implement Task 03.3A.1. | DEFERRED_BY_SCOPE |
| B-AUD-4 | Defer production-specific limitations to Task 03.5. | DEFERRED_BY_SCOPE |
| B-AUD-5 | Continue using branch main. | VERIFIED |
| B-AUD-6 | Preserve Enterprise Monorepo. | VERIFIED |
| B-AUD-7 | Reuse PostgreSQL Portable 17.12 and the two existing clusters. | VERIFIED |
| B-AUD-8 | Perform Focused Source & Security Audit before implementing Task 03.3B. | VERIFIED |
| B-AUD-9 | Inspect actual Authentication, Session, CSRF and RBAC source. | VERIFIED |
| B-AUD-10 | Reconcile all 58 canonical Task 03.3 requirements. | VERIFIED |
| B-AUD-11 | Accept B1–B8 as the audit scope. | VERIFIED |
| B-AUD-12 | ADMIN can manage all leads. | PROPOSED design supporting approved policy |
| B-AUD-13 | CONSULTANT can manage only assigned leads. | PROPOSED design supporting approved policy |
| B-AUD-14 | Mask PII by default and audit full contact disclosure. | PROPOSED design supporting approved policy |
| B-AUD-15 | Use manual employee assignment. | PROPOSED design supporting approved policy |
| B-AUD-16 | Implement a controlled lead lifecycle in the future implementation phase. | PROPOSED design supporting approved policy |
| B-AUD-17 | ADMIN can reopen closed leads. | PROPOSED design supporting approved policy |
| B-AUD-18 | Support internal notes and activity history. | PROPOSED design supporting approved policy |
| B-AUD-19 | Dashboard metrics must originate from actual PostgreSQL data. | PROPOSED design supporting approved policy |
| B-AUD-20 | Require optimistic locking and concurrency verification. | PROPOSED design supporting approved policy |
| B-AUD-21 | Do not support permanent lead deletion in V1. | VERIFIED |
| B-AUD-22 | Do not modify customer frontend. | VERIFIED |
| B-AUD-23 | Do not build Admin UI during Task 03.3B. | DEFERRED_BY_SCOPE |
| B-AUD-24 | Do not implement notification, booking or payment. | DEFERRED_BY_SCOPE |
| B-AUD-25 | Do not access production Supabase, VPS or ViVu. | VERIFIED |
| B-AUD-26 | Do not commit, push, stage or deploy. | VERIFIED |
| B-AUD-27 | Audit only; do not implement Lead Management API. | VERIFIED |
