import React, { lazy } from 'react';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import DaNangCommerceHost, {
  DaNangCommerceOverlay,
} from '../DaNang/Commerce/DaNangCommerceHost';
import ViewportLazySection from '../DaNang/ViewportLazySection';
import DestinationCommerceHub from '../CommerceHub/DestinationCommerceHub';
import { PHU_QUOC_COMMERCE_HUB_CONFIG } from '../CommerceHub/phu-quoc.commerce-hub.config';

// Preserve Shared Editorial Footer on Commerce routes (matching Da Nang canonical standard)
const SharedFooter = lazy(() => import('../../../../components/layout/Footer/Footer'));

/**
 * WEB-PQ — Phu Quoc Service Discovery Hub (`/destinations/phu-quoc/itinerary`)
 *
 * Uses the exact same Shared `DestinationCommerceHub` UI/UX foundation as Da Nang:
 * - Preserved Shared DestinationHeader (`Khám phá dịch vụ` active)
 * - Compact Luxury Commerce Hero + Live Search + Quick-Search Chips (Phu Quoc media & copy)
 * - Signature 6-Category Horizontal Image Navigation + Sticky Service Navigation
 * - Live canonical PostgreSQL Catalog API (`destination=phu-quoc&privateTourPlacement=destination`)
 * - Shared Product Card V2.1 (`PremiumProductCard`) with Admin tier sync, hover preview, +N tags, KO->KRW / VI->VND
 * - Zero Da Nang backfill, zero fake products, honest empty states with shared 1:1 Consultation CTA
 * - Preserved Shared Editorial Footer & Isolated Quick Preview Overlay
 */
const PhuQuocItineraryPage = ({ destination, onOpenConsultModal }) => {
  return (
    <DaNangCommerceHost
      destinationId="phu-quoc"
      onOpenConsultModal={onOpenConsultModal}
      entryRoute="/destinations/phu-quoc/itinerary"
    >
      <div
        className={`dest-engine dest-engine-itinerary dest-theme-${destination?.id || 'phu-quoc'}`}
        data-destination-mode="itinerary"
        data-destination="phu-quoc"
      >
        <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

        <ErrorBoundary isolated>
          <DestinationCommerceHub
            destination={destination}
            config={PHU_QUOC_COMMERCE_HUB_CONFIG}
            onOpenConsultModal={onOpenConsultModal}
          />
        </ErrorBoundary>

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

        <DaNangCommerceOverlay />
      </div>
    </DaNangCommerceHost>
  );
};

export default PhuQuocItineraryPage;
