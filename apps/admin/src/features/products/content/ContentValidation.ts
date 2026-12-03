import type { CatalogContent } from '../drafts';

export interface ContentFieldsSlice {
  nameVi: string;
  nameKo: string;
  summaryVi: string;
  summaryKo: string;
  overviewVi: string;
  overviewKo: string;
}

export interface FieldCheck {
  key: 'name' | 'summary' | 'overview' | 'highlights';
  labelVi: string;
  labelKo: string;
  entered: boolean;
  valid: boolean;
  errorVi?: string;
  errorKo?: string;
}

export interface LocaleCompleteness {
  locale: 'Vi' | 'Ko';
  checks: FieldCheck[];
  completedCount: number;
  totalCount: number;
  percent: number;
  missing: FieldCheck[];
}

export interface OverallCompleteness {
  vi: LocaleCompleteness;
  ko: LocaleCompleteness;
  totalCompleted: number;
  totalChecks: number;
  percent: number;
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function hasRichContent(html: string): boolean {
  if (!html) return false;
  if (/<img\s/i.test(html)) return true;
  return stripHtmlToText(html).length > 0;
}

export function validatePlainText(value: string, maxLen: number): { entered: boolean; valid: boolean; errorVi?: string; errorKo?: string } {
  const trimmed = value.trim();
  if (!trimmed) return { entered: false, valid: false };
  if (trimmed.length > maxLen) {
    return {
      entered: true,
      valid: false,
      errorVi: `Vượt quá giới hạn ${maxLen} ký tự`,
      errorKo: `${maxLen}자 제한을 초과했습니다`,
    };
  }
  if (/[<>]/.test(trimmed)) {
    return {
      entered: true,
      valid: false,
      errorVi: 'Không được chứa ký tự < hoặc >',
      errorKo: '< 또는 > 문자를 사용할 수 없습니다',
    };
  }
  return { entered: true, valid: true };
}

function evaluateLocale(
  locale: 'Vi' | 'Ko',
  fields: ContentFieldsSlice,
  highlights: CatalogContent[],
  limits: { nameMax: number; summaryMax: number; overviewMax: number }
): LocaleCompleteness {
  const nameVal = locale === 'Vi' ? fields.nameVi : fields.nameKo;
  const summaryVal = locale === 'Vi' ? fields.summaryVi : fields.summaryKo;
  const overviewVal = locale === 'Vi' ? fields.overviewVi : fields.overviewKo;

  const nameRes = validatePlainText(nameVal, limits.nameMax);
  const summaryRes = validatePlainText(summaryVal, limits.summaryMax);

  const overviewEntered = hasRichContent(overviewVal);
  const overviewTooLong = overviewVal.length > limits.overviewMax;
  const overviewValid = overviewEntered && !overviewTooLong;

  const nonEmptyHighlights = highlights.filter((h) => {
    const body = locale === 'Vi' ? h.bodyVi : h.bodyKo;
    return body.trim().length > 0;
  });
  const invalidHighlight = highlights.some((h) => {
    const body = locale === 'Vi' ? h.bodyVi : h.bodyKo;
    return /[<>]/.test(body);
  });
  const highlightsEntered = nonEmptyHighlights.length > 0;
  const highlightsValid = highlightsEntered && !invalidHighlight;

  const checks: FieldCheck[] = [
    { key: 'name', labelVi: 'Tên sản phẩm', labelKo: '상품명', ...nameRes },
    { key: 'summary', labelVi: 'Mô tả ngắn', labelKo: '간단 요약', ...summaryRes },
    {
      key: 'overview',
      labelVi: 'Mô tả chi tiết',
      labelKo: '상세 설명',
      entered: overviewEntered,
      valid: overviewValid,
      ...(overviewTooLong
        ? { errorVi: `Vượt quá ${limits.overviewMax} ký tự`, errorKo: `${limits.overviewMax}자 초과` }
        : {}),
    },
    {
      key: 'highlights',
      labelVi: 'Điểm nổi bật',
      labelKo: '하이라이트',
      entered: highlightsEntered,
      valid: highlightsValid,
      ...(invalidHighlight
        ? { errorVi: 'Điểm nổi bật không được chứa < hoặc >', errorKo: '하이라이트에 < 또는 > 불가' }
        : {}),
    },
  ];

  const completedCount = checks.filter((c) => c.valid).length;
  const totalCount = checks.length;
  const percent = Math.round((completedCount / totalCount) * 100);
  const missing = checks.filter((c) => !c.valid);

  return { locale, checks, completedCount, totalCount, percent, missing };
}

export function computeContentCompleteness(
  fields: ContentFieldsSlice,
  highlights: CatalogContent[],
  limits: { nameMax: number; summaryMax: number; overviewMax: number }
): OverallCompleteness {
  const vi = evaluateLocale('Vi', fields, highlights, limits);
  const ko = evaluateLocale('Ko', fields, highlights, limits);
  const totalCompleted = vi.completedCount + ko.completedCount;
  const totalChecks = vi.totalCount + ko.totalCount;
  const percent = Math.round((totalCompleted / totalChecks) * 100);
  return { vi, ko, totalCompleted, totalChecks, percent };
}
