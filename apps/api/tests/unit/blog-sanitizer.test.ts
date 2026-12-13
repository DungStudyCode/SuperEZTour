import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  computeReadingMinutes,
  isSafeExternalHttpsUrl,
  isSafeMediaIdentifier,
  isSafeVideoEmbedUrl,
  sanitizePlainText,
  sanitizeSections,
  sanitizeSlug,
  sanitizeSources,
} from '../../src/modules/blog/sanitizer.ts';

const packagePath = new URL('../../data/blog/da-nang-articles.json', import.meta.url);
const pkg = JSON.parse(readFileSync(packagePath, 'utf8'));

test('da-nang-articles.json satisfies WEB-UX-26 content, bilingual, media, source, and draft invariants', () => {
  assert.equal(pkg.categories.length, 8);
  assert.equal(pkg.articles.length, 24);

  const slugs = new Set<string>();
  const catIds = new Set<string>(pkg.categories.map((c: { id: string }) => c.id));
  assert.equal(catIds.size, 8);

  for (const cat of pkg.categories) {
    assert.ok(cat.name?.ko?.trim().length > 0, `Missing KO name for category ${cat.id}`);
    assert.ok(cat.name?.vi?.trim().length > 0, `Missing VI name for category ${cat.id}`);
    assert.ok(isSafeMediaIdentifier(cat.coverMediaId), `Invalid coverMediaId for category ${cat.id}`);
  }

  for (const a of pkg.articles) {
    assert.equal(a.status, 'DRAFT', `Article ${a.slug} must remain DRAFT`);
    assert.equal(a.publishedAt, null, `Article ${a.slug} must have publishedAt = null`);
    assert.ok(!slugs.has(a.slug), `Duplicate slug: ${a.slug}`);
    slugs.add(sanitizeSlug(a.slug));
    assert.ok(catIds.has(a.categoryId), `Unknown categoryId ${a.categoryId} on ${a.slug}`);
    assert.ok(a.title?.ko?.trim().length > 0, `Missing KO title on ${a.slug}`);
    assert.ok(a.title?.vi?.trim().length > 0, `Missing VI title on ${a.slug}`);
    assert.ok(a.excerpt?.ko?.trim().length > 0, `Missing KO excerpt on ${a.slug}`);
    assert.ok(a.excerpt?.vi?.trim().length > 0, `Missing VI excerpt on ${a.slug}`);
    assert.ok(Array.isArray(a.sections) && a.sections.length > 0, `Missing sections on ${a.slug}`);
    assert.ok(isSafeMediaIdentifier(a.coverMediaId), `Invalid coverMediaId on ${a.slug}`);
    for (const m of a.inlineMediaIds ?? []) {
      assert.ok(isSafeMediaIdentifier(m), `Invalid inlineMediaId ${m} on ${a.slug}`);
    }
    for (const src of a.sources ?? []) {
      assert.ok(isSafeExternalHttpsUrl(src.url), `Invalid source URL ${src.url} on ${a.slug}`);
    }
  }
  assert.equal(slugs.size, 24);
});

test('blog sanitizer strips XSS scripts/tags and rejects unsafe URLs', () => {
  const cleaned = sanitizePlainText('Hello <script>alert(1)</script><img src=x onerror=alert(2)> Đà Nẵng', 200);
  assert.equal(cleaned, 'Hello Đà Nẵng');

  assert.equal(isSafeExternalHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalHttpsUrl('http://example.com'), false);
  assert.equal(isSafeExternalHttpsUrl('https://localhost/admin'), false);
  assert.equal(isSafeExternalHttpsUrl('https://vietnam.travel/place-to-go/da-nang'), true);

  assert.equal(isSafeVideoEmbedUrl('https://www.youtube.com/embed/abc123'), true);
  assert.equal(isSafeVideoEmbedUrl('https://evil.example.com/embed/abc'), false);

  assert.throws(() => sanitizeSources([{ name: 'Bad', url: 'javascript:alert(1)' }]));

  const sections = sanitizeSections([
    {
      id: 'section-1',
      heading: '<b>Heading</b><script>bad()</script>',
      paragraphs: ['Đoạn văn hợp lệ <script>evil()</script> về Đà Nẵng.'],
    },
  ]);
  assert.equal(sections[0].heading, 'Heading');
  assert.equal(sections[0].paragraphs[0], 'Đoạn văn hợp lệ về Đà Nẵng.');
  assert.equal(computeReadingMinutes(sections, 'vi'), 1);
  assert.equal(computeReadingMinutes(sections, 'ko'), 1);
});
