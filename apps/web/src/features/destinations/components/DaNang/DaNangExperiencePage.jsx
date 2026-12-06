import React, { Suspense, lazy } from 'react';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import AirplanePortalScene from '../AirplanePortal/AirplanePortalScene';
import Accommodation3DScene from '../Accommodation3D/Accommodation3DScene';
import Interactive3DMap from '../Interactive3DMap/Interactive3DMap';
import CulinaryFilmScene from '../CulinaryFilm/CulinaryFilmScene';
import ItineraryStickyTimeline from '../ItinerarySticky/ItineraryStickyTimeline';
import TripBuilderMorph from '../TripBuilderMorph/TripBuilderMorph';
import CustomerStories from '../CustomerStories/CustomerStories';
import DestinationFooter from '../DestinationFooter/DestinationFooter';
import TravelStyleDiscovery from '../../../commerce/TravelStyleDiscovery';
import FeaturedAccommodationPlacement from '../../../commerce/components/FeaturedAccommodationPlacement';
import DaNangCommerceHost, {
  DaNangCommerceOverlay,
  DaNangCommerceSectionSlot,
} from './Commerce/DaNangCommerceHost';
import DaNangTravelJournal from './Journal/DaNangTravelJournal';

// Preload and isolate Three.js WebGL scene so `three` is downloaded only on Da Nang
const flyThroughPromise = import('../FlyThrough/FlyThroughScene');
const FlyThroughScene = lazy(() => flyThroughPromise);

// Verified customer stories remain empty until real Korean traveler reviews are published
const VERIFIED_DA_NANG_STORIES = Object.freeze([]);

const DaNangExperiencePage = ({ destination, onOpenConsultModal }) => {
  return (
    <DaNangCommerceHost onOpenConsultModal={onOpenConsultModal}>
      <div className={`dest-engine dest-engine-immersive dest-theme-${destination.id}`}>
        <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

        {/* 01. Hero — Airplane Portal */}
        <ErrorBoundary isolated>
          <div id="hero">
            <AirplanePortalScene heroData={destination.hero} />
          </div>
        </ErrorBoundary>

        {/* 02. Discover — 3D Fly-Through Narrative */}
        <ErrorBoundary isolated>
          <Suspense
            fallback={
              <section
                className="fly-through-scene"
                id="discover"
                style={{ minHeight: '100vh', background: '#061426' }}
              />
            }
          >
            <FlyThroughScene introData={destination.intro} />
          </Suspense>
        </ErrorBoundary>

        {/* 03. Accommodation — 5-Star Villa & Resort Showcase */}
        <ErrorBoundary isolated>
          <Accommodation3DScene accommodationData={destination.accommodation} />
        </ErrorBoundary>
        <FeaturedAccommodationPlacement placement="destination" destination="da-nang" />

        {/* 04. Commerce — Private Packages (Luxury Editorial / Asymmetric Bento) */}
        <DaNangCommerceSectionSlot slot="privatePackages" />

        {/* 05. Attractions — Interactive 3D Map */}
        <ErrorBoundary isolated>
          <Interactive3DMap attractionsData={destination.attractions} />
        </ErrorBoundary>

        {/* 06. Commerce — Daily & Half-Day Private Tours */}
        <DaNangCommerceSectionSlot slot="dailyTours" />

        {/* 07. Culinary — Editorial Film Scene */}
        <ErrorBoundary isolated>
          <CulinaryFilmScene culinaryData={destination.culinary} />
        </ErrorBoundary>

        {/* 08. Commerce — Dining & Spa Vouchers (Local Lifestyle Split) */}
        <DaNangCommerceSectionSlot slot="vouchers" />

        {/* 09. Itinerary — Curated Sticky Timeline */}
        <ErrorBoundary isolated>
          <ItineraryStickyTimeline itinerariesData={destination.itineraries} />
        </ErrorBoundary>

        {/* 10. Commerce — Travel Essentials (Compact Service Hub) */}
        <DaNangCommerceSectionSlot slot="essentials" />

        {/* 11. Travel Journal — Editorial Magazine Spread (New in Task 05.1) */}
        <ErrorBoundary isolated>
          <DaNangTravelJournal onOpenConsultModal={onOpenConsultModal} />
        </ErrorBoundary>

        {/* 12. Customer Stories — Hidden cleanly until verified stories exist */}
        <ErrorBoundary isolated>
          <CustomerStories storiesData={VERIFIED_DA_NANG_STORIES} />
        </ErrorBoundary>

        {/* 13. Trip Builder — Interactive Consultation Conversion */}
        <ErrorBoundary isolated>
          <TripBuilderMorph destinationConfig={destination} />
        </ErrorBoundary>

        <TravelStyleDiscovery destination={destination.id} />
        <DestinationFooter destination={destination} />

        {/* Isolated Quick Preview Drawer / Bottom Sheet Layer */}
        <DaNangCommerceOverlay />
      </div>
    </DaNangCommerceHost>
  );
};

export default DaNangExperiencePage;
