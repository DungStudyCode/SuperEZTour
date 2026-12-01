#!/bin/bash
set +x
set -euo pipefail
[[ -t 0 ]]
IFS= read -r -s -p 'ADMIN email (hidden): ' email; printf '\n'
IFS= read -r -s -p 'ADMIN password (hidden): ' password; printf '\n'
[[ -n $email && -n $password ]]
printf '%s\0%s\0' "$email" "$password" | docker run --rm -i --network host --user 0:0 --cap-drop ALL --security-opt no-new-privileges --mount type=bind,src=/etc/superez/admin-smoke.mjs,dst=/admin-smoke.mjs,readonly --entrypoint node superez-api:b993828 /admin-smoke.mjs
