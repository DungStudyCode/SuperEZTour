import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { buildApp } from '../../src/app.ts';
import { createPool, transaction } from '../../src/database/pool.ts';
import { migrate } from '../../src/database/migrate.ts';
import { bootstrap } from '../../src/modules/admin/bootstrap.ts';
import { session } from '../../src/modules/admin/store.ts';
import { attempt, synthetic, testConfig } from '../fixtures/setup.ts';
import { disposableConfig } from '../support/disposable-config.ts';
import { roleFor, verifyPool } from '../support/database-target-guard.ts';
import { seedCatalog } from '../support/seed-catalog.ts';

test('catalog config is opt-in and gates demo exposure', () => {
  assert.equal(testConfig().catalogEnabled, false);
  assert.throws(() => testConfig(undefined, { CATALOG_PREVIEW_ENABLED: 'true' }), /loopback/);
  assert.throws(() => testConfig(undefined, { CATALOG_ENABLED: 'true', HOST: '0.0.0.0' }), /loopback/);
  const production = { NODE_ENV: 'production', LEAD_INTAKE_ENABLED: 'false', OPENAPI_ENABLED: 'false', LEAD_POLICY_VERSION: '' };
  const productionUrl = 'postgresql://synthetic@db.example.test/superez_catalog_test';
  assert.throws(() => testConfig(productionUrl, { ...production, CATALOG_PREVIEW_ENABLED: 'true' }), /CATALOG_ENABLED|loopback/);
  assert.equal(testConfig(productionUrl, { ...production, CATALOG_ENABLED: 'true', CATALOG_PREVIEW_ENABLED: 'true' }).catalogPreview, true);
});

test('upgrade 006 to 007 preserves intake and verifies catalog end to end', { timeout: 60000 }, async t => {
  const { record, config } = await disposableConfig('runtime', { CATALOG_ENABLED: 'true' });
  const owner = createPool((await disposableConfig('migrator')).config, () => {});
  const runtime = createPool(config, () => {});
  const legacy = await buildApp({ ...config, catalogEnabled: false }, { pool: runtime, logStream: { write() {} } });
  const publicApp = await buildApp(config, { pool: runtime, logStream: { write() {} } });
  const preview = await buildApp({ ...config, catalogPreview: true }, { pool: runtime, logStream: { write() {} } });
  t.after(async () => {
    await Promise.all([legacy.close(),publicApp.close(),preview.close()]);
    await Promise.all([owner.end(), runtime.end()]);
  });
  await verifyPool(owner, record, 'migrator');
  await verifyPool(runtime, record, 'runtime');
  const idempotencyKey = attempt();
  const post = () => legacy.inject({ method: 'POST', url: '/api/v1/leads', headers: { 'idempotency-key': idempotencyKey }, payload: synthetic() });
  const first = await post();
  assert.equal(first.statusCode, 201, first.body);
  const employeeId = await bootstrap(owner, 'catalog-upgrade@example.test', 'Catalog upgrade test', 'Disposable catalog upgrade passphrase');
  await transaction(owner, async db => {
    const { rows: [employee] } = await db.query('SELECT * FROM superez_admin.employees WHERE id=$1', [employeeId]);
    await session(db, Buffer.alloc(32, 1), employee, false);
  });
  const adminSnapshot = async () => (await owner.query(`
    SELECT (SELECT count(*)::int FROM superez_admin.employees) AS employees,
      (SELECT count(*)::int FROM superez_admin.employee_sessions) AS sessions,
      (SELECT count(*)::int FROM superez_admin.employee_security_audit) AS audit
  `)).rows[0];
  const adminBefore = await adminSnapshot();
  const snapshot = (await owner.query('SELECT id,public_reference FROM superez_leads.leads ORDER BY id')).rows;
  assert.deepEqual(await migrate(owner, '007_product_catalog.sql'), ['007_product_catalog.sql']);
  assert.deepEqual(await migrate(owner, '007_product_catalog.sql'), []);
  assert.deepEqual(await adminSnapshot(), adminBefore);
  assert.deepEqual((await owner.query('SELECT id,public_reference FROM superez_leads.leads ORDER BY id')).rows, snapshot);
  const replay = await post();
  assert.equal(replay.statusCode, 200, replay.body);
  assert.deepEqual(replay.json(), first.json());

  assert.equal(await seedCatalog(), 12);
  assert.equal(await seedCatalog(), 0);
  const invalid = { code: '23514' };
  const tour = "slug='shop03-demo-private-tours'";
  await assert.rejects(owner.query(`UPDATE superez_catalog.products SET price_amount=0 WHERE ${tour}`), invalid);
  await assert.rejects(owner.query(`UPDATE superez_catalog.products SET illustrative=false WHERE ${tour}`), invalid);
  await assert.rejects(owner.query(`UPDATE superez_catalog.products SET cover_url='javascript:alert(1)' WHERE ${tour}`), invalid);
  await assert.rejects(owner.query(`UPDATE superez_catalog.products SET name_ko='<img>' WHERE ${tour}`), invalid);
  await assert.rejects(owner.query(`DELETE FROM superez_catalog.products WHERE ${tour}`), invalid);
  await assert.rejects(owner.query(`UPDATE superez_catalog.products SET primary_destination_id='missing' WHERE ${tour}`), { code: '23503' });
  await assert.rejects(runtime.query('SELECT * FROM superez_catalog.products'), { code: '42501' });
  await assert.rejects(runtime.query('SELECT * FROM superez_catalog.product_projection'), { code: '42501' });
  const rights = await runtime.query("SELECT has_table_privilege('superez_catalog.preview_products','SELECT') AS can_read,has_table_privilege('superez_catalog.preview_products','DELETE') AS can_delete");
  assert.deepEqual(rights.rows[0], { can_read: true, can_delete: false });
  await assert.rejects(runtime.query('DELETE FROM superez_catalog.products'), { code: '42501' });

  // Keep the historical upgrade assertions above, then install the schema required by today's routes.
  const applied = await migrate(owner);
  assert.ok(applied.includes('025_catalog_hoi_an_secondary.sql'));
  const runtimeRole = roleFor(record, 'runtime');
  await owner.query(`GRANT SELECT ON superez_catalog.published_products, superez_catalog.preview_products,
    superez_catalog.public_private_tour_pricing, superez_catalog.published_tour_secondary_destinations,
    superez_catalog.currency_policy, superez_catalog.market_prices TO ${runtimeRole};
    GRANT SELECT(id,slug,product_tier,publication,sales_status,category_id,illustrative,primary_destination_id) ON superez_catalog.products TO ${runtimeRole};
    GRANT SELECT(product_id,document) ON superez_catalog.honeymoon_management, superez_catalog.golf_management, superez_catalog.daily_tour_management TO ${runtimeRole}`);

  const root = '/api/v1/catalog';
  const get = async (path: string, status = 200, app = preview) => {
    const result = await app.inject({ url: root + path });
    assert.equal(result.statusCode, status, result.body);
    assert.equal(result.headers['cache-control'], 'no-store');
    return result.json();
  };
  assert.equal((await get('/categories')).items.length, 10);
  const page = await get('/products?limit=3&page=1');
  assert.equal(page.hasMore, true);
  const next = await get('/products?limit=3&page=2');
  assert.ok(page.items.every((x: { id: string }) => !next.items.some((y: { id: string }) => x.id === y.id)));
  const visible = await get('/products');
  assert.equal(visible.items.length,8);
  await get('/products/shop03-demo-experiences',404);
  assert.ok(!visible.items.some((item:{categoryId:string})=>item.categoryId==='dining'));
  assert.ok(visible.items.every((item: { illustrative: boolean; salesStatus: string }) => item.illustrative && item.salesStatus === 'closed'));
  const filtered = await get('/products?destination=hue&style=family&format=multi-day&category=private-tours&q=' + encodeURIComponent('해안'));
  assert.equal(filtered.items[0].slug, 'shop03-demo-private-tours');
  assert.deepEqual(filtered.items[0].destinationIds, ['da-nang','hue']);
  assert.equal((await get('/products?q=' + encodeURIComponent('Tour riêng ven biển'))).items.length, 1);
  const rates = await get('/products?unit=person&minPrice=30000&maxPrice=600000&sort=price-asc');
  assert.deepEqual(rates.items,[]);
  await get('/products/shop03-demo-dining',404);
  assert.equal((await get('/products/shop03-demo-spa-wellness')).price.amount,null);
  assert.equal(rates.items.some((item: { price: { groupSize: number | null } }) => item.price.groupSize !== null), false);
  assert.equal((await get('/products?unit=person&groupSize=4&sort=price-desc')).items[0].price.amount, 540000);
  assert.deepEqual((await get('/products?unit=session&sort=price-asc')).items,[]);
  assert.deepEqual((await get('/products?unit=session&sort=price-desc')).items,[]);
  await get('/products?sort=price-asc',422);
  await get('/products?marks=foo',422);
  await get('/products/featured',422);
  assert.equal((await get('/products/featured?placement=homepage&destination=hue')).items.length, 1);

  const detail = await get('/products/shop03-demo-private-tours');
  assert.deepEqual(detail.name, { ko: '해안 프라이빗 투어', vi: 'Tour riêng ven biển' });
  assert.deepEqual(detail.price, { mode: 'starting', currency: 'KRW', amount: 540000, unit: 'person', groupSize: 4 });
  assert.equal(detail.media.length, 1);
  assert.equal(detail.content.length, 6);
  assert.equal(detail.revision, 1);
  for (const field of ['verified_at','first_published_at','supplier','cost','related_ids','publication']) assert.ok(!Object.hasOwn(detail,field));
  const quote = await get('/products/shop03-demo-local-guides');
  assert.deepEqual(quote.price, { mode: 'quote-only', currency: 'KRW', amount: null, unit: null, groupSize: null });
  assert.equal((await get('/products/shop03-demo-private-tours/related')).items.length, 1);
  await get('/products/shop03-demo-draft',404);
  await get('/products/shop03-demo-archived',404);
  await get('/products/shop03-demo-private-tours',404,publicApp);
  assert.deepEqual((await get('/products',200,publicApp)).items, []);
  await get('/products',404,legacy);
  assert.equal((await preview.inject({ method: 'POST', url: root + '/products' })).statusCode, 404);

  // A non-illustrative control row exists only on the disposable upgrade database.
  await owner.query(`INSERT INTO superez_catalog.products
    (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
      cover_url,cover_alt_ko,cover_alt_vi,price_mode,publication,first_published_at,verified_at)
    SELECT $1,category_id,'verification-control',primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,
      overview_ko,overview_vi,cover_url,cover_alt_ko,cover_alt_vi,'quote-only','published',now(),now()
    FROM superez_catalog.products WHERE ${tour}`, [randomUUID()]);
  assert.equal((await get('/products/verification-control',200,publicApp)).illustrative, false);
  await owner.query("UPDATE superez_catalog.products SET publication='unpublished' WHERE slug='verification-control'");
  await get('/products/verification-control',404,publicApp);
});
