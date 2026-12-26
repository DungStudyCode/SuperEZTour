import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  DOCK_V2_SCENE_ICONS,
  DockSkipDoubleChevronIcon,
} from './NatureLandscapeIcons';
import './CinematicNavigationDock.css';

/**
 * Super EZ Tour — Premium Cinematic Navigation Dock V2 (Reusable Foundation)
 *
 * Isolated by `variant="nature-v2"` so Screen 01–03 stay untouched while providing
 * a clean foundation reusable across other immersive screens after Owner acceptance.
 *
 * Exposes imperative 60fps progress & visibility updates via ref (zero React re-renders
 * per scroll pixel):
 *   dockRef.current.setVisible(boolean)
 *   dockRef.current.setSegmentProgress([seg0, seg1, seg2]) // each 0..1
 */
const CinematicNavigationDock = forwardRef(function CinematicNavigationDock(
  {
    variant = 'nature-v2',
    items = [], // [{ id, label, previewSrc, previewAlt, previewPosition }]
    activeIndex = 0,
    onSelectItem,
    skipLabel = '',
    skipAria = '',
    onSkip,
    navAriaLabel = '',
    viewportMode = 'desktop', // 'desktop' | 'tablet' | 'flow'
    fixedOnMobile = false,
  },
  ref
) {
  const dockElRef = useRef(null);
  const itemsWrapRef = useRef(null);
  const itemBtnRefs = useRef([]);
  const pillRef = useRef(null);
  const pillMountedRef = useRef(false);

  const segFillRefs = useRef([]);
  const segSparkRefs = useRef([]);
  const segWrapRefs = useRef([]);

  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [previewCenterX, setPreviewCenterX] = useState(0);
  const [activePulseSeq, setActivePulseSeq] = useState(0);
  const prevActiveRef = useRef(activeIndex);
  const visibleRef = useRef(false);
  const touchPreviewTimerRef = useRef(0);
  const touchDismissTimerRef = useRef(0);
  const longPressOpenedRef = useRef(false);

  // EF-26 — Universal Scene Preview available across Mouse, Touch (press-and-hold), and Keyboard Focus
  const canShowPreview = items.some((it) => Boolean(it?.previewSrc));

  // Imperative 60fps DOM handle driven directly by ScrollTrigger (zero React re-renders!)
  useImperativeHandle(
    ref,
    () => ({
      setVisible(visible) {
        const nextBool = Boolean(visible);
        visibleRef.current = nextBool;
        if (!dockElRef.current) return;
        const next = nextBool ? 'true' : 'false';
        if (dockElRef.current.dataset.visible !== next) {
          dockElRef.current.dataset.visible = next;
          if (!nextBool) {
            setHoveredIdx(null);
          }
        }
      },
      setSegmentProgress(ratios) {
        if (!Array.isArray(ratios)) return;
        for (let i = 0; i < ratios.length; i += 1) {
          const p = Math.max(0, Math.min(1, Number(ratios[i]) || 0));
          const fill = segFillRefs.current[i];
          const spark = segSparkRefs.current[i];
          const wrap = segWrapRefs.current[i];

          if (fill) {
            fill.style.transform = `scaleX(${p.toFixed(4)})`;
          }
          const isCompleted = p >= 0.996;
          const isActiveSeg = p > 0.004 && p < 0.996;
          if (wrap) {
            wrap.dataset.segState = isCompleted
              ? 'done'
              : isActiveSeg
                ? 'active'
                : 'upcoming';
          }
          if (spark) {
            spark.style.left = `${(p * 100).toFixed(3)}%`;
            spark.style.opacity = isActiveSeg ? '1' : '0';
          }
        }
      },
    }),
    []
  );

  // Trigger a crisp one-shot micro-animation whenever activeIndex changes
  useEffect(() => {
    if (prevActiveRef.current !== activeIndex) {
      prevActiveRef.current = activeIndex;
      setActivePulseSeq((n) => n + 1);
      setHoveredIdx((prev) => (prev === activeIndex ? null : prev));
    }
  }, [activeIndex]);

  // Measure & position shared Champagne Gold sliding active indicator cleanly without layout shift
  const syncActivePill = useCallback(
    (instant = false) => {
      const pill = pillRef.current;
      const activeBtn = itemBtnRefs.current[activeIndex];
      if (!pill || !activeBtn) return;

      const left = activeBtn.offsetLeft;
      const width = activeBtn.offsetWidth;
      if (!(width > 0)) return;

      if (instant) {
        pill.style.transition = 'none';
      }
      pill.style.width = `${width}px`;
      pill.style.transform = `translate3d(${left}px, 0, 0)`;
      pill.style.opacity = '1';

      if (instant) {
        void pill.offsetWidth;
        pill.style.transition = '';
      }
    },
    [activeIndex]
  );

  const labelKey = items.map((item) => item.label).join('|');

  useLayoutEffect(() => {
    if (dockElRef.current) {
      dockElRef.current.dataset.visible = visibleRef.current ? 'true' : 'false';
    }
    const isFirst = !pillMountedRef.current;
    pillMountedRef.current = true;
    syncActivePill(isFirst);
  }, [activeIndex, labelKey, viewportMode, syncActivePill]);

  useEffect(() => {
    const wrap = itemsWrapRef.current;
    if (!wrap) return undefined;
    const handleResize = () => syncActivePill(true);

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => syncActivePill(true));
      ro.observe(wrap);
    }
    window.addEventListener('resize', handleResize);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', handleResize);
    };
  }, [syncActivePill]);

  // Compute clamped horizontal center for Scene Preview card above dock (Desktop, Tablet & Mobile)
  const openPreviewFor = useCallback(
    (idx) => {
      if (!canShowPreview || idx === activeIndex || !items[idx]?.previewSrc) {
        setHoveredIdx(null);
        return;
      }
      const dockEl = dockElRef.current;
      const btnEl = itemBtnRefs.current[idx];
      if (dockEl && btnEl) {
        const dockRect = dockEl.getBoundingClientRect();
        const btnRect = btnEl.getBoundingClientRect();
        const rawCenter = btnRect.left - dockRect.left + btnRect.width / 2;
        const halfPreview = dockRect.width < 480 ? 84 : 112;
        const minX = Math.min(halfPreview + 6, dockRect.width / 2);
        const maxX = Math.max(minX, dockRect.width - halfPreview - 6);
        setPreviewCenterX(Math.max(minX, Math.min(maxX, rawCenter)));
      }
      setHoveredIdx(idx);
    },
    [canShowPreview, activeIndex, items]
  );

  const clearTouchTimers = useCallback(() => {
    if (touchPreviewTimerRef.current) {
      window.clearTimeout(touchPreviewTimerRef.current);
      touchPreviewTimerRef.current = 0;
    }
    if (touchDismissTimerRef.current) {
      window.clearTimeout(touchDismissTimerRef.current);
      touchDismissTimerRef.current = 0;
    }
  }, []);

  useEffect(() => clearTouchTimers, [clearTouchTimers]);

  const previewItem =
    canShowPreview && hoveredIdx !== null && hoveredIdx !== activeIndex
      ? items[hoveredIdx]
      : null;

  const iconSize = viewportMode === 'flow' ? 24 : viewportMode === 'tablet' ? 26 : 27;
  const skipIconSize = viewportMode === 'flow' ? 22 : 26;

  return (
    <nav
      ref={dockElRef}
      className={`cnd-dock cnd-dock--${variant}${fixedOnMobile ? ' is-fixed-flow' : ''}`}
      style={{ '--cnd-item-count': items.length || 3 }}
      aria-label={navAriaLabel}
      data-viewport-mode={viewportMode}
      onMouseLeave={() => setHoveredIdx(null)}
    >
      {/* Universal Hover / Focus / Touch Long-Press 16:9 Scene Preview Popover (zero duplicate assets) */}
      {canShowPreview && (
        <div
          className={`cnd-preview${previewItem ? ' is-open' : ''}`}
          style={{ left: `${previewCenterX}px` }}
          aria-hidden="true"
        >
          {previewItem && (
            <div className="cnd-preview-card">
              <div className="cnd-preview-media">
                <img
                  src={previewItem.previewSrc}
                  alt={previewItem.previewAlt || previewItem.label}
                  className="cnd-preview-img"
                  style={{ objectPosition: previewItem.previewPosition || '50% 50%' }}
                  loading="eager"
                  decoding="async"
                />
                <span className="cnd-preview-scrim" />
                <div className="cnd-preview-caption">
                  <span className="cnd-preview-idx">0{hoveredIdx + 1}</span>
                  <span className="cnd-preview-title">{previewItem.label}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Single Integrated 3-Segment Scroll Progress Bar on Top Rim of Dock */}
      <div className="cnd-progress-rail" aria-hidden="true">
        {items.map((item, idx) => (
          <div
            key={`seg-${item.id}`}
            ref={(node) => {
              segWrapRefs.current[idx] = node;
            }}
            className="cnd-progress-seg"
            data-seg-index={idx}
            data-seg-state="upcoming"
          >
            <span
              ref={(node) => {
                segFillRefs.current[idx] = node;
              }}
              className="cnd-progress-fill"
            />
            <span
              ref={(node) => {
                segSparkRefs.current[idx] = node;
              }}
              className="cnd-progress-spark"
            />
          </div>
        ))}
      </div>

      {/* Main Dock Navigation Row */}
      <div className="cnd-nav-row">
        <div
          ref={itemsWrapRef}
          className="cnd-nav-items"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {/* Shared Sliding Champagne Gold Active Indicator */}
          <span ref={pillRef} className="cnd-active-pill" aria-hidden="true" />

          {items.map((item, idx) => {
            const IconComp = item.Icon || DOCK_V2_SCENE_ICONS[idx];
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  itemBtnRefs.current[idx] = node;
                }}
                type="button"
                className={`cnd-nav-btn${isCurrent ? ' is-active' : ''}`}
                aria-current={isCurrent ? 'step' : undefined}
                data-dock-scene={item.id}
                onMouseEnter={() => openPreviewFor(idx)}
                onFocus={() => openPreviewFor(idx)}
                onBlur={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                onPointerDown={(e) => {
                  if (e.pointerType !== 'touch') return;
                  clearTouchTimers();
                  longPressOpenedRef.current = false;
                  if (idx === activeIndex || !item.previewSrc) return;
                  touchPreviewTimerRef.current = window.setTimeout(() => {
                    longPressOpenedRef.current = true;
                    openPreviewFor(idx);
                    touchDismissTimerRef.current = window.setTimeout(() => {
                      setHoveredIdx(null);
                    }, 2200);
                  }, 240);
                }}
                onPointerUp={() => {
                  if (touchPreviewTimerRef.current) {
                    window.clearTimeout(touchPreviewTimerRef.current);
                    touchPreviewTimerRef.current = 0;
                  }
                }}
                onPointerCancel={() => {
                  clearTouchTimers();
                  setHoveredIdx(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setHoveredIdx(null);
                  }
                }}
                onClick={() => {
                  clearTouchTimers();
                  if (longPressOpenedRef.current) {
                    longPressOpenedRef.current = false;
                    return;
                  }
                  setHoveredIdx(null);
                  onSelectItem?.(idx);
                }}
              >
                <span
                  key={isCurrent ? `ico-pulse-${activePulseSeq}` : `ico-idle-${item.id}`}
                  className={`cnd-nav-icon${isCurrent ? ' is-pulsing' : ''}`}
                >
                  {IconComp && <IconComp size={iconSize} />}
                </span>
                <span className="cnd-nav-label" data-text={item.label}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <span className="cnd-nav-divider" aria-hidden="true" />

        <button
          type="button"
          className="cnd-skip-btn"
          aria-label={skipAria}
          onMouseEnter={() => setHoveredIdx(null)}
          onFocus={() => setHoveredIdx(null)}
          onClick={onSkip}
        >
          <span className="cnd-skip-icon">
            <DockSkipDoubleChevronIcon size={skipIconSize} />
          </span>
          <span className="cnd-skip-label">{skipLabel}</span>
        </button>
      </div>
    </nav>
  );
});

export default CinematicNavigationDock;
