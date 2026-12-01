#!/bin/bash
set +x
set -euo pipefail
[[ -t 0 ]] || { echo 'Run this command from a private interactive SSH terminal.' >&2; exit 1; }
[[ $# == 0 || ( $# == 1 && $1 == --managed-leads ) ]] || { echo 'Unknown bootstrap mode.' >&2; exit 2; }
image=superez-api:b993828
docker image inspect "$image" >/dev/null 2>&1 || { echo 'API image build is pending.' >&2; exit 1; }
if ! IFS= read -r -s -t 120 -p 'Supabase production database password (input hidden): ' password; then
    printf '\nPassword input closed or timed out.\n' >&2
    exit 4
fi
printf '\n' >&2
[[ -n $password ]] || { echo 'Password is required.' >&2; exit 4; }
exec 9>/run/lock/superez-db-bootstrap.lock
flock -n 9 || { echo 'Another database bootstrap is in progress.' >&2; exit 5; }
printf '%s' "$password" | docker run --rm -i --user 0:0 --entrypoint node --cpus 0.5 --memory 256m --cap-drop ALL --security-opt no-new-privileges --mount type=bind,src=/etc/superez,dst=/etc/superez "$image" /etc/superez/provision-production-db.mjs "$@"
