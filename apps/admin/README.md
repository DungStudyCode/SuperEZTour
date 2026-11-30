# Super EZ Tour Admin

Vietnamese internal CRM for the existing Fastify Admin API. The app is built at `/admin/` and calls only the relative `/api/v1/admin/` namespace. The customer workspace remains independent.

## Local use

1. Start the verified local PostgreSQL development cluster. Confirm migrations 001–006, the managed-lead runtime grants and the existing Admin employee identity. See [local Lead Management and notifications](../api/LEAD_MANAGEMENT_LOCAL.md) and [Admin authentication](../api/ADMIN_AUTHENTICATION.md).
2. Start Fastify on loopback port 3103, with `ADMIN_ENABLED=true`, `ADMIN_LEADS_ENABLED=true`, the independent read/write DSNs and exact `ADMIN_ORIGIN=http://127.0.0.1:4302`. Keep credentials and keys in ignored API or process configuration. If needed, use the backend bootstrap procedure interactively.
3. From the repository root, run `npm run dev --workspace @superez/admin` and open `http://127.0.0.1:4302/admin/`.
4. Run `npm run typecheck --workspace @superez/admin`, `npm test --workspace @superez/admin` and `npm run build --workspace @superez/admin`. A future host must serve the Admin asset directory and its SPA fallback under `/admin/`, with API requests routed to Fastify.

Auth supports login, mandatory first-password change, own account and logout. Dashboard and lead views are role-scoped. Leads use exact reference search, server filters and cursor pagination. The route-backed detail supports masked customer data, independent contact and special-request disclosures, assignment, lifecycle, notes and activity. ADMIN employee actions include provisioning, profile and role updates, disable/reactivate, password reset and session revocation.

The notification bell opens a preview. The full Notification Center is at `/admin/notifications`. Both use the same authenticated API and reconcile read state across tabs. The browser polls every 30 seconds while using SSE for updates. Toasts are in-memory and appear for new notifications in a focused tab.

Shared response validators are generated from server JSON Schema at build/dev configuration time. The browser bundle runs standalone validators and uses no dynamic schema compilation. Session cookies remain browser-managed. Raw disclosures and one-time temporary passwords are transient component state, with no persistent query or browser storage. No automatic copying is provided.

## PostgreSQL browser verification

Provision a fresh execution-scoped database and managed lead role using the guarded test scripts in `apps/api/tests/support`. Pass the generated ignored environment file as `SUPEREZ_ADMIN_E2E_ENV`, and provide synthetic `SUPEREZ_ADMIN_E2E_EMAIL` ending in `@example.test` and `SUPEREZ_ADMIN_E2E_PASSWORD` through the process environment. Then run `npm run e2e --workspace @superez/admin` with Chrome available. Tests use synthetic data and no trace, screenshot or video capture by default. The browser database must never be either original local database. Use `SUPEREZ_ADMIN_E2E_EXTERNAL=true` only when manually running both owned Admin Vite and the guarded `tests/server.ts` fixture server.

For the outage case, set `SUPEREZ_ADMIN_E2E_OUTAGE=true` and provide the verified task-owned test-cluster PID as `SUPEREZ_ADMIN_E2E_POSTMASTER_PID`. It rejects unrelated database clients, checks executable hashes and restarts the same test cluster. Leave outage disabled when using a shared cluster.

To run on separate listeners, set `SUPEREZ_ADMIN_E2E_PORT=4314` and `SUPEREZ_ADMIN_API_PORT=3114` after confirming both ports are free. Run `npm run e2e --workspace @superez/admin -- notifications.spec.ts` for the notification flow. Optional `SUPEREZ_NOTIFICATION_SCREENSHOTS` directs synthetic captures to a specific directory.
