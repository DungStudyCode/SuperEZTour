/**
 * WEB-UX-26 · Idempotent CLI Importer for Blog Articles Package
 * Usage: node --env-file-if-exists=.env src/modules/blog/import-cli.ts [path/to/articles.json]
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadConfig } from '../../config/env.ts';
import { createPool } from '../../database/pool.ts';
import { importBlogPackage, type ImportBlogPackagePayload } from './importer.ts';

async function main() {
  const inputPath = resolve(
    process.argv[2] ?? new URL('../../../data/blog/da-nang-articles.json', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'),
  );
  const raw = JSON.parse(await readFile(inputPath, 'utf8')) as ImportBlogPackagePayload;
  const pool = createPool(loadConfig(process.env, true), () => {
    process.stderr.write('Database idle error during blog import\n');
  });
  try {
    const summary = await importBlogPackage(pool, raw, null);
    process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
  } finally {
    await pool.end();
  }
}

if (import.meta.main) {
  main().catch((err) => {
    process.stderr.write(`Blog import failed: ${err instanceof Error ? err.message : String(err)}\n`);
    process.exitCode = 1;
  });
}
