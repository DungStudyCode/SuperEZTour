# Lead Management V1

All routes share the existing /api/v1/admin session and CSRF agreement. Requests use no-store, exact Origin and JSON for writes. Status, assignment, close and reopen accept a strong If-Match such as "lead-v5" taken from mutationTag. Mutation responses emit ETag. List and detail use mutationTag as a state precondition only, since detail fields and role metadata are not a representation validator.

| Method and route | Request and response |
|---|---|
| GET /leads | limit, cursor, exact reference, status, destination, Seoul from/to, assignee setting or employee UUID, newest/oldest. Masked list. |
| GET /leads/:leadId | Masked detail, consent, trip preferences, operation permissions and mutationTag. |
| POST /leads/:leadId/contact-reveal | field FULL_NAME, PHONE or EMAIL, reasonCode, optional explanation. Selected value only. |
| POST /leads/:leadId/special-requests-reveal | reasonCode and optional explanation. One selected special-request value. |
| PATCH /leads/:leadId/assignment | assigneeId or null. ADMIN only. |
| PATCH /leads/:leadId/status | Active next state. Adjacent forward changes or same-state no-op. |
| POST /leads/:leadId/close | reasonCode and required explanation for OTHER. |
| POST /leads/:leadId/reopen | Bounded reason. ADMIN-only restoration of prior status. |
| GET /leads/:leadId/notes | Cursor and limit. Scoped append-only note list. |
| POST /leads/:leadId/notes | operationId and body, max 2,000 characters. 201 first append, 200 same payload replay. |
| GET /leads/:leadId/activity | Cursor and limit. Scoped operational history. |
| GET /dashboard/summary | Optional Seoul from/to range. Cohort counts, recent masked items and ADMIN-only unassigned count. |

Signatures bind page cursor to role, employee, filter set, order, exact timestamp and row ID. A concurrent update or reassignment can change results between pages. List range is bounded to 365 days and dashboard to 90. Dashboard default is 30 Seoul calendar days including today, with exclusive end date. Its result includes effective UTC bounds and a database statement timestamp.

Disclosure reason codes are INITIAL_CONTACT, FOLLOW_UP, CONTACT_VERIFICATION, CONSULTATION_PREPARATION and OTHER. OTHER requires a bounded explanation. Audit stores typed metadata and protected explanation separately. Unauthorized or absent lead is LEAD_NOT_FOUND with 404. Ineligible transfers, invalid status and note replay conflicts use 409. Missing/stale preconditions are 428/412, unavailable PostgreSQL or mandatory audit failure is 503. Public consultation V1 remains unchanged.
