import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import { assertRegistration, roleFor, testClusterDir, type Registration } from './database-target-guard.ts';

const suites = {
  core: ['tests/integration/admin.test.ts', 'tests/integration/postgres.test.ts'],
  catalog: ['tests/integration/catalog.test.ts'],
  leads: ['tests/integration/admin-leads.test.ts'],
};
const suite = process.argv[2] as keyof typeof suites;
assert.ok(Object.hasOwn(suites, suite), 'Choose core, catalog or leads');
const support = import.meta.dirname;
const api = resolve(support, '../..');
const root = resolve(testClusterDir, '..');

function node(args: string[], capture = false) {
  return spawnSync(process.execPath, args, { cwd: api, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit' });
}

const provision = node([resolve(support, 'provision-disposable.ts'), ...(suite === 'catalog' ? ['--catalog-upgrade'] : [])], true);
assert.equal(provision.status, 0, 'Disposable provisioning failed');
const output: { execution: string; database: string; oid: string; systemId: string; envFile: string } =
  JSON.parse(provision.stdout.trim().split(/\r?\n/).at(-1)!);
assert.match(output.execution, /^[a-f0-9]{16}$/);
const registry = resolve(root, 'lead-b-'+output.execution+'.json');
const envFile = resolve(root, 'lead-b-'+output.execution+'.env');
const managed = resolve(root, 'lead-b-'+output.execution+'-managed.env');
assert.equal(resolve(output.envFile), envFile);
const record: Registration = JSON.parse(await readFile(registry, 'utf8'));
assertRegistration(record, { SUPEREZ_DISPOSABLE_MODE: 'true', SUPEREZ_EXECUTION_ID: output.execution });
assert.deepEqual([record.database, record.oid], [output.database, output.oid]);
const password = (await readFile(resolve(root, 'test-bootstrap.pw'), 'utf8')).trim();
const control = new pg.Client({ host: '127.0.0.1', port: 55432, database: 'postgres',
  user: 'superez_test_bootstrap', password, connectionTimeoutMillis: 2000 });

const envArgs = ['--env-file='+envFile];
if (suite === 'leads') {
  const leadProvision = node([...envArgs, resolve(support, 'provision-managed-lead-role.ts')], true);
  assert.equal(leadProvision.status, 0, 'Managed lead provisioning failed; retaining target');
  envArgs.push('--env-file='+managed);
}
const result = node([...envArgs, '--test', '--test-concurrency=1', ...suites[suite]]);
if (result.status !== 0) {
  console.error('Retained failed disposable target '+record.database);
  process.exitCode = result.status ?? 1;
} else {
  const [, dir, started, port] = (await readFile(resolve(testClusterDir, 'postmaster.pid'), 'utf8')).split(/\r?\n/);
  assert.equal(resolve(dir).toLowerCase(), testClusterDir.toLowerCase());
  assert.equal(port, '55432');
  await control.connect();
  try {
    const { rows: [server] } = await control.query(`SELECT current_user AS usr,current_database() AS db,
      host(inet_server_addr()) AS host,inet_server_port() AS port,current_setting('data_directory') AS dir,
      floor(extract(epoch from pg_postmaster_start_time()))::text AS started,(pg_control_system()).system_identifier::text AS system
      `);
    assert.deepEqual([server.usr, server.db, server.host, server.port, resolve(server.dir).toLowerCase(), server.system],
      ['superez_test_bootstrap', 'postgres', '127.0.0.1', 55432, testClusterDir.toLowerCase(), output.systemId]);
    assert.ok(Math.abs(Number(server.started)-Number(started)) <= 2);
    const { rows: [target] } = await control.query(`SELECT oid::text,pg_get_userbyid(datdba) AS owner,
      shobj_description(oid,'pg_database') AS marker, pg_database_size(oid)::text AS bytes,
      (SELECT count(*)::int FROM pg_stat_activity WHERE datid=d.oid) AS connections
      FROM pg_database d WHERE datname=$1`, [record.database]);
    assert.deepEqual([target?.oid, target?.owner, target?.marker, target?.connections],
      [record.oid, roleFor(record, 'migrator'), record.registration, 0], 'Disposable target changed or is in use');
    await control.query('DROP DATABASE '+record.database);
    const roles = ['migrator', 'runtime', 'cleanup'].map(role => 'sez_it_'+record.execution+'_'+role);
    if (suite === 'leads') roles.push('sez_it_'+record.execution+'_leads');
    await control.query('DROP ROLE '+roles.join(', '));
    await unlink(envFile);
    if (suite === 'leads') await unlink(managed);
    await unlink(registry);
    console.log(JSON.stringify({ removed: record.database, logicalBytes: target.bytes }));
  } finally {
    await control.end();
  }
}
