#!/usr/bin/env bash
set -euo pipefail
umask 022

action=$1
target=$2
id=${3:-}
digest=${4:-}
work=$5
[[ $work =~ ^/tmp/superez-release\.[a-zA-Z0-9]+$ && -d $work ]]
trap 'rm -f -- "$work/artifact.tar" "$work/release.sh"; rmdir -- "$work"' EXIT
case "$target" in
    Web) base=/var/www/superez ;;
    Admin) base=/var/www/superez-admin ;;
    API) base=/opt/superez/api ;;
    *) exit 2 ;;
esac

exec 9>/run/lock/superez-release.lock
flock -n 9 || { echo 'Another Super EZ Tour release is active'; exit 1; }

vivu() { curl -fsS --max-time 10 -o /dev/null https://api.vivu.site/health; }
pointer() {
    if [[ -L $base/$1 ]]; then readlink -f "$base/$1"; fi
}
set_pointer() {
    local link=$1 value=$2 temporary="$base/.${1}.$$"
    if [[ -z $value ]]; then rm -f -- "$base/$link"; return; fi
    ln -s -- "$value" "$temporary" && mv -Tf -- "$temporary" "$base/$link"
}
valid_release() {
    [[ -d $1 && $(dirname -- "$1") == "$base/releases" ]]
}

probe_static() {
    local origin=$1 prefix=$2 release=$3 route actual expected
    shift 3
    local -a curl_options=()
    if [[ $target == Admin ]]; then curl_options=(--resolve "${origin#https://}:443:127.0.0.1"); fi
    expected=$(sha256sum "$release/index.html")
    for route in "$@"; do
        actual=$(curl "${curl_options[@]}" -fsS --max-time 20 "$origin$prefix$route" | sha256sum) || return 1
        [[ ${actual%% *} == "${expected%% *}" ]] || return 1
    done
    local path
    while IFS= read -r path; do
        actual=$(curl "${curl_options[@]}" -fsS --max-time 30 "$origin$path" | sha256sum) || return 1
        expected=$(sha256sum "$release/${path#"$prefix"}") || return 1
        [[ ${actual%% *} == "${expected%% *}" ]] || return 1
    done < <(grep -oE '(/admin)?/assets/[^"]+\.(js|css)' "$release/index.html")
}
health() {
    local release=$1 attempt path actual expected
    case "$target" in
        Web)
            probe_static https://superez.site / "$release" '' destinations/ha-noi destinations/da-nang || return 1
            while IFS= read -r -d '' path; do
                actual=$(curl -fsS --max-time 30 "https://superez.site/${path#"$release"/}" | sha256sum) || return 1
                expected=$(sha256sum "$path") || return 1
                [[ ${actual%% *} == "${expected%% *}" ]] || return 1
            done < <(find "$release/assets" -type f -iname '*.glb' -print0)
            ;;
        Admin)
            if grep -Fqx '      ADMIN_ORIGIN: https://superez.site' /opt/superez/api/current/compose.prod.yml 2>/dev/null; then
                probe_static https://superez.site /admin/ "$release" '' leads || return 1
            elif [[ -e /etc/nginx/sites-enabled/superez-admin.conf ]]; then
                probe_static https://admin.superez.site /admin/ "$release" '' leads || return 1
            else
                [[ -s $release/index.html && -d $release/assets ]] || return 1
                echo 'Admin artifact staged. HTTPS ingress is pending.'
            fi
            ;;
        API)
            for attempt in {1..15}; do
                if [[ $(curl -fsS --max-time 3 http://127.0.0.1:3103/health/live) == '{"status":"live"}' &&
                      $(curl -fsS --max-time 3 http://127.0.0.1:3103/health/ready) == '{"status":"ready"}' ]]; then return 0; fi
                sleep 2
            done
            return 1
            ;;
    esac
}

compose() {
    local release=$1
    shift
    SUPEREZ_API_IMAGE=$(cat "$release/image.txt") docker compose --project-name superez-api -f "$release/compose.prod.yml" "$@"
}

public_admin_mode() {
    grep -Eq '^[[:space:]]*ADMIN_PUBLIC_INGRESS: "true"$' "$1/compose.prod.yml"
}

vivu
echo 'ViVu before: HTTP 200'
old_current=$(pointer current)
old_previous=$(pointer previous)
if [[ $action == deploy ]]; then
    [[ $id =~ ^[a-zA-Z0-9_-]+$ && $digest =~ ^[a-f0-9]{64}$ ]]
    printf '%s  %s\n' "$digest" "$work/artifact.tar" | sha256sum --check --status
    candidate="$base/releases/$id"
    mkdir -p -- "$base/releases"
    mkdir -- "$candidate"
    tar --extract --file "$work/artifact.tar" --directory "$candidate" --no-same-owner --no-same-permissions
    if [[ $target == API ]]; then
        [[ -s /etc/superez/api.env && -s /etc/superez/database-ca.pem ]] ||
            { echo 'Provision the private production database environment and CA first'; exit 1; }
        docker image load --input "$candidate/image.tar"
        rm -f -- "$candidate/image.tar"
        if valid_release "$old_current"; then
            cp -- "$old_current/compose.prod.yml" "$candidate/compose.prod.yml"
            if public_admin_mode "$old_current"; then
                if [[ -s $old_current/admin.conf.tunnel && -s $old_current/tunnel-release.txt ]]; then
                    cp -- "$old_current/admin.conf.tunnel" "$old_current/tunnel-release.txt" "$candidate/"
                elif [[ ! -e $old_current/admin.conf.tunnel && ! -e $old_current/tunnel-release.txt ]] &&
                    docker exec superez-api-api-1 node -e 'process.exit(/^[a-f0-9]{64}$/.test(process.env.ADMIN_SHARED_INGRESS_KEY ?? "") ? 0 : 1)'; then
                    echo 'Shared Admin ingress active. Preserving release rollback without legacy tunnel metadata.'
                else
                    echo 'Admin ingress rollback metadata is incomplete.' >&2
                    exit 1
                fi
            fi
            if [[ -s $old_current/prod01-apex-previous.txt ]]; then
                for file in prod01-apex-before.conf prod01-apex-live.conf prod01-apex-previous.txt; do
                    cp -- "$old_current/$file" "$candidate/"
                done
                if [[ -s $old_current/prod01-legacy-canonical.conf ]]; then
                    cp -- "$old_current/prod01-legacy-before.conf" "$old_current/prod01-legacy-canonical.conf" "$candidate/"
                fi
            fi
        fi
    else
        [[ -s $candidate/index.html && -d $candidate/assets ]]
        if valid_release "$old_current"; then
            while IFS= read -r -d '' asset; do
                name=${asset##*/}
                if [[ $name =~ -[A-Za-z0-9_-]{8}\.(js|css|mjs)$ ]]; then
                    if [[ ! -e $candidate/assets/$name ]]; then cp -- "$asset" "$candidate/assets/"; fi
                fi
            done < <(find "$old_current/assets" -maxdepth 1 -type f -print0)
        fi
    fi
    touch -- "$candidate/.superez-verified"
elif [[ $action == rollback ]]; then
    candidate=$old_previous
    valid_release "$candidate"
    [[ $candidate != "$old_current" ]]
    if [[ $target == API ]]; then
        if { public_admin_mode "$old_current" && ! public_admin_mode "$candidate"; } ||
           { ! public_admin_mode "$old_current" && public_admin_mode "$candidate"; }; then
            echo 'Use set-admin-ingress.sh to change Admin ingress mode before rolling back API.' >&2
            exit 1
        fi
        current_origin=$(grep -E '^[[:space:]]*ADMIN_ORIGIN:' "$old_current/compose.prod.yml" || :)
        candidate_origin=$(grep -E '^[[:space:]]*ADMIN_ORIGIN:' "$candidate/compose.prod.yml" || :)
        if [[ $current_origin != "$candidate_origin" ]]; then
            echo 'Use the coordinated Admin origin rollback to switch Admin hosts.' >&2
            exit 1
        fi
        if grep -Fqx '      CATALOG_PREVIEW_ENABLED: "true"' "$candidate/compose.prod.yml"; then
            echo 'Rollback target would expose Catalog preview. Prepare a published-only profile first.' >&2
            exit 1
        fi
    fi
else
    exit 2
fi

api_switch_attempted=0
activate() {
    if [[ $target == API ]]; then
        compose "$candidate" run --rm --no-deps --entrypoint node api --input-type=module -e '
            import { loadConfig } from "./dist/config/env.js";
            import { buildApp } from "./dist/app.js";
            let app;
            try {
                const config = loadConfig(process.env);
                app = await buildApp(config, { logStream: { write() {} } });
                if ((await app.inject("/health/ready")).statusCode !== 200 ||
                    (config.catalogEnabled &&
                        ((await app.inject("/api/v1/catalog/categories")).statusCode !== 200 ||
                         (await app.inject("/api/v1/catalog/products?limit=1")).statusCode !== 200))) {
                    process.exitCode = 1;
                }
            } catch { process.exitCode = 1; }
            finally { await app?.close(); }
        ' || { echo 'Candidate cannot use the active production profile. API was not replaced.' >&2; return 1; }
        api_switch_attempted=1
        compose "$candidate" up -d --no-build --pull never
    elif [[ $target == Web ]]; then
        if [[ -f $candidate/.superez-requires-catalog ]]; then
            curl --noproxy '*' -fsS --max-time 8 --resolve superez.site:443:127.0.0.1 \
                https://superez.site/api/v1/catalog/categories | grep -E '^\{"items":\[' >/dev/null || {
                echo 'Marketplace Web requires a healthy apex Catalog API.' >&2
                return 1
            }
        fi
        if [[ $action == deploy ]]; then
            /opt/superez/scripts/deploy.sh "$id"
        else
            /opt/superez/scripts/rollback.sh
        fi
        [[ $(pointer current) == "$candidate" ]]
    fi
}

record_success() {
    case "$target" in
        Admin) set_pointer previous "$old_current" ;;
        API) set_pointer previous "$old_current" && set_pointer current "$candidate" ;;
    esac
}

if activate && { [[ $target != Admin ]] || set_pointer current "$candidate"; } &&
   health "$candidate" && vivu && record_success; then
    echo "ViVu after: HTTP 200"
    echo "$target $action complete: $candidate"
    exit 0
fi

echo "$target activation or health failed. Restoring prior release." >&2
if [[ $target == API && $api_switch_attempted == 1 ]]; then
    if valid_release "$old_current"; then
        compose "$old_current" up -d --no-build --pull never || echo 'Could not restart the previous API image' >&2
    else
        compose "$candidate" stop api || echo 'Could not stop the failed API candidate' >&2
    fi
fi
set_pointer current "$old_current"
set_pointer previous "$old_previous"
if valid_release "$old_current"; then health "$old_current" || echo 'Restored release health check failed' >&2; fi
vivu && echo 'ViVu after recovery: HTTP 200'
exit 1
