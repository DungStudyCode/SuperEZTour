import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronUp, Compass, X } from 'lucide-react';
import { getDestinationItineraryPath } from '../../../data/destinationRoutes.config';

const CHAPTERS = Object.freeze([
  { id: 'hero', num: '01', ko: '도입', vi: 'Mở đầu' },
  { id: 'discover', num: '02', ko: '다낭 소개', vi: 'Tổng quan Đà Nẵng' },
  { id: 'climate', num: '03', ko: '기후 가이드', vi: 'Khí hậu & mùa đẹp' },
  { id: 'nature', num: '04', ko: '자연과 풍경', vi: 'Thiên nhiên' },
  { id: 'attractions', num: '05', ko: '대표 명소', vi: 'Điểm đến' },
  { id: 'culinary', num: '06', ko: '미식 여정', vi: 'Ẩm thực' },
  { id: 'final-cta', num: '07', ko: 'Super EZ Tour', vi: 'Super EZ Tour' },
]);

/**
 * WEB-DN-MOBILE-V2 — Compact Luxury Chapter Navigation Dock for Da Nang Mobile.
 * Replaces overflowing multi-label desktop docks on phones (<= 767px) and syncs cleanly
 * with FloatingActions via `html[data-dn-mobile-dock-visible="true"]`.
 */
export default function DaNangMobileNavDock({ isKorean, destinationId = 'da-nang' }) {
  const [activeId, setActiveId] = useState('hero');
  const [scrollPct, setScrollPct] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const itineraryPath = getDestinationItineraryPath(destinationId);

  useEffect(() => {
    let rafId = null;
    const update = () => {
      rafId = null;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollPct(pct);

      const midY = window.innerHeight * 0.42;
      let current = 'hero';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= midY) current = ch.id;
      }
      setActiveId(current);

      const shouldShowDock = current !== 'hero' || window.scrollY > window.innerHeight * 2.8;
      if (shouldShowDock && !drawerOpen) {
        document.documentElement.setAttribute('data-dn-mobile-dock-visible', 'true');
      } else {
        document.documentElement.removeAttribute('data-dn-mobile-dock-visible');
      }
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.documentElement.removeAttribute('data-dn-mobile-dock-visible');
    };
  }, [drawerOpen]);

  const activeChapter = CHAPTERS.find((c) => c.id === activeId) || CHAPTERS[0];
  const isVisible = activeId !== 'hero';

  const jumpTo = (id) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <nav
        className={`dnm-nav-dock${!isVisible ? ' is-hidden' : ''}`}
        aria-label={isKorean ? '다낭 챕터 탐색' : 'Điều hướng chương Đà Nẵng'}
      >
        <button
          type="button"
          className="dnm-nav-pill"
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          aria-haspopup="dialog"
        >
          <span className="dnm-nav-index">{activeChapter.num} / 07</span>
          <span className="dnm-nav-label">
            {isKorean ? activeChapter.ko : activeChapter.vi}
          </span>
          <ChevronUp size={18} aria-hidden="true" />
          <span className="dnm-nav-progress" aria-hidden="true">
            <span
              className="dnm-nav-progress-fill"
              style={{ transform: `scaleX(${scrollPct.toFixed(3)})` }}
            />
          </span>
        </button>
      </nav>

      {drawerOpen && (
        <div
          className="dnm-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={isKorean ? '다낭 전체 챕터' : 'Danh sách chương Đà Nẵng'}
          onClick={() => setDrawerOpen(false)}
        >
          <div className="dnm-sheet dnm-sheet--dark" onClick={(e) => e.stopPropagation()}>
            <div className="dnm-sheet-handle" />
            <div className="dnm-sheet-head">
              <div>
                <p className="dnm-eyebrow" style={{ marginBottom: 2 }}>
                  DA NANG · CHAPTERS
                </p>
                <strong style={{ fontSize: '1.15rem' }}>
                  {isKorean ? '원하는 이야기로 이동' : 'Chọn chương khám phá'}
                </strong>
              </div>
              <button
                type="button"
                className="dnm-sheet-close"
                onClick={() => setDrawerOpen(false)}
                aria-label={isKorean ? '닫기' : 'Đóng'}
              >
                <X size={20} />
              </button>
            </div>
            <div className="dnm-chapter-list">
              {CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`dnm-chapter-item${activeId === ch.id ? ' is-active' : ''}`}
                  onClick={() => jumpTo(ch.id)}
                >
                  <span className="dnm-chapter-num">{ch.num}</span>
                  <span>{isKorean ? ch.ko : ch.vi}</span>
                </button>
              ))}
            </div>
            <Link
              to={itineraryPath}
              className="dnm-chapter-cta"
              onClick={() => setDrawerOpen(false)}
            >
              <Compass size={18} aria-hidden="true" />
              <span>{isKorean ? '다낭 투어 & 서비스 보기' : 'Khám phá dịch vụ Đà Nẵng'}</span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
