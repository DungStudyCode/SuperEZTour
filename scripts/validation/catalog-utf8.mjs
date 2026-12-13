// Read files directly. Never pipe bilingual JSON through a shell's default encoding.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const utf8 = new TextDecoder('utf-8', { fatal: true });
const damaged = /[\u0080-\u009f\ufffd]|\p{Cs}|Ã[\u0080-\u00bf]|á[º»]|â€|í•|ëª|\?{2,}|[\p{L}\p{N}]\?[\p{L}\p{N}]| \? /u;

export function validateCatalog(value, path = '$') {
  if (typeof value === 'string') {
    const prose = value.replace(/https?:\/\/[^\s]+/gu, '');
    if (damaged.test(prose)) throw new Error('Suspect catalog encoding at ' + path);
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      validateCatalog(key, path + '.<key>');
      validateCatalog(item, path + '.' + key);
    }
  }
  return value;
}

export function readCatalog(bytes) {
  return validateCatalog(JSON.parse(utf8.decode(bytes)));
}

// ASCII-only transport survives Windows PowerShell pipelines even on legacy hosts.
// Send these bytes as application/json without a second JSON.stringify.
export function catalogBody(value) {
  const json = JSON.stringify(validateCatalog(value));
  return Buffer.from(json.replace(/[^\x00-\x7f]/g, c =>
    '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')), 'utf8');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  if (!files.length) throw new Error('Specify catalog JSON files');
  for (const file of files) readCatalog(readFileSync(file));
  console.log('UTF-8 OK', files.length);
}
