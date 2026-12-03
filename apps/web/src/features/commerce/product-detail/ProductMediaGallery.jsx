import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';

export function DemoDialog({ dialogRef, label, closeLabel, wide, onClose, children }) {
  return <dialog className={`market-dialog pd-dialog${wide ? ' pd-dialog-wide' : ''}`} ref={dialogRef} aria-label={label} onClose={onClose}>
    <div className="market-dialog-heading"><h2>{label}</h2><button type="button" aria-label={closeLabel} onClick={() => dialogRef.current.close()}><X size={21} /></button></div>
    {children}
  </dialog>;
}

function ProductMedia({ media, alt, Image, resolveMedia, lazy, tr }) {
  const [failed, setFailed] = useState(false);
  if (media.kind === 'video') {
    const url = resolveMedia(media.url);
    if (!url || failed) return <p role="status">{tr('영상을 재생할 수 없습니다.', 'Video không khả dụng.')}</p>;
    if (/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/.test(url)) {
      return <a href={url} target="_blank" rel="noopener noreferrer">{alt} · {tr('YouTube에서 보기', 'Xem trên YouTube')}</a>;
    }
    return <video controls preload="metadata" src={url} aria-label={alt} onError={() => setFailed(true)} />;
  }
  return <Image url={media.url} alt={alt} lazy={lazy} />;
}

export default function ProductMediaGallery({ product, tr, locale, Image, resolveMedia }) {
  const assets = (product.media ?? []).filter(item => resolveMedia(item.url));
  const coverAsset = assets.find(item => item.kind === 'image' && item.url === product.cover?.url);
  const cover = resolveMedia(product.cover?.url) ? [{ ...product.cover, ...coverAsset, kind: 'image' }] : [];
  const items = [...cover, ...assets.filter(item => !cover.some(entry => entry.url === item.url))];
  if (!items.length) items.push({ kind: 'image' });
  const [selected, setActive] = useState(0);
  const active = Math.min(selected, items.length - 1);
  const selectedMedia = items[active];
  const album = useRef(null);
  const touch = useRef(null);
  const title = tr('상품 이미지', 'Ảnh sản phẩm');
  const close = tr('닫기', 'Đóng');
  const label = (index) => `${items[index].kind === 'video' ? tr('영상', 'Video') : tr('이미지', 'Ảnh')} ${index + 1}/${items.length} · ${product.name[locale]}`;
  const step = amount => setActive(index => (Math.min(index, items.length - 1) + amount + items.length) % items.length);
  const renderActive = () => <ProductMedia key={selectedMedia.url ?? 'empty'} Image={Image} resolveMedia={resolveMedia}
    media={selectedMedia} alt={selectedMedia.alt?.[locale] || label(active)} tr={tr} />;
  const caption = selectedMedia.caption?.[locale];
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
      {selectedMedia.kind === 'video'
        ? renderActive()
        : <button type="button" className="pd-photo-open" onClick={() => album.current.showModal()} aria-label={tr('앨범 열기', 'Mở album')}>
        {renderActive()}
      </button>}
      <button type="button" className="pd-album" onClick={() => album.current.showModal()}><Images size={17} />{tr('전체 사진', 'Xem album')}</button>
    </div>
    {caption && <p>{caption}</p>}
    <div className="pd-thumbs" {...handlers}>{items.map((item, index) =>
      <button type="button" aria-pressed={active === index} aria-label={label(index)} key={item.id ?? item.url ?? index} onClick={() => setActive(index)}>
        {item.kind === 'video' ? <span>{tr('영상', 'Video')}</span> : <Image url={item.url} />}
      </button>)}</div>
    <DemoDialog dialogRef={album} label={title} closeLabel={close} wide>
      <div className="pd-album-image" {...handlers}>
        {renderActive()}
        {caption && <p>{caption}</p>}
        {arrows}
      </div>
    </DemoDialog>
  </section>;
}
