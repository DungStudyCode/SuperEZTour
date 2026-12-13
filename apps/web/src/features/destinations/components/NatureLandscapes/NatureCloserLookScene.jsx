import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NatureExpandIcon, NatureLoupeIcon } from './NatureLandscapeIcons';

gsap.registerPlugin(ScrollTrigger);

/**
 * Individual Fine Art Plate with optional 2.4x Optical Magnifying Lens on macro/detail works
 */
const FineArtPlate = ({ item, index, lang, closerCopy, onSelect, isPinned }) => {
  const copy = item[lang];
  const mediaRef = useRef(null);
  const [lens, setLens] = useState({ active: false, x: 50, y: 50, px: 0, py: 0 });

  const handlePointerMove = (e) => {
    if (!item.macroLens || e.pointerType === 'touch') return;
    const box = mediaRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const x = Math.max(0, Math.min(100, (px / rect.width) * 100));
    const y = Math.max(0, Math.min(100, (py / rect.height) * 100));
    setLens({ active: true, x, y, px, py });
  };

  const handlePointerLeave = () => {
    if (lens.active) setLens((prev) => ({ ...prev, active: false }));
  };

  const staggerClass = isPinned
    ? index % 3 === 1
      ? ' snl-exhibit-offset-down'
      : index % 3 === 2
        ? ' snl-exhibit-offset-up'
        : ''
    : '';

  return (
    <article
      className={`snl-plate snl-plate--${item.format}${staggerClass}`}
      data-parallax-speed={item.parallaxSpeed || 0}
      data-category={item.category}
      data-depth-tier={index % 2 === 0 ? 'near' : 'far'}
    >
      <button
        type="button"
        className="snl-plate-trigger"
        onClick={(e) => {
          const rect = mediaRef.current?.getBoundingClientRect() || null;
          onSelect(item, e.currentTarget, rect);
        }}
        aria-label={`${copy.title} — ${closerCopy.openHint}`}
      >
        <div
          ref={mediaRef}
          className={`snl-plate-media${item.macroLens ? ' has-loupe' : ''}`}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <img
            src={item.src}
            alt={`${copy.title} (${copy.location})`}
            style={{ objectPosition: item.objectPosition || '50% 50%' }}
            loading="lazy"
            decoding="async"
          />

          {item.macroLens && lens.active && (
            <div
              className="snl-optical-loupe"
              aria-hidden="true"
              style={{
                left: `${lens.px}px`,
                top: `${lens.py}px`,
                backgroundImage: `url("${item.src}")`,
                backgroundPosition: `${lens.x.toFixed(2)}% ${lens.y.toFixed(2)}%`,
              }}
            />
          )}

          <span className="snl-plate-format-tag" aria-hidden="true">
            {copy.formatLabel}
          </span>

          <span className="snl-plate-chip" aria-hidden="true">
            {item.macroLens ? <NatureLoupeIcon size={13} /> : <NatureExpandIcon size={13} />}
            <span>{item.macroLens ? closerCopy.lensHint : closerCopy.openHint}</span>
          </span>
        </div>

        <div className="snl-plate-caption">
          <div className="snl-plate-meta">
            <span className="snl-plate-tag">{copy.tag}</span>
            <span className="snl-plate-meta-sep" aria-hidden="true">·</span>
            <span className="snl-plate-loc">{copy.location}</span>
          </div>
          <h4 className="snl-plate-title">{copy.title}</h4>
          <p className="snl-plate-desc">{copy.caption}</p>
        </div>
      </button>
    </article>
  );
};

/**
 * SCENE 03 — A CLOSER LOOK
 * Fine Art Nature Photography Exhibition on Warm Ivory (#F7F5EF):
 *  - Pinned Cinema Mode (`isPinned = true`): Vertical-scroll-driven horizontal asymmetric
 *    exhibition rail with differential depth layers, clip-path reveals, category filter,
 *    interactive optical magnifying lens, and smooth exit typography transition (75–100%).
 *  - Flow Mode (`isPinned = false`): 12-column editorial vertical spread for Mobile/reduced-motion.
 */
const NatureCloserLookScene = ({
  closerLook,
  lang,
  ui,
  onOpenLightbox,
  isPinned = false,
  sceneRefs = null,
  activeElementId = 'ocean',
}) => {
  const copy = closerLook[lang];
  const [activeFilter, setActiveFilter] = useState('all');
  const closerRef = useRef(null);
  const trackRef = useRef(null);
  const viewportRef = useRef(null);

  const assignSceneRef = (key, node) => {
    if (sceneRefs?.current) {
      sceneRefs.current[key] = node;
    }
  };

  // Place a featured plate matching the active Scene 02 element near the opening of the exhibition
  // when viewing "All", creating an organic thematic bridge from Scene 02 -> Scene 03 for ALL 6 elements!
  const visibleItems = useMemo(() => {
    if (activeFilter !== 'all') {
      return closerLook.items.filter((item) => item.category === activeFilter);
    }
    return closerLook.items;
  }, [closerLook.items, activeFilter]);

  // Reset horizontal track cleanly when user filters inside Pinned Mode so filtered plates are immediately visible
  useEffect(() => {
    if (!isPinned || !trackRef.current) return;
    if (activeFilter !== 'all') {
      gsap.to(trackRef.current, { x: 0, duration: 0.45, ease: 'power2.out', overwrite: 'auto' });
    }
  }, [activeFilter, isPinned]);

  // Flow Mode ONLY: GSAP ScrollTrigger clip-path reveal
  useEffect(() => {
    if (isPinned) return undefined;
    const root = closerRef.current;
    if (!root || typeof window === 'undefined') return undefined;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const plates = root.querySelectorAll('.snl-plate');
      plates.forEach((plate, idx) => {
        const media = plate.querySelector('.snl-plate-media');
        const caption = plate.querySelector('.snl-plate-caption');
        if (media) {
          gsap.fromTo(
            media,
            { clipPath: 'inset(10% 0% 0% 0%)', opacity: 0.12, y: 20 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              y: 0,
              duration: 0.8,
              delay: (idx % 2) * 0.06,
              ease: 'power3.out',
              clearProps: 'clipPath,opacity,transform',
              scrollTrigger: { trigger: plate, start: 'top 88%', once: true },
            }
          );
        }
        if (caption) {
          gsap.fromTo(
            caption,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              delay: 0.1,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: plate, start: 'top 88%', once: true },
            }
          );
        }
      });
    }, root);

    return () => mm.revert();
  }, [activeFilter, isPinned]);

  const handleSelectPlate = (clickedItem, triggerEl, originRect) => {
    const idx = visibleItems.findIndex((x) => x.id === clickedItem.id);
    onOpenLightbox(visibleItems, Math.max(0, idx), triggerEl, originRect);
  };

  return (
    <div
      className={`snl-closer${isPinned ? ' is-pinned-scene' : ''}`}
      data-bridge-element={activeElementId}
      ref={(node) => {
        closerRef.current = node;
        assignSceneRef('root', node);
      }}
    >
      <div className="snl-closer-container">
        <header
          className="snl-closer-header"
          ref={(node) => assignSceneRef('header', node)}
        >
          <div className="snl-closer-heading-col">
            <span className="snl-closer-eyebrow">{copy.eyebrow}</span>
            <h3 className="snl-closer-title">{copy.title}</h3>
          </div>
          <p className="snl-closer-lead">{copy.lead}</p>
        </header>

        {/* Hairline Nature Group Filter */}
        <div
          className="snl-closer-filters-row"
          ref={(node) => assignSceneRef('filters', node)}
        >
          <div className="snl-closer-filters" role="group" aria-label={copy.eyebrow}>
            {closerLook.filters.map((f) => {
              const isSelected = f.id === activeFilter;
              const count =
                f.id === 'all'
                  ? closerLook.items.length
                  : closerLook.items.filter((i) => i.category === f.id).length;
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`snl-filter-btn${isSelected ? ' is-active' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => setActiveFilter(f.id)}
                >
                  <span>{f[lang]}</span>
                  <sup className="snl-filter-count">{count}</sup>
                </button>
              );
            })}
          </div>

          {isPinned && activeFilter === 'all' && (
            <span className="snl-exhibit-scroll-cue">{ui.exhibitionScrollHint}</span>
          )}
        </div>

        {/* Pinned Mode: Horizontal Asymmetric Exhibition Rail | Flow Mode: 12-Col Editorial Spread */}
        <div
          className={isPinned ? 'snl-exhibit-viewport' : 'snl-flow-viewport'}
          ref={(node) => {
            viewportRef.current = node;
            assignSceneRef('viewport', node);
          }}
        >
          <div
            ref={(node) => {
              trackRef.current = node;
              assignSceneRef('track', node);
            }}
            className={
              isPinned
                ? `snl-exhibit-rail${activeFilter !== 'all' ? ' is-filtered' : ''}`
                : `snl-magazine-spread${activeFilter !== 'all' ? ' is-filtered' : ''}`
            }
          >
            {visibleItems.map((item, idx) => (
              <FineArtPlate
                key={item.id}
                item={item}
                index={idx}
                lang={lang}
                closerCopy={copy}
                onSelect={handleSelectPlate}
                isPinned={isPinned}
              />
            ))}
          </div>
        </div>

        {/* Closing Editorial Transition Banner (Reveals 95–100% Exit) */}
        <div
          className="snl-closer-outro"
          ref={(node) => assignSceneRef('outro', node)}
        >
          <span className="snl-outro-line" aria-hidden="true" />
          <span className="snl-outro-label">{ui.nextSectionLabel}</span>
          <span className="snl-outro-line" aria-hidden="true" />
        </div>
      </div>

      {/* Subtle Bottom Tonal Exit Bridge toward Screen 05 (#culinary dark navy) */}
      {isPinned && (
        <div
          className="snl-exit-veil"
          ref={(node) => assignSceneRef('exitVeil', node)}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default NatureCloserLookScene;
