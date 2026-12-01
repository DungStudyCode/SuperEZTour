import { buildApp } from '../../src/app.ts';
import { createPool } from '../../src/database/pool.ts';
import { disposableConfig } from './disposable-config.ts';
import { verifyPool } from './database-target-guard.ts';

const { record, config } = await disposableConfig('runtime', {
  PORT: '4319', HOST: '127.0.0.1', LEAD_INTAKE_ENABLED: 'false', OPENAPI_ENABLED: 'false',
  CATALOG_ENABLED: 'true', CATALOG_PREVIEW_ENABLED: 'true',
});
const pool = createPool(config, () => {});
let app;
try {
  await verifyPool(pool, record, 'runtime');
  app = await buildApp(config, { pool });
  app.addHook('onClose', async () => { await pool.end(); });
  await app.listen({ host: config.host, port: config.port });
} catch (error) {
  if (app) await app.close();
  else await pool.end();
  throw error;
}

process.once('SIGINT', () => { void app.close(); });
process.once('SIGTERM', () => { void app.close(); });
