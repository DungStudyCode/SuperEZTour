import { readFileSync } from 'node:fs';

const local = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
export const contactMethods = ['phone', 'email', 'kakao'] as const;
export type ContactMethod = typeof contactMethods[number];

export function loadConfig(env: NodeJS.ProcessEnv, migration = false) {
  const mode = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(mode)) throw new Error('Invalid NODE_ENV');
  const prod = mode === 'production';
  function flag(name: string) {
    const value = env[name] || 'false';
    if (!['true', 'false'].includes(value)) throw new Error(`Invalid ${name}`);
    return value === 'true';
  }
  function number(name: string, fallback: number, maximum: number) {
    const raw = env[name] || String(fallback);
    const value = Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isInteger(value) || value < 1 || value > maximum) throw new Error(`Invalid ${name}`);
    return value;
  }
  const host = (env.HOST || '127.0.0.1').trim();
  if (!host || /\s|\p{Cc}/u.test(host)) throw new Error('Invalid HOST');
  const allowedOrigins = new Set(
    (env.ALLOWED_ORIGINS || '').split(',').map((item) => item.trim()).filter(Boolean),
  );
  for (const origin of allowedOrigins) {
    let parsedOrigin: URL;
    try { parsedOrigin = new URL(origin); } catch { throw new Error('Invalid ALLOWED_ORIGINS'); }
    if (!['http:', 'https:'].includes(parsedOrigin.protocol) || parsedOrigin.origin !== origin || (prod && parsedOrigin.protocol !== 'https:')) {
      throw new Error('Invalid ALLOWED_ORIGINS');
    }
  }
  const intake = flag('LEAD_INTAKE_ENABLED');
  const adminEnabled = flag('ADMIN_ENABLED');
  let admin: { origin: string; key: Buffer; secure: boolean } | undefined;
  if (adminEnabled && !migration) {
    const origin = env.ADMIN_ORIGIN ?? '';
    let parsed: URL;
    try { parsed = new URL(origin); } catch { throw new Error('Invalid ADMIN_ORIGIN'); }
    const key = env.ADMIN_SECURITY_KEY ?? '';
    if (prod || !local.has(host) || !local.has(parsed.hostname) || parsed.origin !== origin
      || !['http:', 'https:'].includes(parsed.protocol) || !/^[a-fA-F0-9]{64}$/.test(key)) {
      throw new Error('Admin requires local binding, exact loopback origin and a 32-byte security key');
    }
    admin = { origin, key: Buffer.from(key, 'hex'), secure: parsed.protocol === 'https:' };
  }
  const docs = flag('OPENAPI_ENABLED');
  const catalogEnabled = flag('CATALOG_ENABLED');
  const catalogPreview = flag('CATALOG_PREVIEW_ENABLED');
  if ((catalogEnabled && (prod || !local.has(host))) || (catalogPreview && !catalogEnabled)) {
    throw new Error('Catalog demo requires an explicitly enabled loopback environment');
  }
  const policy = env.LEAD_POLICY_VERSION || '';
  const digestKey = env.LEAD_DIGEST_KEY || '';
  const methods = new Set((env.LEAD_ALLOWED_CONTACT_METHODS || '').split(',').filter(Boolean));
  if ([...methods].some((method) => !contactMethods.includes(method as ContactMethod))) throw new Error('Invalid LEAD_ALLOWED_CONTACT_METHODS');
  if ((prod && (intake || docs || policy.startsWith('synthetic-'))) || ((intake || docs) && !local.has(host))) {
    throw new Error('Intake/docs mode is prohibited for this environment or binding');
  }
  if (intake && (!/^synthetic-[a-z0-9-]{1,60}$/.test(policy) || !methods.size || digestKey.length < 32 || methods.has('kakao'))) {
    throw new Error('Enabled synthetic intake requires policy, phone/email and a digest key of at least 32 characters');
  }
  const urlKey = migration ? 'MIGRATION_DATABASE_URL' : 'DATABASE_URL';
  const connectionString = env[urlKey];
  let url: URL;
  try {
    url = new URL(connectionString ?? '');
  } catch {
    throw new Error(`Invalid or missing ${urlKey}`);
  }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || !url.hostname || !url.username || !url.pathname.slice(1) || url.search || url.hash) {
    throw new Error(`Invalid ${urlKey}; use an explicit connection URL without query options`);
  }
  if (!prod && (!local.has(url.hostname) || url.pathname !== (mode === 'test' ? '/superez_lead_test' : '/superez_lead_dev'))) {
    throw new Error('Development and test require isolated local Super EZ Tour databases');
  }
  if (prod && (url.pathname === '/superez_lead_dev' || url.pathname === '/superez_lead_test')) throw new Error('Production cannot use a local synthetic database');
  const sslMode = env.DATABASE_SSL_MODE || (prod ? 'verify-full' : 'disable');
  let adminLeads: { connectionString: string; key: Buffer } | undefined;
  if (flag('ADMIN_LEADS_ENABLED') && !migration) {
    if (!admin) throw new Error('Lead Management requires enabled local Admin');
    const target = URL.parse(env.ADMIN_LEADS_DATABASE_URL ?? '');
    const role = mode === 'test' ? 'superez_test_admin_leads_runtime' : 'superez_dev_admin_leads_runtime';
    const cursorKey = env.ADMIN_LEADS_CURSOR_KEY ?? '';
    if (!target || target.protocol !== 'postgresql:' || target.hostname !== '127.0.0.1'
      || target.port !== (mode === 'test' ? '55432' : '55431') || target.port !== url.port
      || url.hostname !== target.hostname || target.pathname !== url.pathname
      || target.username !== role || !target.password || target.search || target.hash || url.username === role
      || !/^[a-fA-F0-9]{64}$/.test(cursorKey) || Buffer.from(cursorKey,'hex').equals(admin.key)) {
      throw new Error('Invalid dedicated local Lead Management database settings');
    }
    adminLeads = {connectionString:target.href,key:Buffer.from(cursorKey,'hex')};
  }
  if (!['disable', 'verify-full'].includes(sslMode) || (prod && sslMode !== 'verify-full')) throw new Error('Invalid DATABASE_SSL_MODE');
  const caFile = env.DATABASE_CA_FILE;
  let ca: string | undefined;
  if (caFile && sslMode === 'verify-full') {
    try { ca = readFileSync(caFile, 'utf8'); } catch { throw new Error('Cannot read DATABASE_CA_FILE'); }
  }
  return {
    mode, host, port: number('PORT', 3103, 65535), allowedOrigins, intake, docs, catalogEnabled, catalogPreview, policy, methods, digestKey, admin, adminLeads,
    rateMax: number('LEAD_RATE_MAX', 20, 1000),
    rateWindow: number('LEAD_RATE_WINDOW_MS', 60000, 3600000),
    bodyLimit: number('LEAD_BODY_LIMIT', 16384, 65536),
    database: {
      connectionString,
      ssl: sslMode === 'verify-full' ? { rejectUnauthorized: true, ca } : false as const,
      max: number('DATABASE_POOL_MAX', 5, 30),
      connectionTimeoutMillis: number('DATABASE_CONNECTION_TIMEOUT_MS', 2000, 15000),
      idleTimeoutMillis: 10000,
      statement_timeout: 5000,
      query_timeout: 6500,
    },
  };
}

export type Config = ReturnType<typeof loadConfig>;
