import React, { lazy, Suspense, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import AirplanePortalScene from '../AirplanePortal/AirplanePortalScene';
import ViewportLazySection from './ViewportLazySection';
import ScrollHoldSection from './ScrollHoldSection';
import DaNangDiscoveryBridge from './DaNangDiscoveryBridge';
import { getDestinationItineraryPath } from '../../data/destinationRoutes.config';

// Strictly Discovery-only lazy chunks — ZERO Commerce / Pricing / Catalog Host imported on this route
const DaNangDestinationFilm = lazy(() => import('./DestinationFilm/DaNangDestinationFilm'));
const Interactive3DMap = lazy(() => import('../Interactive3DMap/Interactive3DMap'));
const CulinaryFilmScene = lazy(() => import('../CulinaryFilm/CulinaryFilmScene'));
const DaNangTravelJournal = lazy(() => import('./Journal/DaNangTravelJournal'));
const CinematicEndingScene = lazy(() => import('../CinematicEnding/CinematicEndingScene'));
const SharedFooter = lazy(() => import('../../../../components/layout/Footer/Footer'));

/**
 * WEB-UX-09 — Da Nang Discovery Page (`/destinations/da-nang`)
 *
 * Pure storytelling, cinematic 3D exploration, Discovery Atlas (saving favorite places),
 * local culinary narrative, editorial Travel Journal, Brand Closing Screen, and Shared Footer.
 * All product showcases, pricing, and service configurations live on `/destinations/da-nang/itinerary`.
 */
const DaNangDiscoveryPage = ({ destination, onOpenConsultModal }) => {
  const navigate = useNavigate();
  const itineraryPath = getDestinationItineraryPath(destination?.id || 'da-nang');

  const handleGoToTripDesigner = useCallback(() => {
    navigate(`${itineraryPath}#trip-builder`);
  }, [navigate, itineraryPath]);

  return (
    <div
      className={`dest-engine dest-engine-immersive dest-engine-discovery dest-theme-${destination.id}`}
      data-destination-mode="discovery"
    >
      <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

      {/* 01. Hero — Airplane Window Portal (Immediate First-Frame Priority) */}
      <ErrorBoundary isolated>
        <div id="hero">
          <AirplanePortalScene
            heroData={destination.hero}
            onPrimaryAction={handleGoToTripDesigner}
          />
        </div>
      </ErrorBoundary>

      {/* 02. Discover — Signature Destination Film (WEB-UX-10 · 7-Stage Master Scroll Timeline) */}
      <ErrorBoundary isolated>
        <Suspense
          fallback={
            <section
              id="discover"
              style={{ minHeight: '100vh', background: '#061426' }}
              aria-busy="true"
            />
          }
        >
          <DaNangDestinationFilm />
        </Suspense>
      </ErrorBoundary>

      {/* 03. Attractions — Interactive 3D Discovery Atlas (MapLibre WebGL, saves favorite places) */}
      <ErrorBoundary isolated>
        <ViewportLazySection
          id="attractions"
          minHeight="95vh"
          background="#081629"
          rootMargin="350px 0px"
        >
          <Interactive3DMap attractionsData={destination.attractions} />
        </ViewportLazySection>
      </ErrorBoundary>

      {/* Contextual Transition Ribbon from Discovery Atlas to Itinerary & Commerce */}
      <ErrorBoundary isolated>
        <DaNangDiscoveryBridge
          destinationId={destination.id}
          variant="compact"
          id="discovery-atlas-bridge"
        />
      </ErrorBoundary>

      {/* 04. Culinary — Editorial Film Scene (Synchronized with TripBuilderContext) */}
      <ErrorBoundary isolated>
        <ViewportLazySection
          id="culinary"
          minHeight="85vh"
          background="#0c1522"
          rootMargin="300px 0px"
        >
          <CulinaryFilmScene culinaryData={destination.culinary} />
        </ViewportLazySection>
      </ErrorBoundary>

      {/* 05. Editorial CTA Bridge to Itinerary & Commerce Page */}
      <ErrorBoundary isolated>
        <DaNangDiscoveryBridge
          destinationId={destination.id}
          variant="editorial"
          id="discovery-itinerary-bridge"
        />
      </ErrorBoundary>

      {/* 06. Travel Journal — Fail-Closed Editorial Magazine Spread (0px gap if no public articles) */}
      <ErrorBoundary isolated>
        <ViewportLazySection
          id="journal"
          minHeight="0px"
          background="transparent"
          rootMargin="300px 0px"
        >
          <ScrollHoldSection sectionKey="journal" holdDesktopVh={48} holdTabletVh={22}>
            <DaNangTravelJournal onOpenConsultModal={onOpenConsultModal} />
          </ScrollHoldSection>
        </ViewportLazySection>
      </ErrorBoundary>

      {/* 07. Brand Closing Screen — Restored & Preserved Immediately Before Shared Footer */}
      <ErrorBoundary isolated>
        <ViewportLazySection
          id="final-cta"
          minHeight="100vh"
          background="#061426"
          rootMargin="350px 0px"
        >
          <CinematicEndingScene
            ctaData={destination.finalCta}
            onPrimaryAction={handleGoToTripDesigner}
          />
        </ViewportLazySection>
      </ErrorBoundary>

      {/* 08. Shared Editorial Footer (Unified with Homepage Footer — WEB-UX-08) */}
      <ErrorBoundary isolated>
        <ViewportLazySection
          id="footer"
          minHeight="360px"
          background="#040d1b"
          rootMargin="300px 0px"
        >
          <SharedFooter onOpenQuoteModal={onOpenConsultModal} />
        </ViewportLazySection>
      </ErrorBoundary>
    </div>
  );
};

export default DaNangDiscoveryPage;
