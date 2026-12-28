import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ChevronUp, Compass, MessageCircle, X } from 'lucide-react';
import { useLanguage } from '../../../../../context/LanguageContext';
import './PhuQuocMobileNavDock.css';

const PQ_CHAPTERS = Object.freeze([
  { id: 'hero', num: '01', ko: '진주 섬 오프닝', vi: 'Mở đầu đảo ngọc' },
  { id: 'pearl-island', num: '02', ko: '네 장의 엽서', vi: 'Bưu thiếp đảo' },
  { id: 'season', num: '03', ko: '계절과 기후', vi: 'Mùa đẹp nhất' },
  { id: 'into-the-blue', num: '04', ko: '바다 속으로', vi: 'Lặn xuống biển xanh' },
  { id: 'island-wonders', num: '05', ko: '푸꾸옥 지도', vi: 'Bản đồ khám phá' },
  { id: 'commerce-gateway', num: '06', ko: '여행 상품', vi: 'Khám phá dịch vụ' },
  { id: 'final-cta', num: '07', ko: '마무리', vi: 'Kết thúc hành trình' },
]);

const WORLD_OVERLAY_SELECTOR =
  '.ni-world-stage, .wc-world-stage, .ei-world, .si-world, .ti-world, .ht-world';

function findSectionElement(id) {
  return (
    document.querySelector(`[data-pq-chapter="${id}"]`) ||
    document.getElementById(id)
  );
}

/**
 * WEB-PQ-MOBILE-V2 — Unified Single Bottom Navigation Bar (Phu Quoc Tropical Identity)
 * - Ocean Teal / Deep Navy / Sunset Gold / Pearl Sand palette (distinct from Da Nang).
 * - Replaces 3 overlapping floating widgets with ONE sleek 48px bar:
 *   [02/07 · Chapter ▾]  [Support]  [↑]
 * - Auto-hides on SC01 (hero), SC07 (final-cta), and whenever any Island Universe world overlay is open.
 */
export default function PhuQuocMobileNavDock({ onOpenConsultModal }) {
  const { isKorean } = useLanguage();
  const isKo = isKorean;
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  const [activeId, setActiveId] = useState('hero');
  const [progress, setProgress] = useState(0);
  const [worldOpen, setWorldOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [scrollDirHidden, setScrollDirHidden] = useState(false);
  const [idleHidden, setIdleHidden] = useState(false);
  const [focusActive, setFocusActive] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => {
      const mobile = mq.matches;
      setIsMobile(mobile);
      if (mobile) {
        document.documentElement.dataset.pqMobileExperience = 'true';
      } else {
        delete document.documentElement.dataset.pqMobileExperience;
      }
    };
    sync();
    mq.addEventListener?.('change', sync);
    return () => {
      mq.removeEventListener?.('change', sync);
      delete document.documentElement.dataset.pqMobileExperience;
    };
  }, []);

  useEffect(() => {
    if (!isMobile || typeof window === 'undefined') return undefined;
    let rafId = null;
    let idleTimer = null;
    let lastY = Math.max(0, window.scrollY || 0);
    let accum = 0;
    const scheduleIdleHide = () => {
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        setIdleHidden(true);
      }, 1450);
    };
    const update = () => {
      rafId = null;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, window.scrollY || 0);
      const dy = y - lastY;
      lastY = y;
      // PQ08-04: 3-state hysteresis dock:
      // - Scroll down: hide immediately
      // - Scroll up: show compact chip & arm 1.45s reading-idle auto-hide (never occludes SC03 notes!)
      if (Math.abs(dy) > 1) {
        if ((dy > 0 && accum < 0) || (dy < 0 && accum > 0)) accum = 0;
        accum += dy;
        if (accum > 24 && y > 160) {
          setScrollDirHidden(true);
          setIdleHidden(false);
          if (idleTimer !== null) window.clearTimeout(idleTimer);
        } else if (accum < -14 || y < 120) {
          setScrollDirHidden(false);
          setIdleHidden(false);
          scheduleIdleHide();
        }
      }
      setProgress(Math.min(1, y / docH));
      setWorldOpen(
        Boolean(
          document.querySelector(WORLD_OVERLAY_SELECTOR) ||
            document.documentElement.dataset.oceanPanelOpen === 'true' ||
            document.documentElement.dataset.pqMapSheetOpen === 'true'
        )
      );

      const probeY = y + window.innerHeight * 0.45;
      let current = 'hero';
      for (const ch of PQ_CHAPTERS) {
        const el = findSectionElement(ch.id);
        if (!el) continue;
        const box = el.closest('.pin-spacer') || el;
        const top = box.getBoundingClientRect().top + y;
        if (top <= probeY) current = ch.id;
      }
      setActiveId(current);
    };
    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    const obs = new MutationObserver(schedule);
    obs.observe(document.body, { childList: true, subtree: true });
    const rootObs = new MutationObserver(schedule);
    rootObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-ocean-panel-open', 'data-pq-map-sheet-open'],
    });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      window.removeEventListener('scroll', schedule);
      obs.disconnect();
      rootObs.disconnect();
    };
  }, [isMobile]);

  // PQ08-04: Close expanded chapter sheet on Escape key
  useEffect(() => {
    if (!sheetOpen || typeof window === 'undefined') return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  if (!isMobile) return null;

  const activeChapter = PQ_CHAPTERS.find((c) => c.id === activeId) || PQ_CHAPTERS[0];
  // PQ08-04: HIDDEN on SC01, SC07, world overlays, scroll down, OR reading idle (unless focused/expanded!)
  const isHidden =
    activeId === 'hero' ||
    activeId === 'final-cta' ||
    worldOpen ||
    ((scrollDirHidden || idleHidden) && !sheetOpen && !focusActive);

  const jumpTo = (id) => {
    setSheetOpen(false);
    const el = findSectionElement(id);
    if (!el) {
      window.dispatchEvent(
        new CustomEvent('superez:reveal-destination-sections', { detail: { targetId: id } })
      );
      window.setTimeout(() => {
        const delayed = findSectionElement(id);
        if (delayed) {
          const box = delayed.closest('.pin-spacer') || delayed;
          box.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 260);
      return;
    }
    const box = el.closest('.pin-spacer') || el;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <nav
        className={`pqm-dock pqm-dock--compact${isHidden ? ' is-hidden' : ''}`}
        aria-label={isKo ? '푸꾸옥 여정 탐색' : 'Điều hướng hành trình Phú Quốc'}
        onFocus={() => setFocusActive(true)}
        onBlur={() => setFocusActive(false)}
      >
        <button
          type="button"
          className="pqm-dock-compact"
          onClick={() => setSheetOpen(true)}
          aria-expanded={sheetOpen}
          aria-label={isKo ? `챕터 ${activeChapter.num}/07 메뉴 열기` : `Mở menu chương ${activeChapter.num}/07`}
        >
          <Compass size={15} className="pqm-dock-compact-icon" aria-hidden="true" />
          <span className="pqm-dock-num">{activeChapter.num}/07</span>
          <ChevronUp size={14} className="pqm-dock-chev" aria-hidden="true" />
          <span className="pqm-dock-progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress.toFixed(3)})` }} />
          </span>
        </button>
      </nav>

      {sheetOpen && (
        <div
          className="pqm-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={isKo ? '푸꾸옥 챕터 선택' : 'Chọn chương khám phá Phú Quốc'}
          onClick={() => setSheetOpen(false)}
        >
          <div className="pqm-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="pqm-sheet-handle" />
            <div className="pqm-sheet-head">
              <div>
                <span className="pqm-sheet-eyebrow">PHU QUOC · THE PEARL ISLAND</span>
                <strong>{isKo ? '여정 챕터 바로가기' : 'Đi nhanh đến từng chương'}</strong>
              </div>
              <button
                type="button"
                className="pqm-sheet-close"
                onClick={() => setSheetOpen(false)}
                aria-label={isKo ? '닫기' : 'Đóng'}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="pqm-sheet-list">
              {PQ_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`pqm-sheet-item${ch.id === activeId ? ' is-active' : ''}`}
                  onClick={() => jumpTo(ch.id)}
                >
                  <span className="pqm-sheet-num">{ch.num}</span>
                  <span>{isKo ? ch.ko : ch.vi}</span>
                </button>
              ))}
            </div>

            <div className="pqm-sheet-actions">
              {typeof onOpenConsultModal === 'function' && (
                <button
                  type="button"
                  className="pqm-sheet-action"
                  onClick={() => {
                    setSheetOpen(false);
                    onOpenConsultModal();
                  }}
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>{isKo ? '1:1 맞춤 상담' : 'Tư vấn riêng 1:1'}</span>
                </button>
              )}
              <button
                type="button"
                className="pqm-sheet-action"
                onClick={() => {
                  setSheetOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <ArrowUp size={16} aria-hidden="true" />
                <span>{isKo ? '맨 위로 이동' : 'Lên đầu trang'}</span>
              </button>
            </div>

            <Link
              to="/destinations/phu-quoc/itinerary"
              className="pqm-sheet-cta"
              onClick={() => setSheetOpen(false)}
            >
              <Compass size={17} aria-hidden="true" />
              <span>{isKo ? '푸꾸옥 여행 상품 둘러보기' : 'Khám phá dịch vụ Phú Quốc'}</span>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
