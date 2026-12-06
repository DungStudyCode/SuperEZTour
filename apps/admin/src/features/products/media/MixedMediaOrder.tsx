import { useRef } from 'react';
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { useLocale } from '../../../app/locale';
import { moveByStep, reorderById } from './MediaSortController';
import type { MediaImageItem, MediaVideoItem } from './types';
import css from './mediaManager.module.css';

export function mixedMediaItems(order: string[] | undefined, gallery: MediaImageItem[], videos: MediaVideoItem[]) {
  const items = [
    ...gallery.map(item => ({ ...item, kind: 'image' as const, key: item.isPendingAttach ? item.assetId! : item.id })),
    ...videos.map(item => ({ ...item, kind: 'video' as const,
      key: item.isPendingAdd ? item.assetId ?? 'video:' + item.url : item.id })),
  ];
  const byId = new Map(items.map(item => [item.id, item]));
  const result = [];
  for (const id of order ?? []) {
    const item = byId.get(id);
    if (item) {
      result.push(item);
      byId.delete(id);
    }
  }
  return [...result, ...byId.values()];
}

export function replaceKindOrder(
  album: ReturnType<typeof mixedMediaItems>,
  kind: 'image' | 'video',
  next: { id: string }[],
) {
  const previousIds = new Set(album.filter(item => item.kind === kind).map(item => item.id));
  const retained = next.filter(item => previousIds.has(item.id));
  const retainedIds = new Set(retained.map(item => item.id));
  let index = 0;
  const order = album.flatMap(item => {
    if (item.kind !== kind) return [item.id];
    return retainedIds.has(item.id) ? [retained[index++].id] : [];
  });
  return [...order, ...next.filter(item => !previousIds.has(item.id)).map(item => item.id)];
}

export function MixedMediaOrder({ items, locked, onChange }: {
  items: ReturnType<typeof mixedMediaItems>;
  locked: boolean;
  onChange: (ids: string[]) => void;
}) {
  const { t } = useLocale();
  const dragged = useRef<string | null>(null);
  const change = (next: typeof items) => {
    if (next !== items) onChange(next.map(item => item.id));
  };
  if (!items.length) return null;
  return <section className={css.section} aria-label={t('Thứ tự album', '앨범 순서')}>
    <h3>{t('Thứ tự album', '앨범 순서')}</h3>
    <ol className={css.mixedOrder}>
      {items.map((item, index) => <li key={item.id} data-mixed-media-id={item.id} data-kind={item.kind}
        onDragOver={event => { if (dragged.current && !locked) event.preventDefault(); }}
        onDrop={event => {
          event.preventDefault();
          if (dragged.current && !locked) change(reorderById(items, dragged.current, item.id));
          dragged.current = null;
        }}>
        <button type="button" className={css.dragHandle} draggable={!locked} disabled={locked}
          aria-label={t('Kéo để sắp xếp trong album', '드래그하여 앨범 순서 변경')}
          onDragStart={event => {
            dragged.current = item.id;
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', item.id);
          }}
          onDragEnd={() => { dragged.current = null; }}>
          <GripVertical size={16} />
        </button>
        <span>{item.kind === 'image' ? t('Ảnh', '이미지') : t('Video', '영상')}</span>
        <span>{t(item.altVi, item.altKo) || item.filename || item.url}</span>
        <button type="button" className={css.tinyIconBtn} disabled={locked || index === 0}
          aria-label={t('Lên một vị trí', '위로 이동')} onClick={() => change(moveByStep(items, item.id, -1))}>
          <ChevronUp size={16} />
        </button>
        <button type="button" className={css.tinyIconBtn} disabled={locked || index === items.length - 1}
          aria-label={t('Xuống một vị trí', '아래로 이동')} onClick={() => change(moveByStep(items, item.id, 1))}>
          <ChevronDown size={16} />
        </button>
      </li>)}
    </ol>
  </section>;
}
