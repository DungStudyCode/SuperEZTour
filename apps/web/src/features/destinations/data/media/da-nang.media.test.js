import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  DA_NANG_MEDIA_BASE_PATH,
  DA_NANG_MEDIA_REGISTRY,
  getDaNangMedia,
  getDaNangMediaSrc,
  listDaNangMediaByCategory,
} from './da-nang.media.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_ROOT = path.resolve(__dirname, '../../../../../public');
const DA_NANG_ASSET_DIR = path.join(PUBLIC_ROOT, 'assets/destinations/da-nang');

test('Da Nang static asset directory is completely flat with semantic WebP filenames', () => {
  const entries = fs.readdirSync(DA_NANG_ASSET_DIR, { withFileTypes: true });
  const subdirs = entries.filter((e) => e.isDirectory()).map((e) => e.name);
  assert.deepEqual(subdirs, [], `Expected zero subfolders inside da-nang/, found: ${subdirs.join(', ')}`);

  const filesOnDisk = entries
    .filter((e) => e.isFile())
    .map((e) => e.name)
    .sort();

  for (const name of filesOnDisk) {
    assert.match(name, /^da-nang-[a-z0-9-]+\.webp$/, `Filename violates semantic standard: ${name}`);
  }

  const registeredFiles = Object.values(DA_NANG_MEDIA_REGISTRY.entries)
    .flatMap((item) => {
      const files = [item.src.replace(DA_NANG_MEDIA_BASE_PATH, '')];
      if (item.variants) {
        for (const variantUrl of Object.values(item.variants)) {
          files.push(variantUrl.replace(DA_NANG_MEDIA_BASE_PATH, ''));
        }
      }
      return files;
    })
    .sort();

  assert.deepEqual(
    filesOnDisk,
    registeredFiles,
    'Disk files and DA_NANG_MEDIA_REGISTRY canonical + variant entries must match 1-to-1'
  );
});

test('every Da Nang media registry entry resolves to an existing file with KO/VI alt text', () => {
  const items = Object.values(DA_NANG_MEDIA_REGISTRY.entries);
  assert.ok(items.length >= 58, `Expected at least 58 registered Da Nang assets, got ${items.length}`);

  for (const item of items) {
    assert.ok(item.src.startsWith(DA_NANG_MEDIA_BASE_PATH), `Unexpected path prefix: ${item.src}`);
    assert.ok(item.alt.ko.length > 0, `Missing KO alt text for ${item.id}`);
    assert.ok(item.alt.vi.length > 0, `Missing VI alt text for ${item.id}`);
    const fullPath = path.join(PUBLIC_ROOT, item.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(fullPath), `Registered asset missing on disk: ${item.src}`);
    if (item.variants) {
      for (const variantUrl of Object.values(item.variants)) {
        const variantPath = path.join(PUBLIC_ROOT, variantUrl.replace(/^\//, ''));
        assert.ok(fs.existsSync(variantPath), `Registered variant missing on disk: ${variantUrl}`);
      }
    }
  }
});

test('getDaNangMedia supports presentation overrides without mutating registry', () => {
  const original = getDaNangMedia('beach-my-khe-cover');
  const overridden = getDaNangMedia('beach-my-khe-cover', {
    objectPosition: '70% 40%',
    aspectRatio: '16 / 9',
  });
  assert.equal(overridden.src, getDaNangMediaSrc('beach-my-khe-cover'));
  assert.equal(overridden.objectPosition, '70% 40%');
  assert.equal(overridden.aspectRatio, '16 / 9');
  assert.equal(original.objectPosition, undefined);
  assert.ok(listDaNangMediaByCategory('mountain').length >= 5);
});
