import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = 'https://superez.site';
const browser = await chromium.launch({ channel: 'chrome', headless: false });
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(origin + '/admin/login', { waitUntil: 'domcontentloaded' });
  console.log('Sign in with an existing ADMIN in this Chrome window. Waiting up to five minutes.');
  const logout = page.getByRole('button', { name: 'Đăng xuất', exact: true });
  await logout.waitFor({ timeout: 300_000 });

  const cookie = (await context.cookies()).find(value => value.name === '__Secure-sez_admin');
  assert.ok(cookie, 'Admin cookie missing');
  assert.equal(cookie.domain, 'superez.site');
  assert.equal(cookie.path, '/api/v1/admin/');
  assert.equal(cookie.secure, true);
  assert.equal(cookie.httpOnly, true);
  assert.equal(cookie.sameSite, 'Strict');

  for (const path of ['leads', 'employees', 'notifications']) {
    const url = origin + '/admin/' + path;
    assert.equal((await page.goto(url, { waitUntil: 'domcontentloaded' }))?.status(), 200);
    await page.locator('#main-content').waitFor();
    assert.equal(page.url(), url);
    assert.equal((await page.reload({ waitUntil: 'domcontentloaded' }))?.status(), 200);
    await page.locator('#main-content').waitFor();
    assert.equal(page.url(), url);
  }

  const result = await page.evaluate(async () => {
    const request = (path, options) => fetch('/api/v1/admin' + path, options);
    const { role } = await (await request('/auth/me')).json();
    const csrf = (await request('/auth/logout', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
    })).status;
    const reads = [];
    for (const endpoint of ['/leads?limit=1', '/employees', '/notifications']) {
      reads.push((await request(endpoint)).status);
    }
    const client = new AbortController();
    const timeout = setTimeout(() => client.abort(), 12_000);
    try {
      const stream = await request('/notifications/stream', { signal: client.signal });
      const reader = stream.ok ? stream.body?.getReader() : undefined;
      const received = Boolean(reader && (await reader.read()).value?.length);
      await reader?.cancel();
      return { role, csrf, reads, sse: stream.status, type: stream.headers.get('content-type'), received };
    } finally {
      clearTimeout(timeout);
      client.abort();
    }
  });
  assert.equal(result.role, 'ADMIN');
  assert.equal(result.csrf, 403);
  assert.deepEqual(result.reads, [200, 200, 200]);
  assert.equal(result.sse, 200);
  assert.match(result.type, /^text\/event-stream/);
  assert.equal(result.received, true);

  const response = page.waitForResponse(candidate =>
    candidate.url().endsWith('/api/v1/admin/auth/logout') && candidate.request().method() === 'POST');
  await logout.click();
  assert.equal((await response).status(), 204);
  await page.waitForURL('**/admin/login');
  assert.equal(await page.evaluate(async () => (await fetch('/api/v1/admin/auth/me')).status), 401);
  console.log('PASS: apex login, secure cookie, CSRF, ADMIN, CRM, employees, Notifications, SSE, refresh and logout.');
} finally {
  await browser.close();
}
