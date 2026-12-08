import React, { lazy } from 'react';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import AirplanePortalScene from '../AirplanePortal/AirplanePortalScene';
import DaNangCommerceHost, {
  DaNangCommerceOverlay,
  DaNangCommerceSectionSlot,
} from './Commerce/DaNangCommerceHost';
import ViewportLazySection from './ViewportLazySection';
import ScrollHoldSection from './ScrollHoldSection';

// Strictly lazy-split heavy 3D/WebGL, MapLibre, and below-the-fold editorial sections
// so initial route entry prioritizes Hero first paint with zero main-thread stalls.
const FlyThroughScene = lazy(() => import('../FlyThrough/FlyThroughScene'));
const Accommodation3DScene = lazy(() => import('../Accommodation3D/Accommodation3DScene'));
const Interactive3DMap = lazy(() => import('../Interactive3DMap/Interactive3DMap'));
const CulinaryFilmScene = lazy(() => import('../CulinaryFilm/CulinaryFilmScene'));
const ItineraryStickyTimeline = lazy(() => import('../ItinerarySticky/ItineraryStickyTimeline'));
const DaNangTravelJournal = lazy(() => import('./Journal/DaNangTravelJournal'));
const CustomerStories = lazy(() => import('../CustomerStories/CustomerStories'));
const TripBuilderMorph = lazy(() => import('../TripBuilderMorph/TripBuilderMorph'));
const TravelStyleDiscovery = lazy(() => import('../../../commerce/TravelStyleDiscovery'));
const CinematicEndingScene = lazy(() => import('../CinematicEnding/CinematicEndingScene'));
const SharedFooter = lazy(() => import('../../../../components/layout/Footer/Footer'));

// Verified customer stories remain empty until real Korean traveler reviews are published
const VERIFIED_DA_NANG_STORIES = Object.freeze([]);

const DaNangExperiencePage = ({ destination, onOpenConsultModal }) => {
  return (
    <DaNangCommerceHost onOpenConsultModal={onOpenConsultModal}>
      <div className={`dest-engine dest-engine-immersive dest-theme-${destination.id}`}>
        <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

        {/* 01. Hero — Airplane Portal (Immediate First-Frame Priority) */}
        <ErrorBoundary isolated>
          <div id="hero">
            <AirplanePortalScene heroData={destination.hero} />
          </div>
        </ErrorBoundary>

        {/* 02. Discover — 3D Fly-Through Narrative (Three.js WebGL mounted near viewport) */}
        <ErrorBoundary isolated>
          <ViewportLazySection
            id="discover"
            minHeight="100vh"
            background="#061426"
            rootMargin="350px 0px"
            className="fly-through-scene"
          >
            <FlyThroughScene introData={destination.intro} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 03. Accommodation — 5-Star Villa & Resort Showcase (Unified with Shared Catalog) */}
        <ErrorBoundary isolated>
          <ViewportLazySection id="accommodation" minHeight="85svh" background="#071323" rootMargin="300px 0px">
            <Accommodation3DScene accommodationData={destination.accommodation} destinationId={destination.id} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 04. Commerce — Private Packages (Luxury Editorial / Asymmetric Bento) */}
        <ViewportLazySection id="private-packages" minHeight="520px" background="#faf8f4" rootMargin="300px 0px">
          <ScrollHoldSection sectionKey="private-packages" holdDesktopVh={45} holdTabletVh={22}>
            <DaNangCommerceSectionSlot slot="privatePackages" />
          </ScrollHoldSection>
        </ViewportLazySection>

        {/* 05. Attractions — Interactive 3D Map (MapLibre WebGL mounted only near viewport) */}
        <ErrorBoundary isolated>
          <ViewportLazySection id="attractions" minHeight="95vh" background="#081629" rootMargin="350px 0px">
            <Interactive3DMap attractionsData={destination.attractions} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 06. Commerce — Daily & Half-Day Private Tours (Experience Collection) */}
        <ViewportLazySection id="daily-tours" minHeight="480px" background="#faf8f4" rootMargin="300px 0px">
          <ScrollHoldSection sectionKey="daily-tours" holdDesktopVh={40} holdTabletVh={20}>
            <DaNangCommerceSectionSlot slot="dailyTours" />
          </ScrollHoldSection>
        </ViewportLazySection>

        {/* 07. Culinary — Editorial Film Scene */}
        <ErrorBoundary isolated>
          <ViewportLazySection id="culinary" minHeight="85vh" background="#0c1522" rootMargin="300px 0px">
            <CulinaryFilmScene culinaryData={destination.culinary} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 08. Commerce — Travel Lifestyle Explorer (Tickets, Dining & Spa) */}
        <ViewportLazySection id="vouchers" minHeight="440px" background="#faf8f4" rootMargin="300px 0px">
          <ScrollHoldSection sectionKey="vouchers" holdDesktopVh={55} holdTabletVh={25}>
            <DaNangCommerceSectionSlot slot="vouchers" />
          </ScrollHoldSection>
        </ViewportLazySection>

        {/* 09. Itinerary — Curated Sticky Timeline */}
        <ErrorBoundary isolated>
          <ViewportLazySection id="itinerary" minHeight="90vh" background="#0b1624" rootMargin="300px 0px">
            <ItineraryStickyTimeline itinerariesData={destination.itineraries} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 10. Commerce — Travel Essentials (WEB-UX-06 Dedicated Scroll-driven Sequential Reveal + Reading Hold) */}
        <ViewportLazySection id="essentials" minHeight="420px" background="#faf8f4" rootMargin="300px 0px">
          <DaNangCommerceSectionSlot slot="essentials" />
        </ViewportLazySection>

        {/* 11. Travel Journal — Editorial Magazine Spread */}
        <ErrorBoundary isolated>
          <ViewportLazySection id="journal" minHeight="620px" background="#faf8f4" rootMargin="300px 0px">
            <ScrollHoldSection sectionKey="journal" holdDesktopVh={48} holdTabletVh={22}>
              <DaNangTravelJournal onOpenConsultModal={onOpenConsultModal} />
            </ScrollHoldSection>
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 12. Customer Stories — Hidden cleanly until verified stories exist */}
        {VERIFIED_DA_NANG_STORIES.length > 0 && (
          <ErrorBoundary isolated>
            <ViewportLazySection id="stories" minHeight="320px" background="#faf8f4" rootMargin="300px 0px">
              <CustomerStories storiesData={VERIFIED_DA_NANG_STORIES} />
            </ViewportLazySection>
          </ErrorBoundary>
        )}

        {/* 13. Compact Trip Designer (WEB-UX-07 — Natural Scroll, Zero Forced Pinning) */}
        <ErrorBoundary isolated>
          <ViewportLazySection id="trip-builder" minHeight="70vh" background="#081526" rootMargin="300px 0px">
            <TripBuilderMorph destinationConfig={destination} />
            <TravelStyleDiscovery destination={destination.id} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 14. Brand Closing Screen — Restored Cinematic Ending (Before Footer) */}
        <ErrorBoundary isolated>
          <ViewportLazySection id="final-cta" minHeight="100vh" background="#061426" rootMargin="350px 0px">
            <CinematicEndingScene ctaData={destination.finalCta} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 15. Shared Editorial Footer (Unified with Homepage Footer — WEB-UX-08) */}
        <ErrorBoundary isolated>
          <ViewportLazySection id="footer" minHeight="360px" background="#040d1b" rootMargin="300px 0px">
            <SharedFooter onOpenQuoteModal={onOpenConsultModal} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* Isolated Quick Preview Drawer / Bottom Sheet Layer */}
        <DaNangCommerceOverlay />
      </div>
    </DaNangCommerceHost>
  );
};

export default DaNangExperiencePage;
