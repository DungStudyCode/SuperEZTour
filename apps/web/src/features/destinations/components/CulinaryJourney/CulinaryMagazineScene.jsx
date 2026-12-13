import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { CULINARY_UI_COPY } from '../../data/culinary/da-nang.culinary';
import { CULINARY_CATEGORY_ICONS } from './CulinaryIcons';

/**
 * Super EZ Tour — WEB-UX-14 · Scene 03: Discover Every Flavor
 * Luxury Culinary Magazine on Warm Ivory (Natural Scroll · Zero Pin)
 *
 * - Reuses 100% of recovered culinary dishes & category definitions
 * - Asymmetric 12-column magazine layout (panorama, wide, tall, standard)
 * - GSAP smooth category filter transitions (zero page reload, zero scroll jump)
 * - Scroll-triggered stagger reveal
 * - Click opens Shared Culinary Quick View (zero commercial pricing/cart layout)
 */

export default function CulinaryMagazineScene({
  dishes = [],
  categories = [],
  culinaryData = null,
  activeCategory = 'all',
  onSelectCategory,
  language = 'ko',
  reducedMotion = false,
  onOpenQuickView,
}) {
  const ui = CULINARY_UI_COPY[language] || CULINARY_UI_COPY.ko;
  const gridRef = useRef(null);
  const mountedRef = useRef(false);

  const safeCategories = useMemo(() => {
    if (Array.isArray(categories) && categories.length > 0) return categories;
    return [{ id: 'all', label: language === 'vi' ? 'Tất cả món ngon' : '전체 요리' }];
  }, [categories, language]);

  const categoryCounts = useMemo(() => {
    const counts = { all: dishes.length };
    for (const cat of safeCategories) {
      if (cat.id === 'all') continue;
      counts[cat.id] = dishes.filter((d) => d.category === cat.id).length;
    }
    return counts;
  }, [dishes, safeCategories]);

  const filteredDishes = useMemo(() => {
    if (activeCategory === 'all') return dishes;
    return dishes.filter((d) => d.category === activeCategory);
  }, [dishes, activeCategory]);

  // Smooth GSAP animated transition when changing category filter
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || reducedMotion) return undefined;
    if (!mountedRef.current) {
      mountedRef.current = true;
      return undefined;
    }
    const cards = grid.querySelectorAll('.cul-mag-card');
    if (!cards.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 18, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.48,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        }
      );
    }, grid);
    return () => ctx.revert();
  }, [activeCategory, reducedMotion]);

  // Scroll-triggered stagger reveal
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reducedMotion || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }
    const cards = Array.from(grid.querySelectorAll('.cul-mag-card'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.dataset.revealed = 'true';
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -5% 0px', threshold: 0.08 }
    );
    cards.forEach((c) => {
      if (c.dataset.revealed !== 'true') observer.observe(c);
    });
    return () => observer.disconnect();
  }, [filteredDishes, reducedMotion]);

  return (
    <div
      id="culinary-magazine"
      className="cul-mag-section"
      data-culinary-scene="magazine"
      data-active-category={activeCategory}
    >
      <div className="cul-mag-inner">
        <header className="cul-mag-header">
          <div className="cul-mag-header-copy">
            <span className="cul-mag-eyebrow">{ui.magazineEyebrow}</span>
            <h2 className="cul-mag-title">{ui.magazineTitle}</h2>
            {culinaryData?.lead && (
              <p className="cul-mag-lead">{culinaryData.lead}</p>
            )}
          </div>
          <div className="cul-mag-counter" aria-live="polite">
            <span className="cul-mag-counter-num">
              {String(filteredDishes.length).padStart(2, '0')}
            </span>
            <span className="cul-mag-counter-label">{ui.countSuffix}</span>
          </div>
        </header>

        {/* Recovered Category Filters with Bespoke Signature SVG Icons */}
        <div className="cul-mag-filter-bar" role="tablist" aria-label={ui.magazineEyebrow}>
          {safeCategories.map((cat) => {
            const IconComp = CULINARY_CATEGORY_ICONS[cat.id] || CULINARY_CATEGORY_ICONS.all;
            const isSelected = activeCategory === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-culinary-filter={cat.id}
                className={`cul-mag-filter-pill${isSelected ? ' is-active' : ''}`}
                onClick={() => onSelectCategory?.(cat.id)}
              >
                <span className="cul-mag-filter-ico">
                  <IconComp size={18} />
                </span>
                <span>{cat.label}</span>
                <span className="cul-mag-filter-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Asymmetric 12-Column Editorial Magazine Grid */}
        <div ref={gridRef} className="cul-mag-grid">
          {filteredDishes.map((dish, idx) => {
            const spanClass =
              activeCategory === 'all'
                ? `is-${dish.meta?.layoutSpan || 'standard'}`
                : idx % 2 === 0
                  ? 'is-panorama'
                  : 'is-wide';

            return (
              <article
                key={`mag-${dish.id}`}
                className={`cul-mag-card ${spanClass}`}
                data-culinary-card={dish.id}
                data-revealed={reducedMotion ? 'true' : undefined}
              >
                <button
                  type="button"
                  className="cul-mag-card-btn"
                  onClick={(e) =>
                    onOpenQuickView?.(
                      dish,
                      e.currentTarget.getBoundingClientRect()
                    )
                  }
                  aria-label={`${dish.displayName} — ${ui.flavorsExploreBtn}`}
                >
                  <div className="cul-mag-media">
                    <img
                      src={dish.coverMedia?.src || dish.image}
                      alt={dish.displayName}
                      className="cul-mag-img"
                      style={{
                        objectPosition: dish.coverMedia?.defaultFocal || '50% 50%',
                      }}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="cul-mag-media-mask" aria-hidden="true" />
                    <div className="cul-mag-card-badges">
                      <span className="cul-mag-ch-badge">
                        {dish.chapter || `0${idx + 1}`}
                      </span>
                      {dish.categoryLabel && (
                        <span className="cul-mag-cat-badge">
                          {dish.categoryLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="cul-mag-body">
                    <div className="cul-mag-meta-row">
                      <span className="cul-mag-spot-mini">
                        {dish.spot || dish.secondaryName}
                      </span>
                      <span className="cul-mag-arrow" aria-hidden="true">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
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

                    <h3 className="cul-mag-card-title">{dish.displayName}</h3>
                    <p className="cul-mag-card-desc">
                      {dish.slogan || dish.desc}
                    </p>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
