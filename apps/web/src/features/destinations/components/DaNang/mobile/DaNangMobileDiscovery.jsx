import React, { useEffect } from 'react';
import ErrorBoundary from '../../../../../components/common/ErrorBoundary/ErrorBoundary';
import { useLanguage } from '../../../../../context/LanguageContext';
import DaNangMobileNavDock from './DaNangMobileNavDock';
import DaNangMobileSC02Overview from './DaNangMobileSC02Overview';
import DaNangMobileSC03Climate from './DaNangMobileSC03Climate';
import DaNangMobileSC04Nature from './DaNangMobileSC04Nature';
import DaNangMobileSC05Attractions from './DaNangMobileSC05Attractions';
import DaNangMobileSC06Culinary from './DaNangMobileSC06Culinary';
import DaNangMobileSC07BrandEnding from './DaNangMobileSC07BrandEnding';
import './DaNangMobileDiscovery.css';

/**
 * WEB-DN-MOBILE-V2 — Dedicated Lazy-Loaded Mobile Experience for Da Nang Discovery SC02–SC07.
 * Mounted ONLY when `useIsDaNangMobile()` is true (<= 767px or phone landscape).
 * Desktop & Tablet NEVER load or mount this chunk!
 */
export default function DaNangMobileDiscovery({ destination, onOpenConsultModal }) {
  const { isKorean } = useLanguage();
  const lang = isKorean ? 'ko' : 'vi';
  const destinationId = destination?.id || 'da-nang';

  useEffect(() => {
    document.documentElement.setAttribute('data-dn-mobile-experience', 'true');
    return () => {
      document.documentElement.removeAttribute('data-dn-mobile-experience');
    };
  }, []);

  return (
    <div className="dn-mob-experience">
      <ErrorBoundary isolated>
        <div id="discover" data-scene-controller="discover" data-scene-lifecycle="ACTIVE">
          <DaNangMobileSC02Overview lang={lang} />
        </div>
      </ErrorBoundary>

      <ErrorBoundary isolated>
        <div id="climate" data-scene-controller="climate" data-scene-lifecycle="ACTIVE">
          <DaNangMobileSC03Climate lang={lang} />
        </div>
      </ErrorBoundary>

      <ErrorBoundary isolated>
        <div id="nature" data-scene-controller="nature" data-scene-lifecycle="ACTIVE">
          <DaNangMobileSC04Nature lang={lang} />
        </div>
      </ErrorBoundary>

      <ErrorBoundary isolated>
        <div id="attractions" data-scene-controller="attractions" data-scene-lifecycle="ACTIVE">
          <DaNangMobileSC05Attractions lang={lang} destinationId={destinationId} />
        </div>
      </ErrorBoundary>

      <ErrorBoundary isolated>
        <div id="culinary" data-scene-controller="culinary" data-scene-lifecycle="ACTIVE">
          <DaNangMobileSC06Culinary culinaryData={destination?.culinary} lang={lang} />
        </div>
      </ErrorBoundary>

      <ErrorBoundary isolated>
        <div id="final-cta" data-scene-controller="final-cta" data-scene-lifecycle="ACTIVE">
          <DaNangMobileSC07BrandEnding lang={lang} destinationId={destinationId} />
        </div>
      </ErrorBoundary>

      <DaNangMobileNavDock
        isKorean={isKorean}
        destinationId={destinationId}
        onOpenConsultModal={onOpenConsultModal}
      />
    </div>
  );
}
