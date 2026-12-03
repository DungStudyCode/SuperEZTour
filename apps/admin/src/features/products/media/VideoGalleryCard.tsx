import {
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  GripVertical,
  Pencil,
  Play,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useLocale } from '../../../app/locale';
import type { MediaVideoItem } from './types';
import { formatBytes, parseSafeVideoSource } from './uploadService';
import css from './mediaManager.module.css';

interface VideoGalleryCardProps {
  video: MediaVideoItem;
  index: number;
  total: number;
  locked: boolean;
  isDragging: boolean;
  isDropTarget: boolean;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onPreview: () => void;
  onEdit: () => void;
  onReplace: () => void;
  onRemove: () => void;
  onMoveStep: (delta: -1 | 1) => void;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: () => void;
}

export function VideoGalleryCard({
  video,
  index,
  total,
  locked,
  isDragging,
  isDropTarget,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  onPreview,
  onEdit,
  onReplace,
  onRemove,
  onMoveStep,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: VideoGalleryCardProps) {
  const { t } = useLocale();
  const parsed = parseSafeVideoSource(video.url);
  const sourceLabel =
    parsed?.provider === 'youtube'
      ? 'YouTube'
      : parsed?.provider === 'vimeo'
        ? 'Vimeo'
        : t('Video tải lên', '업로드 영상');

  const cardClasses = [
    css.videoCard,
    isDragging ? css.galleryCardDragging : '',
    isDropTarget ? css.galleryCardDropTarget : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={cardClasses}
      data-video-id={video.id}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <button
        type="button"
        className={css.videoThumb}
        onClick={onPreview}
        aria-label={t(`Xem trước video ${index + 1}`, `영상 ${index + 1} 미리 보기`)}
      >
        {parsed?.thumbnailUrl ? (
          <img src={parsed.thumbnailUrl} alt={t(video.altVi, video.altKo)} loading="lazy" />
        ) : parsed?.provider === 'uploaded' ? (
          <video
            src={parsed.embedUrl}
            muted
            preload="metadata"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : null}
        <span className={css.videoSourceTag}>{sourceLabel}</span>
        {video.isPendingAdd && (
          <span className={css.pendingBadge}>{t('Chờ lưu', '저장 대기')}</span>
        )}
        <span className={css.videoPlayBadge} aria-hidden="true">
          <Play size={18} fill="currentColor" />
        </span>
      </button>

      <div className={css.videoBody}>
        <p className={css.videoTitle} title={t(video.altVi, video.altKo)}>
          {t(video.altVi, video.altKo)}
        </p>
        <span className={css.videoMeta}>
          {sourceLabel}
          {video.bytes ? ` · ${formatBytes(video.bytes)}` : ''}
          {video.durationSeconds ? ` · ${video.durationSeconds}s` : ''}
        </span>
      </div>

      <div className={css.cardFooter}>
        <button
          type="button"
          className={css.dragHandle}
          draggable={!locked && !video.isPendingAdd}
          disabled={locked || Boolean(video.isPendingAdd)}
          aria-label={t('Kéo để sắp xếp thứ tự video', '드래그하여 영상 순서 변경')}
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
            e.dataTransfer.setData('text/plain', video.id);
            onDragStart();
          }}
          onDragEnd={onDragEnd}
        >
          <GripVertical size={15} />
        </button>

        <span className={css.orderNum}>#{index + 1}</span>

        {!locked && total > 1 && !video.isPendingAdd && (
          <span className={css.moveArrows}>
            <button
              type="button"
              className={css.tinyIconBtn}
              disabled={index === 0}
              onClick={() => onMoveStep(-1)}
              aria-label={t('Di chuyển video sang trái', '왼쪽으로 이동')}
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              className={css.tinyIconBtn}
              disabled={index === total - 1}
              onClick={() => onMoveStep(1)}
              aria-label={t('Di chuyển video sang phải', '오른쪽으로 이동')}
            >
              <ChevronRight size={14} />
            </button>
          </span>
        )}

        <div className={css.menuWrap}>
          <button
            type="button"
            className={css.menuBtn}
            aria-label={t('Menu thao tác video', '영상 작업 메뉴')}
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
              <button type="button" role="menuitem" onClick={onPreview}>
                <Play size={14} />
                {t('Xem trước', '미리 보기')}
              </button>
              <button type="button" role="menuitem" disabled={locked} onClick={onEdit}>
                <Pencil size={14} />
                {t('Chỉnh sửa thông tin', '정보 수정')}
              </button>
              {!video.isPendingAdd && (
                <button type="button" role="menuitem" disabled={locked} onClick={onReplace}>
                  <RefreshCw size={14} />
                  {t('Thay thế video', '영상 교체')}
                </button>
              )}
              <button type="button" role="menuitem" className={css.menuDanger} disabled={locked} onClick={onRemove}>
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
