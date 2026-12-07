import { get as http } from 'node:http';
import { get as https } from 'node:https';
import { readFile } from 'node:fs/promises';

const [address, kind, origin, caFile] = process.argv.slice(2);
const target = new URL(address);
if (!['127.0.0.1', 'localhost'].includes(target.hostname)
  || !['http:', 'https:'].includes(target.protocol)
  || !['ready', 'auth', 'frontend'].includes(kind)) throw new Error('Invalid loopback probe');

process.exitCode = 1;
const request = (target.protocol === 'https:' ? https : http)(target, {
  headers: origin ? { Origin: origin } : {},
  rejectUnauthorized: true,
  ...(caFile ? { ca: await readFile(caFile) } : {}),
  timeout: 2500,
}, response => {
  if (kind !== 'ready') {
    response.resume();
    process.exitCode = response.statusCode === (kind === 'auth' ? 401 : 200) ? 0 : 1;
    return;
  }
  let body = '';
  response.setEncoding('utf8');
  response.on('data', chunk => {
    body += chunk;
    if (body.length > 4096) request.destroy(new Error('Oversized readiness response'));
  });
  response.on('end', () => {
    try {
      process.exitCode = response.statusCode === 200 && JSON.parse(body).status === 'ready'
        && response.headers['x-superez-shared-environment'] === 'canonical' ? 0 : 1;
    } catch {
      process.exitCode = 1;
    }
  });
});
request.on('timeout', () => request.destroy());
request.on('error', () => { process.exitCode = 1; });
