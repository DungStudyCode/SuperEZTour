// Display groups only. Catalog IDs remain authoritative for configuration and storage.
export const marketCategories = [
  ['private-tours', 'Tour riêng', '프라이빗 투어', true],
  ['golf', 'Golf', '골프', true],
  ['daily-tours', 'Daily Tour', '데이 투어', true],
  ['honeymoon', 'Honeymoon theo gói', '허니문 패키지', true],
  ['attraction-tickets', 'Vé tham quan', '관광지 입장권', true],
  ['cruises', 'Du thuyền', '크루즈', true],
  ['accommodation', 'Lưu trú', '숙소', false],
  ['private-transport', 'Xe', '차량', false],
  ['spa-wellness', 'Spa', '스파', false],
  ['local-guides', 'Hướng dẫn viên', '가이드', false],
].map(([id, vi, ko, priced], index) => ({id, name:{vi, ko}, priced, order:(index+1)*10}));

export function marketCategory(product) {
  const id = product?.categoryId ?? product?.category;
  const slug = product?.slug ?? product?.displaySnapshot?.slug ?? '';
  if (id === 'private-tours' || id === 'experiences') {
    if (product.styles?.includes('honeymoon') || /(^|-)honeymoon(-|$)/i.test(slug)) return 'honeymoon';
    if (['day','half-day'].includes(product.serviceFormat) || product.subtype === 'DAILY_TOUR' ||
        /(^|-)(day|daily)-tour(-|$)/i.test(slug)) return 'daily-tours';
  }
  return id;
}

export function pricedCategory(id) {
  return marketCategories.some(c => c.id === id && c.priced);
}

export function marketPrice(product) {
  if (!pricedCategory(marketCategory(product)) || product.illustrative || product.isIllustrative ||
      ['closed','paused'].includes(product.salesStatus)) return null;
  const price = product.catalogPrice ?? product.price ?? {
    amount:product.priceAmount, currency:product.priceCurrency, mode:product.priceMode, unit:product.priceUnit,
  };
  return ['fixed','starting'].includes(price.mode) && Number.isSafeInteger(price.amount) &&
    price.amount > 0 && ['VND','KRW','USD'].includes(price.currency) ? price : null;
}

export function priceFallback(product, locale) {
  if (!pricedCategory(marketCategory(product))) return locale === 'ko' ? '상담 전용' : 'Chỉ tư vấn';
  return locale === 'ko' ? '요금 문의' : 'Liên hệ báo giá';
}

export function tripMoney(product, item) {
  const price = marketPrice(product);
  if (!price || price.mode !== 'fixed') return null;
  const config = item.configuration;
  let count;
  if (price.unit === 'ticket' && product.categoryId === 'attraction-tickets') count = item.quantity;
  if (price.unit === 'person-round' && product.categoryId === 'golf' && !config.addOnIds?.length) count = config.players;
  if (price.unit === 'person' && marketCategory(product) === 'daily-tours' && !config.childAges?.length) count = config.adults;
  if (price.unit === 'person-cruise' && product.categoryId === 'cruises' && config.occupancy?.length &&
      config.occupancy.length === config.cabinCount && config.occupancy.every(room => !room.childAges.length)) {
    count = config.occupancy.reduce((sum, room) => sum + room.adults, 0);
  }
  const amount = price.amount * count;
  return Number.isSafeInteger(count) && count > 0 && Number.isSafeInteger(amount) ? {amount,currency:price.currency} : null;
}
