# Proposed Lead Management API and contract

Base `/api/v1/admin`. A = live unrestricted ADMIN. S = A or live unrestricted CONSULTANT with current assignment. A/S collection queries constrain every row by role and assignment. Reject unauthorized capability with 403 and inaccessible/missing object with indistinguishable 404. Restricted sessions cannot access these routes. All responses carry no-store. Writes and disclosure require CSRF, exact Origin and bounded strict JSON. All DTOs use response allowlists. Limits below are per session/minute starting points plus per-IP and global limits.

| Method and path | Access | Request → success | Transaction and evidence | Limit / classification |
|---|---|---|---|---|
| GET /leads | A/S | cursor, limit, status, destination, date window, assignment filter within role, exact public reference, sort → 200 masked page | Single scoped query and bounded lookahead | 60 / masked |
| GET /leads/:leadId | S | UUID → 200 masked detail and ETag | One scoped projection/snapshot | 60 / masked |
| POST /leads/:leadId/contact-reveal | S | UUID, reason code, selected contact field group → 200 selected values | Lock and recheck scope, read selected fields, insert mandatory audit, commit before return | 6, stricter per-lead cap / raw PII |
| PATCH /leads/:leadId/assignment | A | UUID, If-Match, assignee UUID or null → 200 safe DTO | Recheck actor, lead version and target, update/v++, activity + security audit | 20 / staff + masked |
| PATCH /leads/:leadId/status | S | UUID, If-Match, next active state → 200 safe DTO | Recheck scope and adjacent transition, update/v++, activity + security audit | 20 / operational |
| POST /leads/:leadId/close | S | UUID, If-Match, reason code, optional bounded reason detail → 200 safe DTO | Validate active state and reason, retain previous status, update/v++, activity + audit | 10 / operational; reason detail sensitive |
| POST /leads/:leadId/reopen | A | UUID, If-Match, reason code → 200 safe DTO | Validate closed and known prior active state, restore state and preserve assignment, update/v++, activity + audit | 10 / operational |
| GET /leads/:leadId/notes | S | UUID, cursor, limit → 200 note page | Parent scope included in query. Notes treated as sensitive. | 30 / internal text |
| POST /leads/:leadId/notes | S | UUID, operation UUID, bounded plain text → 201 note or 200 same-operation replay | Parent lock/scope, append note and activity atomically; safe audit for creation | 15 / internal text |
| GET /leads/:leadId/activity | S | UUID, cursor, limit → 200 safe event page | Parent-scoped join; typed metadata projection | 60 / operational |
| GET /dashboard/summary | A/S | bounded from/to → 200 asOf, received total, state counts, recent masked summaries, ADMIN-only unassigned count | One statement or consistent read snapshot, scope applied before aggregation | 20 / aggregate |

Schema target `packages/contracts/admin/v1/` using a lead-specific artifact, runtime Fastify request/response schemas and gated local OpenAPI. UUIDs are internal opaque route identifiers; public reference is an exact filter. No raw contact, free-text request, receipt token, idempotency key, SQL error or password fields in normal responses. The error envelope follows current Admin error/code/requestId/fields. Proposed 400 malformed, 401 missing session, 403 scope capability or CSRF, 404 inaccessible/absent, 409 ineligible assignee, invalid transition, closure history missing or note operation conflict; 412 stale ETag, 422 filter/field validation, 428 missing If-Match, 429 cap/Retry-After, 503 DB/audit unavailable. Return version details only after authorization. Existing public V1 remains separate.
