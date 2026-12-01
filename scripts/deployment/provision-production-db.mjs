import { createHmac, createHash, pbkdf2Sync, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import pg from '/app/node_modules/pg/lib/index.js';

const host = 'aws-1-ap-southeast-1.pooler.supabase.com';
const project = 'btglvqxpusaxhhljqkrz';
const database = 'postgres';
const directory = '/etc/superez';
const ca = readFileSync(`${directory}/database-ca.pem`, 'utf8');
const managedLeads = process.argv[2] === '--managed-leads';
const roles = managedLeads ? [
  { name: 'superez_admin_leads', file: 'admin-leads.env', variable: 'ADMIN_LEADS_DATABASE_URL' },
] : [
  { name: 'superez_api_runtime', file: 'api.env', variable: 'DATABASE_URL' },
  { name: 'superez_migrator', file: 'migrate.env', variable: 'MIGRATION_DATABASE_URL' },
];

function client(role, password) {
  return new pg.Client({
    host, port: 5432, database, user: `${role}.${project}`, password,
    ssl: { ca, rejectUnauthorized: true }, connectionTimeoutMillis: 8000,
    statement_timeout: 8000,
  });
}

function scramVerifier(password) {
  const salt = randomBytes(16);
  const salted = pbkdf2Sync(password, salt, 4096, 32, 'sha256');
  const key = (label) => createHmac('sha256', salted).update(label, 'utf8').digest();
  const stored = createHash('sha256').update(key('Client Key')).digest('base64');
  return `SCRAM-SHA-256$4096:${salt.toString('base64')}$${stored}:${key('Server Key').toString('base64')}`;
}

async function describeConnection(connection, expectedRole) {
  const { rows: [info] } = await connection.query(
    'SELECT current_database() AS database, current_user AS role, current_setting(\'server_version\') AS version',
  );
  if (info.database !== database || info.role !== expectedRole) throw new Error('Unexpected target identity');
  return info;
}

let phase = 'secure input';
let bootstrap;
let inTransaction = false;
try {
  for (const role of roles) {
    role.path = `${directory}/${role.file}`;
    if (existsSync(role.path) || existsSync(`${role.path}.pending`)) throw new Error('Existing configuration');
  }
  const input = readFileSync(0, 'utf8');
  if (!input || /[\r\n]/.test(input)) throw new Error('Invalid terminal input');
  phase = 'TLS login and target inventory';
  bootstrap = client('postgres', input);
  await bootstrap.connect();
  const target = await describeConnection(bootstrap, 'postgres');
  const { rows: schemas } = await bootstrap.query(
    "SELECT nspname FROM pg_namespace WHERE nspname IN ('superez_leads', 'superez_admin') ORDER BY nspname",
  );
  console.log(`Verified PostgreSQL ${target.version}, database ${target.database}, project ${project}.`);
  console.log(`Existing Super EZ Tour schemas: ${schemas.map((schema) => schema.nspname).join(', ') || 'none'}.`);
  if (managedLeads ? schemas.length !== 2 : schemas.length !== 0) throw new Error('Unexpected application schema state');

  phase = 'role provisioning';
  await bootstrap.query('BEGIN');
  inTransaction = true;
  await bootstrap.query("SELECT pg_advisory_xact_lock(hashtextextended('superez-deploy-role-bootstrap', 0))");
  const existing = await bootstrap.query('SELECT rolname FROM pg_roles WHERE rolname = ANY($1::text[])',
    [roles.map((role) => role.name)]);
  if (existing.rowCount) throw new Error('Existing application role requires review');
  for (const role of roles) {
    role.password = randomBytes(32).toString('hex');
    await bootstrap.query(`CREATE ROLE ${role.name} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD '${scramVerifier(role.password)}'`);
    await bootstrap.query(`GRANT CONNECT ON DATABASE postgres TO ${role.name}`);
  }
  if (!managedLeads) await bootstrap.query('GRANT CREATE ON DATABASE postgres TO superez_migrator');
  phase = 'credential file staging';
  for (const role of roles) {
    const url = new URL(`postgresql://${host}:5432/${database}`);
    url.username = `${role.name}.${project}`;
    url.password = role.password;
    const cursorKey = managedLeads ? `ADMIN_LEADS_CURSOR_KEY=${randomBytes(32).toString('hex')}\n` : '';
    writeFileSync(`${role.path}.pending`, `${role.variable}=${url.href}\n${cursorKey}`, { mode: 0o600, flag: 'wx' });
  }
  await bootstrap.query('COMMIT');
  inTransaction = false;
  for (const role of roles) renameSync(`${role.path}.pending`, role.path);

  phase = 'runtime and migration login verification';
  for (const role of roles) {
    const connection = client(role.name, role.password);
    try {
      await connection.connect();
      await describeConnection(connection, role.name);
      console.log(`TLS login verified for ${role.name}.`);
    } finally {
      await connection.end();
    }
  }
  console.log('Production roles and credential files are ready. Application schema has no migration changes.');
} catch (error) {
  if (inTransaction) await bootstrap.query('ROLLBACK').catch(() => {});
  const code = /^[A-Z0-9_]+$/.test(error.code ?? '') ? ` (${error.code})` : '';
  console.error(`Database bootstrap stopped at ${phase}${code}. Contact the deployment operator before retrying.`);
  process.exitCode = 1;
} finally {
  await bootstrap?.end();
}
