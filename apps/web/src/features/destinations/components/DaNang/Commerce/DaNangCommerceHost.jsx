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
import { createLiveCatalogRepository } from './catalogApiAdapter.js';
import { catalogPaths, useCatalog } from '../../../../../pages/Marketplace/catalogClient.js';
import { useApprovedCatalogPreview, previewProductHref } from '../../../../../pages/Marketplace/approvedCatalogPreview.js';
import { createInternalPreviewContext } from '../../../../commerce/catalog/publicationPolicy.js';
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

const COMMERCE_SECTION_IDS = Object.freeze([
  'private-packages',
  'daily-tours',
  'vouchers',
  'essentials',
  'journal',
]);

const DaNangCommerceContext = createContext(null);
const emptyItems = Object.freeze([]);
export const useDaNangPreviewStays = () => useContext(DaNangCommerceContext)?.previewStays ?? emptyItems;
export const useDaNangCommerce = () => useContext(DaNangCommerceContext);

/**
 * Public Catalog API enforces publication policy at PostgreSQL (`published_products` view).
 * Runtime visibilityContext remains undefined (PUBLIC fail-closed) unless explicitly overridden in tests.
 */
export function resolveDaNangCommerceVisibilityContext(overrideContext) {
  if (overrideContext !== undefined) {
    return overrideContext;
  }
  return undefined;
}

/**
 * Isolated Commerce Host for `/destinations/da-nang`.
 * Loads live published products from the official PostgreSQL Catalog API (`/api/v1/catalog/products?destination=da-nang`).
 * Never falls back to illustrative fixture repositories on empty or error states.
 */
const DaNangCommerceHost = ({
  children,
  onOpenConsultModal,
  repository,
  visibilityContext: visibilityContextOverride,
  entryRoute = '/destinations/da-nang',
  destinationId = 'da-nang',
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

  // Fetch live destination products from official Catalog API unless a test repository is injected
  const catalogRequest = useCatalog(
    repository ? null : catalogPaths.products({ destination: destinationId, privateTourPlacement: 'destination', limit: '50' })
  );
  const preview = useApprovedCatalogPreview(repository ? null : `/destinations/${destinationId}`);
  const previewItems = useMemo(() => Array.isArray(preview?.data?.items)
    ? preview.data.items.map(item => ({ ...item, previewHref: previewProductHref(item.id) }))
    : emptyItems, [preview]);
  const previewStays = useMemo(() => previewItems.filter(item => item.categoryId === 'accommodation'), [previewItems]);

  const rawCatalogItems = useMemo(() => {
    const merged = [...(catalogRequest.data?.items ?? []), ...previewItems];
    if (!merged.length) return emptyItems;
    const seen = new Map();
    for (const item of merged) {
      if (item?.id && !seen.has(item.id)) {
        seen.set(item.id, item);
      }
    }
    return Array.from(seen.values());
  }, [catalogRequest.data, previewItems]);

  const liveRepository = useMemo(
    () => createLiveCatalogRepository(destinationId, rawCatalogItems),
    [destinationId, rawCatalogItems]
  );

  const activeRepository = repository || liveRepository;
  const visibilityContext = useMemo(
    () => resolveDaNangCommerceVisibilityContext(visibilityContextOverride)
      ?? (previewItems.length ? createInternalPreviewContext() : undefined),
    [visibilityContextOverride, previewItems]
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
        destinationId: meta.destinationId || destinationId,
        category: meta.category,
        locale: langRef.current,
      });

      triggerConsultation(inquiryOptions, meta?.triggerElement || null);
    },
    [destinationId, triggerConsultation]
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
      rawCatalogItems,
      catalogLoading: catalogRequest.loading,
      catalogError: catalogRequest.error,
      retryCatalog: catalogRequest.retry,
      previewStays,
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
      rawCatalogItems,
      catalogRequest.loading,
      catalogRequest.error,
      catalogRequest.retry,
      previewStays,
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
    <div style={{ display: 'contents' }}>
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
    </div>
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
