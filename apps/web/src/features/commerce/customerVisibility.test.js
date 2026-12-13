import test from 'node:test';
import assert from 'node:assert/strict';
import { customerListing, customerProductVisible, requireSelectableProduct } from './customerVisibility.js';
import { saveItemToActiveTrip } from '../my-trip/store.js';

test('private transport is unavailable for new selections while saved items stay intact', () => {
  const saved = Object.freeze({ categoryId: 'private-transport', id: 'saved' });
  assert.throws(() => requireSelectableProduct(saved), /PRODUCT_UNAVAILABLE/);
  assert.throws(() => saveItemToActiveTrip(saved, 'trip'), /PRODUCT_UNAVAILABLE/);
  assert.equal(customerProductVisible({ subtype: 'AIRPORT_TRANSFER' }), false);
  for (const categoryId of ['private-tours', 'local-guides', 'accommodation']) {
    assert.doesNotThrow(() => requireSelectableProduct({ categoryId }));
  }
});

test('public pagination preserves order across source pages and skips hidden products', async () => {
  const data = Array.from({ length: 60 }, (_, id) => ({
    id, categoryId: id % 5 === 0 ? 'private-transport' : 'private-tours',
  }));
  const read = async path => {
    const query = new URLSearchParams(path.split('?')[1]);
    assert.equal(query.get('destination'), 'da-nang');
    const start = (Number(query.get('page')) - 1) * 50;
    return { items: data.slice(start, start + 50), hasMore: start + 50 < data.length };
  };
  const result = [];
  for (let page = 1; page <= 6; page++) {
    const batch = await customerListing('/products?destination=da-nang&limit=8&page=' + page, read);
    assert.equal(batch.items.length, 8);
    assert.equal(batch.hasMore, page < 6);
    result.push(...batch.items);
  }
  assert.deepEqual(result, data.filter(item => item.id % 5 !== 0));
});
