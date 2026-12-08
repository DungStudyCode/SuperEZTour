import React, { useEffect, useRef } from 'react';
import { Check, Compass, Mountain, Plus } from 'lucide-react';

/**
 * PA1 Discovery Panel for Da Nang 3D Discovery Atlas (35% Desktop / Carousel on Mobile).
 * - Top: Selected destination spotlight (large photo, description, highlights, Trip Builder CTA).
 * - Bottom (Desktop/Tablet) / Horizontal Touch Carousel (Mobile): Complete list of destinations
 *   with thumbnail, route index, name, category/elevation, and Trip Builder saved status.
 */
const DaNangDiscoveryPanel = ({
  panelRef,
  activeLandmark,
  destinations = [],
  selectedIds = [],
  attractionsData,
  isKorean = false,
  isCurrentInCart = false,
  onSelectLandmark,
  onToggleAttraction,
}) => {
  const itemRefs = useRef(new Map());

  // Sync active item into view inside the scrollable list/carousel without hijacking page scroll
  useEffect(() => {
    if (!activeLandmark?.id) return;
    const btn = itemRefs.current.get(activeLandmark.id);
    if (!btn) return;
    const container = btn.parentElement;
    if (!container) return;

    if (container.scrollWidth > container.clientWidth + 4) {
      // Horizontal carousel on mobile
      const targetLeft = btn.offsetLeft - (container.clientWidth - btn.clientWidth) / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    } else if (container.scrollHeight > container.clientHeight + 4) {
      // Vertical list on desktop/tablet
      const itemTop = btn.offsetTop;
      const itemBottom = itemTop + btn.offsetHeight;
      if (itemTop < container.scrollTop || itemBottom > container.scrollTop + container.clientHeight) {
        container.scrollTo({
          top: Math.max(0, itemTop - container.clientHeight / 3),
          behavior: 'smooth',
        });
      }
    }
  }, [activeLandmark?.id]);

  if (!activeLandmark) {
    return (
      <aside className="dn-atlas-panel dn-atlas-panel--empty" ref={panelRef}>
        <Compass size={22} aria-hidden="true" />
        <p>{isKorean ? '선택된 명소가 없습니다.' : 'Chưa có địa điểm được chọn.'}</p>
      </aside>
    );
  }

  const tags = Array.isArray(activeLandmark.tags) ? activeLandmark.tags.slice(0, 3) : [];
  const addLabel =
    attractionsData?.addToTripText || (isKorean ? '일정에 추가하기' : 'Thêm vào lịch trình');
  const addedLabel =
    attractionsData?.addedToTripText || (isKorean ? '일정에 담김' : 'Đã lưu vào lịch trình');
  const removeHint = isKorean ? '클릭하여 제외' : 'Nhấn để xóa';

  return (
    <aside
      className="dn-atlas-panel"
      ref={panelRef}
      aria-label={isKorean ? '다낭 명소 디스커버리 패널' : 'Bảng khám phá địa điểm Đà Nẵng'}
    >
      {/* 1. Selected Destination Spotlight */}
      <div className="dn-atlas-spotlight">
        <div className="dn-atlas-spotlight-media">
          {activeLandmark.image && (
            <img
              key={activeLandmark.id}
              src={activeLandmark.image}
              alt={activeLandmark.name}
              loading="lazy"
              decoding="async"
            />
          )}
          <div className="dn-atlas-spotlight-scrim" aria-hidden="true" />
          <div className="dn-atlas-spotlight-badges">
            <span className="dn-atlas-index-pill">{activeLandmark.routeIndex}</span>
            {activeLandmark.category && (
              <span className="dn-atlas-cat-pill">{activeLandmark.category}</span>
            )}
          </div>
          {activeLandmark.elevation && (
            <span className="dn-atlas-elev-pill">
              <Mountain size={12} aria-hidden="true" />
              <span>{activeLandmark.elevation}</span>
            </span>
          )}
        </div>

        <div className="dn-atlas-spotlight-body">
          <h3 className="dn-atlas-spotlight-title">{activeLandmark.name}</h3>
          {activeLandmark.description && (
            <p className="dn-atlas-spotlight-desc">{activeLandmark.description}</p>
          )}

          {tags.length > 0 && (
            <div className="dn-atlas-spotlight-tags">
              {tags.map((tag, idx) => (
                <span key={`${activeLandmark.id}-tag-${idx}`} className="dn-atlas-tag">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <button
            type="button"
            className={`dn-atlas-cta${isCurrentInCart ? ' is-saved' : ''}`}
            onClick={() => onToggleAttraction?.(activeLandmark.id)}
            aria-pressed={isCurrentInCart}
            title={isCurrentInCart ? removeHint : addLabel}
          >
            {isCurrentInCart ? (
              <>
                <Check size={15} strokeWidth={2.2} aria-hidden="true" />
                <span>{addedLabel}</span>
              </>
            ) : (
              <>
                <Plus size={15} strokeWidth={2.2} aria-hidden="true" />
                <span>{addLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Always-Visible Destination List (Vertical on Desktop/Tablet, Horizontal Carousel on Mobile) */}
      <div className="dn-atlas-list-wrap">
        <div className="dn-atlas-list-head">
          <span className="dn-atlas-list-label">
            {isKorean ? '탐색 명소 목록' : 'Danh sách điểm đến'}
          </span>
          <span className="dn-atlas-list-count">
            {String(destinations.length).padStart(2, '0')}
          </span>
        </div>

        <div
          className="dn-atlas-list"
          role="listbox"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          aria-label={isKorean ? '명소 선택 목록' : 'Chọn địa điểm trên bản đồ'}
        >
          {destinations.map((dest) => {
            const isActive = dest.id === activeLandmark.id;
            const isSaved = selectedIds.includes(dest.id);
            return (
              <button
                key={dest.id}
                ref={(el) => {
                  if (el) itemRefs.current.set(dest.id, el);
                  else itemRefs.current.delete(dest.id);
                }}
                type="button"
                role="option"
                aria-selected={isActive}
                className={`dn-atlas-list-item${isActive ? ' is-active' : ''}${isSaved ? ' is-saved' : ''}`}
                onClick={() => onSelectLandmark?.(dest.id)}
              >
                <span className="dn-atlas-item-thumb">
                  {dest.image && (
                    <img src={dest.image} alt="" loading="lazy" decoding="async" />
                  )}
                  <span className="dn-atlas-item-num">{dest.routeIndex}</span>
                </span>

                <span className="dn-atlas-item-copy">
                  <strong className="dn-atlas-item-name">{dest.name}</strong>
                  <span className="dn-atlas-item-meta">
                    {dest.category || dest.elevation}
                  </span>
                </span>

                <span
                  className={`dn-atlas-item-status${isSaved ? ' is-saved' : ''}`}
                  aria-label={
                    isSaved
                      ? isKorean
                        ? '일정에 담김'
                        : 'Đã lưu'
                      : isKorean
                        ? '미선택'
                        : 'Chưa lưu'
                  }
                >
                  {isSaved ? <Check size={13} strokeWidth={2.4} aria-hidden="true" /> : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default DaNangDiscoveryPanel;
