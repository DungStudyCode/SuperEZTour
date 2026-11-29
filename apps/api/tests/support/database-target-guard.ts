import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Pool, PoolClient } from 'pg';

export const testClusterDir = resolve(import.meta.dirname, '../../../../.local/postgres/test-data');
export type TestRole = 'runtime' | 'migrator' | 'cleanup';
export interface Registration {
  execution: string;
  database: string;
  oid: string;
  created: number;
  registration: string;
}

const protectedNames = new Set(['superez_lead_dev','superez_lead_test','postgres','template0','template1']);
const tables = 'superez_admin.employee_security_audit,superez_admin.employee_sessions,superez_admin.login_challenges,superez_admin.employees';
const permitted = new Set(tables.split(','));
export const roleFor = (record: Registration, role: TestRole) => 'sez_it_' + record.execution + '_' + role;

export function assertRegistration(record: Registration, env = process.env) {
  assert.equal(env.SUPEREZ_DISPOSABLE_MODE, 'true', 'Explicit disposable test mode required');
  assert.match(record.execution, /^[a-f0-9]{16}$/);
  assert.equal(env.SUPEREZ_EXECUTION_ID, record.execution);
  assert.ok(!protectedNames.has(record.database), 'Protected or administrative database');
  assert.equal(record.database, 'superez_it_03_3b_' + record.execution);
  assert.match(record.oid, /^[1-9][0-9]*$/);
  assert.match(record.registration, /^[a-f0-9]{32}$/);
  assert.ok(Number.isSafeInteger(record.created) && record.created <= Date.now() && Date.now() - record.created < 86400000,
    'Stale disposable registration');
}

export function guardedUrl(input: string | undefined, record: Registration, role: TestRole, env = process.env) {
  assertRegistration(record, env);
  assert.ok(input, 'Explicit role DSN required');
  const u = URL.parse(input);
  assert.ok(u?.protocol === 'postgresql:' && u.hostname === '127.0.0.1' && u.port === '55432');
  assert.equal(u.pathname, '/' + record.database);
  assert.equal(u.username, roleFor(record, role));
  assert.ok(u.password && !u.search && !u.hash, 'Unexpected connection override');
  return u.href;
}

export async function registration(): Promise<Registration> {
  const filename = process.env.SUPEREZ_DISPOSABLE_REGISTRATION;
  assert.ok(filename, 'Missing disposable registration');
  const record: Registration = JSON.parse(await readFile(filename, 'utf8'));
  assertRegistration(record);
  return record;
}

export function assertLive(row: Record<string, unknown>, record: Registration, role: TestRole, started: string) {
  assert.deepEqual([row.db,row.role,row.session_role,row.addr,row.port,row.oid,row.marker],
    [record.database,roleFor(record,role),roleFor(record,role),'127.0.0.1','55432',record.oid,record.registration]);
  assert.ok(typeof row.version === 'string' && row.version.startsWith('17.12'));
  assert.ok(typeof row.start === 'string' && Math.abs(Number(row.start)-Number(started))<=2);
  for (const name of ['super','create_role','create_db','replication','bypass']) assert.equal(row[name],false);
}

export async function verifyConnection(client: PoolClient, record: Registration, role: TestRole) {
  assertRegistration(record);
  const [,dir,start,port] = (await readFile(resolve(testClusterDir,'postmaster.pid'),'utf8')).split(/\r?\n/);
  assert.equal(resolve(dir).toLowerCase(),testClusterDir.toLowerCase());
  assert.equal(port,'55432');
  const { rows: [row] } = await client.query(`SELECT current_database() AS db,current_user AS role,session_user AS session_role,
    host(inet_server_addr()) AS addr,inet_server_port()::text AS port,
    current_setting('server_version') AS version,floor(extract(epoch from pg_postmaster_start_time()))::text AS start,
    d.oid::text AS oid, shobj_description(d.oid,'pg_database') AS marker,
    r.rolsuper AS super,r.rolcreaterole AS create_role,r.rolcreatedb AS create_db,r.rolreplication AS replication,r.rolbypassrls AS bypass
    FROM pg_database d CROSS JOIN pg_roles r WHERE d.datname=current_database() AND r.rolname=current_user`);
  assertLive(row,record,role,start);
  assert.equal((await client.query("SELECT has_database_privilege('superez_lead_test','CONNECT') AS protected")).rows[0].protected,false);
}

export async function verifyPool(pool: Pool, record: Registration, role: TestRole) {
  const client = await pool.connect();
  try { await verifyConnection(client,record,role); } finally { client.release(); }
}

export function cleanupSql(requested: readonly string[]) {
  assert.deepEqual(new Set(requested), permitted, 'Unknown or incomplete disposable cleanup scope');
  return tables.split(',').map(table=>'DELETE FROM '+table);
}

export async function cleanupAdminFixtures(pool: Pool, record: Registration) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await verifyConnection(client,record,'cleanup');
    for(const statement of cleanupSql([...permitted])) await client.query(statement);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}
