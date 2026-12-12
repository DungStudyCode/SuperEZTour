#!/usr/bin/env bash
# AUTH-06 pre-migration snapshot. Run on the release host only.
set -euo pipefail
umask 077
base=/opt/superez/backups
media=/opt/superez/media
image=postgres:17-bookworm
[[ $(id -u) == 0 && $(stat -c %a "$base") == 700 ]]
[[ $(realpath "$media") == "$media" && -d "$media/display" ]]
[[ $(docker inspect superez-api-api-1 --format '{{range .Mounts}}{{if eq .Destination "/var/lib/superez/media"}}{{.Source}}{{end}}{{end}}') == "$media" ]]
[[ -s /etc/superez/migrate.env && -s /etc/superez/database-ca.pem ]]
docker image inspect "$image" >/dev/null
exec 9>>/run/lock/superez-release.lock
flock -n 9
[[ $(df -Pm "$base" | awk 'END {print $4}') -gt 8192 ]]
[[ -z $(find "$media" -type l -print -quit) ]]
snapshot=$(mktemp -d "$base/auth06-XXXXXXXX")
cd "$snapshot"
printf 'Backup ID %s\n' "$(basename "$snapshot")"
exec 2>diagnostics.log
restore=
cleanup() {
  if [[ -n "$restore" ]]; then docker rm -fv "$restore" >/dev/null; fi
}
trap cleanup EXIT
manifest() {
  (cd "$media" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum)
}
manifest >media.sha256
test -s media.sha256
python3 - <<'PY' | docker run --rm --pull never --cpus=0.5 --memory=384m --cap-drop ALL --security-opt no-new-privileges \
  --env-file /dev/stdin -e PGSSLMODE=verify-full -e PGSSLROOTCERT=/database-ca.pem \
  -e PGOPTIONS='-c default_transaction_read_only=on' -v /etc/superez/database-ca.pem:/database-ca.pem:ro \
  --entrypoint bash "$image" -ceu '
    test "$(psql -XAtc "SELECT current_user")" = superez_migrator
    test "$(psql -XAtc "SELECT count(*) FROM superez_leads.migration_history")" = 30
    exec pg_dump -Fc --lock-wait-timeout=5s -n superez_admin -n superez_leads -n superez_catalog
  ' >canonical.dump
from urllib.parse import urlsplit, unquote
from pathlib import Path
line=next(s for s in Path('/etc/superez/migrate.env').read_text().splitlines() if s.startswith('MIGRATION_DATABASE_URL='))
url=urlsplit(line.split('=',1)[1].strip().strip('"').strip("'"))
if url.scheme!='postgresql' or not url.hostname.endswith('.pooler.supabase.com') or url.port!=5432 or url.path!='/postgres' or not url.username.startswith('superez_migrator.') or url.query or url.fragment:
    raise SystemExit('Unexpected backup target')
for name,value in dict(PGHOST=url.hostname,PGPORT=str(url.port),PGUSER=url.username,PGPASSWORD=unquote(url.password),PGDATABASE='postgres').items():
    if not value or len(value.splitlines())!=1 or value.strip()!=value:
        raise SystemExit('Invalid connection parameter')
    print(name+'='+value)
PY
tar -C "$media" -cf media.tar .
manifest | cmp - media.sha256
sha256sum canonical.dump media.tar media.sha256 >SHA256SUMS
restore=$(docker run -d --pull never --network none --cpus=0.5 --memory=512m \
  -e POSTGRES_HOST_AUTH_METHOD=trust "$image")
for attempt in {1..45}; do
  if docker exec "$restore" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi
  sleep 1
done
docker exec -i "$restore" pg_restore -h 127.0.0.1 -U postgres -d postgres -1 --no-owner --no-acl --exit-on-error <canonical.dump
docker exec "$restore" psql -U postgres -XAt -v ON_ERROR_STOP=1 -c "
  SELECT count(*)=30 AND max(name)='030_catalog_demo_publication.sql'
    AND to_regclass('superez_admin.employees') IS NOT NULL
    AND to_regclass('superez_admin.notifications') IS NOT NULL
    AND to_regclass('superez_leads.leads') IS NOT NULL
    AND to_regclass('superez_catalog.published_products') IS NOT NULL
    AND to_regnamespace('superez_customer') IS NULL FROM superez_leads.migration_history" | grep -qx t
docker exec "$restore" mkdir /tmp/restore-media
docker exec -i "$restore" tar -C /tmp/restore-media -xf - <media.tar
docker exec -i -w /tmp/restore-media "$restore" sha256sum --quiet -c - <media.sha256
sha256sum --quiet -c SHA256SUMS
date -u >verified
printf 'Verified 030 and %s media files\n' "$(wc -l <media.sha256)"
