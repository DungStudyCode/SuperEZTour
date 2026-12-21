import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PHU_QUOC_MEDIA_BASE_PATH,
  PHU_QUOC_MEDIA_REGISTRY,
  getPhuQuocMedia,
  getPhuQuocMediaSrc,
  listPhuQuocMediaByCategory,
} from './phu-quoc.media.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_ROOT = path.resolve(__dirname, '../../../../../public');
const PHU_QUOC_ASSET_DIR = path.join(PUBLIC_ROOT, 'assets/destinations/phu-quoc');

test('Phu Quoc static asset directory is flat with semantic WebP filenames (WEB-ASSET-01)', () => {
  const entries = fs.readdirSync(PHU_QUOC_ASSET_DIR, { withFileTypes: true });
  const subdirs = entries.filter((e) => e.isDirectory()).map((e) => e.name);
  assert.deepEqual(subdirs, [], `Expected zero subfolders inside phu-quoc/, found: ${subdirs.join(', ')}`);

  const filesOnDisk = entries
    .filter((e) => e.isFile())
    .map((e) => e.name)
    .sort();

  for (const name of filesOnDisk) {
    assert.match(name, /^phu-quoc-[a-z0-9-]+\.webp$/, `Filename violates semantic standard: ${name}`);
  }

  const registeredFiles = Object.values(PHU_QUOC_MEDIA_REGISTRY.entries)
    .flatMap((item) => {
      const files = [item.src.replace(PHU_QUOC_MEDIA_BASE_PATH, '')];
      if (item.variants) {
        for (const variantUrl of Object.values(item.variants)) {
          files.push(variantUrl.replace(PHU_QUOC_MEDIA_BASE_PATH, ''));
        }
      }
      return files;
    })
    .sort();

  assert.deepEqual(
    filesOnDisk,
    registeredFiles,
    'Disk files and PHU_QUOC_MEDIA_REGISTRY canonical + variant entries must match 1-to-1'
  );
});

test('every Phu Quoc media registry entry resolves to existing files with KO/VI alt and honest provenance', () => {
  const items = Object.values(PHU_QUOC_MEDIA_REGISTRY.entries);
  assert.ok(items.length >= 33, `Expected at least 33 registered Phu Quoc assets (SC01 PA5 + Flight Sequence + SC02–SC06), got ${items.length}`);

  for (const item of items) {
    assert.ok(item.src.startsWith(PHU_QUOC_MEDIA_BASE_PATH), `Unexpected path prefix: ${item.src}`);
    assert.ok(item.alt.ko.length > 0, `Missing KO alt text for ${item.id}`);
    assert.ok(item.alt.vi.length > 0, `Missing VI alt text for ${item.id}`);
    assert.ok(item.credit && item.credit.author, `Missing provenance/credit for ${item.id}`);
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

test('getPhuQuocMedia supports non-mutating overrides and category queries', () => {
  const original = getPhuQuocMedia('living-beach-panorama');
  const overridden = getPhuQuocMedia('living-beach-panorama', {
    objectPosition: '50% 45%',
  });
  assert.equal(overridden.src, getPhuQuocMediaSrc('living-beach-panorama'));
  assert.equal(overridden.objectPosition, '50% 45%');
  assert.equal(original.objectPosition, undefined);
  const livingAssets = listPhuQuocMediaByCategory('living');
  assert.equal(livingAssets.length, 7, 'SC01 Living Island registers 7 canonical assets (beach, canonical island panorama, cutout, ridge mask, 3 palms — zero retired multi-frame flight images)');
  const flightAssets = livingAssets.filter((a) => a.id.startsWith('living-flight-'));
  assert.equal(flightAssets.length, 0, 'Retired multi-frame flight intermediate images must be removed');
  const cutout = getPhuQuocMedia('living-island-cutout');
  assert.ok(cutout && cutout.variants?.[768] && cutout.variants?.[1280], 'Canonical island cutout must provide 768w and 1280w responsive variants');
  assert.equal(listPhuQuocMediaByCategory('arrival').length, 0, 'Retired aviation arrival assets must be removed');
  const postcards = listPhuQuocMediaByCategory('postcard');
  assert.equal(postcards.length, 4);
  for (const card of postcards) {
    assert.equal(card.aiArtwork, false, `SC02 postcard ${card.id} uses authentic CC BY-SA 4.0 field photography`);
    assert.match(card.credit?.license || '', /CC BY-SA 4\.0/);
  }
  const postcardDetails = listPhuQuocMediaByCategory('postcard-detail');
  assert.equal(postcardDetails.length, 5, 'SC02 postcard detail supporting photography registers 5 authentic open-licensed Phu Quoc photos');
  for (const photo of postcardDetails) {
    assert.equal(photo.aiArtwork, false, `SC02 detail photo ${photo.id} uses authentic open-licensed field photography`);
    assert.match(photo.credit?.license || '', /CC BY-SA 4\.0|CC0/);
    assert.ok(photo.variants && photo.variants[768] && photo.variants[1280], `SC02 detail photo ${photo.id} must provide 768w and 1280w responsive variants`);
  }
  const climatePhotos = listPhuQuocMediaByCategory('climate');
  assert.equal(climatePhotos.length, 2);
  for (const photo of climatePhotos) {
    assert.equal(photo.aiArtwork, false, `SC03 climate photo ${photo.id} uses authentic open-licensed photography`);
  }
  const underwaterAssets = listPhuQuocMediaByCategory('underwater');
  assert.equal(underwaterAssets.length, 8, 'SC04 Into the Blue registers 8 cohesive underwater layers (including matched degraded coral comparison & macro coral detail)');
  for (const layer of underwaterAssets) {
    assert.equal(layer.aiArtwork, true, `SC04 illustrative underwater concept ${layer.id} is transparently flagged aiArtwork: true`);
  }
  const wonderAssets = listPhuQuocMediaByCategory('wonders');
  assert.equal(wonderAssets.length, 4, 'SC05 Island Wonders registers 4 cohesive expedition landscape assets (plus authentic CC BY-SA 4.0 Bai Sao reused from registry)');
  for (const asset of wonderAssets) {
    assert.equal(asset.aiArtwork, true, `SC05 editorial artwork ${asset.id} is transparently flagged aiArtwork: true`);
    assert.ok(asset.variants && asset.variants[768] && asset.variants[1280], `SC05 asset ${asset.id} must provide 768w and 1280w responsive variants`);
  }
  const culinaryAssets = listPhuQuocMediaByCategory('culinary');
  assert.equal(culinaryAssets.length, 5, 'SC06 Taste of the Island registers 5 culinary editorial visuals (plus authentic CC BY-SA 4.0 fishing harbor reused from registry)');
  for (const asset of culinaryAssets) {
    assert.equal(asset.aiArtwork, true, `SC06 editorial culinary artwork ${asset.id} is transparently flagged aiArtwork: true`);
    assert.ok(asset.variants && asset.variants[768] && asset.variants[1280], `SC06 asset ${asset.id} must provide 768w and 1280w responsive variants`);
  }
});
