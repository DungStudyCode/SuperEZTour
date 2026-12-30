import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  createManagedRafLoop,
  getResponsiveImageProps,
  useRenderingTier,
} from '../../../../core/performance';
import { getPhuQuocMedia } from '../../data/media/phu-quoc.media';
import {
  AN_THOI_INSET_VIEWBOX,
  ARCHIPELAGO_POLYS,
  CABLE_CAR_ROUTE,
  MAIN_ISLAND_POLYS,
  MINOR_ISLETS,
  NEARBY_NW_ISLET_POLY,
  PHU_QUOC_MAP_ATTRIBUTION,
  PHU_QUOC_MAP_VIEWBOX,
  SEA_ROUTE_PATHS,
  THREE_ISLANDS_CLUSTER_BOX,
  WORLD_MAP_ANCHORS,
  computeWorldCameraTransform,
} from './phuQuocGeoMapData';
import { drawOceanMapFrame } from './worldAtmosphereEngine';
import './LivingIslandMap.css';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

const MAP_UI_COPY = Object.freeze({
  ko: {
    openingEyebrow: 'CHAPTER 05 · THE ISLAND UNIVERSE',
    openingTitle: '수면 위로 떠오르는\n여섯 개의 푸꾸옥 세계',
    openingLead: '깊은 바다에서 올라와 푸꾸옥의 지형을 만나보세요. 본섬 네 곳과 혼똔 섬, 그리고 안토이 3섬 군도가 하나의 여정으로 이어집니다.',
    eyebrow: 'THE LIVING ISLAND MAP',
    title: '푸꾸옥 섬 유니버스',
    lead: '본섬 4개 권역 · 혼똔 & 안토이 3섬',
    onboardingHint: '지역이나 섬을 눌러 탐험을 시작하세요',
    insetTitle: '안토이 군도 확대 보기',
    insetSub: '실제 상대 위치 유지 · 05–06',
    visitedCount: (n, total) => `탐험 ${n} / ${total}`,
    mainGroup: '푸꾸옥 본섬',
    southGroup: '남부 안토이 군도',
    exploreBtn: '이 세계로 들어가기',
    gatewayBtn: '푸꾸옥 서비스로 계속하기',
    gatewayShort: '서비스 보기',
    resetView: '전체 보기',
    zoomIn: '확대',
    zoomOut: '축소',
    closePreview: '미리보기 닫기',
    visitedBadge: '방문함',
    mainTag: '본섬 권역',
    islandTag: '남부 섬',
    previewEmptyTitle: '자유롭게 한 곳을 선택하세요',
    previewEmptyBody: '북부의 숲, 서쪽 노을 야시장, 동쪽 어촌, 남부 네 개의 보석 섬을 원하는 순서대로 둘러볼 수 있습니다.',
  },
  vi: {
    openingEyebrow: 'CHAPTER 05 · THE ISLAND UNIVERSE',
    openingTitle: 'Sáu miền thế giới\ntrên Đảo Ngọc Phú Quốc',
    openingLead: 'Vượt lên khỏi ánh sáng đại dương để chiêm ngưỡng trọn vẹn địa hình Phú Quốc — bốn vùng đảo chính, Hòn Thơm và Cụm 3 đảo An Thới.',
    eyebrow: 'THE LIVING ISLAND MAP',
    title: 'Vũ trụ Đảo Ngọc Phú Quốc',
    lead: '4 vùng đảo chính · Hòn Thơm & Cụm 3 đảo',
    onboardingHint: 'Chạm vào một vùng hoặc hòn đảo để bắt đầu khám phá',
    insetTitle: 'Phóng to Quần đảo An Thới',
    insetSub: 'Giữ nguyên vị trí địa lý thực · 05–06',
    visitedCount: (n, total) => `Đã khám phá ${n} / ${total}`,
    mainGroup: 'Đảo chính',
    southGroup: 'Quần đảo An Thới',
    exploreBtn: 'Bước vào thế giới này',
    gatewayBtn: 'Tiếp tục tới dịch vụ Phú Quốc',
    gatewayShort: 'Xem dịch vụ',
    resetView: 'Toàn cảnh',
    zoomIn: 'Phóng to',
    zoomOut: 'Thu nhỏ',
    closePreview: 'Đóng xem trước',
    visitedBadge: 'Đã ghé thăm',
    mainTag: 'Vùng đảo chính',
    islandTag: 'Đảo phía Nam',
    previewEmptyTitle: 'Tự do chọn điểm khởi đầu',
    previewEmptyBody: 'Khám phá rừng Bắc đảo, hoàng hôn chợ đêm Dương Đông, làng chài Hàm Ninh hay bốn hòn đảo xanh ngọc An Thới theo bất kỳ thứ tự nào.',
  },
});

const LivingIslandMap = ({
  locale = 'ko',
  chapters = [],
  visitedIds = [],
  previewWorldId = null,
  revealProgress = 1,
  hasInteracted = false,
  transitionState = 'idle', // 'idle' | 'entering' | 'returning'
  transitionWorldId = null,
  onMarkInteracted,
  onPreviewWorld,
  onClearPreview,
  onEnterWorld,
  onExitToGateway,
}) => {
  const ui = MAP_UI_COPY[locale] || MAP_UI_COPY.ko;
  const { reducedMotion, tier } = useRenderingTier();
  const isCompactBudget = tier === 'LITE';

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const revealRef = useRef(revealProgress);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [regionSheetOpen, setRegionSheetOpen] = useState(false);
  const [isMobileMap, setIsMobileMap] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 767
  );
  const [htmlPins, setHtmlPins] = useState([]);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const returnCooldownUntilRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileMap(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Sync map sheet open state to <html> so Global Mobile Nav Dock hides cleanly behind sheets
  useEffect(() => {
    if (typeof document === 'undefined' || !document.documentElement) return undefined;
    const isMobile =
      typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
    if (isMobile && (previewWorldId || regionSheetOpen)) {
      document.documentElement.dataset.pqMapSheetOpen = 'true';
    } else {
      delete document.documentElement.dataset.pqMapSheetOpen;
    }
    return () => {
      delete document.documentElement.dataset.pqMapSheetOpen;
    };
  }, [previewWorldId, regionSheetOpen]);

  useEffect(() => {
    revealRef.current = revealProgress;
  }, [revealProgress]);

  const chapterById = useMemo(() => {
    const map = {};
    chapters.forEach((ch) => {
      map[ch.id] = ch;
    });
    return map;
  }, [chapters]);

  const mainChapters = useMemo(
    () => chapters.filter((c) => c.group === 'main-island'),
    [chapters]
  );
  const southChapters = useMemo(
    () => chapters.filter((c) => c.group === 'southern-island'),
    [chapters]
  );

  // Subtle sequential onboarding highlight ONLY after reveal settles and before first user interaction
  const onboardingActive = !hasInteracted && !previewWorldId && revealProgress >= 0.42 && transitionState === 'idle';
  useEffect(() => {
    if (!onboardingActive || reducedMotion || chapters.length === 0) return undefined;
    const timer = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % chapters.length);
    }, 1750);
    return () => window.clearInterval(timer);
  }, [chapters.length, onboardingActive, reducedMotion]);

  const spotlightWorldId = onboardingActive ? chapters[spotlightIdx]?.id : null;
  const emphasizedId = previewWorldId || spotlightWorldId || null;

  // Live animated sunlit ocean surface canvas (0/sec offscreen via createManagedRafLoop)
  useEffect(() => {
    const canvas = canvasRef.current;
    const host = containerRef.current;
    if (!canvas || !host) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let cw = 1;
    let ch = 1;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, isCompactBudget ? 1.25 : 1.75);
      cw = Math.max(1, Math.round(rect.width));
      ch = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) {
        drawOceanMapFrame({
          ctx,
          width: cw,
          height: ch,
          timeMs: 0,
          isCompactBudget,
          revealProgress: 1,
        });
      }
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(host);

    if (reducedMotion) {
      return () => ro?.disconnect();
    }

    const loop = createManagedRafLoop({
      targetEl: host,
      onFrame: (ts) => {
        drawOceanMapFrame({
          ctx,
          width: cw,
          height: ch,
          timeMs: ts,
          isCompactBudget,
          revealProgress: revealRef.current,
        });
      },
    });
    loop.start();

    return () => {
      loop.destroy();
      ro?.disconnect();
    };
  }, [isCompactBudget, reducedMotion]);

  // Reset manual zoom/pan smoothly when returning to map + guard against focus/hover rebound
  useEffect(() => {
    if (transitionState === 'returning') {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      returnCooldownUntilRef.current = Date.now() + 950;
    }
  }, [transitionState]);

  const handleZoomStep = useCallback((delta) => {
    onMarkInteracted?.();
    setZoom((prev) => {
      const next = clamp(Number((prev + delta).toFixed(2)), 1, 2.35);
      if (next <= 1.01) setPan({ x: 0, y: 0 });
      return next;
    });
  }, [onMarkInteracted]);

  const handleResetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handlePointerDown = useCallback(
    (e) => {
      if (
        zoom <= 1.02 ||
        e.target.closest('button, a, .pq-map-preview-panel, .pq-map-dock, .pq-anthoi-inset')
      ) {
        return;
      }
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        origX: pan.x,
        origY: pan.y,
      };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    [pan.x, pan.y, zoom]
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (!dragRef.current.active) return;
      const limit = (zoom - 1) * 190;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPan({
        x: clamp(dragRef.current.origX + dx, -limit, limit),
        y: clamp(dragRef.current.origY + dy, -limit, limit),
      });
    },
    [zoom]
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current.active = false;
  }, []);

  const handleTargetHover = useCallback(
    (id, e) => {
      // PQ10-07: Never open preview from hover/synthetic touch during world exit cooldown
      if (transitionState !== 'idle' || Date.now() < returnCooldownUntilRef.current) {
        return;
      }
      // Keyboard programmatic focus restore on dialog close should not reopen preview
      if (e?.type === 'focus' && e?.target && typeof e.target.matches === 'function') {
        try {
          if (!e.target.matches(':focus-visible')) return;
        } catch {
          return;
        }
      }
      // WEB-PQ-MOBILE-V2.2: Never auto-open preview from hover/synthetic touch events on mobile!
      if (
        typeof window !== 'undefined' &&
        (window.matchMedia('(max-width: 767px)').matches ||
          window.matchMedia('(hover: none)').matches)
      ) {
        return;
      }
      onMarkInteracted?.();
      onPreviewWorld?.(id);
    },
    [onMarkInteracted, onPreviewWorld, transitionState]
  );

  const handleTargetClick = useCallback(
    (id, e) => {
      e?.stopPropagation?.();
      if (transitionState !== 'idle') return;
      onMarkInteracted?.();
      if (
        (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) ||
        previewWorldId === id
      ) {
        onEnterWorld?.(id);
      } else {
        onPreviewWorld?.(id);
      }
    },
    [onEnterWorld, onMarkInteracted, onPreviewWorld, previewWorldId, transitionState]
  );

  // Continuous choreography opacities & transforms derived from scroll revealProgress
  const openingTextOpacity = reducedMotion ? 0 : 1 - smoothstep(0.18, 0.34, revealProgress);
  const openingTextY = reducedMotion ? 0 : smoothstep(0.14, 0.34, revealProgress) * -42;
  const mapChromeOpacity = reducedMotion ? 1 : smoothstep(0.26, 0.44, revealProgress);
  const mapScale = reducedMotion ? 1 : 0.72 + smoothstep(0.0, 0.42, revealProgress) * 0.28;
  const mapExitFade = reducedMotion ? 1 : 1 - smoothstep(0.91, 1.0, revealProgress) * 0.32;

  const previewChapter = previewWorldId ? chapterById[previewWorldId] : null;
  const previewCopy = previewChapter ? previewChapter.copy[locale] || previewChapter.copy.ko : null;
  const previewMedia = useMemo(
    () => (previewChapter ? getPhuQuocMedia(previewChapter.heroMediaId) : null),
    [previewChapter]
  );
  const previewImgProps = useMemo(
    () =>
      previewMedia ? getResponsiveImageProps(previewMedia, { preset: 'card', priority: false }) : null,
    [previewMedia]
  );

  // Subtle camera pan nudge toward hovered/selected world + full zoom on Enter/Return
  const cameraStyle = useMemo(() => {
    if (transitionState === 'entering' && transitionWorldId) {
      const cam = computeWorldCameraTransform(transitionWorldId);
      return {
        transformOrigin: `${cam.originX}% ${cam.originY}%`,
        transform: `translate3d(${cam.tx}%, ${cam.ty}%, 0) scale(${cam.scale})`,
      };
    }
    if (transitionState === 'returning' && transitionWorldId) {
      const cam = computeWorldCameraTransform(transitionWorldId);
      return {
        transformOrigin: `${cam.originX}% ${cam.originY}%`,
        transform: `translate3d(${(cam.tx * 0.2).toFixed(2)}%, ${(cam.ty * 0.2).toFixed(2)}%, 0) scale(1.04)`,
      };
    }
    let nudgeX = 0;
    let nudgeY = 0;
    if (previewWorldId && WORLD_MAP_ANCHORS[previewWorldId] && zoom <= 1.05) {
      const a = WORLD_MAP_ANCHORS[previewWorldId];
      nudgeX = ((PHU_QUOC_MAP_VIEWBOX.x + PHU_QUOC_MAP_VIEWBOX.w / 2 - a.x) / PHU_QUOC_MAP_VIEWBOX.w) * 18;
      nudgeY = ((PHU_QUOC_MAP_VIEWBOX.y + PHU_QUOC_MAP_VIEWBOX.h / 2 - a.y) / PHU_QUOC_MAP_VIEWBOX.h) * 16;
    }
    return {
      transformOrigin: '50% 50%',
      transform: `translate3d(${(pan.x + nudgeX).toFixed(1)}px, ${(pan.y + nudgeY).toFixed(1)}px, 0) scale(${(zoom * mapScale).toFixed(3)})`,
    };
  }, [mapScale, pan.x, pan.y, previewWorldId, transitionState, transitionWorldId, zoom]);

  // PQ07-03: Decouple mobile marker labels & hit-areas from SVG viewBox scaling
  // Projects real SVG coastline anchor points directly into crisp HTML pixel space (always 12–14px font, >= 44×44px tap target!)
  useEffect(() => {
    if (!isMobileMap || typeof window === 'undefined') {
      setHtmlPins([]);
      return undefined;
    }
    const svg = svgRef.current;
    const stage = stageRef.current;
    if (!svg || !stage) return undefined;

    const project = () => {
      const ctm = svg.getScreenCTM();
      const stageRect = stage.getBoundingClientRect();
      if (!ctm || !stageRect.width || !stageRect.height) return;
      const raw = chapters
        .map((ch) => {
          const anchor = WORLD_MAP_ANCHORS[ch.id];
          if (!anchor) return null;
          const pt = svg.createSVGPoint();
          pt.x = anchor.x;
          pt.y = anchor.y;
          const sp = pt.matrixTransform(ctm);
          const ax = sp.x - stageRect.left;
          const ay = sp.y - stageRect.top;
          return {
            id: ch.id,
            code: ch.code,
            label: (ch.copy[locale] || ch.copy.ko).name,
            ax: Number(ax.toFixed(1)),
            ay: Number(ay.toFixed(1)),
            x: Number(ax.toFixed(1)),
            y: Number(ay.toFixed(1)),
            isIsland: anchor.group === 'southern-island',
            align:
              ch.id === 'hon-thom'
                ? 'left'
                : ch.id === 'cum-ba-dao'
                  ? 'right'
                  : anchor.labelAlign === 'end'
                    ? 'left'
                    : 'right',
          };
        })
        .filter(Boolean);

      // PQ08-03: Strict collision-free vertical pitch solver on mobile (<= 767px)
      // Guarantees >= 48px center-to-center spacing (44px hit-area + >= 4px clear air!)
      // across ALL 6 pins while connecting each dot back to exact geo coordinates via leader lines!
      const sorted = [...raw].sort((a, b) => a.ay - b.ay);
      const minPitch = 49;
      const topBound = stageRect.height < 360 ? 22 : 28;
      const botBound = Math.max(topBound + minPitch * 5, stageRect.height - 24);
      // Forward pass: push overlapping pins downward
      for (let i = 1; i < sorted.length; i += 1) {
        if (sorted[i].y < sorted[i - 1].y + minPitch) {
          sorted[i].y = sorted[i - 1].y + minPitch;
        }
      }
      // Clamp bottom & backward pass: pull upward inside stage bounds
      if (sorted.length > 0 && sorted[sorted.length - 1].y > botBound) {
        sorted[sorted.length - 1].y = botBound;
        for (let i = sorted.length - 2; i >= 0; i -= 1) {
          if (sorted[i].y > sorted[i + 1].y - minPitch) {
            sorted[i].y = sorted[i + 1].y - minPitch;
          }
        }
      }
      if (sorted.length > 0 && sorted[0].y < topBound) {
        const shift = topBound - sorted[0].y;
        sorted.forEach((p) => { p.y += shift; });
      }
      // Ensure right/left lanes never clip edge
      sorted.forEach((p) => {
        p.y = Number(p.y.toFixed(1));
        p.x = Number(clamp(p.ax, 26, Math.max(26, stageRect.width - 26)).toFixed(1));
      });
      setHtmlPins(sorted);
    };

    project();
    const raf1 = window.requestAnimationFrame(project);
    const t1 = window.setTimeout(project, 260);
    const t2 = window.setTimeout(project, 720);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(project) : null;
    ro?.observe(stage);
    window.addEventListener('resize', project);
    return () => {
      window.cancelAnimationFrame(raf1);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      ro?.disconnect();
      window.removeEventListener('resize', project);
    };
  }, [isMobileMap, chapters, locale, zoom, pan, revealProgress, previewWorldId, transitionState]);

  const mainViewBox = `${PHU_QUOC_MAP_VIEWBOX.x} ${PHU_QUOC_MAP_VIEWBOX.y} ${PHU_QUOC_MAP_VIEWBOX.w} ${PHU_QUOC_MAP_VIEWBOX.h}`;
  const insetViewBox = `${AN_THOI_INSET_VIEWBOX.x} ${AN_THOI_INSET_VIEWBOX.y} ${AN_THOI_INSET_VIEWBOX.w} ${AN_THOI_INSET_VIEWBOX.h}`;

  return (
    <div
      ref={containerRef}
      className={`pq-living-map ${transitionState !== 'idle' ? `is-${transitionState}` : ''} ${emphasizedId ? 'has-focus' : ''
        } ${previewWorldId ? 'has-preview' : ''}`}
      data-universe-map="ready"
      data-reveal-progress={revealProgress.toFixed(2)}
      style={{ opacity: mapExitFade }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Unified Animated Sunlit Ocean 2D Canvas */}
      <canvas ref={canvasRef} className="pq-living-map-canvas" aria-hidden="true" />
      <div className="pq-living-map-rim" aria-hidden="true" />

      {/* Unified Phase 01 Opening Headline (dissolves smoothly into map chrome — zero hard cut!) */}
      {openingTextOpacity > 0.02 ? (
        <div
          className="pq-opening-overlay"
          style={{
            opacity: openingTextOpacity,
            transform: `translate3d(0, ${openingTextY.toFixed(1)}px, 0)`,
          }}
          aria-hidden={openingTextOpacity < 0.2}
        >
          <span className="pq-opening-eyebrow">{ui.openingEyebrow}</span>
          <h2 className="pq-opening-title">
            {ui.openingTitle.split('\n').map((line, i) => (
              <React.Fragment key={line}>
                {i > 0 ? <br /> : null}
                {line}
              </React.Fragment>
            ))}
          </h2>
          <p className="pq-opening-lead">{ui.openingLead}</p>
        </div>
      ) : null}

      {/* Balanced 3-Column Non-Overlapping Desktop Grid */}
      <div className="pq-map-grid" style={{ opacity: mapChromeOpacity }}>
        {/* LEFT RAIL: Title + Concise Onboarding + Real An Thoi Magnified Inset Lens */}
        <aside className="pq-map-left-rail">
          <div className="pq-map-heading">
            <span className="pq-map-eyebrow">{ui.eyebrow}</span>
            <h2 className="pq-map-title">{ui.title}</h2>
            <p className="pq-map-lead">{ui.lead}</p>
            <div className="pq-map-meta-row">
              <span className="pq-map-visited-pill" aria-live="polite">
                <Compass size={13} aria-hidden="true" />
                <span>{ui.visitedCount(visitedIds.length, chapters.length || 8)}</span>
              </span>
            </div>
          </div>

          {/* Magnified Cartographer's Loupe for An Thoi Archipelago (100% real Wikimedia geometry!) */}
          <div className="pq-anthoi-inset">
            <div className="pq-anthoi-inset-head">
              <strong>{ui.insetTitle}</strong>
              <span>{ui.insetSub}</span>
            </div>
            <svg
              viewBox={insetViewBox}
              className="pq-anthoi-inset-svg"
              role="group"
              aria-label={ui.insetTitle}
            >
              <defs>
                <clipPath id="pqInsetClip">
                  <rect
                    x={AN_THOI_INSET_VIEWBOX.x}
                    y={AN_THOI_INSET_VIEWBOX.y}
                    width={AN_THOI_INSET_VIEWBOX.w}
                    height={AN_THOI_INSET_VIEWBOX.h}
                  />
                </clipPath>
              </defs>
              <g clipPath="url(#pqInsetClip)">
                {/* Subtle shallow coral shelf halo around southern archipelago */}
                <circle cx="182" cy="494" r="34" fill="rgba(101, 201, 195, 0.22)" pointerEvents="none" />
                <circle cx="182" cy="494" r="24" fill="rgba(101, 201, 195, 0.24)" pointerEvents="none" />
                {/* Southern tip of Phu Quoc main island cleanly clipped inside loupe */}
                {MAIN_ISLAND_POLYS.map((d, i) => (
                  <path
                    key={`inset-main-${i}`}
                    d={d}
                    fill="#255d4a"
                    stroke="rgba(245,229,191,0.45)"
                    strokeWidth="0.6"
                    pointerEvents="none"
                  />
                ))}
                {/* Routes */}
                {SEA_ROUTE_PATHS.map((d, idx) => (
                  <path key={`ir-${idx}`} d={d} className="pq-map-sea-arc" pointerEvents="none" />
                ))}
                <line
                  x1={CABLE_CAR_ROUTE.from.x}
                  y1={CABLE_CAR_ROUTE.from.y}
                  x2={CABLE_CAR_ROUTE.to.x}
                  y2={CABLE_CAR_ROUTE.to.y}
                  className="pq-map-cable-line"
                  pointerEvents="none"
                />
                {/* Unified 3-Islands shared boundary halo inside magnified loupe */}
                <ellipse
                  cx={THREE_ISLANDS_CLUSTER_BOX.cx}
                  cy={THREE_ISLANDS_CLUSTER_BOX.cy}
                  rx={THREE_ISLANDS_CLUSTER_BOX.rx}
                  ry={THREE_ISLANDS_CLUSTER_BOX.ry}
                  className={`pq-cluster-halo ${emphasizedId === 'cum-ba-dao' ? 'is-active' : ''} ${visitedIds.includes('cum-ba-dao') ? 'is-visited' : ''}`}
                  onMouseEnter={() => handleTargetHover('cum-ba-dao')}
                  onClick={(e) => handleTargetClick('cum-ba-dao', e)}
                />
                {/* Archipelago polygons */}
                {ARCHIPELAGO_POLYS.map((poly) => {
                  const isInteractive = Boolean(poly.worldId);
                  const isFocused = isInteractive && emphasizedId === poly.worldId;
                  const isVisited = isInteractive && visitedIds.includes(poly.worldId);
                  return (
                    <path
                      key={`in-poly-${poly.polyIdx}`}
                      d={poly.d}
                      className={`pq-map-island-poly ${isInteractive ? 'is-target' : ''} ${isFocused ? 'is-preview' : ''
                        } ${isVisited ? 'is-visited' : ''}`}
                      onMouseEnter={isInteractive ? () => handleTargetHover(poly.worldId) : undefined}
                      onClick={isInteractive ? (e) => handleTargetClick(poly.worldId, e) : undefined}
                    />
                  );
                })}
                {/* Large crystal-clear interactive targets inside the lens */}
                {southChapters.map((ch) => {
                  const a = WORLD_MAP_ANCHORS[ch.id];
                  const copy = ch.copy[locale] || ch.copy.ko;
                  const isFocused = emphasizedId === ch.id;
                  const isVisited = visitedIds.includes(ch.id);
                  return (
                    <g
                      key={`in-pin-${ch.id}`}
                      className={`pq-inset-pin ${isFocused ? 'is-focused' : ''} ${isVisited ? 'is-visited' : ''
                        }`}
                      role="button"
                      tabIndex={0}
                      aria-label={copy.name}
                      onMouseEnter={() => handleTargetHover(ch.id)}
                      onFocus={(e) => handleTargetHover(ch.id, e)}
                      onClick={(e) => handleTargetClick(ch.id, e)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onMarkInteracted?.();
                          onEnterWorld?.(ch.id);
                        }
                      }}
                    >
                      <circle cx={a.x} cy={a.y} r="7" fill="transparent" />
                      <circle
                        cx={a.x}
                        cy={a.y}
                        r="3.1"
                        className="pq-inset-dot"
                      />
                      <text
                        x={a.insetLabelX}
                        y={a.insetLabelY}
                        textAnchor={a.insetAlign}
                        className="pq-inset-label"
                      >
                        {ch.code} {copy.name}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </aside>

        {/* CENTER STAGE: Large Majestic Living Island Map (Real Wikimedia CC BY-SA 4.0) */}
        <div
          ref={stageRef}
          className="pq-map-center-stage"
          onClick={isMobileMap && previewWorldId ? () => onClearPreview?.() : undefined}
        >
          <div className="pq-map-camera" style={cameraStyle}>
            <svg
              ref={svgRef}
              className="pq-map-svg"
              viewBox={mainViewBox}
              role="img"
              aria-label={ui.title}
            >
              <defs>
                <linearGradient id="pqLandBase" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#357d60" />
                  <stop offset="46%" stopColor="#26634f" />
                  <stop offset="100%" stopColor="#1b463d" />
                </linearGradient>
                <radialGradient id="pqForestCanopy" cx="56%" cy="32%" r="48%">
                  <stop offset="0%" stopColor="#4f9e73" stopOpacity="0.46" />
                  <stop offset="65%" stopColor="#28664f" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#1b433b" stopOpacity="0" />
                </radialGradient>
                <clipPath id="pqMainIslandClip">
                  {MAIN_ISLAND_POLYS.map((d, idx) => (
                    <path key={`clip-${idx}`} d={d} />
                  ))}
                </clipPath>
                <filter id="pqLandShadow" x="-18%" y="-12%" width="136%" height="128%">
                  <feDropShadow dx="0" dy="10" stdDeviation="11" floodColor="#02111e" floodOpacity="0.58" />
                </filter>
              </defs>

              {/* Editorial graticule */}
              <g className="pq-map-graticule" aria-hidden="true">
                {[115, 225, 335, 445].map((y) => (
                  <line key={`lat-${y}`} x1="4" y1={y} x2="270" y2={y} />
                ))}
                {[78, 165, 240].map((x) => (
                  <line key={`lng-${x}`} x1={x} y1="30" x2={x} y2="536" />
                ))}
              </g>

              {/* Layered concentric shallow bathymetry shelves around coastline */}
              <g aria-hidden="true">
                {MAIN_ISLAND_POLYS.map((d, idx) => (
                  <React.Fragment key={`bath-${idx}`}>
                    <path d={d} fill="none" stroke="#188493" strokeWidth="26" strokeLinejoin="round" opacity="0.16" />
                    <path d={d} fill="none" stroke="#4cc2c0" strokeWidth="13" strokeLinejoin="round" opacity="0.22" />
                    <path d={d} fill="none" stroke="#9bece6" strokeWidth="4.5" strokeLinejoin="round" opacity="0.24" />
                  </React.Fragment>
                ))}
              </g>

              {/* Unified Main Island Terrain + Subtle Elevation Contours */}
              <g filter="url(#pqLandShadow)">
                <path d={NEARBY_NW_ISLET_POLY} className="pq-map-minor-land" />
                {MINOR_ISLETS.map((iso) => (
                  <path key={`minor-${iso.polyIdx}`} d={iso.d} className="pq-map-minor-land" />
                ))}
                {MAIN_ISLAND_POLYS.map((d, idx) => (
                  <path key={`main-${idx}`} d={d} fill="url(#pqLandBase)" />
                ))}

                {/* Interior shaded relief, canopy & region zones strictly clipped inside real coastline */}
                <g clipPath="url(#pqMainIslandClip)">
                  <rect x="0" y="30" width="260" height="420" fill="url(#pqForestCanopy)" />
                  {/* Subtle topographic ridge contours inspired by Ham Ninh & National Park mountains */}
                  <ellipse cx="186" cy="148" rx="34" ry="74" fill="none" stroke="rgba(245, 239, 225, 0.14)" strokeWidth="1" />
                  <ellipse cx="184" cy="152" rx="19" ry="44" fill="none" stroke="rgba(245, 239, 225, 0.16)" strokeWidth="0.9" />
                  <ellipse cx="192" cy="274" rx="22" ry="52" fill="none" stroke="rgba(245, 239, 225, 0.12)" strokeWidth="0.9" />

                  {mainChapters.map((ch) => {
                    const anchor = WORLD_MAP_ANCHORS[ch.id];
                    if (!anchor?.zoneRect) return null;
                    const isFocused = emphasizedId === ch.id;
                    const isVisited = visitedIds.includes(ch.id);
                    return (
                      <rect
                        key={`zone-${ch.id}`}
                        x={anchor.zoneRect.x}
                        y={anchor.zoneRect.y}
                        width={anchor.zoneRect.w}
                        height={anchor.zoneRect.h}
                        className={`pq-map-region-zone ${isFocused ? 'is-preview' : ''} ${isVisited ? 'is-visited' : ''
                          }`}
                        fill={anchor.accent}
                        onMouseEnter={() => handleTargetHover(ch.id)}
                        onClick={(e) => handleTargetClick(ch.id, e)}
                      />
                    );
                  })}
                </g>

                {/* Crisp champagne coastal contour */}
                {MAIN_ISLAND_POLYS.map((d, idx) => (
                  <path
                    key={`coast-${idx}`}
                    d={d}
                    fill="none"
                    stroke="rgba(248, 232, 198, 0.62)"
                    strokeWidth="1.25"
                    pointerEvents="none"
                  />
                ))}
              </g>

              {/* Dashed sea routes + An Thoi -> Hon Thom cable car line */}
              <g className="pq-map-routes" aria-hidden="true">
                {SEA_ROUTE_PATHS.map((d, idx) => (
                  <path key={`route-${idx}`} d={d} className="pq-map-sea-arc" />
                ))}
                <line
                  x1={CABLE_CAR_ROUTE.from.x}
                  y1={CABLE_CAR_ROUTE.from.y}
                  x2={CABLE_CAR_ROUTE.to.x}
                  y2={CABLE_CAR_ROUTE.to.y}
                  className="pq-map-cable-line"
                />
              </g>

              {/* Southern An Thoi Highlight Ring hinting at the Inset Loupe */}
              <rect
                x="152"
                y="428"
                width="64"
                height="104"
                rx="14"
                className="pq-inset-callout-box"
                pointerEvents="none"
                aria-hidden="true"
              />

              {/* Unified 3-Islands shared boundary halo on main map */}
              <ellipse
                cx={THREE_ISLANDS_CLUSTER_BOX.cx}
                cy={THREE_ISLANDS_CLUSTER_BOX.cy}
                rx={THREE_ISLANDS_CLUSTER_BOX.rx}
                ry={THREE_ISLANDS_CLUSTER_BOX.ry}
                className={`pq-cluster-halo ${emphasizedId === 'cum-ba-dao' ? 'is-active' : ''} ${visitedIds.includes('cum-ba-dao') ? 'is-visited' : ''}`}
                onMouseEnter={() => handleTargetHover('cum-ba-dao')}
                onClick={(e) => handleTargetClick('cum-ba-dao', e)}
              />

              {/* An Thoi Archipelago Polygons */}
              <g className="pq-map-archipelago">
                {ARCHIPELAGO_POLYS.map((poly) => {
                  const isInteractive = Boolean(poly.worldId);
                  const isFocused = isInteractive && emphasizedId === poly.worldId;
                  const isVisited = isInteractive && visitedIds.includes(poly.worldId);
                  return (
                    <path
                      key={`arch-${poly.polyIdx}`}
                      d={poly.d}
                      className={`pq-map-island-poly ${isInteractive ? 'is-target' : ''} ${isFocused ? 'is-preview' : ''
                        } ${isVisited ? 'is-visited' : ''}`}
                      onMouseEnter={isInteractive ? () => handleTargetHover(poly.worldId) : undefined}
                      onClick={isInteractive ? (e) => handleTargetClick(poly.worldId, e) : undefined}
                    />
                  );
                })}
              </g>

              {/* Rich Sequential Destination Markers (01–04 main island + subtle dots for 05–08 linked to loupe!) */}
              <g className="pq-map-beacons">
                {chapters.map((ch, idx) => {
                  const anchor = WORLD_MAP_ANCHORS[ch.id];
                  if (!anchor) return null;
                  const copy = ch.copy[locale] || ch.copy.ko;
                  const isFocused = emphasizedId === ch.id;
                  const isVisited = visitedIds.includes(ch.id);
                  const isIsland = anchor.group === 'southern-island';
                  const beaconReveal = reducedMotion
                    ? 1
                    : smoothstep(0.32 + idx * 0.025, 0.44 + idx * 0.025, revealProgress);

                  // PQ04-14 (WEB-PQ-MOBILE-05): Guaranteed >= 44×44 CSS px transparent SVG hit-area
                  // with ZERO overlap between 05 Hòn Thơm (extends upward-left) & 06 Cụm 3 đảo (downward-right).
                  const hitRect =
                    ch.id === 'hon-thom'
                      ? { x: anchor.x - 104, y: anchor.y - 44, width: 120, height: 56 }
                      : ch.id === 'cum-ba-dao'
                        ? { x: anchor.x - 14, y: anchor.y - 12, width: 122, height: 56 }
                        : anchor.labelAlign === 'end'
                          ? { x: anchor.labelX - 118, y: anchor.y - 28, width: 142 + Math.abs(anchor.x - anchor.labelX), height: 56 }
                          : { x: anchor.x - 24, y: anchor.y - 28, width: 98 + Math.abs(anchor.labelX - anchor.x), height: 56 };

                  return (
                    <g
                      key={`beacon-${ch.id}`}
                      data-world-id={ch.id}
                      className={`pq-map-beacon ${isFocused ? 'is-preview' : ''} ${isVisited ? 'is-visited' : ''
                        } ${isIsland ? 'is-island' : ''}`}
                      style={{ opacity: beaconReveal }}
                      tabIndex={0}
                      role="button"
                      aria-label={`${copy.name}${isVisited ? ` (${ui.visitedBadge})` : ''}`}
                      onMouseEnter={() => handleTargetHover(ch.id)}
                      onFocus={(e) => handleTargetHover(ch.id, e)}
                      onClick={(e) => handleTargetClick(ch.id, e)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onMarkInteracted?.();
                          onEnterWorld?.(ch.id);
                        }
                      }}
                    >
                      <rect
                        className="pq-map-hit-area"
                        x={hitRect.x}
                        y={hitRect.y}
                        width={hitRect.width}
                        height={hitRect.height}
                        rx="12"
                        fill="transparent"
                      />
                      {!isIsland ? (
                        <line
                          x1={anchor.x}
                          y1={anchor.y}
                          x2={anchor.labelX}
                          y2={anchor.labelY}
                          className="pq-map-leader"
                        />
                      ) : null}
                      <circle
                        cx={anchor.x}
                        cy={anchor.y}
                        r={isIsland ? 5.6 : 9}
                        className="pq-map-beacon-pulse"
                        style={{ stroke: isVisited || isFocused ? '#e7ad68' : '#7ef0e8' }}
                      />
                      <circle cx={anchor.x} cy={anchor.y} r={isIsland ? 9 : 16} fill="transparent" />
                      <circle
                        cx={anchor.x}
                        cy={anchor.y}
                        r={isIsland ? 3.2 : 6.2}
                        className="pq-map-beacon-dot"
                        style={{
                          fill: isVisited || isFocused ? '#e7ad68' : '#08253a',
                          stroke: isVisited || isFocused ? '#fff8e8' : '#8ef2ea',
                        }}
                      />
                      {!isIsland ? (
                        <>
                          <text
                            x={anchor.x}
                            y={anchor.y + 2.4}
                            textAnchor="middle"
                            className="pq-map-pin-code"
                            style={{ fill: isVisited || isFocused ? '#091b2b' : '#f5efe1' }}
                          >
                            {ch.code}
                          </text>
                          <text
                            x={anchor.labelX + (anchor.labelAlign === 'end' ? -4 : 4)}
                            y={anchor.labelY + 3.2}
                            textAnchor={anchor.labelAlign}
                            className="pq-map-label"
                          >
                            {copy.name}
                          </text>
                        </>
                      ) : (
                        <g className="pq-map-island-callout">
                          <line
                            x1={anchor.x}
                            y1={anchor.y}
                            x2={anchor.x + (ch.id === 'hon-thom' ? -22 : 22)}
                            y2={anchor.y + (ch.id === 'hon-thom' ? -6 : 6)}
                            stroke="#e7ad68"
                            strokeWidth="0.9"
                            strokeOpacity="0.88"
                          />
                          <text
                            x={anchor.x + (ch.id === 'hon-thom' ? -25 : 25)}
                            y={anchor.y + (ch.id === 'hon-thom' ? -3 : 9)}
                            textAnchor={ch.id === 'hon-thom' ? 'end' : 'start'}
                            className="pq-map-label pq-map-label--island"
                          >
                            {ch.code} {copy.name}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* PQ07-03 + PQ08-03: Crisp collision-free HTML pins & geo leader lines strictly on Mobile <= 767px */}
          {isMobileMap && htmlPins.length > 0 && transitionState === 'idle' && mapChromeOpacity > 0.2 ? (
            <div className="pq-map-html-overlay" aria-label={ui.title}>
              <svg className="pq-map-leader-svg" aria-hidden="true">
                {htmlPins.map((pin) => {
                  const isFocused = emphasizedId === pin.id;
                  const isVisited = visitedIds.includes(pin.id);
                  return (
                    <g key={`leader-${pin.id}`}>
                      <line
                        x1={pin.ax}
                        y1={pin.ay}
                        x2={pin.x}
                        y2={pin.y}
                        stroke={isFocused || isVisited ? '#e7ad68' : 'rgba(142,242,234,0.72)'}
                        strokeWidth={isFocused ? 1.5 : 1}
                        strokeDasharray={Math.hypot(pin.x - pin.ax, pin.y - pin.ay) > 10 ? '2.5 2' : 'none'}
                      />
                      <circle
                        cx={pin.ax}
                        cy={pin.ay}
                        r={isFocused ? 3.5 : 2.5}
                        fill={isFocused || isVisited ? '#e7ad68' : '#8ef2ea'}
                      />
                    </g>
                  );
                })}
              </svg>
              {htmlPins.map((pin) => {
                const isFocused = emphasizedId === pin.id;
                const isVisited = visitedIds.includes(pin.id);
                return (
                  <div
                    key={`html-pin-${pin.id}`}
                    data-world-id={pin.id}
                    className={`pq-map-html-pin is-align-${pin.align}${isFocused ? ' is-preview' : ''}${isVisited ? ' is-visited' : ''}${pin.isIsland ? ' is-island' : ''}`}
                    style={{
                      left: `${pin.x}px`,
                      top: `${pin.y}px`,
                      opacity: mapChromeOpacity,
                    }}
                  >
                    <button
                      type="button"
                      className="pq-map-html-btn"
                      aria-label={`${pin.label}${isVisited ? ` (${ui.visitedBadge})` : ''}`}
                      onClick={(e) => handleTargetClick(pin.id, e)}
                    >
                      <span className="pq-map-html-btn-inner">
                        <span className="pq-map-html-dot" aria-hidden="true">{pin.code}</span>
                        <span className="pq-map-html-label">{pin.label}</span>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          ) : null}

          {/* Subtle Compact Onboarding Hint Pill right under map (stops on first interaction!) */}
          {onboardingActive ? (
            <div className="pq-onboarding-pill" aria-live="polite">
              <Sparkles size={14} aria-hidden="true" />
              <span>{ui.onboardingHint}</span>
            </div>
          ) : null}

          {/* Zoom Controls tucked neatly next to map edge */}
          <div className="pq-map-zoom-controls" aria-label="Map zoom controls">
            <button type="button" onClick={() => handleZoomStep(0.35)} aria-label={ui.zoomIn}>
              <Plus size={15} />
            </button>
            <button type="button" onClick={() => handleZoomStep(-0.35)} aria-label={ui.zoomOut} disabled={zoom <= 1.01}>
              <Minus size={15} />
            </button>
            <button type="button" onClick={handleResetZoom} aria-label={ui.resetView} disabled={zoom <= 1.01}>
              <RotateCcw size={13} />
            </button>
          </div>
        </div>

        {/* RIGHT RAIL: Dedicated Photographic Preview Panel (NEVER overlaps the map!) + Exit CTA */}
        <aside className="pq-map-right-rail">
          {previewChapter && previewCopy ? (
            <div className="pq-map-preview-panel" aria-live="polite">
              <button
                type="button"
                className="pq-map-preview-close"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onClearPreview?.();
                }}
                aria-label={ui.closePreview}
              >
                <X size={15} />
              </button>
              <div className="pq-map-preview-media">
                {previewImgProps ? (
                  <img
                    src={previewImgProps.src}
                    srcSet={previewImgProps.srcSet}
                    sizes={previewImgProps.sizes}
                    alt={previewCopy.name}
                    loading="eager"
                    decoding="async"
                    style={{ objectPosition: previewMedia?.defaultPosition || '50% 50%' }}
                  />
                ) : null}
                <span className="pq-map-preview-code">
                  {previewChapter.code} · {previewChapter.group === 'southern-island' ? ui.islandTag : ui.mainTag}
                </span>
              </div>
              <div className="pq-map-preview-body">
                <div className="pq-map-preview-head">
                  <h3>{previewCopy.name}</h3>
                  {visitedIds.includes(previewChapter.id) ? (
                    <span className="pq-map-preview-visited">
                      <Check size={11} aria-hidden="true" />
                      {ui.visitedBadge}
                    </span>
                  ) : null}
                </div>
                <p className="pq-map-preview-sub">{previewCopy.subtitle}</p>
                <p className="pq-map-preview-text">{previewCopy.intro}</p>
                <button
                  type="button"
                  className="pq-map-enter-btn"
                  onClick={() => onEnterWorld?.(previewChapter.id)}
                >
                  <Sparkles size={15} aria-hidden="true" />
                  <span>{ui.exploreBtn}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="pq-map-preview-empty">
              <Compass size={22} className="pq-empty-icon" aria-hidden="true" />
              <h3>{ui.previewEmptyTitle}</h3>
              <p>{ui.previewEmptyBody}</p>
            </div>
          )}

          {/* Clear Secondary Exit Flow (never forces exploring all 8 worlds!) */}
          <button
            type="button"
            className="pq-map-gateway-btn"
            onClick={onExitToGateway}
          >
            <span>{ui.gatewayBtn}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </aside>
      </div>

      {/* Zero-Clip Bottom Destination Navigator (desktop pills + mobile 6-region sheet trigger!) */}
      <nav className="pq-map-dock" style={{ opacity: mapChromeOpacity }} aria-label={ui.title}>
        <button
          type="button"
          className="pq-map-grid-trigger"
          onClick={() => {
            onMarkInteracted?.();
            setRegionSheetOpen(true);
          }}
          aria-expanded={regionSheetOpen}
        >
          <Compass size={15} aria-hidden="true" />
          <span>{locale === 'ko' ? `6개 권역 전체 보기 (${visitedIds.length}/${chapters.length || 6})` : `Xem tất cả 6 khu vực (${visitedIds.length}/${chapters.length || 6})`}</span>
        </button>
        <div className="pq-map-dock-row">
          {chapters.map((ch, idx) => {
            const copy = ch.copy[locale] || ch.copy.ko;
            const isActive = emphasizedId === ch.id;
            const isVisited = visitedIds.includes(ch.id);
            const isIsland = ch.group === 'southern-island';
            const pillReveal = reducedMotion
              ? 1
              : smoothstep(0.30 + idx * 0.022, 0.44 + idx * 0.022, revealProgress);
            return (
              <button
                key={ch.id}
                type="button"
                className={`pq-map-dock-pill ${isIsland ? 'is-island' : ''} ${isActive ? 'is-active' : ''
                  } ${isVisited ? 'is-visited' : ''}`}
                style={{ opacity: pillReveal, transform: reducedMotion ? undefined : `translate3d(0, ${((1 - pillReveal) * 10).toFixed(1)}px, 0)` }}
                onMouseEnter={() => handleTargetHover(ch.id)}
                onFocus={(e) => handleTargetHover(ch.id, e)}
                onClick={(e) => handleTargetClick(ch.id, e)}
              >
                <span className="pq-pill-code">{ch.code}</span>
                <span className="pq-pill-name">{copy.name}</span>
                {isVisited ? <Check size={11} className="pq-pill-check" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Clean CC BY-SA 4.0 coastline attribution */}
      <a
        href={PHU_QUOC_MAP_ATTRIBUTION.url}
        target="_blank"
        rel="noopener noreferrer"
        className="pq-map-attribution"
        style={{ opacity: mapChromeOpacity }}
      >
        {PHU_QUOC_MAP_ATTRIBUTION[locale] || PHU_QUOC_MAP_ATTRIBUTION.ko}
      </a>

      {/* Mobile 2x3 Visual Grid Sheet showing ALL 6 regions cleanly without crowding */}
      {regionSheetOpen ? (
        <div
          className="pq-region-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={ui.title}
          onClick={() => setRegionSheetOpen(false)}
        >
          <div className="pq-region-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="pq-region-sheet-head">
              <strong>{locale === 'ko' ? '푸꾸옥 6개 세계 선택' : 'Chọn 1 trong 6 khu vực Phú Quốc'}</strong>
              <button
                type="button"
                className="pq-region-sheet-close"
                onClick={() => setRegionSheetOpen(false)}
                aria-label={ui.closePreview}
              >
                <X size={18} />
              </button>
            </div>
            <div className="pq-region-sheet-grid">
              {chapters.map((ch) => {
                const copy = ch.copy[locale] || ch.copy.ko;
                const m = getPhuQuocMedia(ch.heroMediaId);
                const visited = visitedIds.includes(ch.id);
                return (
                  <button
                    key={`sheet-${ch.id}`}
                    type="button"
                    className={`pq-region-card${visited ? ' is-visited' : ''}`}
                    onClick={() => {
                      setRegionSheetOpen(false);
                      onMarkInteracted?.();
                      onEnterWorld?.(ch.id);
                    }}
                  >
                    {m?.src ? <img src={m.src} alt={copy.name} loading="lazy" /> : null}
                    <div className="pq-region-card-copy">
                      <span>{ch.code}{visited ? ' · ✓' : ''}</span>
                      <strong>{copy.name}</strong>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default LivingIslandMap;
