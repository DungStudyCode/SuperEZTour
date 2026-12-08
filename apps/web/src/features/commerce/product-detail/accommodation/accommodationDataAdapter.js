/**
 * Accommodation Customer Data Adapter (Wave 01 Foundation Closure)
 *
 * Consumes the unified Customer Projection DTO from both:
 *  - Protected Admin Preview (`GET /api/v1/admin/catalog/accommodation/drafts/:productId/preview`)
 *  - Public Catalog PDP (`GET /api/v1/catalog/products/:slug`)
 *
 * HARD RULES:
 *  1. ZERO fixture fallback — missing data is handled strictly by business rules.
 *  2. NEVER substitute property cover image for a missing room photo.
 *  3. Strips any internal financial or supplier fields defensively.
 *  4. Pricing without valid active Rate Plans resolves to `QUOTE_REQUIRED`.
 */

export const PROPERTY_TYPE_LABELS = {
  hotel: { ko: '호텔', vi: 'Khách sạn' },
  resort: { ko: '리조트', vi: 'Resort' },
  villa: { ko: '풀빌라', vi: 'Villa' },
  boutique: { ko: '부티크 호텔', vi: 'Boutique Hotel' },
  homestay: { ko: '홈스테이', vi: 'Homestay' },
  'serviced-apartment': { ko: '서비스드 레지던스', vi: 'Căn hộ dịch vụ' },
};

export const UNIT_TYPE_LABELS = {
  'hotel-room': { ko: '객실', vi: 'Phòng khách sạn' },
  suite: { ko: '스위트', vi: 'Suite' },
  residence: { ko: '레지던스', vi: 'Residence' },
  villa: { ko: '빌라', vi: 'Villa' },
};

export const UNIT_TYPE_ORDER = ['hotel-room', 'suite', 'residence', 'villa'];

export const ROOM_CATEGORY_LABELS = {
  standard: { ko: '스탠다드', vi: 'Standard' },
  superior: { ko: '슈페리어', vi: 'Superior' },
  deluxe: { ko: '디럭스', vi: 'Deluxe' },
  suite: { ko: '스위트', vi: 'Suite' },
  family: { ko: '패밀리', vi: 'Family' },
  villa: { ko: '빌라', vi: 'Villa' },
  custom: { ko: '시그니처', vi: 'Tùy chỉnh' },
};

export const BED_TYPE_LABELS = {
  king: { ko: '킹 베드', vi: 'Giường King' },
  queen: { ko: '퀸 베드', vi: 'Giường Queen' },
  twin: { ko: '싱글 베드', vi: 'Giường đơn (Twin)' },
  double: { ko: '더블 베드', vi: 'Giường đôi (Double)' },
  'sofa-bed': { ko: '소파 베드', vi: 'Sofa giường' },
  bunk: { ko: '이층 침대', vi: 'Giường tầng' },
  'extra-bed': { ko: '엑스트라 베드', vi: 'Giường phụ' },
};

export const MEAL_PLAN_META = {
  'room-only': {
    ko: '룸 온리',
    vi: 'Chỉ phòng',
    includedKo: ['객실 숙박', '숙소 무료 공용 시설 이용', '무료 Wi-Fi & 생수'],
    includedVi: ['Lưu trú theo hạng phòng', 'Tiện ích miễn phí của khách sạn', 'Wi-Fi & nước suối hàng ngày'],
  },
  'bed-breakfast': {
    ko: '조식 포함 (B&B)',
    vi: 'Kèm bữa sáng (B&B)',
    includedKo: ['객실 숙박', '기준 인원 조식 뷔페 매일 포함', '숙소 무료 공용 시설 이용'],
    includedVi: ['Lưu trú theo hạng phòng', 'Buffet sáng hàng ngày theo tiêu chuẩn phòng', 'Tiện ích miễn phí của khách sạn'],
  },
  'half-board': {
    ko: '하프보드 (조식 + 1식)',
    vi: 'Bán trú (Sáng + 1 bữa)',
    includedKo: ['객실 숙박', '조식 뷔페 및 1회 정식 포함', '숙소 무료 공용 시설 이용'],
    includedVi: ['Lưu trú theo hạng phòng', 'Buffet sáng & 1 bữa chính (trưa hoặc tối)', 'Tiện ích miễn phí của khách sạn'],
  },
  'full-board': {
    ko: '풀보드 (3식 포함)',
    vi: 'Trọn gói 3 bữa (Full Board)',
    includedKo: ['객실 숙박', '조식·중식·석식 전체 포함', '무료 시설 및 패키지 특전'],
    includedVi: ['Lưu trú theo hạng phòng', 'Trọn gói 3 bữa Sáng · Trưa · Tối', 'Tiện ích miễn phí & quyền lợi gói'],
  },
  custom: {
    ko: '스페셜 패키지',
    vi: 'Gói ưu đãi riêng',
    includedKo: ['객실 숙박', '패키지 상세 혜택 적용'],
    includedVi: ['Lưu trú theo hạng phòng', 'Quyền lợi riêng theo mô tả gói'],
  },
};

export const AMENITY_CATEGORY_LABELS = {
  leisure: { ko: '휴양 · 레저', vi: 'Nghỉ dưỡng' },
  dining: { ko: '다이닝', vi: 'Ẩm thực' },
  family: { ko: '가족 · 키즈', vi: 'Gia đình' },
  transport: { ko: '교통 · 픽업', vi: 'Di chuyển' },
  general: { ko: '일반 서비스', vi: 'Dịch vụ chung' },
  accessibility: { ko: '접근성', vi: 'Khả năng tiếp cận' },
};

export const AMENITY_CONDITION_LABELS = {
  free: { ko: '무료', vi: 'Miễn phí' },
  paid: { ko: '유료', vi: 'Có tính phí' },
  'by-plan': { ko: '요금제별 상이', vi: 'Theo gói giá' },
  'on-request': { ko: '요청 시 제공', vi: 'Theo yêu cầu' },
};

export const ROOM_AMENITY_LABELS = {
  'king-linen': { ko: '고급 코튼 침구', vi: 'Chăn ga cotton cao cấp' },
  'blackout-curtains': { ko: '암막 커튼', vi: 'Rèm cản sáng 100%' },
  'pillow-menu': { ko: '베개 선택 서비스', vi: 'Tùy chọn gối ngủ' },
  'crib-available': { ko: '유아용 침대 지원', vi: 'Hỗ trợ nôi em bé' },
  bathtub: { ko: '독립 욕조', vi: 'Bồn tắm nằm riêng' },
  'rain-shower': { ko: '레인 샤워기', vi: 'Vòi sen mưa' },
  bathrobe: { ko: '목욕 가운 & 슬리퍼', vi: 'Áo choàng tắm & dép' },
  'luxury-toiletries': { ko: '프리미엄 어메니티', vi: 'Đồ vệ sinh cao cấp' },
  'smart-tv': { ko: '55인치 스마트 TV', vi: 'Smart TV 55 inch' },
  'high-speed-wifi': { ko: '전용 초고속 Wi-Fi', vi: 'Wi-Fi tốc độ cao riêng' },
  'bluetooth-speaker': { ko: '블루투스 스피커', vi: 'Loa Bluetooth' },
  'air-con': { ko: '개별 냉난방 에어컨', vi: 'Điều hòa 2 chiều độc lập' },
  minibar: { ko: '미니바 & 냉장고', vi: 'Minibar & tủ lạnh' },
  'coffee-machine': { ko: '캡슐 커피 머신', vi: 'Máy pha cà phê viên nén' },
  'in-room-safe': { ko: '객실 전자 금고', vi: 'Két sắt điện tử' },
  'workspace-desk': { ko: '업무용 책상', vi: 'Bàn làm việc riêng' },
  'private-balcony': { ko: '프라이빗 발코니', vi: 'Ban công riêng' },
  'living-area': { ko: '독립 거실 공간', vi: 'Phòng khách tách biệt' },
  'private-pool': { ko: '프라이빗 풀', vi: 'Hồ bơi riêng' },
  'dining-nook': { ko: '패밀리 다이닝 공간', vi: 'Khu bàn ăn gia đình' },
};

export function localizedText(value, locale = 'ko') {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object') {
    const primary = value[locale];
    const fallback = locale === 'ko' ? value.vi : value.ko;
    return (typeof primary === 'string' && primary.trim()) ? primary.trim()
      : (typeof fallback === 'string' && fallback.trim()) ? fallback.trim() : '';
  }
  return '';
}

export function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function formatAreaRange(area) {
  if (!area || !Number.isFinite(area.min) || area.min <= 0) return '';
  if (Number.isFinite(area.max) && area.max > area.min) {
    return `${area.min}–${area.max}㎡`;
  }
  return `${area.min}㎡`;
}

export function formatBedSummary(beds, locale = 'ko') {
  if (!Array.isArray(beds) || !beds.length) return '';
  return beds
    .map((bed) => {
      const label = BED_TYPE_LABELS[bed.type]?.[locale] ?? bed.type;
      return bed.quantity > 1 ? `${label} × ${bed.quantity}` : label;
    })
    .join(' + ');
}

function toPair(raw, koKey, viKey) {
  if (raw && typeof raw === 'object' && ('ko' in raw || 'vi' in raw)) {
    return { ko: String(raw.ko ?? '').trim(), vi: String(raw.vi ?? '').trim() };
  }
  if (typeof raw === 'string') {
    const t = raw.trim();
    return { ko: t, vi: t };
  }
  return { ko: String(koKey ?? '').trim(), vi: String(viKey ?? '').trim() };
}

function normalizeCoordinates(rawCoords, latRaw, lngRaw) {
  const lat = Number(rawCoords?.lat ?? latRaw);
  const lng = Number(rawCoords?.lng ?? lngRaw);
  const hasRaw = (rawCoords?.lat != null && rawCoords?.lng != null) || (String(latRaw ?? '').trim() !== '' && String(lngRaw ?? '').trim() !== '');
  if (!hasRaw || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return null;
  }
  return { lat, lng };
}

function normalizeNearbyPlace(place, index) {
  if (!place || typeof place !== 'object') return null;
  const name = place.name ? toPair(place.name) : toPair(null, place.nameKo, place.nameVi);
  if (!name.ko && !name.vi) return null;
  const distanceKmNum = place.distanceKm != null && place.distanceKm !== '' ? Number(place.distanceKm) : null;
  const travelMinutesNum = place.travelMinutes != null && place.travelMinutes !== '' ? Number(place.travelMinutes) : null;
  return {
    id: String(place.id || `nearby-${index + 1}`),
    name,
    category: place.category || 'landmark',
    distanceKm: distanceKmNum != null && Number.isFinite(distanceKmNum) && distanceKmNum > 0 ? distanceKmNum : null,
    travelMinutes: travelMinutesNum != null && Number.isFinite(travelMinutesNum) && travelMinutesNum > 0 ? Math.round(travelMinutesNum) : null,
    travelMode: place.travelMode === 'drive' || place.travelMode === 'walk' ? place.travelMode : null,
    coordinates: normalizeCoordinates(place.coordinates, place.latitude, place.longitude),
  };
}

function normalizeProperty(rawProp) {
  if (!rawProp || typeof rawProp !== 'object') return null;
  const type = rawProp.type || rawProp.propertyType || '';
  const starRating = rawProp.starRating ? String(rawProp.starRating) : '';
  const district = toPair(rawProp.district, rawProp.districtKo, rawProp.district);
  const address = toPair(rawProp.address, rawProp.addressKo, rawProp.address);
  const coordinates = normalizeCoordinates(rawProp.coordinates, rawProp.latitude, rawProp.longitude);
  const latitude = coordinates ? String(coordinates.lat) : '';
  const longitude = coordinates ? String(coordinates.lng) : '';
  const nearbyPlaces = Array.isArray(rawProp.nearbyPlaces)
    ? rawProp.nearbyPlaces.map(normalizeNearbyPlace).filter(Boolean)
    : [];
  const rawRights = rawProp.mediaRightsStatus;
  const mediaRightsStatus = rawRights === 'verified' || rawRights === 'demo-licensed' || rawRights === 'unverified'
    ? rawRights
    : undefined;
  const demoListing = Boolean(rawProp.demoListing || mediaRightsStatus === 'demo-licensed');
  const checkInTime = rawProp.checkInTime || '';
  const checkOutTime = rawProp.checkOutTime || '';
  const childPolicy = rawProp.childPolicy
    ? toPair(rawProp.childPolicy)
    : toPair(null, rawProp.childPolicyNoteKo, rawProp.childPolicyNote);
  const extraBedPolicy = rawProp.extraBedPolicy
    ? toPair(rawProp.extraBedPolicy)
    : toPair(null, rawProp.extraBedNoteKo, rawProp.extraBedNote);
  const cancellationNote = rawProp.cancellationNote
    ? toPair(rawProp.cancellationNote)
    : toPair(null, rawProp.cancellationNoteKo, rawProp.cancellationNote);

  const hasAny = Boolean(
    type || starRating || district.ko || district.vi || address.ko || address.vi ||
    coordinates || nearbyPlaces.length > 0 ||
    checkInTime || checkOutTime || childPolicy.ko || childPolicy.vi ||
    extraBedPolicy.ko || extraBedPolicy.vi || cancellationNote.ko || cancellationNote.vi,
  );
  if (!hasAny) return null;

  return {
    type,
    starRating,
    district,
    address,
    coordinates,
    latitude,
    longitude,
    nearbyPlaces,
    mediaRightsStatus,
    demoListing,
    checkInTime,
    checkOutTime,
    childPolicy,
    extraBedPolicy,
    cancellationNote,
  };
}

function normalizeAmenity(item) {
  if (!item || typeof item !== 'object' || item.selected === false) return null;
  const name = item.name ? toPair(item.name) : toPair(null, item.nameKo, item.nameVi);
  if (!name.ko && !name.vi) return null;
  return {
    id: item.id,
    category: item.category || 'general',
    icon: item.icon || 'sparkles',
    name,
    note: item.note ? toPair(item.note) : toPair(null, item.noteKo, item.noteVi),
    condition: item.condition || 'free',
    featured: Boolean(item.featured),
  };
}

function normalizeRoom(room) {
  if (!room || typeof room !== 'object' || room.status === 'hidden') return null;

  const areaMin = Number(room.area?.min ?? room.areaSqm);
  const areaMaxRaw = room.area?.max ?? room.areaSqmMax;
  const areaMax = areaMaxRaw != null && Number.isFinite(Number(areaMaxRaw)) ? Number(areaMaxRaw) : null;

  const cap = room.capacity ?? {};
  const standardAdults = Number(cap.standardAdults ?? room.standardAdults) || 1;
  const maxAdults = Number(cap.maxAdults ?? room.maxAdults) || standardAdults;
  const maxChildren = Number(cap.maxChildren ?? room.maxChildren) || 0;
  const maxGuests = Number(cap.maxGuests ?? room.maxGuests) || maxAdults;
  const childAgeFrom = cap.childAgeFrom ?? room.childAgeFrom ?? null;
  const childAgeTo = cap.childAgeTo ?? room.childAgeTo ?? null;
  const capacityVerified = Boolean(cap.verified ?? room.capacityVerified);

  const bedrooms = Array.isArray(room.bedrooms)
    ? room.bedrooms.map((br) => ({
      id: br.id,
      name: br.name ? toPair(br.name) : toPair(null, br.nameKo, br.nameVi),
      configurations: Array.isArray(br.configurations)
        ? br.configurations.map((cfg) => ({
          id: cfg.id,
          beds: Array.isArray(cfg.beds) ? cfg.beds.map((b) => ({ type: b.type, quantity: Number(b.quantity) || 1 })) : [],
        }))
        : [],
    }))
    : [];

  const beds = Array.isArray(room.beds)
    ? room.beds.map((b) => ({ type: b.type, quantity: Number(b.quantity) || 1 }))
    : [];

  const media = Array.isArray(room.media)
    ? room.media
    : [
      ...(Array.isArray(room.gallery) ? room.gallery.map((m) => ({
        id: m.id, kind: 'image', url: m.url, alt: toPair(m.alt, m.altKo, m.altVi),
      })) : []),
      ...(Array.isArray(room.videos) ? room.videos.map((m) => ({
        id: m.id, kind: 'video', url: m.url, alt: toPair(m.alt, m.altKo, m.altVi),
      })) : []),
    ];

  // STRICT RULE: Never substitute property cover for missing room cover.
  const coverUrl = typeof room.coverUrl === 'string' && room.coverUrl.trim() ? room.coverUrl.trim() : null;

  const highlights = room.highlights && !Array.isArray(room.highlights)
    ? { ko: Array.isArray(room.highlights.ko) ? room.highlights.ko : [], vi: Array.isArray(room.highlights.vi) ? room.highlights.vi : [] }
    : { ko: Array.isArray(room.highlightsKo) ? room.highlightsKo : [], vi: Array.isArray(room.highlightsVi) ? room.highlightsVi : [] };

  const unitType = UNIT_TYPE_LABELS[room.unitType]
    ? room.unitType
    : (room.category === 'villa' ? 'villa' : room.category === 'suite' || room.category === 'family' ? 'suite' : 'hotel-room');

  // Optional referencePrice from Protected Preview DTO (never used in pricing engine or Trip Builder)
  const rawRefPrice = room.referencePrice;
  const referencePrice = rawRefPrice
    && typeof rawRefPrice === 'object'
    && Number.isFinite(Number(rawRefPrice.amount))
    && Number(rawRefPrice.amount) > 0
    && ['KRW', 'VND', 'USD'].includes(rawRefPrice.currency)
    && ['ROOM_PER_NIGHT', 'UNIT_PER_NIGHT'].includes(rawRefPrice.unit)
    ? {
      amount: Number(rawRefPrice.amount),
      currency: rawRefPrice.currency,
      unit: rawRefPrice.unit,
    }
    : null;

  return {
    id: room.id,
    code: room.code || '',
    category: room.category || 'standard',
    unitType,
    name: room.name ? toPair(room.name) : toPair(null, room.nameKo, room.nameVi),
    description: room.description ? toPair(room.description) : toPair(null, room.descriptionKo, room.descriptionVi),
    view: room.view ? toPair(room.view) : toPair(null, room.viewKo, room.viewVi),
    highlights,
    area: { min: Number.isFinite(areaMin) && areaMin > 0 ? areaMin : 0, max: areaMax },
    referencePrice,
    capacity: {
      standardAdults,
      maxAdults,
      maxChildren,
      maxGuests,
      childAgeFrom,
      childAgeTo,
      verified: capacityVerified,
    },
    // Keep flat aliases for accommodationPricingAdapter compatibility
    standardAdults,
    maxAdults,
    maxChildren,
    maxGuests,
    beds,
    bedrooms,
    amenities: Array.isArray(room.amenities) ? room.amenities : [],
    featured: Boolean(room.featured),
    coverUrl,
    media,
    policy: room.policy ? toPair(room.policy) : toPair(null, room.roomPolicyKo, room.roomPolicyVi),
    extraBedPolicy: room.extraBedPolicy
      ? toPair(room.extraBedPolicy)
      : toPair(null, room.extraBedPolicyKo, room.extraBedPolicyVi),
    extraBedPolicySource: room.extraBedPolicySource ?? null,
    displayOrder: Number(room.displayOrder) || 0,
  };
}

function sanitizePublicRatePlan(plan) {
  if (!plan || plan.status !== 'active') return null;
  const saleAmount = Number(plan.saleAmount);
  if (!Number.isFinite(saleAmount) || saleAmount <= 0) return null;
  return {
    id: plan.id,
    roomId: plan.roomId,
    mealPlan: plan.mealPlan || 'room-only',
    name: plan.name ? toPair(plan.name) : toPair(null, plan.nameKo, plan.nameVi),
    saleAmount,
    currency: plan.currency || 'KRW',
    minNights: Number(plan.minNights) || 1,
    maxNights: plan.maxNights ?? null,
    cancellation: plan.cancellation ? toPair(plan.cancellation) : toPair(null, plan.cancellationKo, plan.cancellationVi),
    validFrom: plan.validFrom || '',
    validTo: plan.validTo || '',
    status: 'active',
  };
}

export function resolveAccommodationData(product) {
  // Supports both top-level Customer Projection DTO (`readAccommodationPreview`)
  // and nested `product.accommodation` shape (future Public PDP).
  // ZERO fixture fallback.
  const nested = product?.accommodation && typeof product.accommodation === 'object' ? product.accommodation : null;

  const rawProperty = nested?.property ?? product?.property ?? nested?.profile ?? null;
  const rawAmenities = product?.amenities ?? nested?.amenities ?? null;
  const rawRooms = product?.rooms ?? nested?.rooms ?? null;
  const rawRatePlans = product?.ratePlans ?? nested?.ratePlans ?? null;
  const rawPricingRules = product?.pricingRules ?? nested?.pricingRules ?? null;
  const rawSurcharges = product?.surcharges ?? nested?.surcharges ?? null;
  const rawPricing = product?.pricing ?? nested?.pricing ?? null;

  const property = normalizeProperty(rawProperty);
  const amenities = Array.isArray(rawAmenities) ? rawAmenities.map(normalizeAmenity).filter(Boolean) : [];
  const rooms = Array.isArray(rawRooms)
    ? rawRooms.map(normalizeRoom).filter(Boolean)
    : [];
  const ratePlans = Array.isArray(rawRatePlans)
    ? rawRatePlans.map(sanitizePublicRatePlan).filter(Boolean)
    : [];
  const pricingRules = Array.isArray(rawPricingRules) ? rawPricingRules.filter((r) => r && r.status === 'active') : [];
  const surcharges = Array.isArray(rawSurcharges) ? rawSurcharges.filter((s) => s && s.status === 'active') : [];

  const pricingStatus = rawPricing?.status === 'ESTIMATED' && ratePlans.length > 0
    ? 'ESTIMATED'
    : 'QUOTE_REQUIRED';

  return {
    property,
    amenities,
    rooms,
    ratePlans,
    pricingRules,
    surcharges,
    pricingStatus,
  };
}
