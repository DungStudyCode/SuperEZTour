import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig } from '../../src/config/env.ts';

const prodBase = {
  NODE_ENV: 'production',
  HOST: '0.0.0.0',
  PORT: '3103',
  ADMIN_ENABLED: 'true',
  ADMIN_PUBLIC_INGRESS: 'true',
  TRUSTED_PROXY_IPV4: '172.19.0.1',
  ADMIN_ORIGIN: 'https://superez.site',
  ADMIN_SECURITY_KEY: 'a'.repeat(64),
  CATALOG_ENABLED: 'true',
  CATALOG_PREVIEW_ENABLED: 'false',
  LEAD_INTAKE_ENABLED: 'false',
  OPENAPI_ENABLED: 'false',
  DATABASE_URL: 'postgresql://superez_api_runtime:p@db.internal:5432/postgres',
  DATABASE_SSL_MODE: 'verify-full',
};

test('ADMIN_CATALOG_ENABLED defaults to false in production and requires explicit opt-in', () => {
  const defaultProd = loadConfig(prodBase);
  assert.equal(defaultProd.adminCatalogEnabled, false);

  const optedIn = loadConfig({ ...prodBase, ADMIN_CATALOG_ENABLED: 'true' });
  assert.equal(optedIn.adminCatalogEnabled, true);
  assert.equal(optedIn.catalogPreview, false);
  assert.equal(optedIn.intake, false);
  assert.equal(optedIn.docs, false);
});

test('ADMIN_CATALOG_ENABLED rejects enabling without both ADMIN_ENABLED and CATALOG_ENABLED', () => {
  assert.throws(
    () => loadConfig({ ...prodBase, CATALOG_ENABLED: 'false', ADMIN_CATALOG_ENABLED: 'true' }),
    /Admin Catalog requires ADMIN_ENABLED and CATALOG_ENABLED/,
  );
  assert.throws(
    () => loadConfig({ ...prodBase, ADMIN_ENABLED: 'false', ADMIN_PUBLIC_INGRESS: 'false', ADMIN_CATALOG_ENABLED: 'true' }),
    /Admin Catalog requires ADMIN_ENABLED and CATALOG_ENABLED/,
  );
});

test('ADMIN_CATALOG_ENABLED defaults to true in development when ADMIN_ENABLED and CATALOG_ENABLED are true', () => {
  const dev = loadConfig({
    NODE_ENV: 'development',
    HOST: '127.0.0.1',
    PORT: '3103',
    ADMIN_ENABLED: 'true',
    ADMIN_ORIGIN: 'http://localhost:3000',
    ADMIN_SECURITY_KEY: 'a'.repeat(64),
    CATALOG_ENABLED: 'true',
    DATABASE_URL: 'postgresql://u:p@127.0.0.1:55431/superez_lead_dev',
  });
  assert.equal(dev.adminCatalogEnabled, true);
});
