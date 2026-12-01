#!/bin/bash
set +x
set -euo pipefail

fail() {
    local code=$1
    shift
    printf 'First ADMIN bootstrap: %s\n' "$*" >&2
    exit "$code"
}

[[ -t 0 ]] || fail 2 'Interactive terminal required. Run ssh.exe with -tt from a private PowerShell window.'
[[ $EUID == 0 ]] || fail 2 'Run as the authorized VPS operator.'
for file in /etc/superez/migrate.env /etc/superez/database-ca.pem /etc/superez/first-admin.mjs; do
    [[ -r $file && -s $file ]] || fail 3 "Required configuration is unavailable: $file"
done
image=superez-api:b993828
docker image inspect "$image" >/dev/null 2>&1 || fail 3 'Bootstrap Docker image is unavailable.'
trap 'fail 130 "Cancelled before completion."' INT

read_hidden() {
    local field=$1 prompt=$2
    printf '%s' "$prompt" >&2
    if ! IFS= read -r -s -t 120 "$field"; then
        printf '\n' >&2
        fail 4 'Input closed or timed out. Reconnect with -tt and try again.'
    fi
    printf '\n' >&2
    [[ -n ${!field} ]] || fail 4 'An empty field was entered. No account was created.'
}

read_hidden email 'Work email (hidden): '
read_hidden name 'Display name (hidden): '
read_hidden password 'Password (hidden, at least 15 characters): '
read_hidden confirm 'Confirm password (hidden): '
[[ $password == "$confirm" ]] || fail 4 'Password confirmation differs. No account was created.'
unset confirm

# Waiting for terminal input must not reserve the bootstrap lock.
exec 9>/run/lock/superez-first-admin.lock
flock -n 9 || fail 5 'Another bootstrap is writing. Wait for that command to finish.'
if ! printf '%s\0%s\0%s\0' "$email" "$name" "$password" |
    docker run --rm -i --user 0:0 --env-file /etc/superez/migrate.env \
        -e NODE_ENV=production -e DATABASE_CA_FILE=/ca.pem \
        -v /etc/superez/database-ca.pem:/ca.pem:ro \
        -v /etc/superez/first-admin.mjs:/first-admin.mjs:ro \
        --entrypoint node "$image" /first-admin.mjs; then
    fail 6 'Account creation failed or was refused. Use the diagnostic above. Do not reset an existing account.'
fi
