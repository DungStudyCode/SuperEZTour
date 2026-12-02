#!/usr/bin/env bash
set -euo pipefail
umask 077

action=${1:-}
[[ $action == cutover || $action == canonical || $action == rollback ]] ||
    { echo 'Usage: admin-apex.sh cutover <locations>|canonical|rollback' >&2; exit 2; }
base=/opt/superez/api
site=$(readlink -f /etc/nginx/sites-enabled/superez.conf)
[[ $site == /etc/nginx/sites-available/* ]]
legacy=/etc/nginx/sites-enabled/superez-admin.conf
legacy_site=$(readlink -f "$legacy")
[[ $legacy_site == /etc/nginx/sites-available/* ]]
vivu_site=/etc/nginx/sites-enabled/vivu.conf
snippet=/etc/nginx/snippets/superez-prod01-admin-apex.conf
exec 9>/run/lock/superez-release.lock
flock -n 9
current=$(readlink -f "$base/current")
[[ $current == "$base/releases/"* && -s $current/image.txt ]]

compose() {
    local release=$1
    shift
    SUPEREZ_API_IMAGE=$(cat "$release/image.txt") docker compose -p superez-api -f "$release/compose.prod.yml" "$@"
}
pointer() {
    ln -s "$2" "$base/.$1.$$"
    mv -Tf "$base/.$1.$$" "$base/$1"
}
install_site() {
    local destination=${2:-$site}
    install -m 0644 "$1" "$destination.prod01-new"
    mv -Tf "$destination.prod01-new" "$destination"
    nginx -t && systemctl reload nginx
}
ready() {
    for attempt in {1..15}; do
        if [[ $(curl -fsS --max-time 3 http://127.0.0.1:3103/health/ready 2>/dev/null) == '{"status":"ready"}' ]]; then return; fi
        sleep 2
    done
    return 1
}
vivu() { curl -fsS --max-time 8 -o /dev/null -w 'ViVu HTTP %{http_code}\n' https://api.vivu.site/health; }
probe() {
    local host=$1 path=$2
    shift 2
    curl --noproxy '*' --resolve "$host:443:127.0.0.1" --max-time 8 -sS "$@" "https://$host$path"
}
status() { probe "$@" -o /dev/null -w '%{http_code}'; }

vivu
protected=$(sha256sum "$legacy" "$vivu_site")
vivu_container=$(docker inspect --format '{{.Id}} {{.State.StartedAt}}' vivu-backend)
if [[ $action == canonical ]]; then
    grep -Fqx '      ADMIN_ORIGIN: https://superez.site' "$current/compose.prod.yml"
    cmp -s "$current/prod01-apex-live.conf" "$site"
    [[ ! -e $current/prod01-legacy-before.conf ]]
    [[ $(grep -cE '^[[:space:]]*server_name admin\.superez\.site;$' "$legacy_site") == 2 ]]
    cp -p "$legacy_site" "$current/prod01-legacy-before.conf"
    awk '
        { print }
        /^[[:space:]]*server_name admin\.superez\.site;$/ && ++count == 2 {
            print "    if ($uri = /) { return 302 https://superez.site/admin/; }"
            print "    if ($uri ~ ^/admin(/|$)) { return 302 https://superez.site$request_uri; }"
            print "    if ($uri ~ ^/api/v1/admin(/|$)) { return 404; }"
        }' "$legacy_site" > "$current/prod01-legacy-canonical.conf"
    success=0
    trap 'if [[ $success == 0 ]] && install_site "$current/prod01-legacy-before.conf" "$legacy_site"; then
        rm -f -- "$current/prod01-legacy-before.conf" "$current/prod01-legacy-canonical.conf"
    fi' EXIT
    install_site "$current/prod01-legacy-canonical.conf" "$legacy_site"
    for attempt in {1..6}; do
        if [[ $(probe admin.superez.site /admin/leads -o /dev/null -w '%{redirect_url}') == https://superez.site/admin/leads ]]; then break; fi
        sleep 1
    done
    [[ $(probe admin.superez.site /admin/leads -o /dev/null -w '%{redirect_url}') == https://superez.site/admin/leads ]]
    [[ $(status admin.superez.site /api/v1/admin/auth/me) == 404 ]]
    [[ $(status superez.site /api/v1/admin/auth/me) == 401 ]]
    [[ $(docker inspect --format '{{.Id}} {{.State.StartedAt}}' vivu-backend) == "$vivu_container" ]]
    vivu
    success=1
    echo 'Legacy Admin routes redirect to apex; original vhost retained for rollback.'
    exit
fi
if [[ $action == rollback ]]; then
    [[ -s $current/prod01-apex-before.conf && -s $current/prod01-apex-previous.txt && -s $current/prod01-apex-live.conf ]]
    cmp -s "$current/prod01-apex-live.conf" "$site"
    old=$(readlink -f "$(cat "$current/prod01-apex-previous.txt")")
    [[ $old == "$base/releases/"* && -s $old/image.txt ]]
    grep -Fqx '      CATALOG_PREVIEW_ENABLED: "false"' "$old/compose.prod.yml"
    compose "$old" config --quiet
    legacy_canonical=0
    if [[ -s $current/prod01-legacy-canonical.conf ]]; then
        cmp -s "$current/prod01-legacy-canonical.conf" "$legacy_site"
        legacy_canonical=1
    fi
    if ! { compose "$old" up -d --no-build --pull never && ready &&
           install_site "$current/prod01-apex-before.conf" &&
           { [[ $legacy_canonical == 0 ]] || install_site "$current/prod01-legacy-before.conf" "$legacy_site"; } &&
           [[ $(status admin.superez.site /api/v1/admin/auth/me) == 401 ]]; }; then
        install_site "$current/prod01-apex-live.conf"
        if [[ $legacy_canonical == 1 ]]; then install_site "$current/prod01-legacy-canonical.conf" "$legacy_site"; fi
        compose "$current" up -d --no-build --pull never
        exit 1
    fi
    pointer previous "$current"
    pointer current "$old"
    rm -f -- "$snippet"
    vivu
    echo 'Admin origin restored to subdomain; Catalog preview stays off.'
    exit
fi

source_snippet=${2:?Pass the staged apex locations file}
[[ -s $source_snippet && ! -e $snippet ]]
grep -Fqx '      ADMIN_ORIGIN: https://admin.superez.site' "$current/compose.prod.yml"
grep -Fqx '      CATALOG_ENABLED: "true"' "$current/compose.prod.yml"
grep -Fqx '      CATALOG_PREVIEW_ENABLED: "false"' "$current/compose.prod.yml"
grep -Fqx '      LEAD_INTAKE_ENABLED: "false"' "$current/compose.prod.yml"
[[ $(grep -cE '^[[:space:]]*server_name superez\.site;$' "$site") == 1 ]]
next="$base/releases/$(date -u +%Y%m%dT%H%M%SZ)-admin-apex"
mkdir "$next"
cp -a "$current/." "$next/"
cp -p "$site" "$next/prod01-apex-before.conf"
printf '%s\n' "$current" > "$next/prod01-apex-previous.txt"
sed -i 's@^      ADMIN_ORIGIN: https://admin\.superez\.site$@      ADMIN_ORIGIN: https://superez.site@' "$next/compose.prod.yml"
compose "$next" config --quiet
{
    cat <<'NGINX'
map $uri $superez_apex_login_source {
    default "";
    /api/v1/admin/auth/login $binary_remote_addr;
}
limit_req_zone $superez_apex_login_source zone=superez_apex_login:1m rate=30r/m;
NGINX
    awk -v snippet="$snippet" '{
        print
        if ($0 ~ /^[[:space:]]*server_name superez\.site;$/) print "    include " snippet ";"
    }' "$site"
} > "$next/prod01-apex-live.conf"

changed_site=0
changed_api=0
success=0
recover() {
    if [[ $success == 0 ]]; then
        if [[ $changed_site == 1 ]]; then install_site "$next/prod01-apex-before.conf" || :; fi
        if [[ $changed_api == 1 ]]; then compose "$current" up -d --no-build --pull never || :; ready || :; fi
        rm -f -- "$snippet"
        vivu || :
    fi
}
trap recover EXIT
install -m 0644 "$source_snippet" "$snippet"
changed_site=1
install -m 0644 "$next/prod01-apex-live.conf" "$site.prod01-new"
mv -Tf "$site.prod01-new" "$site"
nginx -t
changed_api=1
compose "$next" up -d --no-build --pull never
ready
systemctl reload nginx
admin_hash=$(sha256sum /var/www/superez-admin/current/index.html | cut -d' ' -f1)
for uri in /admin/ /admin/leads /admin/employees; do
    for attempt in {1..6}; do
        if [[ $(probe superez.site "$uri" -f | sha256sum | cut -d' ' -f1) == "$admin_hash" ]]; then break; fi
        sleep 1
    done
    if [[ $(probe superez.site "$uri" -f | sha256sum | cut -d' ' -f1) != "$admin_hash" ]]; then
        printf 'Admin SPA probe did not serve the expected release at %s (HTTP %s).\n' "$uri" "$(status superez.site "$uri")" >&2
        exit 1
    fi
done
for endpoint in /auth/me /leads /employees /notifications/stream; do
    code=$(status superez.site "/api/v1/admin$endpoint")
    [[ $code == 401 ]] || { printf '%s: expected HTTP 401, got %s.\n' "$endpoint" "$code" >&2; exit 1; }
done
code=$(status superez.site /api/v1/admin/auth/csrf -H 'Origin: https://admin.superez.site')
[[ $code == 403 ]] || { printf 'Legacy-origin CSRF probe: expected HTTP 403, got %s.\n' "$code" >&2; exit 1; }
probe superez.site /api/v1/admin/auth/csrf -f -H 'Origin: https://superez.site' -D - -o /dev/null |
    awk 'tolower($0) ~ /^set-cookie:/ && /Secure/ && /HttpOnly/ && /SameSite=Strict/ {found=1} END {exit !found}' ||
    { echo 'Apex challenge cookie is missing expected attributes.' >&2; exit 1; }
[[ $(status superez.site /api/v1/catalog/products) == 200 ]]
[[ $(sha256sum "$legacy" "$vivu_site") == "$protected" ]]
[[ $(docker inspect --format '{{.Id}} {{.State.StartedAt}}' vivu-backend) == "$vivu_container" ]]
vivu
pointer previous "$current"
pointer current "$next"
success=1
printf 'Apex Admin ingress active: %s\n' "$next"
