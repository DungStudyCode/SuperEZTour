import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveOrderedGalleryItems, resolveVideoProvider } from './galleryOrder.js';
import { mediaUrl } from '../../../pages/Marketplace/marketplaceData.js';

const resolvePreviewMedia = (url) => (
  /^\/api\/v1\/admin\/catalog\/media\/[a-f0-9]{64}$/.test(url) ? url : mediaUrl(url)
);

const HASH_A = 'a'.repeat(64);
const HASH_B = 'b'.repeat(64);
const HASH_C = 'c'.repeat(64);
const HASH_COVER = 'f'.repeat(64);

test('preserves exact interleaved image/video order without grouping by kind', () => {
  const product = {
    cover: { url: `/api/v1/catalog/media/${HASH_COVER}`, alt: { ko: '커버', vi: 'Bìa' } },
    media: [
      { id: 'm1', kind: 'image', url: `/api/v1/catalog/media/${HASH_A}` },
      { id: 'v1', kind: 'video', url: 'https://vimeo.com/123456789' },
      { id: 'm2', kind: 'image', url: `/api/v1/catalog/media/${HASH_B}` },
      { id: 'v2', kind: 'video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
      { id: 'm3', kind: 'image', url: `/api/v1/catalog/media/${HASH_C}` },
    ],
  };

  const ordered = resolveOrderedGalleryItems(product, mediaUrl);
  assert.deepEqual(
    ordered.map((item) => `${item.kind}:${item.id}`),
    ['image:m1', 'video:v1', 'image:m2', 'video:v2', 'image:m3'],
  );
});

test('keeps cover independent of gallery ordering (never hoists cover to index 0)', () => {
  const product = {
    cover: { url: `/api/v1/catalog/media/${HASH_B}`, alt: { ko: '커버', vi: 'Bìa' } },
    media: [
      { id: 'v1', kind: 'video', url: 'https://vimeo.com/123456789' },
      { id: 'm1', kind: 'image', url: `/api/v1/catalog/media/${HASH_A}` },
      { id: 'm2-cover', kind: 'image', url: `/api/v1/catalog/media/${HASH_B}` },
    ],
  };

  const ordered = resolveOrderedGalleryItems(product, mediaUrl);
  assert.deepEqual(
    ordered.map((item) => item.id),
    ['v1', 'm1', 'm2-cover'],
  );
});

test('falls back to cover only when product.media has zero resolvable items', () => {
  const product = {
    cover: { url: `/api/v1/catalog/media/${HASH_COVER}`, alt: { ko: '커버', vi: 'Bìa' } },
    media: [],
  };

  const ordered = resolveOrderedGalleryItems(product, mediaUrl);
  assert.equal(ordered.length, 1);
  assert.equal(ordered[0].kind, 'image');
  assert.equal(ordered[0].url, `/api/v1/catalog/media/${HASH_COVER}`);
});

test('preserves relative mixed order after public URL filtering and matches Protected Preview parity', () => {
  const rawMedia = [
    { id: 'bad-http', kind: 'image', url: 'http://insecure.example/a.jpg' },
    { id: 'img-1', kind: 'image', url: `/api/v1/catalog/media/${HASH_A}` },
    { id: 'vid-1', kind: 'video', url: 'https://vimeo.com/987654321' },
    { id: 'admin-only', kind: 'image', url: `/api/v1/admin/catalog/media/${HASH_B}` },
    { id: 'img-2', kind: 'image', url: `/api/v1/catalog/media/${HASH_C}` },
  ];

  // Public PDP drops insecure and admin-only URLs while preserving relative order of valid items
  const publicItems = resolveOrderedGalleryItems({ media: rawMedia }, mediaUrl);
  assert.deepEqual(publicItems.map((i) => i.id), ['img-1', 'vid-1', 'img-2']);

  // Protected Preview resolves admin-only media while preserving exact same relative order
  const previewItems = resolveOrderedGalleryItems({ media: rawMedia }, resolvePreviewMedia);
  assert.deepEqual(previewItems.map((i) => i.id), ['img-1', 'vid-1', 'admin-only', 'img-2']);
});

test('resolveVideoProvider detects YouTube, Vimeo, and direct video URLs', () => {
  assert.deepEqual(resolveVideoProvider('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), {
    provider: 'youtube',
    id: 'dQw4w9WgXcQ',
  });
  assert.deepEqual(resolveVideoProvider('https://vimeo.com/123456789'), {
    provider: 'vimeo',
    id: '123456789',
  });
  assert.deepEqual(resolveVideoProvider('/api/v1/catalog/media/' + HASH_A), {
    provider: 'direct',
    id: null,
  });
});
