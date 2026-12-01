export const marketplacePath = '/marketplace';

export const marketplaceEnabled = import.meta.env?.VITE_MARKETPLACE_ENABLED === 'true';

export function marketplaceCategoryPath(id) {
  return `${marketplacePath}?category=${id === 'private-tours' ? 'tours' : encodeURIComponent(id)}`;
}

export const productDetailPath = slug => `${marketplacePath}/products/${encodeURIComponent(slug)}`;
