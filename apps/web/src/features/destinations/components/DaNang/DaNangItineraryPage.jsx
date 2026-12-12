import React, { lazy } from 'react';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import DaNangCommerceHost, {
  DaNangCommerceOverlay,
  DaNangCommerceSectionSlot,
} from './Commerce/DaNangCommerceHost';
import ViewportLazySection from './ViewportLazySection';
import ScrollHoldSection from './ScrollHoldSection';
import DaNangItineraryHero from './DaNangItineraryHero';
import DaNangItineraryClosingCta from './DaNangItineraryClosingCta';

// Strictly Itinerary & Commerce chunks — ZERO Discovery 3D/WebGL/MapLibre/AirplanePortal imported here
const ItineraryStickyTimeline = lazy(() => import('../ItinerarySticky/ItineraryStickyTimeline'));
const Accommodation3DScene = lazy(() => import('../Accommodation3D/Accommodation3DScene'));
const TripBuilderMorph = lazy(() => import('../TripBuilderMorph/TripBuilderMorph'));
const TravelStyleDiscovery = lazy(() => import('../../../commerce/TravelStyleDiscovery'));
const SharedFooter = lazy(() => import('../../../../components/layout/Footer/Footer'));

/**
 * WEB-UX-09 — Da Nang Itinerary & Commerce Page (`/destinations/da-nang/itinerary`)
 *
 * Exact PO-approved 9-section order:
 * 1. Dedicated Concise Itinerary Hero (no Airplane Window Portal repetition)
 * 2. Gói Tour Riêng Đà Nẵng (DaNangPrivatePackages)
 * 3. Signature Journey — Lịch trình đề xuất (ItineraryStickyTimeline)
 * 4. Accommodation Showcase (Accommodation3DScene + Shared Catalog)
 * 5. Experience Collection (DaNangDailyTours)
 * 6. Travel Lifestyle Explorer (DaNangVouchers)
 * 7. Travel Essentials (DaNangEssentials — WEB-UX-06 Sequential Reveal + Reading Hold)
 * 8. Compact Trip Designer (TripBuilderMorph — WEB-UX-07 Natural Scroll)
 * 9. CTA hoàn thiện chuyến đi và nhận tư vấn (DaNangItineraryClosingCta)
 * + Shared Footer & Quick Preview Overlay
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

        {/* 01. Dedicated Itinerary & Private Commerce Hero (Immediate First Paint) */}
        <ErrorBoundary isolated>
          <DaNangItineraryHero
            destination={destination}
            onOpenConsultModal={onOpenConsultModal}
          />
        </ErrorBoundary>

        {/* 02. Gói Tour Riêng Đà Nẵng (Shared Catalog Private Packages) */}
        <ViewportLazySection
          id="private-packages"
          minHeight="520px"
          background="#faf8f4"
          rootMargin="350px 0px"
        >
          <ScrollHoldSection sectionKey="private-packages" holdDesktopVh={45} holdTabletVh={22}>
            <DaNangCommerceSectionSlot slot="privatePackages" />
          </ScrollHoldSection>
        </ViewportLazySection>

        {/* 03. Signature Journey — Lịch trình đề xuất (Pinned Sticky Timeline) */}
        <ErrorBoundary isolated>
          <ViewportLazySection
            id="itinerary"
            minHeight="90vh"
            background="#0b1624"
            rootMargin="300px 0px"
          >
            <ItineraryStickyTimeline itinerariesData={destination.itineraries} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 04. Accommodation Showcase (Unified with Shared Catalog) */}
        <ErrorBoundary isolated>
          <ViewportLazySection
            id="accommodation"
            minHeight="85svh"
            background="#071323"
            rootMargin="300px 0px"
          >
            <Accommodation3DScene
              accommodationData={destination.accommodation}
              destinationId={destination.id}
            />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 05. Experience Collection (WEB-UX-04) */}
        <ViewportLazySection
          id="daily-tours"
          minHeight="480px"
          background="#faf8f4"
          rootMargin="300px 0px"
        >
          <ScrollHoldSection sectionKey="daily-tours" holdDesktopVh={40} holdTabletVh={20}>
            <DaNangCommerceSectionSlot slot="dailyTours" />
          </ScrollHoldSection>
        </ViewportLazySection>

        {/* 06. Travel Lifestyle Explorer (WEB-UX-05) */}
        <ViewportLazySection
          id="vouchers"
          minHeight="440px"
          background="#faf8f4"
          rootMargin="300px 0px"
        >
          <ScrollHoldSection sectionKey="vouchers" holdDesktopVh={55} holdTabletVh={25}>
            <DaNangCommerceSectionSlot slot="vouchers" />
          </ScrollHoldSection>
        </ViewportLazySection>

        {/* 07. Travel Essentials (WEB-UX-06 Dedicated Scroll-driven Sequential Reveal + Reading Hold) */}
        <ViewportLazySection
          id="essentials"
          minHeight="420px"
          background="#faf8f4"
          rootMargin="300px 0px"
        >
          <DaNangCommerceSectionSlot slot="essentials" />
        </ViewportLazySection>

        {/* 08. Compact Trip Designer (WEB-UX-07 Natural Scroll, Zero Forced Pinning) */}
        <ErrorBoundary isolated>
          <ViewportLazySection
            id="trip-builder"
            minHeight="70vh"
            background="#081526"
            rootMargin="300px 0px"
          >
            <TripBuilderMorph destinationConfig={destination} />
            <TravelStyleDiscovery destination={destination.id} />
          </ViewportLazySection>
        </ErrorBoundary>

        {/* 09. CTA hoàn thiện chuyến đi và nhận tư vấn */}
        <ErrorBoundary isolated>
          <DaNangItineraryClosingCta
            destination={destination}
            onOpenConsultModal={onOpenConsultModal}
          />
        </ErrorBoundary>

        {/* 10. Shared Editorial Footer (Unified with Homepage Footer — WEB-UX-08) */}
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

        {/* Isolated Quick Preview Drawer / Bottom Sheet Layer */}
        <DaNangCommerceOverlay />
      </div>
    </DaNangCommerceHost>
  );
};

export default DaNangItineraryPage;
