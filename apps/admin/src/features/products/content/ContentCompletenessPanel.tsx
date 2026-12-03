import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import type { OverallCompleteness } from './ContentValidation';
import css from './contentEditor.module.css';

interface ContentCompletenessPanelProps {
  completeness: OverallCompleteness;
}

export function ContentCompletenessPanel({ completeness }: ContentCompletenessPanelProps) {
  const { t } = useLocale();

  return (
    <section className={css.card} aria-label={t('Mức độ hoàn thiện nội dung', '콘텐츠 완성도')}>
      <div className={css.cardHead}>
        <h3>{t('Mức độ hoàn thiện nội dung', '콘텐츠 완성도')}</h3>
        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#173c62' }}>
          {completeness.percent}%
        </span>
      </div>

      <div className={css.progressWrap}>
        <div className={css.progressTop}>
          <span>
            {completeness.totalCompleted} / {completeness.totalChecks}{' '}
            {t('mục đạt chuẩn', '항목 완료')}
          </span>
          <span style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 500 }}>
            VI {completeness.vi.percent}% · KO {completeness.ko.percent}%
          </span>
        </div>
        <div
          className={css.progressBar}
          role="progressbar"
          aria-valuenow={completeness.percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className={css.progressFill} style={{ width: `${completeness.percent}%` }} />
        </div>
      </div>

      <div className={css.checkColumns}>
        {[
          { label: 'Tiếng Việt', data: completeness.vi },
          { label: '한국어', data: completeness.ko },
        ].map(({ label, data }) => (
          <div key={label} className={css.checkGroup}>
            <h4>{label}</h4>
            <ul className={css.checkList}>
              {data.checks.map((item) => (
                <li key={item.key} className={css.checkItem}>
                  {item.valid ? (
                    <CheckCircle2 size={14} className={css.checkOk} />
                  ) : (
                    <AlertCircle size={14} className={css.checkMissing} />
                  )}
                  <span style={!item.valid ? { color: '#92400e', fontWeight: 600 } : undefined}>
                    {t(item.labelVi, item.labelKo)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
