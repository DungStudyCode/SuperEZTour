#!/bin/sh
set -eu
[ "${RENEWED_LINEAGE:-}" = /etc/letsencrypt/live/admin.superez.site ] || exit 0
curl --noproxy '*' -fsS --max-time 10 -o /dev/null https://api.vivu.site/health
nginx -t
systemctl reload nginx
curl --noproxy '*' -fsS --max-time 10 -o /dev/null https://api.vivu.site/health
