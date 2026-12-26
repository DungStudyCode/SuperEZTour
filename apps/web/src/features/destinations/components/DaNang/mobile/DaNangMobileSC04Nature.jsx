import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Sparkles, X } from 'lucide-react';
import { DA_NANG_NATURE_DATA } from '../../../data/nature/da-nang.nature';

/**
 * WEB-DN-MOBILE-V2 — SC04 Nature & Landscapes (Dedicated Signature Mobile Experience)
 * - Scene 01: Sticky panorama + sequential focus-one-by-one annotation choreography
 *   (Coastline -> Bay -> Truong Son -> Son Tra -> clean panorama -> monumental title!)
 * - Scene 02: Sticky pill navigation for all 6 canonical elements:
 *     Ocean: Touch Before/After Dawn <-> Daylight Comparison Slider
 *     Mountains: 4-Tier Elevation Stepper
 *     Rivers: 4-Waypoint Interactive Journey + SVG Path Progress
 *     Forest / Caves / Waterfalls: Full-bleed editorial photo stories + Bottom Sheet
 * - Zero dark haze over the raw opening panorama!
 */
export default function DaNangMobileSC04Nature({ lang = 'vi', natureData = DA_NANG_NATURE_DATA }) {
  const isKo = lang === 'ko';
  const opening = natureData.opening;
  const openCopy = opening[lang] || opening.vi;
  const callouts = opening.callouts || [];
  const elements = useMemo(() => natureData.elements || [], [natureData.elements]);

  const openTrackRef = useRef(null);
  const panoRef = useRef(null);
  const [focusIdx, setFocusIdx] = useState(0); // 0..3 landmarks, 4 = clean headline reveal
  const [activeElId, setActiveElId] = useState(elements[0]?.id || 'ocean');
  const [comparePct, setComparePct] = useState(50);
  const [mountainIdx, setMountainIdx] = useState(0);
  const [riverIdx, setRiverIdx] = useState(0);
  const [sheetItem, setSheetItem] = useState(null);

  const compareBoxRef = useRef(null);
  const isDraggingCompareRef = useRef(false);

  // Scene 01 Scroll-Driven Focus Choreography (pure rAF, zero React churn per pixel)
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
      const maxScroll = Math.max(1, rectH(r) - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / maxScroll));

      // Pan panorama focal point gently toward each landmark
      const panMap = [
        { x: -3, y: 0, s: 1.08 },
        { x: -1, y: 2, s: 1.1 },
        { x: 4, y: -2, s: 1.12 },
        { x: 2, y: 1, s: 1.08 },
        { x: 0, y: 0, s: 1.0 },
      ];
      let nextFocus = 0;
      if (p < 0.2) nextFocus = 0;
      else if (p < 0.39) nextFocus = 1;
      else if (p < 0.58) nextFocus = 2;
      else if (p < 0.74) nextFocus = 3;
      else nextFocus = 4;

      if (panoRef.current) {
        const pt = panMap[nextFocus];
        panoRef.current.style.transform = `scale3d(${pt.s}, ${pt.s}, 1) translate3d(${pt.x}%, ${pt.y}%, 0)`;
      }
      if (nextFocus !== lastFocus) {
        lastFocus = nextFocus;
        setFocusIdx(nextFocus);
      }
    };
    const rectH = (r) => r.height;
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

  const updateCompareFromClientX = (clientX) => {
    const box = compareBoxRef.current;
    if (!box) return;
    const r = box.getBoundingClientRect();
    const pct = Math.max(4, Math.min(96, ((clientX - r.left) / Math.max(1, r.width)) * 100));
    setComparePct(pct);
  };

  const activeCallout = focusIdx < 4 ? callouts[focusIdx] : null;
  const activeElement = useMemo(
    () => elements.find((e) => e.id === activeElId) || elements[0],
    [elements, activeElId]
  );

  const elCopy = activeElement ? activeElement[lang] || activeElement.vi : {};
  const mountainTiers = activeElement?.elevationTiers || activeElement?.tiers || [];
  const riverStops = activeElement?.waypoints || activeElement?.stops || [];
  const discoverMore = activeElement?.discoverMore || [];

  return (
    <section className="dnm-sc04" aria-label={openCopy.eyebrow}>
      {/* SCENE 01 — Sticky Panorama + Sequential Focus One-By-One */}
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

          {focusIdx < 4 && activeCallout ? (
            <div className="dnm-nature-focus-card" key={activeCallout.id}>
              <p className="dnm-eyebrow" style={{ marginBottom: 4 }}>
                0{focusIdx + 1} / 0{callouts.length} · {openCopy.eyebrow}
              </p>
              <strong style={{ fontSize: '1.18rem', display: 'block', marginBottom: 4 }}>
                {activeCallout[lang]?.title || activeCallout.vi?.title}
              </strong>
              <p className="dnm-body" style={{ fontSize: '0.92rem', color: 'rgba(255,255,255,0.86)' }}>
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
              <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.96rem' }}>
                {openCopy.lead}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* SCENE 02 — Sticky 6-Element Tabs */}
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
              onClick={() => setActiveElId(el.id)}
            >
              {el.index} · {label}
            </button>
          );
        })}
      </div>

      {/* Active Element Interactive Showcase */}
      {activeElement && (
        <div
          className="dnm-element-section"
          style={{ background: activeElement.bgTint || '#061426' }}
        >
          <p className="dnm-eyebrow" style={{ color: activeElement.accentLight || '#E4B75B' }}>
            {activeElement.index} · {elCopy.enLabel || activeElement.id.toUpperCase()}
          </p>
          <h3 className="dnm-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(1.5rem, 6.8vw, 2rem)' }}>
            {elCopy.title}
          </h3>
          <div className="dnm-divider" />
          <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.86)', fontSize: '0.96rem' }}>
            {elCopy.introLead || elCopy.story}
          </p>

          {/* OCEAN: Touch Before/After Comparison Slider */}
          {activeElement.id === 'ocean' && activeElement.splitPair && (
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
                  src={activeElement.splitPair.after.src}
                  alt={activeElement.splitPair.after[lang]?.caption || 'Daylight'}
                />
                <img
                  src={activeElement.splitPair.before.src}
                  alt={activeElement.splitPair.before[lang]?.caption || 'Dawn'}
                  style={{ clipPath: `inset(0 ${(100 - comparePct).toFixed(1)}% 0 0)` }}
                />
                <div className="dnm-compare-handle" style={{ left: `${comparePct.toFixed(1)}%` }}>
                  <span className="dnm-compare-knob">⇄</span>
                </div>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.72)', marginTop: 8, textAlign: 'center' }}>
                {elCopy.interactionHintMobile || (isKo ? '좌우로 드래그해 새벽과 낮을 비교해 보세요' : 'Chạm và kéo ngang để so sánh bình minh & ban ngày')}
              </p>
            </>
          )}

          {/* MOUNTAINS: 4-Tier Elevation Stepper */}
          {activeElement.id === 'mountains' && mountainTiers.length > 0 && (() => {
            const tier = mountainTiers[Math.min(mountainIdx, mountainTiers.length - 1)];
            const tImg = tier.src || tier.image || activeElement.coverImage;
            const tCopy = tier[lang] || tier.vi || tier;
            return (
              <div style={{ marginTop: 16 }}>
                <div style={{ borderRadius: 18, overflow: 'hidden', aspectRatio: '4 / 3', marginBottom: 12 }}>
                  <img src={tImg} alt={tCopy.title || tCopy.name || ''} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
                <strong style={{ fontSize: '1.08rem', color: '#E4B75B' }}>
                  {tCopy.elevation || tCopy.altitude || `0${mountainIdx + 1}`} · {tCopy.title || tCopy.name}
                </strong>
                <p className="dnm-body" style={{ fontSize: '0.92rem', color: 'rgba(255,255,255,0.84)', marginTop: 4 }}>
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

          {/* RIVERS: 4-Waypoint Interactive Journey + Progress Line */}
          {activeElement.id === 'rivers' && riverStops.length > 0 && (() => {
            const stop = riverStops[Math.min(riverIdx, riverStops.length - 1)];
            const sImg = stop.src || stop.image || activeElement.coverImage;
            const sCopy = stop[lang] || stop.vi || stop;
            const linePct = ((riverIdx + 1) / riverStops.length) * 100;
            return (
              <div style={{ marginTop: 16 }}>
                <div style={{ borderRadius: 18, overflow: 'hidden', aspectRatio: '4 / 3', marginBottom: 12 }}>
                  <img src={sImg} alt={sCopy.title || sCopy.name || ''} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
                <div style={{ height: 4, borderRadius: 99, background: 'rgba(255,255,255,0.16)', margin: '10px 0 12px', overflow: 'hidden' }}>
                  <div style={{ width: `${linePct}%`, height: '100%', background: '#E4B75B', transition: 'width 0.3s ease' }} />
                </div>
                <strong style={{ fontSize: '1.08rem', color: '#E4B75B' }}>
                  0{riverIdx + 1} · {sCopy.title || sCopy.name}
                </strong>
                <p className="dnm-body" style={{ fontSize: '0.92rem', color: 'rgba(255,255,255,0.84)', marginTop: 4 }}>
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
          {!['ocean', 'mountains', 'rivers'].includes(activeElement.id) && (
            <div style={{ marginTop: 16, borderRadius: 18, overflow: 'hidden', aspectRatio: '4 / 3' }}>
              <img
                src={activeElement.coverImage}
                alt={elCopy.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                loading="lazy"
              />
            </div>
          )}

          {/* Discover More Photo Strip (tap opens Bottom Sheet) */}
          {discoverMore.length > 0 && (
            <div className="dnm-hscroll" style={{ marginTop: 22 }}>
              {discoverMore.map((dm) => {
                const dc = dm[lang] || dm.vi || {};
                return (
                  <button
                    key={dm.id}
                    type="button"
                    className="dnm-hscroll-card"
                    onClick={() => setSheetItem({ src: dm.src, area: dc.area, title: dc.title, story: dc.story })}
                    style={{ background: '#0A1C33', borderColor: 'rgba(255,255,255,0.14)', color: '#FFFFFF', padding: 0, textAlign: 'left' }}
                  >
                    <img src={dm.src} alt={dc.title || ''} loading="lazy" />
                    <div style={{ padding: 12 }}>
                      <span style={{ fontSize: '0.72rem', color: '#E4B75B', fontWeight: 700 }}>{dc.area}</span>
                      <strong style={{ display: 'block', fontSize: '0.96rem', margin: '4px 0', color: '#FFFFFF' }}>
                        {dc.title}
                      </strong>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'rgba(255,255,255,0.72)' }}>
                        <Sparkles size={12} color="#E4B75B" />
                        {isKo ? '더 보기' : 'Xem thêm'}
                        <ChevronRight size={13} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Detail Bottom Sheet */}
      {sheetItem && (
        <div className="dnm-sheet-backdrop" role="dialog" aria-modal="true" onClick={() => setSheetItem(null)}>
          <div className="dnm-sheet dnm-sheet--dark" onClick={(e) => e.stopPropagation()}>
            <div className="dnm-sheet-handle" />
            <div className="dnm-sheet-head">
              <div>
                <p className="dnm-eyebrow" style={{ marginBottom: 2 }}>{sheetItem.area}</p>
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
