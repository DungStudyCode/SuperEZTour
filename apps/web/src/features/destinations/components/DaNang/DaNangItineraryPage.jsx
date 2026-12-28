import React, { lazy } from 'react';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import DaNangCommerceHost, {
  DaNangCommerceOverlay,
} from './Commerce/DaNangCommerceHost';
import ViewportLazySection from './ViewportLazySection';
import DestinationCommerceHub from '../CommerceHub/DestinationCommerceHub';

// Preserve Shared Editorial Footer on Commerce route (only Discovery routes use SharedSignatureBrandEnding)
const SharedFooter = lazy(() => import('../../../../components/layout/Footer/Footer'));

/**
 * WEB-UX-17 — Da Nang Commerce Hub (`/destinations/da-nang/itinerary`)
 * PA4 — Hybrid Commerce Experience:
 * - Preserved Shared DestinationHeader (`Khám phá dịch vụ` active)
 * - Compact Luxury Commerce Hero + Live Search + Quick-Search Chips
 * - Signature 6-Category Horizontal Image Navigation + Sticky Service Navigation
 * - Seamless Overview <-> Category Explorer switching (URL `?category=` + legacy `#hash` deep links)
 * - Reuses 100% existing Canonical Catalog, Quick Preview, PDP, My Trip, Trip Builder,
 *   TPMS Accommodation, Room Explorer, Golf Pricing, Recommended Itineraries & Consultation
 * - Preserved Shared Editorial Footer & Isolated Quick Preview Overlay
 */
const DaNangItineraryPage = ({ destination, onOpenConsultModal }) => {
  return (
    <DaNangCommerceHost
      onOpenConsultModal={onOpenConsultModal}
      entryRoute="/destinations/da-nang/itinerary"
    >
      <div
        className={`dest-engine dest-engine-itinerary dest-theme-${destination.id}`}
        data-destination-mode="itinerary"
      >
        <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

        {/* PA4 Hybrid Commerce Hub (Overview + 6 Category Explorers + Trip Designer + Concierge CTA) */}
        <ErrorBoundary isolated>
          <DestinationCommerceHub
            destination={destination}
            onOpenConsultModal={onOpenConsultModal}
          />
        </ErrorBoundary>

        {/* Preserved Shared Editorial Footer (Unified with Homepage Footer — WEB-UX-08) */}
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

        {/* Isolated Legacy Quick Preview Drawer / Bottom Sheet Layer (for embedded category slots) */}
        <DaNangCommerceOverlay />
      </div>
    </DaNangCommerceHost>
  );
};

export default DaNangItineraryPage;
