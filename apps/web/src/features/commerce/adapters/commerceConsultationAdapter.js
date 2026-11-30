import {
  ENTRY_SOURCES,
  KNOWN_DESTINATIONS,
  isValidCalendarDate,
  seoulToday,
} from '@superez/contracts';
import {
  OPTION_GROUP_KINDS,
  PRICING_MODELS,
  PRODUCT_CATEGORIES,
} from '../catalog/productSchema.js';
import { evaluateProductPublication } from '../catalog/publicationPolicy.js';
import {
  CALCULATION_STATUS,
  calculateProductPrice,
  getProductStartingPrice,
} from '../pricing/priceCalculator.js';
import { formatCalculationOutcome } from '../pricing/priceFormatter.js';
import {
  ACTION_AVAILABILITY,
  resolveBookingCapability,
} from '../booking/bookingModeResolver.js';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Commerce -> Consultation Draft Adapter
 *
 * Pure, framework-independent adapter translating a selected Commerce product,
 * user-selected options, and integer KRW estimate into a contract-compatible
 * `ConsultationContext.openNewConsultation(options)` payload.
 *
 * Zero network calls, zero lead persistence, zero contract mutations.
 */

const ENTRY_SOURCE_SET = new Set(ENTRY_SOURCES);
const DESTINATION_SET = new Set(KNOWN_DESTINATIONS);

const VALID_DURATION_KEYS = new Set([
  'flexible',
  '3d2n',
  '4d3n',
  '5d4n',
  '6d5n',
  'custom',
]);

export const MAX_COMMERCE_SUMMARY_CHARS = 900;

function resolveLocale(locale) {
  return locale === 'vi' ? 'vi' : 'ko';
}

function resolveLocalized(field, lang) {
  if (!field || typeof field !== 'object') return '';
  return lang === 'vi' ? field.vi || field.ko || '' : field.ko || field.vi || '';
}

function stripDisallowedControls(text) {
  if (typeof text !== 'string') return '';
  // Preserve LF (\n) for multi-line readability while stripping all other Unicode control chars
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/(?!\n)\p{Cc}/gu, '')
    .normalize('NFC')
    .trim();
}

function truncateCleanly(text, maxChars) {
  const normalized = stripDisallowedControls(text);
  if (normalized.length <= maxChars) {
    return normalized;
  }
  return `${normalized.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`.normalize('NFC');
}

/**
 * Maps a product category strictly onto verified `ENTRY_SOURCES` from `@superez/contracts`.
 */
export function resolveCommerceEntrySource(category) {
  const candidate =
    category === PRODUCT_CATEGORIES.PRIVATE_PACKAGE ||
    category === PRODUCT_CATEGORIES.DAILY_TOUR
      ? 'signature-journey'
      : 'premium-services';

  return ENTRY_SOURCE_SET.has(candidate) ? candidate : 'direct';
}

/**
 * Maps product duration metadata onto `QuoteModal` / `ConsultationContext` duration keys.
 */
export function mapProductToDurationKey(product) {
  const explicitKey = product?.duration?.consultationDurationKey;
  if (typeof explicitKey === 'string' && VALID_DURATION_KEYS.has(explicitKey)) {
    return explicitKey;
  }

  const nights = product?.duration?.nights;
  const days = product?.duration?.days;
  if (Number.isSafeInteger(nights) && Number.isSafeInteger(days)) {
    const derived = `${days}d${nights}n`;
    if (VALID_DURATION_KEYS.has(derived)) {
      return derived;
    }
  }

  return 'custom';
}

/**
 * Maps traveler / passenger / unit counts onto `QuoteModal` `<select name="travelGroup">`
 * option values ('1' | '2' | '3-5' | '6-10' | '10+').
 */
export function mapSelectionToTravelerBucket(product, selection = {}) {
  const model = product?.pricingConfig?.model;
  let totalCount = null;

  if (model === PRICING_MODELS.PER_VEHICLE) {
    if (Number.isSafeInteger(selection?.passengers) && selection.passengers >= 1) {
      totalCount = selection.passengers;
    }
  } else if (model === PRICING_MODELS.PER_UNIT) {
    if (Number.isSafeInteger(selection?.quantity) && selection.quantity >= 1) {
      totalCount = selection.quantity;
    }
  } else {
    const adults = Number.isSafeInteger(selection?.adults) ? selection.adults : 0;
    const children = Number.isSafeInteger(selection?.children) ? selection.children : 0;
    if (adults + children >= 1) {
      totalCount = adults + children;
    }
  }

  if (totalCount === null || totalCount <= 0) {
    return '2';
  }
  if (totalCount === 1) return '1';
  if (totalCount === 2) return '2';
  if (totalCount <= 5) return '3-5';
  if (totalCount <= 10) return '6-10';
  return '10+';
}

/**
 * Validates an optional ISO calendar date (`YYYY-MM-DD`) and rejects past or impossible dates.
 */
export function sanitizeRequestedDepartureDate(rawDate, today = seoulToday()) {
  if (typeof rawDate !== 'string') return '';
  const trimmed = rawDate.trim();
  if (!trimmed) return '';
  if (!isValidCalendarDate(trimmed)) return '';
  if (trimmed < today) return '';
  return trimmed;
}

function summarizeSelectedOptions(product, selection, lang) {
  if (!Array.isArray(product?.optionGroups) || !selection?.options) {
    return [];
  }

  const lines = [];
  for (const group of product.optionGroups) {
    const rawChosen = selection.options[group.id];
    if (rawChosen === undefined || rawChosen === null || rawChosen === '') continue;

    const groupLabel = resolveLocalized(group.label, lang);
    if (group.kind === OPTION_GROUP_KINDS.SINGLE_SELECT) {
      const matched = group.options?.find((opt) => opt.id === rawChosen);
      if (matched) {
        lines.push(`${groupLabel}: ${resolveLocalized(matched.label, lang)}`);
      }
    } else if (group.kind === OPTION_GROUP_KINDS.MULTI_ADDON && Array.isArray(rawChosen)) {
      const labels = rawChosen
        .map((id) => group.options?.find((opt) => opt.id === id))
        .filter(Boolean)
        .map((opt) => resolveLocalized(opt.label, lang));
      if (labels.length > 0) {
        lines.push(`${groupLabel}: ${labels.join(', ')}`);
      }
    }
  }
  return lines;
}

function summarizeQuantities(product, selection, lang) {
  const model = product?.pricingConfig?.model;

  if (model === PRICING_MODELS.PER_VEHICLE) {
    const pax = Number.isSafeInteger(selection?.passengers) ? selection.passengers : null;
    const vehicles = Number.isSafeInteger(selection?.vehicles) ? selection.vehicles : 1;
    if (!pax) return null;
    return lang === 'vi'
      ? `Hành khách: ${pax} khách · Số xe: ${vehicles} xe`
      : `탑승 인원: ${pax}명 · 차량 ${vehicles}대`;
  }

  if (model === PRICING_MODELS.PER_UNIT) {
    const qty = Number.isSafeInteger(selection?.quantity) ? selection.quantity : null;
    if (!qty) return null;
    return lang === 'vi' ? `Số lượng đăng ký: ${qty}` : `신청 수량: ${qty}매`;
  }

  const adults = Number.isSafeInteger(selection?.adults) ? selection.adults : null;
  const children = Number.isSafeInteger(selection?.children) ? selection.children : 0;
  if (!adults) return null;

  const heights =
    children > 0 && Array.isArray(selection?.childHeightsCm) && selection.childHeightsCm.length > 0
      ? ` (${selection.childHeightsCm.map((h) => `${h}cm`).join(', ')})`
      : '';

  if (lang === 'vi') {
    return children > 0
      ? `Số khách: Người lớn ${adults} · Trẻ em ${children}${heights}`
      : `Số khách: Người lớn ${adults}`;
  }

  return children > 0
    ? `인원 구성: 성인 ${adults}명 · 아동 ${children}명${heights}`
    : `인원 구성: 성인 ${adults}명`;
}

/**
 * Builds a bounded (`<= 900` chars), NFC-normalized, human-readable summary for `specialRequests`.
 * Prepends an unmistakable illustrative header whenever `product.isIllustrative === true`.
 */
export function buildCommerceSpecialRequestsSummary({
  product,
  selection = {},
  calculationOutcome = null,
  locale = 'ko',
  userNote = '',
  maxLength = MAX_COMMERCE_SUMMARY_CHARS,
} = {}) {
  const lang = resolveLocale(locale);
  const safeLimit = Math.min(
    MAX_COMMERCE_SUMMARY_CHARS,
    Number.isSafeInteger(maxLength) && maxLength > 40 ? maxLength : MAX_COMMERCE_SUMMARY_CHARS
  );

  const lines = [];

  if (product?.isIllustrative) {
    lines.push(
      lang === 'vi'
        ? '[Tư vấn sản phẩm minh họa / Báo giá tham khảo]'
        : '[예시 상품 상담 / 참고 견적]'
    );
  }

  const title = resolveLocalized(product?.title, lang);
  if (title && product?.id) {
    lines.push(
      lang === 'vi'
        ? `Sản phẩm quan tâm: ${title} (${product.id})`
        : `문의 상품: ${title} (${product.id})`
    );
  }

  const qtyLine = summarizeQuantities(product, selection, lang);
  if (qtyLine) {
    lines.push(qtyLine);
  }

  const optionLines = summarizeSelectedOptions(product, selection, lang);
  for (const optLine of optionLines) {
    lines.push(optLine);
  }

  if (calculationOutcome) {
    const formatted = formatCalculationOutcome(calculationOutcome, lang);
    lines.push(
      lang === 'vi'
        ? `Chi phí tham khảo: ${formatted.primaryText}`
        : `참고 견적 상태: ${formatted.primaryText}`
    );
  }

  const cleanUserNote = stripDisallowedControls(userNote);
  if (cleanUserNote) {
    lines.push(lang === 'vi' ? `Ghi chú thêm: ${cleanUserNote}` : `추가 요청: ${cleanUserNote}`);
  }

  return truncateCleanly(lines.join('\n'), safeLimit);
}

/**
 * Primary adapter entry point: validates product visibility & booking capability,
 * evaluates current selection price, and constructs `openNewConsultation(options)` payload.
 */
export function buildConsultationOptionsFromCommerce({
  product,
  selection = {},
  locale = 'ko',
  visibilityContext,
  entryRoute = '/destinations/da-nang',
  today = seoulToday(),
  userNote = '',
} = {}) {
  if (!product || typeof product !== 'object') {
    return Object.freeze({
      ok: false,
      reasonCode: 'INVALID_PRODUCT',
      capability: null,
      calculationOutcome: null,
      consultationOptions: null,
    });
  }

  const publication = evaluateProductPublication(product, visibilityContext);
  if (!publication.visible) {
    return Object.freeze({
      ok: false,
      reasonCode: publication.reasonCode,
      capability: null,
      calculationOutcome: null,
      consultationOptions: null,
    });
  }

  const capability = resolveBookingCapability(product, {
    visibilityContext,
    entryRoute,
  });

  if (capability.actionAvailability === ACTION_AVAILABILITY.UNAVAILABLE) {
    return Object.freeze({
      ok: false,
      reasonCode: capability.reasonCode,
      capability,
      calculationOutcome: null,
      consultationOptions: null,
    });
  }

  const lang = resolveLocale(locale);
  const rawSelection = selection && typeof selection === 'object' ? selection : {};
  const departureDate = sanitizeRequestedDepartureDate(rawSelection.requestedDate, today);

  // Strip invalid/past date before pricing evaluation so calculator never rejects an optional blank/past UI date
  const calculatorSelection = { ...rawSelection };
  if (departureDate) {
    calculatorSelection.requestedDate = departureDate;
  } else {
    delete calculatorSelection.requestedDate;
  }

  const evaluated = calculateProductPrice(product, calculatorSelection);
  const calculationOutcome =
    evaluated.status === CALCULATION_STATUS.INVALID_SELECTION
      ? getProductStartingPrice(product)
      : evaluated;

  const destinationId = DESTINATION_SET.has(product.destinationId) ? product.destinationId : '';
  const source = resolveCommerceEntrySource(product.category);
  const tourTitle = resolveLocalized(product.title, lang);
  const duration = mapProductToDurationKey(product);
  const travelers = mapSelectionToTravelerBucket(product, calculatorSelection);
  const specialRequests = buildCommerceSpecialRequestsSummary({
    product,
    selection: calculatorSelection,
    calculationOutcome,
    locale: lang,
    userNote,
  });

  const adults = Number.isSafeInteger(calculatorSelection.adults)
    ? calculatorSelection.adults
    : null;
  const children = Number.isSafeInteger(calculatorSelection.children)
    ? calculatorSelection.children
    : 0;

  const tripSnapshot =
    destinationId && adults !== null && adults >= 1 && children >= 0
      ? Object.freeze({
          destinationId,
          guests: Object.freeze({ adults, children }),
        })
      : null;

  const consultationOptions = Object.freeze({
    source,
    destinationId,
    tourId: product.id,
    tourTitle,
    duration,
    travelers,
    departureDate,
    specialRequests,
    ...(tripSnapshot ? { tripSnapshot } : {}),
  });

  return Object.freeze({
    ok: true,
    reasonCode: null,
    capability,
    calculationOutcome,
    consultationOptions,
  });
}

/**
 * Section-level inquiry helper for collection footer CTAs (e.g., "전체 패키지 맞춤 상담 문의").
 */
export function buildCollectionInquiryOptions({
  destinationId = 'da-nang',
  category = PRODUCT_CATEGORIES.PRIVATE_PACKAGE,
  locale = 'ko',
} = {}) {
  const lang = resolveLocale(locale);
  const safeDestinationId = DESTINATION_SET.has(destinationId) ? destinationId : '';
  const source = resolveCommerceEntrySource(category);

  const categoryLabels = {
    [PRODUCT_CATEGORIES.PRIVATE_PACKAGE]: {
      ko: '프라이빗 단독 패키지 맞춤 설계 문의',
      vi: 'Tư vấn thiết kế gói tour riêng trọn gói',
    },
    [PRODUCT_CATEGORIES.DAILY_TOUR]: {
      ko: '프라이빗 데이투어 희망 코스 문의',
      vi: 'Tư vấn lộ trình tour riêng trong ngày',
    },
    [PRODUCT_CATEGORIES.VOUCHER]: {
      ko: '다이닝 · 스파 바우처 사전 예약 문의',
      vi: 'Tư vấn đặt chỗ voucher Ẩm thực & Spa',
    },
    [PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL]: {
      ko: '여행 필수 서비스 묶음 상담 문의',
      vi: 'Tư vấn gộp dịch vụ thiết yếu du lịch',
    },
  };

  const labelPair =
    categoryLabels[category] || categoryLabels[PRODUCT_CATEGORIES.PRIVATE_PACKAGE];

  return Object.freeze({
    source,
    destinationId: safeDestinationId,
    duration: category === PRODUCT_CATEGORIES.PRIVATE_PACKAGE ? '4d3n' : 'custom',
    travelers: '2',
    departureDate: '',
    specialRequests: truncateCleanly(labelPair[lang], MAX_COMMERCE_SUMMARY_CHARS),
  });
}
