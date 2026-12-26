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
import { getResponsiveCinematicProfile } from '../../../../core/performance';
import { getLenis } from '../../../../utils/lenisManager';
import {
  DA_NANG_ATTRACTIONS_UI,
  getFeaturedSpotlightAttractions,
  getPublishedAttractions,
  resolveAttractionMedia,
} from '../../data/attractions/da-nang.attractions';
import CinematicNavigationDock from '../NatureLandscapes/CinematicNavigationDock';
import { ATTRACTION_V3_DOCK_ICONS } from './IconicAttractionIcons';
import AttractionSpotlightScene from './AttractionSpotlightScene';
import AttractionCollectionScene from './AttractionCollectionScene';
import AttractionQuickViewModal from './AttractionQuickViewModal';
import './SignatureIconicAttractions.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Super EZ Tour — WEB-UX-13 V3 · Screen 05: Signature Attractions Explorer
 * PA3 — Cinematic Spotlight & Destination Collection + Shared Immersive Quick View
 *
 * Route anchor: /destinations/da-nang#attractions
 * Positioned strictly after Screen 04 (#nature) and before Screen 06 (#culinary).
 *
 * Architecture:
 *   - Scene 01 (#attractions-spotlight): Pinned scroll-driven 6-landmark showcase
 *     with 60% stationary reading/interaction hold per landmark + 6-thumbnail bar
 *     (direct click jumps cleanly without flashing intermediate landmarks).
 *   - Scene 02 (#attractions-collection): Warm Ivory luxury travel magazine using
 *     natural vertical scroll (zero pin), 6 category filters & Show More/Less.
 *   - Shared Immersive Quick View: Used identically by Scene 01 & Scene 02, preserving
 *     exact background scrollY, active category, spotlight & language state.
 *   - Dock V2: Reuses CinematicNavigationDock (2 scenes + Skip to #culinary).
 */

const DESKTOP_SPOTLIGHT_SCROLL_VH = 540;
const TABLET_SPOTLIGHT_SCROLL_VH = 390;

function detectViewportMode(reducedMotion) {
  if (typeof window === 'undefined') return 'desktop';
  // WEB-PERF-08: ONLY prefers-reduced-motion enters flow; mobile & tablet run full responsive pinned Spotlight
  if (reducedMotion) return 'flow';
  if (window.innerWidth <= 1024 || window.innerHeight <= 520) return 'tablet';
  return 'desktop';
}

export default function SignatureIconicAttractions() {
  const { language } = useLanguage();
  const lang = language === 'vi' ? 'vi' : 'ko';
  const ui = DA_NANG_ATTRACTIONS_UI[lang] || DA_NANG_ATTRACTIONS_UI.ko;

  const publishedAttractions = useMemo(() => getPublishedAttractions(), []);
  const spotlights = useMemo(() => getFeaturedSpotlightAttractions(), []);

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [viewportMode, setViewportMode] = useState(() =>
    detectViewportMode(reducedMotion)
  );
  const [activeSpotlightIdx, setActiveSpotlightIdx] = useState(0);
  const [activeDockScene, setActiveDockScene] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const [quickViewState, setQuickViewState] = useState(null); // { attraction, originRect }

  const sectionRef = useRef(null);
  const spotlightPinRef = useRef(null);
  const spotlightSceneRef = useRef(null);
  const dockRef = useRef(null);

  const spotlightTriggerRef = useRef(null);
  const collectionTriggerRef = useRef(null);
  const sectionTriggerRef = useRef(null);

  const activeSpotlightRef = useRef(0);
  const activeDockRef = useRef(0);
  const isSectionActiveRef = useRef(false);
  const isDirectJumpingRef = useRef(false);
  const quickViewOpenRef = useRef(false);
  const progressRef = useRef({ seg0: 0, seg1: 0 });

  useEffect(() => {
    quickViewOpenRef.current = Boolean(quickViewState);
    if (quickViewState) {
      dockRef.current?.setVisible(false);
    } else if (isSectionActiveRef.current) {
      dockRef.current?.setVisible(progressRef.current.seg1 < 0.96);
    }
  }, [quickViewState]);

  // Watch prefers-reduced-motion + responsive breakpoint cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      const reduced = mq.matches;
      setReducedMotion(reduced);
      setViewportMode(detectViewportMode(reduced));
    };
    const handleResize = () => {
      setViewportMode(detectViewportMode(mq.matches));
    };
    mq.addEventListener?.('change', syncMotion);
    window.addEventListener('resize', handleResize);
    return () => {
      mq.removeEventListener?.('change', syncMotion);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Refresh ScrollTrigger measurements when Scene 02 changes height (filter or Show More/Less)
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeCategory, showAll]);

  // Master ScrollTrigger orchestration:
  //   1. Scene 01 pinned spotlight timeline (desktop & tablet; natural flow on mobile/reduced)
  //   2. Scene 02 non-pinned natural scroll progress tracking
  //   3. Section visibility controller for Dock V2
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const pinEl = spotlightPinRef.current;
    const collectionEl = sectionEl?.querySelector('#attractions-collection');
    if (!sectionEl || !pinEl || !collectionEl) return undefined;

    const totalSpotlights = spotlights.length;
    const isPinnedMode =
      viewportMode === 'desktop' || viewportMode === 'tablet';

    const updateDockVisibility = () => {
      if (quickViewOpenRef.current) {
        dockRef.current?.setVisible(false);
        return;
      }
      const shouldShow =
        isSectionActiveRef.current && progressRef.current.seg1 < 0.96;
      dockRef.current?.setVisible(shouldShow);
    };

    const syncDockState = (nextScene, seg0, seg1) => {
      progressRef.current = { seg0, seg1 };
      if (activeDockRef.current !== nextScene) {
        activeDockRef.current = nextScene;
        setActiveDockScene(nextScene);
      }
      dockRef.current?.setSegmentProgress([seg0, seg1]);
      updateDockVisibility();
    };

    const ctx = gsap.context(() => {
      // 1. Overall section visibility for Dock V2 (refreshPriority -6 so it measures AFTER pinned spotlight adds pinSpacing!)
      sectionTriggerRef.current = ScrollTrigger.create({
        trigger: sectionEl,
        start: isPinnedMode ? 'top 8%' : 'top 62%',
        end: 'bottom 24%',
        refreshPriority: -6,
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

      // 2. Scene 01 — Iconic Destinations (Pinned across Desktop, Tablet & Mobile; Flow ONLY on Reduced Motion)
      if (isPinnedMode) {
        // Initialize slide 0 cleanly before first scroll event
        spotlightSceneRef.current?.applyProgress({ activeIdx: 0, localP: 0.34 });

        spotlightTriggerRef.current = ScrollTrigger.create({
          trigger: pinEl,
          start: 'top top',
          end: () =>
            `+=${Math.round(
              (window.innerHeight *
                getResponsiveCinematicProfile().scalePinVh(DESKTOP_SPOTLIGHT_SCROLL_VH, 260)) /
                100
            )}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: -4,
          onUpdate: (self) => {
            if (isDirectJumpingRef.current) return;
            const p = Math.max(0, Math.min(1, self.progress));
            const rawFloat = p * totalSpotlights;
            const idx = Math.min(totalSpotlights - 1, Math.floor(rawFloat));
            const localP =
              idx === totalSpotlights - 1 && p >= 0.9999
                ? 1
                : rawFloat - idx;

            if (activeSpotlightRef.current !== idx) {
              activeSpotlightRef.current = idx;
              setActiveSpotlightIdx(idx);
            }
            spotlightSceneRef.current?.applyProgress({
              activeIdx: idx,
              localP,
            });
            syncDockState(0, p, 0);
          },
        });
      } else {
        spotlightTriggerRef.current = ScrollTrigger.create({
          trigger: pinEl,
          start: 'top 70%',
          end: 'bottom 35%',
          refreshPriority: -4,
          onUpdate: (self) => {
            const p = Math.max(0, Math.min(1, self.progress));
            syncDockState(0, p, 0);
          },
        });
      }

      // 3. Scene 02 — Explore All (Natural Vertical Scroll · Zero Pin)
      collectionTriggerRef.current = ScrollTrigger.create({
        trigger: collectionEl,
        start: 'top 65%',
        end: 'bottom 78%',
        refreshPriority: -5,
        onUpdate: (self) => {
          const p = Math.max(0, Math.min(1, self.progress));
          if (self.isActive || p > 0.01) {
            syncDockState(1, 1, p);
          }
        },
        onLeaveBack: () => {
          syncDockState(0, 1, 0);
        },
      });
    }, sectionEl);

    return () => {
      spotlightTriggerRef.current = null;
      collectionTriggerRef.current = null;
      sectionTriggerRef.current = null;
      ctx.revert();
    };
  }, [viewportMode, spotlights.length]);

  // Direct Spotlight Thumbnail Click — jumps cleanly to target landmark hold without flashing intermediate slides!
  const handleSelectSpotlight = useCallback(
    (idx) => {
      const clamped = Math.max(0, Math.min(spotlights.length - 1, idx));
      activeSpotlightRef.current = clamped;
      setActiveSpotlightIdx(clamped);

      const st = spotlightTriggerRef.current;
      const isPinned =
        viewportMode === 'desktop' || viewportMode === 'tablet';

      if (isPinned && st) {
        const holdFraction = (clamped + 0.34) / spotlights.length;
        const targetY = Math.round(st.start + (st.end - st.start) * holdFraction);

        isDirectJumpingRef.current = true;
        isSectionActiveRef.current = true;
        spotlightSceneRef.current?.applyProgress({
          activeIdx: clamped,
          localP: 0.34,
        });
        dockRef.current?.setSegmentProgress([holdFraction, 0]);
        if (!quickViewOpenRef.current) {
          dockRef.current?.setVisible(true);
        }

        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(targetY, { immediate: true });
        } else {
          window.scrollTo({ top: targetY, behavior: 'auto' });
        }

        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            isDirectJumpingRef.current = false;
          });
        });
      }
    },
    [spotlights.length, viewportMode]
  );

  // Smooth scroll helper shared by Dock V2 scene buttons & Skip
  const scrollSmoothToY = useCallback(
    (targetY) => {
      const safeY = Math.max(0, Math.round(targetY));
      const lenis = getLenis();
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(safeY, {
          duration: reducedMotion ? 0 : 1.05,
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
      if (sceneIdx === 0) {
        const st = spotlightTriggerRef.current;
        if (st && (viewportMode === 'desktop' || viewportMode === 'tablet')) {
          const holdFraction =
            (activeSpotlightRef.current + 0.34) / spotlights.length;
          scrollSmoothToY(st.start + (st.end - st.start) * holdFraction);
        } else {
          const top =
            (sectionRef.current?.getBoundingClientRect().top || 0) +
            window.scrollY;
          scrollSmoothToY(top);
        }
        return;
      }

      const collectionEl = sectionRef.current?.querySelector(
        '#attractions-collection'
      );
      if (collectionEl) {
        const top =
          collectionEl.getBoundingClientRect().top + window.scrollY - 64;
        scrollSmoothToY(top);
      }
    },
    [scrollSmoothToY, spotlights.length, viewportMode]
  );

  const handleSkip = useCallback(() => {
    const culinary =
      document.getElementById('culinary') ||
      document.querySelector('[data-screen="culinary"]');
    if (culinary) {
      const top = culinary.getBoundingClientRect().top + window.scrollY;
      scrollSmoothToY(top);
    } else if (sectionRef.current) {
      const bottom =
        sectionRef.current.getBoundingClientRect().bottom + window.scrollY + 8;
      scrollSmoothToY(bottom);
    }
  }, [scrollSmoothToY]);

  const handleOpenQuickView = useCallback((attraction, originRect) => {
    if (!attraction) return;
    setQuickViewState({ attraction, originRect: originRect || null });
  }, []);

  const handleCloseQuickView = useCallback(() => {
    setQuickViewState(null);
  }, []);

  const handleSwitchQuickViewAttraction = useCallback((nextAttraction) => {
    if (!nextAttraction) return;
    setQuickViewState((prev) => ({
      attraction: nextAttraction,
      originRect: prev?.originRect || null,
    }));
  }, []);

  // Build Dock V2 2-scene configuration reusing verified Image Registry thumbnails
  const dockItems = useMemo(() => {
    const spotlightPreview = resolveAttractionMedia(
      'attraction-golden-bridge-clouds'
    );
    const collectionPreview = resolveAttractionMedia('heritage-hoi-an-lanterns');
    return [
      {
        id: 'iconic-destinations',
        label: ui.dockLabels[0],
        Icon: ATTRACTION_V3_DOCK_ICONS[0],
        previewSrc: spotlightPreview?.src,
        previewAlt: spotlightPreview?.alt?.[lang] || ui.dockLabels[0],
        previewPosition: spotlightPreview?.defaultFocal || '50% 42%',
      },
      {
        id: 'explore-all',
        label: ui.dockLabels[1],
        Icon: ATTRACTION_V3_DOCK_ICONS[1],
        previewSrc: collectionPreview?.src,
        previewAlt: collectionPreview?.alt?.[lang] || ui.dockLabels[1],
        previewPosition: collectionPreview?.defaultFocal || '50% 45%',
      },
    ];
  }, [ui.dockLabels, lang]);

  return (
    <section
      id="attractions"
      ref={sectionRef}
      className={`att-v3-root att-v3-root--${viewportMode}`}
      aria-label={ui.sectionAria}
      data-screen="iconic-attractions-v3"
    >
      {/* SCENE 01 — ICONIC DESTINATIONS (Pinned Cinematic Spotlight · 6 Landmarks) */}
      <div
        id="attractions-spotlight"
        ref={spotlightPinRef}
        className="att-spot-pin-wrap"
      >
        <AttractionSpotlightScene
          ref={spotlightSceneRef}
          spotlights={spotlights}
          activeIndex={activeSpotlightIdx}
          language={lang}
          viewportMode={viewportMode}
          reducedMotion={reducedMotion}
          onSelectSpotlight={handleSelectSpotlight}
          onOpenQuickView={handleOpenQuickView}
        />
      </div>

      {/* SCENE 02 — EXPLORE ALL (Warm Ivory Luxury Travel Magazine · Natural Scroll) */}
      <AttractionCollectionScene
        attractions={publishedAttractions}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        showAll={showAll}
        onToggleShowAll={() => setShowAll((prev) => !prev)}
        language={lang}
        reducedMotion={reducedMotion}
        onOpenQuickView={handleOpenQuickView}
      />

      {/* PREMIUM CINEMATIC NAVIGATION DOCK V2 (2 Scenes + Skip · Fixed across Screen 05) */}
      <CinematicNavigationDock
        ref={dockRef}
        variant="attractions-v3"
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

      {/* SHARED IMMERSIVE QUICK VIEW + LIGHTBOX (Scene 01 & Scene 02) */}
      <AttractionQuickViewModal
        attraction={quickViewState?.attraction || null}
        originRect={quickViewState?.originRect || null}
        allAttractions={publishedAttractions}
        language={lang}
        reducedMotion={reducedMotion}
        onClose={handleCloseQuickView}
        onSelectAttraction={handleSwitchQuickViewAttraction}
      />
    </section>
  );
}
