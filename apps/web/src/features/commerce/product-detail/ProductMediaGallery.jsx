import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Film, Images, Play, X } from 'lucide-react';
import { resolveOrderedGalleryItems, resolveVideoProvider } from './galleryOrder';

export function DemoDialog({ dialogRef, label, closeLabel, wide, onClose, children }) {
  return <dialog className={`market-dialog pd-dialog${wide ? ' pd-dialog-wide' : ''}`} ref={dialogRef} aria-label={label} onClose={onClose}>
    <div className="market-dialog-heading"><h2>{label}</h2><button type="button" aria-label={closeLabel} onClick={() => dialogRef.current.close()}><X size={21} /></button></div>
    {children}
  </dialog>;
}

export function ProductMedia({ media, alt, Image, resolveMedia, lazy, tr }) {
  const [failed, setFailed] = useState(false);
  if (media.kind === 'video') {
    const url = resolveMedia(media.url);
    if (!url || failed) return <p role="status">{tr('영상을 재생할 수 없습니다.', 'Video không khả dụng.')}</p>;
    const { provider } = resolveVideoProvider(url);
    if (provider === 'youtube') {
      return <a className="pd-video-external-link" href={url} target="_blank" rel="noopener noreferrer">{alt} · {tr('YouTube에서 보기', 'Xem trên YouTube')}</a>;
    }
    if (provider === 'vimeo') {
      return <a className="pd-video-external-link" href={url} target="_blank" rel="noopener noreferrer">{alt} · {tr('Vimeo에서 보기', 'Xem trên Vimeo')}</a>;
    }
    return <video controls preload="metadata" src={url} aria-label={alt} onError={() => setFailed(true)} />;
  }
  return <Image url={media.url} alt={alt} lazy={lazy} />;
}

/**
 * PG05 & PG06 — High-resolution image with upscale protection + clean Video Preview Card.
 * Never autoplays videos and never stretches low-resolution thumbnails or posters.
 */
function GalleryTileMedia({ item, alt, Image, resolveMedia, lazy, tr }) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [lowRes, setLowRes] = useState(false);

  if (item.kind === 'video') {
    const url = resolveMedia(item.url);
    const { provider } = resolveVideoProvider(url);
    const isDirectVideo = Boolean(url) && provider === 'direct' && !videoFailed;
    return (
      <div className="pd-video-tile">
        {isDirectVideo ? (
          <video
            muted
            playsInline
            preload="metadata"
            src={url}
            aria-hidden="true"
            onError={() => setVideoFailed(true)}
          />
        ) : (
          <div className="pd-video-poster-card" aria-hidden="true">
            <Film size={22} className="pd-video-poster-icon" />
          </div>
        )}
        <span className="pd-video-play-center" aria-hidden="true">
          <Play size={18} fill="currentColor" />
        </span>
        <span className="pd-tile-video-badge" aria-hidden="true">
          {tr('영상', 'Video')}
        </span>
      </div>
    );
  }

  const resolvedUrl = resolveMedia(item.url);
  if (!resolvedUrl || imgFailed) {
    return <Image url={undefined} alt={alt} lazy={lazy} />;
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      data-lowres={lowRes ? 'true' : undefined}
      onError={() => setImgFailed(true)}
      onLoad={(e) => {
        const el = e.currentTarget;
        const rect = el.getBoundingClientRect();
        if (
          el.naturalWidth > 0 &&
          (el.naturalWidth < 200 || el.naturalHeight < 150 || (rect.width > 0 && rect.width / el.naturalWidth > 2.2))
        ) {
          setLowRes(true);
        }
      }}
    />
  );
}

export default function ProductMediaGallery({ product, tr, locale, Image, resolveMedia }) {
  const items = resolveOrderedGalleryItems(product, resolveMedia);
  const hasMedia = items.length > 0;
  if (!items.length) items.push({ kind: 'image' });

  const photoCount = hasMedia ? items.filter(i => i.kind !== 'video').length : 0;
  const videoCount = hasMedia ? items.filter(i => i.kind === 'video').length : 0;

  const [selected, setActive] = useState(0);
  const active = Math.min(selected, items.length - 1);
  const selectedMedia = items[active];
  const album = useRef(null);
  const touch = useRef(null);
  const trackRef = useRef(null);

  const title = tr('상품 이미지', 'Ảnh sản phẩm');
  const close = tr('닫기', 'Đóng');
  const label = (index) => `${items[index].kind === 'video' ? tr('영상', 'Video') : tr('이미지', 'Ảnh')} ${index + 1}/${items.length} · ${product.name[locale]}`;
  const openAlbumAt = (index) => {
    setActive(index);
    album.current?.showModal();
  };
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

  const onCarouselScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth <= 0) return;
    const nextIndex = Math.max(0, Math.min(items.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    if (nextIndex !== active) setActive(nextIndex);
  };

  // PG01 & PG04: Adaptive mosaic up to 5 items (1+2 asymmetric on 3, 1+3 on 4, 1+4 on 5+)
  const mosaicItems = items.slice(0, 5);
  const extraCount = items.length > 5 ? items.length - 5 : 0;

  const mediaSummary = videoCount > 0
    ? tr(`사진 ${photoCount} · 영상 ${videoCount}`, `${photoCount} ảnh · ${videoCount} video`)
    : tr(`${photoCount}장`, `${photoCount} ảnh`);

  const arrows = items.length > 1 && (
    <div className="pd-gallery-controls">
      <button type="button" onClick={() => step(-1)} aria-label={tr('이전 이미지', 'Ảnh trước')}><ChevronLeft size={22} /></button>
      <span aria-live="polite">{active + 1} / {items.length}</span>
      <button type="button" onClick={() => step(1)} aria-label={tr('다음 이미지', 'Ảnh tiếp')}><ChevronRight size={22} /></button>
    </div>
  );

  return (
    <section aria-label={title} className="pd-gallery" data-count={hasMedia ? String(mosaicItems.length) : '0'}>
      <div className="pd-gallery-frame">
        <div className="pd-mosaic">
          {!hasMedia ? (
            <div className="pd-mosaic-tile pd-mosaic-empty">
              <Image url={undefined} alt={label(0)} lazy={false} />
            </div>
          ) : mosaicItems.map((item, index) => {
            const alt = item.alt?.[locale] || label(index);
            const isLastExtraTile = index === mosaicItems.length - 1 && extraCount > 0;
            return (
              <button
                key={item.id ?? item.url ?? index}
                type="button"
                className="pd-mosaic-tile"
                data-media-index={index}
                data-media-kind={item.kind}
                data-media-id={item.id ?? undefined}
                onClick={() => openAlbumAt(index)}
                aria-label={label(index)}
              >
                <GalleryTileMedia item={item} alt={alt} Image={Image} resolveMedia={resolveMedia} lazy={index > 0} tr={tr} />
                {isLastExtraTile && (
                  <span className="pd-mosaic-more" aria-hidden="true">+{extraCount}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="pd-carousel">
          <div className="pd-carousel-track" ref={trackRef} onScroll={onCarouselScroll}>
            {!hasMedia ? (
              <div className="pd-carousel-slide pd-carousel-empty">
                <Image url={undefined} alt={label(0)} lazy={false} />
              </div>
            ) : items.map((item, index) => {
              const alt = item.alt?.[locale] || label(index);
              return (
                <button
                  key={item.id ?? item.url ?? index}
                  type="button"
                  className="pd-carousel-slide"
                  data-media-index={index}
                  data-media-kind={item.kind}
                  data-media-id={item.id ?? undefined}
                  onClick={() => openAlbumAt(index)}
                  aria-label={label(index)}
                >
                  <GalleryTileMedia item={item} alt={alt} Image={Image} resolveMedia={resolveMedia} lazy={index > 0} tr={tr} />
                </button>
              );
            })}
          </div>
          {hasMedia && (
            <span className="pd-carousel-counter" aria-live="polite">{active + 1} / {items.length}</span>
          )}
        </div>

        {hasMedia && (
          <button type="button" className="pd-album" onClick={() => openAlbumAt(active)}>
            <Images size={15} aria-hidden="true" />
            <span>{tr('전체 사진', 'Xem album')}</span>
            <span className="pd-album-count">({mediaSummary})</span>
          </button>
        )}
      </div>

      <DemoDialog dialogRef={album} label={title} closeLabel={close} wide>
        <div
          className="pd-album-image"
          data-active-index={active}
          data-active-kind={selectedMedia.kind}
          {...handlers}
        >
          {renderActive()}
          {caption && <p>{caption}</p>}
          {arrows}
          {hasMedia && items.length > 1 && (
            <div className="pd-album-strip" role="list" aria-label={tr('미디어 순서 목록', 'Danh sách media theo thứ tự')}>
              {items.map((item, idx) => {
                const thumbUrl = item.kind === 'image' ? resolveMedia(item.url) : null;
                return (
                  <button
                    key={item.id ?? item.url ?? idx}
                    type="button"
                    role="listitem"
                    className={`pd-album-thumb${idx === active ? ' is-active' : ''}`}
                    data-media-index={idx}
                    data-media-kind={item.kind}
                    data-media-id={item.id ?? undefined}
                    aria-current={idx === active ? 'true' : undefined}
                    aria-label={label(idx)}
                    onClick={() => setActive(idx)}
                  >
                    {thumbUrl ? (
                      <img src={thumbUrl} alt="" loading="lazy" />
                    ) : (
                      <span className="pd-album-thumb-video" aria-hidden="true">
                        <Play size={14} fill="currentColor" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DemoDialog>
    </section>
  );
}
