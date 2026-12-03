import { VIETNAM_DESTINATIONS } from '../../data/vietnamDestinations.js';

export const destinations = VIETNAM_DESTINATIONS;
export const categoryKey = id => id === 'private-tours' ? 'tours' : id;
const labels = {
  person: ['1인','khách'], group: ['그룹','đoàn'], 'room-night': ['객실 1박','phòng/đêm'],
  'vehicle-trip': ['차량 1대 · 편도','xe/chuyến một chiều'], 'vehicle-day': ['차량 1대 · 1일','xe/ngày'],
  'person-round': ['1인 1라운드','người/lượt'], ticket: ['입장권 1매','vé'], session: ['이용권 1매','suất'],
  'person-cruise': ['1인 · 크루즈 1회','khách/chuyến du thuyền'], 'guide-day': ['가이드 1일','hướng dẫn viên/ngày'],
};
export const styles = {
  family: ['가족','Gia đình'], couple: ['커플','Cặp đôi'], wellness: ['웰니스','Wellness'],
  culture: ['문화','Văn hóa'], outdoor: ['야외 활동','Ngoài trời'], luxury: ['럭셔리','Cao cấp'], food: ['미식','Ẩm thực'],
};
export const formats = {
  'multi-day': ['여러 날','Nhiều ngày'], day: ['종일','Cả ngày'], 'half-day': ['반일','Nửa ngày'],
  'single-use': ['1회','Một lượt'], flexible: ['유연한 일정','Linh hoạt'],
};
const legacyUnits = { trip: 'vehicle-trip', round: 'person-round', night: 'room-night', cruise: 'person-cruise' };

export function basisLabel(price, locale) {
  const label = labels[price.unit]?.[locale === 'ko' ? 0 : 1] ?? price.unit;
  if (!price.groupSize) return label;
  return locale === 'ko' ? `${label} (${price.groupSize}인 출발)` : `${label} (nhóm ${price.groupSize} khách)`;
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
  const category = params.get('category');
  if (category) query.category = category === 'tours' ? 'private-tours' : category;
  for (const key of ['destination','style','format','q']) {
    if (params.get(key)) query[key] = params.get(key);
  }
  const sort = params.get('sort');
  if (sort === 'name') query.sort = `name-${locale}`;
  const basis = parseBasis(params.get('basis') ?? '');
  if (basis.unit) {
    Object.assign(query, basis);
    if (sort === 'low' || sort === 'high') query.sort = sort === 'low' ? 'price-asc' : 'price-desc';
    for (const key of ['min','max']) {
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
