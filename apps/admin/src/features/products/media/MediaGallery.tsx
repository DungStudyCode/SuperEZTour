import { useState } from 'react';
import { ImageIcon } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import type { MediaImageItem } from './types';
import { MediaGalleryCard } from './MediaGalleryCard';
import { moveByStep, reorderById } from './MediaSortController';
import css from './mediaManager.module.css';

interface MediaGalleryProps {
  items: MediaImageItem[];
  coverUrl?: string | null;
  locked: boolean;
  onReorder: (next: MediaImageItem[]) => void;
  onOpenDetail: (item: MediaImageItem) => void;
  onPreviewFull: (item: MediaImageItem) => void;
  onSetCover: (item: MediaImageItem) => void;
  onReplace: (item: MediaImageItem) => void;
  onRemove: (item: MediaImageItem) => void;
}

export function MediaGallery({
  items,
  coverUrl,
  locked,
  onReorder,
  onOpenDetail,
  onPreviewFull,
  onSetCover,
  onReplace,
  onRemove,
}: MediaGalleryProps) {
  const { t } = useLocale();
  const [menuId, setMenuId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  return (
    <div className={css.section}>
      <div className={css.sectionHead}>
        <h3>
          {t('Bộ sưu tập hình ảnh', '이미지 갤러리')}
          <span className={css.countBadge}>
            {items.length} {t('ảnh', '장')}
          </span>
        </h3>
        {items.length > 1 && !locked && (
          <p className={css.hintText}>
            {t('Kéo tay nắm hoặc dùng nút mũi tên để sắp xếp thứ tự.', '손잡이를 끌거나 화살표 버튼으로 순서를 변경하세요.')}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <div className={css.dropzone} style={{ padding: '20px 16px' }}>
          <ImageIcon size={24} color="#64748b" />
          <p className={css.dropSub}>
            {t('Chưa có hình ảnh nào trong bộ sưu tập của sản phẩm.', '상품 갤러리에 등록된 이미지가 없습니다.')}
          </p>
        </div>
      ) : (
        <div className={css.galleryGrid}>
          {items.map((image, index) => {
            const isCover = Boolean(coverUrl && image.url === coverUrl);
            return (
              <MediaGalleryCard
                key={image.id}
                image={image}
                index={index}
                total={items.length}
                isCover={isCover}
                locked={locked}
                isDragging={draggedId === image.id}
                isDropTarget={Boolean(draggedId && overId === image.id && draggedId !== image.id)}
                menuOpen={menuId === image.id}
                onToggleMenu={() => setMenuId((prev) => (prev === image.id ? null : image.id))}
                onCloseMenu={() => setMenuId(null)}
                onOpenDetail={() => {
                  setMenuId(null);
                  onOpenDetail(image);
                }}
                onPreviewFull={() => {
                  setMenuId(null);
                  onPreviewFull(image);
                }}
                onSetCover={() => {
                  setMenuId(null);
                  onSetCover(image);
                }}
                onReplace={() => {
                  setMenuId(null);
                  onReplace(image);
                }}
                onRemove={() => {
                  setMenuId(null);
                  onRemove(image);
                }}
                onMoveStep={(delta) => onReorder(moveByStep(items, image.id, delta))}
                onDragStart={() => {
                  setMenuId(null);
                  setDraggedId(image.id);
                }}
                onDragOver={(e) => {
                  if (!draggedId || image.isPendingAttach) return;
                  e.preventDefault();
                  if (overId !== image.id) setOverId(image.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedId && !image.isPendingAttach) {
                    onReorder(reorderById(items, draggedId, image.id));
                  }
                  setDraggedId(null);
                  setOverId(null);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setOverId(null);
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
