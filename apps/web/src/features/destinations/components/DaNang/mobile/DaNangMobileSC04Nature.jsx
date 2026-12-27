import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Sparkles, X } from 'lucide-react';
import { DA_NANG_NATURE_DATA } from '../../../data/nature/da-nang.nature';

// Calibrated 0..100 portrait-safe SVG anchor coordinates matching da-nang-panorama-bay-mountains.webp
const MOBILE_ANCHOR_POINTS = Object.freeze([
  { tx: 34, ty: 38, lx: 50, ly: 72 }, // Coastline & City
  { tx: 42, ty: 52, lx: 50, ly: 72 }, // Da Nang Bay
  { tx: 74, ty: 32, lx: 50, ly: 72 }, // Truong Son / Ba Na Ridge
  { tx: 60, ty: 50, lx: 50, ly: 72 }, // Son Tra Peninsula
]);

const PAN_STATES = Object.freeze([
  { x: -3, y: 0, s: 1.07 },
  { x: 0, y: 2, s: 1.09 },
  { x: 4, y: -2, s: 1.1 },
  { x: 1, y: 1, s: 1.08 },
  { x: 0, y: 0, s: 1.0 },
]);

/**
 * WEB-DN-MOBILE-V2.1 — SC04 Nature & Landscapes
 * - Scene 01: Sticky panorama + REAL glowing SVG anchor dot & animated leader line pointing
 *   at each landmark sequentially (01 -> 04 -> clean panorama + monumental editorial title!)
 * - Scene 02: ALL 6 elements rendered sequentially on natural scroll (ZERO hidden tabs!).
 *   Sticky pill bar highlights active element & jumps smoothly on tap (>=44px hit targets).
 */
export default function DaNangMobileSC04Nature({ lang = 'vi', natureData = DA_NANG_NATURE_DATA }) {
  const isKo = lang === 'ko';
  const opening = natureData.opening;
  const openCopy = opening[lang] || opening.vi;
  const callouts = opening.callouts || [];
  const elements = useMemo(() => natureData.elements || [], [natureData.elements]);

  const openTrackRef = useRef(null);
  const panoRef = useRef(null);
  const sectionRefs = useRef({});
  const compareBoxRef = useRef(null);
  const isDraggingCompareRef = useRef(false);

  const [focusIdx, setFocusIdx] = useState(0); // 0..3 landmarks, 4 = clean headline reveal
  const [activeElId, setActiveElId] = useState(elements[0]?.id || 'ocean');
  const [comparePct, setComparePct] = useState(50);
  const [mountainIdx, setMountainIdx] = useState(0);
  const [riverIdx, setRiverIdx] = useState(0);
  const [sheetItem, setSheetItem] = useState(null);

  // Scene 01 Scroll-Driven Focus Choreography
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setFocusIdx(4);
      return undefined;
    }

    let rafId = null;
    let lastFocus = -1;
    const update = () => {
      rafId = null;
      const track = openTrackRef.current;
      if (!track) return;
      const r = track.getBoundingClientRect();
      const maxScroll = Math.max(1, r.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / maxScroll));

      let nextFocus = 0;
      if (p < 0.2) nextFocus = 0;
      else if (p < 0.39) nextFocus = 1;
      else if (p < 0.58) nextFocus = 2;
      else if (p < 0.75) nextFocus = 3;
      else nextFocus = 4;

      if (panoRef.current) {
        const pt = PAN_STATES[nextFocus];
        panoRef.current.style.transform = `scale3d(${pt.s}, ${pt.s}, 1) translate3d(${pt.x}%, ${pt.y}%, 0)`;
      }
      if (nextFocus !== lastFocus) {
        lastFocus = nextFocus;
        setFocusIdx(nextFocus);
      }
    };
    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  // Sync sticky element pill bar with scroll position (ALL 6 elements visible in flow!)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.dataset?.elId) {
          setActiveElId(visible.target.dataset.elId);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    for (const el of elements) {
      const node = sectionRefs.current[el.id];
      if (node) obs.observe(node);
    }
    return () => obs.disconnect();
  }, [elements]);

  const updateCompareFromClientX = (clientX) => {
    const box = compareBoxRef.current;
    if (!box) return;
    const r = box.getBoundingClientRect();
    const pct = Math.max(4, Math.min(96, ((clientX - r.left) / Math.max(1, r.width)) * 100));
    setComparePct(pct);
  };

  const scrollToElement = (id) => {
    setActiveElId(id);
    const node = sectionRefs.current[id];
    if (node) node.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeCallout = focusIdx < 4 ? callouts[focusIdx] : null;
  const activeAnchor = focusIdx < 4 ? MOBILE_ANCHOR_POINTS[focusIdx] : null;

  return (
    <section className="dnm-sc04" aria-label={openCopy.eyebrow}>
      {/* SCENE 01 — Sticky Panorama + REAL SVG Anchor Dot & Leader Line */}
      <div className="dnm-nature-open-track" ref={openTrackRef}>
        <div className="dnm-nature-open-sticky">
          <img
            ref={panoRef}
            src={opening.image}
            alt={openCopy.alt}
            className="dnm-nature-pano"
            style={{
              objectPosition: '52% 52%',
              transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            loading="lazy"
          />

          {/* Glowing Leader Line + Perfect Round HTML Anchor Dot on panorama */}
          {focusIdx < 4 && activeAnchor && (
            <>
              <svg
                className="dnm-nature-svg"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line
                  x1={activeAnchor.tx}
                  y1={activeAnchor.ty}
                  x2={activeAnchor.lx}
                  y2={activeAnchor.ly}
                  stroke="#E4B75B"
                  strokeWidth="0.45"
                  strokeDasharray="1.4 1"
                  strokeOpacity="0.92"
                />
              </svg>
              <span
                className="dnm-anchor-dot"
                style={{ left: `${activeAnchor.tx}%`, top: `${activeAnchor.ty}%` }}
                aria-hidden="true"
              />
            </>
          )}

          {focusIdx < 4 && activeCallout ? (
            <div className="dnm-nature-focus-card" key={activeCallout.id}>
              <p className="dnm-eyebrow" style={{ marginBottom: 4 }}>
                0{focusIdx + 1} / 0{callouts.length} · {openCopy.eyebrow}
              </p>
              <strong style={{ fontSize: '1.14rem', display: 'block', marginBottom: 4 }}>
                {activeCallout[lang]?.title || activeCallout.vi?.title}
              </strong>
              <p className="dnm-body" style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.88)' }}>
                {activeCallout[lang]?.sub || activeCallout.vi?.sub}
              </p>
              <div className="dnm-nature-focus-dots" aria-hidden="true">
                {callouts.map((c, i) => (
                  <span
                    key={c.id}
                    className={`dnm-nature-focus-dot${i === focusIdx ? ' is-active' : ''}`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="dnm-nature-title-overlay">
              <p className="dnm-eyebrow">{openCopy.eyebrow}</p>
              <h2 className="dnm-h2" style={{ color: '#FFFFFF' }}>
                {openCopy.title}
              </h2>
              <div className="dnm-divider" />
              <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.94rem' }}>
                {openCopy.lead}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* SCENE 02 — Sticky 6-Element Quick-Jump Bar (>=44px touch targets) */}
      <div className="dnm-element-tabs" role="tablist" aria-label={isKo ? '다낭 자연 요소' : 'Sáu yếu tố thiên nhiên'}>
        {elements.map((el) => {
          const label = el[lang]?.label || el.vi?.label || el.id;
          return (
            <button
              key={el.id}
              type="button"
              role="tab"
              aria-selected={activeElId === el.id}
              className={`dnm-element-tab${activeElId === el.id ? ' is-active' : ''}`}
              onClick={() => scrollToElement(el.id)}
            >
              {el.index} · {label}
            </button>
          );
        })}
      </div>

      {/* ALL 6 ELEMENTS RENDERED SEQUENTIALLY — ZERO HIDDEN CONTENT! */}
      {elements.map((el) => {
        const ec = el[lang] || el.vi || {};
        const mountainTiers = el.elevationTiers || el.tiers || [];
        const riverStops = el.waypoints || el.stops || [];
        const discoverMore = el.discoverMore || [];

        return (
          <article
            key={el.id}
            data-el-id={el.id}
            ref={(node) => { sectionRefs.current[el.id] = node; }}
            className="dnm-element-section"
            style={{ background: el.bgTint || '#061426' }}
          >
            <p className="dnm-eyebrow" style={{ color: el.accentLight || '#E4B75B' }}>
              {el.index} / 0{elements.length} · {ec.enLabel || el.id.toUpperCase()}
            </p>
            <h3 className="dnm-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(1.45rem, 6.4vw, 1.95rem)' }}>
              {ec.title}
            </h3>
            <div className="dnm-divider" />
            <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.86)', fontSize: '0.94rem' }}>
              {ec.introLead || ec.story}
            </p>

            {/* 01 OCEAN: Touch Dawn <-> Daylight Comparison Slider */}
            {el.id === 'ocean' && el.splitPair && (
              <>
                <div
                  ref={compareBoxRef}
                  className="dnm-compare-box"
                  onPointerDown={(e) => {
                    isDraggingCompareRef.current = true;
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    updateCompareFromClientX(e.clientX);
                  }}
                  onPointerMove={(e) => {
                    if (!isDraggingCompareRef.current) return;
                    updateCompareFromClientX(e.clientX);
                  }}
                  onPointerUp={() => { isDraggingCompareRef.current = false; }}
                  onPointerCancel={() => { isDraggingCompareRef.current = false; }}
                >
                  <img
                    src={el.splitPair.after.src}
                    alt={el.splitPair.after[lang]?.caption || 'Daylight'}
                  />
                  <img
                    src={el.splitPair.before.src}
                    alt={el.splitPair.before[lang]?.caption || 'Dawn'}
                    style={{ clipPath: `inset(0 ${(100 - comparePct).toFixed(1)}% 0 0)` }}
                  />
                  <div className="dnm-compare-handle" style={{ left: `${comparePct.toFixed(1)}%` }}>
                    <span className="dnm-compare-knob">⇄</span>
                  </div>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.72)', marginTop: 8, textAlign: 'center' }}>
                  {ec.interactionHintMobile || (isKo ? '좌우로 드래그해 새벽과 낮을 비교해 보세요' : 'Chạm và kéo ngang để so sánh bình minh & ban ngày')}
                </p>
              </>
            )}

            {/* 03 MOUNTAINS: 4-Tier Elevation Stepper */}
            {el.id === 'mountains' && mountainTiers.length > 0 && (() => {
              const tier = mountainTiers[Math.min(mountainIdx, mountainTiers.length - 1)];
              const tImg = tier.src || tier.image || el.coverImage;
              const tCopy = tier[lang] || tier.vi || tier;
              const pct = ((mountainIdx + 1) / mountainTiers.length) * 100;
              return (
                <div style={{ marginTop: 16 }}>
                  <div style={{ borderRadius: 16, overflow: 'hidden', aspectRatio: '4 / 3', marginBottom: 10 }}>
                    <img src={tImg} alt={tCopy.title || tCopy.name || ''} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
                  </div>
                  <div className="dnm-alt-bar" aria-hidden="true">
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  <strong style={{ fontSize: '1.04rem', color: '#E4B75B', display: 'block', marginTop: 6 }}>
                    {tCopy.elevation || tCopy.altitude || `0${mountainIdx + 1}`} · {tCopy.title || tCopy.name}
                  </strong>
                  <p className="dnm-body" style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.84)', marginTop: 4 }}>
                    {tCopy.story || tCopy.desc || tCopy.description}
                  </p>
                  <div className="dnm-tier-pills">
                    {mountainTiers.map((tr, i) => (
                      <button
                        key={tr.id || i}
                        type="button"
                        className={`dnm-tier-btn${i === mountainIdx ? ' is-active' : ''}`}
                        onClick={() => setMountainIdx(i)}
                      >
                        {tr[lang]?.label || tr[lang]?.name || tr[lang]?.title || `Tier ${i + 1}`}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* 05 RIVERS: 4-Waypoint Interactive Journey + Progress Line */}
            {el.id === 'rivers' && riverStops.length > 0 && (() => {
              const stop = riverStops[Math.min(riverIdx, riverStops.length - 1)];
              const sImg = stop.src || stop.image || el.coverImage;
              const sCopy = stop[lang] || stop.vi || stop;
              const linePct = ((riverIdx + 1) / riverStops.length) * 100;
              return (
                <div style={{ marginTop: 16 }}>
                  <div style={{ borderRadius: 16, overflow: 'hidden', aspectRatio: '4 / 3', marginBottom: 10 }}>
                    <img src={sImg} alt={sCopy.title || sCopy.name || ''} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
                  </div>
                  <div className="dnm-alt-bar" aria-hidden="true">
                    <span style={{ width: `${linePct}%` }} />
                  </div>
                  <strong style={{ fontSize: '1.04rem', color: '#E4B75B', display: 'block', marginTop: 6 }}>
                    0{riverIdx + 1} · {sCopy.title || sCopy.name}
                  </strong>
                  <p className="dnm-body" style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.84)', marginTop: 4 }}>
                    {sCopy.story || sCopy.desc || sCopy.description}
                  </p>
                  <div className="dnm-tier-pills">
                    {riverStops.map((st, i) => (
                      <button
                        key={st.id || i}
                        type="button"
                        className={`dnm-tier-btn${i === riverIdx ? ' is-active' : ''}`}
                        onClick={() => setRiverIdx(i)}
                      >
                        0{i + 1} · {st[lang]?.shortTitle || st[lang]?.name || st[lang]?.title || `Stop ${i + 1}`}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* DEFAULT COVER for Forest / Caves / Waterfalls */}
            {!['ocean', 'mountains', 'rivers'].includes(el.id) && (
              <div style={{ marginTop: 16, borderRadius: 16, overflow: 'hidden', aspectRatio: '4 / 3' }}>
                <img
                  src={el.coverImage}
                  alt={ec.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  loading="lazy"
                />
              </div>
            )}

            {/* Discover More Compact Strip (tap opens Bottom Sheet) */}
            {discoverMore.length > 0 && (
              <div className="dnm-hscroll" style={{ marginTop: 16 }}>
                {discoverMore.slice(0, 4).map((dm) => {
                  const dc = dm[lang] || dm.vi || {};
                  return (
                    <button
                      key={dm.id}
                      type="button"
                      className="dnm-hscroll-card"
                      onClick={() => setSheetItem({ src: dm.src, area: dc.area, title: dc.title, story: dc.story })}
                      style={{ flex: '0 0 68vw', background: '#0A1C33', borderColor: 'rgba(255,255,255,0.14)', color: '#FFFFFF', padding: 0, textAlign: 'left' }}
                    >
                      <img src={dm.src} alt={dc.title || ''} loading="lazy" />
                      <div style={{ padding: 10 }}>
                        <span style={{ fontSize: '0.7rem', color: '#E4B75B', fontWeight: 700 }}>{dc.area}</span>
                        <strong style={{ display: 'block', fontSize: '0.9rem', margin: '3px 0', color: '#FFFFFF' }}>
                          {dc.title}
                        </strong>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.76rem', color: 'rgba(255,255,255,0.72)' }}>
                          <Sparkles size={11} color="#E4B75B" />
                          {isKo ? '더 보기' : 'Xem thêm'}
                          <ChevronRight size={12} />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </article>
        );
      })}

      {/* Detail Bottom Sheet */}
      {sheetItem && (
        <div className="dnm-sheet-backdrop" role="dialog" aria-modal="true" onClick={() => setSheetItem(null)}>
          <div className="dnm-sheet dnm-sheet--dark" onClick={(e) => e.stopPropagation()}>
            <div className="dnm-sheet-handle" />
            <div className="dnm-sheet-head">
              <div>
                <p className="dnm-eyebrow" style={{ marginBottom: 4 }}>{sheetItem.area}</p>
                <strong style={{ fontSize: '1.2rem' }}>{sheetItem.title}</strong>
              </div>
              <button type="button" className="dnm-sheet-close" onClick={() => setSheetItem(null)} aria-label={isKo ? '닫기' : 'Đóng'}>
                <X size={20} />
              </button>
            </div>
            {sheetItem.src && (
              <div className="dnm-sheet-media">
                <img src={sheetItem.src} alt={sheetItem.title} />
              </div>
            )}
            <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.88)' }}>
              {sheetItem.story}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
