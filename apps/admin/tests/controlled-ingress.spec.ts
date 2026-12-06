import { expect, test } from '@playwright/test';
import type { BrowserContext, Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const base = process.env.SUPEREZ_ADMIN_E2E_BASE_URL;
const second = process.env.SUPEREZ_NOTIFICATION_CUSTOMER_URL;
const fixture = 'd0accea5-0e38-46b6-bae3-53205d61f02c';
const admin = '/api/v1/admin';

async function signIn(page: Page, origin: string, email: string, password: string) {
  await page.goto(origin + '/admin/login');
  await page.getByLabel('Email công việc').fill(email);
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  const login = page.waitForResponse(response => response.url() === origin + admin + '/auth/login');
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  expect((await login).status()).toBe(200);
}

async function session(context: BrowserContext, origin: string) {
  const cookies = await context.cookies(origin + admin + '/auth/me');
  const cookie = cookies.find(item => item.name.startsWith('__Secure-sez_admin_') && !item.name.endsWith('_login'));
  expect(cookie).toEqual(expect.objectContaining({ secure: true, httpOnly: true, sameSite: 'Strict' }));
  return cookie!;
}

test('two HTTPS frontends share catalog and protected services with separate sessions', async ({ browser, request }) => {
  test.skip(!base || !second, 'Requires two isolated HTTPS rehearsal frontends');
  const first = new URL(base!).origin;
  const other = new URL(second!).origin;
  const left = await browser.newContext();
  const right = await browser.newContext();
  const guest = await browser.newContext();
  try {
    const a = await left.newPage();
    const b = await right.newPage();
    const c = await guest.newPage();
    const email = process.env.SUPEREZ_ADMIN_E2E_EMAIL!;
    const password = process.env.SUPEREZ_ADMIN_E2E_PASSWORD!;
    await signIn(a, first, email, password);
    await signIn(b, other, email, password);
    const cookieA = await session(left, first);
    const cookieB = await session(right, other);
    expect(cookieB.name).not.toBe(cookieA.name);
    expect(cookieB.value).not.toBe(cookieA.value);
    const replay = await request.get(other + admin + '/auth/me', {
      headers: { Cookie: cookieB.name + '=' + cookieA.value },
    });
    expect(replay.status()).toBe(401);
    expect((await replay.json()).error.code).toBe('SESSION_INVALID');
    expect((await a.request.get(first + admin + '/auth/me', { headers: { Origin: 'https://outside.example.test' } })).status()).toBe(403);
    const raw = 'http://127.0.0.1:' + process.env.SUPEREZ_ADMIN_API_PORT;
    expect((await request.get(raw + admin + '/auth/me', { headers: { Host: new URL(first).host } })).status()).toBe(403);

    const draftPath = admin + '/catalog/drafts/' + fixture;
    const token = async (page: Page, origin: string) =>
      (await (await page.request.get(origin + admin + '/auth/csrf')).json()).csrfToken as string;
    const original = await (await a.request.get(first + draftPath)).json();
    expect(original).toMatchObject({ id: fixture, revision: 43, publication: 'draft', coverUrl: null, mediaOrder: [] });
    const invalidCsrf = await b.request.post(other + admin + '/auth/logout', {
      headers: { Origin: other, 'X-CSRF-Token': await token(a, first) }, data: {},
    });
    expect(invalidCsrf.status()).toBe(403);
    expect((await invalidCsrf.json()).error.code).toBe('INVALID_CSRF_TOKEN');

    for (const [page, origin, lang] of [[a, first, 'ko'], [b, other, 'vi']] as const) {
      const previewPath = admin + '/catalog/accommodation/drafts/' + fixture + '/preview';
      const result = page.waitForResponse(response => response.url() === origin + previewPath);
      await page.goto(origin + '/marketplace/admin-preview/accommodation/' + fixture + '?lang=' + lang);
      const response = await result;
      expect(response.status()).toBe(200);
      const projection = await response.json();
      expect(projection).toMatchObject({ id: fixture, revision: 43, media: [], cover: { url: '' } });
      expect(projection.rooms).toHaveLength(22);
      await expect(page.locator('.acc-preview-shell')).toHaveAttribute('lang', lang);
      await expect(page.getByRole('heading', { name: projection.name[lang], exact: true }).first()).toBeVisible();
      const stream = await page.evaluate(async () => {
        const controller = new AbortController();
        try {
          const response = await fetch('/api/v1/admin/notifications/stream', { signal: controller.signal });
          const part = await response.body?.getReader().read();
          return { status: response.status, type: response.headers.get('content-type'), bytes: part?.value?.length ?? 0 };
        } finally {
          controller.abort();
        }
      });
      expect(stream).toMatchObject({ status: 200, type: expect.stringContaining('text/event-stream') });
      expect(stream.bytes).toBeGreaterThan(0);
    }

    if (process.env.SUPEREZ_G1_RECOVERY_VERIFY === 'true') {
      const recoveredId = process.env.SUPEREZ_G1_RECOVERED_PRODUCT!;
      const mediaKey = process.env.SUPEREZ_G1_RECOVERED_MEDIA!;
      for (const [page, origin] of [[a, first], [b, other]] as const) {
        const product = await page.request.get(origin + admin + '/catalog/drafts/' + recoveredId);
        expect(product.status()).toBe(200);
        expect(await product.json()).toMatchObject({
          id: recoveredId, revision: Number(process.env.SUPEREZ_G1_RECOVERED_REVISION),
          gallery: [expect.objectContaining({ assetId: mediaKey })],
        });
        expect((await page.request.get(origin + admin + '/catalog/media/' + mediaKey)).status()).toBe(200);
      }
      return;
    }

    const opened = await a.request.post(first + admin + '/catalog/tours', {
      headers: { Origin: first, 'X-CSRF-Token': await token(a, first) },
      data: { attempt: randomUUID(), name: 'G1 two-origin synthetic', locale: 'vi', destination: 'da-nang',
        format: 'day', durationMinutes: 180 },
    });
    expect(opened.status(), await opened.text()).toBe(201);
    const created = await opened.json();
    const syntheticPath = admin + '/catalog/drafts/' + created.id;
    expect(await (await b.request.get(other + syntheticPath)).json()).toMatchObject({
      id: created.id, revision: created.revision,
    });
    const bytes = await readFile(new URL('../../web/public/assets/brand/zizi-mascot.png', import.meta.url));
    const upload = await b.request.post(other + admin + '/catalog/media', {
      headers: { Origin: other, 'X-CSRF-Token': await token(b, other) },
      data: { filename: 'g1-synthetic.png', data: bytes.toString('base64') },
    });
    expect(upload.status(), await upload.text()).toBe(201);
    const file = await upload.json();
    const changed = await b.request.patch(other + syntheticPath, {
      headers: { Origin: other, 'X-CSRF-Token': await token(b, other) },
      data: { revision: created.revision, slug: created.slug, destination: created.destination,
        nameVi: 'G1 updated from origin B', nameKo: created.nameKo, summaryVi: created.summaryVi, summaryKo: created.summaryKo,
        attachAssetIds: [file.id], mediaOrder: [file.id] },
    });
    expect(changed.status(), await changed.text()).toBe(200);
    expect(await (await a.request.get(first + syntheticPath)).json()).toMatchObject({
      id: created.id, revision: created.revision + 1, nameVi: 'G1 updated from origin B',
    });
    const mediaPath = admin + '/catalog/media/' + file.id;
    const downloadA = await a.request.get(first + mediaPath);
    const downloadB = await b.request.get(other + mediaPath);
    expect(downloadA.status()).toBe(200);
    expect(downloadB.status()).toBe(200);
    expect(await downloadA.body()).toEqual(await downloadB.body());
    expect((await request.get(first + mediaPath)).status()).toBe(401);

    await signIn(c, other, 'g1-consultant@example.test', process.env.SUPEREZ_G1_CONSULTANT_PASSWORD!);
    expect((await c.request.get(other + draftPath)).status()).toBe(403);
    expect((await request.get(first + admin + '/catalog/accommodation/drafts/' + fixture + '/preview')).status()).toBe(401);
  } finally {
    await Promise.all([left.close(), right.close(), guest.close()]);
  }
});
