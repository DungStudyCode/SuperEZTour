import {TRAVEL_STYLE_LABELS} from '@superez/contracts';
import { computeContentCompleteness } from './content/ContentValidation.ts';
import { getCategoryContentConfig } from './content/contentConfig.ts';
import type { CatalogContent, CatalogDraft, Publication, TourPricing } from './drafts.ts';
import type { MediaImageItem, MediaVideoItem } from './media/types.ts';

export type Locale = 'vi' | 'ko';

export type OverviewImageItem = {
  id: string;
  url: string;
  altVi: string;
  altKo: string;
  isCover: boolean;
};

export type OverviewMediaSummary = {
  coverImage: OverviewImageItem | null;
  allImages: OverviewImageItem[];
  visibleThumbs: OverviewImageItem[];
  overflowCount: number;
  imageCount: number;
  videoCount: number;
};

export type OverviewPriceSummary = {
  kind: 'priced' | 'quote-only' | 'invalid-quote';
  amount: number | null;
  currency: 'KRW' | 'VND';
  isStarting: boolean;
  unitVi: string;
  unitKo: string;
  modeVi: string;
  modeKo: string;
  tierCount: number;
  noteVi: string | null;
  noteKo: string | null;
};

export type CompletenessStatus = 'complete' | 'incomplete' | 'unset' | 'developing';

export type CompletenessItem = {
  id: 'classification' | 'finance' | 'media' | 'intro' | 'program' | 'addons' | 'services' | 'policy';
  targetSection: string | null;
  labelVi: string;
  labelKo: string;
  status: CompletenessStatus;
  detailVi: string;
  detailKo: string;
};

export type ProductCompletenessSummary = {
  items: CompletenessItem[];
  completedCount: number;
  implementedCount: number;
  developingCount: number;
  percent: number;
};

export type PlacementKey = 'marketplace' | 'homepage' | 'destination';

export type PlacementVisibilityState = 'live' | 'configured-ready' | 'configured-blocked' | 'unconfigured';

export type PlacementVisibilityItem = {
  key: PlacementKey;
  labelVi: string;
  labelKo: string;
  configured: boolean;
  publiclyVisible: boolean;
  state: PlacementVisibilityState;
  statusVi: string;
  statusKo: string;
  hintVi: string;
  hintKo: string;
};

export type WebsiteVisibilitySummary = {
  publication: Publication;
  salesStatus: 'closed' | 'inquiry' | 'open';
  isPublished: boolean;
  isEligibleToPublish: boolean;
  missingRequirements: { vi: string; ko: string }[];
  configuredCount: number;
  liveCount: number;
  placements: PlacementVisibilityItem[];
};

export const DESTINATION_LABELS: Record<string, { vi: string; ko: string }> = {
  'ha-noi': { vi: 'Hà Nội', ko: '하노이' },
  'da-nang': { vi: 'Đà Nẵng', ko: '다낭' },
  'sa-pa': { vi: 'Sa Pa', ko: '사파' },
  'ha-long': { vi: 'Hạ Long', ko: '하롱' },
  'ninh-binh': { vi: 'Ninh Bình', ko: '닌빈' },
  hue: { vi: 'Huế', ko: '후에' },
  'nha-trang': { vi: 'Nha Trang', ko: '나트랑' },
  'da-lat': { vi: 'Đà Lạt', ko: '달랏' },
  'ho-chi-minh': { vi: 'Hồ Chí Minh', ko: '호찌민' },
  'phu-quoc': { vi: 'Phú Quốc', ko: '푸꾸옥' },
};

export const SERVICE_FORMAT_LABELS: Record<string, { vi: string; ko: string }> = {
  'multi-day': { vi: 'Tour nhiều ngày', ko: '다일 투어' },
  day: { vi: 'Tour trong ngày', ko: '당일 투어' },
  flexible: { vi: 'Tour thiết kế theo yêu cầu', ko: '맞춤 일정 투어' },
  'half-day': { vi: 'Nửa ngày', ko: '반일' },
  'single-use': { vi: 'Một lần', ko: '1회' },
};

export const SERVICE_MODE_LABELS: Record<string, { vi: string; ko: string }> = {
  package: { vi: 'Tour trọn gói', ko: '올인클루시브 패키지' },
  'land-tour': { vi: 'Land tour (Không gồm vé máy bay)', ko: '랜드 투어 (항공권 미포함)' },
  custom: { vi: 'Dịch vụ linh hoạt theo yêu cầu', ko: '맞춤형 유연 서비스' },
};

export const TOUR_STYLE_LABELS = TRAVEL_STYLE_LABELS;

const nonEmpty = (value: string | null | undefined): boolean => typeof value === 'string' && value.trim().length > 0;

export function getDestinationLabel(destination: string | null | undefined, locale: Locale): string | null {
  if (!nonEmpty(destination)) return null;
  const entry = DESTINATION_LABELS[destination!];
  if (!entry) return destination!;
  return locale === 'ko' ? entry.ko : entry.vi;
}

export function getServiceFormatLabel(serviceFormat: string | null | undefined, locale: Locale): string | null {
  if (!nonEmpty(serviceFormat)) return null;
  const entry = SERVICE_FORMAT_LABELS[serviceFormat!];
  if (!entry) return serviceFormat!;
  return locale === 'ko' ? entry.ko : entry.vi;
}

export function getServiceModeLabel(serviceMode: string | null | undefined, locale: Locale): string | null {
  if (!nonEmpty(serviceMode)) return null;
  const entry = SERVICE_MODE_LABELS[serviceMode!];
  if (!entry) return serviceMode!;
  return locale === 'ko' ? entry.ko : entry.vi;
}

export function getStyleLabels(styles: string[] | undefined, locale: Locale): string[] {
  if (!styles?.length) return [];
  return styles.map((key) => {
    const entry = TOUR_STYLE_LABELS[key];
    return entry ? (locale === 'ko' ? entry.ko : entry.vi) : key;
  });
}

export function formatTourDuration(
  serviceFormat: string | null | undefined,
  durationMinutes: string | number | null | undefined,
  locale: Locale,
  durationNights?: string | number | null
): string | null {
  if (serviceFormat === 'flexible') {
    return locale === 'ko' ? '맞춤 일정' : 'Thời lượng theo yêu cầu';
  }
  const minutes = typeof durationMinutes === 'string' ? (durationMinutes.trim() ? Number(durationMinutes) : NaN) : Number(durationMinutes);
  const nightsVal =
    durationNights === undefined || durationNights === null || durationNights === ''
      ? null
      : Number(durationNights);
  const hasExplicitNights = nightsVal !== null && Number.isInteger(nightsVal) && nightsVal >= 0;

  if (!Number.isFinite(minutes) || minutes <= 0) {
    if (serviceFormat === 'day') return locale === 'ko' ? '당일' : 'Trong ngày';
    if (serviceFormat === 'half-day') return locale === 'ko' ? '반일' : 'Nửa ngày';
    return null;
  }

  if (serviceFormat === 'multi-day' || (minutes >= 1440 && minutes % 1440 === 0)) {
    const days = Math.max(1, Math.round(minutes / 1440));
    if (days >= 2) {
      if (hasExplicitNights) {
        return locale === 'ko' ? `${nightsVal}박 ${days}일` : `${days} ngày ${nightsVal} đêm (${days}N${nightsVal}Đ)`;
      }
      return locale === 'ko' ? `${days}일` : `${days} ngày`;
    }
    return locale === 'ko' ? '당일 (1일)' : '1 ngày (Trong ngày)';
  }

  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  const parts: string[] = [];
  if (hours > 0) parts.push(locale === 'ko' ? `${hours}시간` : `${hours} giờ`);
  if (mins > 0) parts.push(locale === 'ko' ? `${mins}분` : `${mins} phút`);
  const timeText = parts.join(' ');
  if (!timeText) return null;

  if (serviceFormat === 'day') return locale === 'ko' ? `${timeText} (당일)` : `${timeText} (Trong ngày)`;
  if (serviceFormat === 'half-day') return locale === 'ko' ? `${timeText} (반일)` : `${timeText} (Nửa ngày)`;
  return timeText;
}

export function formatGuestRange(
  minGuests: number | null | undefined,
  maxGuests: number | null | undefined,
  locale: Locale
): string | null {
  const hasMin = typeof minGuests === 'number' && Number.isInteger(minGuests) && minGuests >= 1;
  const hasMax = typeof maxGuests === 'number' && Number.isInteger(maxGuests) && maxGuests >= 1;
  if (hasMin && hasMax) {
    if (minGuests === maxGuests) {
      return locale === 'ko' ? `${minGuests}명` : `${minGuests} khách`;
    }
    return locale === 'ko' ? `${minGuests}~${maxGuests}명` : `${minGuests} – ${maxGuests} khách`;
  }
  if (hasMin) return locale === 'ko' ? `최소 ${minGuests}명` : `Tối thiểu ${minGuests} khách`;
  if (hasMax) return locale === 'ko' ? `최대 ${maxGuests}명` : `Tối đa ${maxGuests} khách`;
  return null;
}

export function buildOverviewMedia(
  cover: string | null | undefined,
  gallery: Pick<MediaImageItem, 'id' | 'url' | 'altVi' | 'altKo'>[],
  videos: Pick<MediaVideoItem, 'id'>[]
): OverviewMediaSummary {
  const normalizedCover = nonEmpty(cover) ? cover!.trim() : null;
  const seen = new Set<string>();
  const allImages: OverviewImageItem[] = [];

  let coverImage: OverviewImageItem | null = null;

  if (normalizedCover) {
    const matchingGallery = gallery.find((item) => item.url === normalizedCover);
    coverImage = {
      id: matchingGallery?.id ?? 'overview-cover',
      url: normalizedCover,
      altVi: matchingGallery?.altVi ?? '',
      altKo: matchingGallery?.altKo ?? '',
      isCover: true,
    };
    seen.add(normalizedCover);
    allImages.push(coverImage);
  }

  for (const image of gallery) {
    if (!nonEmpty(image.url) || seen.has(image.url)) continue;
    seen.add(image.url);
    allImages.push({
      id: image.id,
      url: image.url,
      altVi: image.altVi,
      altKo: image.altKo,
      isCover: false,
    });
  }

  const maxThumbs = 5;
  const overflowCount = allImages.length > maxThumbs ? allImages.length - (maxThumbs - 1) : 0;
  const visibleThumbs = allImages.slice(0, maxThumbs);

  return {
    coverImage,
    allImages,
    visibleThumbs,
    overflowCount,
    imageCount: allImages.length,
    videoCount: videos.length,
  };
}

export function isStructuredPricingValid(
  pricing: TourPricing,
  options?: { hasSavedPricing?: boolean; pricingDirty?: boolean; savedPriceMode?: string | null; savedPriceAmount?: number | null }
): { configured: boolean; valid: boolean; isQuoteOnly: boolean } {
  const hasSavedPricing = Boolean(options?.hasSavedPricing);
  const pricingDirty = Boolean(options?.pricingDirty);
  const savedPriceMode = options?.savedPriceMode ?? null;
  const savedPriceAmount = options?.savedPriceAmount ?? null;

  if (!hasSavedPricing && !pricingDirty) {
    if (!savedPriceMode && savedPriceAmount == null) {
      return { configured: false, valid: false, isQuoteOnly: false };
    }
    if (savedPriceMode === 'quote-only') {
      return { configured: true, valid: true, isQuoteOnly: true };
    }
    if ((savedPriceMode === 'fixed' || savedPriceMode === 'starting') && typeof savedPriceAmount === 'number' && savedPriceAmount > 0) {
      const hasBounds = pricing.minGuests !== null && pricing.maxGuests !== null && pricing.minGuests >= 1 && pricing.maxGuests >= pricing.minGuests;
      return { configured: true, valid: hasBounds || savedPriceMode === 'fixed' || savedPriceMode === 'starting', isQuoteOnly: false };
    }
    return { configured: true, valid: false, isQuoteOnly: false };
  }

  if (pricing.mode === 'quote-only') {
    return { configured: true, valid: true, isQuoteOnly: true };
  }

  const min = pricing.minGuests;
  const max = pricing.maxGuests;
  const hasBounds = min !== null && max !== null && Number.isInteger(min) && Number.isInteger(max) && min >= 1 && max >= min && max <= 1000;

  if (pricing.mode === 'fixed') {
    const hasAmount = pricing.fixed !== null && Number.isInteger(pricing.fixed) && pricing.fixed > 0;
    return {
      configured: hasAmount || min !== null || max !== null,
      valid: hasBounds && hasAmount,
      isQuoteOnly: false,
    };
  }

  if (pricing.mode === 'group') {
    const hasGroupAmount = pricing.groupAmount != null && Number.isInteger(pricing.groupAmount) && pricing.groupAmount > 0;
    return {
      configured: hasGroupAmount || min !== null || max !== null,
      valid: hasBounds && hasGroupAmount,
      isQuoteOnly: false,
    };
  }

  const tiers = [...pricing.tiers].sort((a, b) => a.from - b.from);
  const anyInput = tiers.length > 0 || min !== null || max !== null;
  if (!hasBounds || !tiers.length) {
    return { configured: anyInput, valid: false, isQuoteOnly: false };
  }

  const tiersValid =
    tiers[0].from === min &&
    tiers[tiers.length - 1].to === max &&
    tiers.every((tier, index) => {
      if (!Number.isInteger(tier.from) || !Number.isInteger(tier.to) || !Number.isInteger(tier.amount)) return false;
      if (tier.from < 1 || tier.to < tier.from || tier.amount < 1) return false;
      if (tier.from < min! || tier.to > max!) return false;
      if (index > 0 && tier.from !== tiers[index - 1].to + 1) return false;
      return true;
    });

  return { configured: true, valid: tiersValid, isQuoteOnly: false };
}

export function resolveOverviewPricing(input: {
  pricing: TourPricing;
  pricingDirty: boolean;
  hasSavedPricing: boolean;
  savedPriceMode?: string | null;
  savedPriceAmount?: number | null;
  savedPriceUnit?: string | null;
  savedPriceCurrency?: 'KRW' | 'VND';
  previewReference?: number | null;
  previewInvalid?: boolean;
}): OverviewPriceSummary {
  const { pricing, pricingDirty, hasSavedPricing, savedPriceMode, savedPriceAmount, savedPriceUnit, savedPriceCurrency, previewReference, previewInvalid } = input;
  const currency = !hasSavedPricing && !pricingDirty ? (savedPriceCurrency ?? pricing.currency) : pricing.currency;

  if (!pricingDirty && !hasSavedPricing && savedPriceMode && savedPriceMode !== 'quote-only' && typeof savedPriceAmount === 'number' && savedPriceAmount > 0) {
    const isStarting = savedPriceMode === 'starting';
    const isGroup = savedPriceUnit === 'group';
    return {
      kind: 'priced',
      amount: savedPriceAmount,
      currency,
      isStarting,
      unitVi: isGroup ? 'trọn đoàn' : 'mỗi khách',
      unitKo: isGroup ? '단체' : '1인 기준',
      modeVi: isStarting ? 'Giá theo số lượng khách' : isGroup ? 'Giá trọn đoàn' : 'Giá cố định trên mỗi khách',
      modeKo: isStarting ? '인원별 요금' : isGroup ? '단체 총 요금' : '1인 고정 요금',
      tierCount: pricing.tiers.length,
      noteVi: null,
      noteKo: null,
    };
  }

  if (pricing.mode === 'quote-only') {
    return {
      kind: 'quote-only',
      amount: null,
      currency,
      isStarting: false,
      unitVi: 'Theo báo giá',
      unitKo: '견적 기준',
      modeVi: 'Liên hệ báo giá',
      modeKo: '요금 문의',
      tierCount: 0,
      noteVi: null,
      noteKo: null,
    };
  }

  const check = isStructuredPricingValid(pricing, { hasSavedPricing, pricingDirty, savedPriceMode, savedPriceAmount });
  const fallbackSaved = !pricingDirty && typeof savedPriceAmount === 'number' && savedPriceAmount > 0 ? savedPriceAmount : null;
  const fixedAmount = pricing.mode === 'fixed' ? (pricing.fixed && pricing.fixed > 0 ? pricing.fixed : null) : null;
  const groupAmount = pricing.mode === 'group' ? (pricing.groupAmount && pricing.groupAmount > 0 ? pricing.groupAmount : null) : null;
  const resolvedAmount = previewInvalid ? null : (previewReference ?? fallbackSaved ?? fixedAmount ?? groupAmount);

  if (pricing.mode === 'fixed') {
    if (resolvedAmount && resolvedAmount > 0) {
      return {
        kind: 'priced',
        amount: resolvedAmount,
        currency,
        isStarting: false,
        unitVi: 'mỗi khách',
        unitKo: '1인 기준',
        modeVi: 'Giá cố định trên mỗi khách',
        modeKo: '1인 고정 요금',
        tierCount: 0,
        noteVi: check.valid ? null : 'Cần hoàn thiện đầy đủ khoảng khách trong Quản lý giá.',
        noteKo: check.valid ? null : '가격 관리에서 인원 범위를 완료해 주세요.',
      };
    }
    return {
      kind: 'invalid-quote',
      amount: null,
      currency,
      isStarting: false,
      unitVi: 'mỗi khách',
      unitKo: '1인 기준',
      modeVi: 'Giá cố định trên mỗi khách',
      modeKo: '1인 고정 요금',
      tierCount: 0,
      noteVi: 'Chưa có giá bán hợp lệ — đang hiển thị trạng thái Liên hệ báo giá.',
      noteKo: '유효한 판매가가 없어 요금 문의 상태로 표시됩니다.',
    };
  }

  if (pricing.mode === 'group') {
    if (resolvedAmount && resolvedAmount > 0) {
      return {
        kind: 'priced',
        amount: resolvedAmount,
        currency,
        isStarting: false,
        unitVi: 'trọn đoàn',
        unitKo: '단체',
        modeVi: 'Giá trọn đoàn',
        modeKo: '단체 총 요금',
        tierCount: 0,
        noteVi: check.valid ? null : 'Cần hoàn thiện quy mô đoàn tại Thông tin & phân loại.',
        noteKo: check.valid ? null : '정보 및 분류에서 인원 범위를 완료해 주세요.',
      };
    }
    return {
      kind: 'invalid-quote',
      amount: null,
      currency,
      isStarting: false,
      unitVi: 'trọn đoàn',
      unitKo: '단체',
      modeVi: 'Giá trọn đoàn',
      modeKo: '단체 총 요금',
      tierCount: 0,
      noteVi: 'Chưa có giá trọn đoàn hợp lệ — đang hiển thị trạng thái Liên hệ báo giá.',
      noteKo: '유효한 단체 총 요금이 없어 요금 문의 상태로 표시됩니다.',
    };
  }

  // tiered mode
  if (resolvedAmount && resolvedAmount > 0) {
    return {
      kind: 'priced',
      amount: resolvedAmount,
      currency,
      isStarting: true,
      unitVi: 'mỗi khách',
      unitKo: '1인 기준',
      modeVi: 'Giá theo số lượng khách',
      modeKo: '인원별 요금',
      tierCount: pricing.tiers.length,
      noteVi: check.valid ? null : 'Cần kiểm tra lại các khoảng số lượng khách trong Quản lý giá.',
      noteKo: check.valid ? null : '가격 관리에서 인원 구간 구성을 확인해 주세요.',
    };
  }

  return {
    kind: 'invalid-quote',
    amount: null,
    currency,
    isStarting: true,
    unitVi: 'mỗi khách',
    unitKo: '1인 기준',
    modeVi: 'Giá theo số lượng khách',
    modeKo: '인원별 요금',
    tierCount: pricing.tiers.length,
    noteVi: 'Chưa có mức giá hợp lệ cho các khoảng khách — đang hiển thị Liên hệ báo giá.',
    noteKo: '유효한 인원별 요금이 없어 요금 문의 상태로 표시됩니다.',
  };
}

export function evaluateProductCompleteness(input: {
  destination: string;
  serviceFormat: string;
  durationMinutes: string;
  styles: string[];
  pricing: TourPricing;
  pricingDirty: boolean;
  hasSavedPricing: boolean;
  savedPriceMode?: string | null;
  savedPriceAmount?: number | null;
  cover?: string | null;
  gallery: Pick<MediaImageItem, 'id' | 'url' | 'altVi' | 'altKo'>[];
  videos: Pick<MediaVideoItem, 'id'>[];
  fields: {
    nameVi: string;
    nameKo: string;
    summaryVi: string;
    summaryKo: string;
    overviewVi: string;
    overviewKo: string;
  };
  structuredDays?: number;
  itineraryExceedsDuration?: boolean;
  contentItems: CatalogContent[];
}): ProductCompletenessSummary {
  const {
    destination,
    serviceFormat,
    durationMinutes,
    styles,
    pricing,
    pricingDirty,
    hasSavedPricing,
    savedPriceMode,
    savedPriceAmount,
    cover,
    gallery,
    videos,
    fields,
    contentItems,
  } = input;

  // 1. Thông tin & phân loại
  const durVal = durationMinutes.trim() ? Number(durationMinutes) : NaN;
  const hasDuration = serviceFormat === 'flexible' || (Number.isFinite(durVal) && durVal > 0);
  const hasGuestBounds =
    pricing.minGuests !== null &&
    pricing.maxGuests !== null &&
    Number.isInteger(pricing.minGuests) &&
    Number.isInteger(pricing.maxGuests) &&
    pricing.minGuests >= 1 &&
    pricing.maxGuests >= pricing.minGuests;
  const classChecks = [
    nonEmpty(destination),
    nonEmpty(serviceFormat),
    hasDuration,
    hasGuestBounds,
    styles.length > 0,
  ];
  const classDone = classChecks.filter(Boolean).length;
  const classificationStatus: CompletenessStatus =
    classDone === classChecks.length ? 'complete' : classDone > 0 ? 'incomplete' : 'unset';

  // 2. Quản lý giá
  const priceEval = isStructuredPricingValid(pricing, { hasSavedPricing, pricingDirty, savedPriceMode, savedPriceAmount });
  const pricingStatus: CompletenessStatus = !priceEval.configured ? 'unset' : priceEval.valid ? 'complete' : 'incomplete';

  // 3. Hình ảnh & Video
  const mediaSummary = buildOverviewMedia(cover, gallery, videos);
  const allGalleryAltValid = mediaSummary.allImages.length > 0 && mediaSummary.allImages.every((img) => nonEmpty(img.altVi) && nonEmpty(img.altKo));
  const mediaPresent = Boolean(mediaSummary.coverImage) || mediaSummary.imageCount > 0 || mediaSummary.videoCount > 0;
  const mediaStatus: CompletenessStatus = !mediaPresent
    ? 'unset'
    : mediaSummary.coverImage && mediaSummary.imageCount > 0 && allGalleryAltValid
      ? 'complete'
      : 'incomplete';

  // 4. Nội dung song ngữ
  const cfg = getCategoryContentConfig('private-tours');
  const highlights = contentItems.filter((item) => item.kind === 'highlight');
  const contentEval = computeContentCompleteness(fields, highlights, {
    nameMax: cfg.nameMax,
    summaryMax: cfg.summaryMax,
    overviewMax: cfg.overviewMax,
  });
  const anyContentEntered =
    contentEval.vi.checks.some((c) => c.entered) || contentEval.ko.checks.some((c) => c.entered);
  const introStatus: CompletenessStatus = !anyContentEntered
    ? 'unset'
    : contentEval.vi.completedCount === contentEval.vi.totalCount &&
        contentEval.ko.completedCount === contentEval.ko.totalCount
      ? 'complete'
      : 'incomplete';

  // 5. Lịch trình
  const itinerary = contentItems.filter((item) => item.kind === 'section');
  const itineraryCount = input.structuredDays || itinerary.length;
  const itineraryValid = Boolean(input.structuredDays) || itinerary.length > 0 &&
    itinerary.every(
      (item) => nonEmpty(item.headingVi) && nonEmpty(item.headingKo) && nonEmpty(item.bodyVi) && nonEmpty(item.bodyKo)
    );
  const programStatus: CompletenessStatus = itineraryCount === 0 ? 'unset' : itineraryValid && !input.itineraryExceedsDuration ? 'complete' : 'incomplete';

  // 6. Dịch vụ đi kèm (chưa hỗ trợ trong API/Editor)
  const addonsStatus: CompletenessStatus = 'developing';

  // 7. Bao gồm / Không bao gồm
  const included = contentItems.filter((item) => item.kind === 'included');
  const excluded = contentItems.filter((item) => item.kind === 'excluded');
  const bothServicesPresent = included.length > 0 && excluded.length > 0;
  const servicesValid =
    bothServicesPresent &&
    included.every((item) => nonEmpty(item.bodyVi) && nonEmpty(item.bodyKo)) &&
    excluded.every((item) => nonEmpty(item.bodyVi) && nonEmpty(item.bodyKo));
  const servicesStatus: CompletenessStatus =
    included.length === 0 && excluded.length === 0 ? 'unset' : servicesValid ? 'complete' : 'incomplete';

  // 8. Chính sách & FAQ
  const policies = contentItems.filter((item) => item.kind === 'policy');
  const faqs = contentItems.filter((item) => item.kind === 'faq');
  const bothPolicyPresent = policies.length > 0 && faqs.length > 0;
  const policyValid =
    bothPolicyPresent &&
    policies.every(
      (item) => nonEmpty(item.headingVi) && nonEmpty(item.headingKo) && nonEmpty(item.bodyVi) && nonEmpty(item.bodyKo)
    ) &&
    faqs.every(
      (item) => nonEmpty(item.headingVi) && nonEmpty(item.headingKo) && nonEmpty(item.bodyVi) && nonEmpty(item.bodyKo)
    );
  const policyStatus: CompletenessStatus =
    policies.length === 0 && faqs.length === 0 ? 'unset' : policyValid ? 'complete' : 'incomplete';

  const items: CompletenessItem[] = [
    {
      id: 'classification',
      targetSection: 'classification',
      labelVi: 'Thông tin & phân loại',
      labelKo: '정보 및 분류',
      status: classificationStatus,
      detailVi:
        classificationStatus === 'complete'
          ? '5/5 thông số'
          : classificationStatus === 'unset'
            ? 'Chưa nhập thông số'
            : `${classDone}/5 thông số`,
      detailKo:
        classificationStatus === 'complete'
          ? '5/5 항목 완료'
          : classificationStatus === 'unset'
            ? '분류 미입력'
            : `${classDone}/5 항목 입력됨`,
    },
    {
      id: 'finance',
      targetSection: 'finance',
      labelVi: 'Quản lý giá',
      labelKo: '가격 관리',
      status: pricingStatus,
      detailVi:
        pricingStatus === 'unset'
          ? 'Chưa thiết lập giá'
          : priceEval.isQuoteOnly
            ? 'Liên hệ báo giá'
            : pricingStatus === 'complete'
              ? 'Giá bán hợp lệ'
              : 'Thiếu khoảng khách hoặc mức giá',
      detailKo:
        pricingStatus === 'unset'
          ? '가격 미설정'
          : priceEval.isQuoteOnly
            ? '요금 문의'
            : pricingStatus === 'complete'
              ? '유효 가격 설정됨'
              : '인원 범위 또는 금액 미완료',
    },
    {
      id: 'media',
      targetSection: 'media',
      labelVi: 'Hình ảnh & Video',
      labelKo: '이미지 및 영상',
      status: mediaStatus,
      detailVi:
        mediaStatus === 'unset'
          ? 'Chưa có media'
          : `${mediaSummary.imageCount} ảnh${mediaSummary.videoCount > 0 ? ` · ${mediaSummary.videoCount} video` : ''}${!mediaSummary.coverImage ? ' (thiếu ảnh bìa)' : !allGalleryAltValid ? ' (thiếu Alt KO/VI)' : ''}`,
      detailKo:
        mediaStatus === 'unset'
          ? '미디어 없음'
          : `이미지 ${mediaSummary.imageCount}장${mediaSummary.videoCount > 0 ? ` · 영상 ${mediaSummary.videoCount}개` : ''}${!mediaSummary.coverImage ? ' (대표 이미지 없음)' : !allGalleryAltValid ? ' (Alt 미입력)' : ''}`,
    },
    {
      id: 'intro',
      targetSection: 'intro',
      labelVi: 'Nội dung song ngữ',
      labelKo: '이중 언어 콘텐츠',
      status: introStatus,
      detailVi: `VI ${contentEval.vi.completedCount}/${contentEval.vi.totalCount} · KO ${contentEval.ko.completedCount}/${contentEval.ko.totalCount}`,
      detailKo: `KO ${contentEval.ko.completedCount}/${contentEval.ko.totalCount} · VI ${contentEval.vi.completedCount}/${contentEval.vi.totalCount}`,
    },
    {
      id: 'program',
      targetSection: 'program',
      labelVi: 'Lịch trình',
      labelKo: '일정',
      status: programStatus,
      detailVi:
        programStatus === 'unset'
          ? 'Chưa có lịch trình'
          : programStatus === 'complete'
            ? `${itineraryCount} phần lịch trình`
            : input.itineraryExceedsDuration ? 'Số ngày vượt quá thời lượng tour' : `${itineraryCount} phần (thiếu song ngữ)`,
      detailKo:
        programStatus === 'unset'
          ? '일정 미등록'
          : programStatus === 'complete'
            ? `일정 ${itineraryCount}개 완료`
            : input.itineraryExceedsDuration ? '일정이 투어 기간을 초과합니다' : `일정 ${itineraryCount}개 (이중 언어 미완료)`,
    },
    {
      id: 'addons',
      targetSection: null,
      labelVi: 'Dịch vụ đi kèm',
      labelKo: '부가 서비스',
      status: addonsStatus,
      detailVi: 'Chưa hỗ trợ trong phiên bản hiện tại',
      detailKo: '현재 버전에서 개발 중입니다',
    },
    {
      id: 'services',
      targetSection: 'services',
      labelVi: 'Bao gồm / Không bao gồm',
      labelKo: '포함 / 불포함',
      status: servicesStatus,
      detailVi:
        servicesStatus === 'unset'
          ? 'Chưa có danh mục'
          : servicesStatus === 'complete'
            ? `${included.length} bao gồm · ${excluded.length} không gồm`
            : `${included.length} bao gồm · ${excluded.length} không gồm`,
      detailKo:
        servicesStatus === 'unset'
          ? '항목 미등록'
          : `포함 ${included.length}건 · 불포함 ${excluded.length}건`,
    },
    {
      id: 'policy',
      targetSection: 'policy',
      labelVi: 'Chính sách & FAQ',
      labelKo: '정책 및 FAQ',
      status: policyStatus,
      detailVi:
        policyStatus === 'unset'
          ? 'Chưa có chính sách & FAQ'
          : `${policies.length} chính sách · ${faqs.length} FAQ`,
      detailKo:
        policyStatus === 'unset'
          ? '정책 및 FAQ 미등록'
          : `정책 ${policies.length}건 · FAQ ${faqs.length}건`,
    },
  ];

  const implemented = items.filter((item) => item.status !== 'developing');
  const completedCount = implemented.filter((item) => item.status === 'complete').length;
  const implementedCount = implemented.length;
  const developingCount = items.length - implementedCount;
  const percent = implementedCount > 0 ? Math.round((completedCount / implementedCount) * 100) : 0;

  return {
    items,
    completedCount,
    implementedCount,
    developingCount,
    percent,
  };
}

export function evaluateWebsiteVisibility(input: {
  hasStructuredItinerary?: boolean;
  itineraryExceedsDuration?: boolean;
  publication: Publication;
  salesStatus?: CatalogDraft['salesStatus'];
  placements: string[];
  serviceFormat: string;
  durationMinutes: string;
  cover?: string | null;
  gallery: Pick<MediaImageItem, 'url' | 'altVi' | 'altKo'>[];
  fields: {
    nameVi: string;
    nameKo: string;
    summaryVi: string;
    summaryKo: string;
    overviewVi: string;
    overviewKo: string;
  };
  pricing: TourPricing;
  pricingDirty: boolean;
  hasSavedPricing: boolean;
  savedPriceMode?: string | null;
  savedPriceAmount?: number | null;
  contentItems: CatalogContent[];
}): WebsiteVisibilitySummary {
  const {
    publication,
    salesStatus = 'closed',
    placements,
    serviceFormat,
    durationMinutes,
    cover,
    gallery,
    fields,
    pricing,
    pricingDirty,
    hasSavedPricing,
    savedPriceMode,
    savedPriceAmount,
    contentItems,
  } = input;

  const missingRequirements: { vi: string; ko: string }[] = [];

  const hasBilingualCopy =
    nonEmpty(fields.nameVi) &&
    nonEmpty(fields.nameKo) &&
    nonEmpty(fields.summaryVi) &&
    nonEmpty(fields.summaryKo) &&
    nonEmpty(fields.overviewVi) &&
    nonEmpty(fields.overviewKo);
  if (!hasBilingualCopy) {
    missingRequirements.push({ vi: 'Nội dung song ngữ KO/VI', ko: '한/베 이중 언어 필수 콘텐츠' });
  }

  const normalizedCover = nonEmpty(cover) ? cover!.trim() : null;
  const matchingCover = normalizedCover ? gallery.find((img) => img.url === normalizedCover) : undefined;
  const hasValidCover =
    Boolean(normalizedCover) && (!matchingCover || (nonEmpty(matchingCover.altVi) && nonEmpty(matchingCover.altKo)));
  if (!hasValidCover) {
    missingRequirements.push({ vi: 'Ảnh đại diện hợp lệ', ko: '유효한 대표 이미지' });
  }

  const dur = durationMinutes.trim() ? Number(durationMinutes) : NaN;
  const durationValid = serviceFormat === 'flexible' || (Number.isFinite(dur) && dur > 0);
  if (!nonEmpty(serviceFormat) || !durationValid) {
    missingRequirements.push({ vi: 'Loại tour & thời lượng', ko: '투어 유형 및 소요 시간' });
  }

  if (!input.hasStructuredItinerary && !contentItems.some((item) => item.kind === 'section')) {
    missingRequirements.push({ vi: 'Lịch trình tối thiểu 1 mục', ko: '최소 1개 이상의 일정 항목' });
  }
  if (input.itineraryExceedsDuration) {
    missingRequirements.push({ vi: 'Lịch trình vượt thời lượng', ko: '일정이 투어 기간을 초과합니다' });
  }

  const priceEval = isStructuredPricingValid(pricing, { hasSavedPricing, pricingDirty, savedPriceMode, savedPriceAmount });
  if (!priceEval.configured || !priceEval.valid) {
    missingRequirements.push({ vi: 'Cấu hình giá hợp lệ', ko: '유효한 가격 설정' });
  }

  const isPublished = publication === 'published';
  const isEligibleToPublish = missingRequirements.length === 0;

  const definitions: { key: PlacementKey; vi: string; ko: string }[] = [
    { key: 'marketplace', vi: 'Marketplace', ko: '마켓플레이스' },
    { key: 'homepage', vi: 'Homepage — Signature Journeys', ko: '홈페이지 — 시그니처 투어' },
    { key: 'destination', vi: 'Trang điểm đến', ko: '여행지 페이지' },
  ];

  const placementItems: PlacementVisibilityItem[] = definitions.map(({ key, vi, ko }) => {
    const configured = placements.includes(key);
    if (!configured) {
      return {
        key,
        labelVi: vi,
        labelKo: ko,
        configured: false,
        publiclyVisible: false,
        state: 'unconfigured',
        statusVi: 'Chưa cấu hình',
        statusKo: '미설정',
        hintVi: 'Không nằm trong danh sách vị trí hiển thị đã chọn.',
        hintKo: '노출 위치로 선택되지 않았습니다.',
      };
    }

    if (isPublished) {
      const salesNoteVi =
        salesStatus === 'closed' ? 'Công khai · đang tạm ngừng bán' : salesStatus === 'inquiry' ? 'Công khai · nhận tư vấn' : 'Công khai · đang mở bán';
      const salesNoteKo =
        salesStatus === 'closed' ? '공개 중 · 판매 중지됨' : salesStatus === 'inquiry' ? '공개 중 · 상담 가능' : '공개 중 · 판매 중';
      return {
        key,
        labelVi: vi,
        labelKo: ko,
        configured: true,
        publiclyVisible: true,
        state: 'live',
        statusVi: 'Đang hiển thị công khai',
        statusKo: '공개 노출 중',
        hintVi: salesNoteVi,
        hintKo: salesNoteKo,
      };
    }

    if (isEligibleToPublish) {
      return {
        key,
        labelVi: vi,
        labelKo: ko,
        configured: true,
        publiclyVisible: false,
        state: 'configured-ready',
        statusVi: 'Đã cấu hình · Chờ công khai',
        statusKo: '위치 설정됨 · 공개 대기',
        hintVi: 'Đủ điều kiện xuất bản, cần Công khai để hiển thị trên website.',
        hintKo: '공개 조건을 충족했으며 게시 후 웹사이트에 노출됩니다.',
      };
    }

    return {
      key,
      labelVi: vi,
      labelKo: ko,
      configured: true,
      publiclyVisible: false,
      state: 'configured-blocked',
      statusVi: 'Đã cấu hình · Chưa đủ điều kiện',
      statusKo: '위치 설정됨 · 공개 조건 미충족',
      hintVi: 'Đã chọn vị trí nhưng sản phẩm chưa hoàn tất điều kiện công khai.',
      hintKo: '위치는 선택되었으나 공개 필수 조건이 아직 완료되지 않았습니다.',
    };
  });

  return {
    publication,
    salesStatus,
    isPublished,
    isEligibleToPublish,
    missingRequirements,
    configuredCount: placementItems.filter((p) => p.configured).length,
    liveCount: placementItems.filter((p) => p.publiclyVisible).length,
    placements: placementItems,
  };
}
