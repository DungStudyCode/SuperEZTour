import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../../../../context/LanguageContext';
import { useTripBuilder } from '../../context/TripBuilderContext';
import { getResponsiveCinematicProfile } from '../../../../core/performance';
import { getLenis } from '../../../../utils/lenisManager';
import {
  buildCulinaryDishes,
  CULINARY_UI_COPY,
} from '../../data/culinary/da-nang.culinary';
import CinematicNavigationDock from '../NatureLandscapes/CinematicNavigationDock';
import { CULINARY_DOCK_ICONS } from './CulinaryIcons';
import CulinaryFeastScene from './CulinaryFeastScene';
import CulinaryFlavorsScene from './CulinaryFlavorsScene';
import CulinaryMagazineScene from './CulinaryMagazineScene';
import CulinaryQuickViewModal from './CulinaryQuickViewModal';
import './SignatureCulinaryJourney.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Super EZ Tour — WEB-UX-14 · Screen 06: The Taste of Da Nang
 * Luxury Culinary Editorial × Cinematic Food Photography
 *
 * Route anchor: /destinations/da-nang#culinary
 * Positioned strictly after Screen 05 (#attractions) and before Screen 07.
 *
 * Master Scroll Distribution (Desktop 460vh / Tablet 330vh / Mobile Natural Flow):
 *   - Pinned Stage (#culinary-stage, refreshPriority -7):
 *       00% -> 25% : Scene 01 — A Feast for the Senses (Overhead Banquet Table)
 *       25% -> 88% : Scene 02 — Signature Flavors (5 Recovered Dishes + Scroll Ingredient Discovery)
 *       88% -> 100%: Scene 03 Handoff into Warm Ivory Magazine
 *   - Scene 03 (#culinary-magazine, refreshPriority -8): Natural Vertical Scroll (Zero Pin)
 *   - Section Dock Controller (refreshPriority -9): 3 Scenes + Skip
 */

const DESKTOP_PIN_VH = 460;
const TABLET_PIN_VH = 330;

const FEAST_END = 0.25;
const FLAVORS_START = 0.25;
const FLAVORS_END = 0.9;

const clamp01 = (v) => Math.max(0, Math.min(1, v));

function detectViewportMode(reducedMotion) {
  if (typeof window === 'undefined') return 'desktop';
  // WEB-PERF-08: ONLY prefers-reduced-motion enters flow; mobile & tablet run full responsive pinned Culinary Journey
  if (reducedMotion) return 'flow';
  if (window.innerWidth <= 1024 || window.innerHeight <= 520) return 'tablet';
  return 'desktop';
}

export default function SignatureCulinaryJourney({ culinaryData }) {
  const { language, isKorean } = useLanguage();
  const lang = language === 'vi' ? 'vi' : 'ko';
  const ui = CULINARY_UI_COPY[lang] || CULINARY_UI_COPY.ko;
  const { tripState, toggleCulinary } = useTripBuilder();

  const dishes = useMemo(
    () => buildCulinaryDishes(culinaryData, isKorean),
    [culinaryData, isKorean]
  );

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [viewportMode, setViewportMode] = useState(() =>
    detectViewportMode(reducedMotion)
  );
  const [activeDishIdx, setActiveDishIdx] = useState(0);
  const [activeDockScene, setActiveDockScene] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [quickViewState, setQuickViewState] = useState(null); // { dishId, originRect }

  const sectionRef = useRef(null);
  const pinStageRef = useRef(null);
  const feastWrapRef = useRef(null);
  const flavorsWrapRef = useRef(null);
  const feastRef = useRef(null);
  const flavorsRef = useRef(null);
  const dockRef = useRef(null);

  const pinTriggerRef = useRef(null);
  const magTriggerRef = useRef(null);
  const sectionTriggerRef = useRef(null);

  const activeDishRef = useRef(0);
  const activeDockRef = useRef(0);
  const isSectionActiveRef = useRef(false);
  const isDirectJumpingRef = useRef(false);
  const quickViewOpenRef = useRef(false);
  const progressRef = useRef({ seg0: 0, seg1: 0, seg2: 0 });

  // Resolve active Quick View dish dynamically by ID so KO <-> VI switching updates copy without closing!
  const activeQuickViewDish = useMemo(() => {
    if (!quickViewState?.dishId) return null;
    return dishes.find((d) => d.id === quickViewState.dishId) || null;
  }, [dishes, quickViewState?.dishId]);

  useEffect(() => {
    quickViewOpenRef.current = Boolean(activeQuickViewDish);
    if (activeQuickViewDish) {
      dockRef.current?.setVisible(false);
    } else if (isSectionActiveRef.current) {
      dockRef.current?.setVisible(progressRef.current.seg2 < 0.96);
    }
  }, [activeQuickViewDish]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      const reduced = mq.matches;
      setReducedMotion(reduced);
      setViewportMode(detectViewportMode(reduced));
    };
    const onResize = () => setViewportMode(detectViewportMode(mq.matches));
    mq.addEventListener?.('change', sync);
    window.addEventListener('resize', onResize);
    return () => {
      mq.removeEventListener?.('change', sync);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Refresh ScrollTrigger measurements when Magazine filter changes height
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(raf);
  }, [activeCategory]);

  // Master ScrollTrigger orchestration (Scene 01 + Scene 02 pinned; Scene 03 natural scroll)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const pinEl = pinStageRef.current;
    const magEl = sectionEl?.querySelector('#culinary-magazine');
    if (!sectionEl || !pinEl || !magEl || dishes.length === 0) return undefined;

    const totalDishes = dishes.length;
    const isPinnedMode =
      viewportMode === 'desktop' || viewportMode === 'tablet';

    const updateDockVisibility = () => {
      if (quickViewOpenRef.current) {
        dockRef.current?.setVisible(false);
        return;
      }
      dockRef.current?.setVisible(
        isSectionActiveRef.current && progressRef.current.seg2 < 0.96
      );
    };

    const syncDock = (sceneIdx, seg0, seg1, seg2) => {
      progressRef.current = { seg0, seg1, seg2 };
      if (activeDockRef.current !== sceneIdx) {
        activeDockRef.current = sceneIdx;
        setActiveDockScene(sceneIdx);
      }
      dockRef.current?.setSegmentProgress([seg0, seg1, seg2]);
      updateDockVisibility();
    };

    const applyPinnedLayers = (p) => {
      const feastWrap = feastWrapRef.current;
      const flavorsWrap = flavorsWrapRef.current;

      if (p < FEAST_END) {
        const feastP = clamp01(p / FEAST_END);
        const crossOut = clamp01((feastP - 0.84) / 0.16);
        if (feastWrap) {
          feastWrap.style.opacity = (1 - crossOut).toFixed(4);
          feastWrap.style.pointerEvents = crossOut < 0.5 ? 'auto' : 'none';
          feastWrap.style.zIndex = '4';
        }
        if (flavorsWrap) {
          flavorsWrap.style.opacity = crossOut.toFixed(4);
          flavorsWrap.style.pointerEvents = crossOut >= 0.5 ? 'auto' : 'none';
          flavorsWrap.style.zIndex = '3';
        }
        feastRef.current?.applyProgress(feastP);
        if (crossOut > 0.02) {
          flavorsRef.current?.applyProgress({ activeIdx: 0, localP: 0.25 });
        }
        syncDock(0, feastP, 0, 0);
        return;
      }

      // Scene 02 — Signature Flavors (25% -> 90%) + Smooth Handoff (90% -> 100%)
      if (feastWrap) {
        feastWrap.style.opacity = '0';
        feastWrap.style.pointerEvents = 'none';
        feastWrap.style.zIndex = '1';
      }
      if (flavorsWrap) {
        flavorsWrap.style.opacity = '1';
        flavorsWrap.style.pointerEvents = 'auto';
        flavorsWrap.style.zIndex = '4';
      }

      const flavorNorm = clamp01((p - FLAVORS_START) / (FLAVORS_END - FLAVORS_START));
      const rawFloat = flavorNorm * totalDishes;
      const idx = Math.min(totalDishes - 1, Math.floor(rawFloat));
      const localP =
        idx === totalDishes - 1 && flavorNorm >= 0.999
          ? 0.72
          : rawFloat - idx;

      if (activeDishRef.current !== idx) {
        activeDishRef.current = idx;
        setActiveDishIdx(idx);
      }
      flavorsRef.current?.applyProgress({ activeIdx: idx, localP });
      syncDock(1, 1, flavorNorm, 0);
    };

    const ctx = gsap.context(() => {
      if (isPinnedMode) {
        // Initialize Scene 01 cleanly at rest
        applyPinnedLayers(0.02);

        pinTriggerRef.current = ScrollTrigger.create({
          trigger: pinEl,
          start: 'top top',
          end: () =>
            `+=${Math.round(
              (window.innerHeight *
                getResponsiveCinematicProfile().scalePinVh(DESKTOP_PIN_VH, 260)) /
                100
            )}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: -7,
          onUpdate: (self) => {
            if (isDirectJumpingRef.current) return;
            applyPinnedLayers(clamp01(self.progress));
          },
        });
      } else {
        // Flow / Reduced-Motion mode: natural vertical progression without long pins
        if (feastWrapRef.current) {
          feastWrapRef.current.style.opacity = '1';
          feastWrapRef.current.style.pointerEvents = 'auto';
        }
        if (flavorsWrapRef.current) {
          flavorsWrapRef.current.style.opacity = '1';
          flavorsWrapRef.current.style.pointerEvents = 'auto';
        }
        feastRef.current?.applyProgress(0.65);

        pinTriggerRef.current = ScrollTrigger.create({
          trigger: pinEl,
          start: 'top 65%',
          end: 'bottom 45%',
          refreshPriority: -7,
          onUpdate: (self) => {
            const p = clamp01(self.progress);
            if (p < 0.45) syncDock(0, p / 0.45, 0, 0);
            else syncDock(1, 1, (p - 0.45) / 0.55, 0);
          },
        });
      }

      // Scene 03 — Discover Every Flavor (Natural Scroll)
      magTriggerRef.current = ScrollTrigger.create({
        trigger: magEl,
        start: 'top 65%',
        end: 'bottom 80%',
        refreshPriority: -8,
        onUpdate: (self) => {
          const p = clamp01(self.progress);
          if (self.isActive || p > 0.01) {
            syncDock(2, 1, 1, p);
          }
        },
        onLeaveBack: () => {
          syncDock(1, 1, 1, 0);
        },
      });

      // Overall section Dock visibility (refreshPriority -9 so it ALWAYS measures AFTER pinSpacing!)
      sectionTriggerRef.current = ScrollTrigger.create({
        trigger: sectionEl,
        start: isPinnedMode ? 'top 8%' : 'top 62%',
        end: 'bottom 24%',
        refreshPriority: -9,
        onEnter: () => {
          isSectionActiveRef.current = true;
          updateDockVisibility();
        },
        onEnterBack: () => {
          isSectionActiveRef.current = true;
          updateDockVisibility();
        },
        onLeave: () => {
          isSectionActiveRef.current = false;
          dockRef.current?.setVisible(false);
        },
        onLeaveBack: () => {
          isSectionActiveRef.current = false;
          dockRef.current?.setVisible(false);
        },
      });
    }, sectionEl);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 500);

    return () => {
      window.clearTimeout(refreshTimer);
      pinTriggerRef.current = null;
      magTriggerRef.current = null;
      sectionTriggerRef.current = null;
      ctx.revert();
    };
  }, [viewportMode, dishes.length]);

  // Direct Dish Select (from Scene 01 Feast plate OR Scene 02 Thumbnail strip)
  const handleSelectDish = useCallback(
    (idx) => {
      const clamped = Math.max(0, Math.min(dishes.length - 1, idx));
      activeDishRef.current = clamped;
      setActiveDishIdx(clamped);

      const st = pinTriggerRef.current;
      const isPinned = viewportMode === 'desktop' || viewportMode === 'tablet';

      if (isPinned && st) {
        const flavorSpan = FLAVORS_END - FLAVORS_START;
        const targetProgress =
          FLAVORS_START + ((clamped + 0.58) / dishes.length) * flavorSpan;
        const targetY = Math.round(st.start + (st.end - st.start) * targetProgress);

        isDirectJumpingRef.current = true;
        isSectionActiveRef.current = true;

        if (feastWrapRef.current) {
          feastWrapRef.current.style.opacity = '0';
          feastWrapRef.current.style.pointerEvents = 'none';
          feastWrapRef.current.style.zIndex = '1';
        }
        if (flavorsWrapRef.current) {
          flavorsWrapRef.current.style.opacity = '1';
          flavorsWrapRef.current.style.pointerEvents = 'auto';
          flavorsWrapRef.current.style.zIndex = '4';
        }

        flavorsRef.current?.applyProgress({ activeIdx: clamped, localP: 0.58 });
        activeDockRef.current = 1;
        setActiveDockScene(1);
        dockRef.current?.setSegmentProgress([
          1,
          (clamped + 0.58) / dishes.length,
          0,
        ]);
        if (!quickViewOpenRef.current) {
          dockRef.current?.setVisible(true);
        }

        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(targetY, { immediate: true });
        }
        window.scrollTo({ top: targetY, behavior: 'auto' });
        ScrollTrigger.update();

        window.requestAnimationFrame(() => {
          ScrollTrigger.update();
          window.requestAnimationFrame(() => {
            isDirectJumpingRef.current = false;
          });
        });
      } else {
        const flavorsEl = flavorsWrapRef.current;
        if (flavorsEl) {
          const y = flavorsEl.getBoundingClientRect().top + window.scrollY - 64;
          window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
      }
    },
    [dishes.length, viewportMode, reducedMotion]
  );

  const scrollSmoothToY = useCallback(
    (targetY) => {
      const safeY = Math.max(0, Math.round(targetY));
      const lenis = getLenis();
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(safeY, {
          duration: reducedMotion ? 0 : 1.0,
          immediate: reducedMotion,
        });
      } else {
        window.scrollTo({
          top: safeY,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [reducedMotion]
  );

  const handleDockSelect = useCallback(
    (sceneIdx) => {
      const st = pinTriggerRef.current;
      const isPinned = viewportMode === 'desktop' || viewportMode === 'tablet';

      if (sceneIdx === 0) {
        if (isPinned && st) {
          scrollSmoothToY(st.start + (st.end - st.start) * 0.16);
        } else if (sectionRef.current) {
          scrollSmoothToY(sectionRef.current.getBoundingClientRect().top + window.scrollY);
        }
        return;
      }

      if (sceneIdx === 1) {
        handleSelectDish(activeDishRef.current);
        return;
      }

      const magEl = sectionRef.current?.querySelector('#culinary-magazine');
      if (magEl) {
        scrollSmoothToY(magEl.getBoundingClientRect().top + window.scrollY - 64);
      }
    },
    [viewportMode, scrollSmoothToY, handleSelectDish]
  );

  const handleSkip = useCallback(() => {
    const nextEl =
      document.getElementById('discovery-itinerary-bridge') ||
      document.getElementById('final-cta');
    if (nextEl) {
      scrollSmoothToY(nextEl.getBoundingClientRect().top + window.scrollY);
    } else if (sectionRef.current) {
      scrollSmoothToY(
        sectionRef.current.getBoundingClientRect().bottom + window.scrollY + 8
      );
    }
  }, [scrollSmoothToY]);

  const dockItems = useMemo(() => {
    const p0 = dishes[0]?.coverMedia;
    const p1 = dishes[2]?.coverMedia || dishes[0]?.coverMedia;
    const p2 = dishes[4]?.coverMedia || dishes[0]?.coverMedia;
    return [
      {
        id: 'feast',
        label: ui.dockLabels[0],
        Icon: CULINARY_DOCK_ICONS[0],
        previewSrc: p0?.src,
        previewAlt: ui.dockLabels[0],
        previewPosition: p0?.defaultFocal || '50% 50%',
      },
      {
        id: 'flavors',
        label: ui.dockLabels[1],
        Icon: CULINARY_DOCK_ICONS[1],
        previewSrc: p1?.src,
        previewAlt: ui.dockLabels[1],
        previewPosition: p1?.defaultFocal || '50% 50%',
      },
      {
        id: 'magazine',
        label: ui.dockLabels[2],
        Icon: CULINARY_DOCK_ICONS[2],
        previewSrc: p2?.src,
        previewAlt: ui.dockLabels[2],
        previewPosition: p2?.defaultFocal || '50% 50%',
      },
    ];
  }, [dishes, ui.dockLabels]);

  if (dishes.length === 0) return null;

  return (
    <section
      id="culinary"
      ref={sectionRef}
      className={`cul-v1-root cul-v1-root--${viewportMode}`}
      aria-label={ui.sectionAria}
      data-screen="culinary-journey-v1"
    >
      {/* PINNED STAGE: Scene 01 (Feast 0..25%) + Scene 02 (Signature Flavors 25..90%) */}
      <div
        id="culinary-stage"
        ref={pinStageRef}
        className="cul-pin-stage"
      >
        <div ref={feastWrapRef} className="cul-layer cul-layer--feast">
          <CulinaryFeastScene
            ref={feastRef}
            dishes={dishes}
            culinaryData={culinaryData}
            language={lang}
            viewportMode={viewportMode}
            reducedMotion={reducedMotion}
            onSelectDish={handleSelectDish}
          />
        </div>

        <div ref={flavorsWrapRef} className="cul-layer cul-layer--flavors">
          <CulinaryFlavorsScene
            ref={flavorsRef}
            dishes={dishes}
            activeIndex={activeDishIdx}
            culinaryData={culinaryData}
            language={lang}
            viewportMode={viewportMode}
            reducedMotion={reducedMotion}
            selectedNames={tripState.culinaryPreferences}
            onToggleSaveDish={toggleCulinary}
            onSelectDish={handleSelectDish}
            onOpenQuickView={(dish, rect) =>
              setQuickViewState({ dishId: dish.id, originRect: rect || null })
            }
          />
        </div>
      </div>

      {/* SCENE 03 — DISCOVER EVERY FLAVOR (Warm Ivory Luxury Magazine · Natural Scroll) */}
      <CulinaryMagazineScene
        dishes={dishes}
        categories={culinaryData?.categories}
        culinaryData={culinaryData}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        language={lang}
        reducedMotion={reducedMotion}
        onOpenQuickView={(dish, rect) =>
          setQuickViewState({ dishId: dish.id, originRect: rect || null })
        }
      />

      {/* PREMIUM CINEMATIC NAVIGATION DOCK V2 (3 Scenes + Skip · Fixed across Screen 06) */}
      <CinematicNavigationDock
        ref={dockRef}
        variant="culinary-v1"
        items={dockItems}
        activeIndex={activeDockScene}
        onSelectItem={handleDockSelect}
        skipLabel={ui.skipLabel}
        skipAria={ui.skipAria}
        onSkip={handleSkip}
        navAriaLabel={ui.dockNavAria}
        viewportMode={viewportMode}
        fixedOnMobile={viewportMode === 'flow'}
      />

      {/* SHARED CULINARY QUICK VIEW + LIGHTBOX (Scene 02 & Scene 03) */}
      <CulinaryQuickViewModal
        dish={activeQuickViewDish}
        originRect={quickViewState?.originRect || null}
        allDishes={dishes}
        culinaryData={culinaryData}
        selectedNames={tripState.culinaryPreferences}
        onToggleSaveDish={toggleCulinary}
        language={lang}
        reducedMotion={reducedMotion}
        onClose={() => setQuickViewState(null)}
        onSelectDish={(nextDish) =>
          setQuickViewState((prev) => ({
            dishId: nextDish.id,
            originRect: prev?.originRect || null,
          }))
        }
      />
    </section>
  );
}
