import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import { migrate } from '../../src/database/migrate.ts';
import { transaction } from '../../src/database/pool.ts';
import { insertCatalogFixtures } from './seed-catalog.ts';
import { grantManagedLeadRuntime } from './lead-role-grants.ts';

const root = resolve(import.meta.dirname, '../../../../.local/postgres');
const cluster = resolve(root, 'dev-data');
const [, marker, started, port] = (await readFile(resolve(cluster, 'postmaster.pid'), 'utf8')).split(/\r?\n/);
assert.equal(resolve(marker).toLowerCase(), cluster.toLowerCase());
assert.equal(port, '55431');

function developmentUrl(value: string | undefined, role: string) {
  const url = URL.parse(value ?? '');
  assert.ok(url && url.protocol === 'postgresql:' && url.hostname === '127.0.0.1' && url.port === port
    && url.pathname === '/superez_lead_dev' && url.username === role && !url.search && !url.hash,
  'Expected an isolated development DSN');
  return url.href;
}

const migrator = 'superez_dev_migrator';
const runtime = 'superez_dev_runtime';
const owner = new pg.Pool({ connectionString: developmentUrl(process.env.INTEGRATION_MIGRATION_URL, migrator) });
const app = new pg.Pool({ connectionString: developmentUrl(process.env.DATABASE_URL, runtime) });
const leadRole = 'superez_dev_admin_leads_runtime';
const leads = new pg.Pool({ connectionString: developmentUrl(process.env.ADMIN_LEADS_DATABASE_URL, leadRole) });
const control = new pg.Client({
  host: '127.0.0.1', port: 55431, database: 'postgres', user: 'superez_dev_bootstrap',
  password: (await readFile(resolve(root, 'dev-bootstrap.pw'), 'utf8')).trim(), connectionTimeoutMillis: 2500,
});

try {
  await control.connect();
  const { rows: [server] } = await control.query(`
    SELECT current_user AS role, current_setting('data_directory') AS directory,
      floor(extract(epoch from pg_postmaster_start_time()))::text AS started
  `);
  assert.equal(server.role, 'superez_dev_bootstrap');
  assert.equal(resolve(server.directory).toLowerCase(), cluster.toLowerCase());
  assert.ok(Math.abs(Number(server.started) - Number(started)) <= 2);
  for (const [pool, role] of [[owner, migrator], [app, runtime], [leads, leadRole]] as const) {
    const { rows: [identity] } = await pool.query(`
      SELECT current_database() AS db, current_user AS role, host(inet_server_addr()) AS host, inet_server_port() AS port
    `);
    assert.deepEqual(identity, { db: 'superez_lead_dev', role, host: '127.0.0.1', port: 55431 });
  }
  const applied = await migrate(owner, '007_product_catalog.sql');
  await grantManagedLeadRuntime(owner, leadRole);
  const inserted = await transaction(owner, async db => {
    await db.query("SELECT pg_advisory_xact_lock(hashtextextended('superez-dev-catalog', 0))");
    await db.query(`
      GRANT USAGE ON SCHEMA superez_catalog TO superez_dev_runtime;
      GRANT SELECT ON superez_catalog.visible_categories, superez_catalog.published_products,
        superez_catalog.preview_products TO superez_dev_runtime
    `);
    const { rows: [existing] } = await db.query('SELECT EXISTS (SELECT 1 FROM superez_catalog.products) AS populated');
    return existing.populated ? 0 : insertCatalogFixtures(db);
  });
  console.log(JSON.stringify({ database: 'superez_lead_dev', applied, illustrativeFixturesInserted: inserted }));
} finally {
  await Promise.allSettled([control.end(), owner.end(), app.end(), leads.end()]);
}
