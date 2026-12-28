import React, { Suspense, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import AirplanePortalScene from '../AirplanePortal/AirplanePortalScene';
import { scheduleScrollTriggerRefresh } from './ViewportLazySection';
import ScrollHoldSection from './ScrollHoldSection';
import { getDestinationItineraryPath } from '../../data/destinationRoutes.config';
import { getDaNangMediaSrc } from '../../data/media/da-nang.media';
import { lazyWithRetry, ViewportSceneController } from '../../../../core/performance';
import { useIsDaNangMobile } from './mobile/useIsDaNangMobile';

// Dedicated lazy-loaded Mobile Experience (SC02-SC07) — NEVER loaded or mounted on Desktop/Tablet
const loadDaNangMobileDiscovery = () => import('./mobile/DaNangMobileDiscovery');
const DaNangMobileDiscovery = lazyWithRetry(loadDaNangMobileDiscovery);

// Strictly Discovery-only lazy chunks — ZERO Commerce / Pricing / Catalog Host imported on this route
const loadDestinationFilm = () => import('./DestinationFilm/DaNangDestinationFilm');
const loadClimateExplorer = () => import('../ClimateExplorer/SignatureClimateExplorer');
const loadNatureLandscapes = () => import('../NatureLandscapes/SignatureNatureLandscapes');
const loadIconicAttractions = () => import('../IconicAttractions/SignatureIconicAttractions');
const loadCulinaryJourney = () => import('../CulinaryJourney/SignatureCulinaryJourney');
const loadCommerceGateway = () => import('../CommerceGateway/DestinationCommerceGateway');
const loadTravelJournal = () => import('./Journal/DaNangTravelJournal');
const loadBrandEnding = () => import('../BrandEnding/SharedSignatureBrandEnding');

const DaNangDestinationFilm = lazyWithRetry(loadDestinationFilm);
const SignatureClimateExplorer = lazyWithRetry(loadClimateExplorer);
const SignatureNatureLandscapes = lazyWithRetry(loadNatureLandscapes);
const SignatureIconicAttractions = lazyWithRetry(loadIconicAttractions);
const SignatureCulinaryJourney = lazyWithRetry(loadCulinaryJourney);
const DestinationCommerceGateway = lazyWithRetry(loadCommerceGateway);
const DaNangTravelJournal = lazyWithRetry(loadTravelJournal);
const SharedSignatureBrandEnding = lazyWithRetry(loadBrandEnding);

// Stable top-to-bottom scene sequence for deterministic deep-link upstream hydration
const DA_NANG_SCENE_ORDER = Object.freeze([
  'hero',
  'discover',
  'climate',
  'nature',
  'attractions',
  'culinary',
  'discovery-itinerary-bridge',
  'journal',
  'final-cta',
]);

const PRELOAD_DISCOVER_IMAGES = Object.freeze([getDaNangMediaSrc('city-arrival-panorama')]);
const PRELOAD_NATURE_IMAGES = Object.freeze([getDaNangMediaSrc('panorama-bay-mountains')]);
const PRELOAD_ATTRACTIONS_IMAGES = Object.freeze([
  getDaNangMediaSrc('attraction-golden-bridge-clouds'),
]);

/**
 * WEB-UX-09 / WEB-PERF-03 — Da Nang Discovery Page (`/destinations/da-nang`)
 *
 * Pure storytelling, cinematic exploration, editorial Travel Journal, Commerce Gateway,
 * and Shared Signature Brand Ending.
 * Screen 01 (`#hero`) mounts immediately for LCP; Screens 02–07 use the shared
 * `ViewportSceneController` (`DORMANT` -> `LOOKAHEAD` -> `ACTIVE`) with Scroll Geometry Protection.
 */
const DaNangDiscoveryPage = ({ destination, onOpenConsultModal }) => {
  const navigate = useNavigate();
  const isDaNangMobile = useIsDaNangMobile();
  const itineraryPath = getDestinationItineraryPath(destination?.id || 'da-nang');

  const handleGoToTripDesigner = useCallback(() => {
    navigate(`${itineraryPath}#trip-builder`);
  }, [navigate, itineraryPath]);

  const handleSceneMounted = useCallback(() => {
    scheduleScrollTriggerRefresh(180);
  }, []);

  return (
    <div
      className={`dest-engine dest-engine-immersive dest-engine-discovery dest-theme-${destination.id}`}
      data-destination-mode="discovery"
    >
      <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

      {/* 01. Hero — Airplane Window Portal (Immediate First-Frame Priority) */}
      <ErrorBoundary isolated>
        <div id="hero" data-scene-controller="hero" data-scene-lifecycle="ACTIVE">
          <AirplanePortalScene
            heroData={destination.hero}
            onPrimaryAction={handleGoToTripDesigner}
          />
        </div>
      </ErrorBoundary>

      {/* Dedicated Mobile SC02-SC07 Experience (<= 767px / phone landscape) — ZERO double-mount */}
      {isDaNangMobile ? (
        <Suspense fallback={<div style={{ minHeight: '60vh', background: '#061426' }} />}>
          <DaNangMobileDiscovery
            destination={destination}
            onOpenConsultModal={onOpenConsultModal}
          />
        </Suspense>
      ) : (
        <>
          {/* 02. Discover — Signature Destination Film (WEB-UX-10 · PA4 5-Scene Master Scroll Timeline) */}
      <ViewportSceneController
        id="discover"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#061426"
        tone="dark"
        lookaheadMargin="1800px 0px"
        mountMargin="850px 0px"
        preloadChunk={loadDestinationFilm}
        preloadImages={PRELOAD_DISCOVER_IMAGES}
        sceneOrder={DA_NANG_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <DaNangDestinationFilm />
      </ViewportSceneController>

      {/* 03. Climate — Signature Climate Explorer (WEB-UX-11 · PA4 4-Scene Interactive Climate Guide) */}
      <ViewportSceneController
        id="climate"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#F7F5EF"
        tone="light"
        lookaheadMargin="1800px 0px"
        mountMargin="850px 0px"
        preloadChunk={loadClimateExplorer}
        sceneOrder={DA_NANG_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <SignatureClimateExplorer />
      </ViewportSceneController>

      {/* 04. Nature & Landscapes — The Elements of Da Nang (WEB-UX-12 · PA4) */}
      <ViewportSceneController
        id="nature"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#061426"
        tone="dark"
        lookaheadMargin="1800px 0px"
        mountMargin="850px 0px"
        preloadChunk={loadNatureLandscapes}
        preloadImages={PRELOAD_NATURE_IMAGES}
        sceneOrder={DA_NANG_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <SignatureNatureLandscapes />
      </ViewportSceneController>

      {/* 05. Iconic Attractions — PA3 Signature Attractions Explorer (WEB-UX-13 V3) */}
      <ViewportSceneController
        id="attractions"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#071629"
        tone="dark"
        lookaheadMargin="1800px 0px"
        mountMargin="850px 0px"
        preloadChunk={loadIconicAttractions}
        preloadImages={PRELOAD_ATTRACTIONS_IMAGES}
        sceneOrder={DA_NANG_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <SignatureIconicAttractions />
      </ViewportSceneController>

      {/* 06. Culinary — The Taste of Da Nang (WEB-UX-14 · 3-Scene Luxury Culinary Editorial) */}
      <ViewportSceneController
        id="culinary"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#F7F5EF"
        tone="light"
        lookaheadMargin="1800px 0px"
        mountMargin="850px 0px"
        preloadChunk={loadCulinaryJourney}
        sceneOrder={DA_NANG_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <SignatureCulinaryJourney culinaryData={destination.culinary} />
      </ViewportSceneController>

      {/* Discovery-to-Commerce Gateway (WEB-UX-15 · Transition Bridge between Screen 06 & Screen 07) */}
      <ViewportSceneController
        id="discovery-itinerary-bridge"
        minHeight="85vh"
        mobileMinHeight="75vh"
        reducedMotionMinHeight="70vh"
        background="#081A30"
        tone="dark"
        lookaheadMargin="1600px 0px"
        mountMargin="750px 0px"
        preloadChunk={loadCommerceGateway}
        sceneOrder={DA_NANG_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <DestinationCommerceGateway
          destinationId={destination.id}
          id="discovery-itinerary-bridge"
        />
      </ViewportSceneController>

      {/* Travel Journal (0px gap when no public articles) */}
      <ViewportSceneController
        id="journal"
        minHeight="0px"
        background="transparent"
        lookaheadMargin="1200px 0px"
        mountMargin="500px 0px"
        preloadChunk={loadTravelJournal}
        sceneOrder={DA_NANG_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <ScrollHoldSection sectionKey="journal" holdDesktopVh={48} holdTabletVh={22}>
          <DaNangTravelJournal onOpenConsultModal={onOpenConsultModal} />
        </ScrollHoldSection>
      </ViewportSceneController>

      {/* 07. Shared Signature Brand Ending (WEB-UX-16) */}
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
        sceneOrder={DA_NANG_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <SharedSignatureBrandEnding id="final-cta" />
      </ViewportSceneController>
        </>
      )}
    </div>
  );
};

export default DaNangDiscoveryPage;
