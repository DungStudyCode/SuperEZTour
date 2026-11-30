# Findings and decision register

| ID | Finding | Effect and disposition |
|---|---|---|
| F01 Blocker | Canonical 03.3B report is PARTIALLY_COMPLETE / REMEDIATION_REQUIRED. Notebook deletion is recorded in Git but a separate signed-off acceptance and final SHA-256 are absent. | Mandatory C1–C9 prerequisite. C0 independent design can finish with limitations. |
| F02 Medium | Employee directory exposes cursor pagination and the full ADMIN employee DTO. No server eligibility/search filter or narrow assignment directory appears in the current schema. | C6 can use paginated ADMIN list, filter ACTIVE CONSULTANT locally per page and indicate incomplete result set. Owner decides whether a separate API contract is needed for large volume. |
| F03 Low | Own identity DTO contains ID, displayName, role, passwordChangeRequired only. | Account can show and change password/logout. Own email/profile editing is outside this contract. |
| F04 Medium | UI role can lag server revocation or assignment. Requests and responses may race across tabs. | Revalidate on focus and 401/403 transitions, abort obsolete requests, clear private local state. Server remains authoritative. |
| F05 Medium | Dashboard returns current-state distribution of a received cohort. No daily series. | Use count bars and cohort label, no fabricated trends. |
| F06 Medium | Nginx example has generic API and customer fallback only. | Future same-origin Admin asset/fallback configuration requires approval and verification. |
| F07 Low | No generated shared client, Admin UI package, or Admin browser suite currently. JSON schemas are authoritative. | Pick types/schema tooling in C1. Keep internal Fastify imports excluded. |
| F08 Medium | Existing notes DTO contains body; temporary secret responses and reveals are also raw. | Separate surfaces with ephemeral memory and no generic mutation/error logging. |

| Choice | Options / trade-off | Proposed default |
|---|---|---|
| Router and Server State | Reuse familiar React Router versus new stack. TanStack Query cancellation and invalidation versus larger hand-written loader/cache. | React Router; TanStack Query only for masked/operational data; pin compatible versions in C1. |
| UI primitives | Native table/dialog and small focused accessible primitives versus comprehensive library. | Native semantic table, composed focus-managed dialog, one small primitive library only if audited. |
| Form and validation | Typed controlled forms versus form library; generated schema integration versus duplicated constraints. | Shared JSON Schema-derived types; native forms and localized field-error map, evaluate complexity in C1. |
| Assignment directory | Paginated full directory with local eligibility; separate scoped lookup requires backend change. | Use existing API and document completeness boundary. Require owner decision for extension. |
| Copy PII and initial passwords | Explicit copy supports workflow but clipboard history is outside app control. | Default disable PII copying until approved; allow deliberate one-time credential copy with warning only if approved. |
| Reveal lifespan | Immediate close only versus short timeout and blur. | 60 seconds and clear on close, lead change, reassignment, tab hide, logout or session loss. |
| Window and dashboard visuals | Date picker plus bar counts versus timeline unavailable from API. | 30-day Seoul default, bars and accessible numeric table. |
| Drawer and mobile URL | State-only overlay versus route-backed deep link. | Route-backed overlay with list query preservation, full-screen mobile detail and explicit back link. |
| Language and storage | Intl labels, own dictionary, safe filter URL versus durable storage. | vi interface, original Korean text, Seoul operational dates; store only non-sensitive shell preference if approved. |
| Error and confirmation UX | Toast-only versus inline actionable messages. | Inline primary feedback and a polite live region; focused confirmation for closure, reset and disable. |
| Library matrix | Optional TanStack Table, chart library, form library add cost and bundle size. | Defer advanced table/chart/form dependencies, use CSS bars and semantic table initially. |
| Production security | Current local same-origin rules versus future distributed throttling/reverse proxy/auth hardening. | Verify deployment headers, rate coordination, monitoring, TLS, CSP and assets later under 03.5. |

All defaults are proposals pending C1–C9 authorization. No known confirmed critical/high bypass emerged in this source-focused review. No production or live database behavior was newly exercised.
