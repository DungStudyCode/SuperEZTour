import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Coffee,
  Utensils,
  Waves,
} from 'lucide-react';
import { useRenderingTier } from '../../../../core/performance';
import { getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import {
  THREE_ISLANDS_COPY,
  THREE_ISLANDS_DATA,
  THREE_ISLANDS_SERVICES_ROUTE,
  THREE_ISLANDS_WORLD_ID,
  computeThreeIslandsLayout,
} from './threeIslands.data';
import './ThreeIslandsWorld.css';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function ActivityGlyph({ id }) {
  if (id === 'canoe') return <Anchor size={12} aria-hidden="true" />;
  if (id === 'snorkel' || id === 'swim') return <Waves size={12} aria-hidden="true" />;
  if (id === 'photo') return <Camera size={12} aria-hidden="true" />;
  if (id === 'seafood') return <Utensils size={12} aria-hidden="true" />;
  return <Coffee size={12} aria-hidden="true" />;
}

/**
 * WEB-PQ — SC05 / THREE ISLANDS UNIFICATION (`cum-ba-dao`)
 * ONE shared component, ONE GSAP ScrollTrigger timeline for all 3 southern islands:
 *   01. Hòn Móng Tay  ·  02. Hòn Gầm Ghì  ·  03. Hòn Mây Rút (Trong & Ngoài)
 */
const ThreeIslandsWorld = ({
  locale = 'ko',
  phase,
  initialSection = null,
  onReturnToMap,
  onExitToGateway,
}) => {
  const copy = THREE_ISLANDS_COPY[locale] || THREE_ISLANDS_COPY.ko;
  const { reducedMotion } = useRenderingTier();

  const scrollerRef = useRef(null);
  const trackRef = useRef(null);
  const fillRef = useRef(null);
  const panelRefs = useRef([]);

  const [activeIdx, setActiveIdx] = useState(() => {
    const found = THREE_ISLANDS_DATA.findIndex((x) => x.id === initialSection);
    return found >= 0 ? found : -1;
  });
  const [selectedMediaIdx, setSelectedMediaIdx] = useState({
    'hon-mong-tay': 0,
    'hon-gam-ghi': 0,
    'hon-may-rut': 0,
  });
  const [showIntro, setShowIntro] = useState(true);
  const [showEnding, setShowEnding] = useState(false);

  const applyLayout = useCallback((weights) => {
    weights.forEach((w, i) => {
      const el = panelRefs.current[i];
      if (!el) return;
      el.style.setProperty('--ti-grow', String(w));
    });
  }, []);

  // Scroll to a specific island window (or 0.06 for Equal View) inside `.ti-scroller`
  const jumpToProgress = useCallback(
    (ratio) => {
      const scroller = scrollerRef.current;
      const track = trackRef.current;
      if (!scroller || !track) return;
      const maxOffset = Math.max(0, track.offsetHeight - scroller.clientHeight);
      scroller.scrollTo({
        top: Math.max(0, maxOffset * clamp01(ratio)),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [reducedMotion]
  );

  const handleSelectIsland = useCallback(
    (idx) => {
      if (reducedMotion) {
        setActiveIdx((prev) => (prev === idx ? -1 : idx));
        const nextWeights = THREE_ISLANDS_DATA.map((_, i) => (i === idx ? 60 : 20));
        applyLayout(nextWeights);
        return;
      }
      const target = THREE_ISLANDS_DATA[idx];
      if (!target) return;
      jumpToProgress(target.targetProgress);
    },
    [applyLayout, jumpToProgress, reducedMotion]
  );

  const handleResetEqual = useCallback(() => {
    if (reducedMotion) {
      setActiveIdx(-1);
      applyLayout([100 / 3, 100 / 3, 100 / 3]);
      return;
    }
    jumpToProgress(0.05);
  }, [applyLayout, jumpToProgress, reducedMotion]);

  // Honor initialSection if caller clicked a specific island alias (`hon-mong-tay`/`hon-gam-ghi`/`hon-may-rut`)
  useEffect(() => {
    if (!initialSection) return undefined;
    const found = THREE_ISLANDS_DATA.findIndex((x) => x.id === initialSection);
    if (found < 0) return undefined;
    const timer = window.setTimeout(() => handleSelectIsland(found), 120);
    return () => window.clearTimeout(timer);
  }, [handleSelectIsland, initialSection]);

  // ONE unified GSAP ScrollTrigger timeline for all 3 islands (scrub: true, exact reverse parity!)
  useEffect(() => {
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!scroller || !track || reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        scroller,
        trigger: track,
        start: 'top top',
        end: () => `+=${Math.max(1, track.offsetHeight - scroller.clientHeight)}`,
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (fillRef.current) {
            fillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
          }
          const layout = computeThreeIslandsLayout(p);
          applyLayout(layout.weights);
          setActiveIdx((prev) => (prev === layout.activeIdx ? prev : layout.activeIdx));
          setShowIntro((prev) => (prev === (p < 0.16) ? prev : p < 0.16));
          setShowEnding((prev) => (prev === (layout.ctaOpacity > 0.2) ? prev : layout.ctaOpacity > 0.2));
        },
      });
    }, scroller);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [applyLayout, reducedMotion]);

  // Keyboard navigation (`ArrowLeft`/`ArrowRight`, `1`/`2`/`3`, `0`)
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea, select')) return;
      if (e.key === '1') handleSelectIsland(0);
      else if (e.key === '2') handleSelectIsland(1);
      else if (e.key === '3') handleSelectIsland(2);
      else if (e.key === '0') handleResetEqual();
      else if (e.key === 'ArrowRight') {
        handleSelectIsland(activeIdx < 0 ? 0 : (activeIdx + 1) % 3);
      } else if (e.key === 'ArrowLeft') {
        handleSelectIsland(activeIdx < 0 ? 2 : (activeIdx + 2) % 3);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx, handleResetEqual, handleSelectIsland]);

  const transitionClass =
    phase === 'ENTERING_WORLD' ? 'is-entering' : phase === 'RETURNING_TO_MAP' ? 'is-returning' : '';

  return (
    <div
      className={`ti-world ${transitionClass} ${reducedMotion ? 'is-reduced' : ''}`}
      data-world-id={THREE_ISLANDS_WORLD_ID}
      data-world-motion="three-islands-unified-v1"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
    >
      {/* Top Bar */}
      <header className="ti-topbar">
        <button type="button" className="ti-top-btn" onClick={onReturnToMap}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>{copy.backMap}</span>
        </button>

        <nav className="ti-nav-center" aria-label={copy.title}>
          <div className="ti-rail" aria-hidden="true">
            <div ref={fillRef} className="ti-rail-fill" style={{ transform: 'scaleX(0)' }} />
          </div>
          <div className="ti-island-nav">
            <button type="button" className={activeIdx === -1 ? 'is-active' : ''} onClick={handleResetEqual}>
              <span>{copy.resetEqual}</span>
            </button>
            {THREE_ISLANDS_DATA.map((isl, i) => (
              <button
                key={isl.id}
                type="button"
                className={activeIdx === i ? 'is-active' : ''}
                onClick={() => handleSelectIsland(i)}
              >
                <small>{isl.code}</small>
                <span>{isl[locale].name}</span>
              </button>
            ))}
          </div>
        </nav>

        <Link to={THREE_ISLANDS_SERVICES_ROUTE} className="ti-top-btn is-gold">
          <span>{copy.servicesCta}</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </header>

      {/* Internal Scroller (data-lenis-prevent -> smooth wheel & touch scrolling!) */}
      <div ref={scrollerRef} className="ti-scroller" data-lenis-prevent>
        <div ref={trackRef} className="ti-track" data-ti-track="unified">
          <section className="ti-stage" aria-label={copy.title}>
            {/* Intro strip visible cleanly at 0–15% Equal View */}
            <div className={`ti-intro-strip ${showIntro || reducedMotion ? '' : 'is-subtle'}`}>
              <span>{copy.eyebrow}</span>
              <h1>{copy.title}</h1>
              <p>{copy.scrollCue}</p>
            </div>

            {/* Three Simultaneous Full-Bleed Island Panels */}
            <div className="ti-panels">
              {THREE_ISLANDS_DATA.map((isl, idx) => {
                const ic = isl[locale] || isl.ko;
                const isExpanded = activeIdx === idx;
                const isCompact = activeIdx !== -1 && activeIdx !== idx;
                const mediaSlot = selectedMediaIdx[isl.id] || 0;
                const activeMediaKey = isl.galleryKeys[mediaSlot] || isl.heroMediaKey;

                return (
                  <article
                    key={isl.id}
                    ref={(el) => { panelRefs.current[idx] = el; }}
                    className={`ti-panel ${isExpanded ? 'is-expanded' : ''} ${isCompact ? 'is-compact' : ''}`}
                    style={{ '--ti-accent': isl.accent, '--ti-grow': 33.333 }}
                    data-island-id={isl.id}
                    tabIndex={0}
                    role="button"
                    aria-expanded={isExpanded}
                    aria-label={ic.name}
                    onClick={() => handleSelectIsland(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectIsland(idx);
                      }
                    }}
                  >
                    <div className="ti-panel-bg">
                      <img
                        src={getPhuQuocMediaSrc(activeMediaKey)}
                        alt={ic.name}
                        decoding="async"
                        style={{ objectPosition: isl.heroPosition }}
                      />
                    </div>
                    <div className="ti-panel-scrim" aria-hidden="true" />

                    <div className="ti-panel-content">
                      <div className="ti-panel-head">
                        <span className="ti-panel-badge">
                          <span className="ti-panel-dot" aria-hidden="true" />
                          {isl.code} · {ic.en}
                        </span>
                        <h2>{ic.name}</h2>
                        <p className="ti-panel-tag">{ic.tag} — {ic.shortLine}</p>
                      </div>

                      {/* Rich Editorial Panel revealed when expanded (60%) */}
                      <div className="ti-detail" onClick={(e) => e.stopPropagation()}>
                        <div className="ti-detail-box">
                          <p className="ti-detail-intro">{ic.intro}</p>

                          <div className="ti-activity-row" aria-label={copy.labels.activities}>
                            {isl.activities.map((actId, aIdx) => (
                              <span key={actId} className="ti-act-chip">
                                <ActivityGlyph id={actId} />
                                {ic.activityLabels[aIdx] || actId}
                              </span>
                            ))}
                          </div>

                          <div className="ti-detail-grid">
                            <div>
                              <span className="ti-detail-label">{copy.labels.highlights}</span>
                              <ul className="ti-highlights">
                                {ic.highlights.map((h) => (
                                  <li key={h}>{h}</li>
                                ))}
                              </ul>
                            </div>

                            <div>
                              <span className="ti-detail-label">{copy.labels.dining}</span>
                              <p className="ti-meta-note">{ic.diningNote}</p>
                              <span className="ti-detail-label">{copy.labels.tip}</span>
                              <p className="ti-meta-note">{ic.tip}</p>
                            </div>
                          </div>

                          <div>
                            <span className="ti-detail-label">{copy.labels.gallery}</span>
                            <div className="ti-thumbs">
                              {isl.galleryKeys.map((gKey, gIdx) => (
                                <button
                                  key={gKey}
                                  type="button"
                                  className={`ti-thumb ${mediaSlot === gIdx ? 'is-active' : ''}`}
                                  aria-label={`${ic.name} ${gIdx + 1}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedMediaIdx((prev) => ({ ...prev, [isl.id]: gIdx }));
                                  }}
                                >
                                  <img src={getPhuQuocMediaSrc(gKey)} alt="" loading="lazy" />
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Unified Closing CTA Reveal Bar (90–100%) — Zero direct selling! */}
            <div className={`ti-ending-bar ${showEnding || reducedMotion ? 'is-visible' : ''}`}>
              <span>{copy.ending.eyebrow}</span>
              <h3>{copy.ending.title}</h3>
              <p>{copy.ending.body}</p>
              <div className="ti-ending-actions">
                <button type="button" className="ti-btn-primary" onClick={onReturnToMap}>
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>{copy.ending.returnBtn}</span>
                </button>
                <Link
                  to={THREE_ISLANDS_SERVICES_ROUTE}
                  className="ti-btn-secondary"
                  onClick={() => onExitToGateway?.()}
                >
                  <span>{copy.ending.servicesBtn}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <div className="ti-colophon">{copy.colophon}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ThreeIslandsWorld;
