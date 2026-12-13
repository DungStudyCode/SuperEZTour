import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buildApp } from '../../src/app.ts';
import { loadConfig } from '../../src/config/env.ts';
import { createPool } from '../../src/database/pool.ts';
import { migrate } from '../../src/database/migrate.ts';
import { bootstrap } from '../../src/modules/admin/bootstrap.ts';
import { importBlogPackage, type ImportBlogPackagePayload } from '../../src/modules/blog/importer.ts';

const origin = 'http://127.0.0.1:4302';
const adminKey = randomBytes(32).toString('hex');
const pkg = JSON.parse(
  readFileSync(new URL('../../data/blog/da-nang-articles.json', import.meta.url), 'utf8'),
) as ImportBlogPackagePayload;

function readCookie(headers: Record<string, unknown>, name: string) {
  const val = headers['set-cookie'];
  const list = Array.isArray(val) ? val : [val];
  const found = list.find((c) => typeof c === 'string' && c.startsWith(`${name}=`));
  assert.ok(found, `Missing Set-Cookie ${name}`);
  return String(found).split(';')[0];
}

test(
  'WEB-UX-26 Blog API: migration 036, idempotent 24-article import, public DRAFT fail-closed, RBAC, concurrency, preview, publish/archive & XSS',
  { timeout: 60000, skip: !process.env.BLOG_TEST_DATABASE_URL },
  async (t) => {
    const config = loadConfig(
      {
        NODE_ENV: 'test',
        DATABASE_URL: process.env.BLOG_TEST_DATABASE_URL,
        MIGRATION_DATABASE_URL: process.env.BLOG_TEST_DATABASE_URL,
        DATABASE_SSL: 'false',
        CATALOG_ENABLED: 'true',
        ADMIN_ENABLED: 'true',
        ADMIN_ORIGIN: origin,
        ADMIN_SECURITY_KEY: adminKey,
        LEAD_INTAKE_ENABLED: 'false',
      },
      false,
    );

    const pool = createPool(config, () => {});
    const app = await buildApp(config, { pool });
    t.after(async () => {
      await app.close();
      await pool.end();
    });

    // 1. Apply full migration chain 001..036
    await migrate(pool);

    // 2. Bootstrap synthetic admin
    const adminEmail = 'blog.admin@test.local';
    const adminPass = 'Synthetic Blog Admin Pass 2026!';
    await bootstrap(pool, adminEmail, 'Blog Admin', adminPass);

    // 3. Idempotent import of all 24 articles + 8 categories
    const firstImport = await importBlogPackage(pool, pkg, null);
    assert.equal(firstImport.categoriesUpserted, 8);
    assert.equal(firstImport.articlesInserted, 24);
    assert.equal(firstImport.articlesUpdated, 0);

    // Second run must be 100% idempotent (0 new inserts, 24 updates, still 24 rows)
    const secondImport = await importBlogPackage(pool, pkg, null);
    assert.equal(secondImport.articlesInserted, 0);
    assert.equal(secondImport.articlesUpdated, 24);
    const totalRes = await pool.query<{ c: number }>('SELECT count(*)::int AS c FROM superez_blog.articles');
    assert.equal(totalRes.rows[0].c, 24);

    // 4. Public API MUST return 0 articles & 404 while all 24 are DRAFT (fail-closed!)
    const pubListEmpty = await app.inject({ method: 'GET', url: '/api/v1/blog/articles?destination=da-nang' });
    assert.equal(pubListEmpty.statusCode, 200);
    assert.equal(pubListEmpty.json().total, 0);
    assert.deepEqual(pubListEmpty.json().items, []);

    const pubDetailDraft = await app.inject({ method: 'GET', url: '/api/v1/blog/articles/lan-dau-den-da-nang' });
    assert.equal(pubDetailDraft.statusCode, 404);

    // 5. Anonymous access to Admin Blog CMS MUST be rejected (401)
    const anonAdmin = await app.inject({ method: 'GET', url: '/api/v1/admin/blog/articles' });
    assert.equal(anonAdmin.statusCode, 401);

    // 6. Authenticate Admin session + CSRF
    const csrfInit = await app.inject({ method: 'GET', url: '/api/v1/admin/auth/csrf' });
    const loginCookie = readCookie(csrfInit.headers, 'sez_admin_local_login');
    const loginCsrf = csrfInit.json().csrfToken as string;
    const loginRes = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/auth/login',
      headers: { cookie: loginCookie, 'x-csrf-token': loginCsrf, 'content-type': 'application/json', origin },
      payload: { email: adminEmail, password: adminPass },
    });
    assert.equal(loginRes.statusCode, 200, loginRes.body);
    const sessionCookie = readCookie(loginRes.headers, 'sez_admin_local');
    const csrfRes = await app.inject({
      method: 'GET',
      url: '/api/v1/admin/auth/csrf',
      headers: { cookie: sessionCookie },
    });
    const csrf = csrfRes.json().csrfToken as string;

    const adminHeaders = {
      cookie: sessionCookie,
      'x-csrf-token': csrf,
      'content-type': 'application/json',
      origin,
    };

    // 7. Admin list returns all 24 DRAFT articles
    const adminList = await app.inject({
      method: 'GET',
      url: '/api/v1/admin/blog/articles?destination=da-nang&limit=30',
      headers: { cookie: sessionCookie },
    });
    assert.equal(adminList.statusCode, 200);
    assert.equal(adminList.json().total, 24);

    // 8. Admin Draft Preview returns DRAFT article with noindex header
    const firstId = adminList.json().items[0].id as string;
    const previewRes = await app.inject({
      method: 'GET',
      url: `/api/v1/admin/blog/articles/${firstId}/preview`,
      headers: { cookie: sessionCookie },
    });
    assert.equal(previewRes.statusCode, 200);
    assert.equal(previewRes.headers['x-robots-tag'], 'noindex, nofollow');
    assert.equal(previewRes.json().article.status, 'DRAFT');

    // 9. Create custom article outside package with XSS payload -> sanitized, saved as DRAFT
    const createRes = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/blog/articles',
      headers: adminHeaders,
      payload: {
        slug: 'custom-editorial-test',
        author: 'Editorial Desk',
        destinationSlugs: ['da-nang'],
        categoryIds: ['guide'],
        coverMediaId: 'journal-coast',
        relatedServiceCategory: 'private-tours',
        sources: [{ name: 'Official', url: 'https://vietnam.travel/da-nang' }],
        translations: {
          ko: {
            title: '테스트 <script>alert(1)</script> 기사',
            excerpt: '요약 문장입니다.',
            sections: [{ id: 'section-1', heading: '소개', paragraphs: ['본문 <img src=x onerror=alert(1)> 내용'] }],
          },
          vi: {
            title: 'Bài kiểm thử <script>xss()</script>',
            excerpt: 'Tóm tắt hợp lệ.',
            sections: [{ id: 'section-1', heading: 'Mở đầu', paragraphs: ['Nội dung sạch hợp lệ.'] }],
          },
        },
      },
    });
    assert.equal(createRes.statusCode, 201, createRes.body);
    const created = createRes.json().article;
    assert.equal(created.status, 'DRAFT');
    assert.equal(created.publishedAt, null);
    assert.equal(created.title.ko, '테스트 기사');
    assert.equal(created.title.vi, 'Bài kiểm thử');
    assert.equal(created.sections.ko[0].paragraphs[0], '본문 내용');

    // 10. Duplicate slug MUST return 409 DUPLICATE_SLUG
    const dupRes = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/blog/articles',
      headers: adminHeaders,
      payload: {
        slug: 'custom-editorial-test',
        destinationSlugs: ['da-nang'],
        categoryIds: ['guide'],
        translations: {
          ko: { title: '중복', excerpt: '중복', sections: [] },
          vi: { title: 'Trùng', excerpt: 'Trùng', sections: [] },
        },
      },
    });
    assert.equal(dupRes.statusCode, 409);

    // 11. Re-running package import MUST NOT overwrite or delete custom article!
    await importBlogPackage(pool, pkg, null);
    const afterReimport = await pool.query<{ c: number }>('SELECT count(*)::int AS c FROM superez_blog.articles');
    assert.equal(afterReimport.rows[0].c, 25);

    // 12. Optimistic concurrency: stale revision MUST return 409 STALE_REVISION
    const editOk = await app.inject({
      method: 'PATCH',
      url: `/api/v1/admin/blog/articles/${created.id}`,
      headers: adminHeaders,
      payload: {
        revision: 1,
        slug: 'custom-editorial-test',
        destinationSlugs: ['da-nang'],
        categoryIds: ['guide'],
        coverMediaId: 'journal-coast',
        relatedServiceCategory: 'private-tours',
        translations: {
          ko: {
            title: '수정된 기사',
            excerpt: '요약 문장입니다.',
            sections: [{ id: 'section-1', heading: '소개', paragraphs: ['업데이트된 본문'] }],
          },
          vi: {
            title: 'Bài kiểm thử đã cập nhật',
            excerpt: 'Tóm tắt hợp lệ.',
            sections: [{ id: 'section-1', heading: 'Mở đầu', paragraphs: ['Nội dung đã cập nhật.'] }],
          },
        },
      },
    });
    assert.equal(editOk.statusCode, 200, editOk.body);
    assert.equal(editOk.json().article.revision, 2);

    const editStale = await app.inject({
      method: 'PATCH',
      url: `/api/v1/admin/blog/articles/${created.id}`,
      headers: adminHeaders,
      payload: {
        revision: 1,
        slug: 'custom-editorial-test',
        destinationSlugs: ['da-nang'],
        categoryIds: ['guide'],
        translations: {
          ko: { title: '충돌', excerpt: '충돌', sections: [] },
          vi: { title: 'Xung đột', excerpt: 'Xung đột', sections: [] },
        },
      },
    });
    assert.equal(editStale.statusCode, 409);

    // 13. Publish -> becomes visible on Public API with real publishedAt; Archive -> hidden again
    const pubRes = await app.inject({
      method: 'POST',
      url: `/api/v1/admin/blog/articles/${created.id}/publish`,
      headers: adminHeaders,
      payload: { revision: 2 },
    });
    assert.equal(pubRes.statusCode, 200, pubRes.body);
    assert.equal(pubRes.json().article.status, 'PUBLISHED');
    assert.ok(pubRes.json().article.publishedAt);

    const publicNow = await app.inject({ method: 'GET', url: '/api/v1/blog/articles/custom-editorial-test' });
    assert.equal(publicNow.statusCode, 200);
    assert.equal(publicNow.json().article.slug, 'custom-editorial-test');

    const archRes = await app.inject({
      method: 'POST',
      url: `/api/v1/admin/blog/articles/${created.id}/archive`,
      headers: adminHeaders,
      payload: { revision: 3 },
    });
    assert.equal(archRes.statusCode, 200);
    assert.equal(archRes.json().article.status, 'ARCHIVED');

    const publicAfterArch = await app.inject({ method: 'GET', url: '/api/v1/blog/articles/custom-editorial-test' });
    assert.equal(publicAfterArch.statusCode, 404);
  },
);
