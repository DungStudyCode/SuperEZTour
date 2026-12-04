import { Expand, ImageIcon, RefreshCw } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import type { CategoryMediaConfig } from './types';
import { adminMediaUrl } from './uploadService';
import css from './mediaManager.module.css';

interface CoverImageManagerProps {
  coverUrl?: string | null;
  config: CategoryMediaConfig;
  locked: boolean;
  onChangeCover: () => void;
  onPreviewCover: () => void;
  onRemoveCover?: () => void;
}

export function CoverImageManager({
  coverUrl,
  config,
  locked,
  onChangeCover,
  onPreviewCover,
  onRemoveCover,
}: CoverImageManagerProps) {
  const { t } = useLocale();
  const src = adminMediaUrl(coverUrl);

  return (
    <section className={css.section} aria-label={t('Ảnh đại diện', '대표 이미지')}>
      <div className={css.sectionHead}>
        <h3>{t('Ảnh đại diện', '대표 이미지')}</h3>
      </div>

      <div className={css.coverCard}>
        {/* Left: 16:9 Cover Preview + Overlay Quick Actions */}
        <div className={css.coverPreview}>
          {src ? (
            <>
              <img src={src} alt={t('Ảnh bìa sản phẩm', '상품 대표 이미지')} />
              <div className={css.coverOverlayActions}>
                <button
                  type="button"
                  className={css.coverIconBtn}
                  onClick={onPreviewCover}
                  aria-label={t('Xem ảnh đầy đủ', '원본 이미지 보기')}
                >
                  <Expand size={14} />
                  {t('Xem đầy đủ', '전체 보기')}
                </button>
                <button
                  type="button"
                  className={css.coverIconBtn}
                  disabled={locked}
                  onClick={onChangeCover}
                  aria-label={t('Thay thế ảnh đại diện', '대표 이미지 교체')}
                >
                  <RefreshCw size={14} />
                  {t('Thay thế', '교체')}
                </button>
              </div>
            </>
          ) : (
            <div className={css.coverEmpty}>
              <ImageIcon size={30} />
              <span>{t('Chưa có ảnh đại diện', '대표 이미지가 없습니다')}</span>
            </div>
          )}
        </div>

        {/* Right: Title, Scope Copy, Primary/Link Actions */}
        <div className={css.coverInfo}>
          <h4>{t('Ảnh bìa sản phẩm', '상품 대표 이미지')}</h4>
          <p>{t(config.coverScopeVi, config.coverScopeKo)}</p>
          <div className={css.coverActions}>
            <button
              type="button"
              className={css.secondaryBtn}
              disabled={locked}
              onClick={onChangeCover}
            >
              <RefreshCw size={15} />
              {t('Thay đổi ảnh', '이미지 변경')}
            </button>
            {src && (
              <button type="button" className={css.linkBtn} onClick={onPreviewCover}>
                {t('Xem ảnh đầy đủ', '원본 이미지 보기')}
              </button>
            )}
            {onRemoveCover && (
              <button type="button" className={css.linkBtn} disabled={locked} onClick={onRemoveCover}>
                {t('Gỡ ảnh đại diện', '대표 이미지 제거')}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
