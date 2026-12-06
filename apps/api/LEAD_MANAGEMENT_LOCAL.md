# Local Lead Management

The feature is local-only and disabled by default. Set ADMIN_ENABLED and ADMIN_LEADS_ENABLED explicitly with exact loopback ADMIN_ORIGIN, an independent ADMIN_LEADS_CURSOR_KEY and a dedicated ADMIN_LEADS_DATABASE_URL from the same verified database, but using the designated lead role. Keep values in ignored local configuration. Ordinary auth and public intake retain independent gates. Roles and databases are bound to expected host/port. No production enablement is supported by this task.

Verified local setup uses PostgreSQL Portable 17.12. After synthetic checks pass, run the local test-support provisioner for dev and test on the verified running clusters to apply ordered migrations 003–005 and configure limited lead credentials. The scripts validate cluster and role identity before writes. On failure, investigate the state and restore service with the Lead Management feature gate off. Preserve additive data and migration history.

## Disposable tests

Run `node apps/api/tests/support/run-disposable-integration.ts core`, `catalog` or `leads` from the repo root for an isolated integration run with automatic teardown on success. The runner records the exact registration created by its provisioner, verifies the live test cluster and target again, and drops only that database when its suite passes and all connections have closed. It keeps failed targets for investigation. Review historical registrations and evidence before deleting targets from manual or interrupted runs.

Run apps/api/tests/support/provision-disposable.ts from the repo root against the verified test cluster. The provisioner applies migrations 001–006, creates an execution-specific empty database, runtime, migration and cleanup roles and writes an ignored env file. Register a separate lead runtime with apps/api/tests/support/provision-managed-lead-role.ts using the generated env file. Use a fresh disposable target for Lead Management and a separate fresh target for the public intake and authentication suites. Only the verified cleanup connection can delete the four explicitly registered Admin fixture tables. Do not run suites against protected databases.

## Admin V1 notifications

All routes live under `/api/v1/admin` and require an active staff session with the first-password change completed.

| Method and path | Contract |
|---|---|
| GET `/notifications?filter=all\|unread&cursor=…` | Returns `items`, `unreadCount` across all currently visible unread items, and nullable `nextCursor`. The signed cursor belongs to the authenticated recipient and filter. Page size is 25. |
| POST `/notifications/:notificationId/read` | Send an empty JSON object and CSRF token. Returns 204. A missing or inaccessible ID returns 404. |
| POST `/notifications/read-all` | Send an empty JSON object and CSRF token. Returns 204 after marking all currently visible notifications read. |
| GET `/notifications/stream` | Same-origin SSE with `update` events containing `{}`, an eight-second heartbeat and a ten-second reconnect hint. Limits are four streams per session and 32 per API process. |

Items contain `id`, `kind`, `createdAt`, nullable `readAt`, and nullable `leadId`. Kinds are `CREATED`, `ASSIGNED`, `UNASSIGNED`, `STATUS`, `CLOSED` and `REOPENED`. Assignment revocation has no Lead link. Existing Lead Detail authorization applies to every navigation. See the [JSON response schema](src/modules/notifications/response.json).

### Local rollout and recovery

Apply migration 006 before starting the updated API. Existing outbox rows stay outside the internal-delivery cutover. For an existing database, run the following grants as the migration owner and substitute the verified managed-lead runtime identifier. The public intake role retains its existing insert privilege.

```sql
GRANT SELECT ON superez_leads.notification_outbox TO superez_dev_admin_leads_runtime;
GRANT INSERT (lead_id,event_type,event_version,event_key,actor_id,previous_recipient_id,assigned_recipient_id),
  UPDATE (status,attempt_count,next_attempt_at,last_error_code)
  ON superez_leads.notification_outbox TO superez_dev_admin_leads_runtime;
GRANT USAGE ON SEQUENCE superez_leads.notification_outbox_id_seq TO superez_dev_admin_leads_runtime;
GRANT SELECT,INSERT,UPDATE (read_at) ON superez_admin.notifications TO superez_dev_admin_leads_runtime;
```

The worker starts on the listening API when Admin Lead Management is enabled. It claims with `FOR UPDATE SKIP LOCKED` and commits recipient rows with the delivered state. Process loss releases the lock and rolls back incomplete delivery. Delivery attempts back off for 1, 2, 4, 8 and 16 seconds and exhaust on the sixth failure. After fixing the underlying issue, the migration owner can requeue a reviewed internal job by its specific outbox ID. A delivered event or a historical row is excluded.

```sql
UPDATE superez_leads.notification_outbox
SET status='RETRY',attempt_count=0,next_attempt_at=clock_timestamp(),last_error_code=NULL
WHERE id = :reviewed_id AND internal_delivery AND status='EXHAUSTED';
```

When testing outage, supply the verified task-owned postmaster PID via SUPEREZ_TEST_POSTMASTER_PID. The suite refuses an outage when another database still has active clients. Stop only verified task-owned processes and retain original data directories. The protected inventory comparator runs using read-only transactions and compares original row fingerprints after test execution. No protected row content or DSNs are written into evidence.

## Privilege and concurrency notes

The dedicated lead role has selected employee/session columns for live revalidation, no credential hashes, and audit INSERT without audit read, update or delete. The public and ordinary Admin roles gain no privileged lead access. Use the existing transaction security guard, revalidate actor and session, then lock the scoped lead and check target/ETag. Disclosure audit commits before serialization. Actor, per pair and per lead disclosure caps are 30, 5 and 15 per minute in this process. Audit write failure rolls back associated changes. Scope and privacy checks must be preserved in any future Admin UI.
