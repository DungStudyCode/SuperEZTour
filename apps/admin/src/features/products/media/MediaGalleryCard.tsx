import {
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Expand,
  Eye,
  GripVertical,
  RefreshCw,
  Star,
  Trash2,
} from 'lucide-react';
import { useLocale } from '../../../app/locale';
import type { MediaImageItem } from './types';
import { adminMediaUrl } from './uploadService';
import css from './mediaManager.module.css';

interface MediaGalleryCardProps {
  image: MediaImageItem;
  index: number;
  total: number;
  isCover: boolean;
  locked: boolean;
  isDragging: boolean;
  isDropTarget: boolean;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onOpenDetail: () => void;
  onPreviewFull: () => void;
  onSetCover: () => void;
  onReplace: () => void;
  onRemove: () => void;
  onMoveStep: (delta: -1 | 1) => void;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: () => void;
}

export function MediaGalleryCard({
  image,
  index,
  total,
  isCover,
  locked,
  isDragging,
  isDropTarget,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  onOpenDetail,
  onPreviewFull,
  onSetCover,
  onReplace,
  onRemove,
  onMoveStep,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: MediaGalleryCardProps) {
  const { t } = useLocale();
  const src = adminMediaUrl(image.url);

  const cardClasses = [
    css.galleryCard,
    isDragging ? css.galleryCardDragging : '',
    isDropTarget ? css.galleryCardDropTarget : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={cardClasses}
      data-media-id={image.id}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <button
        type="button"
        className={css.thumbBtn}
        onClick={onOpenDetail}
        aria-label={t(`Xem chi tiết ảnh ${index + 1}`, `이미지 ${index + 1} 상세 보기`)}
      >
        <img src={src} alt={t(image.altVi, image.altKo)} loading="lazy" />
        {isCover && (
          <span className={css.coverBadge}>
            <Star size={11} fill="currentColor" />
            {t('Ảnh đại diện', '대표')}
          </span>
        )}
        {image.isPendingAttach && (
          <span className={css.pendingBadge}>{t('Chờ lưu', '저장 대기')}</span>
        )}
      </button>

      <div className={css.cardFooter}>
        <button
          type="button"
          className={css.dragHandle}
          draggable={!locked && !image.isPendingAttach}
          disabled={locked || Boolean(image.isPendingAttach)}
          aria-label={t('Kéo để sắp xếp thứ tự ảnh', '드래그하여 이미지 순서 변경')}
          title={t(
            'Kéo thả để sắp xếp hoặc dùng phím mũi tên trái/phải',
            '드래그하거나 좌/우 방향키로 순서를 변경하세요'
          )}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              onMoveStep(-1);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              onMoveStep(1);
            }
          }}
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', image.id);
            onDragStart();
          }}
          onDragEnd={onDragEnd}
        >
          <GripVertical size={15} />
        </button>

        <span className={css.orderNum}>#{index + 1}</span>

        {!locked && total > 1 && !image.isPendingAttach && (
          <span className={css.moveArrows}>
            <button
              type="button"
              className={css.tinyIconBtn}
              disabled={index === 0}
              onClick={() => onMoveStep(-1)}
              aria-label={t('Di chuyển ảnh sang trái', '왼쪽으로 이동')}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              className={css.tinyIconBtn}
              disabled={index === total - 1}
              onClick={() => onMoveStep(1)}
              aria-label={t('Di chuyển ảnh sang phải', '오른쪽으로 이동')}
            >
              <ChevronRight size={14} />
            </button>
          </span>
        )}

        <div className={css.menuWrap}>
          <button
            type="button"
            className={css.menuBtn}
            aria-label={t('Menu thao tác ảnh', '이미지 작업 메뉴')}
            aria-expanded={menuOpen}
            onClick={onToggleMenu}
          >
            <Ellipsis size={16} />
          </button>

          {menuOpen && (
            <div
              className={css.menuPopover}
              role="menu"
              onKeyDown={(e) => {
                if (e.key === 'Escape') onCloseMenu();
              }}
            >
              <button type="button" role="menuitem" onClick={onOpenDetail}>
                <Eye size={14} />
                {t('Xem chi tiết', '상세 보기')}
              </button>
              <button type="button" role="menuitem" onClick={onPreviewFull}>
                <Expand size={14} />
                {t('Xem ảnh đầy đủ', '원본 이미지 보기')}
              </button>
              {!isCover && (
                <button type="button" role="menuitem" disabled={locked} onClick={onSetCover}>
                  <Star size={14} />
                  {t('Đặt làm ảnh đại diện', '대표 이미지로 설정')}
                </button>
              )}
              {!image.isPendingAttach && (
                <button type="button" role="menuitem" disabled={locked} onClick={onReplace}>
                  <RefreshCw size={14} />
                  {t('Thay thế ảnh', '이미지 교체')}
                </button>
              )}
              <button
                type="button"
                role="menuitem"
                className={css.menuDanger}
                disabled={locked || isCover}
                title={
                  isCover
                    ? t('Hãy đổi ảnh đại diện khác trước khi gỡ ảnh này', '다른 대표 이미지를 먼저 설정하세요')
                    : undefined
                }
                onClick={onRemove}
              >
                <Trash2 size={14} />
                {t('Gỡ khỏi sản phẩm', '상품에서 제거')}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
