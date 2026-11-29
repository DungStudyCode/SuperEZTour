# Future test and regression plan

| Gate | Real test cases / evidence |
|---|---|
| Scope | ADMIN all, CONSULTANT assigned, denied unassigned/other employee/restricted/revoked; same 404 for missing vs out of scope; list, counts, child tables, detail and dashboard scoped; UUID/cursor substitution logically rejected. |
| PII | Assert strict projections for each contact method and free-text field, no logs/cache/activity leakage, mismatch/missing CSRF denied, all successful reveals have one audit row, injected audit write failure returns no private field, rate bound per actor and per lead. |
| Assignment | Active consultant eligibility, unknown/disabled/closed/role conflict; assign, reassign, unassign, same-target no-op, stale version, disable and reassignment races, no history drift. |
| Lifecycle | Every matrix cell, valid closure metadata, legacy closed behavior, reason bounds, audit failure rollback, simultaneous conflicting status/close/reopen, assert final row version, event counts and actor. |
| Notes/activity | Unicode plain-text handling, empty/long inputs, parent scope, stable pagination, content-free audit, concurrent distinct appends, same operation replay vs changed body conflict, closed-note policy. |
| Dashboard | Seoul date-boundary and UTC cutoff, date/window bounds, no mixtures of global and scoped totals, empty/aggregate outputs, explain plans on representative synthetic fixtures. |
| Concurrency | Use independent PostgreSQL transactions with deterministic barriers. Cover disable vs reveal/assignment, reassign vs note/status/reveal, duplicate update versions, bounded lock waits and consistent lock ordering. Check persisted state and event counts. |
| Outage | Stop only identified disposable test cluster during implementation verification. Verify readiness 503/live 200, no mutation or reveal success, restart, persistent scope/revocation, retries preserve version and operation semantics. |
| 03.1 | Baseline and rerun existing disposable integration suite after additive migrations; check exact receipt, six-table atomicity, consent, replay, concurrency, no audit leakage, prod gate. |
| 03.2 | Model/transport tests plus Korean Hanoi synthetic browser receipt with real DB proof; non-Hanoi gates and customer asset checksum regression. |
| 03.3A | Full integration including test outage, bootstrap and usable last ADMIN races, passwords, replay, live generation, CSRF, RBAC, cookie and audit atomicity. Preserve no Admin production enablement. |

This audit ran only local typecheck, unit/model/injection and contract checks. Historical real-PG and browser evidence supports the accepted baseline. This phase did not reproduce mutating tests.
