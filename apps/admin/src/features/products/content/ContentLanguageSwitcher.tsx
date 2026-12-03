import { useLocale } from '../../../app/locale';
import type { OverallCompleteness } from './ContentValidation';
import css from './contentEditor.module.css';

interface ContentLanguageSwitcherProps {
  activeLang: 'Vi' | 'Ko';
  onChange: (lang: 'Vi' | 'Ko') => void;
  completeness: OverallCompleteness;
}

export function ContentLanguageSwitcher({
  activeLang,
  onChange,
  completeness,
}: ContentLanguageSwitcherProps) {
  const { t } = useLocale();

  return (
    <div className={css.langBar}>
      <div className={css.langTabs} role="tablist" aria-label={t('Ngôn ngữ nội dung', '콘텐츠 언어')}>
        <button
          type="button"
          role="tab"
          aria-selected={activeLang === 'Vi'}
          className={`${css.langTab} ${activeLang === 'Vi' ? css.langTabActive : ''}`}
          onClick={() => onChange('Vi')}
        >
          <span
            className={`${css.langDot} ${completeness.vi.percent === 100 ? css.langDotOk : ''}`}
            aria-hidden="true"
          />
          <span>Tiếng Việt</span>
          <small style={{ color: '#64748b', fontWeight: 600 }}>
            {completeness.vi.completedCount}/{completeness.vi.totalCount}
          </small>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeLang === 'Ko'}
          className={`${css.langTab} ${activeLang === 'Ko' ? css.langTabActive : ''}`}
          onClick={() => onChange('Ko')}
        >
          <span
            className={`${css.langDot} ${completeness.ko.percent === 100 ? css.langDotOk : ''}`}
            aria-hidden="true"
          />
          <span>한국어</span>
          <small style={{ color: '#64748b', fontWeight: 600 }}>
            {completeness.ko.completedCount}/{completeness.ko.totalCount}
          </small>
        </button>
      </div>

      <span className={css.langNote}>
        {t(
          'Mỗi ngôn ngữ lưu độc lập · Korean-first trên Customer Website',
          '언어별 독립 관리 · 고객 웹사이트는 한국어 우선 노출'
        )}
      </span>
    </div>
  );
}
