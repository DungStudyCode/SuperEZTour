import React, { lazy, Suspense } from 'react';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import HanoiAwakeningHero from './HanoiAwakeningHero/HanoiAwakeningHero';
import HanoiOldQuarterWalk from './HanoiOldQuarterWalk/HanoiOldQuarterWalk';
import HanoiHeritageChamber from './HanoiHeritageChamber/HanoiHeritageChamber';
import HanoiTaste3D from './HanoiTaste3D/HanoiTaste3D';
import HanoiSeasons3D from './HanoiSeasons3D/HanoiSeasons3D';
import Interactive3DMap from '../Interactive3DMap/Interactive3DMap';
import ItineraryStickyTimeline from '../ItinerarySticky/ItineraryStickyTimeline';
import TripBuilderMorph from '../TripBuilderMorph/TripBuilderMorph';
import CustomerStories from '../CustomerStories/CustomerStories';
import TravelStyleDiscovery from '../../../commerce/TravelStyleDiscovery';

const SharedSignatureBrandEnding = lazy(
  () => import('../BrandEnding/SharedSignatureBrandEnding')
);

/**
 * Super EZ Tour — HANOI: A LIVING MEMORY
 * Master Immersive 3D Cultural Journey for Hanoi (Production Experience)
 */
const HanoiExperiencePage = ({ destination, onOpenConsultModal }) => {
  return (
    <div className="hanoi-experience-wrapper dest-theme-ha-noi">
      {/* Persistent Smart Destination Header */}
      <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

      {/* SCENE 01 — THE AWAKENING OF HANOI (Production Hero Experience) */}
      <ErrorBoundary isolated>
        <HanoiAwakeningHero
          heroData={destination.hero}
          onOpenConsultModal={onOpenConsultModal}
        />
      </ErrorBoundary>

      {/* SCENE 02 — WALK THROUGH THE OLD QUARTER (Interactive 3D Street Experience) */}
      <ErrorBoundary isolated>
        <HanoiOldQuarterWalk />
      </ErrorBoundary>

      {/* SCENE 03 — THE HERITAGE CHAMBER (Văn Miếu 3D Architectural Pavilion) */}
      <ErrorBoundary isolated>
        <HanoiHeritageChamber />
      </ErrorBoundary>

      {/* SCENE 04 — THE TASTE OF HANOI (3D Café Salon & Egg Coffee Steam) */}
      <ErrorBoundary isolated>
        <HanoiTaste3D />
      </ErrorBoundary>

      {/* SCENE 05 — HANOI THROUGH THE SEASONS (Interactive Environmental Transformation) */}
      <ErrorBoundary isolated>
        <HanoiSeasons3D />
      </ErrorBoundary>

      {/* SCENE 06 — HANOI INTERACTIVE ATLAS (MapLibre 3D Discovery Engine) */}
      <ErrorBoundary isolated>
        <Interactive3DMap attractionsData={destination.attractions} />
      </ErrorBoundary>

      {/* SCENE 07 — CINEMATIC TRAVEL JOURNAL (Suggested 3D2N / 2박 3일 Hanoi Journey) */}
      <ErrorBoundary isolated>
        <ItineraryStickyTimeline itinerariesData={destination.itineraries} />
      </ErrorBoundary>

      {/* [Future Screen 08 — Private Chauffeur Experience (#transportation)] */}
      {/* [Future Screen 09 — Curated Hotel Collection (#accommodation)] */}

      {/* SCENE 10 — TRIP BUILDER MORPHING ENGINE (7-Step Bespoke Customizer) */}
      <ErrorBoundary isolated>
        <TripBuilderMorph destinationConfig={destination} />
      </ErrorBoundary>

      {/* SCENE 11 — CUSTOMER STORIES (Authentic Traveler Journals) */}
      <ErrorBoundary isolated>
        <CustomerStories storiesData={destination.customerStories} />
      </ErrorBoundary>

      {/* Travel Style Discovery */}
      <TravelStyleDiscovery destination={destination.id} />

      {/* Shared Signature Brand Ending (WEB-UX-16 · Replaces Traditional Footer on Discovery) */}
      <ErrorBoundary isolated>
        <Suspense
          fallback={
            <section
              id="final-cta"
              style={{ minHeight: '100vh', background: '#051122' }}
              aria-busy="true"
            />
          }
        >
          <SharedSignatureBrandEnding id="final-cta" />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
};

export default HanoiExperiencePage;
