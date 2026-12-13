// Only applies to discovery and new selections. Saved trips retain their snapshots.
export const customerCategoryVisible = id => id !== 'private-transport';

export const customerProductVisible = item =>
  customerCategoryVisible(item.categoryId) && item.subtype !== 'AIRPORT_TRANSFER';

export function requireSelectableProduct(product) {
  if (!customerProductVisible(product)) throw new Error('PRODUCT_UNAVAILABLE');
}

export async function customerListing(path, read) {
  const query = new URLSearchParams(path.split('?')[1]);
  const page = Number(query.get('page') || 1);
  const limit = Number(query.get('limit') || 20);
  const offset = (page - 1) * limit;
  const items = [];
  if (!customerCategoryVisible(query.get('category'))) return { items, page, limit, hasMore: false };
  // Repack pages after filtering so a hidden item never leaves a hole or a phantom next page.
  query.set('limit', '50');
  for (let sourcePage = 1; sourcePage <= 9999; sourcePage++) {
    query.set('page', String(sourcePage));
    const batch = await read('/products?' + query);
    items.push(...batch.items.filter(customerProductVisible));
    if (!batch.hasMore || !batch.items.length || items.length > offset + limit) break;
  }
  return { items: items.slice(offset, offset + limit), page, limit, hasMore: items.length > offset + limit };
}
