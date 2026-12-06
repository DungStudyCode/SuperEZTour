import { expect, test } from '@playwright/test';

const id = 'd0accea5-0e38-46b6-bae3-53205d61f02c';
const base = process.env.SUPEREZ_ADMIN_E2E_BASE_URL;

test('Hyatt presentation publication keeps sales off and only exposes approved editorial data', async ({ page, request }) => {
  test.skip(process.env.SUPEREZ_HYATT_PUBLICATION_FIXTURE !== 'true' || !base, 'Requires isolated Hyatt fixture');
  const origin = new URL(base!).origin;
  const admin = origin + '/api/v1/admin';
  const catalog = origin + '/api/v1/catalog';
  const challenge = await (await page.request.get(admin + '/auth/csrf')).json();
  const auth = await page.request.post(admin + '/auth/login', {
    headers: { Origin: origin, 'X-CSRF-Token': challenge.csrfToken },
    data: { email: process.env.SUPEREZ_ADMIN_E2E_EMAIL!, password: process.env.SUPEREZ_ADMIN_E2E_PASSWORD! },
  });
  expect(auth.status()).toBe(200);
  const csrf = await (await page.request.get(admin + '/auth/csrf')).json();
  const headers = { Origin: origin, 'X-CSRF-Token': csrf.csrfToken };
  const row = await (await page.request.get(admin + '/catalog/drafts/' + id)).json();
  expect(row).toMatchObject({ id, revision: 43, publication: 'draft', salesStatus: 'closed' });
  const path = catalog + '/products/' + row.slug;
  expect((await request.get(path)).status()).toBe(404);

  const publish = (revision: number, salesStatus?: string) => page.request.post(admin + '/catalog/products/' + id + '/publish', {
    headers, data: { revision, ...(salesStatus ? { salesStatus } : {}) },
  });
  const commercial = await publish(43, 'open');
  expect(commercial.status()).toBe(422);
  expect((await commercial.json()).error.fields).toContainEqual({ path: 'pricing', code: 'REQUIRED_OR_INVALID' });
  const withHeldMedia = await publish(43);
  expect(withHeldMedia.status()).toBe(422);
  expect((await withHeldMedia.json()).error).toMatchObject({
    code: 'CATALOG_MEDIA_RIGHTS_UNVERIFIED', fields: [{ path: 'media', code: 'PO_D08_HOLD' }],
  });

  const draftPath = admin + '/catalog/accommodation/drafts/' + id;
  const { slug, destination, nameKo, nameVi, summaryKo, summaryVi } = row;
  const productFields = { slug, destination, nameKo, nameVi, summaryKo, summaryVi };
  const roomIds = row.accommodation.rooms.map((room: { id: string }) => room.id);
  expect(roomIds).toHaveLength(22);
  const draft = await page.request.patch(draftPath, {
    headers, data: {
      ...productFields, revision: 43, clearCover: true, galleryEdit: [], videoEdit: [], mediaOrder: [],
      placements: ['homepage', 'marketplace', 'destination'],
      accommodation: { ...row.accommodation, rooms: row.accommodation.rooms.map((room: object) => ({
        ...room, gallery: [], videos: [], coverUrl: null, coverMediaId: null, status: 'visible',
      })) },
    },
  });
  expect(draft.status(), await draft.text()).toBe(200);
  const revision = (await draft.json()).revision;
  const response = await publish(revision);
  expect(response.status(), await response.text()).toBe(200);
  const published = await response.json();
  expect(published).toMatchObject({ id, revision: revision + 1, publication: 'published', salesStatus: 'closed' });
  expect(published.accommodation.rooms.map((room: { id: string }) => room.id)).toEqual(roomIds);

  const publicResponse = await request.get(path);
  expect(publicResponse.status()).toBe(200);
  const product = await publicResponse.json();
  expect(product).toMatchObject({
    id, salesStatus: 'closed', cover: { url: '' }, media: [], price: { mode: null, amount: null, unit: null },
    name: { ko: nameKo, vi: nameVi },
  });
  expect(product.accommodation.rooms.map((room: { id: string }) => room.id)).toEqual(roomIds);
  expect(product.accommodation.rooms.every((room: { name: { ko: string; vi: string } }) => room.name.ko && room.name.vi)).toBe(true);
  expect(JSON.stringify(product)).not.toMatch(/supplierEmail|internalCostNote|\/api\/v1\/(?:admin\/)?catalog\/media\//);
  expect(product.accommodation).not.toHaveProperty('ratePlans');
  const heldAsset = row.gallery[0].assetId;
  expect((await request.get(catalog + '/media/' + heldAsset)).status()).toBe(404);
  expect((await request.post(path + '/pricing/estimate', { data: { adults: 2 } })).status()).toBe(404);
  const invalidMediaEdit = await page.request.patch(draftPath, {
    headers, data: { ...productFields, revision: published.revision, coverAssetId: heldAsset, mediaOrder: [] },
  });
  expect(invalidMediaEdit.status()).toBe(422);
  expect((await invalidMediaEdit.json()).error.code).toBe('CATALOG_MEDIA_RIGHTS_UNVERIFIED');

  for (const placement of ['homepage', 'marketplace', 'destination']) {
    const target = catalog + '/products/featured?placement=' + placement +
      '&category=accommodation&destination=da-nang&q=Hyatt';
    expect((await (await request.get(target)).json()).items).toContainEqual(expect.objectContaining({ id, salesStatus: 'closed' }));
  }

  const customer = await page.context().newPage();
  await customer.emulateMedia({ reducedMotion: 'reduce' });
  const pageErrors: string[] = [];
  customer.on('pageerror', error => pageErrors.push(error.message));
  try {
    await customer.addInitScript(() => {
      const locale = new URLSearchParams(location.search).get('lang');
      if (locale === 'ko' || locale === 'vi') localStorage.setItem('superez_language', locale);
    });
    for (const [locale, name] of [['ko', nameKo], ['vi', nameVi]]) {
      await customer.goto(origin + '/marketplace/products/' + row.slug + '?lang=' + locale);
      await expect(customer.getByRole('heading', { name, exact: true }).first()).toBeVisible();
      await expect(customer.locator('.pd-gallery')).toHaveAttribute('data-count', '0');
      await expect(customer.locator('.scc-root')).toHaveCount(1);
      await expect(customer.locator('.scc-actions')).toHaveCount(0);
      const closedActions = customer.getByRole('button', { name: /Tạm ngưng nhận khách|현재 예약 중단/ });
      await expect(closedActions.first()).toBeDisabled();
      for (const button of await closedActions.all()) {
        await expect(button).toBeDisabled();
      }
    }
    for (const route of ['/', '/destinations/da-nang', '/marketplace?category=accommodation&q=Hyatt']) {
      await test.step('Show Hyatt on ' + route, async () => {
        await customer.goto(origin + route, { waitUntil: 'domcontentloaded' });
        await expect(customer.locator('a[href="/marketplace/products/' + row.slug + '"]').first(),
          route + ' should render the published Catalog card').toBeVisible({ timeout: 15000 });
      });
    }
  } catch (error) {
    if (pageErrors.length) console.error('Customer renderer errors:', pageErrors);
    throw error;
  } finally {
    await customer.close();
  }

  if (process.env.SUPEREZ_HYATT_KEEP_DEMO === 'true') return;
  const hidden = await page.request.post(admin + '/catalog/products/' + id + '/unpublish', {
    headers, data: { revision: published.revision },
  });
  expect(hidden.status(), await hidden.text()).toBe(200);
  expect(await hidden.json()).toMatchObject({ id, revision: published.revision + 1, publication: 'unpublished', salesStatus: 'closed' });
  expect((await request.get(path)).status()).toBe(404);
});
