# Admin API V1

These request and response schemas are independent from consultation V1. All routes are below `/api/v1/admin`, use no-store responses and require the configured Origin and JSON for mutations. See the API's `ADMIN_AUTHENTICATION.md` for cookie policy, CSRF, rate limits and security behavior. The active local OpenAPI artifact describes JSON schemas. No production docs are exposed.

| Method and route | Request → response | Required authorization and side effects |
|---|---|---|
| GET /auth/csrf | none → csrf | Anonymous challenge or session-bound token. Anonymous storage is bounded. |
| POST /auth/login | login → identity | Anonymous challenge cookie and CSRF. Consumes challenge, verifies credentials, then persists session and audit atomically. |
| GET /auth/me | none → identity | Own live session, including restricted. |
| POST /auth/logout | empty → 204 | Own CSRF/session, including restricted. Atomically revokes and audits. |
| POST /auth/change-password | password → identity | Own CSRF/session. Normal sessions require current password. Atomically changes credential, revokes sessions, rotates session and audits. |
| GET /employees | listQuery → list | Live unrestricted ADMIN. Cursor and bounded limit. |
| GET /employees/:employeeId | employeeParams → employee | Live unrestricted ADMIN. |
| POST /employees | provision → issue | ADMIN and session CSRF. Inserts employee and audit atomically. One-time temporary password. |
| PATCH /employees/:employeeId/profile | profile → employee | ADMIN, session CSRF and version. Atomically updates and audits. |
| POST /employees/:employeeId/change-role | role → employee | ADMIN, session CSRF and version. Revokes sessions on change and audits. |
| POST /employees/:employeeId/disable | empty → employee | ADMIN, session CSRF and version. Atomically disables, revokes and audits. |
| POST /employees/:employeeId/reactivate | empty → employee | ADMIN, session CSRF and version. Atomically reactivates and audits. |
| POST /employees/:employeeId/reset-password | empty → issue | ADMIN, session CSRF and version. Rotates credential, revokes and audits. |
| POST /employees/:employeeId/revoke-sessions | empty → employee | ADMIN, session CSRF and version. Atomically revokes and audits. |

Errors share `error` schema. Expected codes include AUTH_REQUIRED, SESSION_INVALID, INVALID_CREDENTIALS, INVALID_ORIGIN, INVALID_CSRF_TOKEN, INVALID_CSRF_CHALLENGE, PERMISSION_DENIED, PASSWORD_CHANGE_REQUIRED, VALIDATION_FAILED, EMPLOYEE_NOT_FOUND, DUPLICATE_EMPLOYEE, INVALID_ACCOUNT_TRANSITION, LAST_ACTIVE_ADMIN, PRECONDITION_REQUIRED, STALE_EMPLOYEE_VERSION, RATE_LIMITED, AUTH_WORKLOAD_SATURATED and DATABASE_UNAVAILABLE. Admin’s availability gate leaves its namespace unregistered when disabled. Identifiers and credentials from synthetic examples must never be reused as real values.
