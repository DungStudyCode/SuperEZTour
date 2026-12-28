import React, { useCallback } from 'react';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import HanoiAwakeningHero from './HanoiAwakeningHero/HanoiAwakeningHero';
import { scheduleScrollTriggerRefresh } from '../DaNang/ViewportLazySection';
import { lazyWithRetry, ViewportSceneController } from '../../../../core/performance';

// Code-split Scenes 02–11 + Brand Ending so Hanoi initial route chunk stays lightweight (< 60 KB raw)
const loadOldQuarterWalk = () => import('./HanoiOldQuarterWalk/HanoiOldQuarterWalk');
const loadHeritageChamber = () => import('./HanoiHeritageChamber/HanoiHeritageChamber');
const loadTaste3D = () => import('./HanoiTaste3D/HanoiTaste3D');
const loadSeasons3D = () => import('./HanoiSeasons3D/HanoiSeasons3D');
const loadHanoiPlaces = () => import('./HanoiPlaces');
const loadItineraryStickyTimeline = () => import('../ItinerarySticky/ItineraryStickyTimeline');
const loadTripBuilderMorph = () => import('../TripBuilderMorph/TripBuilderMorph');
const loadCustomerStories = () => import('../CustomerStories/CustomerStories');
const loadTravelStyleDiscovery = () => import('../../../commerce/TravelStyleDiscovery');
const loadBrandEnding = () => import('../BrandEnding/SharedSignatureBrandEnding');

const HanoiOldQuarterWalk = lazyWithRetry(loadOldQuarterWalk);
const HanoiHeritageChamber = lazyWithRetry(loadHeritageChamber);
const HanoiTaste3D = lazyWithRetry(loadTaste3D);
const HanoiSeasons3D = lazyWithRetry(loadSeasons3D);
const HanoiPlaces = lazyWithRetry(loadHanoiPlaces);
const ItineraryStickyTimeline = lazyWithRetry(loadItineraryStickyTimeline);
const TripBuilderMorph = lazyWithRetry(loadTripBuilderMorph);
const CustomerStories = lazyWithRetry(loadCustomerStories);
const TravelStyleDiscovery = lazyWithRetry(loadTravelStyleDiscovery);
const SharedSignatureBrandEnding = lazyWithRetry(loadBrandEnding);

const HANOI_SCENE_ORDER = Object.freeze([
  'hanoi-hero',
  'scene-old-quarter',
  'hanoi-heritage',
  'hanoi-taste',
  'hanoi-seasons',
  'attractions',
  'itinerary',
  'trip-builder',
  'stories',
  'travel-styles',
  'final-cta',
]);

/**
 * Super EZ Tour — HANOI: A LIVING MEMORY
 * Master Immersive 3D Cultural Journey for Hanoi (Production Experience · WEB-PERF-03 Progressive Lifecycle)
 */
const HanoiExperiencePage = ({ destination, onOpenConsultModal }) => {
  const handleSceneMounted = useCallback(() => {
    scheduleScrollTriggerRefresh(180);
  }, []);

  return (
    <div className="hanoi-experience-wrapper dest-theme-ha-noi">
      {/* Persistent Smart Destination Header */}
      <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

      {/* SCENE 01 — THE AWAKENING OF HANOI (Immediate First-Frame Priority) */}
      <ErrorBoundary isolated>
        <div data-scene-controller="hanoi-hero" data-scene-lifecycle="ACTIVE">
          <HanoiAwakeningHero
            heroData={destination.hero}
            onOpenConsultModal={onOpenConsultModal}
          />
        </div>
      </ErrorBoundary>

      {/* SCENE 02 — WALK THROUGH THE OLD QUARTER (Interactive 3D Street Experience) */}
      <ViewportSceneController
        id="scene-old-quarter"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#0E1117"
        tone="dark"
        lookaheadMargin="1600px 0px"
        mountMargin="800px 0px"
        preloadChunk={loadOldQuarterWalk}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <HanoiOldQuarterWalk />
      </ViewportSceneController>

      {/* SCENE 03 — THE HERITAGE CHAMBER (Văn Miếu 3D Architectural Pavilion) */}
      <ViewportSceneController
        id="hanoi-heritage"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#14110E"
        tone="dark"
        lookaheadMargin="1600px 0px"
        mountMargin="800px 0px"
        preloadChunk={loadHeritageChamber}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <HanoiHeritageChamber />
      </ViewportSceneController>

      {/* SCENE 04 — THE TASTE OF HANOI (3D Café Salon & Egg Coffee Steam) */}
      <ViewportSceneController
        id="hanoi-taste"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#17130F"
        tone="dark"
        lookaheadMargin="1600px 0px"
        mountMargin="800px 0px"
        preloadChunk={loadTaste3D}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <HanoiTaste3D />
      </ViewportSceneController>

      {/* SCENE 05 — HANOI THROUGH THE SEASONS (Interactive Environmental Transformation) */}
      <ViewportSceneController
        id="hanoi-seasons"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#101824"
        tone="dark"
        lookaheadMargin="1600px 0px"
        mountMargin="800px 0px"
        preloadChunk={loadSeasons3D}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <HanoiSeasons3D />
      </ViewportSceneController>

      {/* SCENE 06 — HANOI PLACES */}
      <ViewportSceneController
        id="attractions"
        minHeight="80vh"
        mobileMinHeight="70vh"
        reducedMotionMinHeight="70vh"
        background="#F8F5EE"
        tone="light"
        lookaheadMargin="1500px 0px"
        mountMargin="750px 0px"
        preloadChunk={loadHanoiPlaces}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <HanoiPlaces data={destination.attractions} />
      </ViewportSceneController>

      {/* SCENE 07 — CINEMATIC TRAVEL JOURNAL (Suggested 3D2N / 2박 3일 Hanoi Journey) */}
      <ViewportSceneController
        id="itinerary"
        minHeight="90vh"
        mobileMinHeight="75vh"
        reducedMotionMinHeight="75vh"
        background="#F7F5EF"
        tone="light"
        lookaheadMargin="1500px 0px"
        mountMargin="750px 0px"
        preloadChunk={loadItineraryStickyTimeline}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <ItineraryStickyTimeline itinerariesData={destination.itineraries} />
      </ViewportSceneController>

      {/* [Future Screen 08 — Private Chauffeur Experience (#transportation)] */}
      {/* [Future Screen 09 — Curated Hotel Collection (#accommodation)] */}

      {/* SCENE 10 — TRIP BUILDER MORPHING ENGINE (7-Step Bespoke Customizer) */}
      <ViewportSceneController
        id="trip-builder"
        minHeight="90vh"
        mobileMinHeight="75vh"
        reducedMotionMinHeight="75vh"
        background="#081A30"
        tone="dark"
        lookaheadMargin="1500px 0px"
        mountMargin="750px 0px"
        preloadChunk={loadTripBuilderMorph}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <TripBuilderMorph destinationConfig={destination} />
      </ViewportSceneController>

      {/* SCENE 11 — CUSTOMER STORIES (Authentic Traveler Journals) */}
      <ViewportSceneController
        id="stories"
        minHeight="70vh"
        mobileMinHeight="60vh"
        reducedMotionMinHeight="60vh"
        background="#F8F5EE"
        tone="light"
        lookaheadMargin="1400px 0px"
        mountMargin="700px 0px"
        preloadChunk={loadCustomerStories}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <CustomerStories storiesData={destination.customerStories} />
      </ViewportSceneController>

      {/* Travel Style Discovery */}
      <ViewportSceneController
        id="travel-styles"
        minHeight="55vh"
        mobileMinHeight="50vh"
        reducedMotionMinHeight="50vh"
        background="#F8F5EE"
        tone="light"
        lookaheadMargin="1400px 0px"
        mountMargin="700px 0px"
        preloadChunk={loadTravelStyleDiscovery}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <TravelStyleDiscovery destination={destination.id} />
      </ViewportSceneController>

      {/* Shared Signature Brand Ending (WEB-UX-16 · Replaces Traditional Footer on Discovery) */}
      <ViewportSceneController
        id="final-cta"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#051122"
        tone="dark"
        lookaheadMargin="1500px 0px"
        mountMargin="700px 0px"
        preloadChunk={loadBrandEnding}
        sceneOrder={HANOI_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <SharedSignatureBrandEnding id="final-cta" />
      </ViewportSceneController>
    </div>
  );
};

export default HanoiExperiencePage;
