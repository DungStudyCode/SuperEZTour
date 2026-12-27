import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Move,
  X,
} from 'lucide-react';
import { getLenis } from '../../../../utils/lenisManager';
import { getResponsiveImageProps } from '../../../../core/performance';
import './OceanExperienceLayer.css';

/**
 * WEB-PQ-04-INTERACTIVE — IN-SCENE INTERACTIVE OCEAN EXPERIENCE LAYER
 *
 * Replaces the generic v1 modal overlay with 4 distinct, tactile, in-ocean experiences
 * operating directly over the SAME live underwater stage (zero remount, zero scroll reset):
 *   1. 'coral-kingdom'      — Layered reef close-up + 3 verified focus groups shifting camera & light cone
 *   2. 'marine-life'        — Live schooling observer + controlled fish-group tracking (butterflyfish/chromis/anthias)
 *   3. 'ocean-experiences'  — Bounded free-look drag/touch/arrow camera exploration + Snorkeling/Scuba toggle
 *   4. 'ocean-conservation' — Matched Healthy vs. Degraded reef comparison slider (clearly marked illustrative)
 */
const OceanExperienceLayer = ({
  activeMode,
  data,
  media,
  locale,
  activeCoralTab,
  onSelectCoralTab,
  trackedFishGroup,
  onSelectFishGroup,
  exploreModeStyle,
  onSelectExploreStyle,
  exploreReadout,
  onPanDelta,
  onResetExploreView,
  onClose,
  onConsult,
}) => {
  const closeBtnRef = useRef(null);
  const compareStageRef = useRef(null);
  const compareHealthyRef = useRef(null);
  const compareHandleRef = useRef(null);
  const compareTargetRef = useRef(50);
  const compareCurrentRef = useRef(50);
  const compareRafRef = useRef(0);
  const coralPanelRef = useRef(null);
  const [sliderPct, setSliderPct] = useState(50);
  const draggingCompareRef = useRef(false);
  const draggingPanRef = useRef(null);

  const isOpen = Boolean(activeMode);
  const labels = data?.interactiveUi || {};
  const coralExp = data?.coralExploration || {};
  const marineExp = data?.marineObservation || {};
  const exploreExp = data?.oceanExploration || {};
  const conservationExp = data?.conservationComparison || {};

  // Pause Lenis cleanly & hide Global Mobile Nav Dock while an interactive exploration mode is open
  useEffect(() => {
    if (!isOpen) return undefined;
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.oceanPanelOpen = 'true';
    }
    const lenis = getLenis();
    if (lenis && typeof lenis.stop === 'function') {
      lenis.stop();
    }

    const focusTimer = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (activeMode === 'ocean-experiences') {
        const step = 0.025;
        if (e.key === 'ArrowLeft') { e.preventDefault(); onPanDelta(-step, 0); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); onPanDelta(step, 0); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); onPanDelta(0, -step); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); onPanDelta(0, step); }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      if (typeof document !== 'undefined' && document.documentElement) {
        delete document.documentElement.dataset.oceanPanelOpen;
      }
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      if (lenis && typeof lenis.start === 'function') {
        lenis.start();
      }
    };
  }, [isOpen, activeMode, onClose, onPanDelta]);

  // Apply divider, knob, and clip-path directly to DOM via rAF (zero React re-render per pixel!)
  const applyComparePct = useCallback((pct) => {
    if (compareHealthyRef.current) {
      compareHealthyRef.current.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
    }
    if (compareHandleRef.current) {
      compareHandleRef.current.style.left = `${pct.toFixed(2)}%`;
      compareHandleRef.current.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
  }, []);

  const scheduleCompareLoop = useCallback(() => {
    if (compareRafRef.current) return;
    const tick = () => {
      const diff = compareTargetRef.current - compareCurrentRef.current;
      if (Math.abs(diff) <= 0.08) {
        compareCurrentRef.current = compareTargetRef.current;
        applyComparePct(compareCurrentRef.current);
        compareRafRef.current = 0;
        return;
      }
      compareCurrentRef.current += diff * 0.28;
      applyComparePct(compareCurrentRef.current);
      compareRafRef.current = window.requestAnimationFrame(tick);
    };
    compareRafRef.current = window.requestAnimationFrame(tick);
  }, [applyComparePct]);

  useEffect(() => () => {
    if (compareRafRef.current) {
      window.cancelAnimationFrame(compareRafRef.current);
      compareRafRef.current = 0;
    }
  }, []);

  // Reset conservation slider & coral panel scroll cleanly on mode/tab change
  useEffect(() => {
    if (activeMode === 'ocean-conservation') {
      compareTargetRef.current = 50;
      compareCurrentRef.current = 50;
      setSliderPct(50);
      applyComparePct(50);
    }
  }, [activeMode, applyComparePct]);

  useEffect(() => {
    if (activeMode === 'coral-kingdom' && coralPanelRef.current) {
      coralPanelRef.current.scrollTop = 0;
    }
  }, [activeMode, activeCoralTab]);

  // --- Conservation comparison: Desktop mouse-follow (no click needed) + Touch drag ---
  const setCompareTargetFromClientX = useCallback((clientX) => {
    const el = compareStageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    compareTargetRef.current = pct;
    scheduleCompareLoop();
  }, [scheduleCompareLoop]);

  const handleComparePointerDown = useCallback((e) => {
    if (e.target.closest('button, a')) return;
    if (e.pointerType === 'touch') {
      draggingCompareRef.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    setCompareTargetFromClientX(e.clientX);
  }, [setCompareTargetFromClientX]);

  const handleComparePointerMove = useCallback((e) => {
    if (e.pointerType === 'touch') {
      if (!draggingCompareRef.current) return;
      setCompareTargetFromClientX(e.clientX);
      return;
    }
    // Desktop mouse/pen: follow cursor directly without holding click!
    if (e.target.closest('button, a')) return;
    setCompareTargetFromClientX(e.clientX);
  }, [setCompareTargetFromClientX]);

  const handleComparePointerUp = useCallback((e) => {
    draggingCompareRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }, []);

  // --- Free-look Ocean Exploration drag handlers (mouse + touch, zero scroll capture when closed) ---
  const handleExplorePointerDown = useCallback((e) => {
    if (e.target.closest('button, a')) return;
    draggingPanRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }, []);

  const handleExplorePointerMove = useCallback((e) => {
    if (!draggingPanRef.current || draggingPanRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - draggingPanRef.current.x;
    const dy = e.clientY - draggingPanRef.current.y;
    draggingPanRef.current.x = e.clientX;
    draggingPanRef.current.y = e.clientY;
    const w = Math.max(320, window.innerWidth || 1280);
    const h = Math.max(320, window.innerHeight || 720);
    onPanDelta(-dx / (w * 0.65), -dy / (h * 0.65));
  }, [onPanDelta]);

  const handleExplorePointerUp = useCallback((e) => {
    if (!draggingPanRef.current || draggingPanRef.current.pointerId !== e.pointerId) return;
    draggingPanRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }, []);

  if (!isOpen || !media) return null;

  const healthyImgProps = getResponsiveImageProps(media.coralKingdom, { preset: 'hero', priority: false });
  const degradedImgProps = media.coralDegraded
    ? getResponsiveImageProps(media.coralDegraded, { preset: 'hero', priority: false })
    : healthyImgProps;

  const coralTabs = coralExp.tabs || [];
  const currentCoralTab = coralTabs.find((t) => t.id === activeCoralTab) || coralTabs[0] || null;
  const coralTabMedia = currentCoralTab?.mediaKey ? media[currentCoralTab.mediaKey] : media.coralMacro || media.coralKingdom;
  const coralTabImgProps = coralTabMedia
    ? getResponsiveImageProps(coralTabMedia, { preset: 'card', priority: false })
    : null;

  const fishGroups = marineExp.groups || [];
  const currentFishGroup = fishGroups.find((g) => g.id === (trackedFishGroup || 'all')) || fishGroups[0] || null;

  const exploreStyles = exploreExp.styles || [];
  const currentExploreStyle = exploreStyles.find((s) => s.id === exploreModeStyle) || exploreStyles[0] || null;

  return (
    <div
      className={`pq-ox pq-ox--${activeMode}`}
      role="region"
      aria-label={
        activeMode === 'coral-kingdom'
          ? coralExp.title
          : activeMode === 'marine-life'
            ? marineExp.title
            : activeMode === 'ocean-experiences'
              ? exploreExp.title
              : conservationExp.title
      }
      data-experience-mode={activeMode}
    >
      {/* Shared Top Return Bar — borderless, stays clear of Shared Header & Depth Rail */}
      <div className="pq-ox__topbar">
        <button
          ref={closeBtnRef}
          type="button"
          className="pq-ox__back-btn"
          onClick={onClose}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{labels.backToOcean}</span>
        </button>

        <button
          type="button"
          className="pq-ox__close-icon"
          aria-label={labels.closeAria}
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {/* =================================================================
          MODE 1: INTERACTIVE CORAL EXPLORATION (Layered Macro + Editorial)
          ================================================================= */}
      {activeMode === 'coral-kingdom' && currentCoralTab && (
        <div className="pq-ox__coral-layout">
          <div className="pq-ox__coral-spacer" aria-hidden="true" />

          <aside
            ref={coralPanelRef}
            className="pq-ox__coral-panel"
            data-lenis-prevent
          >
            <span className="pq-ox__eyebrow">{coralExp.eyebrow}</span>
            <h3 className="pq-ox__title">{coralExp.title}</h3>

            {/* 3 Verified Coral Focus Tabs (shift live camera focus + light cone!) */}
            <div className="pq-ox__tab-row" role="tablist" aria-label={coralExp.tabsAria}>
              {coralTabs.map((tab) => {
                const isSelected = tab.id === currentCoralTab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`pq-ox__tab ${isSelected ? 'is-active' : ''}`}
                    onClick={() => onSelectCoralTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {coralTabImgProps && (
              <figure className="pq-ox__coral-plate">
                <img
                  {...coralTabImgProps}
                  alt={coralTabMedia?.alt?.[locale] || currentCoralTab.title}
                  className="pq-ox__coral-plate-img"
                />
                {currentCoralTab.photoTag && (
                  <figcaption className="pq-ox__coral-tag">{currentCoralTab.photoTag}</figcaption>
                )}
              </figure>
            )}

            <h4 className="pq-ox__coral-subhead">{currentCoralTab.title}</h4>
            <p className="pq-ox__body">{currentCoralTab.description}</p>

            {Array.isArray(currentCoralTab.points) && (
              <ul className="pq-ox__points">
                {currentCoralTab.points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            )}

            {currentCoralTab.note && (
              <p className="pq-ox__honest-note">{currentCoralTab.note}</p>
            )}
          </aside>
        </div>
      )}

      {/* =================================================================
          MODE 2: INTERACTIVE MARINE LIFE (Live Schooling + Track Group)
          ================================================================= */}
      {activeMode === 'marine-life' && currentFishGroup && (
        <div className="pq-ox__marine-dock">
          <div className="pq-ox__marine-header">
            <span className="pq-ox__eyebrow">{marineExp.eyebrow}</span>
            <h3 className="pq-ox__marine-title">{marineExp.title}</h3>
          </div>

          <div className="pq-ox__marine-groups" role="tablist" aria-label={marineExp.groupsAria}>
            {fishGroups.map((grp) => {
              const active = grp.id === (trackedFishGroup || 'all');
              return (
                <button
                  key={grp.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`pq-ox__chip ${active ? 'is-active' : ''}`}
                  onClick={() => onSelectFishGroup(grp.id === 'all' ? null : grp.id)}
                >
                  {grp.label}
                </button>
              );
            })}
          </div>

          <p className="pq-ox__marine-desc">{currentFishGroup.description}</p>
          <p className="pq-ox__honest-note pq-ox__honest-note--inline">{marineExp.disclaimer}</p>
        </div>
      )}

      {/* =================================================================
          MODE 3: INTERACTIVE OCEAN EXPLORATION (Bounded Free-Look Drag)
          ================================================================= */}
      {activeMode === 'ocean-experiences' && (
        <>
          <div
            className="pq-ox__drag-surface"
            onPointerDown={handleExplorePointerDown}
            onPointerMove={handleExplorePointerMove}
            onPointerUp={handleExplorePointerUp}
            onPointerCancel={handleExplorePointerUp}
            role="application"
            aria-label={exploreExp.dragHint}
          >
            <div className="pq-ox__compass-pill" aria-hidden="true">
              <Compass size={15} />
              <span
                className="pq-ox__compass-dot"
                style={{
                  transform: `translate(${(exploreReadout.xPct * 12).toFixed(1)}px, ${(exploreReadout.yPct * 12).toFixed(1)}px)`,
                }}
              />
              <span>{exploreExp.dragHint}</span>
            </div>
          </div>

          <div className="pq-ox__explore-dock">
            <div className="pq-ox__explore-info">
              <span className="pq-ox__eyebrow">{exploreExp.eyebrow}</span>
              <h3 className="pq-ox__explore-title">{currentExploreStyle?.title || exploreExp.title}</h3>
              <p className="pq-ox__explore-desc">{currentExploreStyle?.description}</p>
            </div>

            <div className="pq-ox__explore-controls">
              <div className="pq-ox__tab-row" role="tablist" aria-label={exploreExp.stylesAria}>
                {exploreStyles.map((st) => {
                  const active = st.id === currentExploreStyle?.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`pq-ox__tab ${active ? 'is-active' : ''}`}
                      onClick={() => onSelectExploreStyle(st.id)}
                    >
                      {st.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="pq-ox__tab pq-ox__tab--subtle"
                  onClick={onResetExploreView}
                >
                  <Move size={13} aria-hidden="true" />
                  <span>{exploreExp.resetLabel}</span>
                </button>
              </div>

              <div className="pq-ox__explore-ctas">
                <Link
                  to={data?.ctaPrimaryHref || '/marketplace?destination=phu-quoc'}
                  className="pq-ox__cta pq-ox__cta--primary"
                >
                  <span>{exploreExp.ctaLabel}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className="pq-ox__cta pq-ox__cta--secondary"
                  onClick={onConsult}
                >
                  {exploreExp.consultLabel}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* =================================================================
          MODE 4: OCEAN CONSERVATION (Matched Healthy vs. Degraded Comparison)
          ================================================================= */}
      {activeMode === 'ocean-conservation' && (
        <div className="pq-ox__conservation-stage">
          <div
            ref={compareStageRef}
            className="pq-ox__compare-frame"
            onPointerDown={handleComparePointerDown}
            onPointerMove={handleComparePointerMove}
            onPointerUp={handleComparePointerUp}
            onPointerCancel={handleComparePointerUp}
          >
            {/* Base layer: Degraded / Bleached reef simulation */}
            <img
              {...degradedImgProps}
              alt={conservationExp.degradedAlt}
              className={`pq-ox__compare-img ${!media.coralDegraded ? 'pq-ox__compare-img--fallback-degraded' : ''}`}
              draggable={false}
            />

            {/* Clipped top layer: Healthy living coral reef */}
            <div
              ref={compareHealthyRef}
              className="pq-ox__compare-healthy"
              style={{ clipPath: `inset(0 ${(100 - sliderPct).toFixed(2)}% 0 0)` }}
            >
              <img
                {...healthyImgProps}
                alt={conservationExp.healthyAlt}
                className="pq-ox__compare-img"
                draggable={false}
              />
            </div>

            {/* Side Edge Labels */}
            <span className="pq-ox__compare-label pq-ox__compare-label--left">
              {conservationExp.healthyLabel}
            </span>
            <span className="pq-ox__compare-label pq-ox__compare-label--right">
              {conservationExp.degradedLabel}
            </span>

            {/* Draggable Hairline Handle */}
            <div
              ref={compareHandleRef}
              className="pq-ox__compare-handle"
              style={{ left: `${sliderPct.toFixed(2)}%` }}
              role="slider"
              tabIndex={0}
              aria-label={conservationExp.sliderAria}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(sliderPct)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  compareTargetRef.current = Math.max(0, compareTargetRef.current - 4);
                  scheduleCompareLoop();
                }
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  compareTargetRef.current = Math.min(100, compareTargetRef.current + 4);
                  scheduleCompareLoop();
                }
              }}
            >
              <span className="pq-ox__compare-knob" aria-hidden="true">
                <ChevronLeft size={14} />
                <ChevronRight size={14} />
              </span>
            </div>
          </div>

          <div className="pq-ox__conservation-footer">
            <div className="pq-ox__conservation-heading">
              <span className="pq-ox__eyebrow">{conservationExp.eyebrow}</span>
              <h3 className="pq-ox__conservation-title">{conservationExp.title}</h3>
            </div>
            <ul className="pq-ox__conservation-rules">
              {(conservationExp.rules || []).map((rule, i) => (
                <li key={i}>{rule}</li>
              ))}
            </ul>
            <p className="pq-ox__honest-note pq-ox__honest-note--conservation">
              {conservationExp.simulationNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default OceanExperienceLayer;
