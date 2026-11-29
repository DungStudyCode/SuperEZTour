# Lead schema, constraints and transaction design

## Existing ERD

Lead 1 → 0..1 private contact, consent and intake idempotency. Lead 1 → many activity and outbox events. Employees 1 → many sessions and employee audit events. Lead assignee and operational actor are nullable UUID columns without current employee FKs. Existing lead intake creates all six related objects through one PostgreSQL transaction. Current schema and grants were observed in live read-only queries. [Migration 001](../../apps/api/migrations/001_lead_foundation.sql) · [Migration 002](../../apps/api/migrations/002_admin_identity.sql).

## Proposed ERD and additive migrations

- Employee 1 → many assigned leads, lead note authors and lead security audit actors. Lead 1 → many append-only notes and protected lead audit events. Lead activity remains the operational timeline. No lead deletion API.
- Candidate 003 adds validated-safe lead FKs after aggregate orphan checks, closure timestamp/by/prior status and controlled reason metadata. Preserve legacy CLOSED rows, existing nullable actors and rows created by public intake. If legacy reason or prior state is unknown, flag for owner resolution rather than inventing history. Positive record versions and current status/closure check stay intact. Keep optional detail in a sensitive projection and out of events.
- Candidate 004 adds note UUID, employee, lead, operation UUID, bounded text, timestamp and unique author/lead/operation constraint. Add typed activity metadata only where necessary and keep old event rows valid. Add restricted lead security audit (actor UUID, lead UUID, event, outcome, reason code, safe request ID, timestamp, bounded metadata). Do not reuse the employee target FK as a lead field.
- Candidate 005 adds indexes only after representative scoped query testing. Assess DDL locks, half-applied rollback, and any out-of-transaction concurrent index creation against the current single transaction runner. Recommend small transactional local indexes first and a separate controlled production plan. Roll back application by disabling Admin feature, retaining additive data.

## Privileges

Existing API role can insert public lead rows and select only its current public-required tables. Do not broadly grant private SELECT or lead deletion to it. Prefer a separately scoped Admin lead database credential/pool for contact reads and lead writes. A narrower security-definer function is an alternative only with reviewed search_path, parameterized calls, grants and transactional authorization. Runtime needs narrow SELECT/UPDATE/INSERT, service audit INSERT only, no DDL or history writes. Keep exposed data schemas restricted and Supabase Data API/Realtime exclusions verified in the future.

## Authorization and lock order

Extract a minimal live principal from 03.3A. On every list/detail/dashboard/child query, combine active employee/generation and lead assignment with the object predicate. For mutations and reveal acquire the same 03.3A security transaction lock first as a conservative V1 default, recheck current actor/session, select lead FOR UPDATE by scope then recheck version, then read/lock assignment target as needed under the same global guard. Use one lock order for all Admin paths and avoid calling remote dependencies while holding it. This makes disable/demotion and reassignment serializable with disclosure intent. Public intake uses a distinct scoped advisory lock and inserts new objects; no reverse shared lock. If elevated write load requires finer locks, design a cross-module row/order protocol and retest all races first. Row lock wait/statement timeout should be bounded. Audit and activity append after validation and before commit. Reveal releases selected contact only after successful commit. [PostgreSQL locking](https://www.postgresql.org/docs/17/explicit-locking.html).

## Optimistic locking

If-Match strong ETag with record version for assignment/status/close/reopen; compare under the lock. No-op returns existing version with no event. For note append use operation UUID and bounded content digest on replay; independent of lead version, still lock and authorize the parent. Optional retry after 503 must use fresh scoped state and existing operation UUID where applicable.
