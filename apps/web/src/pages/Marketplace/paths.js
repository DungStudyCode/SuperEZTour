export const marketplacePath = '/marketplace';

export function marketplaceCategoryPath(id) {
  return `${marketplacePath}?category=${id === 'private-tours' ? 'tours' : encodeURIComponent(id)}`;
}

export const productDetailPath = slug => `${marketplacePath}/products/${encodeURIComponent(slug)}`;
