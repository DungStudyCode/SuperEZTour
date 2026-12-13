import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  ATTRACTION_CATEGORIES,
  DA_NANG_ATTRACTIONS_UI,
  resolveAttractionMedia,
} from '../../data/attractions/da-nang.attractions';
import { ATTRACTION_CATEGORY_ICONS } from './IconicAttractionIcons';

/**
 * Super EZ Tour — WEB-UX-13 V3 · Scene 02: Explore All
 * Warm Ivory Luxury Travel Magazine Collection (Natural Scroll · Zero Pin)
 *
 * - 6 Category Filters with bespoke Signature SVG Icons + smooth animated transitions
 * - Asymmetric 12-column editorial magazine grid (panorama, wide, tall, standard frames)
 * - Default 9 items in "All" with "Xem thêm" / "Thu gọn" toggle
 * - Single source of truth: multi-category membership, clear parent note for Golden Bridge
 * - Zero commercial pricing, booking, cart, or Trip Builder controls
 */

const INITIAL_VISIBLE_ALL = 9;

// Assign graceful asymmetric rhythm across filtered subsets so every category feels editorial
function getEditorialSpanClass(item, index, activeCategory) {
  if (activeCategory === 'all') {
    if (item.layoutSpan) return `is-${item.layoutSpan}`;
  }
  // Balanced magazine cadence for filtered subsets (total 12 columns on desktop)
  const pattern = ['panorama', 'wide', 'tall', 'standard', 'standard', 'wide'];
  return `is-${pattern[index % pattern.length]}`;
}

export default function AttractionCollectionScene({
  attractions = [],
  activeCategory = 'all',
  onSelectCategory,
  showAll = false,
  onToggleShowAll,
  language = 'ko',
  reducedMotion = false,
  onOpenQuickView,
}) {
  const ui = DA_NANG_ATTRACTIONS_UI[language] || DA_NANG_ATTRACTIONS_UI.ko;
  const gridRef = useRef(null);
  const sectionRef = useRef(null);
  const hasMountedFilterRef = useRef(false);

  // Precompute counts per category cleanly from published records
  const categoryCounts = useMemo(() => {
    const counts = { all: attractions.length };
    for (const cat of ATTRACTION_CATEGORIES) {
      if (cat.id === 'all') continue;
      counts[cat.id] = attractions.filter((item) =>
        item.categoryIds?.includes(cat.id)
      ).length;
    }
    return counts;
  }, [attractions]);

  const filteredAttractions = useMemo(() => {
    if (activeCategory === 'all') return attractions;
    return attractions.filter((item) =>
      item.categoryIds?.includes(activeCategory)
    );
  }, [attractions, activeCategory]);

  const shouldSlice =
    activeCategory === 'all' &&
    !showAll &&
    filteredAttractions.length > INITIAL_VISIBLE_ALL;

  const visibleAttractions = useMemo(() => {
    if (!shouldSlice) return filteredAttractions;
    return filteredAttractions.slice(0, INITIAL_VISIBLE_ALL);
  }, [filteredAttractions, shouldSlice]);

  const hiddenCount = Math.max(
    0,
    filteredAttractions.length - visibleAttractions.length
  );

  // Smooth GSAP staggered entrance whenever filter or showAll changes (zero scroll jump)
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || reducedMotion) return undefined;

    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true;
      return undefined;
    }

    const cards = grid.querySelectorAll('.att-col-card');
    if (!cards.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 20, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.52,
          stagger: { each: 0.04, from: 'start' },
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        }
      );
    }, grid);

    return () => ctx.revert();
  }, [activeCategory, showAll, reducedMotion]);

  // Initial scroll-triggered stagger reveal as cards enter viewport
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reducedMotion || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const cards = Array.from(grid.querySelectorAll('.att-col-card'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.dataset.revealed = 'true';
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );
    cards.forEach((card) => {
      if (card.dataset.revealed !== 'true') {
        observer.observe(card);
      }
    });
    return () => observer.disconnect();
  }, [visibleAttractions, reducedMotion]);

  const handleCardClick = (item, event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onOpenQuickView?.(item, rect, 'collection');
  };

  return (
    <div
      id="attractions-collection"
      ref={sectionRef}
      className="att-col-section"
      data-active-category={activeCategory}
    >
      <div className="att-col-inner">
        {/* Editorial Magazine Header */}
        <header className="att-col-header">
          <div className="att-col-header-copy">
            <span className="att-col-eyebrow">{ui.collectionEyebrow}</span>
            <h2 className="att-col-title">{ui.collectionTitle}</h2>
            <p className="att-col-subtitle">{ui.collectionSubtitle}</p>
          </div>
          <div className="att-col-counter" aria-live="polite">
            <span className="att-col-counter-num">
              {String(filteredAttractions.length).padStart(2, '0')}
            </span>
            <span className="att-col-counter-label">{ui.countSuffix}</span>
          </div>
        </header>

        {/* 6 Category Filters with Bespoke Signature SVG Icons */}
        <div
          className="att-filter-bar"
          role="tablist"
          aria-label={ui.collectionEyebrow}
        >
          {ATTRACTION_CATEGORIES.map((cat) => {
            const IconComp = ATTRACTION_CATEGORY_ICONS[cat.id];
            const isSelected = activeCategory === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-category-filter={cat.id}
                className={`att-filter-pill${isSelected ? ' is-active' : ''}`}
                onClick={() => onSelectCategory?.(cat.id)}
              >
                <span className="att-filter-ico">
                  {IconComp && <IconComp size={18} />}
                </span>
                <span className="att-filter-label">{cat[language]}</span>
                <span className="att-filter-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Asymmetric Editorial Collection Grid */}
        <div ref={gridRef} className="att-col-grid">
          {visibleAttractions.map((item, idx) => {
            const media = resolveAttractionMedia(item.coverMediaId);
            const spanClass = getEditorialSpanClass(item, idx, activeCategory);
            const isCentralExtension = Boolean(item.isCentralExtension);

            return (
              <article
                key={item.id}
                className={`att-col-card ${spanClass}`}
                data-attraction-card={item.id}
                data-revealed={reducedMotion ? 'true' : undefined}
              >
                <button
                  type="button"
                  className="att-col-card-btn"
                  onClick={(e) => handleCardClick(item, e)}
                  aria-label={`${item.name?.[language]} — ${ui.spotlightExploreBtn}`}
                >
                  <div className="att-col-media">
                    {media && (
                      <img
                        src={media.src}
                        alt={media.alt?.[language] || item.name?.[language]}
                        className="att-col-img"
                        style={{
                          objectPosition: media.defaultFocal || '50% 50%',
                        }}
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                    <span className="att-col-media-mask" aria-hidden="true" />
                    <div className="att-col-top-tags">
                      <span
                        className={`att-col-region-tag${isCentralExtension ? ' is-extension' : ''}`}
                      >
                        {item.regionalTag?.[language]}
                      </span>
                      {item.parentNote?.[language] && (
                        <span className="att-col-parent-tag">
                          {item.parentNote[language]}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="att-col-body">
                    <div className="att-col-meta">
                      <span className="att-col-loc">
                        {item.location?.[language]}
                      </span>
                      <span className="att-col-arrow" aria-hidden="true">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M7 17L17 7M17 7H8.5M17 7V15.5"
                            stroke="currentColor"
                            strokeWidth="1.65"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </div>
                    <h3 className="att-col-card-title">
                      {item.name?.[language]}
                    </h3>
                    <p className="att-col-card-desc">
                      {item.shortDescription?.[language]}
                    </p>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        {/* Show More / Show Less Toggle (Visible for "All" when > 9 items) */}
        {activeCategory === 'all' &&
          filteredAttractions.length > INITIAL_VISIBLE_ALL && (
            <div className="att-col-more-wrap">
              <button
                type="button"
                className="att-col-more-btn"
                data-collection-toggle={showAll ? 'collapse' : 'expand'}
                onClick={onToggleShowAll}
              >
                <span>
                  {showAll
                    ? ui.showLessBtn
                    : `${ui.showMoreBtn} (+${hiddenCount})`}
                </span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  className={showAll ? 'is-rotated' : ''}
                  aria-hidden="true"
                >
                  <path
                    d="M6 9L12 15L18 9"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          )}
      </div>
    </div>
  );
}
