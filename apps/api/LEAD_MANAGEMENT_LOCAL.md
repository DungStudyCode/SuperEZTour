# Local Lead Management

The feature is local-only and disabled by default. Set ADMIN_ENABLED and ADMIN_LEADS_ENABLED explicitly with exact loopback ADMIN_ORIGIN, an independent ADMIN_LEADS_CURSOR_KEY and a dedicated ADMIN_LEADS_DATABASE_URL from the same verified database, but using the designated lead role. Keep values in ignored local configuration. Ordinary auth and public intake retain independent gates. Roles and databases are bound to expected host/port. No production enablement is supported by this task.

Verified local setup uses PostgreSQL Portable 17.12. After synthetic checks pass, run the local test-support provisioner for dev and test on the verified running clusters to apply ordered migrations 003–005 and configure limited lead credentials. The scripts validate cluster and role identity before writes. On failure, investigate the state and restore service with the Lead Management feature gate off. Preserve additive data and migration history.

## Disposable tests

Run apps/api/tests/support/provision-disposable.ts from the repo root against the verified test cluster. Set SUPEREZ_B_MIGRATIONS=true after migrations 003–005 exist. The provisioner creates an execution-specific empty database, runtime, migration and cleanup roles and writes an ignored env file. Register a separate lead runtime with apps/api/tests/support/provision-managed-lead-role.ts using the generated env file. Use a fresh disposable target for a complete Lead Management integration run. The existing public/Auth test command is sequential; run it before the Lead Management suite when using the same database. Only the verified cleanup connection can delete the four explicitly registered Admin fixture tables. Do not try to run suites against protected databases.

When testing outage, supply the verified task-owned postmaster PID via SUPEREZ_TEST_POSTMASTER_PID. The suite refuses an outage when another database still has active clients. Stop only verified task-owned processes and retain original data directories. The protected inventory comparator runs using read-only transactions and compares original row fingerprints after test execution. No protected row content or DSNs are written into evidence.

## Privilege and concurrency notes

The dedicated lead role has selected employee/session columns for live revalidation, no credential hashes, and audit INSERT without audit read, update or delete. The public and ordinary Admin roles gain no privileged lead access. Use the existing transaction security guard, revalidate actor and session, then lock the scoped lead and check target/ETag. Disclosure audit commits before serialization. Actor, per pair and per lead disclosure caps are 30, 5 and 15 per minute in this process. Audit write failure rolls back associated changes. Scope and privacy checks must be preserved in any future Admin UI.
