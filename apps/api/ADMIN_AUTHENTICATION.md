# Admin authentication foundation

Admin routes are disabled by default. Start Fastify only on loopback in development or test. Set `ADMIN_ENABLED=true`, `ADMIN_ORIGIN` to the exact loopback HTTP(S) origin and `ADMIN_SECURITY_KEY` to 32 random bytes encoded as 64 hex characters. Use ignored local configuration. Rotating this key invalidates all session CSRF tokens. Revoke existing sessions as part of this operation.

The restricted production profile requires `ADMIN_ENABLED=true`, `ADMIN_PRODUCTION_TUNNEL_ONLY=true` and `ADMIN_ORIGIN=https://admin.superez.site`. Keep the API port published to host loopback only and the Admin HTTPS vhost restricted to loopback clients through SSH forwarding. The profile uses Secure cookies. Lead Management, notifications and intake have separate gates.

Use the [restricted Compose profile](../../infrastructure/docker/compose.admin-tunnel.yml) with the protected runtime and Admin key files on the VPS. The [authentication grants](../../scripts/deployment/admin-auth-grants.sql) reproduce the production runtime privileges. An authorized operator creates the first identity with the [interactive terminal command](../../scripts/deployment/deploy-02-first-admin.sh) and validates it with the [HTTPS smoke command](../../scripts/deployment/deploy-02-admin-smoke.sh). Both commands read input from the terminal and keep account data out of the console transcript.

The Lead Management gate uses a dedicated `superez_admin_leads` login on the same PostgreSQL target and inherits the verified TLS settings. The [database bootstrap](../../scripts/deployment/deploy-02-db-bootstrap.sh) accepts `--managed-leads` to provision that login and an independent cursor key. Apply [Lead permissions](../../scripts/deployment/admin-leads-grants.sql) as the schema owner. The production notification worker and SSE routes require the additional `ADMIN_NOTIFICATIONS_ENABLED=true` gate and [notification permissions](../../scripts/deployment/admin-notifications-grants.sql).

The [Lead Compose profile](../../infrastructure/docker/compose.admin-leads-tunnel.yml) runs Lead Management through the restricted vhost. Once Notification is separately approved, the [Notification override](../../infrastructure/docker/compose.admin-notifications.override.yml) layers onto that profile. Verify the pending internal outbox count, worker startup and authenticated SSE before reporting Notification ready.

For public ingress, pin the single private Docker gateway with the [proxy profile](../../infrastructure/docker/compose.admin-proxy.override.yml). Nginx replaces forwarding headers and rate-limits login independently of logout. Validate the tunnel profile first. After Owner approval, run `/opt/superez/scripts/set-admin-ingress.sh public` on the VPS. Use `/opt/superez/scripts/set-admin-ingress.sh tunnel` to restore the tunnel profile and close public access, including Nginx.

Ordinary API deploys inherit the current Compose feature gates. Use the ingress command for an API rollback that changes Admin's public access mode. Verify the public sign-in page and protected endpoints from an external browser after opening ingress.

## Local database

Reuse the verified Windows x64 EDB PostgreSQL 17.12-2 under `.local/postgres/distribution-17.12-2/pgsql/bin`. Rehash the archive against the [EDB SHA-256](https://get.enterprisedb.com/postgresql/postgresql-17.12-2-windows-x64-binaries.zip.sha256). Verify binary identity and ensure the configured ports are free. Start the absolute verified `postgres.exe` with `-D <absolute-data-dir>`, one console per cluster. The dev directory is `.local/postgres/dev-data` at port 55431 and database `superez_lead_dev`. The test directory is `.local/postgres/test-data` at port 55432 and database `superez_lead_test`. Both use 127.0.0.1, UTF-8, UTC and SCRAM. Use the matching ignored env file or secret provider. Check `pg_isready -h 127.0.0.1 -p <port> -d <database>`, and verify actual server address, data directory, role and database before running migrations or tests. Stop only the intended cluster using the verified `pg_ctl.exe stop -D <verified-data-dir> -m fast -w`.

Apply migrations through the existing migrator with the verified database's migration DSN. Connect the API with the separate runtime role. In each local database, while connected as the schema owner, apply these grants with the verified runtime role interpolated by the operator.

If the ZIP cache has been reclaimed, recover the exact 17.12-2 archive using the source URL and pinned SHA-256 in the [binary integrity record](../../audit-evidence/task03.3a-authentication-foundation/resume-01/postgresql-binary-integrity.txt). The extracted distribution is retained for the running clusters.

```sql
GRANT USAGE ON SCHEMA superez_admin TO <runtime-role>;
GRANT SELECT, INSERT, UPDATE ON superez_admin.employees, superez_admin.employee_sessions TO <runtime-role>;
GRANT SELECT, INSERT, DELETE ON superez_admin.login_challenges TO <runtime-role>;
GRANT INSERT ON superez_admin.employee_security_audit TO <runtime-role>;
```

Do not grant the API role audit read/update/delete, schema creation, migration history writes or ownership. Retain existing grants on `superez_leads`. The integration test verifies its disposable target before applying equivalent grants. No database or public lead schema changes are required beyond additive migration 002.

## First access and employee lifecycle

From the repository root, use `node apps/api/src/modules/admin/bootstrap.ts` in an interactive terminal with the expected local migration DSN and `NODE_ENV`. It validates the project cluster marker and SQL identity, prompts for email and display name, then reads and confirms a hidden password. Bootstrap is one-time and has no credentials bundled with it. An initialized installation that loses every usable ADMIN requires an explicitly authorized, audited operator recovery. Do not attempt to rerun bootstrap.

ADMIN creation or reset issues a random temporary password once. Deliver it through an approved offline channel. It expires after 24 hours. Successful login consumes it transactionally and issues a restricted session, usable for identity, CSRF, logout and password setup. If a response is lost or the restricted session expires, request a fresh reset. A disabled account loses sessions. Reactivation requires a new login with its still-valid credential or an authorized reset. No email is sent.

Permanent passwords use at least 15 Unicode code points and at most 1024 UTF-8 bytes. No normalization or composition rules are applied. Normal sessions require current password verification to change it. Successfully proving the current credential or completing one-time activation permits a newly authenticated eight-hour window. Password changes, resets and role changes revoke earlier sessions. Role changes and administrative operations require an active unrestricted ADMIN.

The authentication KDF is Node 24 asynchronous Argon2id, with 64 MiB, three passes, four lanes, 16-byte random salts and 32-byte tags. The V19 PHC verifier supports bounded historical profiles and upgrades weaker hashes on login when no dimension decreases. Two concurrent KDF operations are allowed. The third is rejected with retry guidance. Local measurement is available in resume evidence. Rebenchmark on a future target before enabling any production service.

## API usage and security

1. GET `/api/v1/admin/auth/csrf`, retaining the anonymous HttpOnly cookie and reading the returned CSRF token into memory.
2. POST `/api/v1/admin/auth/login` with exact Origin, JSON email/password and `X-CSRF-Token`. The challenge is browser-bound, expires in five minutes and is consumed once. Obtain a fresh challenge after a failed login.
3. GET `/auth/csrf` under the Admin API prefix with the new session cookie to obtain its session-bound token. Fetch again after password rotation. Never store it in a URL or persistent browser storage.
4. Send the exact Origin and token on all mutations. For versioned employee operations, send `If-Match: "<version>"` from the last employee response. On 412, refresh the record before retrying.
5. Logout revokes the session and clears the cookie with matching attributes.

Session cookies are host-only, HttpOnly and SameSite Strict, with `Path=/api/v1/admin/`. HTTPS uses Secure and the `__Secure-sez_admin` prefix. Approved loopback HTTP uses `sez_admin_local`. Only token and CSRF digests persist. Authorized requests refresh idle expiry at most once per minute. Do not poll to maintain a session. Database time enforces idle expiry of 30 minutes and an absolute cutoff of eight hours.

Per process, limits are 180 Admin requests per IP, 30 challenges per IP and 300 challenges globally, 20 login requests per IP, 100 login requests globally, five login attempts per normalized account, and five password changes per employee per minute. Invalid account keys use a keyed digest and map size is bounded. Bound rejected audit writes to 30 per source IP per minute. This limiter is per process. Challenge storage is capped at 1500 live records and expired challenges are pruned on issuance.

Security writes acquire a single transaction-scoped advisory lock before rechecking the actor session and target state. Password hashing runs outside this lock, with credential generation and hash compared again inside. The last ACTIVE ADMIN cannot be disabled or demoted. An ADMIN with a permanent credential is also preserved when disabling, demoting or resetting a permanent ADMIN. Audit inserts commit in the same transaction. A failure rolls back the operation. Runtime credentials cannot change or remove audit events. The future retention operator must be separately designated. For expired session housekeeping, the schema owner can run this bounded statement in the verified target and repeat as required.

```sql
DELETE FROM superez_admin.employee_sessions
WHERE id IN (
  SELECT id FROM superez_admin.employee_sessions
  WHERE absolute_until < clock_timestamp() - interval '7 days'
  ORDER BY absolute_until LIMIT 1000
);
```

## Verification and recovery

With both test roles configured and the verified test cluster running, from `apps/api/`:

```powershell
node --env-file=../../.local/postgres/test.env --test tests/integration/postgres.test.ts
node --env-file=../../.local/postgres/test.env --test tests/integration/admin.test.ts
```

For the actual stop/restart test, set `ADMIN_TEST_OUTAGE=true` and run only the Admin suite while no other suite is using the cluster. It validates the test role, cluster identity and exact binary hashes. It stops and restarts only the test cluster, retaining session state. Stop that cluster after verification. A 503 from Admin must be treated as retryable service unavailability. Bootstrap and recovery passwords are never command-line arguments. Admin disablement plus removing the route enable flag is the local application rollback. Preserve additive tables for diagnosis and recovery.
