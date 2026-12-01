import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';

export function DemoDialog({ dialogRef, label, closeLabel, wide, onClose, children }) {
  return <dialog className={`market-dialog pd-dialog${wide ? ' pd-dialog-wide' : ''}`} ref={dialogRef} aria-label={label} onClose={onClose}>
    <div className="market-dialog-heading"><h2>{label}</h2><button type="button" aria-label={closeLabel} onClick={() => dialogRef.current.close()}><X size={21} /></button></div>
    {children}
  </dialog>;
}

function ProductMedia({ media, alt, Image, resolveMedia, lazy }) {
  if (media.kind === 'video' && resolveMedia(media.url)) {
    return <video controls preload="metadata" src={resolveMedia(media.url)} aria-label={alt} />;
  }
  return <Image url={media.url} alt={alt} lazy={lazy} />;
}

export default function ProductMediaGallery({ product, tr, locale, Image, resolveMedia }) {
  const cover = product.cover?.url ? [{ ...product.cover, kind: 'image' }] : [];
  const items = [...cover, ...(product.media ?? []).filter(item => !cover.some(entry => entry.url === item.url))];
  if (!items.length) items.push({ kind: 'image' });
  const [active, setActive] = useState(0);
  const album = useRef(null);
  const touch = useRef(null);
  const title = tr('상품 이미지', 'Ảnh sản phẩm');
  const close = tr('닫기', 'Đóng');
  const label = (index) => `${tr('예시 이미지', 'Ảnh minh họa')} ${index + 1}/${items.length} · ${product.name[locale]}`;
  const step = amount => setActive(index => (index + amount + items.length) % items.length);
  const handlers = {
    onTouchStart: event => { touch.current = event.touches[0].clientX; },
    onTouchEnd: event => {
      if (touch.current === null) return;
      const delta = touch.current - event.changedTouches[0].clientX;
      if (Math.abs(delta) > 40) step(delta > 0 ? 1 : -1);
      touch.current = null;
    },
    onKeyDown: event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        step(event.key === 'ArrowRight' ? 1 : -1);
      }
    },
  };
  const arrows = items.length > 1 && (
    <div className="pd-gallery-controls">
      <button type="button" onClick={() => step(-1)} aria-label={tr('이전 이미지', 'Ảnh trước')}><ChevronLeft size={22} /></button>
      <span aria-live="polite">{active + 1} / {items.length}</span>
      <button type="button" onClick={() => step(1)} aria-label={tr('다음 이미지', 'Ảnh tiếp')}><ChevronRight size={22} /></button>
    </div>
  );
  return <section aria-label={title} className="pd-gallery">
    <div className="pd-photo" {...handlers}>
      {items[active].kind === 'video'
        ? <ProductMedia Image={Image} resolveMedia={resolveMedia} media={items[active]} alt={items[active].alt?.[locale] || label(active)} />
        : <button type="button" className="pd-photo-open" onClick={() => album.current.showModal()} aria-label={tr('앨범 열기', 'Mở album')}>
        <ProductMedia Image={Image} resolveMedia={resolveMedia} key={active} media={items[active]} alt={items[active].alt?.[locale] || label(active)} />
      </button>}
      <button type="button" className="pd-album" onClick={() => album.current.showModal()}><Images size={17} />{tr('전체 사진', 'Xem album')}</button>
    </div>
    <div className="pd-thumbs" {...handlers}>{items.map((item, index) =>
      <button type="button" aria-pressed={active === index} aria-label={label(index)} key={item.id ?? item.url ?? index} onClick={() => setActive(index)}>
        <Image url={item.kind === 'video' ? undefined : item.url} />
      </button>)}</div>
    <DemoDialog dialogRef={album} label={title} closeLabel={close} wide>
      <div className="pd-album-image" {...handlers}>
        <ProductMedia Image={Image} resolveMedia={resolveMedia} key={active} media={items[active]} alt={items[active].alt?.[locale] || label(active)} />
        {arrows}
      </div>
    </DemoDialog>
  </section>;
}
