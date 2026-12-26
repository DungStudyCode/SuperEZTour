import { useLocale } from '../../../app/locale';
import type { CategoryContentConfig } from './contentConfig';
import { validatePlainText } from './ContentValidation';
import css from './contentEditor.module.css';

interface ProductBasicInformationProps {
  hideName?:boolean;
  activeLang: 'Vi' | 'Ko';
  config: CategoryContentConfig;
  name: string;
  summary: string;
  nameError?: string;
  summaryError?: string;
  locked: boolean;
  onNameChange: (val: string) => void;
  onSummaryChange: (val: string) => void;
}

export function ProductBasicInformation({
  hideName=false,
  activeLang,
  config,
  name,
  summary,
  nameError,
  summaryError,
  locked,
  onNameChange,
  onSummaryChange,
}: ProductBasicInformationProps) {
  const { t } = useLocale();
  const isKo = activeLang === 'Ko';

  const nameCheck = validatePlainText(name, config.nameMax);
  const summaryCheck = validatePlainText(summary, config.summaryMax);

  return (
    <section className={css.card} aria-label={t('Thông tin cơ bản', '기본 정보')}>
      <div className={css.cardHead}>
        <h3>
          {t('Thông tin cơ bản', '기본 정보')} · {isKo ? '한국어' : 'Tiếng Việt'}
        </h3>
      </div>

      {!hideName&&<label className={css.field} lang={isKo ? 'ko' : 'vi'}>
        <div className={css.fieldTop}>
          <span className={css.fieldLabel}>
            {isKo
              ? t('Tên sản phẩm (한국어)', '상품명 (한국어)')
              : t('Tên sản phẩm (Tiếng Việt)', '상품명 (베트남어)')}
          </span>
          <span
            className={`${css.charCount} ${name.length > config.nameMax ? css.charCountWarn : ''}`}
          >
            {name.length} / {config.nameMax}
          </span>
        </div>
        <input
          type="text"
          className={css.textInput}
          name={isKo?'name.ko':'name.vi'}
          maxLength={config.nameMax}
          disabled={locked}
          placeholder={isKo ? config.namePlaceholderKo : config.namePlaceholderVi}
          value={name}
          aria-invalid={Boolean(nameError||nameCheck.errorVi)}
          onChange={(e) => onNameChange(e.target.value)}
        />
        {(nameError||nameCheck.errorVi) && (
          <p role="alert" className={css.fieldError}>
            {nameError??t(nameCheck.errorVi!,nameCheck.errorKo??nameCheck.errorVi!)}
          </p>
        )}
      </label>}

      <label className={css.field} lang={isKo ? 'ko' : 'vi'}>
        <div className={css.fieldTop}>
          <span className={css.fieldLabel}>
            {isKo
              ? t('Mô tả ngắn (한국어)', '간단 요약 (한국어)')
              : t('Mô tả ngắn (Tiếng Việt)', '간단 요약 (베트남어)')}
          </span>
          <span
            className={`${css.charCount} ${summary.length > config.summaryMax ? css.charCountWarn : ''}`}
          >
            {summary.length} / {config.summaryMax}
          </span>
        </div>
        <textarea
          className={css.textArea}
          name={isKo?'summary.ko':'summary.vi'}
          maxLength={config.summaryMax}
          disabled={locked}
          placeholder={isKo ? config.summaryHintKo : config.summaryHintVi}
          value={summary}
          aria-invalid={Boolean(summaryError||summaryCheck.errorVi)}
          onChange={(e) => onSummaryChange(e.target.value)}
        />
        <p className={css.fieldHint}>{isKo ? config.summaryHintKo : config.summaryHintVi}</p>
        {(summaryError||summaryCheck.errorVi) && (
          <p role="alert" className={css.fieldError}>
            {summaryError??t(summaryCheck.errorVi!,summaryCheck.errorKo??summaryCheck.errorVi!)}
          </p>
        )}
      </label>
    </section>
  );
}
