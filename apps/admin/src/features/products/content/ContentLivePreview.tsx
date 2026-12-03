import { useState } from 'react';
import { Maximize2, Monitor, Smartphone } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import { Modal } from '../../../ui/components';
import type { CatalogContent } from '../drafts';
import type { ContentFieldsSlice } from './ContentValidation';
import { SafeRichTextView } from './SafeRichTextView';
import css from './contentEditor.module.css';

interface ContentLivePreviewProps {
  fields: ContentFieldsSlice;
  highlights: CatalogContent[];
  defaultLang: 'Vi' | 'Ko';
}

export function ContentLivePreview({ fields, highlights, defaultLang }: ContentLivePreviewProps) {
  const { t } = useLocale();
  const [previewLang, setPreviewLang] = useState<'Vi' | 'Ko'>(defaultLang);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [expanded, setExpanded] = useState(false);

  const isKo = previewLang === 'Ko';
  const title = (isKo ? fields.nameKo : fields.nameVi).trim();
  const summary = (isKo ? fields.summaryKo : fields.summaryVi).trim();
  const overview = isKo ? fields.overviewKo : fields.overviewVi;
  const visibleHighlights = highlights
    .map((h) => ({ id: h.id, text: (isKo ? h.bodyKo : h.bodyVi).trim() }))
    .filter((h) => h.text.length > 0);

  const previewBody = (
    <div
      className={`${css.previewFrame} ${viewport === 'mobile' ? css.previewMobile : ''}`}
      lang={isKo ? 'ko' : 'vi'}
    >
      <h4 className={css.previewTitle}>
        {title || (isKo ? '상품명을 입력해 주세요' : 'Chưa nhập tên sản phẩm')}
      </h4>
      {summary && <p className={css.previewSummary}>{summary}</p>}

      {visibleHighlights.length > 0 && (
        <ul className={css.previewHighlights}>
          {visibleHighlights.map((hl) => (
            <li key={hl.id}>{hl.text}</li>
          ))}
        </ul>
      )}

      {overview && overview.trim() ? (
        <SafeRichTextView html={overview} className={css.prose} useAdminProxy />
      ) : (
        <p className={css.fieldHint}>
          {isKo ? '상세 설명이 여기에 실시간으로 표시됩니다.' : 'Mô tả chi tiết sẽ hiển thị trực tiếp tại đây.'}
        </p>
      )}
    </div>
  );

  return (
    <section className={css.card} aria-label={t('Xem trước nội dung', '실시간 미리 보기')}>
      <div className={css.cardHead}>
        <h3>{t('Xem trước trực tiếp', '실시간 미리 보기')}</h3>
        <button
          type="button"
          className={css.toolBtn}
          title={t('Mở rộng xem trước', '미리 보기 확대')}
          onClick={() => setExpanded(true)}
        >
          <Maximize2 size={14} />
        </button>
      </div>

      <div className={css.previewToolbar}>
        <div className={css.langTabs}>
          <button
            type="button"
            className={`${css.langTab} ${previewLang === 'Ko' ? css.langTabActive : ''}`}
            style={{ padding: '4px 9px', fontSize: '0.76rem' }}
            onClick={() => setPreviewLang('Ko')}
          >
            한국어
          </button>
          <button
            type="button"
            className={`${css.langTab} ${previewLang === 'Vi' ? css.langTabActive : ''}`}
            style={{ padding: '4px 9px', fontSize: '0.76rem' }}
            onClick={() => setPreviewLang('Vi')}
          >
            Tiếng Việt
          </button>
        </div>

        <div className={css.langTabs}>
          <button
            type="button"
            className={`${css.langTab} ${viewport === 'desktop' ? css.langTabActive : ''}`}
            style={{ padding: '4px 8px' }}
            title="Desktop Preview"
            onClick={() => setViewport('desktop')}
          >
            <Monitor size={14} />
          </button>
          <button
            type="button"
            className={`${css.langTab} ${viewport === 'mobile' ? css.langTabActive : ''}`}
            style={{ padding: '4px 8px' }}
            title="Mobile Preview"
            onClick={() => setViewport('mobile')}
          >
            <Smartphone size={14} />
          </button>
        </div>
      </div>

      {previewBody}

      {expanded && (
        <Modal
          title={t('Xem trước nội dung khách hàng', '고객 화면 미리 보기')}
          description={isKo ? '한국어 (Korean-first)' : 'Tiếng Việt'}
          close={() => setExpanded(false)}
        >
          {previewBody}
        </Modal>
      )}
    </section>
  );
}
