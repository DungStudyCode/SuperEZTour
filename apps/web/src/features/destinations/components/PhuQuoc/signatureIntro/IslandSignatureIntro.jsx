import React, { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import IslandHandwrittenSignature from './IslandHandwrittenSignature';
import {
  ISLAND_SIGNATURE_CONFIG,
  SIGNATURE_EYEBROW,
  clamp01,
  computeSignatureTimeline,
} from './islandSignature.config';
import './IslandSignatureIntro.css';

/**
 * Super EZ Tour — WEB-PQ-09
 * Shared PA3 Signature Destination Cinematic Intro for all 6 Phu Quoc Island Universe Worlds.
 *
 * - Attaches to the World's existing internal `.xxx-scroller` (zero nested pin, zero extra Lenis).
 * - Stop scrolling = stops writing mid-stroke; reverse scroll = un-writes in exact reverse order.
 * - Zero React setState per scroll pixel — writes CSS custom properties & SVG dashoffset via refs.
 * - Respects `prefers-reduced-motion` (renders complete PA3 composition statically).
 * - Displays REAL chapter counts from each World (never hardcoded 01/08).
 */
const IslandSignatureIntro = ({
  worldId,
  locale = 'vi',
  imageSrc,
  imageAlt,
  imageObjectPosition,
  scrollerRef,
  trackRefExternal,
  chapters = [],
  onSelectChapter,
  reducedMotion = false,
  className = '',
  children,
}) => {
  const cfg = ISLAND_SIGNATURE_CONFIG[worldId] || ISLAND_SIGNATURE_CONFIG['bac-dao'];
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const sigRef = useRef(null);
  const rafRef = useRef(null);
  const lastPRef = useRef(reducedMotion ? 0.72 : 0);

  const setMergedTrackRef = useCallback(
    (node) => {
      trackRef.current = node;
      if (typeof trackRefExternal === 'function') {
        trackRefExternal(node);
      } else if (trackRefExternal && typeof trackRefExternal === 'object') {
        trackRefExternal.current = node;
      }
    },
    [trackRefExternal]
  );

  const applyFrame = useCallback(
    (progress) => {
      const stage = stageRef.current;
      if (!stage) return;
      const t = computeSignatureTimeline(progress);
      lastPRef.current = t.p;

      stage.style.setProperty('--isig-p', t.p.toFixed(4));
      stage.style.setProperty('--isig-eyebrow-op', t.eyebrowOp.toFixed(3));
      stage.style.setProperty('--isig-eyebrow-y', `${t.eyebrowY.toFixed(1)}px`);
      stage.style.setProperty('--isig-title-op', t.titleOp.toFixed(3));
      stage.style.setProperty('--isig-title-scale', t.titleScale.toFixed(4));
      stage.style.setProperty('--isig-title-y', `${t.titleY.toFixed(1)}px`);
      stage.style.setProperty('--isig-sig-op', t.sigOp.toFixed(3));
      stage.style.setProperty('--isig-sig-y', `${t.sigY.toFixed(1)}px`);
      stage.style.setProperty('--isig-nav-draw', t.navDraw.toFixed(4));
      stage.style.setProperty('--isig-nav-dots', t.navDots.toFixed(3));
      stage.style.setProperty('--isig-nav-arrows', t.navArrows.toFixed(3));
      stage.style.setProperty('--isig-nav-op', t.navOp.toFixed(3));
      stage.style.setProperty('--isig-nav-y', `${t.navY.toFixed(1)}px`);
      stage.style.setProperty('--isig-stage-fade', t.stageFade.toFixed(3));
      const exitVeil = clamp01((t.p - 0.80) / 0.19);
      stage.style.setProperty('--isig-exit-op', (exitVeil * exitVeil).toFixed(3));
      stage.dataset.pulse = t.isPulseActive ? 'true' : 'false';

      // Per-world subtle camera motion driven strictly by p
      let camScale = 1 + t.p * 0.14;
      let camX = 0;
      let camY = 0;
      if (cfg.cameraMode === 'push-in') {
        camScale = 1.02 + t.p * 0.15;
        camY = -t.p * 18;
      } else if (cfg.cameraMode === 'horizon-glide') {
        camScale = 1.06 + t.p * 0.08;
        camX = -2.2 + t.p * 4.4;
      } else if (cfg.cameraMode === 'village-pan') {
        camScale = 1.07 + t.p * 0.07;
        camX = 2.4 - t.p * 4.8;
      } else if (cfg.cameraMode === 'arch-reveal') {
        camScale = 1.12 - t.p * 0.09;
        camY = 12 - t.p * 20;
      } else if (cfg.cameraMode === 'aerial-push') {
        camScale = 1.01 + t.p * 0.18;
        camY = -t.p * 12;
      } else if (cfg.cameraMode === 'cable-rise') {
        camScale = 1.05 + t.p * 0.12;
        camY = 10 - t.p * 26;
      }
      stage.style.setProperty('--isig-cam-scale', camScale.toFixed(4));
      stage.style.setProperty('--isig-cam-x', `${camX.toFixed(2)}%`);
      stage.style.setProperty('--isig-cam-y', `${camY.toFixed(1)}px`);

      sigRef.current?.setProgress(t.sigWrite);
    },
    [cfg.cameraMode]
  );

  // Scroll listener bound strictly to the World's own internal scroller
  useEffect(() => {
    if (reducedMotion) {
      applyFrame(0.72);
      return undefined;
    }

    const computeFromDom = () => {
      const track = trackRef.current;
      const scroller = scrollerRef?.current;
      if (!track || !scroller) return 0;
      if (stageRef.current && scroller.clientHeight > 200) {
        stageRef.current.style.setProperty('--isig-vh', `${scroller.clientHeight}px`);
      }
      const trackTop = track.offsetTop;
      const travel = Math.max(1, track.offsetHeight - scroller.clientHeight);
      return clamp01((scroller.scrollTop - trackTop) / travel);
    };

    const schedule = () => {
      if (rafRef.current != null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        applyFrame(computeFromDom());
      });
    };

    applyFrame(computeFromDom());

    const scroller = scrollerRef?.current;
    scroller?.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    // Re-sync cleanly right after lazy layout settles
    const initRaf = window.requestAnimationFrame(() => applyFrame(computeFromDom()));

    return () => {
      window.cancelAnimationFrame(initRaf);
      if (rafRef.current != null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      scroller?.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [scrollerRef, applyFrame, reducedMotion, worldId]);

  const headlineLines = locale === 'ko' ? cfg.headlineKo : cfg.headlineVi;
  const totalChapters = chapters.length;
  const firstCode = chapters[0]?.code || '01';
  const lastCode = chapters[Math.max(0, totalChapters - 1)]?.code || String(totalChapters).padStart(2, '0');

  const handleStep = (delta) => {
    if (!totalChapters || !onSelectChapter) return;
    if (delta > 0 && chapters[1]) onSelectChapter(chapters[1]);
    else if (delta < 0 && chapters[0]) onSelectChapter(chapters[0]);
  };

  return (
    <div
      ref={setMergedTrackRef}
      className={`isig-track isig-world-${worldId} ${reducedMotion ? 'is-reduced' : ''} ${className}`}
      data-isig-world={worldId}
      data-isig-camera={cfg.cameraMode}
    >
      <section
        ref={stageRef}
        className={`isig-stage isig-tone-${cfg.scrimTone} ${cfg.isMultiline ? 'is-multiline' : ''}`}
        aria-label={`${headlineLines.join(' ')} — ${cfg.signatureText}`}
        data-pulse="false"
      >
        {/* Background Panorama (preserves canonical high-res world photo + gentle camera motion) */}
        <div className="isig-media" aria-hidden="true">
          <img
            src={imageSrc}
            alt={imageAlt || headlineLines.join(' ')}
            decoding="async"
            style={{ objectPosition: imageObjectPosition || cfg.objectPosition }}
          />
          {children}
        </div>

        {/* Soft Localized Atmospheric Scrim (keeps full panorama bright & clear!) */}
        <div className="isig-scrim" aria-hidden="true" />

        {/* Mobile Seamless Scene Exit Veil (hidden on Desktop/Tablet >= 768px) */}
        <div className="isig-exit-veil" aria-hidden="true" />

        {/* Centered PA3 Monumental Composition */}
        <div className="isig-center-stack">
          {/* Layer 1 — Brand Eyebrow (No pill!) */}
          <span className="isig-eyebrow">{SIGNATURE_EYEBROW}</span>

          {/* Layer 2 — Monumental Ivory Serif Headline */}
          <div className="isig-title-mask">
            <h1 className="isig-headline">
              {headlineLines.map((line, i) => (
                <span key={`${worldId}-${line}-${i}`} className="isig-headline-line">
                  {line}
                </span>
              ))}
            </h1>
          </div>

          {/* Layer 3 — Real Calligraphy Champagne Gold SVG Signature */}
          <div
            className="isig-signature-wrap"
            style={{
              '--isig-sig-width': `${Math.round(cfg.signatureScale * 100)}%`,
              '--isig-sig-overlap': `${cfg.signatureOverlapPct * 10}rem`,
            }}
          >
            <IslandHandwrittenSignature
              ref={sigRef}
              worldId={worldId}
              initialProgress={reducedMotion ? 1 : lastPRef.current >= 0.55 ? 1 : 0}
              label={cfg.signatureText}
            />
          </div>
        </div>

        {/* Layer 4 — Slim Horizontal Chapter Progress Rail (Real Chapter Data!) */}
        {totalChapters > 0 && (
          <nav
            className="isig-progress-bar"
            aria-label={locale === 'ko' ? '챕터 탐색' : 'Điều hướng chương'}
          >
            <button
              type="button"
              className="isig-nav-arrow"
              aria-label={locale === 'ko' ? '첫 챕터' : 'Chương đầu'}
              onClick={() => handleStep(-1)}
            >
              <ChevronLeft size={14} strokeWidth={1.8} aria-hidden="true" />
            </button>

            <span className="isig-prog-code" aria-hidden="true">{firstCode}</span>

            <div className="isig-prog-rail">
              <div className="isig-prog-line-base" aria-hidden="true" />
              <div className="isig-prog-line-draw" aria-hidden="true" />
              <div className="isig-prog-markers">
                {chapters.map((ch, idx) => {
                  const isFirst = idx === 0;
                  const chLabel = ch.label || ch[locale] || ch.vi || ch.ko || '';
                  return (
                    <button
                      key={ch.id || idx}
                      type="button"
                      className={`isig-prog-dot ${isFirst ? 'is-active' : ''}`}
                      style={{ '--dot-delay': `${idx * 35}ms` }}
                      aria-label={`${ch.code || String(idx + 1).padStart(2, '0')} · ${chLabel}`}
                      title={`${ch.code || String(idx + 1).padStart(2, '0')} · ${chLabel}`}
                      onClick={() => onSelectChapter?.(ch)}
                    >
                      <span className="isig-prog-tooltip" aria-hidden="true">
                        {chLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <span className="isig-prog-code" aria-hidden="true">{lastCode}</span>

            <button
              type="button"
              className="isig-nav-arrow"
              aria-label={locale === 'ko' ? '다음 챕터' : 'Chương tiếp theo'}
              onClick={() => handleStep(1)}
            >
              <ChevronRight size={14} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </nav>
        )}
      </section>
    </div>
  );
};

export default IslandSignatureIntro;
