import React, { Suspense } from 'react';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import {
  lazyWithRetry,
  SectionErrorBoundary,
  SmartLoadingShell,
} from '../../../../core/performance';

const PhuQuocCatalog = lazyWithRetry(() => import('../../PhuQuocCatalog'));
const SharedSignatureBrandEnding = lazyWithRetry(
  () => import('../BrandEnding/SharedSignatureBrandEnding')
);

/**
 * WEB-PQ-01 — Phu Quoc Services Route (`/destinations/phu-quoc/itinerary`)
 *
 * Preserves the existing live canonical `PhuQuocCatalog` (zero fake commercial data)
 * behind the unified Shared `DestinationHeader` so "Khám phá dịch vụ" works end-to-end
 * with real published Phu Quoc tours, resorts, and golf products.
 */
const PhuQuocItineraryPage = ({ destination, onOpenConsultModal }) => {
  const locale = destination?.locale === 'vi' ? 'vi' : 'ko';
  const title = locale === 'ko' ? destination?.nameKr || '푸꾸옥' : destination?.nameVi || 'Phú Quốc';

  return (
    <div
      className="dest-engine dest-engine-itinerary dest-theme-phu-quoc"
      data-destination-mode="itinerary"
      data-destination="phu-quoc"
    >
      <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

      <div style={{ paddingTop: '72px' }}>
        <SectionErrorBoundary sectionName="Phu Quoc Catalog">
          <Suspense fallback={<SmartLoadingShell variant="local" />}>
            <PhuQuocCatalog locale={locale} title={title} />
          </Suspense>
        </SectionErrorBoundary>
      </div>

      <SectionErrorBoundary sectionName="Brand Ending">
        <Suspense
          fallback={
            <section
              id="final-cta"
              style={{ minHeight: '85vh', background: '#051122' }}
              aria-busy="true"
            />
          }
        >
          <SharedSignatureBrandEnding id="final-cta" />
        </Suspense>
      </SectionErrorBoundary>
    </div>
  );
};

export default PhuQuocItineraryPage;
