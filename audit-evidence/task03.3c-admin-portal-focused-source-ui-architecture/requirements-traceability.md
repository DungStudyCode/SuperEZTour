# C0 decision traceability

| ID | Exact decision | C0 result / evidence | Stage | Future check or prerequisite |
|---|---|---|---|---|
| C0-1 | Begin with Focused Source & UI Architecture Audit. | VERIFIED in audit scope/source evidence | C0 | Preserve at final checkpoints |
| C0-2 | Verify Task 03.3B final acceptance before implementation. | BLOCKED; task03.3b-acceptance.txt | C0 → C1 | Owner acceptance and final B integrity |
| C0-3 | Continue using branch main and Enterprise Monorepo. | VERIFIED in audit scope/source evidence | C0 | Preserve at final checkpoints |
| C0-4 | Create an independent Admin Portal in apps/admin during the future implementation stage. | PROPOSED in application architecture | C1 | Workspace isolation, own build, route smoke |
| C0-5 | Use React, TypeScript and Vite. | PROPOSED in application architecture | C1 | Workspace isolation, own build, route smoke |
| C0-6 | Reuse existing shared contracts. | PROPOSED in application architecture | C1 | Workspace isolation, own build, route smoke |
| C0-7 | Use same-origin production paths /admin/ and /api/v1/admin/. | PROPOSED in application architecture | C1 | Workspace isolation, own build, route smoke |
| C0-8 | Do not create a separate Admin backend. | PROPOSED in application architecture | C1 | Workspace isolation, own build, route smoke |
| C0-9 | Enterprise CRM Light Mode. | PROPOSED in wireframes and design tokens | C3–C8 | Screen, keyboard and responsive acceptance |
| C0-10 | Collapsible Sidebar and consistent Header. | PROPOSED in wireframes and design tokens | C3–C8 | Screen, keyboard and responsive acceptance |
| C0-11 | Vietnamese Admin interface. | PROPOSED in wireframes and design tokens | C3–C8 | Screen, keyboard and responsive acceptance |
| C0-12 | Preserve original Korean customer content. | PROPOSED in wireframes and design tokens | C3–C8 | Screen, keyboard and responsive acceptance |
| C0-13 | Desktop-first with tablet and basic mobile support. | PROPOSED in wireframes and design tokens | C3–C8 | Screen, keyboard and responsive acceptance |
| C0-14 | Lead Management Data Table. | PROPOSED in wireframes and design tokens | C3–C8 | Screen, keyboard and responsive acceptance |
| C0-15 | Large Lead Detail Drawer. | PROPOSED in wireframes and design tokens | C3–C8 | Screen, keyboard and responsive acceptance |
| C0-16 | No 3D or heavy decorative effects. | PROPOSED in wireframes and design tokens | C3–C8 | Screen, keyboard and responsive acceptance |
| C0-17 | Extensible design system. | PROPOSED in wireframes and design tokens | C3–C8 | Screen, keyboard and responsive acceptance |
| C0-18 | Reuse existing Authentication API. | EXISTING_API / PROPOSED integration | C2/C8 | First login, rotation, expiry and role denial |
| C0-19 | Never store session tokens in localStorage. | EXISTING_API / PROPOSED integration | C2/C8 | First login, rotation, expiry and role denial |
| C0-20 | Protected routes and permission-aware navigation. | EXISTING_API / PROPOSED integration | C2/C8 | First login, rotation, expiry and role denial |
| C0-21 | Centralized CSRF and session-expiry handling. | EXISTING_API / PROPOSED integration | C2/C8 | First login, rotation, expiry and role denial |
| C0-22 | Mandatory first-login password change. | EXISTING_API / PROPOSED integration | C2/C8 | First login, rotation, expiry and role denial |
| C0-23 | Mask PII by default. | EXISTING_API / PROPOSED privacy UX | C6/C8 | Audit, 412, no persistent data |
| C0-24 | Mandatory disclosure reason. | EXISTING_API / PROPOSED privacy UX | C6/C8 | Audit, 412, no persistent data |
| C0-25 | Never persist revealed PII in persistent caches. | EXISTING_API / PROPOSED privacy UX | C6/C8 | Audit, 412, no persistent data |
| C0-26 | Support HTTP 428/412 and optimistic locking. | EXISTING_API / PROPOSED privacy UX | C6/C8 | Audit, 412, no persistent data |
| C0-27 | Dashboard uses real PostgreSQL data. | EXISTING_API / PROPOSED view | C4 | DB cohort and role totals |
| C0-28 | Exact lead-reference search only in V1. | EXISTING_API / PROPOSED view | C5 | Filters and cursor contract |
| C0-29 | Server-side filtering, sorting and cursor pagination. | EXISTING_API / PROPOSED view | C5 | Filters and cursor contract |
| C0-30 | Manual assignment. | EXISTING_API / PROPOSED view | C6 | Assignment, lifecycle, note retry |
| C0-31 | Approved lead lifecycle. | EXISTING_API / PROPOSED view | C6 | Assignment, lifecycle, note retry |
| C0-32 | Internal notes and activity history. | EXISTING_API / PROPOSED view | C6 | Assignment, lifecycle, note retry |
| C0-33 | ADMIN-only Employee Management. | EXISTING_API / PROPOSED view | C7 | Employee and account permission tests |
| C0-34 | Personal Account Management. | EXISTING_API / PROPOSED view | C7 | Employee and account permission tests |
| C0-35 | No fake API or fake production data. | DEFERRED verification with real disposable DB | C9 | Real browser/role/operational states |
| C0-36 | Reuse PostgreSQL Portable 17.12. | DEFERRED verification with real disposable DB | C9 | Real browser/role/operational states |
| C0-37 | Reuse Disposable Test Database Infrastructure. | DEFERRED verification with real disposable DB | C9 | Real browser/role/operational states |
| C0-38 | Future browser E2E tests against real PostgreSQL. | DEFERRED verification with real disposable DB | C9 | Real browser/role/operational states |
| C0-39 | Separate ADMIN and CONSULTANT verification. | DEFERRED verification with real disposable DB | C9 | Real browser/role/operational states |
| C0-40 | Verify loading, empty, error and permission-denied states. | DEFERRED verification with real disposable DB | C9 | Real browser/role/operational states |
| C0-41 | Do not modify the customer frontend. | VERIFIED in audit scope/source evidence | C0 | Preserve at final checkpoints |
| C0-42 | Do not implement notification, booking or payment. | VERIFIED in audit scope/source evidence | C0 | Preserve at final checkpoints |
| C0-43 | Do not access production Supabase, VPS or ViVu. | VERIFIED in audit scope/source evidence | C0 | Preserve at final checkpoints |
| C0-44 | Do not commit, push, stage or deploy. | VERIFIED in audit scope/source evidence | C0 | Preserve at final checkpoints |
| C0-45 | Produce report, evidence and SHA-256 verification. | VERIFIED in audit scope/source evidence | C0 | Preserve at final checkpoints |
| C0-46 | Execute C0 only. Do not implement C1–C9. | VERIFIED in audit scope/source evidence | C0 | Preserve at final checkpoints |

## Inherited registers

Parent 58, B implementation 65 and B Resume 30 remain in the previous execution registers. Backend items are prior verified or pending acceptance as described in the source reports, with UI items deferred to C1–C9. No standalone authoritative final-acceptance 20-decision register was located, so its membership remains unverified. The exact notebook deletion is current Git evidence, while owner approval and final disposition remain unresolved.

[Parent 58](../task03.3b-lead-management-implementation/resume-01/canonical-58-traceability.md) · [B 65](../task03.3b-lead-management-implementation/resume-01/owner-65-traceability.md) · [B Resume 30](../task03.3b-lead-management-implementation/resume-01/resume-30-traceability.md)
