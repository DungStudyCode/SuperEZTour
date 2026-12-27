import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Utensils, X } from 'lucide-react';
import {
  buildCulinaryDishes,
  CULINARY_UI_COPY,
} from '../../../data/culinary/da-nang.culinary';

/**
 * WEB-DN-MOBILE-V2.1 — SC06 Culinary Tasting Stage (TRUE Sticky Fullscreen Experience)
 * - Fixes P0 contrast bug on dark Seafood card (explicit white heading on dark bg!).
 * - Replaces 5 stacked PDF menu blocks with 1 fullscreen sticky tasting stage that morphs
 *   background tone smoothly across every dish (Cream -> Sage -> Midnight Navy -> Honey -> Amber).
 * - Complete non-truncated titles, flavor pills, dish dot switcher, and Bottom Sheet details.
 */
export default function DaNangMobileSC06Culinary({ culinaryData, lang = 'vi' }) {
  const isKo = lang === 'ko';
  const ui = CULINARY_UI_COPY[lang] || CULINARY_UI_COPY.vi;
  const dishes = useMemo(
    () => buildCulinaryDishes(culinaryData, isKo),
    [culinaryData, isKo]
  );

  const trackRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedDish, setSelectedDish] = useState(null);

  useEffect(() => {
    let rafId = null;
    let last = -1;
    const update = () => {
      rafId = null;
      const tr = trackRef.current;
      if (!tr || !dishes.length) return;
      const r = tr.getBoundingClientRect();
      const maxScroll = Math.max(1, r.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / maxScroll));
      const idx = Math.min(dishes.length - 1, Math.floor(p * dishes.length));
      if (idx !== last) {
        last = idx;
        setActiveIdx(idx);
      }
    };
    const sched = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', sched, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', sched);
    };
  }, [dishes.length]);

  const jumpToDish = (idx) => {
    setActiveIdx(idx);
    const tr = trackRef.current;
    if (!tr || !dishes.length) return;
    const top = window.scrollY + tr.getBoundingClientRect().top;
    const maxScroll = Math.max(1, tr.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + ((idx + 0.15) / dishes.length) * maxScroll, behavior: 'smooth' });
  };

  const current = dishes[activeIdx] || dishes[0];
  if (!current) return null;

  const meta = current.meta || {};
  const isDark = meta.tone === 'dark';
  const bg = meta.surfaceBg || (isDark ? '#0A1C33' : '#F9F4E8');
  const accent = meta.accentColor || (isDark ? '#E2BE74' : '#B53324');
  const name = current.displayName || current.name || current.id;
  const desc = current.desc || current.description || current.slogan || '';
  const imgSrc = current.coverMedia?.src || current.image || '';
  const pills = (current.flavorPills || []).slice(0, 3);

  return (
    <section
      className="dnm-sc06"
      aria-label={ui?.sectionAria || (isKo ? '다낭 미식 여정' : 'Hành trình ẩm thực Đà Nẵng')}
    >
      <div className="dnm-tasting-track" ref={trackRef}>
        <div
          className={`dnm-tasting-sticky${isDark ? ' is-dark' : ''}`}
          style={{ backgroundColor: bg }}
        >
          <div className="dnm-tasting-top">
            <span className="dnm-eyebrow" style={{ color: accent, marginBottom: 0 }}>
              {ui?.feastEyebrow || 'THE TASTE OF DA NANG'}
            </span>
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                color: isDark ? 'rgba(255,255,255,0.78)' : '#4C5D73',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              0{activeIdx + 1} / 0{dishes.length}
            </span>
          </div>

          <div className="dnm-tasting-plate" key={current.id}>
            {imgSrc && <img src={imgSrc} alt={name} />}
          </div>

          <div className="dnm-tasting-copy" key={`copy-${current.id}`}>
            <h2
              className="dnm-dish-name"
              style={{ color: isDark ? '#FFFFFF' : '#0C1F38' }}
            >
              {name}
            </h2>
            <p
              className="dnm-body dnm-clamp-3"
              style={{
                color: isDark ? 'rgba(255,255,255,0.86)' : '#4C5D73',
                fontSize: '0.94rem',
              }}
            >
              {desc}
            </p>
            {pills.length > 0 && (
              <div className="dnm-flavor-pills">
                {pills.map((p) => (
                  <span
                    key={p}
                    className="dnm-flavor-pill"
                    style={{
                      borderColor: isDark ? 'rgba(226,190,116,0.45)' : 'rgba(12,31,56,0.16)',
                      color: isDark ? '#E2BE74' : '#0C1F38',
                    }}
                  >
                    {p}
                  </span>
                ))}
              </div>
            )}
            <div className="dnm-tasting-actions">
              <button
                type="button"
                className="dnm-dish-btn"
                style={{
                  borderColor: accent,
                  color: isDark ? '#FFFFFF' : accent,
                }}
                onClick={() => setSelectedDish(current)}
              >
                <Utensils size={14} aria-hidden="true" />
                <span>{isKo ? '맛과 이야기 보기' : 'Khám phá món ăn'}</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
              <div className="dnm-dish-dots" role="tablist" aria-label={isKo ? '요리 선택' : 'Chọn món'}>
                {dishes.map((d, i) => (
                  <button
                    key={d.id}
                    type="button"
                    role="tab"
                    aria-selected={i === activeIdx}
                    className={`dnm-dish-dot${i === activeIdx ? ' is-active' : ''}`}
                    style={{ background: i === activeIdx ? accent : isDark ? 'rgba(255,255,255,0.28)' : 'rgba(12,31,56,0.2)' }}
                    onClick={() => jumpToDish(i)}
                    aria-label={d.displayName || d.id}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Culinary Bottom Sheet */}
      {selectedDish && (() => {
        const sName = selectedDish.displayName || selectedDish.name || selectedDish.id;
        const sImg = selectedDish.coverMedia?.src || selectedDish.image || '';
        const highlights = selectedDish.highlights || [];
        const flavor = selectedDish.flavorNotes || '';
        const sAccent = selectedDish.meta?.accentColor || 'var(--dnm-gold-deep)';

        return (
          <div className="dnm-sheet-backdrop" role="dialog" aria-modal="true" aria-label={sName} onClick={() => setSelectedDish(null)}>
            <div className="dnm-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="dnm-sheet-handle" />
              <div className="dnm-sheet-head">
                <div>
                  <p className="dnm-eyebrow dnm-eyebrow--dark" style={{ marginBottom: 4 }}>
                    {selectedDish.category || (isKo ? '다낭 대표 미식' : 'Đặc sản Đà Nẵng')}
                  </p>
                  <strong style={{ fontSize: '1.22rem', lineHeight: 1.25 }}>{sName}</strong>
                </div>
                <button type="button" className="dnm-sheet-close" onClick={() => setSelectedDish(null)} aria-label={isKo ? '닫기' : 'Đóng'}>
                  <X size={20} />
                </button>
              </div>
              {sImg && (
                <div className="dnm-sheet-media">
                  <img src={sImg} alt={sName} />
                </div>
              )}
              <p className="dnm-body" style={{ color: 'var(--dnm-ink)' }}>
                {selectedDish.desc || selectedDish.description || selectedDish.slogan}
              </p>
              {flavor && (
                <p style={{ marginTop: 12, fontSize: '0.9rem', fontWeight: 700, color: sAccent }}>
                  {flavor}
                </p>
              )}
              {highlights.length > 0 && (
                <ul style={{ margin: '12px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.9rem', color: 'var(--dnm-ink-muted)', lineHeight: 1.5 }}>
                  {highlights.map((h, i) => (
                    <li key={i}>{typeof h === 'string' ? h : h.title || h.label}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        );
      })()}
    </section>
  );
}
