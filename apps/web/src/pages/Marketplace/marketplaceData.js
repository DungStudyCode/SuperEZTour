import {tierKeys} from '@superez/contracts/marketplace';
import {formattedMoney,displayCurrency,moneyText} from '../../features/commerce/displayCurrency.js';
import { productRegistry, pricedCategory, marketPrice, priceFallback } from '@superez/contracts/marketplace';
import { TRAVEL_STYLES, TRAVEL_STYLE_LABELS } from '@superez/contracts';
import { VIETNAM_DESTINATIONS } from '../../data/vietnamDestinations.js';

export const destinations = VIETNAM_DESTINATIONS;
export function productPlaceLabel(product, locale) {
  const labels = product.destinationIds.map(id => destinations.find(item => item.id === id)).filter(Boolean)
    .map(item => locale === 'ko' ? item.nameKr : item.nameVi);
  if (product.secondaryDestinationIds?.includes('hoi-an')) labels.push(locale === 'ko' ? '호이안' : 'Hội An');
  return labels.join(' · ');
}
export const categoryKey = id => id === 'private-tours' ? 'tours' : id;
const labels = {
  person: ['1인', 'khách'], group: ['그룹', 'đoàn'], 'room-night': ['객실 1박', 'phòng/đêm'],
  'vehicle-trip': ['차량 1대 · 편도', 'xe/chuyến một chiều'], 'vehicle-day': ['차량 1대 · 1일', 'xe/ngày'],
  'person-round': ['1인 1라운드', 'người/lượt'], ticket: ['입장권 1매', 'vé'], session: ['이용권 1매', 'suất'],
  'person-cruise': ['1인 · 크루즈 1회', 'khách/chuyến du thuyền'], 'guide-day': ['가이드 1일', 'hướng dẫn viên/ngày'],
};
export const styles = Object.fromEntries(TRAVEL_STYLES.map(({ id, ko, vi }) => [id, [ko, vi]]));
export const serviceModes = {
  package: ['올인클루시브 패키지', 'Tour trọn gói'],
  'land-tour': ['랜드 투어 (항공권 미포함)', 'Land tour (Không gồm vé máy bay)'],
  custom: ['맞춤형 유연 서비스', 'Dịch vụ linh hoạt theo yêu cầu'],
};
export const formats = {
  'multi-day': ['다일 투어', 'Tour nhiều ngày'], day: ['당일 투어', 'Tour trong ngày'], 'half-day': ['반일', 'Nửa ngày'],
  'single-use': ['1회', 'Một lượt'], flexible: ['맞춤 일정', 'Theo yêu cầu'],
};

export function formatCatalogDuration(product, locale) {
  if (!product) return null;
  if (product.serviceFormat === 'flexible') {
    return locale === 'ko' ? '맞춤 일정' : 'Thời lượng theo yêu cầu';
  }
  const minutes = Number(product.durationMinutes);
  if (Number.isFinite(minutes) && minutes > 0) {
    if (product.serviceFormat === 'multi-day' || (minutes >= 1440 && minutes % 1440 === 0)) {
      const days = Math.max(1, Math.round(minutes / 1440));
      if (days >= 2 && Number.isInteger(product.durationNights) && product.durationNights >= 0) {
        return locale === 'ko' ? `${product.durationNights}박 ${days}일` : `${days} ngày ${product.durationNights} đêm`;
      }
      return locale === 'ko' ? `${days}일` : `${days} ngày`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    const parts = [];
    if (hours > 0) parts.push(locale === 'ko' ? `${hours}시간` : `${hours} giờ`);
    if (mins > 0) parts.push(locale === 'ko' ? `${mins}분` : `${mins} phút`);
    if (parts.length) return parts.join(' ');
  }
  const fmt = formats[product.serviceFormat];
  return fmt ? fmt[locale === 'ko' ? 0 : 1] : null;
}
const legacyUnits = { trip: 'vehicle-trip', round: 'person-round', night: 'room-night', cruise: 'person-cruise' };

export function basisLabel(price, locale) {
  const label = labels[price.unit]?.[locale === 'ko' ? 0 : 1] ?? price.unit;
  if (!price.groupSize) return label;
  const group = price.groupSizeTo > price.groupSize ? `${price.groupSize}–${price.groupSizeTo}` : price.groupSize;
  return locale === 'ko' ? `${label} (${group}인 기준)` : `${label} (nhóm ${group} khách)`;
}

export function formatCatalogPriceAmount(price, locale,id) {
  if (!price || !Number.isSafeInteger(price.amount) || price.amount <= 0) return null;
  const target=displayCurrency(locale);
  const sale=price.marketPrices?.[target];
  if(sale!=null)return formattedMoney(sale,target,locale);
  return moneyText(price.amount,price.currency,locale,1,id);
}

export function privateTourSalesLabel(status, locale) {
  if (status === 'closed' || status === 'paused') return locale === 'ko' ? '판매 일시 중단' : 'Tạm ngừng bán';
  return '';
}

export function parseBasis(input = '') {
  const [key, group] = input.split('-group-');
  const unit = legacyUnits[key] || key;
  if (!Object.hasOwn(labels, unit)) return {};
  if (group && (unit !== 'person' || !/^[1-9]\d{0,3}$/.test(group) || Number(group) > 1000)) return {};
  return group ? { unit, groupSize: group } : { unit };
}

export const basisKey = price => price.unit ? price.unit + (price.groupSize ? `-group-${price.groupSize}` : '') : '';
export const basisUnits = Object.keys(labels);

export function listingQuery(params, locale) {
  const query = {};
  const tiers=tierKeys.filter(t=>params.get('tiers')?.split(',').includes(t));
  if(tiers.length)query.tiers=tiers.join(',');
  const category = params.get('category');
  const selected = category === 'tours' ? 'private-tours' : category;
  if (productRegistry[selected]) query.category = selected;
  for (const key of ['destination', 'style', 'format', 'q']) {
    const value = params.get(key);
    if (value && (key !== 'style' || Object.hasOwn(TRAVEL_STYLE_LABELS, value))) query[key] = value;
  }
  const sort = params.get('sort');
  if (sort === 'name') query.sort = `name-${locale}`;
  const basis = parseBasis(params.get('basis') ?? '');
  if (basis.unit && (!query.category || pricedCategory(query.category))) {
    Object.assign(query, basis);
    if (sort === 'low' || sort === 'high') query.sort = sort === 'low' ? 'price-asc' : 'price-desc';
    for (const key of ['min', 'max']) {
      if (params.get(key)) query[key === 'min' ? 'minPrice' : 'maxPrice'] = params.get(key);
    }
  }
  const page = params.get('page');
  return { ...query, page: page && /^[1-9]\d{0,3}$/.test(page) ? page : '1', limit: '8' };
}

export function mediaUrl(url) {
  return typeof url === 'string' &&
    (/^\/assets\//.test(url) || /^https:\/\//.test(url) || /^\/api\/v1\/catalog\/media\/[a-f0-9]{64}$/.test(url)) ? url : undefined;
}

export function marketSummary(product, locale) {
  const price = marketPrice(product);
  if (!price) return {primaryText:priceFallback(product, locale),basisText:'',isQuoteRequired:true};
  const prefix = price.mode === 'starting' ? (locale === 'ko' ? '최저 ' : 'Từ ') : '';
  return {
    primaryText:prefix + formatCatalogPriceAmount(price, locale,product.id),
    basisText:price.unit ? '/ ' + basisLabel(price, locale) : '',
    isQuoteRequired:false,
  };
}
