# Deployment & VPS Operations Guide — Super EZ Tour

## 1. Deployment Architecture Overview

The next unified deployment serves Customer and Marketplace under `https://superez.site/`, Admin under `/admin/`, and API under `/api/`. The [apex Admin locations](../../infrastructure/nginx/superez-apex-admin.locations.example) mount the existing separate Admin static release and proxy the Admin API and SSE to the loopback Fastify listener. Install them with the [Customer vhost](../../infrastructure/nginx/superez.site.conf.example) and the [Customer API locations](../../infrastructure/nginx/superez-public-api.locations.example).

This routing is prepared in the repository. During an authorized cutover, configure the one exact Admin origin as `https://superez.site`, plan a fresh sign-in because cookies are host-only, and verify public ingress, CSRF, session and SSE at the apex before retiring the legacy Admin host. Customer scripts and Admin then share the same origin, so Customer release review also protects the Admin session boundary. Keep Catalog preview off in production. Published product access requires the Catalog schema, read-only published-view grants and an authorized API gate. Use the development fixtures only in the development database.

The public customer website (`@superez/web`, `https://superez.site`) deploys as a static Vite SPA from `apps/web/dist` to Ubuntu VPS (`103.75.187.40`, SSH port `24700`) using **Zero-Downtime Atomic Symlink Swaps** served by Nginx:

```text
/var/www/superez/
├── current -> /var/www/superez/releases/<active-release-id>
├── previous -> /var/www/superez/releases/<previous-release-id>
└── releases/
    ├── 20261119-01/
    └── 20261128-163000/
        ├── assets/          # Hashed JS, CSS & destination WebP assets
        ├── index.html
        └── logo.png
```

Nginx serves `/var/www/superez/current`. On release activation, `/opt/superez/scripts/deploy.sh` creates a temporary symlink and executes `mv -Tf` at the Linux kernel level for zero-downtime cutover without reloading Nginx.

---

## 2. Local Verification & Deployment Commands

Scripts are located in `scripts/deployment/` (`deploy.ps1` and `rollback.ps1`), with root wrapper compatibility via `npm run deploy:dry-run`:

### 2.1 Local dry-run

Preview the targets and Git commit. The dry-run exits before building or connecting to the VPS.

```powershell
npm run deploy:dry-run
.\scripts\deployment\deploy.ps1 -Target All -DryRun
```

### 2.2 Deploy an authorized release

```powershell
.\scripts\deployment\deploy.ps1 -Target Web
.\scripts\deployment\deploy.ps1 -Target API
.\scripts\deployment\deploy.ps1 -Target Admin
.\scripts\deployment\deploy.ps1 -Target All
```

Check that HEAD is the authorized commit. Deployment rejects uncommitted release inputs and builds from a temporary Git archive without workspace environment files. `All` builds every artifact before uploading, then starts with API. An API failure holds Web and Admin at their current releases. Web and Admin report their own outcomes and have independent rollback. The API candidate first runs readiness against the active Compose profile in a one-off container without publishing its port. Production migrations, seed and data transfer require separate operations. The pipeline uploads over pinned SSH, verifies archive SHA-256 on the VPS, serializes activation and rollback, and checks ViVu before and after. Web uses the existing server-side release scripts and verifies key entry points and assets. Admin reports `STAGED` while HTTPS ingress is absent.

### 2.3 Manual Rollback

```powershell
.\scripts\deployment\rollback.ps1 -Target Web
.\scripts\deployment\rollback.ps1 -Target API
.\scripts\deployment\rollback.ps1 -Target Admin
```

Rollback prompts for confirmation, requires a previous release, and checks health again. API rollback switches the Compose image. Database recovery is a separate procedure. Releases are retained.

---

## 3. API and Admin prerequisites

- API requires a Docker build host targeting Linux amd64 and an isolated production PostgreSQL connection. Provision the runtime environment at `/etc/superez/api.env` and CA at `/etc/superez/database-ca.pem` through the authorized operator. Keep migration credentials out of the runtime environment. Confirm the migration set and readiness schema with [the database runbook](SUPABASE.md). The [production Compose file](../../infrastructure/docker/compose.prod.yml) binds port 3103 to loopback and keeps feature gates closed. The CLI runs no migrations.
- Apply the [Customer API locations](../../infrastructure/nginx/superez-public-api.locations.example) only after loopback readiness. Admin uses the [separate vhost](../../infrastructure/nginx/admin.superez.site.conf.example), DNS `A admin.superez.site → 103.75.187.40`, and its own certificate. Install the HTTP ACME location first for certificate issuance. The Admin TLS vhost restricts static content and API access to loopback via a controlled SSH tunnel. Admin authentication and SSE require the production feature gate and separate verification. Check ViVu before and after an ingress change, and run `nginx -t` before reloading.

### DEPLOY-03 backlog

GitHub Actions CI/CD, blue-green and advanced zero-downtime API deployment, monitoring dashboard, large-scale load testing, automated cleanup, public API hostname, dedicated least-privilege deployment user, and bundle optimization.

---

## 4. Non-Negotiable ViVu Production Isolation Rules

VPS `103.75.187.40` co-hosts the live **ViVu** platform. All engineers must strictly obey:
1. **NEVER** modify `/etc/nginx/sites-available/vivu.conf` or `/etc/nginx/sites-enabled/vivu.conf`.
2. **NEVER** stop, restart, or inspect secrets of the `vivu-backend` Docker container.
3. **NEVER** run global destructive Docker commands (`docker system prune`, `docker volume prune`, `docker stop $(docker ps -q)`).
4. **NEVER** touch ViVu's MongoDB instance.
5. **NEVER** alter `/etc/ssh/sshd_config` or port `24700`.
6. **NEVER** run `certbot --nginx` blindly against live server blocks.
7. **NEVER** delete `/var/www/superez/current` or `/var/www/superez/previous` targets (retain at least the 5 most recent releases).

## 5. Operator troubleshooting and manual recovery

### Task 03.5 ingress preparation

Keep the production feature gates closed while validating routing in an isolated environment. Serve the Customer SPA and Admin SPA from separate roots. Give the Admin prefix its own SPA fallback and immutable asset location. Preserve same-origin API routing and no-store responses. Verify direct browser navigation to protected Admin paths and static-asset 404 behavior.

For the notification stream, verify HTTP/1.1 forwarding, disabled proxy buffering and an upstream read timeout longer than the heartbeat interval. Test the API body limit, origin handling, private response caching, security headers and Secure cookie transport over HTTPS. Verify trusted proxy hops and rate-limit behavior in staging before enabling forwarded client-IP handling. The current Nginx sample remains a reference pending isolated syntax, routing, SSE and TLS verification.

Reference locations for the isolated HTTPS server block follow. The release directory contains the Customer build at its root and the Admin build in its `admin/` subdirectory. The loopback upstream is the task-owned API.

```nginx
location = /admin { return 308 /admin/; }
location ^~ /admin/assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header X-Content-Type-Options nosniff always;
    try_files $uri =404;
}
location /admin/ {
    add_header Cache-Control "no-store" always;
    add_header X-Content-Type-Options nosniff always;
    try_files $uri $uri/ /admin/index.html;
}
location = /api/v1/admin/notifications/stream {
    proxy_pass http://127.0.0.1:3115;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host $host;
    proxy_buffering off;
    proxy_cache off;
    proxy_intercept_errors off;
    proxy_read_timeout 45s;
}
location ^~ /api/v1/ {
    proxy_pass http://127.0.0.1:3115;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    client_max_body_size 16k;
    proxy_cache off;
    proxy_intercept_errors off;
}
location / { try_files $uri $uri/ /index.html; }
```

For an isolated config, run `nginx -t -c <isolated-config>` first. Then use `curl -I` against Customer and Admin deep links and a missing asset. Verify API JSON errors with `curl -i` and verify unbuffered events with `curl -N` from an authenticated synthetic session. Confirm `no-store` on protected responses and check Secure cookies on HTTPS. Keep incoming forwarded IP headers outside the trust boundary until the ingress and trusted-hop policy is approved. Use the API environment body cap when it differs from the 16 KiB reference. Retain the existing TLS and Customer asset locations in the reviewed config.

- Verify SSH key permissions before preflight. The deploying Windows account needs read access and the private key should have restrictive ACLs.
- For a build error, run the workspace build locally and inspect its diagnostics. For an SCP error, verify connectivity and free space before retrying.
- The first deployment needs a second successful release before a previous release is available for rollback.
- For browser verification, check the destination route, WebGL rendering and console. HTTP checks verify delivery of the application and assets.
- For authorized manual recovery, record the current target, verify the selected release directory and its assets, then atomically replace the current symlink using a temporary symlink on the same filesystem. Confirm the resolved target and repeat the health checks in section 2. Release deletion requires explicit approval, including releases outside the five most recent.
### PROD-01 entry point

Run these commands in Git Bash on the Windows workstation with Docker Desktop available.

```bash
./scripts/production/deploy.sh all --marketplace --dry-run
./scripts/production/deploy.sh database backup
./scripts/production/deploy.sh database migrate <verified-backup-id>
./scripts/production/deploy.sh api
./scripts/production/deploy.sh web --marketplace
./scripts/production/deploy.sh admin
```

The database procedure targets the Super EZ Tour production project and checks the active image against migration history. Its backup covers the two application schemas, retains the dump on the VPS, and requires a successful restore in a local container with no external network. The restore drill skips role ownership and ACL replay because the container uses disposable roles. The archive retains them for an authorized recovery into an environment with the matching roles. The migration command accepts a checksum-verified dump tied to the active API image. Keep migration and deployment sequential.

Before activating Marketplace Web, enable `CATALOG_ENABLED=true` in the intended API release profile and verify the categories, listings and published-only policy. Keep `CATALOG_PREVIEW_ENABLED=false`. The Web release requires the apex categories endpoint before switching the current pointer. `all --marketplace` builds all artifacts first and activates API, Web and Admin in order using the configured API profile. The release command inherits the current Compose profile, so an API deployment alone does not change approved gates or move Admin to apex.

For an apex Admin cutover, stage the apex snippets and one exact Admin origin, test the production-equivalent configuration in isolation, and verify the apex login, cookies, CSRF, CRM and SSE. Keep the legacy vhost configuration and its API profile available for rollback. Restore the matching profile and vhost together if the cutover fails, validate with `nginx -t` before reload and verify ViVu.

Application rollback uses `./scripts/production/deploy.sh rollback web`, `rollback api` or `rollback admin`. Roll back Web first if the previous API lacks Catalog. Application rollback leaves schema and production data in place.

The apex Admin cutover uses the existing API image and stores its matching previous profile and both gateway snapshots with the API release. Verify an existing ADMIN session on the Windows workstation with `node scripts/production/admin-apex-smoke.mjs`. Sign in directly in the Chrome window it opens. The smoke checks CRM, employees, Notification SSE and logout without writing test CRM data.

After the authenticated smoke passes, the reviewed, committed entry point `./scripts/production/deploy.sh admin-origin canonical` redirects the legacy portal to apex and closes its Admin API ingress. `./scripts/production/deploy.sh admin-origin rollback` restores the matching subdomain configuration and previous API profile together. Catalog preview remains off. Normal Admin application releases probe the active origin.
