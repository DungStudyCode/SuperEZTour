import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../../../../context/LanguageContext';
import { getLenis } from '../../../../utils/lenisManager';
import {
  getResponsiveCinematicProfile,
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
  useRenderingTier,
} from '../../../../core/performance';
import { DA_NANG_CLIMATE_DATA, getCurrentVietnamMonth } from '../../data/climate/da-nang.climate';
import ClimateAtmosphereCanvas from './ClimateAtmosphereCanvas';
import {
  ClimateActivityIcon,
  ClimateRainDaysIcon,
  ClimateRainfallIcon,
  ClimateSightseeingIcon,
  ClimateSwimIcon,
  ClimateThermometerIcon,
  SEASON_THEME_ICONS,
  TRAVEL_TIP_ICONS,
  TimelineWeatherIcon,
  resolveWeatherPreset,
} from './ClimateExplorerIcons';
import './SignatureClimateExplorer.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Desktop Master Scroll Timeline (760vh total; 1 unit = 1vh, 60%+ reading/interaction hold per scene):
 *   Opening:             0   .. 140 (140vh · hold 42..126)
 *   Climate Explorer:  140   .. 380 (240vh · hold 204..354)
 *   Perfect Season:    380   .. 580 (200vh · hold 440..560)
 *   Travel Tips:       580   .. 760 (180vh · hold 634..742)
 */
const TOTAL_CLIMATE_VH = 760;

const CLIMATE_SCENE_BOUNDS = Object.freeze([
  { id: 'opening', start: 0, end: 140, hold: 74 },
  { id: 'explorer', start: 140, end: 380, hold: 256 },
  { id: 'seasons', start: 380, end: 580, hold: 486 },
  { id: 'tips', start: 580, end: 760, hold: 672 },
]);

/**
 * Tropical 3-Scene Master Scroll Timeline for Phu Quoc SC03 (540vh desktop · 0–100% mapped):
 *   Scene 01 — The Changing Island:     00–45% (0..243: 0–10% reveal, 10–35% explorer, 35–45% hold)
 *   Wave Masking Transition:            45–55% (243..297)
 *   Scene 02 — Find Your Island Season: 55–75% (297..405: staggered 6 cards + synced timeline)
 *   Editorial Transition:               75–85% (405..459)
 *   Scene 03 — Island Travel Guide:     85–100% (459..540: travel guide reading hold)
 */
const TOTAL_TROPICAL_VH = 540;

const TROPICAL_SCENE_BOUNDS = Object.freeze([
  { id: 'explorer', start: 0, end: 270, hold: 205 },
  { id: 'seasons', start: 270, end: 432, hold: 365 },
  { id: 'tips', start: 432, end: 540, hold: 498 },
]);

// WEB-PERF-08: Universal Responsive Cinematic Standard — ONLY prefers-reduced-motion enters static flow
const FLOW_MEDIA_QUERY = '(prefers-reduced-motion: reduce)';

const getInitialFlowMode = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(FLOW_MEDIA_QUERY).matches;
};

const resolveSceneIndex = (t, boundsList = CLIMATE_SCENE_BOUNDS) => {
  for (let i = boundsList.length - 1; i >= 0; i -= 1) {
    if (t >= boundsList[i].start) return i;
  }
  return 0;
};

const renderMultiline = (text) =>
  String(text || '')
    .split('\n')
    .map((line, idx, arr) => (
      <React.Fragment key={`${idx}-${line}`}>
        {line}
        {idx < arr.length - 1 ? <br /> : null}
      </React.Fragment>
    ));

/**
 * Build smooth Catmull-Rom cubic Bezier SVG path through temperature points
 */
function buildSmoothCurvePath(pts) {
  if (!pts.length) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Full-Width Upgraded Editorial Climate Chart (140–175px desktop):
 * - Champagne Gold smooth temperature curve (#C49D52) + subtle golden wash
 * - Ocean Blue rainfall bars (#2B7A9B / active #165A72)
 * - 12 month labels, clear °C & mm units, interactive hover/touch tooltip, click-to-select month
 */
const EditorialClimateChart = ({
  months,
  selectedMonth,
  highlightedSet,
  onSelectMonth,
  isKorean,
  copyExplorer,
  shortCitation,
  chartConfig,
  theme = 'da-nang',
}) => {
  const [hoveredMonth, setHoveredMonth] = useState(null);

  const width = 460;
  const height = 148;
  const padLeft = 28;
  const padRight = 32;
  const padTop = 18;
  const plotBottom = 122;
  const plotHeight = plotBottom - padTop;
  const stepX = (width - padLeft - padRight) / 11;

  const maxRain = chartConfig?.maxRain ?? 700;
  const minTemp = chartConfig?.minTemp ?? 20;
  const maxTemp = chartConfig?.maxTemp ?? 33;
  const tempHighLabel = chartConfig?.tempHighLabel ?? '32°';
  const tempLowLabel = chartConfig?.tempLowLabel ?? '20°';
  const rainMaxLabel = chartConfig?.rainMaxLabel ?? '650';
  const isPhuQuoc = theme === 'phu-quoc';
  const gradId = `sce-temp-area-${theme}`;

  const points = useMemo(
    () =>
      months.map((m, idx) => {
        const x = padLeft + idx * stepX;
        const tempNorm = (m.avgTempC - minTemp) / (maxTemp - minTemp);
        const y = plotBottom - 16 - tempNorm * (plotHeight - 22);
        const rainH = Math.max(4, (m.rainfallMm / maxRain) * (plotHeight - 10));
        return { ...m, x, y, rainH };
      }),
    [months, stepX, plotHeight]
  );

  const curvePath = useMemo(() => buildSmoothCurvePath(points), [points]);
  const areaPath = useMemo(() => {
    if (!points.length) return '';
    const last = points[points.length - 1];
    const first = points[0];
    return `${curvePath} L ${last.x.toFixed(1)} ${plotBottom} L ${first.x.toFixed(1)} ${plotBottom} Z`;
  }, [curvePath, points]);

  const activePoint =
    points.find((p) => p.month === hoveredMonth) || null;
  const tooltipLeftPct = activePoint ? (activePoint.x / width) * 100 : 50;

  return (
    <div
      className="sce-chart-card"
      onMouseLeave={() => setHoveredMonth(null)}
    >
      <div className="sce-chart-header">
        <div className="sce-chart-legend">
          <span className="sce-legend-item">
            <span className="sce-legend-swatch sce-legend-swatch--temp" aria-hidden="true" />
            <span>{copyExplorer.chartTempLegend}</span>
          </span>
          <span className="sce-legend-item">
            <span className="sce-legend-swatch sce-legend-swatch--rain" aria-hidden="true" />
            <span>{copyExplorer.chartRainLegend}</span>
          </span>
        </div>
        <span className="sce-source-tag">{shortCitation}</span>
      </div>

      <div className="sce-chart-stage">
        {activePoint ? (
          <div
            className="sce-chart-tooltip"
            style={{
              left: `${Math.max(16, Math.min(84, tooltipLeftPct))}%`,
            }}
            role="status"
          >
            <strong>{activePoint[isKorean ? 'ko' : 'vi'].name}</strong>
            <span>
              {activePoint.avgTempC.toFixed(1)}°C ({activePoint.lowTempC.toFixed(0)}°–
              {activePoint.highTempC.toFixed(0)}°)
            </span>
            <span>
              {activePoint.rainfallMm} mm · {activePoint.rainyDays}
              {copyExplorer.rainDayUnit}
            </span>
          </div>
        ) : null}

        <svg
          className="sce-climate-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={copyExplorer.chartTitle}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isPhuQuoc ? '#E7AD68' : '#C49D52'} stopOpacity="0.22" />
              <stop offset="100%" stopColor={isPhuQuoc ? '#E7AD68' : '#C49D52'} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal guide lines + °C / mm unit markers */}
          {[0.25, 0.5, 0.75, 1].map((frac) => {
            const gy = plotBottom - frac * (plotHeight - 4);
            return (
              <line
                key={frac}
                x1={padLeft - 6}
                y1={gy}
                x2={width - padRight + 6}
                y2={gy}
                stroke="rgba(11, 30, 59, 0.07)"
                strokeDasharray="2 3"
              />
            );
          })}
          <line
            x1={padLeft - 6}
            y1={plotBottom}
            x2={width - padRight + 6}
            y2={plotBottom}
            stroke="rgba(11, 30, 59, 0.16)"
          />

          <text x={2} y={padTop + 6} className="sce-axis-unit">{tempHighLabel}</text>
          <text x={2} y={plotBottom - 4} className="sce-axis-unit">{tempLowLabel}</text>
          <text x={width - 2} y={padTop + 6} textAnchor="end" className="sce-axis-unit">{rainMaxLabel}</text>
          <text x={width - 2} y={plotBottom - 4} textAnchor="end" className="sce-axis-unit">mm</text>

          {/* Subtle temperature area wash */}
          <path d={areaPath} fill={`url(#${gradId})`} />

          {/* Interactive 12-Month columns + Ocean Blue Rainfall Bars */}
          {points.map((p) => {
            const isSelected = p.month === selectedMonth;
            const isHovered = p.month === hoveredMonth;
            const isSeasonMatch = highlightedSet.has(p.month);
            const barFill = isPhuQuoc
              ? isSelected
                ? '#087F8C'
                : isHovered
                  ? '#1A98A4'
                  : isSeasonMatch
                    ? 'rgba(8, 127, 140, 0.54)'
                    : 'rgba(101, 201, 195, 0.42)'
              : isSelected
                ? '#165A72'
                : isHovered
                  ? '#2B7A9B'
                  : isSeasonMatch
                    ? 'rgba(43, 122, 155, 0.52)'
                    : 'rgba(43, 122, 155, 0.28)';

            return (
              <g
                key={p.month}
                className="sce-chart-col"
                onMouseEnter={() => setHoveredMonth(p.month)}
                onTouchStart={() => setHoveredMonth(p.month)}
                onClick={() => onSelectMonth(p.month)}
                style={{ cursor: 'pointer' }}
              >
                {/* Vertical highlight ribbon for active/hovered month */}
                {isSelected || isHovered ? (
                  <rect
                    x={p.x - stepX * 0.44}
                    y={padTop - 4}
                    width={stepX * 0.88}
                    height={plotBottom - padTop + 4}
                    rx={4}
                    fill={
                      isSelected
                        ? 'rgba(196, 157, 82, 0.14)'
                        : 'rgba(11, 30, 59, 0.045)'
                    }
                  />
                ) : null}

                {/* Hit target */}
                <rect
                  x={p.x - stepX * 0.5}
                  y={0}
                  width={stepX}
                  height={height}
                  fill="transparent"
                />

                {/* Rainfall bar */}
                <rect
                  x={p.x - 6}
                  y={plotBottom - p.rainH}
                  width={12}
                  height={p.rainH}
                  rx={3}
                  fill={barFill}
                  className="sce-chart-bar"
                />

                {/* Month axis label */}
                <text
                  x={p.x}
                  y={height - 6}
                  textAnchor="middle"
                  className={`sce-axis-month ${isSelected ? 'is-selected' : ''}`}
                >
                  {isKorean ? `${p.month}월` : `T${p.month}`}
                </text>
              </g>
            );
          })}

          {/* Smooth Champagne Gold Temperature Curve */}
          <path
            d={curvePath}
            fill="none"
            stroke="#C49D52"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Temperature Dots */}
          {points.map((p) => {
            const isSelected = p.month === selectedMonth;
            const isHovered = p.month === hoveredMonth;
            return (
              <g key={`node-${p.month}`} pointerEvents="none">
                {isSelected ? (
                  <circle cx={p.x} cy={p.y} r={8.5} fill="rgba(196, 157, 82, 0.26)" />
                ) : null}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isSelected ? 4.4 : isHovered ? 3.6 : 2.5}
                  fill={isSelected ? '#0B1E3B' : '#C49D52'}
                  stroke="#F7F5EF"
                  strokeWidth={isSelected ? 2 : 1.1}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/**
 * Upgraded Horizontal 12-Month Timeline with per-month Signature Weather SVG Icons,
 * Navy + Champagne Gold active pill, drag/scrub, touch & keyboard navigation.
 */
const InteractiveMonthTimeline = ({
  months,
  selectedMonth,
  highlightedSet,
  onSelectMonth,
  isKorean,
  ariaLabel,
}) => {
  const trackRef = useRef(null);
  const draggingRef = useRef(false);

  const pickFromClientX = useCallback(
    (clientX) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(0.9999, (clientX - rect.left) / rect.width));
      onSelectMonth(Math.floor(ratio * 12) + 1);
    },
    [onSelectMonth]
  );

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pickFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    pickFromClientX(e.clientX);
  };

  const handlePointerUp = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onSelectMonth(selectedMonth === 12 ? 1 : selectedMonth + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onSelectMonth(selectedMonth === 1 ? 12 : selectedMonth - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      onSelectMonth(1);
    } else if (e.key === 'End') {
      e.preventDefault();
      onSelectMonth(12);
    }
  };

  return (
    <div
      ref={trackRef}
      className="sce-timeline-bar"
      role="tablist"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      {months.map((m) => {
        const isSelected = m.month === selectedMonth;
        const isMatch = highlightedSet.has(m.month);
        const preset = resolveWeatherPreset(m);
        const shortLabel = isKorean ? `${m.month}월` : `T${m.month}`;
        return (
          <button
            key={m.month}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            className={`sce-month-btn ${isSelected ? 'is-selected' : ''} ${
              isMatch ? 'is-season-match' : ''
            }`}
            onClick={() => onSelectMonth(m.month)}
          >
            <TimelineWeatherIcon preset={preset} selected={isSelected} size={18} />
            <span className="sce-month-label">{shortLabel}</span>
            <span className="sce-month-temp">{m.avgTempC.toFixed(0)}°</span>
            {isMatch ? <span className="sce-month-match-dot" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
};

/**
 * Custom Luxury Month Selector replacing native HTML <select> (Scene 04):
 * Prev/Next buttons + 4×3 (12-month) floating popover synced across all scenes.
 */
const CustomMonthSelector = ({
  months,
  selectedMonth,
  highlightedSet,
  onSelectMonth,
  isKorean,
  copyTips,
}) => {
  const [open, setOpen] = useState(false);
  const hostRef = useRef(null);

  const activeData = months.find((m) => m.month === selectedMonth) || months[0];
  const langKey = isKorean ? 'ko' : 'vi';

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (hostRef.current && !hostRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const stepMonth = (delta) => {
    const next = ((selectedMonth - 1 + delta + 12) % 12) + 1;
    onSelectMonth(next);
  };

  return (
    <div ref={hostRef} className="sce-custom-picker">
      <button
        type="button"
        className="sce-picker-step"
        aria-label={copyTips.prevMonthAria}
        onClick={() => stepMonth(-1)}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <button
        type="button"
        className="sce-picker-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={copyTips.openPickerAria}
        onClick={() => setOpen((v) => !v)}
      >
        <TimelineWeatherIcon preset={resolveWeatherPreset(activeData)} size={17} />
        <span className="sce-picker-current">{activeData[langKey].name}</span>
        <span className="sce-picker-en">{activeData[langKey].enName}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="none"
          className={`sce-picker-chevron ${open ? 'is-open' : ''}`}
          aria-hidden="true"
        >
          <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <button
        type="button"
        className="sce-picker-step"
        aria-label={copyTips.nextMonthAria}
        onClick={() => stepMonth(1)}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open ? (
        <div
          className="sce-picker-popover"
          role="dialog"
          aria-label={copyTips.openPickerAria}
        >
          <div className="sce-picker-grid">
            {months.map((m) => {
              const isSelected = m.month === selectedMonth;
              const isMatch = highlightedSet.has(m.month);
              return (
                <button
                  key={m.month}
                  type="button"
                  className={`sce-picker-cell ${isSelected ? 'is-selected' : ''} ${
                    isMatch ? 'is-match' : ''
                  }`}
                  onClick={() => {
                    onSelectMonth(m.month);
                    setOpen(false);
                  }}
                >
                  <TimelineWeatherIcon
                    preset={resolveWeatherPreset(m)}
                    selected={isSelected}
                    size={16}
                  />
                  <span>{isKorean ? `${m.month}월` : `T${m.month}`}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
};

const SignatureClimateExplorer = ({ climateData = DA_NANG_CLIMATE_DATA }) => {
  const { isKorean } = useLanguage();
  const { reducedMotion } = useRenderingTier();
  const langKey = isKorean ? 'ko' : 'vi';
  const copy = climateData.copy[langKey];
  const sourceCopy = climateData.source[langKey];
  const theme = climateData.theme || climateData.destinationId || 'da-nang';
  const isTropical3Scene = climateData.layoutMode === 'tropical-3-scene';
  const sectionId = climateData.sectionId || 'climate';
  const nextSectionId = climateData.nextSectionId || 'attractions';
  const scrollTriggerId = `${climateData.destinationId || 'da-nang'}-climate-explorer`;
  const refreshPriority = climateData.refreshPriority ?? -2;
  const totalVh = isTropical3Scene ? TOTAL_TROPICAL_VH : TOTAL_CLIMATE_VH;
  const sceneBounds = isTropical3Scene ? TROPICAL_SCENE_BOUNDS : CLIMATE_SCENE_BOUNDS;

  const [useFlowMedia, setUseFlowMedia] = useState(getInitialFlowMode);
  // Preserve full Climate Explorer choreography across all tiers; ONLY reducedMotion or ultra-compact flow disables pin
  const useFlowLayout = useFlowMedia || reducedMotion;
  const [selectedMonth, setSelectedMonth] = useState(getCurrentVietnamMonth);
  const [selectedThemeId, setSelectedThemeId] = useState(null);
  const [expandedTipId, setExpandedTipId] = useState('wardrobe');
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);

  const sectionRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const lastSceneIdxRef = useRef(0);

  // Scene refs
  const s1LayerRef = useRef(null);
  const s1BgRef = useRef(null);
  const s1CopyRef = useRef(null);
  const s2LayerRef = useRef(null);
  const s2MastheadRef = useRef(null);
  const s2StageRef = useRef(null);
  const s2TimelineRef = useRef(null);
  const waveCurtainRef = useRef(null);
  const s3LayerRef = useRef(null);
  const s3HeaderRef = useRef(null);
  const s3BodyRef = useRef(null);
  const s4LayerRef = useRef(null);
  const s4HeaderRef = useRef(null);
  const s4ContentRef = useRef(null);

  // Dock + live progress bar refs
  const navDockRef = useRef(null);
  const dockProgressFillRef = useRef(null);

  const activeMonthData = useMemo(
    () => climateData.months.find((m) => m.month === selectedMonth) || climateData.months[0],
    [climateData.months, selectedMonth]
  );

  const activeTheme = useMemo(
    () => climateData.seasons.find((s) => s.id === selectedThemeId) || null,
    [climateData.seasons, selectedThemeId]
  );

  const highlightedMonths = useMemo(
    () => new Set(activeTheme ? activeTheme.months : []),
    [activeTheme]
  );

  const activeTips = useMemo(
    () => climateData.tipsBySeason[activeMonthData.seasonKey]?.[langKey] || [],
    [climateData.tipsBySeason, activeMonthData.seasonKey, langKey]
  );

  const tipSeasonEntries = useMemo(
    () => Object.entries(climateData.media.tipsBySeason),
    [climateData.media.tipsBySeason]
  );

  // Observe responsive & reduced-motion mode
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mq = window.matchMedia(FLOW_MEDIA_QUERY);
    const syncMode = () => setUseFlowMedia(mq.matches);
    syncMode();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncMode);
      return () => mq.removeEventListener('change', syncMode);
    }

    mq.addListener(syncMode);
    return () => mq.removeListener(syncMode);
  }, []);

  // Desktop pinned master ScrollTrigger (Da Nang: 4-scene 760vh · Phu Quoc: 3-scene 540vh)
  // Intentionally excludes language/month/theme so interactive toggles preserve exact scroll position.
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (useFlowLayout || !sectionEl) {
      scrollTriggerRef.current = null;
      return () => {
        releaseResponsiveImageListeners(sectionEl);
      };
    }

    const syncProgressDerivedUI = (progress) => {
      const t = progress * totalVh;
      const nextScene = resolveSceneIndex(t, sceneBounds);

      if (nextScene !== lastSceneIdxRef.current) {
        lastSceneIdxRef.current = nextScene;
        setActiveSceneIdx(nextScene);
      }

      const bounds = sceneBounds[nextScene];
      const localProgress = Math.max(
        0,
        Math.min(1, (t - bounds.start) / (bounds.end - bounds.start))
      );
      if (dockProgressFillRef.current) {
        dockProgressFillRef.current.style.transform = `scaleX(${localProgress})`;
      }

      if (navDockRef.current) {
        const showNav = progress > 0.004 && progress < 0.994;
        navDockRef.current.dataset.visible = showNav ? 'true' : 'false';
        navDockRef.current.dataset.theme = !isTropical3Scene && nextScene === 0 ? 'dark' : 'ivory';
      }
    };

    const ctx = gsap.context(() => {
      if (isTropical3Scene) {
        // PHU QUOC 3-SCENE TIMELINE (540vh · exact 00-10 / 10-35 / 35-45 / 45-55 / 55-75 / 75-85 / 85-100%)
        const cardEls = s3BodyRef.current?.querySelectorAll('.sce-photo-theme-card') || [];

        gsap.set(s2LayerRef.current, { autoAlpha: 1 });
        gsap.set(s2MastheadRef.current, { autoAlpha: 0, y: 20 });
        gsap.set(s2StageRef.current, { autoAlpha: 0.92, y: 12 });
        gsap.set(s2TimelineRef.current, { autoAlpha: 0, y: 18 });
        gsap.set(waveCurtainRef.current, { yPercent: 112, autoAlpha: 0 });

        gsap.set(s3LayerRef.current, { autoAlpha: 0 });
        gsap.set(s3HeaderRef.current, { autoAlpha: 0, y: 22 });
        gsap.set(s3BodyRef.current, { autoAlpha: 0, y: 22 });
        if (cardEls.length) {
          gsap.set(cardEls, { autoAlpha: 0, y: 20, scale: 0.96 });
        }

        gsap.set(s4LayerRef.current, { autoAlpha: 0 });
        gsap.set(s4HeaderRef.current, { autoAlpha: 0, y: 20 });
        gsap.set(s4ContentRef.current, { autoAlpha: 0, y: 22 });

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            id: scrollTriggerId,
            trigger: sectionEl,
            start: 'top top',
            end: () => `+=${getResponsiveCinematicProfile().scalePinVh(totalVh, 300)}%`,
            pin: true,
            pinSpacing: true,
            scrub: 0.45,
            refreshPriority,
            invalidateOnRefresh: true,
            onUpdate: (self) => syncProgressDerivedUI(self.progress),
            onRefresh: (self) => syncProgressDerivedUI(self.progress),
          },
        });

        scrollTriggerRef.current = tl.scrollTrigger;
        tl.to({}, { duration: totalVh }, 0);

        // 00–10% (0..54): Panorama & typography reveal
        tl.to(s2MastheadRef.current, { autoAlpha: 1, y: 0, duration: 42, ease: 'power2.out' }, 6)
          // 10–35% (54..189): Climate Explorer reveal (metrics, chart, timeline)
          .to(s2StageRef.current, { autoAlpha: 1, y: 0, duration: 54, ease: 'power2.out' }, 54)
          .to(s2TimelineRef.current, { autoAlpha: 1, y: 0, duration: 48, ease: 'power2.out' }, 86)
          // 35–45% (189..243): Pure Interaction Hold — explore 12 months freely
          // 45–55% (243..297): Ocean Wave Masking Transition (Scene 01 -> Scene 02)
          .to(waveCurtainRef.current, { autoAlpha: 1, duration: 8, ease: 'power1.out' }, 243)
          .to(waveCurtainRef.current, { yPercent: -108, duration: 54, ease: 'power2.inOut' }, 243)
          .to(s2LayerRef.current, { autoAlpha: 0, duration: 16, ease: 'power1.inOut' }, 262)
          .to(s3LayerRef.current, { autoAlpha: 1, duration: 18, ease: 'power1.out' }, 268)
          .to(waveCurtainRef.current, { autoAlpha: 0, duration: 10, ease: 'power1.in' }, 288)
          // 55–75% (297..405): Experience cards stagger reveal + holding time
          .to(s3HeaderRef.current, { autoAlpha: 1, y: 0, duration: 24, ease: 'power2.out' }, 294)
          .to(s3BodyRef.current, { autoAlpha: 1, y: 0, duration: 20, ease: 'power2.out' }, 300);

        if (cardEls.length) {
          tl.to(
            cardEls,
            { autoAlpha: 1, y: 0, scale: 1, duration: 26, stagger: 5, ease: 'power2.out' },
            302
          );
        }

        // 75–85% (405..459): Editorial Transition (Scene 02 -> Scene 03)
        tl.to(s3LayerRef.current, { autoAlpha: 0, y: -16, duration: 28, ease: 'power2.inOut' }, 405)
          .to(s4LayerRef.current, { autoAlpha: 1, duration: 24, ease: 'power2.out' }, 428)
          .to(s4HeaderRef.current, { autoAlpha: 1, y: 0, duration: 22, ease: 'power2.out' }, 434)
          .to(s4ContentRef.current, { autoAlpha: 1, y: 0, duration: 22, ease: 'power2.out' }, 442)
          // 85–100% (459..540): Travel Guide Reading Hold
          .to(s4LayerRef.current, { opacity: 0.96, duration: 18, ease: 'none' }, 522);

        syncProgressDerivedUI(tl.scrollTrigger ? tl.scrollTrigger.progress : 0);
        return;
      }

      gsap.set(s1LayerRef.current, { autoAlpha: 1 });
      gsap.set(s1BgRef.current, { scale: 1.07, yPercent: 0 });
      gsap.set(s1CopyRef.current, { autoAlpha: 0, y: 34 });

      gsap.set(s2LayerRef.current, { autoAlpha: 0 });
      gsap.set(s2StageRef.current, { autoAlpha: 0, y: 26 });
      gsap.set(s2TimelineRef.current, { autoAlpha: 0, y: 20 });

      gsap.set(s3LayerRef.current, { autoAlpha: 0 });
      gsap.set(s3HeaderRef.current, { autoAlpha: 0, y: 24 });
      gsap.set(s3BodyRef.current, { autoAlpha: 0, y: 26 });

      gsap.set(s4LayerRef.current, { autoAlpha: 0 });
      gsap.set(s4HeaderRef.current, { autoAlpha: 0, y: 22 });
      gsap.set(s4ContentRef.current, { autoAlpha: 0, y: 26 });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          id: scrollTriggerId,
          trigger: sectionEl,
          start: 'top top',
          end: `+=${totalVh}%`,
          pin: true,
          pinSpacing: true,
          scrub: 0.45,
          refreshPriority,
          invalidateOnRefresh: true,
          onUpdate: (self) => syncProgressDerivedUI(self.progress),
          onRefresh: (self) => syncProgressDerivedUI(self.progress),
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger;
      tl.to({}, { duration: totalVh }, 0);

      // 01 Opening (0..140vh)
      tl.to(s1BgRef.current, { scale: 1.045, duration: 16, ease: 'power1.out' }, 0)
        .to(s1CopyRef.current, { autoAlpha: 1, y: 0, duration: 22, ease: 'power2.out' }, 16)
        .to(s1BgRef.current, { scale: 1.0, yPercent: -2, duration: 84, ease: 'none' }, 42)
        .to(s1LayerRef.current, { autoAlpha: 0, duration: 14, ease: 'power1.inOut' }, 126);

      // 02 Interactive Climate Explorer (140..380vh)
      tl.to(s2LayerRef.current, { autoAlpha: 1, duration: 20, ease: 'power1.out' }, 142)
        .to(s2StageRef.current, { autoAlpha: 1, y: 0, duration: 24, ease: 'power2.out' }, 162)
        .to(s2TimelineRef.current, { autoAlpha: 1, y: 0, duration: 18, ease: 'power2.out' }, 182)
        .to(s2LayerRef.current, { autoAlpha: 0, duration: 24, ease: 'power1.inOut' }, 356);

      // 03 Find Your Perfect Season (380..580vh)
      tl.to(s3LayerRef.current, { autoAlpha: 1, duration: 20, ease: 'power1.out' }, 382)
        .to(s3HeaderRef.current, { autoAlpha: 1, y: 0, duration: 20, ease: 'power2.out' }, 402)
        .to(s3BodyRef.current, { autoAlpha: 1, y: 0, duration: 22, ease: 'power2.out' }, 416)
        .to(s3LayerRef.current, { autoAlpha: 0, duration: 20, ease: 'power1.inOut' }, 560);

      // 04 Travel Tips (580..760vh)
      tl.to(s4LayerRef.current, { autoAlpha: 1, duration: 18, ease: 'power1.out' }, 582)
        .to(s4HeaderRef.current, { autoAlpha: 1, y: 0, duration: 18, ease: 'power2.out' }, 600)
        .to(s4ContentRef.current, { autoAlpha: 1, y: 0, duration: 20, ease: 'power2.out' }, 614)
        .to(s4LayerRef.current, { opacity: 0.92, duration: 18, ease: 'power1.inOut' }, 742);

      syncProgressDerivedUI(tl.scrollTrigger ? tl.scrollTrigger.progress : 0);
    }, sectionRef);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      scrollTriggerRef.current = null;
      releaseResponsiveImageListeners(sectionEl);
      ctx.revert();
    };
  }, [useFlowLayout, isTropical3Scene, totalVh, sceneBounds, scrollTriggerId, refreshPriority]);

  const smoothScrollToY = useCallback((targetY) => {
    const safeY = Math.max(0, Math.round(targetY));
    const lenis = getLenis();
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(safeY, { duration: 1.05 });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: safeY, behavior: 'smooth' });
    }
  }, []);

  const scrollToScene = useCallback(
    (sceneIdx) => {
      const target = sceneBounds[sceneIdx];
      if (!target) return;

      if (useFlowLayout) {
        const el = document.getElementById(`sce-flow-${target.id}`);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 76;
          smoothScrollToY(top);
        }
        return;
      }

      const st = scrollTriggerRef.current;
      if (!st) return;
      const y = st.start + (st.end - st.start) * (target.hold / totalVh);
      smoothScrollToY(y);
    },
    [smoothScrollToY, useFlowLayout, sceneBounds, totalVh]
  );

  const handleInspectRecommendedMonth = useCallback(
    (monthNum) => {
      setSelectedMonth(monthNum);
      scrollToScene(isTropical3Scene ? 0 : 1);
    },
    [scrollToScene, isTropical3Scene]
  );

  const handleToggleTheme = useCallback((themeId) => {
    setSelectedThemeId((prev) => (prev === themeId ? null : themeId));
  }, []);

  const handleSkipSection = useCallback(() => {
    const nextScreen =
      document.getElementById(nextSectionId) ||
      sectionRef.current?.parentElement?.nextElementSibling ||
      sectionRef.current?.nextElementSibling;

    if (nextScreen) {
      const top = nextScreen.getBoundingClientRect().top + window.scrollY;
      smoothScrollToY(top);
      return;
    }

    const st = scrollTriggerRef.current;
    if (st) {
      smoothScrollToY(st.end + 24);
    }
  }, [smoothScrollToY, nextSectionId]);

  const monthCopy = activeMonthData[langKey];

  /* =========================================================================
     SHARED SCENE 02 — EXPLORER BODY (58% Atmospheric Panorama / 42% Editorial)
  ========================================================================= */
  const explorerPanoramaProps = useMemo(
    () =>
      getResponsiveImageProps(climateData.media.explorerPanorama, {
        preset: 'card',
        priority: false,
      }),
    [climateData.media.explorerPanorama]
  );

  const renderExplorerBody = (isCanvasActive) => (
    <div className="sce-explorer-split">
      {/* Left 58% — Persistent Panorama + Natural Weather Atmosphere */}
      <div className="sce-panorama-pane">
        <img
          {...explorerPanoramaProps}
          alt={copy.opening.alt}
          className="sce-panorama-img"
          style={{ filter: activeMonthData.atmosphere.filter }}
        />
        <ClimateAtmosphereCanvas
          atmosphere={activeMonthData.atmosphere}
          isActive={isCanvasActive}
          theme={theme}
        />

        <div className="sce-panorama-scrim" aria-hidden="true" />

        <div className="sce-panorama-overlay">
          <span className="sce-panorama-season">{monthCopy.seasonBadge}</span>
          <div className="sce-panorama-title-row">
            <h4 className="sce-panorama-month">{monthCopy.name}</h4>
            <span className="sce-panorama-en">{monthCopy.enName}</span>
          </div>
          <p className="sce-panorama-note">{monthCopy.note}</p>
        </div>
      </div>

      {/* Right 42% — Aligned 3 Metrics + Full-Width Interactive Chart + Visual Guidance */}
      <div className="sce-dossier-pane">
        {/* 3 Aligned Primary Metrics with Signature SVG Icons */}
        <div className="sce-metrics-strip">
          <div className="sce-metric-col">
            <div className="sce-metric-top">
              <ClimateThermometerIcon size={32} />
              <span className="sce-metric-label">{copy.explorer.avgTempLabel}</span>
            </div>
            <div className="sce-metric-figure">
              <strong className="sce-metric-num">{activeMonthData.avgTempC.toFixed(1)}</strong>
              <span className="sce-metric-unit">°C</span>
            </div>
            <span className="sce-metric-sub">
              {activeMonthData.lowTempC.toFixed(1)}° – {activeMonthData.highTempC.toFixed(1)}°
            </span>
          </div>

          <div className="sce-metric-col">
            <div className="sce-metric-top">
              <ClimateRainfallIcon size={32} />
              <span className="sce-metric-label">{copy.explorer.rainfallLabel}</span>
            </div>
            <div className="sce-metric-figure">
              <strong className="sce-metric-num">{activeMonthData.rainfallMm}</strong>
              <span className="sce-metric-unit">mm</span>
            </div>
            <span className="sce-metric-sub">{copy.explorer.rainNormalSub}</span>
          </div>

          <div className="sce-metric-col">
            <div className="sce-metric-top">
              <ClimateRainDaysIcon size={32} />
              <span className="sce-metric-label">{copy.explorer.rainDaysLabel}</span>
            </div>
            <div className="sce-metric-figure">
              <strong className="sce-metric-num">{activeMonthData.rainyDays}</strong>
              <span className="sce-metric-unit">{copy.explorer.rainDayUnit.trim()}</span>
            </div>
            <span className="sce-metric-sub">{copy.explorer.rainDaysSub}</span>
          </div>
        </div>

        {/* Full-Width Interactive Climate Chart (140–172px) */}
        <EditorialClimateChart
          months={climateData.months}
          selectedMonth={selectedMonth}
          highlightedSet={highlightedMonths}
          onSelectMonth={setSelectedMonth}
          isKorean={isKorean}
          copyExplorer={copy.explorer}
          shortCitation={sourceCopy.shortCitation}
          chartConfig={climateData.chartConfig}
          theme={theme}
        />

        {/* Visual Conditions & Recommended Activities */}
        <div className="sce-guidance-list">
          <div className="sce-guidance-row">
            <ClimateSightseeingIcon size={22} />
            <div className="sce-guidance-text">
              <span className="sce-cond-label">{copy.explorer.sightseeingLabel}</span>
              <p className="sce-cond-value">{monthCopy.sightseeing}</p>
            </div>
          </div>

          <div className="sce-guidance-row">
            <ClimateSwimIcon size={22} />
            <div className="sce-guidance-text">
              <span className="sce-cond-label">{copy.explorer.swimmingLabel}</span>
              <p className="sce-cond-value">{monthCopy.swimming}</p>
            </div>
          </div>

          <div className="sce-guidance-row">
            <ClimateActivityIcon size={22} />
            <div className="sce-guidance-text">
              <span className="sce-cond-label">{copy.explorer.activitiesLabel}</span>
              <p className="sce-cond-value">{monthCopy.activities}</p>
            </div>
          </div>
        </div>

        <p className="sce-data-disclaimer">{sourceCopy.disclaimer}</p>
      </div>
    </div>
  );

  /* =========================================================================
     SHARED SCENE 03 — 6 VISUAL EXPERIENCE PHOTO CARDS + CONNECTED CHAMPAGNE TIMELINE
  ========================================================================= */
  const renderSeasonsBody = () => (
    <div className="sce-seasons-body">
      {/* 6 High-Resolution Visual Travel Preference Cards (3×2 Desktop) */}
      <div className="sce-photo-theme-grid" role="group" aria-label={copy.seasons.kicker}>
        {climateData.seasons.map((theme) => {
          const isSelected = selectedThemeId === theme.id;
          const IconComp = SEASON_THEME_ICONS[theme.icon];
          const tCopy = theme[langKey];
          const cardMedia = climateData.media.seasonCards[theme.id];
          const cardImgProps = getResponsiveImageProps(cardMedia?.src, {
            preset: 'thumbnail',
            priority: false,
          });
          return (
            <button
              key={theme.id}
              type="button"
              className={`sce-photo-theme-card ${isSelected ? 'is-selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => handleToggleTheme(theme.id)}
            >
              <img
                {...cardImgProps}
                alt={tCopy.title}
                className="sce-photo-theme-img"
                style={{ objectPosition: cardMedia?.position || '50% 48%' }}
              />
              <div className="sce-photo-theme-scrim" aria-hidden="true" />

              <div className="sce-photo-theme-top">
                <span className="sce-photo-theme-icon" aria-hidden="true">
                  {IconComp ? <IconComp size={32} /> : null}
                </span>
                {isSelected ? (
                  <span className="sce-photo-theme-check" aria-hidden="true">
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M3.5 8.5L6.5 11.5L12.5 4.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                ) : null}
              </div>

              <div className="sce-photo-theme-bottom">
                <span className="sce-photo-theme-en">{tCopy.label}</span>
                <div className="sce-photo-theme-row">
                  <strong className="sce-photo-theme-title">{tCopy.title}</strong>
                  <span className="sce-photo-theme-period">{tCopy.period}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Connected Champagne 12-Month Recommendation Timeline (No duplicate buttons!) */}
      <div className="sce-rec-timeline-block">
        <div className="sce-rec-timeline-meta">
          <span className="sce-metric-label">{copy.seasons.recommendedMonthsLabel}</span>
          <div className="sce-rec-legend">
            <span className="sce-rec-legend-item">
              <span className="sce-rec-dot sce-rec-dot--rec" aria-hidden="true" />
              <span>{copy.seasons.recommendedTag}</span>
            </span>
            <span className="sce-rec-legend-item">
              <span className="sce-rec-dot sce-rec-dot--current" aria-hidden="true" />
              <span>{copy.seasons.selectedMonthTag}</span>
            </span>
          </div>
        </div>

        <div className="sce-connected-ribbon" aria-label={copy.seasons.recommendedMonthsLabel}>
          {climateData.months.map((m) => {
            const isMatch = highlightedMonths.has(m.month);
            const prevMatch = highlightedMonths.has(m.month - 1);
            const nextMatch = highlightedMonths.has(m.month + 1);
            const isCurrent = m.month === selectedMonth;
            const classes = [
              'sce-conn-cell',
              isMatch ? 'is-match' : '',
              isMatch && !prevMatch ? 'is-range-start' : '',
              isMatch && !nextMatch ? 'is-range-end' : '',
              isMatch && prevMatch && nextMatch ? 'is-range-mid' : '',
              isCurrent ? 'is-current' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <button
                key={m.month}
                type="button"
                className={classes}
                onClick={() => handleInspectRecommendedMonth(m.month)}
              >
                <span className="sce-conn-month">
                  {isKorean ? `${m.month}월` : `T${m.month}`}
                </span>
                {isCurrent ? <span className="sce-conn-current-pip" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Editorial Rationale Strip */}
      <div className="sce-season-editorial">
        {activeTheme ? (
          <div className="sce-season-editorial-active">
            <div className="sce-season-editorial-head">
              <div className="sce-season-editorial-title">
                <span className="sce-kicker sce-kicker--inline">
                  {activeTheme[langKey].label} · {activeTheme[langKey].period}
                </span>
                <span className="sce-season-click-hint">{copy.seasons.clickMonthHint}</span>
              </div>
              <button
                type="button"
                className="sce-clear-btn"
                onClick={() => setSelectedThemeId(null)}
              >
                {copy.seasons.clearSelection}
              </button>
            </div>
            <p className="sce-season-rationale">{activeTheme[langKey].rationale}</p>
            <p className="sce-season-acts">
              <strong>{copy.seasons.activitiesLabel}</strong> · {activeTheme[langKey].activities}
            </p>
          </div>
        ) : (
          <p className="sce-season-empty">{copy.seasons.emptyPrompt}</p>
        )}
      </div>
    </div>
  );

  /* =========================================================================
     SHARED SCENE 04 — TRAVEL TIPS (38% Crossfade Lifestyle Photo / 62% Premium Accordion)
  ========================================================================= */
  const renderTipsBody = () => (
    <div className="sce-tips-grid">
      {/* Left 38% — Crossfading Seasonal Lifestyle Photograph with Refined Overlay */}
      <div className="sce-tips-visual-col">
        <div className="sce-tips-photo-frame">
          {tipSeasonEntries.map(([seasonKey, media]) => (
            <img
              key={seasonKey}
              src={media.src}
              alt={monthCopy.seasonBadge}
              className={`sce-tips-crossfade-img ${
                activeMonthData.seasonKey === seasonKey ? 'is-visible' : ''
              }`}
              style={{ objectPosition: media.position }}
              loading="lazy"
              decoding="async"
            />
          ))}
          <div className="sce-tips-photo-scrim" aria-hidden="true" />
          <div className="sce-tips-photo-overlay">
            <span className="sce-tips-overlay-season">{monthCopy.seasonBadge}</span>
            <div className="sce-tips-overlay-row">
              <strong className="sce-tips-overlay-month">{monthCopy.name}</strong>
              <span className="sce-tips-overlay-temp">
                {activeMonthData.avgTempC.toFixed(1)}°C · {activeMonthData.rainfallMm} mm
              </span>
            </div>
          </div>
        </div>
        <p className="sce-tips-source">{sourceCopy.citation}</p>
      </div>

      {/* Right 62% — Single-Column 6-Item Premium Accordion (Smooth CSS Grid Collapse) */}
      <div className="sce-accordion-list">
        {activeTips.map((tip) => {
          const isOpen = expandedTipId === tip.id;
          const IconComp = TRAVEL_TIP_ICONS[tip.icon];
          return (
            <div key={tip.id} className={`sce-acc-item ${isOpen ? 'is-open' : ''}`}>
              <button
                type="button"
                className="sce-acc-trigger"
                aria-expanded={isOpen}
                onClick={() => setExpandedTipId((prev) => (prev === tip.id ? null : tip.id))}
              >
                <span className="sce-acc-icon" aria-hidden="true">
                  {IconComp ? <IconComp size={38} /> : null}
                </span>
                <span className="sce-acc-head">
                  <strong className="sce-acc-title">{tip.title}</strong>
                  <span className="sce-acc-summary">{tip.summary}</span>
                </span>
                <span className="sce-acc-chevron" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M4 6L8 10L12 6"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
              <div className="sce-acc-panel" aria-hidden={!isOpen}>
                <div className="sce-acc-panel-inner">
                  <p className="sce-acc-detail">{tip.detail}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  /* =========================================================================
     MOBILE, TABLET & REDUCED-MOTION NATURAL FLOW LAYOUT
  ========================================================================= */
  if (useFlowLayout) {
    return (
      <section
        id={sectionId}
        ref={sectionRef}
        className="sce-flow"
        data-climate-theme={theme}
        data-climate-mode="flow"
        aria-label={copy.ariaLabel}
      >
        {!isTropical3Scene ? (
          <div id="sce-flow-opening" className="sce-flow-opening">
            <img
              src={climateData.media.openingPanorama}
              alt={copy.opening.alt}
              className="sce-opening-img"
              loading="lazy"
              decoding="async"
            />
            <div className="sce-opening-scrim" aria-hidden="true" />
            <div className="sce-flow-opening-copy">
              <span className="sce-kicker sce-kicker--light">{copy.opening.kicker}</span>
              <h2 className="sce-opening-heading">{renderMultiline(copy.opening.heading)}</h2>
              <p className="sce-opening-desc">{copy.opening.description}</p>
              <span className="sce-opening-meta">{copy.opening.scrollHint}</span>
            </div>
          </div>
        ) : null}

        <div id="sce-flow-explorer" className="sce-flow-block sce-flow-block--ivory">
          <div className="sce-flow-inner">
            {isTropical3Scene ? (
              <div className="sce-tropical-masthead">
                <div>
                  <span className="sce-kicker">{copy.opening.kicker}</span>
                  <h2 className="sce-tropical-heading">{renderMultiline(copy.opening.heading)}</h2>
                </div>
                <p className="sce-tropical-sub">{copy.opening.description}</p>
              </div>
            ) : (
              <>
                <span className="sce-kicker">{copy.explorer.kicker}</span>
                <h3 className="sce-heading">{copy.explorer.heading}</h3>
              </>
            )}
            {renderExplorerBody(true)}
            <InteractiveMonthTimeline
              months={climateData.months}
              selectedMonth={selectedMonth}
              highlightedSet={highlightedMonths}
              onSelectMonth={setSelectedMonth}
              isKorean={isKorean}
              ariaLabel={copy.explorer.timelineAria}
            />
          </div>
        </div>

        <div id="sce-flow-seasons" className="sce-flow-block sce-flow-block--alabaster">
          <div className="sce-flow-inner">
            <span className="sce-kicker">{copy.seasons.kicker}</span>
            <h3 className="sce-heading">{renderMultiline(copy.seasons.heading)}</h3>
            <p className="sce-lead">{copy.seasons.lead}</p>
            {renderSeasonsBody()}
          </div>
        </div>

        <div id="sce-flow-tips" className="sce-flow-block sce-flow-block--ivory">
          <div className="sce-flow-inner">
            <div className="sce-tips-masthead">
              <div>
                <span className="sce-kicker">{copy.tips.kicker}</span>
                <h3 className="sce-heading">{renderMultiline(copy.tips.heading)}</h3>
                <p className="sce-lead">{copy.tips.lead}</p>
              </div>
              <CustomMonthSelector
                months={climateData.months}
                selectedMonth={selectedMonth}
                highlightedSet={highlightedMonths}
                onSelectMonth={setSelectedMonth}
                isKorean={isKorean}
                copyTips={copy.tips}
              />
            </div>
            {renderTipsBody()}
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
     DESKTOP CINEMATIC MASTER TIMELINE (Da Nang 4-Scene 760vh / Phu Quoc 3-Scene 540vh)
  ========================================================================= */
  const explorerSceneIndex = isTropical3Scene ? 0 : 1;
  const seasonsSceneIndex = isTropical3Scene ? 1 : 2;
  const tipsSceneIndex = isTropical3Scene ? 2 : 3;

  return (
    <section
      id={sectionId}
      ref={sectionRef}
      className="sce-stage"
      data-climate-theme={theme}
      data-climate-mode={isTropical3Scene ? 'tropical-3-scene' : 'classic-4-scene'}
      aria-label={copy.ariaLabel}
    >
      {/* 01 — CINEMATIC OPENING (Classic 4-Scene Mode only, preserved 100% for Da Nang) */}
      {!isTropical3Scene ? (
        <div
          ref={s1LayerRef}
          className="sce-scene sce-scene--s1"
          data-scene-active={activeSceneIdx === 0 ? 'true' : 'false'}
          aria-hidden={activeSceneIdx !== 0}
        >
          <div ref={s1BgRef} className="sce-opening-bg">
            <img
              src={climateData.media.openingPanorama}
              alt={copy.opening.alt}
              className="sce-opening-img"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="sce-opening-scrim" aria-hidden="true" />
          <div ref={s1CopyRef} className="sce-opening-copy">
            <span className="sce-kicker sce-kicker--light">{copy.opening.kicker}</span>
            <h2 className="sce-opening-heading">{renderMultiline(copy.opening.heading)}</h2>
            <p className="sce-opening-desc">{copy.opening.description}</p>
            <span className="sce-opening-meta">{copy.opening.scrollHint}</span>
          </div>
        </div>
      ) : null}

      {/* INTERACTIVE CLIMATE EXPLORER (Scene 01 on Phu Quoc / Scene 02 on Da Nang) */}
      <div
        ref={s2LayerRef}
        className="sce-scene sce-scene--s2"
        data-scene-active={activeSceneIdx === explorerSceneIndex ? 'true' : 'false'}
        aria-hidden={activeSceneIdx !== explorerSceneIndex}
      >
        <div className="sce-container sce-s2-layout">
          {isTropical3Scene ? (
            <div ref={s2MastheadRef} className="sce-tropical-masthead">
              <div>
                <span className="sce-kicker">{copy.opening.kicker}</span>
                <h2 className="sce-tropical-heading">{renderMultiline(copy.opening.heading)}</h2>
              </div>
              <p className="sce-tropical-sub">{copy.opening.description}</p>
            </div>
          ) : null}
          <div ref={s2StageRef} className="sce-s2-stage">
            {renderExplorerBody(activeSceneIdx === explorerSceneIndex)}
          </div>
          <div ref={s2TimelineRef} className="sce-s2-timeline-host">
            <InteractiveMonthTimeline
              months={climateData.months}
              selectedMonth={selectedMonth}
              highlightedSet={highlightedMonths}
              onSelectMonth={setSelectedMonth}
              isKorean={isKorean}
              ariaLabel={copy.explorer.timelineAria}
            />
          </div>
        </div>
      </div>

      {/* OCEAN WAVE MASKING TRANSITION CURTAIN (45–55% on Phu Quoc 3-Scene Mode) */}
      {isTropical3Scene ? (
        <div ref={waveCurtainRef} className="sce-wave-curtain" aria-hidden="true">
          <svg
            className="sce-wave-svg"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
          >
            <path
              d="M0,120 C240,20 480,200 720,110 C960,20 1200,190 1440,95 L1440,900 L0,900 Z"
              fill="rgba(101, 201, 195, 0.55)"
            />
            <path
              d="M0,185 C280,95 540,255 820,160 C1080,75 1280,210 1440,145 L1440,900 L0,900 Z"
              fill="#F5EFE1"
            />
          </svg>
        </div>
      ) : null}

      {/* FIND YOUR PERFECT / ISLAND SEASON (Scene 02 on Phu Quoc / Scene 03 on Da Nang) */}
      <div
        ref={s3LayerRef}
        className="sce-scene sce-scene--s3"
        data-scene-active={activeSceneIdx === seasonsSceneIndex ? 'true' : 'false'}
        aria-hidden={activeSceneIdx !== seasonsSceneIndex}
      >
        <div className="sce-container sce-s3-layout">
          <div ref={s3HeaderRef} className="sce-s3-header">
            <div>
              <span className="sce-kicker">{copy.seasons.kicker}</span>
              <h3 className="sce-heading">{renderMultiline(copy.seasons.heading)}</h3>
            </div>
            <p className="sce-lead">{copy.seasons.lead}</p>
          </div>
          <div ref={s3BodyRef}>{renderSeasonsBody()}</div>
        </div>
      </div>

      {/* TRAVEL GUIDE / TIPS (Scene 03 on Phu Quoc / Scene 04 on Da Nang) */}
      <div
        ref={s4LayerRef}
        className="sce-scene sce-scene--s4"
        data-scene-active={activeSceneIdx === tipsSceneIndex ? 'true' : 'false'}
        aria-hidden={activeSceneIdx !== tipsSceneIndex}
      >
        <div className="sce-container sce-s4-layout">
          <div ref={s4HeaderRef} className="sce-tips-masthead">
            <div>
              <span className="sce-kicker">{copy.tips.kicker}</span>
              <h3 className="sce-heading">{renderMultiline(copy.tips.heading)}</h3>
            </div>
            <div className="sce-tips-head-right">
              <p className="sce-lead">{copy.tips.lead}</p>
              <CustomMonthSelector
                months={climateData.months}
                selectedMonth={selectedMonth}
                highlightedSet={highlightedMonths}
                onSelectMonth={setSelectedMonth}
                isKorean={isKorean}
                copyTips={copy.tips}
              />
            </div>
          </div>

          <div ref={s4ContentRef}>{renderTipsBody()}</div>
        </div>
      </div>

      {/* UNIFIED QUICK NAVIGATION DOCK + LIVE PROGRESS BAR */}
      <nav
        ref={navDockRef}
        className="sce-nav-dock"
        aria-label={copy.navAria}
        data-visible="false"
        data-theme={isTropical3Scene ? 'ivory' : 'dark'}
      >
        <div className="sce-dock-progress-track" aria-hidden="true">
          <span ref={dockProgressFillRef} className="sce-dock-progress-fill" />
        </div>
        <div className="sce-nav-row">
          <div className="sce-nav-items">
            {copy.navLabels.map((label, idx) => (
              <button
                key={sceneBounds[idx]?.id || idx}
                type="button"
                className={`sce-nav-btn ${activeSceneIdx === idx ? 'is-active' : ''}`}
                aria-current={activeSceneIdx === idx ? 'step' : undefined}
                onClick={() => scrollToScene(idx)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="sce-nav-sep" aria-hidden="true" />
          <button
            type="button"
            className="sce-skip-btn"
            aria-label={copy.skipAria}
            onClick={handleSkipSection}
          >
            <span>{copy.skipLabel}</span>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </nav>
    </section>
  );
};

export default SignatureClimateExplorer;
