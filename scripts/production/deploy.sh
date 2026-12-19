#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."

action=${1:-all}
case "$action" in
    admin-origin)
        case "${2:-}" in
            canonical|rollback) [[ $# == 2 ]] || exit 2 ;;
            *) echo 'Specify admin-origin canonical or admin-origin rollback.' >&2; exit 2 ;;
        esac
        git diff --quiet HEAD -- scripts/production/admin-apex.sh &&
            git ls-files --error-unmatch scripts/production/admin-apex.sh >/dev/null || {
                echo 'Commit the reviewed Admin origin procedure before using it.' >&2
                exit 1
            }
        git show HEAD:scripts/production/admin-apex.sh |
            ssh -i "${SUPEREZ_DEPLOY_KEY:-$HOME/.ssh/superez_deploy}" -p 24700 \
                -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes \
                -o UpdateHostKeys=no root@103.75.187.40 "bash -s -- $2"
        exit
        ;;
    database)
        case "${2:-}" in
            backup) [[ $# == 2 ]] || exit 2 ;;
            migrate) [[ $# == 3 && $3 =~ ^[0-9]{8}T[0-9]{6}Z-[a-zA-Z0-9]+$ ]] || exit 2 ;;
            *) echo 'Specify database backup or database migrate <verified-backup-id>.' >&2; exit 2 ;;
        esac
        git diff --quiet HEAD -- scripts/production/catalog-database.sh &&
            git ls-files --error-unmatch scripts/production/catalog-database.sh >/dev/null || {
                echo 'Commit the reviewed Catalog database procedure before using it.' >&2
                exit 1
            }
        remote_command="bash -s -- $2 ${3:-}"
        git show HEAD:scripts/production/catalog-database.sh |
            ssh -i "${SUPEREZ_DEPLOY_KEY:-$HOME/.ssh/superez_deploy}" -p 24700 \
                -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes \
                -o UpdateHostKeys=no root@103.75.187.40 "$remote_command"
        exit
        ;;
    all|web|admin|api)
        [[ $# -eq 0 ]] || shift
        case "$action" in
            all) target=All ;;
            web) target=Web ;;
            admin) target=Admin ;;
            api) target=API ;;
        esac
        args=(-NoProfile -File scripts/deployment/deploy.ps1 -Target "$target")
        export VITE_MARKETPLACE_ENABLED=true
        while [[ $# -gt 0 ]]; do
            case "$1" in
                --dry-run) args+=(-DryRun) ;;
                --marketplace) export VITE_MARKETPLACE_ENABLED=true ;;
                --no-marketplace) export VITE_MARKETPLACE_ENABLED=false ;;
                --web-revision=*) args+=(-WebRevision "${1#*=}") ;;
                *) echo "Unknown deployment option: $1" >&2; exit 2 ;;
            esac
            shift
        done
        ;;
    rollback)
        case "${2:-}" in
            web) target=Web ;;
            api) target=API ;;
            admin) target=Admin ;;
            *) echo 'Specify rollback target: web, api or admin.' >&2; exit 2 ;;
        esac
        args=(-NoProfile -File scripts/deployment/rollback.ps1 -Target "$target")
        case "${3:-}" in
            '') ;;
            --dry-run) args+=(-DryRun) ;;
            *) echo "Unknown rollback option: $3" >&2; exit 2 ;;
        esac
        [[ $# -le 3 ]] || exit 2
        ;;
    *)
        echo 'Usage: deploy.sh [all|web|api|admin] [--marketplace|--no-marketplace] [--dry-run] | rollback web|api|admin [--dry-run] | admin-origin canonical|rollback | database backup | database migrate <backup-id>' >&2
        exit 2
        ;;
esac

# GNU tar treats Windows drive letters as remote hosts. Prefer native release tools.
if [[ -n ${SYSTEMROOT:-} ]] && command -v cygpath >/dev/null; then
    system32="$(cygpath -u "$SYSTEMROOT")/System32"
    export PATH="$system32:$system32/OpenSSH:$PATH"
fi
command -v powershell.exe >/dev/null || {
    echo 'Run this entry point from Git Bash on the Windows release workstation.' >&2
    exit 1
}
exec powershell.exe "${args[@]}"
