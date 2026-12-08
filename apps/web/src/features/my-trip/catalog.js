import { catalogPaths, readCatalog } from '../../pages/Marketplace/catalogClient';

export async function checkProduct(slug, productId, destinationId, signal) {
  const product = await readCatalog(catalogPaths.detail(slug), signal);
  if (product.id !== productId || !Number.isInteger(product.revision) || product.illustrative
    || !['open', 'inquiry'].includes(product.salesStatus)
    || !product.destinationIds?.includes(destinationId)) {
    throw Object.assign(new Error('Product unavailable'), { status: 422 });
  }
  return product;
}

export function createItem(product, destinationId, configuration = { kind: product.categoryId }) {
  const now = new Date().toISOString();
  return { id: crypto.randomUUID(), productId: product.id, categoryId: product.categoryId, destinationId,
    configuration, quantity: 1, observedProductRevision: product.revision,
    displaySnapshot: { slug: product.slug, name: product.name, coverUrl: null }, createdAt: now, updatedAt: now };
}

export async function refreshItem(item, signal) {
  try {
    const product = await checkProduct(item.displaySnapshot.slug, item.productId, item.destinationId, signal);
    if (product.categoryId !== item.categoryId || product.revision !== item.observedProductRevision) return { state: 'NEEDS_REVIEW' };
    if (item.categoryId !== 'private-tours') return { state: 'QUOTE_REQUIRED' };
    const { departureDate, adults, childAges, packageId, surchargeIds, largeGroup } = item.configuration;
    if (!departureDate || !Number.isInteger(adults) || !Array.isArray(childAges)) return { state: 'INCOMPLETE' };
    const response = await fetch('/api/v1/catalog/products/' + encodeURIComponent(product.slug) + '/pricing/estimate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
      body: JSON.stringify({ departureDate, adults, childAges, packageId, surchargeIds }),
    });
    if (response.status === 422 && largeGroup) return { state: 'NEEDS_REVIEW' };
    if (!response.ok) return { state: response.status === 409 || response.status === 422 ? 'NEEDS_REVIEW' : 'UNVERIFIED' };
    const data = await response.json();
    if (data.total == null) return { state: 'QUOTE_REQUIRED' };
    if (!Number.isFinite(data.total) || data.total <= 0 || !['KRW', 'VND', 'USD'].includes(data.currency)
      || !Number.isInteger(data.revision)) return { state: 'UNVERIFIED' };
    return { state: 'VALID', money: { amount: data.total, currency: data.currency }, pricingRevision: data.revision };
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return { state: [404, 422].includes(error.status) ? 'UNAVAILABLE' : 'UNVERIFIED' };
  }
}
