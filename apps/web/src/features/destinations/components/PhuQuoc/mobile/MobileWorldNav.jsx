import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ChevronDown, Leaf, Ship, Sun, Sunrise, Sunset, TramFront, X } from 'lucide-react';
import './MobileWorldNav.css';

const WORLD_ICONS = Object.freeze({
  'bac-dao': Leaf,
  'trung-tam-tay': Sunset,
  'dong-dao': Sunrise,
  'nam-dao': Sun,
  'hon-thom': TramFront,
  'cum-ba-dao': Ship,
});

/**
 * WEB-PQ-MOBILE-03A — Unified Mobile World Navigation (<= 767px ONLY).
 * Matches Hòn Thơm's clean compact pattern across ALL 6 Island Universe worlds:
 *   [← Back to Map]     [01 / N Chapter ▾]     [Services ↗]
 * With a region-signature progress bar emblem & full-chapter bottom sheet.
 */
export default function MobileWorldNav({
  worldId,
  worldTitle,
  locale = 'ko',
  chapters = [],
  activeId,
  progress = 0,
  servicesHref = '/destinations/phu-quoc/itinerary',
  onReturnToMap,
  onSelectChapter,
  onExitToGateway,
}) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const Icon = WORLD_ICONS[worldId] || Sun;
  const clampedProgress = Math.max(0, Math.min(1, Number(progress) || 0));
  const total = chapters.length || 1;
  const activeIdx = Math.max(
    0,
    chapters.findIndex((c) => c.id === activeId)
  );
  const active = chapters[activeIdx] || { id: '', code: '01', label: worldTitle };
  const activeCode = active.code || String(activeIdx + 1).padStart(2, '0');
  const activeLabel =
    typeof active.label === 'object'
      ? active.label[locale] || active.label.ko || ''
      : active.label || active[locale] || active.ko || '';

  useEffect(() => {
    if (!sheetOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  const backLabel = locale === 'ko' ? '지도' : 'Bản đồ';
  const servicesLabel = locale === 'ko' ? '상품' : 'Dịch vụ';

  return (
    <>
      <div className="pq-mwn" data-world-nav={worldId}>
        <div className="pq-mwn-row">
          <button
            type="button"
            className="pq-mwn-btn"
            onClick={onReturnToMap}
            aria-label={locale === 'ko' ? '푸꾸옥 지도로 돌아가기' : 'Quay lại bản đồ Phú Quốc'}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            className="pq-mwn-chapter"
            onClick={() => setSheetOpen(true)}
            aria-expanded={sheetOpen}
          >
            <Icon size={13} className="pq-mwn-emblem" aria-hidden="true" />
            <span className="pq-mwn-code">
              {activeCode}/{String(total).padStart(2, '0')}
            </span>
            <span className="pq-mwn-name">{activeLabel}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>

          <Link
            to={servicesHref}
            className="pq-mwn-btn pq-mwn-btn--gold"
            onClick={onExitToGateway}
            aria-label={locale === 'ko' ? '푸꾸옥 여행 상품 둘러보기' : 'Dịch vụ Phú Quốc'}
          >
            <span>{servicesLabel}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="pq-mwn-rail" aria-hidden="true">
          <div
            className="pq-mwn-rail-fill"
            style={{ transform: `scaleX(${clampedProgress.toFixed(3)})` }}
          />
        </div>
      </div>

      {sheetOpen && (
        <div
          className="pq-mwn-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={worldTitle || activeLabel}
          onClick={() => setSheetOpen(false)}
        >
          <div className="pq-mwn-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="pq-mwn-sheet-head">
              <div className="pq-mwn-sheet-title">
                <Icon size={17} className="pq-mwn-emblem" aria-hidden="true" />
                <strong>{worldTitle}</strong>
              </div>
              <button
                type="button"
                className="pq-mwn-close"
                onClick={() => setSheetOpen(false)}
                aria-label={locale === 'ko' ? '닫기' : 'Đóng'}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="pq-mwn-grid">
              {chapters.map((ch, idx) => {
                const code = ch.code || String(idx + 1).padStart(2, '0');
                const label =
                  typeof ch.label === 'object'
                    ? ch.label[locale] || ch.label.ko || ''
                    : ch.label || ch[locale] || ch.ko || '';
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={ch.id || code}
                    type="button"
                    className={`pq-mwn-item${isActive ? ' is-active' : ''}`}
                    onClick={() => {
                      setSheetOpen(false);
                      onSelectChapter?.(ch);
                    }}
                  >
                    <span className="pq-mwn-item-code">{code}</span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
