import { useEffect, useMemo, useState } from 'react';
import { useLocale } from '../../../app/locale';
import type { Category } from '../model';
import type { CatalogContent } from '../drafts';
import { getCategoryContentConfig } from './contentConfig';
import { computeContentCompleteness, introIssueMessage } from './ContentValidation';
import type { ContentFieldsSlice } from './ContentValidation';
import { ContentLanguageSwitcher } from './ContentLanguageSwitcher';
import { ProductBasicInformation } from './ProductBasicInformation';
import { RichTextEditor } from './RichTextEditor';
import { ProductHighlightsManager } from './ProductHighlightsManager';
import { ContentCompletenessPanel } from './ContentCompletenessPanel';
import { ContentLivePreview } from './ContentLivePreview';
import css from './contentEditor.module.css';

export interface ProductContentEditorProps {
  productId?: string;
  category: Category|'honeymoon';
  fields: ContentFieldsSlice;
  highlights: CatalogContent[];
  issues?: Record<string,string>;
  locked: boolean;
  onFieldsChange: (patch: Partial<ContentFieldsSlice>) => void;
  onHighlightsChange: (nextHighlights: CatalogContent[]) => void;
}

/**
 * Shared Product Content Editor V2 (C01–C08)
 * Two-column 65% Editor / 35% Sticky Preview & Completeness workspace reusable across all 10 categories.
 */
export function ProductContentEditor({
  category,
  fields,
  highlights,
  issues,
  locked,
  onFieldsChange,
  onHighlightsChange,
}: ProductContentEditorProps) {
  const { t } = useLocale();
  const [activeLang, setActiveLang] = useState<'Vi' | 'Ko'>(category==='honeymoon'?'Ko':'Vi');
  useEffect(()=>{
    const first=Object.keys(issues??{})[0];
    if(first)setActiveLang(first.endsWith('Ko')?'Ko':'Vi');
  },[issues]);
  const config = category==='honeymoon'?{
    ...getCategoryContentConfig('experiences'), labelVi:'Honeymoon',labelKo:'허니문',overviewMax:5000,
    namePlaceholderVi:'Tên gói nghỉ dưỡng',namePlaceholderKo:'허니문 상품명',
  }:getCategoryContentConfig(category);

  const completeness = useMemo(
    () =>
      computeContentCompleteness(fields, highlights, {
        nameMax: config.nameMax,
        summaryMax: config.summaryMax,
        overviewMax: config.overviewMax,
      }),
    [fields, highlights, config.nameMax, config.summaryMax, config.overviewMax]
  );

  const isKo = activeLang === 'Ko';
  const message=(path:string,value?:string)=>{
    const code=issues?.[path];
    if(code==='REQUIRED'&&value?.trim())return undefined;
    return code?t(...introIssueMessage(code)):undefined;
  };

  return (
    <div className={css.layout} data-content-category={category}>
      {/* Left Column (65%): Language Switcher + Basic Info + Rich Text Overview + Highlights */}
      <div className={css.editorCol}>
        <ContentLanguageSwitcher
          activeLang={activeLang}
          onChange={setActiveLang}
          completeness={completeness}
        />

        <ProductBasicInformation
          activeLang={activeLang}
          config={config}
          name={isKo ? fields.nameKo : fields.nameVi}
          summary={isKo ? fields.summaryKo : fields.summaryVi}
          nameError={message('name'+activeLang)}
          summaryError={message('summary'+activeLang)}
          locked={locked}
          onNameChange={(val) => onFieldsChange(isKo ? { nameKo: val } : { nameVi: val })}
          onSummaryChange={(val) => onFieldsChange(isKo ? { summaryKo: val } : { summaryVi: val })}
        />

        <section className={css.card} aria-label={t('Mô tả chi tiết', '상세 설명')}>
          <div className={css.cardHead}>
            <h3>
              {t('Mô tả chi tiết', '상세 설명')} · {isKo ? '한국어' : 'Tiếng Việt'}
            </h3>
          </div>
          <RichTextEditor
            key={activeLang}
            value={isKo ? fields.overviewKo : fields.overviewVi}
            placeholder={isKo ? config.overviewPlaceholderKo : config.overviewPlaceholderVi}
            locked={locked}
            maxChars={config.overviewMax}
            onChange={(nextHtml) =>
              onFieldsChange(isKo ? { overviewKo: nextHtml } : { overviewVi: nextHtml })
            }
          />
          {message('overview'+activeLang)&&<p role="alert" className={css.fieldError}>{message('overview'+activeLang)}</p>}
        </section>

        <ProductHighlightsManager
          activeLang={activeLang}
          highlights={highlights}
          fieldError={(id,field)=>message(id+'.'+field,highlights.find(item=>item.id===id)?.[field])}
          locked={locked}
          onChange={onHighlightsChange}
        />
      </div>

      {/* Right Column (35%): Sticky Content Completeness + Live Customer Preview */}
      <aside className={css.previewCol}>
        <ContentCompletenessPanel completeness={completeness} />
        <ContentLivePreview fields={fields} highlights={highlights} defaultLang="Ko" />
      </aside>
    </div>
  );
}
