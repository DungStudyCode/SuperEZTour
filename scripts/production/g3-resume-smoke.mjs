import { get } from 'node:https';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

export function request(url, tls = {}) {
  return new Promise((resolve) => {
    const req = get(url, { ...tls, timeout: 5000 }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        body += chunk;
        if (body.length > 4096) res.destroy(new Error('OVERSIZED_RESPONSE'));
      });
      res.on('error', (error) => resolve({ status: res.statusCode, reason: error.code ?? error.message }));
      res.on('end', () => {
        let payload;
        try { payload = JSON.parse(body); } catch { /* Nginx may reply with HTML. */ }
        const requestId = res.headers['x-request-id'] ?? res.headers['x-g3-edge-request-id'];
        resolve({
          status: res.statusCode,
          requestId: typeof requestId === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(requestId) ? requestId : null,
          contentType: res.headers['content-type']?.split(';', 1)[0] ?? null,
          ready: payload?.status === 'ready' && Object.keys(payload).length === 1,
          canonical: res.headers['x-superez-shared-environment'] === 'canonical',
        });
      });
    });
    req.on('timeout', () => req.destroy(Object.assign(new Error('Timeout'), { code: 'TIMEOUT' })));
    req.on('error', (error) => resolve({ status: null, reason: error.code ?? 'TRANSPORT_FAILURE' }));
  });
}

export async function smoke({ apex, protectedOrigin, tls, attempts = 8, interval = 1000,
  probe = request, emit = (result) => console.log(JSON.stringify(result)) }) {
  const checks = [
    { name: 'apex_readiness', url: new URL('/api/health/ready', apex), tls: { ca: tls?.ca },
      expected: { status: 200, contentType: 'application/json', ready: true }, retry: true },
    { name: 'protected_readiness', url: new URL('/api/health/ready', protectedOrigin), tls,
      expected: { status: 200, contentType: 'application/json', ready: true, canonical: true }, retry: true },
    { name: 'protected_without_device', url: new URL('/api/health/ready', protectedOrigin),
      tls: { ca: tls?.ca }, expected: { status: 400 } },
  ];
  const results = [];
  for (const check of checks) {
    for (let attempt = 1; ; attempt++) {
      const actual = await probe(check.url, check.tls);
      const mismatch = Object.keys(check.expected).filter((key) => actual[key] !== check.expected[key]);
      const pass = !mismatch.length;
      emit({
        check: check.name, attempt, expected: check.expected, actual, pass,
        reason: pass ? null : actual.reason ?? (actual.status === 502 ? 'UPSTREAM_BAD_GATEWAY' : `MISMATCH:${mismatch.join(',')}`),
      });
      const transient = [502, 503, 504].includes(actual.status)
        || ['ECONNRESET', 'ECONNREFUSED', 'TIMEOUT'].includes(actual.reason);
      if (pass || !check.retry || attempt >= attempts || !transient) {
        results.push(pass);
        break;
      }
      await delay(interval);
    }
  }
  return results.every(Boolean);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [apex, protectedOrigin, certPath, keyPath, caPath] = process.argv.slice(2);
  if (!apex || !protectedOrigin || !certPath || !keyPath) throw new Error('Expected apex, protected origin, device cert, device key, optional CA');
  const origins = [apex, protectedOrigin].map((value) => new URL(value));
  if (origins.some((url) => url.protocol !== 'https:' || url.username || url.password)) throw new Error('HTTPS origins required');
  const tls = { cert: await readFile(certPath), key: await readFile(keyPath) };
  if (caPath) tls.ca = await readFile(caPath);
  process.exitCode = await smoke({ apex: origins[0], protectedOrigin: origins[1], tls }) ? 0 : 1;
}
