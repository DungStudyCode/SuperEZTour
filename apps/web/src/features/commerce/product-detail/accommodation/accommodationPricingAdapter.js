/**
 * Accommodation Customer Pricing Adapter
 *
 * Pure, deterministic stay pricing calculator for Customer UI.
 * Prepared for seamless swap to POST /api/v1/catalog/products/:slug/accommodation/estimate
 * once Backend Accommodation Pricing API is released.
 *
 * Zero internal financial/cost/margin fields. KRW-first formatting.
 */

const RULE_PRIORITY = {
  holiday: 4,
  custom: 3,
  season: 2,
  weekend: 1,
  base: 0,
};

export function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function getDefaultStayDates() {
  const today = new Date();
  const checkInDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14);
  const checkOutDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 16);
  return {
    checkIn: toIsoDate(checkInDate),
    checkOut: toIsoDate(checkOutDate),
  };
}

export function enumerateStayNights(checkIn, checkOut) {
  if (!checkIn || !checkOut || checkIn >= checkOut) return [];
  const nights = [];
  let cursor = checkIn;
  let guard = 0;
  while (cursor < checkOut && guard < 31) {
    const [y, m, d] = cursor.split('-').map(Number);
    const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    nights.push({ date: cursor, weekday });
    cursor = addDaysIso(cursor, 1);
    guard += 1;
  }
  return nights;
}

export function formatAccommodationMoney(amount, currency = 'KRW', locale = 'ko') {
  if (!Number.isFinite(amount)) return '';
  if (currency === 'KRW') {
    const formatted = new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN', {
      maximumFractionDigits: 0,
    }).format(Math.round(amount));
    return locale === 'ko' ? `₩${formatted}` : `${formatted} KRW`;
  }
  return new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'USD' ? 2 : 0,
  }).format(amount);
}

function resolveNightRate(night, ratePlan, pricingRules) {
  const matching = (pricingRules ?? []).filter((rule) => {
    if (rule.status !== 'active') return false;
    if (rule.ratePlanId !== ratePlan.id) return false;
    if (rule.dateFrom && night.date < rule.dateFrom) return false;
    if (rule.dateTo && night.date > rule.dateTo) return false;
    if (rule.kind === 'weekend' && Array.isArray(rule.weekdays) && rule.weekdays.length > 0) {
      if (!rule.weekdays.includes(night.weekday)) return false;
    }
    return true;
  });

  if (!matching.length) {
    return {
      kind: 'base',
      nameKo: '기본 요금',
      nameVi: 'Giá cơ bản',
      saleAmount: ratePlan.saleAmount,
    };
  }

  matching.sort((a, b) => (RULE_PRIORITY[b.kind] ?? 0) - (RULE_PRIORITY[a.kind] ?? 0));
  const best = matching[0];
  return {
    kind: best.kind,
    nameKo: best.nameKo,
    nameVi: best.nameVi,
    saleAmount: best.saleAmount,
  };
}

function isSurchargeApplicable(surcharge, room, ratePlan, checkIn, checkOut) {
  if (!surcharge || surcharge.status !== 'active') return false;
  if (surcharge.roomId !== 'all' && surcharge.roomId !== room.id) return false;
  if (surcharge.ratePlanId !== 'all' && surcharge.ratePlanId !== ratePlan.id) return false;
  if (surcharge.dateFrom && checkOut <= surcharge.dateFrom) return false;
  if (surcharge.dateTo && checkIn > surcharge.dateTo) return false;
  return true;
}

function computeSurchargeAmount(surcharge, { nights, roomsCount, adults, childAges }) {
  const totalGuests = adults + childAges.length;
  if (surcharge.kind === 'child-age') {
    const matchedChildren = childAges.filter((age) => {
      const minAge = surcharge.ageFrom ?? 0;
      const maxAge = surcharge.ageTo ?? 17;
      return age >= minAge && age <= maxAge;
    }).length;
    if (matchedChildren === 0) return { quantity: 0, total: 0 };
    return {
      quantity: matchedChildren * nights,
      matchedChildren,
      total: surcharge.saleAmount * matchedChildren * nights,
    };
  }

  switch (surcharge.unit) {
    case 'night':
      return { quantity: nights * roomsCount, total: surcharge.saleAmount * nights * roomsCount };
    case 'room':
      return { quantity: roomsCount, total: surcharge.saleAmount * roomsCount };
    case 'guest':
      return { quantity: totalGuests, total: surcharge.saleAmount * totalGuests };
    case 'child': {
      const c = childAges.length;
      return { quantity: c, total: surcharge.saleAmount * c };
    }
    case 'once':
    case 'stay':
    default:
      return { quantity: 1, total: surcharge.saleAmount };
  }
}

export function calculateAccommodationQuote({
  checkIn,
  checkOut,
  roomsCount = 1,
  adults = 2,
  children = 0,
  childAges = [],
  room,
  ratePlan,
  pricingRules = [],
  surcharges = [],
  selectedOptionalSurchargeIds = [],
}) {
  const errors = [];
  const warnings = [];
  const nightsList = enumerateStayNights(checkIn, checkOut);
  const nights = nightsList.length;

  if (!checkIn || !checkOut || nights <= 0) {
    errors.push({
      code: 'INVALID_DATES',
      ko: '체크아웃 날짜는 체크인 날짜보다 이후여야 합니다.',
      vi: 'Ngày trả phòng phải sau ngày nhận phòng.',
    });
  } else if (nights > 30) {
    errors.push({
      code: 'MAX_STAY_EXCEEDED',
      ko: '최대 30박까지 온라인 견적 계산이 가능합니다.',
      vi: 'Chỉ hỗ trợ tính giá trực tuyến tối đa 30 đêm.',
    });
  }

  if (!room || !ratePlan) {
    return {
      isValid: false,
      nights,
      currency: ratePlan?.currency || 'KRW',
      nightlyBreakdown: [],
      roomSubtotal: 0,
      mandatorySurcharges: [],
      optionalSurcharges: [],
      availableOptionalSurcharges: [],
      mandatorySurchargesTotal: 0,
      optionalSurchargesTotal: 0,
      totalSaleAmount: 0,
      averagePerNight: 0,
      errors,
      warnings,
    };
  }

  const normalizedAges = Array.from({ length: children }, (_, idx) => {
    const raw = Number(childAges[idx]);
    return Number.isFinite(raw) ? Math.min(17, Math.max(0, raw)) : 7;
  });

  // Capacity checks
  const maxAdultsTotal = room.maxAdults * roomsCount;
  const maxChildrenTotal = room.maxChildren * roomsCount;
  const maxGuestsTotal = room.maxGuests * roomsCount;
  const totalGuests = adults + children;

  if (adults > maxAdultsTotal) {
    errors.push({
      code: 'EXCEEDS_MAX_ADULTS',
      ko: `선택 객실(${roomsCount}개)의 최대 성인 수용 인원은 ${maxAdultsTotal}명입니다. 객실 수를 늘리거나 상위 객실을 선택해 주세요.`,
      vi: `Sức chứa tối đa người lớn cho ${roomsCount} phòng là ${maxAdultsTotal} khách. Vui lòng tăng số phòng hoặc chọn hạng phòng lớn hơn.`,
    });
  }
  if (children > maxChildrenTotal) {
    errors.push({
      code: 'EXCEEDS_MAX_CHILDREN',
      ko: `선택 객실(${roomsCount}개)의 최대 아동 수용 인원은 ${maxChildrenTotal}명입니다.`,
      vi: `Sức chứa tối đa trẻ em cho ${roomsCount} phòng là ${maxChildrenTotal} trẻ.`,
    });
  }
  if (totalGuests > maxGuestsTotal) {
    errors.push({
      code: 'EXCEEDS_MAX_GUESTS',
      ko: `총 투숙 인원(${totalGuests}명)이 선택 객실 최대 정원(${maxGuestsTotal}명)을 초과합니다.`,
      vi: `Tổng số khách (${totalGuests}) vượt quá sức chứa tối đa (${maxGuestsTotal} khách) của ${roomsCount} phòng.`,
    });
  }

  // Stay length & validity checks
  if (nights > 0 && ratePlan.minNights && nights < ratePlan.minNights) {
    errors.push({
      code: 'MIN_NIGHTS_REQUIRED',
      ko: `이 요금제는 최소 ${ratePlan.minNights}박 이상 투숙 시 예약 가능합니다.`,
      vi: `Gói giá này yêu cầu lưu trú tối thiểu ${ratePlan.minNights} đêm.`,
    });
  }
  if (nights > 0 && ratePlan.maxNights && nights > ratePlan.maxNights) {
    errors.push({
      code: 'MAX_NIGHTS_EXCEEDED',
      ko: `이 요금제는 최대 ${ratePlan.maxNights}박까지 적용됩니다.`,
      vi: `Gói giá này áp dụng tối đa ${ratePlan.maxNights} đêm.`,
    });
  }
  if (ratePlan.validFrom && checkIn && checkIn < ratePlan.validFrom) {
    warnings.push({
      code: 'BEFORE_VALID_FROM',
      ko: `요금제 적용 시작일(${ratePlan.validFrom}) 이전 일정입니다. 최종 요금은 컨시어지 확인이 필요합니다.`,
      vi: `Ngày nhận phòng trước thời gian hiệu lực gói (${ratePlan.validFrom}). Giá cuối cùng cần xác nhận lại.`,
    });
  }
  if (ratePlan.validTo && checkOut && checkOut > ratePlan.validTo) {
    warnings.push({
      code: 'AFTER_VALID_TO',
      ko: `요금제 종료일(${ratePlan.validTo}) 이후 일정이 포함되어 있습니다.`,
      vi: `Lịch lưu trú vượt quá ngày kết thúc hiệu lực gói (${ratePlan.validTo}).`,
    });
  }

  if (adults > room.standardAdults * roomsCount && adults <= maxAdultsTotal) {
    warnings.push({
      code: 'EXTRA_ADULT_NOTICE',
      ko: `기준 성인(${room.standardAdults * roomsCount}명)을 초과하여 엑스트라 베드 또는 추가 인원 요금이 발생할 수 있습니다.`,
      vi: `Vượt số người lớn tiêu chuẩn (${room.standardAdults * roomsCount} khách); có thể cần thêm giường phụ hoặc phụ thu người lớn.`,
    });
  }

  // Nightly breakdown
  const nightlyBreakdown = nightsList.map((night) => {
    const resolved = resolveNightRate(night, ratePlan, pricingRules);
    return {
      date: night.date,
      weekday: night.weekday,
      ruleKind: resolved.kind,
      ruleNameKo: resolved.nameKo,
      ruleNameVi: resolved.nameVi,
      unitSaleAmount: resolved.saleAmount,
      roomsTotal: resolved.saleAmount * roomsCount,
    };
  });

  const roomSubtotal = nightlyBreakdown.reduce((sum, item) => sum + item.roomsTotal, 0);

  // Surcharges
  const applicable = (surcharges ?? []).filter((s) =>
    isSurchargeApplicable(s, room, ratePlan, checkIn, checkOut),
  );

  const mandatorySurcharges = [];
  const availableOptionalSurcharges = [];
  const selectedSet = new Set(selectedOptionalSurchargeIds);

  for (const s of applicable) {
    const calc = computeSurchargeAmount(s, {
      nights,
      roomsCount,
      adults,
      childAges: normalizedAges,
    });
    if (s.mandatory) {
      if (calc.total > 0) {
        mandatorySurcharges.push({ ...s, ...calc });
      }
    } else {
      availableOptionalSurcharges.push({
        ...s,
        ...calc,
        selected: selectedSet.has(s.id),
      });
    }
  }

  const optionalSurcharges = availableOptionalSurcharges.filter((s) => s.selected);
  const mandatorySurchargesTotal = mandatorySurcharges.reduce((sum, item) => sum + item.total, 0);
  const optionalSurchargesTotal = optionalSurcharges.reduce((sum, item) => sum + item.total, 0);
  const totalSaleAmount = roomSubtotal + mandatorySurchargesTotal + optionalSurchargesTotal;

  return {
    isValid: errors.length === 0 && nights > 0,
    nights,
    currency: ratePlan.currency || 'KRW',
    nightlyBreakdown,
    roomSubtotal,
    mandatorySurcharges,
    optionalSurcharges,
    availableOptionalSurcharges,
    mandatorySurchargesTotal,
    optionalSurchargesTotal,
    totalSaleAmount,
    averagePerNight: nights > 0 ? Math.round(roomSubtotal / nights) : ratePlan.saleAmount,
    errors,
    warnings,
  };
}

export function normalizeStaySelection(selection, accData) {
  const defaults = getDefaultStayDates();
  const checkIn = selection?.accCheckIn || defaults.checkIn;
  const checkOut = selection?.accCheckOut && selection.accCheckOut > checkIn
    ? selection.accCheckOut
    : addDaysIso(checkIn, 2);
  const roomsCount = Math.max(1, Math.min(10, Number(selection?.accRoomsCount) || 1));
  const adults = Math.max(1, Math.min(20, Number(selection?.accAdults) || 2));
  const children = Math.max(0, Math.min(10, Number(selection?.accChildren) || 0));
  const rawAges = Array.isArray(selection?.accChildAges) ? selection.accChildAges : [];
  const childAges = Array.from({ length: children }, (_, idx) => {
    const v = Number(rawAges[idx]);
    return Number.isFinite(v) ? Math.min(17, Math.max(0, v)) : 7;
  });

  const defaultRoom = accData.rooms.find((r) => r.featured) || accData.rooms[0] || null;
  const room = accData.rooms.find((r) => r.id === selection?.accRoomId) || defaultRoom;
  const roomPlans = room ? accData.ratePlans.filter((p) => p.roomId === room.id) : [];
  const ratePlan = roomPlans.find((p) => p.id === selection?.accRatePlanId) || roomPlans[0] || null;
  const optionalSurchargeIds = Array.isArray(selection?.accOptionalSurcharges)
    ? selection.accOptionalSurcharges
    : [];

  return {
    checkIn,
    checkOut,
    roomsCount,
    adults,
    children,
    childAges,
    room,
    ratePlan,
    optionalSurchargeIds,
  };
}

export function validateRoomOccupancy(room, { roomsCount, adults, children, childAges }) {
  const errors = [];
  const warnings = [];
  if (!room) return { isValid: true, errors, warnings };

  const cap = room.capacity ?? room;
  const maxAdultsTotal = cap.maxAdults * roomsCount;
  const maxChildrenTotal = cap.maxChildren * roomsCount;
  const maxGuestsTotal = cap.maxGuests * roomsCount;
  const totalGuests = adults + children;

  if (adults > maxAdultsTotal) {
    errors.push({
      code: 'EXCEEDS_MAX_ADULTS',
      ko: `선택 객실(${roomsCount}개)의 최대 성인 정원은 ${maxAdultsTotal}명입니다.`,
      vi: `Sức chứa tối đa người lớn cho ${roomsCount} phòng là ${maxAdultsTotal} khách.`,
    });
  }
  if (children > maxChildrenTotal) {
    errors.push({
      code: 'EXCEEDS_MAX_CHILDREN',
      ko: `선택 객실(${roomsCount}개)의 최대 아동 정원은 ${maxChildrenTotal}명입니다.`,
      vi: `Sức chứa tối đa trẻ em cho ${roomsCount} phòng là ${maxChildrenTotal} trẻ.`,
    });
  }
  if (totalGuests > maxGuestsTotal) {
    errors.push({
      code: 'EXCEEDS_MAX_GUESTS',
      ko: `총 투숙 인원(${totalGuests}명)이 최대 수용 인원(${maxGuestsTotal}명)을 초과합니다.`,
      vi: `Tổng số khách (${totalGuests}) vượt quá sức chứa tối đa (${maxGuestsTotal} khách).`,
    });
  }
  if (children > 0 && cap.childAgeFrom != null && cap.childAgeTo != null) {
    const outOfRange = childAges.some((age) => age < cap.childAgeFrom || age > cap.childAgeTo);
    if (outOfRange) {
      warnings.push({
        code: 'CHILD_AGE_RANGE_NOTICE',
        ko: `이 객실의 아동 기준 연령은 만 ${cap.childAgeFrom}~${cap.childAgeTo}세입니다. 기준 외 아동은 성인 요금 또는 별도 확인이 필요합니다.`,
        vi: `Độ tuổi trẻ em của hạng phòng này là ${cap.childAgeFrom}–${cap.childAgeTo} tuổi. Trẻ ngoài khung tuổi cần xác nhận lại với tư vấn viên.`,
      });
    }
  }
  if (adults > cap.standardAdults * roomsCount && adults <= maxAdultsTotal) {
    warnings.push({
      code: 'EXTRA_ADULT_NOTICE',
      ko: `기준 성인(${cap.standardAdults * roomsCount}명) 초과로 엑스트라 베드 또는 추가 인원 요금이 발생할 수 있습니다.`,
      vi: `Vượt số người lớn tiêu chuẩn (${cap.standardAdults * roomsCount} khách); có thể phát sinh phụ thu hoặc giường phụ.`,
    });
  }

  return { isValid: errors.length === 0, errors, warnings };
}
