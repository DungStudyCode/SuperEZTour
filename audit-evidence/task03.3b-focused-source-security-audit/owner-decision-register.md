# Owner decision register

All recommendations below are proposed. Owner approval is required before finalizing these B contracts. Trade-offs combine security and workflow impacts. See the audit and catalog evidence for the current state.

| ID | Question | Source fact | Options and implications | Recommendation |
|---|---|---|---|---|
| D1 | Pagination | Lead time/UUID exist | Keyset gives stable bounded reads; offset shifts and scans | Keyset, signed and scoped |
| D2 | Page size | No Admin lead route | Smaller reduces response and query cost; larger helps operators | 25/100 |
| D3 | Search fields | Unique public reference | Exact reference is indexed; broader search adds ambiguity | Exact public reference |
| D4 | Contact search | Separate private table | Raw lookup increases sensitive indexing and enumeration | Keep off V1 |
| D5 | Filters and sort | Existing status, destination and assignee indexes | More combinations add index and planning complexity | Bounded status, destination, window, assignment and newest/oldest |
| D6 | Masking | Name/contact in lead_private | More characters help staff but can identify rare values | Minimal grapheme/digits, hide whole domains and Kakao |
| D7 | Full name | Customer name stored separately | Helpful for forms, increases disclosure scope | Separate explicit field group |
| D8 | Special requests | Unstructured private text | May carry highly sensitive contents; operator benefit varies | Omit raw in B |
| D9 | Reveal reason | Audit schema has event/outcome | Typed reason reduces sensitive logging; free text increases leakage | Required reason enum, no free text |
| D10 | Reveal audit | Employee-target FK cannot hold lead ID | Dedicated table clearly separates grants; additive column broadens existing table | Dedicated typed lead security audit |
| D11 | Reveal rate | Current limiter per process | Tight caps hinder burst use; large caps increase enumeration | 6/minute/session, tighter per-lead cap |
| D12 | Assignable roles | Employees have ADMIN and CONSULTANT | Allowing ADMIN mixes entitlement and assignment | Active CONSULTANT only |
| D13 | Disabled employee | Existing assignee nullable and assignment history absent | Auto-unassignment reduces visibility and loses attribution | Preserve assignment until manual change |
| D14 | Closed assignment | Stored status supports CLOSED | Transfers when closed may confuse historical attribution | Deny until reopen |
| D15 | Status transitions | Six values, no workflow rules | Strict adjacent adds clarity; skips save time at policy cost | Adjacent forward |
| D16 | Close taxonomy | Text closure reason today | Enum supports reporting; OTHER supports exceptions | Seven proposed reason codes |
| D17 | Reopen target | Prior active state not stored on lead | Restore known state maintains context; default NEW invents history | Restore known prior only |
| D18 | Reopen reason | Existing activity basic from/to | Typed reason documents decisions; no reason simplifies interaction | Required typed reason |
| D19 | Notes on closed leads | No notes table | Write access helps follow-up but softens closure | Read-only |
| D20 | Note policy | No text schema today | Long notes encourage unnecessary detail | Append-only text, max 2,000 chars |
| D21 | Note retry | Intake precedent uses idempotency | Operation UUID handles uncertain response; timestamps alone duplicate | Scoped UUID and payload digest |
| D22 | Note version | Existing version on lead | Bumping protects a combined form but causes unrelated conflicts | Independent note version semantics, parent lock |
| D23 | Activity events | Existing lead_activity has actor/from/to | Typed projection stable; arbitrary JSON can leak sensitive text | Allowlisted event metadata |
| D24 | Dashboard metrics | Only existing operational lead data | More measures add costly queries and ambiguous denominators | Counts by state, received/recent, ADMIN unassigned |
| D25 | Reporting timezone | timestamptz storage, Korean market | UTC useful for logs, Seoul matches customer reporting | UTC storage and Seoul calendar |
| D26 | Optimistic locking | record_version positive | ETag follows existing employee API; body version duplicates concern | If-Match 428/412 |
| D27 | Lock ordering | 03.3A shared advisory xact guard | Shared guard straightforward but serializes; finer rows improve throughput with complexity | Shared guard initially, measured load before change |
| D28 | Database privileges | Public role lacks private SELECT | Separate role contains exposure; reviewed functions could reduce connection footprint | Scoped Admin lead credential and narrow grants |
| D29 | Migration grouping | Existing ordered checksum runner | One migration is simpler, smaller groups aid review and rollback | 003 state/FKs, 004 notes/audit, 005 only measured indexes |
| D30 | Implementation test gates | 03.3A has real DB and browser intake evidence | Unit-only misses races and privilege constraints | Require real PostgreSQL race/outage/rollback plus regression |
