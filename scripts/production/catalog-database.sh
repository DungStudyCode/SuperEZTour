#!/usr/bin/env bash
set -euo pipefail
set +x
umask 077

mode=${1:-}
case "$mode" in
    backup|migrate) ;;
    *) echo 'Usage: catalog-database.sh backup | migrate <verified-backup-id>' >&2; exit 2 ;;
esac

base=/opt/superez/api
env_file=/etc/superez/migrate.env
ca_file=/etc/superez/database-ca.pem
backup_dir=/opt/superez/backups
postgres_image=postgres:17-bookworm
[[ -s $env_file && -s $ca_file && -s $base/current/image.txt ]]
api_image=$(cat "$base/current/image.txt")
exec 9>/run/lock/superez-release.lock
flock -n 9

check_db() {
    docker run --rm -i --pull never --cap-drop ALL --security-opt no-new-privileges \
        --env-file "$env_file" -e NODE_ENV=production -e DATABASE_SSL_MODE=verify-full \
        -e DATABASE_CA_FILE=/database-ca.pem -v "$ca_file:/database-ca.pem:ro" \
        --entrypoint node "$api_image" --input-type=module - "$mode" <<'NODE'
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { loadConfig } from './dist/config/env.js';
import { createPool } from './dist/database/pool.js';
import { migrate } from './dist/database/migrate.js';

const config = loadConfig(process.env, true);
const url = new URL(config.database.connectionString);
assert.equal(url.hostname, 'aws-1-ap-southeast-1.pooler.supabase.com');
assert.equal(url.port, '5432');
assert.equal(url.pathname, '/postgres');
assert.equal(url.username, 'superez_migrator.btglvqxpusaxhhljqkrz');
const target = '007_product_catalog.sql';
const pool = createPool(config, () => {});
try {
    const applying = process.argv[2] === 'migrate';
    let alreadyApplied = false;
    const client = await pool.connect();
    try {
        await client.query('BEGIN READ ONLY');
        const { rows: [identity] } = await client.query("SELECT current_user username, current_database() db, has_database_privilege(current_user,current_database(),'CREATE') can_create, to_regnamespace('superez_catalog') IS NOT NULL catalog");
        assert.equal(identity.username, 'superez_migrator');
        assert.equal(identity.db, 'postgres');
        assert.equal(identity.can_create, true);
        const { rows } = await client.query('SELECT name,checksum FROM superez_leads.migration_history ORDER BY name');
        alreadyApplied = rows.length === 7 && rows[6].name === target && identity.catalog;
        assert.ok((rows.length === 6 && !identity.catalog) || (applying && alreadyApplied));
        for (const [index, row] of rows.entries()) {
            assert.ok(row.name.startsWith(String(index + 1).padStart(3, '0') + '_'));
            const sql = readFileSync('./migrations/' + row.name, 'utf8').replace(/\r\n/g, '\n');
            assert.equal(createHash('sha256').update(sql).digest('hex'), row.checksum);
        }
        assert.ok(readFileSync('./migrations/' + target).length > 0);
    } finally {
        await client.query('ROLLBACK').catch(() => {});
        client.release();
    }
    if (applying) {
        if (!alreadyApplied) assert.deepEqual(await migrate(pool, target), [target]);
        await pool.query(`BEGIN;
            GRANT USAGE ON SCHEMA superez_catalog TO superez_api_runtime;
            GRANT SELECT ON superez_catalog.visible_categories, superez_catalog.published_products TO superez_api_runtime;
            COMMIT;`);
        const { rows: [counts] } = await pool.query(`SELECT
            (SELECT count(*)::int FROM superez_catalog.visible_categories) categories,
            (SELECT count(*)::int FROM superez_catalog.published_products) products`);
        assert.deepEqual(counts, { categories: 10, products: 0 });
        console.log('Applied 007, verified 10 categories and empty published Catalog.');
    } else {
        console.log('Verified production migration history 001–006 against image.');
    }
} catch (error) {
    console.error('Catalog database check failed' + (error.code ? ' (' + error.code + ')' : ''));
    process.exitCode = 1;
} finally {
    await pool.end();
}
NODE
}

if [[ $mode == migrate ]]; then
    id=${2:-}
    [[ $# == 2 && $id =~ ^[0-9]{8}T[0-9]{6}Z-[a-zA-Z0-9]+$ ]]
    cd -- "$backup_dir"
    [[ -s $id.verified && -s $id.dump && -s $id.sha256 ]]
    sha256sum --check --status "$id.sha256"
    [[ $(cat "$id.verified") == "$api_image" ]] || {
        echo 'Backup was verified against a different active API image.' >&2
        exit 1
    }
    check_db
    exit
fi

[[ $# == 1 ]]
check_db
docker image inspect "$postgres_image" >/dev/null
install -d -m 0700 "$backup_dir"
backup=$(mktemp "$backup_dir/$(date -u +%Y%m%dT%H%M%SZ)-XXXXXXXX")
id=${backup##*/}
rm -- "$backup"
restore_id=
cleanup() {
    if [[ -n $restore_id ]]; then docker rm --force --volumes "$restore_id" >/dev/null; fi
}
trap cleanup EXIT

docker run --rm --pull never --cap-drop ALL --security-opt no-new-privileges \
    --env-file "$env_file" -e PGSSLMODE=verify-full -e PGSSLROOTCERT=/database-ca.pem \
    -v "$ca_file:/database-ca.pem:ro" --entrypoint bash "$postgres_image" \
    -ceu 'export PGDATABASE="$MIGRATION_DATABASE_URL"; exec pg_dump -Fc --lock-wait-timeout=5s --schema=superez_admin --schema=superez_leads' \
    > "$backup.dump" 2> "$backup.log"

restore_id=$(docker run -d --pull never --network none -e POSTGRES_HOST_AUTH_METHOD=trust "$postgres_image")
for attempt in {1..30}; do
    if docker exec "$restore_id" pg_isready -h 127.0.0.1 -U postgres >/dev/null; then break; fi
    sleep 1
done
docker exec -i "$restore_id" pg_restore -h 127.0.0.1 -U postgres --exit-on-error --no-owner --no-acl -d postgres \
    < "$backup.dump" >> "$backup.log" 2>&1
docker exec "$restore_id" psql -h 127.0.0.1 -U postgres -At -v ON_ERROR_STOP=1 -c \
    "SELECT (SELECT count(*) FROM superez_leads.migration_history) = 6
        AND to_regclass('superez_leads.leads') IS NOT NULL
        AND to_regclass('superez_admin.employees') IS NOT NULL
        AND to_regclass('superez_admin.employee_sessions') IS NOT NULL
        AND to_regclass('superez_admin.notifications') IS NOT NULL" | grep -qx t
cd -- "$backup_dir"
sha256sum -- "$id.dump" > "$id.sha256"
printf '%s\n' "$api_image" > "$id.verified"
printf 'Backup restored and verified in isolated PostgreSQL 17: %s\n' "$id"
