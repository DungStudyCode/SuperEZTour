import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ErrorBoundary from '../../../../../components/common/ErrorBoundary/ErrorBoundary';
import { useLanguage } from '../../../../../context/LanguageContext';
import { useConsultation } from '../../../../../context/ConsultationContext';
import { createCatalogRepository } from '../../../../commerce/catalog/catalogRepository.js';
import { createInternalPreviewContext } from '../../../../commerce/catalog/publicationPolicy.js';
import {
  DA_NANG_FIXTURE_COLLECTIONS,
  DA_NANG_FIXTURE_PRODUCTS,
} from '../../../../commerce/catalog/fixtures/daNangCatalog.fixtures.js';
import {
  buildCollectionInquiryOptions,
  buildConsultationOptionsFromCommerce,
} from '../../../../commerce/adapters/commerceConsultationAdapter.js';
import {
  createDefaultProductSelection,
  useCommerceQuickPreview,
} from '../../../../commerce/hooks/useCommerceQuickPreview.js';
import ProductQuickPreview from '../../../../commerce/components/ProductQuickPreview.jsx';
import DaNangPrivatePackages from './DaNangPrivatePackages.jsx';
import DaNangDailyTours from './DaNangDailyTours.jsx';
import DaNangVouchers from './DaNangVouchers.jsx';
import DaNangEssentials from './DaNangEssentials.jsx';

const defaultDaNangRepository = createCatalogRepository({
  products: DA_NANG_FIXTURE_PRODUCTS,
  collections: DA_NANG_FIXTURE_COLLECTIONS,
});

const COMMERCE_SECTION_IDS = Object.freeze([
  'private-packages',
  'daily-tours',
  'vouchers',
  'essentials',
  'journal',
]);

const DaNangCommerceContext = createContext(null);

/**
 * Resolves Commerce publication visibility strictly from trusted build/dev environment flags.
 * - Production builds (`npm run build:web`, where `DEV === false` and `VITE_ENABLE_COMMERCE_PREVIEW` is unset)
 *   always resolve to `undefined` (`PUBLIC` fail-closed -> zero illustrative fixtures rendered).
 * - Internal preview (`DEV === true` or `VITE_ENABLE_COMMERCE_PREVIEW === 'true'`) enables
 *   `INTERNAL_PREVIEW` so labeled illustrative fixtures can be inspected safely.
 * - Never inspects URL query params, hashes, cookies, or `localStorage`.
 */
export function resolveDaNangCommerceVisibilityContext(overrideContext) {
  if (overrideContext !== undefined) {
    return overrideContext;
  }

  const explicitPreviewFlag = import.meta.env.VITE_ENABLE_COMMERCE_PREVIEW;
  const isInternalPreview =
    explicitPreviewFlag === 'true' ||
    (import.meta.env.DEV === true && explicitPreviewFlag !== 'false');

  return isInternalPreview ? createInternalPreviewContext() : undefined;
}

/**
 * Isolated Commerce Host for `/destinations/da-nang`.
 * Keeps Quick Preview open/close & option selection state completely outside
 * `DaNangExperiencePage` so 3D WebGL & GSAP ScrollTrigger pinned scenes never
 * re-render or reset during Commerce interactions.
 */
const DaNangCommerceHost = ({
  children,
  onOpenConsultModal,
  repository,
  visibilityContext: visibilityContextOverride,
  entryRoute = '/destinations/da-nang',
}) => {
  const { language } = useLanguage();
  const { openNewConsultation } = useConsultation();

  const overlayControllerRef = useRef(null);
  const langRef = useRef(language === 'vi' ? 'vi' : 'ko');
  langRef.current = language === 'vi' ? 'vi' : 'ko';

  const openConsultHandler =
    typeof onOpenConsultModal === 'function' ? onOpenConsultModal : openNewConsultation;
  const openConsultRef = useRef(openConsultHandler);
  openConsultRef.current = openConsultHandler;

  const activeRepository = repository || defaultDaNangRepository;
  const visibilityContext = useMemo(
    () => resolveDaNangCommerceVisibilityContext(visibilityContextOverride),
    [visibilityContextOverride]
  );

  const triggerConsultation = useCallback((consultationOptions, triggerElement = null) => {
    if (!consultationOptions || typeof openConsultRef.current !== 'function') {
      return;
    }
    if (
      triggerElement &&
      triggerElement.isConnected &&
      typeof triggerElement.focus === 'function'
    ) {
      triggerElement.focus({ preventScroll: true });
    }
    openConsultRef.current(consultationOptions);
  }, []);

  const handleSelectProduct = useCallback((product, payload = {}) => {
    overlayControllerRef.current?.openQuickPreview?.(product, payload);
  }, []);

  const handleRequestConsultation = useCallback(
    (product, payload = {}) => {
      const adapted = buildConsultationOptionsFromCommerce({
        product,
        selection: createDefaultProductSelection(product),
        locale: langRef.current,
        visibilityContext,
        entryRoute,
      });

      if (!adapted.ok || !adapted.consultationOptions) {
        return;
      }

      triggerConsultation(adapted.consultationOptions, payload?.triggerElement || null);
    },
    [visibilityContext, entryRoute, triggerConsultation]
  );

  const handleRequestCollectionInquiry = useCallback(
    (meta = {}) => {
      const inquiryOptions = buildCollectionInquiryOptions({
        destinationId: meta.destinationId || 'da-nang',
        category: meta.category,
        locale: langRef.current,
      });

      triggerConsultation(inquiryOptions, meta?.triggerElement || null);
    },
    [triggerConsultation]
  );

  // Keep downstream GSAP ScrollTrigger pin offsets synchronized if any Commerce section resizes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const heights = new Map();
    let rafId = null;

    const scheduleRefresh = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        ScrollTrigger.refresh();
      });
    };

    const resizeObserver = new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const el = entry.target;
        const nextHeight = Math.round(el.getBoundingClientRect().height);
        const prevHeight = heights.get(el);
        if (prevHeight === undefined) {
          heights.set(el, nextHeight);
        } else if (Math.abs(nextHeight - prevHeight) > 1) {
          heights.set(el, nextHeight);
          changed = true;
        }
      }
      if (changed) {
        scheduleRefresh();
      }
    });

    for (const sectionId of COMMERCE_SECTION_IDS) {
      const el = document.getElementById(sectionId);
      if (el) {
        heights.set(el, Math.round(el.getBoundingClientRect().height));
        resizeObserver.observe(el);
      }
    }

    // Refresh once after Commerce slots commit so downstream pins reflect final flow height
    scheduleRefresh();

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver.disconnect();
    };
  }, [visibilityContext]);

  const contextValue = useMemo(
    () => ({
      repository: activeRepository,
      visibilityContext,
      entryRoute,
      overlayControllerRef,
      triggerConsultation,
      onSelectProduct: handleSelectProduct,
      onRequestConsultation: handleRequestConsultation,
      onRequestCollectionInquiry: handleRequestCollectionInquiry,
    }),
    [
      activeRepository,
      visibilityContext,
      entryRoute,
      triggerConsultation,
      handleSelectProduct,
      handleRequestConsultation,
      handleRequestCollectionInquiry,
    ]
  );

  return (
    <DaNangCommerceContext.Provider value={contextValue}>
      {children}
    </DaNangCommerceContext.Provider>
  );
};

const SLOT_COMPONENT_MAP = Object.freeze({
  privatePackages: DaNangPrivatePackages,
  dailyTours: DaNangDailyTours,
  vouchers: DaNangVouchers,
  essentials: DaNangEssentials,
});

/**
 * Renders an individual approved Commerce section in its exact narrative position
 * without coupling sibling 3D scenes to Quick Preview state.
 */
export const DaNangCommerceSectionSlot = React.memo(({ slot }) => {
  const ctx = useContext(DaNangCommerceContext);
  const SectionComponent = SLOT_COMPONENT_MAP[slot];
  if (!ctx || !SectionComponent) {
    return null;
  }

  return (
    <ErrorBoundary isolated>
      <SectionComponent
        repository={ctx.repository}
        visibilityContext={ctx.visibilityContext}
        entryRoute={ctx.entryRoute}
        onSelectProduct={ctx.onSelectProduct}
        onRequestConsultation={ctx.onRequestConsultation}
        onRequestCollectionInquiry={ctx.onRequestCollectionInquiry}
      />
    </ErrorBoundary>
  );
});

DaNangCommerceSectionSlot.displayName = 'DaNangCommerceSectionSlot';

/**
 * Isolated Quick Preview state & overlay mount point.
 * Must be placed as a direct child of `.dest-engine` so `ProductQuickPreview`
 * applies `inert` cleanly to sibling sections while open.
 */
export const DaNangCommerceOverlay = () => {
  const ctx = useContext(DaNangCommerceContext);
  const visibilityContext = ctx?.visibilityContext;
  const entryRoute = ctx?.entryRoute || '/destinations/da-nang';

  const {
    isOpen,
    activeProduct,
    activeSelection,
    calculationOutcome,
    bookingCapability,
    detailRoute,
    scrollSnapshotRef,
    openQuickPreview,
    closeQuickPreview,
    setOption,
    setAdults,
    setChildren,
    setChildHeight,
    setPassengers,
    setVehicles,
    setQuantity,
    setRequestedDate,
    resetSelection,
  } = useCommerceQuickPreview({
    visibilityContext,
    entryRoute,
  });

  useEffect(() => {
    if (!ctx?.overlayControllerRef) return undefined;
    ctx.overlayControllerRef.current = {
      openQuickPreview,
      closeQuickPreview,
    };
    return () => {
      ctx.overlayControllerRef.current = null;
    };
  }, [ctx, openQuickPreview, closeQuickPreview]);

  const handleProceedToConsultation = useCallback(
    (consultationOptions) => {
      if (!ctx?.triggerConsultation || !consultationOptions) return;

      const savedTrigger = scrollSnapshotRef.current?.triggerElement || null;
      // Close Quick Preview first so its cleanup restores sibling `inert`, body overflow,
      // Lenis running state, and trigger focus before QuoteModal captures baseline state.
      closeQuickPreview();

      window.setTimeout(() => {
        ctx.triggerConsultation(consultationOptions, savedTrigger);
      }, 0);
    },
    [ctx, closeQuickPreview, scrollSnapshotRef]
  );

  if (!ctx) {
    return null;
  }

  return (
    <ErrorBoundary isolated>
      <ProductQuickPreview
        isOpen={isOpen}
        product={activeProduct}
        selection={activeSelection}
        calculationOutcome={calculationOutcome}
        bookingCapability={bookingCapability}
        detailRoute={detailRoute}
        visibilityContext={visibilityContext}
        entryRoute={entryRoute}
        scrollSnapshot={scrollSnapshotRef.current}
        onClose={closeQuickPreview}
        onSelectOption={setOption}
        onChangeAdults={setAdults}
        onChangeChildren={setChildren}
        onChangeChildHeight={setChildHeight}
        onChangePassengers={setPassengers}
        onChangeVehicles={setVehicles}
        onChangeQuantity={setQuantity}
        onChangeRequestedDate={setRequestedDate}
        onResetSelection={resetSelection}
        onProceedToConsultation={handleProceedToConsultation}
      />
    </ErrorBoundary>
  );
};

export default DaNangCommerceHost;
