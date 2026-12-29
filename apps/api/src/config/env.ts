import { readFileSync } from 'node:fs';
import { isIPv4 } from 'node:net';

const local = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
export const contactMethods = ['phone', 'email', 'kakao', 'whatsapp'] as const;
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
  const tunnelOnly = flag('ADMIN_PRODUCTION_TUNNEL_ONLY');
  const publicAdmin = flag('ADMIN_PUBLIC_INGRESS');
  const trustedProxyIp = env.TRUSTED_PROXY_IPV4 || undefined;
  if (trustedProxyIp && (!prod || !isIPv4(trustedProxyIp)
    || !/^(?:10\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.)/.test(trustedProxyIp))) {
    throw new Error('Expected one private production proxy IPv4 address');
  }
  if (publicAdmin && (!prod || !adminEnabled || tunnelOnly || !trustedProxyIp)) {
    throw new Error('Public Admin requires its own gate and a pinned proxy address');
  }
  let rehearsalIngress: { origins: ReadonlySet<string>; key: Buffer } | undefined;
  if (env.ADMIN_REHEARSAL_ORIGINS !== undefined || env.ADMIN_REHEARSAL_INGRESS_KEY !== undefined) {
    const origins = new Set((env.ADMIN_REHEARSAL_ORIGINS ?? '').split(','));
    const key = env.ADMIN_REHEARSAL_INGRESS_KEY ?? '';
    if (mode !== 'test' || migration || !adminEnabled || !local.has(host) || origins.size !== 2
      || !origins.has(env.ADMIN_ORIGIN ?? '') || !/^[a-fA-F0-9]{64}$/.test(key)
      || key.toLowerCase() === env.ADMIN_SECURITY_KEY?.toLowerCase()
      || [...origins].some(origin => {
        const parsed = URL.parse(origin);
        return parsed?.protocol !== 'https:' || parsed.origin !== origin || !local.has(parsed.hostname);
      })) {
      throw new Error('Invalid isolated Admin rehearsal ingress');
    }
    rehearsalIngress = { origins, key: Buffer.from(key, 'hex') };
  }
  let sharedIngress: { origins: ReadonlySet<string>; key: Buffer; proxyIp: string } | undefined;
  if (env.ADMIN_SHARED_INGRESS_KEY !== undefined) {
    const proof = env.ADMIN_SHARED_INGRESS_KEY;
    if (!prod || migration || !publicAdmin || !trustedProxyIp || rehearsalIngress
      || env.ADMIN_ORIGIN !== 'https://superez.site' || !/^[a-f0-9]{64}$/.test(proof)
      || proof === env.ADMIN_SECURITY_KEY?.toLowerCase()) {
      throw new Error('Shared Admin ingress requires the approved production apex and pinned proxy with a separate key');
    }
    sharedIngress = { origins: new Set(['https://superez.site', 'https://localhost:3443']),
      key: Buffer.from(proof, 'hex'), proxyIp: trustedProxyIp };
  }
  let admin: { origin: string; key: Buffer; secure: boolean; sessionIdleSeconds: number; sessionAbsoluteSeconds: number;
    rehearsalIngress?: typeof rehearsalIngress; sharedIngress?: typeof sharedIngress } | undefined;
  if (adminEnabled && !migration) {
    const origin = env.ADMIN_ORIGIN ?? '';
    let parsed: URL;
    try { parsed = new URL(origin); } catch { throw new Error('Invalid ADMIN_ORIGIN'); }
    const key = env.ADMIN_SECURITY_KEY ?? '';
    const validIngress = prod
      ? (tunnelOnly || publicAdmin) && ['https://superez.site', 'https://admin.superez.site'].includes(origin)
      : !tunnelOnly && local.has(host) && local.has(parsed.hostname) && ['http:', 'https:'].includes(parsed.protocol);
    if (!validIngress || parsed.origin !== origin || !/^[a-fA-F0-9]{64}$/.test(key)) {
      throw new Error('Admin requires its approved ingress and a 32-byte security key');
    }
    // Local Development only: persistent 30-day session; Production & Test keep strict 30m idle / 8h absolute TTL.
    const localPersistent = mode === 'development';
    const localSessionTtl = 30 * 24 * 60 * 60;
    admin = {
      origin,
      rehearsalIngress,
      sharedIngress,
      key: Buffer.from(key, 'hex'),
      secure: parsed.protocol === 'https:',
      sessionIdleSeconds: localPersistent ? localSessionTtl : 1800,
      sessionAbsoluteSeconds: localPersistent ? localSessionTtl : 28800,
    };
  }
  const docs = flag('OPENAPI_ENABLED');
  const catalogEnabled = flag('CATALOG_ENABLED');
  const catalogPreview = flag('CATALOG_PREVIEW_ENABLED');
  if ((catalogEnabled && !prod && !local.has(host)) || (catalogPreview && !catalogEnabled)) {
    throw new Error('Catalog previews require CATALOG_ENABLED and loopback binding outside production');
  }
  const adminCatalogEnabled = env.ADMIN_CATALOG_ENABLED === undefined
    ? (!prod && adminEnabled && catalogEnabled)
    : flag('ADMIN_CATALOG_ENABLED');
  if (!migration && adminCatalogEnabled && (!adminEnabled || !catalogEnabled)) {
    throw new Error('Admin Catalog requires ADMIN_ENABLED and CATALOG_ENABLED');
  }
  const policy = env.LEAD_POLICY_VERSION || '';
  const digestKey = env.LEAD_DIGEST_KEY || '';
  const methods = new Set((env.LEAD_ALLOWED_CONTACT_METHODS || '').split(',').filter(Boolean));
  if ([...methods].some((method) => !contactMethods.includes(method as ContactMethod))) throw new Error('Invalid LEAD_ALLOWED_CONTACT_METHODS');
  if ((prod && (docs || policy.startsWith('synthetic-'))) || (!prod && (intake || docs) && !local.has(host))) {
    throw new Error('Intake/docs mode is prohibited for this environment or binding');
  }
  if (!prod && intake && (!/^synthetic-[a-z0-9-]{1,60}$/.test(policy) || !methods.size || digestKey.length < 32 || (mode !== 'test' && (methods.has('kakao') || methods.has('whatsapp'))))) {
    throw new Error('Enabled synthetic intake requires policy, allowed contacts and a digest key of at least 32 characters');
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
  const leadsEnabled = flag('ADMIN_LEADS_ENABLED');
  const notificationsEnabled = env.ADMIN_NOTIFICATIONS_ENABLED === undefined && !prod
    ? leadsEnabled : flag('ADMIN_NOTIFICATIONS_ENABLED');
  if (!migration && notificationsEnabled && !leadsEnabled) throw new Error('Notifications require Lead Management');
  let adminLeads: { connectionString: string; key: Buffer; notificationsEnabled?: boolean } | undefined;
  if (leadsEnabled && !migration) {
    if (!admin) throw new Error('Lead Management requires enabled Admin');
    const target = URL.parse(env.ADMIN_LEADS_DATABASE_URL ?? '');
    const cursorKey = env.ADMIN_LEADS_CURSOR_KEY ?? '';
    const localRole = mode === 'test' ? 'superez_test_admin_leads_runtime' : 'superez_dev_admin_leads_runtime';
    const runtimeRole = /^superez_api_runtime(\.[a-z0-9]{20})?$/.exec(url.username);
    const role = prod && runtimeRole ? 'superez_admin_leads' + (runtimeRole[1] ?? '') : localRole;
    if (!target || target.protocol !== 'postgresql:'
      || (prod ? !runtimeRole : target.hostname !== '127.0.0.1' || target.port !== (mode === 'test' ? '55432' : '55431'))
      || target.hostname !== url.hostname || target.port !== url.port || target.pathname !== url.pathname
      || target.username !== role || !target.password || target.search || target.hash || url.username === target.username
      || !/^[a-fA-F0-9]{64}$/.test(cursorKey) || Buffer.from(cursorKey,'hex').equals(admin.key)) {
      throw new Error('Invalid dedicated Lead Management database settings');
    }
    adminLeads = {connectionString:target.href,key:Buffer.from(cursorKey,'hex'),notificationsEnabled};
  }
  if (prod && intake && (migration || !sharedIngress || !adminLeads?.notificationsEnabled ||
      env.CUSTOMER_AUTH_ENABLED !== 'true' || env.CUSTOMER_AUTH_ORIGIN !== 'https://superez.site' ||
      policy !== 'consultation-v1' || !methods.size || !/^[a-f0-9]{64}$/.test(digestKey) ||
      [env.ADMIN_SECURITY_KEY, env.ADMIN_SHARED_INGRESS_KEY, env.ADMIN_LEADS_CURSOR_KEY].some(key => key?.toLowerCase() === digestKey))) {
    throw new Error('Live intake requires shared ingress, Customer, CRM notifications and dedicated consent settings');
  }
  if (!['disable', 'verify-full'].includes(sslMode) || (prod && sslMode !== 'verify-full')) throw new Error('Invalid DATABASE_SSL_MODE');
  const caFile = env.DATABASE_CA_FILE;
  let ca: string | undefined;
  if (caFile && sslMode === 'verify-full') {
    try { ca = readFileSync(caFile, 'utf8'); } catch { throw new Error('Cannot read DATABASE_CA_FILE'); }
  }
  return {
    mode, host, port: number('PORT', 3103, 65535), allowedOrigins, intake, docs, catalogEnabled, catalogPreview, adminCatalogEnabled, policy, methods, digestKey, admin, adminLeads, trustedProxyIp,
    rateMax: number('LEAD_RATE_MAX', 20, 1000),
    rateWindow: number('LEAD_RATE_WINDOW_MS', 60000, 3600000),
    bodyLimit: number('LEAD_BODY_LIMIT', 16384, 65536),
    database: {
      connectionString,
      ssl: sslMode === 'verify-full' ? { rejectUnauthorized: true, ca } : false as const,
      max: number('DATABASE_POOL_MAX', 5, 30),
      connectionTimeoutMillis: number('DATABASE_CONNECTION_TIMEOUT_MS', prod ? 5000 : 2000, 15000),
      idleTimeoutMillis: prod ? 60000 : 10000,
      keepAlive: true, keepAliveInitialDelayMillis: 10000,
      statement_timeout: 5000,
      query_timeout: 6500,
    },
  };
}

export type Config = ReturnType<typeof loadConfig>;
