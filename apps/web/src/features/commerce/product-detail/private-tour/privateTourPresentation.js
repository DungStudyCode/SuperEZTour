export const labels = {
  packages: { ko: '투어 패키지', vi: 'Gói tour' },
  itinerary: { ko: '상세 일정', vi: 'Lịch trình chi tiết' },
  services: { ko: '여행 서비스', vi: 'Dịch vụ trong tour' },
  inclusions: { ko: '포함 · 불포함 · 추가 요금', vi: 'Bao gồm, không bao gồm và phụ thu' },
  policies: { ko: '이용 정책 및 FAQ', vi: 'Chính sách và FAQ' },
  reviews: { ko: '고객 후기', vi: 'Đánh giá khách hàng' },
  journal: { ko: '블로그', vi: 'Blog' },
  consultation: { ko: '맞춤 여행 상담', vi: 'Tư vấn chuyến đi riêng' },
};

export function localized(value, locale) {
  return value?.[locale] || '';
}

export function selectedPackage(product, selection) {
  const packages = product.privateTour?.packages ?? [];
  return packages.find(item => item.id === selection.packageId) ?? packages[0];
}

export function contentOf(product, kind) {
  return (product.content ?? []).filter(item => item.kind === kind);
}

export function articleHref(href) {
  if (typeof href !== 'string' || /[\s\\]/.test(href)) return null;
  if (/^\/(?!\/)[^?#]+/.test(href)) return href;
  try {
    const url = new URL(href);
    return url.protocol === 'https:' &&
      ['blog.naver.com', 'm.blog.naver.com'].includes(url.hostname) &&
      !url.username && !url.password && !url.port &&
      (/^\/[^/]+\/\d+\/?$/.test(url.pathname) ||
       (url.pathname === '/PostView.naver' && url.searchParams.has('blogId') &&
        /^\d+$/.test(url.searchParams.get('logNo') ?? ''))) ? url.href : null;
  } catch {
    return null;
  }
}

export function publishedJournal(product) {
  const articles = (product.journalArticles ?? []).flatMap(article => {
    const href = articleHref(article.href);
    const matches = article.productIds?.includes(product.id) ||
      article.destinationIds?.some(id => product.destinationIds?.includes(id));
    const localizedFields = [article.title, article.category, article.summary];
    return href && matches && article.publicationStatus === 'PUBLISHED' &&
      !article.isSampleEditorial && article.image?.url &&
      localizedFields.every(field => field?.ko && field?.vi) ? [{ ...article, href }] : [];
  });
  const featured = articles.find(article => article.isFeatured) ?? articles[0];
  return featured ? [featured, ...articles.filter(article => article.id !== featured.id)].slice(0, 3) : [];
}

export function verifiedReviews(product) {
  return (product.reviews ?? []).filter(review => review.verified === true &&
    review.publicationStatus === 'PUBLISHED' && review.body?.ko && review.body?.vi);
}
