# Admin API integration matrix
All paths are relative to /api/v1/admin. Browser uses same-origin cookies. The shared Admin hook sets no-store, applies a bounded baseline of 180 requests/IP/minute, requires exact Origin, JSON and session CSRF on protected writes, and returns structured error/code/requestId/fields. No authentication data in browser persistent storage. In-process OpenAPI verifies route registration and anonymous GET denials only. Existing PostgreSQL evidence is historical.

| Method and path | Request → DTO | Access and UI |
|---|---|---|
| GET /auth/csrf | No body → csrfToken, anonymous challenge cookie when needed | Optional session. Login boot or session mutation bootstrap. Anonymous issuance 30/IP and 300 globally/minute. |
| POST /auth/login | email, password, anonymous CSRF header/cookie → identity and rotated session cookie | Generic invalid credentials. Obtain fresh challenge after retry. 20/IP, 5/account, 100 globally/minute. |
| GET /auth/me | No body → id, displayName, role, passwordChangeRequired | Own session including restricted. App bootstrap and account. |
| POST /auth/change-password | newPassword and currentPassword when unrestricted → identity and rotated cookie | Own session; clear old CSRF before reacquiring. 5 changes/account/minute. |
| POST /auth/logout | Empty JSON → 204 and cleared cookie | Own session including restricted; clear caches/notes/disclosures. |
| GET /employees | limit/after → employees,nextCursor | ADMIN. Employee list and paginated eligible assignee discovery. |
| GET /employees/:employeeId | UUID → employee | ADMIN. Detail/version for actions. |
| POST /employees | email,displayName,role → employee and one-time temporaryPassword, 201 | ADMIN. Consume response in isolated modal. |
| PATCH /employees/:employeeId/profile | displayName and version If-Match → employee | ADMIN. Edit display name. |
| POST /employees/:employeeId/change-role | role and version → employee | ADMIN. Confirm authorization effect and refresh own identity if applicable. |
| POST /employees/:employeeId/disable | empty body and version → employee | ADMIN. Confirm revocation. Last-ADMIN errors stay visible. |
| POST /employees/:employeeId/reactivate | empty body and version → employee | ADMIN. Reactivation does not restore revoked sessions. |
| POST /employees/:employeeId/reset-password | empty body and version → employee plus one-time temporaryPassword | ADMIN. Secret-only transient modal. |
| POST /employees/:employeeId/revoke-sessions | empty body and version → employee | ADMIN. Confirmation and session-state update. |
| GET /leads | limit,cursor,reference,status,destination,from,to,assignee,assigneeId,sort → masked items,nextCursor | ADMIN all, CONSULTANT assigned. Exact reference only. Keyset cursor, 25/100. |
| GET /leads/:leadId | UUID → masked detail, mutationTag, consent/trip/permissions | Role-scoped drawer. 404 covers absent/inaccessible. |
| POST /leads/:leadId/contact-reveal | field FULL_NAME/PHONE/EMAIL, reasonCode, explanation when OTHER → field/value | Scoped, CSRF, no ETag. 30/actor, 5/pair, 15/lead per minute. Raw PII only in transient reveal. |
| POST /leads/:leadId/special-requests-reveal | reasonCode/explanation → field/value | Same disclosure controls, independent dedicated dialog. Sensitive free text. |
| PATCH /leads/:leadId/assignment | nullable assigneeId, lead mutationTag If-Match → state and ETag | ADMIN. Active CONSULTANT targets. 409 invalid/closed. |
| PATCH /leads/:leadId/status | active status and If-Match → state and ETag | ADMIN or assigned CONSULTANT. Adjacent moves and active no-op. |
| POST /leads/:leadId/close | reasonCode and explanation when OTHER, If-Match → state and ETag | Scoped; confirm closure. |
| POST /leads/:leadId/reopen | bounded reason and If-Match → state and ETag | ADMIN. Exact retained prior state; 409 if unavailable. |
| GET /leads/:leadId/notes | cursor,limit → sensitive note items,nextCursor | Scoped. No persistent cache. |
| POST /leads/:leadId/notes | operationId,body → created 201 or confirmed replay 200 | Scoped; CLOSED blocks new notes. 409 changed replay; no version bump. |
| GET /leads/:leadId/activity | cursor,limit → safe activity,nextCursor | Scoped; no restricted audit route. |
| GET /dashboard/summary | from/to → cohort counts, recent masked items, timestamps/zone | Scoped. ADMIN-only unassigned count. Default 30 Seoul days, max 90. |

Employee If-Match is quoted numeric version while lead If-Match is the exact returned lead mutationTag. Neither should be computed from arbitrary visual state. General failures cover 401 session invalidation, 403 forbidden/CSRF, 404 inaccessible or absent, 409 state, 412 stale, 422 validation, 428 required token, 429 cap, 503 unavailable. An expired cookie on `/auth/csrf` may yield 401 and cookie clearing before a fresh anonymous challenge. Bootstrap with `/auth/me` and reacquire explicitly. Sources [auth routes](../../apps/api/src/modules/admin/routes.ts) · [lead routes](../../apps/api/src/modules/admin-leads/routes.ts) · [schemas](../../packages/contracts/admin/v1/lead-schemas.json).
