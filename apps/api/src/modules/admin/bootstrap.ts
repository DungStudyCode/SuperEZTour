import { randomUUID } from 'node:crypto';
import { stdin, stdout } from 'node:process';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import type { Pool } from 'pg';
import { loadConfig } from '../../config/env.ts';
import { createPool, transaction } from '../../database/pool.ts';
import { ApiError } from '../../shared/errors.ts';
import { hashPassword, validatePassword } from './password.ts';
import { audit, displayName, lockSecurity, normalizeEmail } from './store.ts';

export async function bootstrap(pool: Pool, email: string, name: string, password: string) {
  const normalized = normalizeEmail(email);
  const display = displayName(name);
  validatePassword(password);
  const hash = await hashPassword(password);
  return transaction(pool, async db => {
    await lockSecurity(db);
    const { rows } = await db.query('SELECT EXISTS (SELECT 1 FROM superez_admin.employees) AS initialized');
    if (rows[0].initialized) throw new ApiError(409, 'ADMIN_ALREADY_INITIALIZED');
    const id = randomUUID();
    await db.query("INSERT INTO superez_admin.employees(id,email,display_name,role,password_hash) VALUES($1,$2,$3,'ADMIN',$4)", [id,normalized,display,hash]);
    await audit(db, randomUUID(), 'FIRST_ADMIN_BOOTSTRAP', null, id);
    return id;
  });
}

async function hidden(prompt: string) {
  if (!stdin.isTTY || !stdout.isTTY) throw new Error('Interactive terminal required');
  stdout.write(prompt);
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');
  try {
    let value = '';
    for await (const chunk of stdin.iterator({ destroyOnReturn: false })) {
      for (const key of String(chunk)) {
        if (key === '\u0003' || key === '\u001b') throw new Error('Cancelled');
        if (key === '\r' || key === '\n') return value;
        if (key === '\u007f' || key === '\b') value = [...value].slice(0,-1).join('');
        else if (!/\p{Cc}/u.test(key)) {
          if (Buffer.byteLength(value + key) > 1024) throw new Error('Password too long');
          value += key;
        }
      }
    }
    throw new Error('Input ended');
  } finally {
    stdin.setRawMode(false);
    stdin.pause();
    stdout.write('\n');
  }
}

async function run() {
  if (process.argv.length !== 2 || !stdin.isTTY || !stdout.isTTY) throw new Error('Use interactive invocation without arguments');
  if (!['development','test'].includes(process.env.NODE_ENV ?? 'development')) throw new Error('Local development/test mode required');
  const config = loadConfig(process.env, true);
  const kind = config.mode === 'test' ? 'test' : 'dev';
  const port = kind === 'test' ? 55432 : 55431;
  const url = new URL(config.database.connectionString ?? '');
  if (url.hostname !== '127.0.0.1' || url.port !== String(port) || url.username !== 'superez_' + kind + '_migrator') {
    throw new Error('Unapproved bootstrap target');
  }
  const pool = createPool(config, () => {});
  try {
    const { rows } = await pool.query(`SELECT current_database() AS database, current_user AS username, host(inet_server_addr()) AS host,
      inet_server_port() AS port, nspowner::regrole::text AS owner
      FROM pg_namespace WHERE nspname='superez_admin'`);
    const target = rows[0];
    if (!target || target.database !== 'superez_lead_' + kind || target.username !== url.username
      || target.owner !== url.username || target.port !== port || target.host !== '127.0.0.1') throw new Error('Unknown database');
    const root = resolve(process.env.ADMIN_LOCAL_CLUSTER_DIRECTORY ?? '.local/postgres/' + kind + '-data');
    const expected = resolve(import.meta.dirname, '../../../../../.local/postgres/' + kind + '-data');
    if (root.toLowerCase() !== expected.toLowerCase()) throw new Error('Unknown local cluster directory');
    const { readFile } = await import('node:fs/promises');
    const [pid, clusterPath, startedAt, clusterPort] = (await readFile(resolve(root,'postmaster.pid'),'utf8')).split(/\r?\n/);
    const { rows: [server] } = await pool.query('SELECT floor(extract(epoch from pg_postmaster_start_time()))::bigint::text AS started');
    if (!/^\d+$/.test(pid) || !/^\d+$/.test(startedAt) || resolve(clusterPath).toLowerCase() !== root.toLowerCase()
      || Number(clusterPort) !== port || Math.abs(Number(server.started) - Number(startedAt)) > 2) throw new Error('Local cluster marker mismatch');
    const line = createInterface({ input: stdin, output: stdout });
    let email: string;
    let name: string;
    try {
      email = await line.question('Work email: ');
      name = await line.question('Display name: ');
    } finally { line.close(); }
    const password = await hidden('Password: ');
    if (password !== await hidden('Confirm password: ')) throw new Error('Password confirmation mismatch');
    await bootstrap(pool, email, name, password);
    stdout.write('First ADMIN created.\n');
  } finally { await pool.end(); }
}

if (import.meta.main) {
  try { await run(); }
  catch { process.stderr.write('Bootstrap refused or failed. Check local target, input, or existing initialization.\n'); process.exitCode = 1; }
}
