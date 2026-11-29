# Canonical parent requirements

| ID | Exact preserved requirement | Disposition | Basis |
|---|---|---|---|
| P1 | Separate React + Vite Admin application in `apps/admin/`. | DEFERRED_BY_SCOPE | C or production review |
| P2 | Admin uses TypeScript, independent package and build. | DEFERRED_BY_SCOPE | C or production review |
| P3 | Reuse the Fastify Modular Monolith. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P4 | Production same-origin `/admin/` and `/api/v1/admin/`. | DEFERRED_BY_SCOPE | C or production review |
| P5 | PostgreSQL and SQL migrations. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P6 | No Supabase Auth, Redis or Microservices. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P7 | Employee account authentication. | REUSED | Accepted 03.3A source and historical evidence |
| P8 | No public registration. | REUSED | Accepted 03.3A source and historical evidence |
| P9 | Secure local first-ADMIN bootstrap. | REUSED | Accepted 03.3A source and historical evidence |
| P10 | Argon2id password hashing. | REUSED | Accepted 03.3A source and historical evidence |
| P11 | PostgreSQL-backed server-side sessions. | REUSED | Accepted 03.3A source and historical evidence |
| P12 | HttpOnly cookies, Secure in production and appropriate SameSite. | REUSED | Accepted 03.3A source and historical evidence |
| P13 | CSRF protection for mutations. | REUSED | Accepted 03.3A source and historical evidence |
| P14 | Session expiration, rotation and revocation. | REUSED | Accepted 03.3A source and historical evidence |
| P15 | Login rate limiting. | REUSED | Accepted 03.3A source and historical evidence |
| P16 | ADMIN and CONSULTANT roles. | REUSED | Accepted 03.3A source and historical evidence |
| P17 | Authorization on every Admin API. | REUSED | Accepted 03.3A source and historical evidence |
| P18 | Account disablement revokes access and sessions. | REUSED | Accepted 03.3A source and historical evidence |
| P19 | Server-side lead pagination. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P20 | Server-side search, filtering and sorting. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P21 | Authorized lead detail API. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P22 | Masked personal information in lead lists. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P23 | Authorized and audited private contact disclosure. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P24 | Manual employee assignment. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P25 | CONSULTANT access limited to assigned leads. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P26 | Validated lead status transitions. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P27 | Lead closing with reason and reopening. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P28 | Internal notes. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P29 | Lead activity history. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P30 | Optimistic locking. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P31 | Dashboard backed by actual database data. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P32 | Professional light-theme CRM design. | DEFERRED_BY_SCOPE | C or production review |
| P33 | Admin sidebar and header. | DEFERRED_BY_SCOPE | C or production review |
| P34 | Login screen. | DEFERRED_BY_SCOPE | C or production review |
| P35 | Dashboard screen. | DEFERRED_BY_SCOPE | C or production review |
| P36 | Lead list screen. | DEFERRED_BY_SCOPE | C or production review |
| P37 | Lead detail Drawer. | DEFERRED_BY_SCOPE | C or production review |
| P38 | Advanced search and filtering. | DEFERRED_BY_SCOPE | C or production review |
| P39 | Employee management interface. | DEFERRED_BY_SCOPE | C or production review |
| P40 | Notes and activity interface. | DEFERRED_BY_SCOPE | C or production review |
| P41 | Vietnamese-first Admin, preserving original Korean customer data. | DEFERRED_BY_SCOPE | C or production review |
| P42 | Loading, empty, error and permission-denied states. | DEFERRED_BY_SCOPE | C or production review |
| P43 | Desktop, tablet and basic mobile responsiveness. | DEFERRED_BY_SCOPE | C or production review |
| P44 | Preserve Task 03.2 Quick Consultation. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P45 | Do not change the customer website UI. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P46 | Keep production intake disabled. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P47 | Synthetic data and isolated local PostgreSQL only. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P48 | No production Supabase connection. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P49 | No notification worker or automatic assignment. | DEFERRED_BY_SCOPE | Explicit exclusions |
| P50 | No booking, payment, Task 04 or Task 05. | DEFERRED_BY_SCOPE | Explicit exclusions |
| P51 | Authentication, session, CSRF and RBAC tests. | REUSED | Accepted 03.3A source and historical evidence |
| P52 | Unauthorized lead access and IDOR tests. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P53 | Concurrency, status and audit tests. | IMPLEMENTED / VERIFIED locally | Lead Management source and B7 PostgreSQL verification |
| P54 | Admin UI tests with real database. | DEFERRED_BY_SCOPE | C or production review |
| P55 | Task 03.1 and Task 03.2 regression. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P56 | Tracked and untracked source baseline hashes. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
| P57 | Implementation report and test evidence. | PROPOSED | Audit delivered, implementation report deferred |
| P58 | No commit, push, deployment or ViVu impact. | VERIFIED | Source, read-only catalog, manifest or nonmutating regression evidence |
