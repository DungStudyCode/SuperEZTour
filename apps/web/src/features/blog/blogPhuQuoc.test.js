import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  BLOG_DESTINATION_CONFIGS,
  getBlogDestinationConfig,
  resolveDisplayCategories,
} from './blogDestinationConfig.js';
import { resolveBlogMedia } from './blogMedia.js';
import { PHU_QUOC_MEDIA_REGISTRY } from '../destinations/data/media/phu-quoc.media.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../../../..');
const PQ_JSON = path.join(ROOT, 'apps/api/data/blog/phu-quoc-articles.json');
const DN_JSON = path.join(ROOT, 'apps/api/data/blog/da-nang-articles.json');

const pqData = JSON.parse(fs.readFileSync(PQ_JSON, 'utf8'));
const dnData = JSON.parse(fs.readFileSync(DN_JSON, 'utf8'));

test('PQ-BLOG-01: 6 categories, 24 articles, 24 unique covers, zero Da Nang leaks', () => {
  assert.equal(pqData.destination, 'phu-quoc');
  assert.equal(pqData.preserveExistingCategories, true);
  assert.equal(pqData.categories.length, 6);
  assert.deepEqual(
    pqData.categories.map((c) => c.id),
    ['guide', 'places', 'islands', 'entertainment', 'food', 'stay'],
  );
  assert.equal(pqData.articles.length, 24);

  const covers = new Set();
  const slugs = new Set();
  for (const a of pqData.articles) {
    assert.equal(a.status, 'DRAFT', `Article must stay DRAFT: ${a.slug}`);
    assert.equal(a.publishedAt, null, `Article must have null publishedAt: ${a.slug}`);
    assert.deepEqual(a.destinationSlugs, ['phu-quoc']);
    assert.ok(!slugs.has(a.slug), `Duplicate slug: ${a.slug}`);
    slugs.add(a.slug);
    assert.ok(!covers.has(a.coverMediaId), `Duplicate cover: ${a.coverMediaId}`);
    covers.add(a.coverMediaId);
    assert.ok(a.title.vi && a.title.ko, `Missing KO/VI title: ${a.slug}`);
    assert.ok(a.excerpt.vi && a.excerpt.ko, `Missing KO/VI excerpt: ${a.slug}`);
    assert.ok(a.seo?.vi?.title && a.seo?.ko?.title, `Missing KO/VI SEO title: ${a.slug}`);
    assert.ok(a.sections.length >= 4, `Article too few sections: ${a.slug}`);
    for (const s of a.sources || []) {
      assert.match(s.url, /^https:\/\//);
    }

    const blob = JSON.stringify({ title: a.title, excerpt: a.excerpt, seo: a.seo, sections: a.sections });
    assert.doesNotMatch(blob, /Đà Nẵng|다낭|Bà Nà|Hội An|Cầu Rồng|Mỹ Khê|바나힐|호이안/i);
    assert.doesNotMatch(blob, /\b\d[\d.,]*\s*(?:₫|VND|원|KRW|\$|USD)\b/i);
  }
  assert.equal(covers.size, 24);
});

test('PQ-BLOG-02: Every cover and inline image resolves from Phu Quoc registry with zero cross-city fallback', () => {
  const entries = PHU_QUOC_MEDIA_REGISTRY.entries;
  for (const a of pqData.articles) {
    for (const key of [a.coverMediaId, ...(a.inlineMediaIds || [])]) {
      assert.ok(entries[key], `Missing registry key ${key} in ${a.slug}`);
      const resolved = resolveBlogMedia(key, 'phu-quoc');
      assert.ok(resolved.src.startsWith('/assets/destinations/phu-quoc/'), `Unexpected src for ${key}: ${resolved.src}`);
      assert.equal(resolved.isAiIllustration, Boolean(entries[key].aiArtwork));
    }
  }
  // Fallback in phu-quoc mode must NOT return a Da Nang image
  const unknown = resolveBlogMedia('nonexistent-media-key', 'phu-quoc');
  assert.ok(unknown.src.startsWith('/assets/destinations/phu-quoc/'));
});

test('PQ-BLOG-03: Shared destination config keeps Da Nang untouched and scopes Phu Quoc 6 categories & featured picks', () => {
  const dnCfg = getBlogDestinationConfig('da-nang');
  const pqCfg = getBlogDestinationConfig('phu-quoc');
  assert.equal(dnCfg.categories, null);
  assert.equal(dnCfg.heading.vi, 'Đà Nẵng qua từng câu chuyện');
  assert.equal(pqCfg.heading.vi, 'Câu chuyện đảo ngọc');
  assert.equal(pqCfg.heading.ko, '푸꾸옥 여행 이야기');
  assert.equal(pqCfg.itineraryPath, '/destinations/phu-quoc/itinerary');

  // Da Nang keeps its original API category list untouched
  const dnResolved = resolveDisplayCategories('da-nang', dnData.categories, dnData.articles);
  assert.equal(dnResolved.length, 8);

  // Phu Quoc resolves exact 6 categories with 4 articles each
  const pqResolved = resolveDisplayCategories('phu-quoc', dnData.categories, pqData.articles);
  assert.equal(pqResolved.length, 6);
  for (const cat of pqResolved) {
    assert.equal(cat.articleCount, 4, `Expected 4 articles in ${cat.id}`);
  }

  // Exact Editor's Picks / Featured Order 1..7 from WEB-PQ-BLOG-01 §07
  const featured = pqData.articles
    .filter((a) => a.featuredOrder !== null)
    .sort((a, b) => a.featuredOrder - b.featuredOrder);
  assert.deepEqual(
    featured.map((a) => a.slug),
    [
      'cam-nang-du-lich-phu-quoc-tu-a-den-z',
      'hon-thom-cap-treo-vuot-bien-aquatopia',
      'cano-kham-pha-3-dao-phu-quoc',
      'vinwonders-phu-quoc-cam-nang-gia-dinh',
      'grand-world-va-sunset-town-ve-dem',
      'nghi-duong-tuan-trang-mat-phu-quoc',
      'nhung-mon-an-dac-san-phu-quoc',
    ],
  );
  assert.ok(BLOG_DESTINATION_CONFIGS['phu-quoc'].serviceLabels['private-tours'].vi.includes('Phú Quốc'));
});
