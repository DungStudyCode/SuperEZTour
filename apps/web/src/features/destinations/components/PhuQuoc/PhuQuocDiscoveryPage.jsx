import React, { useCallback } from 'react';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import PhuQuocLivingIslandScene from './PhuQuocLivingIslandScene';
import { scheduleScrollTriggerRefresh } from '../DaNang/ViewportLazySection';
import { getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import {
  lazyWithRetry,
  SectionErrorBoundary,
  ViewportSceneController,
} from '../../../../core/performance';

const loadIslandPostcards = () => import('./SignatureIslandPostcards');
const loadTropicalClimate = () =>
  Promise.all([
    import('../ClimateExplorer/SignatureClimateExplorer'),
    import('../../data/climate/phu-quoc.climate'),
  ]).then(([explorerMod, dataMod]) => {
    const SharedExplorer = explorerMod.default;
    const climateData = dataMod.PHU_QUOC_CLIMATE_DATA;
    const BoundPhuQuocClimate = () => <SharedExplorer climateData={climateData} />;
    return { default: BoundPhuQuocClimate };
  });
const loadBrandEnding = () => import('../BrandEnding/SharedSignatureBrandEnding');

const SignatureIslandPostcards = lazyWithRetry(loadIslandPostcards);
const PhuQuocTropicalClimate = lazyWithRetry(loadTropicalClimate);
const SharedSignatureBrandEnding = lazyWithRetry(loadBrandEnding);

// Stable top-to-bottom scene sequence for Phu Quoc Discovery (SC01 PA5 + SC02 + SC03 active; SC04 Into the Blue retired per PO)
const PHU_QUOC_SCENE_ORDER = Object.freeze(['hero', 'pearl-island', 'season', 'final-cta']);
const PRELOAD_POSTCARD_IMAGES = Object.freeze([getPhuQuocMediaSrc('postcard-pearl-nature')]);
const PRELOAD_CLIMATE_IMAGES = Object.freeze([getPhuQuocMediaSrc('climate-coral-reef')]);

/**
 * WEB-PQ-01 V2 / WEB-PQ-02 / WEB-PQ-03 — Phu Quoc Signature Island Journey Discovery Page (`/destinations/phu-quoc`)
 *
 * - SC01 (`#hero`): PA5 The Living Island — Multi-layer Tropical Cinematic Experience (immediate above-the-fold priority)
 * - SC02 (`#pearl-island`): The Pearl Island — Signature Island Postcards (progressively mounted)
 * - SC03 (`#season`): Your Perfect Season — Signature Tropical Climate (progressively mounted)
 * - SC06 (`#final-cta`): Shared Signature Brand Ending (progressively mounted)
 */
const PhuQuocDiscoveryPage = ({ destination, onOpenConsultModal }) => {
  const handleSceneMounted = useCallback(() => {
    scheduleScrollTriggerRefresh(160);
  }, []);

  return (
    <div
      className="dest-engine dest-engine-immersive dest-engine-discovery dest-theme-phu-quoc"
      data-destination-mode="discovery"
      data-destination="phu-quoc"
    >
      <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

      {/* SC01 — PA5 The Living Island (Immediate Above-the-Fold Priority — WEB-PQ-01 V2) */}
      <SectionErrorBoundary sectionName="Phu Quoc Living Island">
        <div id="hero" data-scene-controller="hero" data-scene-lifecycle="ACTIVE">
          <PhuQuocLivingIslandScene
            destination={destination}
            onOpenConsultModal={onOpenConsultModal}
          />
        </div>
      </SectionErrorBoundary>

      {/* SC02 — The Pearl Island · Signature Island Postcards (WEB-PQ-02 · Progressively Mounted) */}
      <ViewportSceneController
        id="pearl-island"
        minHeight="100vh"
        mobileMinHeight="90vh"
        reducedMotionMinHeight="80vh"
        background="#F5EFE1"
        tone="light"
        lookaheadMargin="1600px 0px"
        mountMargin="750px 0px"
        preloadChunk={loadIslandPostcards}
        preloadImages={PRELOAD_POSTCARD_IMAGES}
        sceneOrder={PHU_QUOC_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <SignatureIslandPostcards destination={destination} />
      </ViewportSceneController>

      {/* SC03 — Your Perfect Season · Signature Tropical Climate (WEB-PQ-03 · Progressively Mounted) */}
      <ViewportSceneController
        id="season"
        minHeight="100vh"
        mobileMinHeight="90vh"
        reducedMotionMinHeight="80vh"
        background="#F5EFE1"
        tone="light"
        lookaheadMargin="1600px 0px"
        mountMargin="750px 0px"
        preloadChunk={loadTropicalClimate}
        preloadImages={PRELOAD_CLIMATE_IMAGES}
        sceneOrder={PHU_QUOC_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <PhuQuocTropicalClimate />
      </ViewportSceneController>

      {/* Shared Signature Brand Ending (Progressively Mounted via ViewportSceneController) */}
      <ViewportSceneController
        id="final-cta"
        minHeight="100vh"
        mobileMinHeight="85vh"
        reducedMotionMinHeight="80vh"
        background="#051122"
        tone="dark"
        lookaheadMargin="1400px 0px"
        mountMargin="650px 0px"
        preloadChunk={loadBrandEnding}
        sceneOrder={PHU_QUOC_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <SharedSignatureBrandEnding id="final-cta" />
      </ViewportSceneController>
    </div>
  );
};

export default PhuQuocDiscoveryPage;
