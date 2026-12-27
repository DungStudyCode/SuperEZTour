import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Sparkles, X } from 'lucide-react';
import {
  DA_NANG_ATTRACTIONS_UI,
  getFeaturedSpotlightAttractions,
  resolveAttractionMedia,
} from '../../../data/attractions/da-nang.attractions';
import { getDestinationItineraryPath } from '../../../data/destinationRoutes.config';

const FOCAL_MAP = Object.freeze({
  'ba-na-hills': '56% 50%',
  'my-khe-beach': '58% 54%',
  'marble-mountains': '50% 48%',
  'linh-ung-pagoda': '52% 40%',
  'dragon-bridge': '50% 52%',
  'hoi-an': '50% 48%',
});

/**
 * WEB-DN-MOBILE-V2.1 — SC05 Iconic Attractions (TRUE Sticky Fullscreen Spotlight)
 * - Replaces 6 repetitive stacked blocks with 1 fullscreen spotlight frame transitioning across
 *   all 6 landmarks on scroll OR instant thumb tap (`01..06` selector bar).
 * - Protective dark scrim behind yellow eyebrow & white serif title (7:1 contrast on bright roofs!).
 * - Bottom Sheet with full story, multi-photo gallery, and highlights.
 */
export default function DaNangMobileSC05Attractions({ lang = 'vi', destinationId = 'da-nang' }) {
  const isKo = lang === 'ko';
  const ui = DA_NANG_ATTRACTIONS_UI[lang] || DA_NANG_ATTRACTIONS_UI.vi;
  const spotlights = getFeaturedSpotlightAttractions();
  const trackRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const itineraryPath = getDestinationItineraryPath(destinationId);

  useEffect(() => {
    let rafId = null;
    let last = -1;
    const update = () => {
      rafId = null;
      const tr = trackRef.current;
      if (!tr || !spotlights.length) return;
      const r = tr.getBoundingClientRect();
      const maxScroll = Math.max(1, r.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / maxScroll));
      const idx = Math.min(spotlights.length - 1, Math.floor(p * spotlights.length));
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
  }, [spotlights.length]);

  const jumpToSpotlight = (idx) => {
    setActiveIdx(idx);
    const tr = trackRef.current;
    if (!tr || !spotlights.length) return;
    const top = window.scrollY + tr.getBoundingClientRect().top;
    const maxScroll = Math.max(1, tr.offsetHeight - window.innerHeight);
    const target = top + ((idx + 0.15) / spotlights.length) * maxScroll;
    window.scrollTo({ top: target, behavior: 'smooth' });
  };

  const current = spotlights[activeIdx] || spotlights[0];
  if (!current) return null;

  const title = current.spotlightTitle?.[lang] || current.name?.[lang] || current.id;
  const loc = current.location?.[lang] || '';
  const desc = current.shortDescription?.[lang] || '';
  const tag = current.regionalTag?.[lang] || '';

  return (
    <section className="dnm-sc05" aria-label={ui?.sectionAria || (isKo ? '다낭 대표 명소' : 'Điểm đến nổi bật Đà Nẵng')}>
      <div className="dnm-spotlight-track" ref={trackRef}>
        <div className="dnm-spotlight-sticky">
          {spotlights.map((item, idx) => {
            const media = resolveAttractionMedia(item.coverMediaId);
            const active = idx === activeIdx;
            return (
              <div
                key={item.id}
                className={`dnm-spotlight-layer${active ? ' is-active' : ''}`}
                aria-hidden={!active}
              >
                {media?.src && (
                  <img
                    src={media.src}
                    alt={media.alt?.[lang] || item.id}
                    className="dnm-spotlight-img"
                    style={{ objectPosition: FOCAL_MAP[item.id] || '50% 50%' }}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                  />
                )}
              </div>
            );
          })}

          <div className="dnm-spotlight-scrim" aria-hidden="true" />

          {/* Top compact header + chapter progress dots */}
          <div className="dnm-spotlight-top">
            <span className="dnm-spotlight-pill">
              {String(activeIdx + 1).padStart(2, '0')} / {String(spotlights.length).padStart(2, '0')} · {isKo ? '대표 명소' : 'ĐIỂM ĐẾN'}
            </span>
          </div>

          {/* Bottom focused content + selector bar safely above single bottom nav */}
          <div className="dnm-spotlight-copy" key={current.id}>
            {tag && <span className="dnm-eyebrow-chip">{tag}</span>}
            <h2 className="dnm-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(1.6rem, 7.2vw, 2.2rem)' }}>
              {title}
            </h2>
            {loc && (
              <p className="dnm-spotlight-loc">
                <MapPin size={14} aria-hidden="true" />
                <span>{loc}</span>
              </p>
            )}
            <p className="dnm-body dnm-clamp-3" style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.93rem' }}>
              {desc}
            </p>
            <button
              type="button"
              className="dnm-attr-cta"
              onClick={() => setSelected(current)}
            >
              <Sparkles size={14} color="#E4B75B" aria-hidden="true" />
              <span>{isKo ? '상세 이야기 & 갤러리' : 'Xem chi tiết & thư viện'}</span>
            </button>

            <div className="dnm-spotlight-dots" role="tablist" aria-label={isKo ? '명소 선택' : 'Chọn điểm đến'}>
              {spotlights.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={i === activeIdx}
                  className={`dnm-spotlight-dot-btn${i === activeIdx ? ' is-active' : ''}`}
                  onClick={() => jumpToSpotlight(i)}
                  aria-label={item.spotlightTitle?.[lang] || item.name?.[lang] || item.id}
                >
                  <span>0{i + 1}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Discovery -> Service bridge */}
      <div className="dnm-bridge-strip">
        <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.82)', marginBottom: 14, fontSize: '0.94rem' }}>
          {isKo
            ? '이 풍경들을 100% 프라이빗 투어로 만나보세요.'
            : 'Kết nối trọn vẹn sáu biểu tượng trong một hành trình riêng.'}
        </p>
        <Link to={itineraryPath} className="dnm-sc07-cta">
          <span>{isKo ? '다낭 서비스 보기' : 'Khám phá dịch vụ Đà Nẵng'}</span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>

      {/* Attraction Bottom Sheet */}
      {selected && (() => {
        const sTitle = selected.spotlightTitle?.[lang] || selected.name?.[lang] || selected.id;
        const sLoc = selected.location?.[lang] || '';
        const story = selected.story?.[lang] || selected.shortDescription?.[lang] || '';
        const highlights = selected.highlights?.[lang] || [];
        const gallery = (selected.galleryMediaIds || [])
          .map((mid) => resolveAttractionMedia(mid))
          .filter((m) => m && m.src);

        return (
          <div className="dnm-sheet-backdrop" role="dialog" aria-modal="true" aria-label={sTitle} onClick={() => setSelected(null)}>
            <div className="dnm-sheet dnm-sheet--dark" onClick={(e) => e.stopPropagation()}>
              <div className="dnm-sheet-handle" />
              <div className="dnm-sheet-head">
                <div>
                  <p className="dnm-eyebrow" style={{ marginBottom: 4 }}>{sLoc}</p>
                  <strong style={{ fontSize: '1.22rem', lineHeight: 1.25 }}>{sTitle}</strong>
                </div>
                <button type="button" className="dnm-sheet-close" onClick={() => setSelected(null)} aria-label={isKo ? '닫기' : 'Đóng'}>
                  <X size={20} />
                </button>
              </div>
              {gallery.length > 0 && (
                <div className="dnm-hscroll" style={{ marginTop: 4 }}>
                  {gallery.slice(0, 6).map((m, i) => (
                    <div
                      key={i}
                      style={{ flex: '0 0 82vw', maxWidth: 340, borderRadius: 14, overflow: 'hidden', aspectRatio: '16 / 10' }}
                    >
                      <img src={m.src} alt={m.alt?.[lang] || sTitle} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    </div>
                  ))}
                </div>
              )}
              <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.9)', marginTop: 12 }}>{story}</p>
              {highlights.length > 0 && (
                <ul style={{ margin: '14px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7, color: 'rgba(255,255,255,0.84)', fontSize: '0.92rem', lineHeight: 1.5 }}>
                  {highlights.map((h, i) => <li key={i}>{h}</li>)}
                </ul>
              )}
            </div>
          </div>
        );
      })()}
    </section>
  );
}
