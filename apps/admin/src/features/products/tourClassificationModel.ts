import {TRAVEL_STYLES,TRAVEL_STYLE_LABELS} from '@superez/contracts';
import type { TourPricing } from './drafts.ts';

export type ClassificationLocale = 'vi' | 'ko';

export type OfficialTourType = 'day' | 'multi-day' | 'flexible';
export type ServiceModeValue = 'package' | 'land-tour' | 'custom';

export const TOUR_TYPE_OPTIONS: readonly {
  value: OfficialTourType;
  vi: string;
  ko: string;
  descVi: string;
  descKo: string;
}[] = [
  {
    value: 'day',
    vi: 'Tour trong ngày',
    ko: '당일 투어',
    descVi: 'Thiết lập thời lượng theo giờ và phút.',
    descKo: '시간 및 분 단위로 소요 시간을 설정합니다.',
  },
  {
    value: 'multi-day',
    vi: 'Tour nhiều ngày',
    ko: '다일 투어',
    descVi: 'Thiết lập theo số ngày và số đêm (ví dụ 5N4Đ).',
    descKo: '박수 및 일수(예: 4박 5일)로 설정합니다.',
  },
  {
    value: 'flexible',
    vi: 'Tour thiết kế theo yêu cầu',
    ko: '맞춤 일정 투어',
    descVi: 'Thời lượng linh hoạt, hiển thị theo yêu cầu trên website.',
    descKo: '고정 일정 없이 고객 요청에 맞춰 유연하게 안내됩니다.',
  },
];

export const SERVICE_MODE_OPTIONS: readonly {
  value: ServiceModeValue;
  vi: string;
  ko: string;
  descVi: string;
  descKo: string;
}[] = [
  {
    value: 'package',
    vi: 'Tour trọn gói',
    ko: '올인클루시브 패키지',
    descVi: 'Bao gồm toàn bộ hành trình và các dịch vụ chính theo chương trình.',
    descKo: '일정 내 주요 숙박·차량·투어 서비스가 모두 포함된 형태입니다.',
  },
  {
    value: 'land-tour',
    vi: 'Land tour — Không bao gồm vé máy bay',
    ko: '랜드 투어 (항공권 미포함)',
    descVi: 'Phục vụ dịch vụ tại điểm đến; khách hàng tự chuẩn bị vé máy bay.',
    descKo: '현지 서비스만 제공하며 왕복 항공권은 별도 준비하는 형태입니다.',
  },
  {
    value: 'custom',
    vi: 'Dịch vụ linh hoạt theo yêu cầu',
    ko: '맞춤형 유연 서비스',
    descVi: 'Tùy chỉnh xe riêng, hướng dẫn viên hoặc hạng mục theo nhu cầu đoàn.',
    descKo: '전용 차량, 가이드 등 세부 구성을 일행 요청에 맞게 조율합니다.',
  },
];

export const TOUR_STYLE_OPTIONS = TRAVEL_STYLES.filter(style => !style.legacy);
export const LEGACY_STYLE_OPTION = TRAVEL_STYLE_LABELS.outdoor!;

export const LEGACY_FORMAT_LABELS: Record<string, { vi: string; ko: string }> = {
  'half-day': { vi: 'Nửa ngày (cũ)', ko: '반일 (기존)' },
  'single-use': { vi: 'Một lần (cũ)', ko: '1회 (기존)' },
};

export const SLUG_REGEX = /^[a-z][a-z0-9-]{0,79}$/;
export const PRODUCT_CODE_REGEX = /^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$/;

export function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
}

export function splitDayDuration(durationMinutes: string): { hours: string; minutes: string } {
  const num = durationMinutes.trim() ? Number(durationMinutes) : NaN;
  if (!Number.isFinite(num) || num <= 0 || num > 1440) {
    return { hours: '', minutes: '' };
  }
  const h = Math.floor(num / 60);
  const m = Math.round(num % 60);
  return { hours: String(h), minutes: m > 0 ? String(m) : '' };
}

export function combineDayDuration(hoursRaw: string, minutesRaw: string): string {
  const hTrim = hoursRaw.trim();
  const mTrim = minutesRaw.trim();
  if (!hTrim && !mTrim) return '';
  const h = hTrim ? Number(hTrim) : 0;
  const m = mTrim ? Number(mTrim) : 0;
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 24 || m < 0 || m > 59) {
    return '';
  }
  const total = h * 60 + m;
  if (total < 1 || total > 1440) return '';
  return String(total);
}

export function extractMultiDayCount(durationMinutes: string): string {
  const num = durationMinutes.trim() ? Number(durationMinutes) : NaN;
  return Number.isFinite(num) ? String(num / 1440) : '';
}

export function formatDayPreview(durationMinutes: string): { vi: string | null; ko: string | null } {
  const num = durationMinutes.trim() ? Number(durationMinutes) : NaN;
  if (!Number.isFinite(num) || num <= 0) return { vi: null, ko: null };
  const h = Math.floor(num / 60);
  const m = Math.round(num % 60);
  const viParts: string[] = [];
  const koParts: string[] = [];
  if (h > 0) {
    viParts.push(`${h} giờ`);
    koParts.push(`${h}시간`);
  }
  if (m > 0) {
    viParts.push(`${m} phút`);
    koParts.push(`${m}분`);
  }
  if (!viParts.length) return { vi: null, ko: null };
  return { vi: viParts.join(' '), ko: koParts.join(' ') };
}

export function formatMultiDayPreview(
  daysRaw: string,
  nightsRaw: string
): { vi: string | null; ko: string | null; valid: boolean } {
  const d = daysRaw.trim() ? Number(daysRaw) : NaN;
  if (!Number.isInteger(d) || d < 2 || d > 30) {
    return { vi: null, ko: null, valid: false };
  }
  const nTrim = nightsRaw.trim();
  if (!nTrim) {
    return {
      vi: `${d} ngày (chưa nhập số đêm)`,
      ko: `${d}일 (박수 미입력)`,
      valid: true,
    };
  }
  const n = Number(nTrim);
  if (!Number.isInteger(n) || n < 0 || n > 30) {
    return { vi: null, ko: null, valid: false };
  }
  return {
    vi: `${d} ngày ${n} đêm (${d}N${n}Đ)`,
    ko: `${n}박 ${d}일`,
    valid: true,
  };
}

export function validateDurationInputs(
  serviceFormat: string,
  durationMinutes: string,
  durationNights: string
): { valid: boolean; field?: 'durationMinutes'|'durationNights'; errorVi?: string; errorKo?: string } {
  if (!serviceFormat) return { valid: true };
  if (serviceFormat === 'flexible') return { valid: true };

  if (serviceFormat === 'day' || serviceFormat === 'half-day') {
    if (!durationMinutes.trim()) return { valid: true };
    const total = Number(durationMinutes);
    if (!Number.isInteger(total) || total < 1 || total > 1440) {
      return {
        valid: false,
        field: 'durationMinutes',
        errorVi: 'Thời lượng tour trong ngày phải từ 1 phút đến 24 giờ.',
        errorKo: '당일 투어 소요 시간은 1분에서 24시간 사이여야 합니다.',
      };
    }
    return { valid: true };
  }

  if (serviceFormat === 'multi-day') {
    if (durationMinutes.trim()) {
      const total = Number(durationMinutes);
      if (!Number.isInteger(total) || total < 2880 || total > 43200 || total % 1440 !== 0) {
        return {
          valid: false,
          field: 'durationMinutes',
          errorVi: 'Số ngày tour nhiều ngày phải từ 2 đến 30 ngày.',
          errorKo: '다일 투어 일수는 2일 이상 30일 이하여야 합니다.',
        };
      }
    }
    if (durationNights.trim()) {
      const n = Number(durationNights);
      if (!Number.isInteger(n) || n < 0 || n > 30) {
        return {
          valid: false,
          field: 'durationNights',
          errorVi: 'Số đêm phải là số nguyên từ 0 đến 30.',
          errorKo: '박수는 0 이상 30 이하의 정수여야 합니다.',
        };
      }
      if (durationMinutes.trim() && n >= Number(durationMinutes) / 1440) {
        return {
          valid: false, field: 'durationNights',
          errorVi: 'Số đêm phải nhỏ hơn số ngày của tour.',
          errorKo: '숙박 수는 투어 일수보다 적어야 합니다.',
        };
      }
    }
  }

  return { valid: true };
}

export function validateGuestRange(
  minGuests: number | null,
  maxGuests: number | null
): { valid: boolean; field?: 'minGuests'|'maxGuests'; errorVi?: string; errorKo?: string } {
  if (minGuests !== null && (!Number.isInteger(minGuests) || minGuests < 1 || minGuests > 1000)) {
    return {
      valid: false,
      field: 'minGuests',
      errorVi: 'Số khách tối thiểu phải là số nguyên từ 1 đến 1000.',
      errorKo: '최소 인원은 1 이상 1000 이하의 정수여야 합니다.',
    };
  }
  if (maxGuests !== null && (!Number.isInteger(maxGuests) || maxGuests < 1 || maxGuests > 1000)) {
    return {
      valid: false,
      field: 'maxGuests',
      errorVi: 'Số khách tối đa phải là số nguyên từ 1 đến 1000.',
      errorKo: '최대 인원은 1 이상 1000 이하의 정수여야 합니다.',
    };
  }
  if (minGuests !== null && maxGuests !== null && maxGuests < minGuests) {
    return {
      valid: false,
      field: 'maxGuests',
      errorVi: 'Số khách tối đa không được nhỏ hơn số khách tối thiểu.',
      errorKo: '최대 인원은 최소 인원보다 작을 수 없습니다.',
    };
  }
  return { valid: true };
}

export function checkPricingTierConflict(
  pricing: TourPricing,
  minGuests: number | null,
  maxGuests: number | null
): { hasConflict: boolean; outOfBoundsCount: number; hasBoundaryMismatch: boolean } {
  if (pricing.mode !== 'tiered' || !pricing.tiers.length) {
    return { hasConflict: false, outOfBoundsCount: 0, hasBoundaryMismatch: false };
  }
  const sorted = [...pricing.tiers].sort((a, b) => a.from - b.from);
  const outOfBoundsCount = sorted.filter(
    (tier) => (minGuests !== null && tier.from < minGuests) || (maxGuests !== null && tier.to > maxGuests)
  ).length;
  const hasBoundaryMismatch =
    (minGuests !== null && sorted[0].from !== minGuests) ||
    (maxGuests !== null && sorted[sorted.length - 1].to !== maxGuests);
  return {
    hasConflict: outOfBoundsCount > 0 || hasBoundaryMismatch,
    outOfBoundsCount,
    hasBoundaryMismatch,
  };
}

export function validateSlug(slug: string): { valid: boolean; errorVi?: string; errorKo?: string } {
  const trimmed = slug.trim();
  if (!trimmed) {
    return { valid: false, errorVi: 'Slug không được để trống.', errorKo: '상품 슬러그는 비워둘 수 없습니다.' };
  }
  if (!SLUG_REGEX.test(trimmed)) {
    return {
      valid: false,
      errorVi: 'Slug chỉ gồm chữ thường a-z, số 0-9, dấu gạch ngang và bắt đầu bằng chữ cái.',
      errorKo: '슬러그는 영문 소문자로 시작하며 영문 소문자, 숫자, 하이픈(-)만 사용할 수 있습니다.',
    };
  }
  return { valid: true };
}

export function validateProductCode(code: string): { valid: boolean; errorVi?: string; errorKo?: string } {
  const trimmed = code.trim();
  if (!trimmed) return { valid: true };
  if (!PRODUCT_CODE_REGEX.test(trimmed)) {
    return {
      valid: false,
      errorVi: 'Mã sản phẩm gồm 2–40 ký tự (chữ, số, ".", "_" hoặc "-"), bắt đầu bằng chữ hoặc số.',
      errorKo: '상품 코드는 영문 또는 숫자로 시작하는 2~40자(영문, 숫자, ., _, -)여야 합니다.',
    };
  }
  return { valid: true };
}

export function checkItineraryDurationWarning(input: {
  serviceFormat: string;
  durationMinutes: string;
  initialFormat: string;
  initialDurationMinutes: string;
  itineraryCount: number;
}): boolean {
  const { serviceFormat, durationMinutes, initialFormat, initialDurationMinutes, itineraryCount } = input;
  if (itineraryCount <= 0) return false;
  if (serviceFormat !== initialFormat) return true;
  if (serviceFormat === 'multi-day' && durationMinutes !== initialDurationMinutes) return true;
  return false;
}

// Compare only explicit amounts from the same market. Never rewrite a price.
export function unusualTierCurrencies(pricing:Pick<TourPricing,'tiers'|'currency'>,index:number){
  const row=pricing.tiers[index];
  const prior=pricing.tiers.filter(r=>r.to<row.from).sort((a,b)=>b.to-a.to)[0];
  if(!prior)return [];
  return (['KRW','VND'] as const).filter(currency=>{
    const amount=(r:typeof row)=>r.prices?.[currency]??(pricing.currency===currency?r.amount:0);
    const a=amount(prior),b=amount(row);
    return a>0&&b>0&&Math.max(a,b)>=2*Math.min(a,b);
  });
}
