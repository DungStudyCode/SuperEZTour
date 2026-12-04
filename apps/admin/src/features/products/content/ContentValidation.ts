import type { CatalogContent } from '../drafts';
import type { AdminFieldIssue } from '../../../api/client';

export function validateIntroSave(fields:ContentFieldsSlice,content:CatalogContent[]):AdminFieldIssue[]{
  const issues:AdminFieldIssue[]=[];
  for(const locale of ['Vi','Ko'] as const){
    for(const key of ['name','summary'] as const){
      const path=`${key}${locale}` as const;
      const value=fields[path].trim();
      if(value)checkPlain(path,value);
    }
    const path=`overview${locale}` as const;
    if(fields[path].trim().length>40000)issues.push({path,code:'TOO_LONG'});
  }
  content.forEach((item,index)=>{
    if(item.kind!=='highlight')return;
    for(const locale of ['Vi','Ko'] as const){
      const key=`body${locale}` as const;
      checkPlain(`content.${index}.${key}`,item[key].trim());
    }
  });
  return issues;

  function checkPlain(path:string,value:string){
    if(!value)issues.push({path,code:'REQUIRED'});
    else if(/[<>]/.test(value))issues.push({path,code:'UNSAFE_TEXT'});
    else if(value.length>12000)issues.push({path,code:'TOO_LONG'});
  }
}

export function introIssueMessage(code:string):[string,string]{
  if(code==='REQUIRED')return ['Nhập nội dung cho ngôn ngữ này trước khi lưu.','저장하려면 이 언어의 내용을 입력하세요.'];
  if(code==='UNSAFE_TEXT')return ['Không được chứa ký tự < hoặc >.','< 또는 > 문자를 사용할 수 없습니다.'];
  if(code==='TOO_LONG')return ['Nội dung vượt giới hạn độ dài.','내용이 길이 제한을 초과했습니다.'];
  return ['Nội dung tại trường này không hợp lệ.','이 항목의 내용이 올바르지 않습니다.'];
}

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
