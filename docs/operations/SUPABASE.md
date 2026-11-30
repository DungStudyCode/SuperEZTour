# Supabase Production Preparation Runbook

> **Scope:** Operational preparation for a future separately authorized rollout. No production Supabase connection or migration is executed during local development or monorepo build tasks.

## 1. Project & Network Provisioning
1. Provision dedicated **staging** and **production** Supabase projects for Super EZ Tour after confirming region (e.g., Northeast Asia / Seoul or Singapore latency vs. PIPC cross-border disclosure), compute tier, connection limits, and backup terms.
2. Keep all accounts, credentials, schemas, and recovery storage completely separate from ViVu.
3. **Disable Supabase Data API (PostgREST)** if unused, or restrict exposed schemas so `superez_leads` is never exposed over HTTP. Verify `anon` and `authenticated` roles hold **zero** privileges on `superez_leads` schema, tables, sequences, or functions. Do not use browser database SDKs or Supabase Auth.

## 2. Least-Privilege Database Roles
Provision two distinct PostgreSQL login roles per environment:
- **Migrator Role (`MIGRATION_DATABASE_URL`):** Owns schema `superez_leads` and executes reviewed SQL migrations via `node apps/api/dist/database/migrate.js`.
- **Runtime API Role (`DATABASE_URL`):**
  - `GRANT USAGE ON SCHEMA superez_leads`
  - `GRANT INSERT ON leads, lead_private, consent_receipts, lead_idempotency, lead_activity, notification_outbox`
  - `GRANT SELECT ON leads, lead_idempotency` (for `RETURNING`, `databaseReady`, and idempotency replay)
  - `GRANT USAGE ON SEQUENCE lead_activity_id_seq, notification_outbox_id_seq`
  - **Zero** `DROP`, `ALTER`, `TRUNCATE`, `DELETE`, or `migration_history` write privileges.
  - Review Admin identity, Lead Management and Notification grants separately before rollout. Local intake and Admin authentication share one pool. Managed Lead and Notification Worker share a second pool. Staging must verify the final role and pool boundaries with the real provider configuration.

## 3. Connection Modes & TLS Verification
1. Prefer **Direct PostgreSQL connection** (IPv6 or approved IPv4 add-on) for migrations, logical backups, and long-lived single-instance Fastify pools.
2. If the host VPS is IPv4-only without direct IPv4 add-on, use **Supavisor Session Mode** after explicit staging verification. **Never run migrations (`pg_advisory_xact_lock`) through Transaction Pooler mode.**
3. Count total `DATABASE_POOL_MAX` across all Fastify processes against the Supabase tier connection cap.
4. Enforce `DATABASE_SSL_MODE=verify-full` and supply the current Supabase Root CA file via `DATABASE_CA_FILE`. Keep `DATABASE_URL` free of query-parameter SSL overrides (`?sslmode=...` is rejected by `apps/api/src/config/env.ts`).

## 4. Backup, Restore & PII Retention
1. Supabase automated backups are only the first layer. Schedule encrypted off-host logical backups using a restricted backup role. Include both `superez_leads` and `superez_admin`, and keep connection credentials and row contents out of logs.
2. Rehearse full restore into an isolated staging database. Compare migration checksums, representative row integrity and grants, including column and sequence grants. Verify idempotency replay, lead activity, employee/audit rows, notification delivery and read state. Measure elapsed time and record recovery observations before agreeing RPO/RTO.
3. Apply the approved PII retention and anonymization schedule consistently across live tables (`lead_private`), logs, and off-host backups.
4. A restored session can authenticate again if its stored digest and expiry are valid. Keep the restored instance off ingress while revoking restored active employee sessions, removing stale login challenges and validating credential and key rotation requirements. Confirm old cookies receive 401 and new authentication succeeds before reopening traffic.

## 5. Migration 006 rollout and application rollback

1. Obtain rollout authorization and confirm provider TLS, roles, session/secret handling, ingress routing and current migration checksums. Run an isolated 005→006 rehearsal with representative data and take a verified, restorable backup.
2. Apply additive migration 006 with the migrator, apply reviewed managed runtime grants, and check that pre-cutover outbox rows remain excluded. See the [local migration and recovery runbook](../../apps/api/LEAD_MANAGEMENT_LOCAL.md#local-rollout-and-recovery).
3. Roll out the application after verifying schema and role compatibility. The listening API starts the worker when managed Lead functionality is enabled. Verify liveness, readiness, anonymous and authenticated boundaries, synthetic intake/idempotency, notification delivery and SSE.
4. Track eligible pending/retry depth, age of the oldest due job and exhausted-job counts privately. Alert on trends using the approved monitoring service. Keep raw Lead and recipient data out of metrics. Establish a staging SSE connection baseline before setting thresholds.
5. If application rollout fails, close feature ingress, stop the affected worker/application revision and assess rollback compatibility against the current database. A release rollback leaves the additive schema in place. If database recovery is required, restore to a separate target, protect sessions and re-run the recovery checks before switching traffic.

## 6. Official References
- [Supabase: Connecting to Postgres & Supavisor Modes](https://supabase.com/docs/guides/database/connecting-to-postgres)
- [Supabase: SSL/TLS Enforcement & Certificates](https://supabase.com/docs/guides/database/psql)
- [Supabase: Backup and Restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore)
