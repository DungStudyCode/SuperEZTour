import { readFileSync } from 'node:fs';
import { request as upstreamRequest } from 'node:http';
import { createServer } from 'node:https';
import { once } from 'node:events';

const [origin, frontendPort, apiPort, certificate, privateKey, adminPort = frontendPort] = process.argv.slice(2);
const endpoint = URL.parse(origin ?? '');
const proof = process.env.ADMIN_REHEARSAL_INGRESS_KEY ?? '';
const allowedOrigins = (process.env.ADMIN_REHEARSAL_ORIGINS ?? '').split(',');
if (process.env.NODE_ENV !== 'test' || !endpoint || endpoint.protocol !== 'https:'
  || endpoint.origin !== origin || endpoint.hostname !== '127.0.0.1' || !endpoint.port
  || !allowedOrigins.includes(origin) || !/^[a-f0-9]{64}$/.test(proof)
  || [frontendPort, adminPort, apiPort].some(port => !/^\d{1,5}$/.test(port) || Number(port) < 1024 || Number(port) > 65535)
  || [frontendPort, adminPort].some(port => Number(port) === Number(endpoint.port) || Number(port) === Number(apiPort))
  || Number(apiPort) === Number(endpoint.port)) {
  throw new Error('Expected an isolated HTTPS origin, a frontend port and a Shared API port');
}

const server = createServer({ cert: readFileSync(certificate), key: readFileSync(privateKey) }, (request, response) => {
  const path = request.url ?? '';
  if (request.headers.host !== endpoint.host || !path.startsWith('/') || path.startsWith('//')) {
    response.writeHead(403, { 'Cache-Control': 'no-store' }).end();
    return;
  }
  const api = path.startsWith('/api/') || path === '/health/ready' || path === '/health/live';
  const admin = path === '/admin' || path.startsWith('/admin/');
  const headers = { ...request.headers };
  delete headers['x-superez-rehearsal-ingress'];
  delete headers.forwarded;
  for (const header of Object.keys(headers)) {
    if (header.startsWith('x-forwarded-')) delete headers[header];
  }
  if (api) headers['x-superez-rehearsal-ingress'] = proof;
  const upstream = upstreamRequest({
    hostname: '127.0.0.1', port: api ? apiPort : admin ? adminPort : frontendPort, method: request.method, path, headers,
  }, result => {
    response.writeHead(result.statusCode ?? 502, result.headers);
    result.pipe(response);
  });
  upstream.on('error', () => {
    if (response.headersSent) response.destroy();
    else response.writeHead(503, { 'Cache-Control': 'no-store' }).end();
  });
  response.on('close', () => upstream.destroy());
  request.pipe(upstream);
});
server.listen(Number(endpoint.port), '127.0.0.1');
await once(server, 'listening');
console.info('Controlled rehearsal ingress listening on ' + origin);
