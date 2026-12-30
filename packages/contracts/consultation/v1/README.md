# Consultation API v1

## Customer authentication (CONSULTATION-AUTH-01)

All new consultations require an active Customer session, including general, PDP and My Trip requests for all ten product types. This applies to POST /api/v1/leads, /api/v2/leads and /api/v1/catalog/products/:slug/{daily,golf,stay}-quote. Send same-origin cookies and the existing browser origin proof. X-Customer-Id is an optional account-change guard, never an identity source. For both lead versions the optional X-Consultation-Currency header (KRW or VND) records the display preference, independently of any budget or quoted price. Keep this header identical on idempotent retries. No customer ID belongs in the JSON body. The server links the lead to the session account atomically. Preserve the submitted contact and service snapshot separately from the current profile.

Missing, expired or changed sessions return 401. Invalid origin or blocked accounts return 403. On 401 sign in again before retrying the same account's request. Never reuse drafts or receipts across accounts. Guest access to existing chat, quotes and bookings still requires the original unexpired guest capability while signed out. Signing in does not claim old records by contact information.

`POST /api/v1/leads` accepts JSON using [the request schema](request.schema.json), with an opaque `Idempotency-Key` header of 16–128 ASCII letters, digits, underscores or hyphens. Send a cryptographically random key per immutable attempt. The draft `requestId` is separate and is neither the attempt key nor the receipt.

The server returns [a receipt](receipt.schema.json) after commit. **201** is new and **200** replays that receipt. **400** covers malformed JSON, unsupported schema version and invalid attempt keys. **409** means the same key was used for different content. **413/415** enforce size and media type. **422** describes schema/domain issues using field paths and stable codes. **429/503** provide retry guidance through `Retry-After`; **500** is an unexpected failure. See [the error schema](error.schema.json). Responses are `no-store`. There is no public receipt lookup.

Route and source are client-reported attribution, locale is UI language, and market is server-derived. Dates are date-only and checked for new leads in Seoul time. Guests and duration are bounded technical integers. Contact is exactly one method; the synthetic policy permits configured phone/email. Kakao is gated and Zalo is excluded.

[Synthetic example](synthetic.json) is for isolated testing. Task 03.2 may adopt these schemas without changing the V1 envelope. Preserve key and immutable payload across ambiguous failure and only display success from a genuine receipt.
