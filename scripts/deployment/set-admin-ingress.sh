#!/bin/bash
set -euo pipefail

mode=${1:-}
[[ $# == 1 && ( $mode == public || $mode == tunnel ) ]] || {
    echo 'Usage: set-admin-ingress.sh public|tunnel' >&2
    exit 2
}

base=/opt/superez/api
site=/etc/nginx/sites-available/superez-admin.conf
exec 9>/run/lock/superez-release.lock
flock -n 9
old=$(readlink -f "$base/current")
[[ $(dirname "$old") == "$base/releases" && -f $old/.superez-verified ]]
[[ $(readlink -f /etc/nginx/sites-enabled/superez-admin.conf) == "$site" && ! -e $site.new ]]

vivu() { curl --noproxy '*' -fsS --max-time 8 -o /dev/null -w 'ViVu %{http_code}\n' https://api.vivu.site/health; }
probe() {
    curl --noproxy '*' -sS --max-time 8 --resolve "admin.superez.site:443:$1" \
        -o /dev/null -w '%{http_code}' "https://admin.superez.site$2"
}
compose() {
    local release=$1
    shift
    SUPEREZ_API_IMAGE=$(cat "$release/image.txt") docker compose --project-name superez-api \
        -f "$release/compose.prod.yml" "$@"
}
activate_site() {
    install -m 0644 "$1" "$site.new"
    mv -Tf "$site.new" "$site"
    nginx -t && systemctl reload nginx
}
require_probe() {
    local address=$1 path=$2 expected=$3 status attempt
    for attempt in {1..8}; do
        status=$(probe "$address" "$path") || status=000
        if [[ $status == "$expected" ]]; then
            printf 'Admin %s: HTTP %s\n' "$path" "$status"
            return 0
        fi
        sleep 1
    done
    printf 'Admin %s: expected HTTP %s, received %s\n' "$path" "$expected" "$status" >&2
    return 1
}
ready() {
    for attempt in {1..15}; do
        if [[ $(curl -fsS --max-time 3 http://127.0.0.1:3103/health/ready 2>/dev/null) == '{"status":"ready"}' ]]; then
            return 0
        fi
        sleep 2
    done
    return 1
}
set_pointer() {
    ln -s "$2" "$base/.${1}.$$"
    mv -Tf "$base/.${1}.$$" "$base/$1"
}

vivu
protected=$(sha256sum /etc/nginx/sites-enabled/vivu.conf /etc/nginx/sites-enabled/superez.conf)
vivu_container=$(docker inspect --format '{{.Id}} {{.State.StartedAt}}' vivu-backend)
public_ip=103.75.187.40
if [[ $mode == public ]]; then
    grep -Fq 'proxy_set_header X-Forwarded-For $remote_addr;' "$site"
    grep -q 'limit_req zone=superez_admin_login' "$site"
    [[ $(probe "$public_ip" /admin/) == 403 ]]
    [[ $(grep -c '^    \(allow 127\.0\.0\.1;\|allow ::1;\|deny all;\)$' "$site") == 3 ]]
    gateway=$(docker inspect --format '{{range .NetworkSettings.Networks}}{{.Gateway}}{{end}}' superez-api-api-1)
    [[ $(docker port superez-api-api-1 3103/tcp) == '127.0.0.1:3103' ]]
    grep -Fqx "      TRUSTED_PROXY_IPV4: $gateway" "$old/compose.prod.yml"
    target="$old-$(date -u +%Y%m%dT%H%M%S)-public"
    mkdir "$target"
    cp -p "$site" "$target/admin.conf.tunnel"
    sed '/^    allow 127\.0\.0\.1;$/d; /^    allow ::1;$/d; /^    deny all;$/d' "$site" > "$target/admin.conf.public"
    sed 's/ADMIN_PRODUCTION_TUNNEL_ONLY: "true"/ADMIN_PRODUCTION_TUNNEL_ONLY: "false"\n      ADMIN_PUBLIC_INGRESS: "true"/' \
        "$old/compose.prod.yml" > "$target/compose.prod.yml"
    grep -Fqx '      ADMIN_PUBLIC_INGRESS: "true"' "$target/compose.prod.yml"
    cp "$old/image.txt" "$old/image-digest.txt" "$target/"
    printf '%s\n' "$old" > "$target/tunnel-release.txt"
    compose "$target" config --quiet
    succeeded=0
    restore_tunnel() {
        if [[ $succeeded == 0 ]]; then
            activate_site "$target/admin.conf.tunnel"
            compose "$old" up -d --no-build --pull never
            vivu
        fi
    }
    trap restore_tunnel EXIT
    compose "$target" up -d --no-build --pull never
    ready
    activate_site "$target/admin.conf.public"
    require_probe "$public_ip" /admin/ 200
    for endpoint in /leads /employees /notifications/stream; do
        require_probe "$public_ip" "/api/v1/admin$endpoint" 401
    done
else
    grep -Fqx '      ADMIN_PUBLIC_INGRESS: "true"' "$old/compose.prod.yml"
    [[ -s $old/admin.conf.tunnel && -s $old/tunnel-release.txt ]]
    target=$(readlink -f "$(cat "$old/tunnel-release.txt")")
    [[ $(dirname "$target") == "$base/releases" && -f $target/.superez-verified ]]
    activate_site "$old/admin.conf.tunnel"
    require_probe "$public_ip" /admin/ 403
    compose "$target" up -d --no-build --pull never
    ready
fi

[[ $(sha256sum /etc/nginx/sites-enabled/vivu.conf /etc/nginx/sites-enabled/superez.conf) == "$protected" ]]
[[ $(docker inspect --format '{{.Id}} {{.State.StartedAt}}' vivu-backend) == "$vivu_container" ]]
vivu
touch "$target/.superez-verified"
set_pointer previous "$old"
set_pointer current "$target"
succeeded=1
printf 'Admin ingress mode: %s\n' "$mode"
