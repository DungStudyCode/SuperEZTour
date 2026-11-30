import { useState, useCallback, useMemo, useRef } from 'react';
import { isValidCalendarDate } from '@superez/contracts';
import { OPTION_GROUP_KINDS, PRICING_MODELS } from '../catalog/productSchema.js';
import { isProductVisible } from '../catalog/publicationPolicy.js';
import {
  calculateProductPrice,
  getProductStartingPrice,
} from '../pricing/priceCalculator.js';
import { resolveBookingCapability } from '../booking/bookingModeResolver.js';
import { getProductDetailRoute } from '../booking/productRoutingPolicy.js';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Quick Preview State, Option Selection & Scroll Snapshot Hook
 *
 * Key Invariants:
 * 1. Selections are keyed strictly by `product.id` (NOT by locale/language), so
 *    toggling KO <-> VI preserves 100% of selected options, guest counts, child
 *    heights, vehicle choices,departure date, and calculated integer KRW totals.
 * 2. Fail-closed visibility: `openQuickPreview()` refuses to open any product
 *    hidden by `publicationPolicy` (e.g. illustrative fixtures in `PUBLIC` mode).
 * 3. Captures `{ scrollY, sectionId, productId, triggerElement }` on open for
 *    exact scroll and focus restoration on close.
 */

function defaultHeightForChildPolicy(childPolicy) {
  if (childPolicy?.mode !== 'HEIGHT_BANDS' || !Array.isArray(childPolicy.bands)) {
    return 110;
  }
  const fixedNonZeroBand =
    childPolicy.bands.find((b) => b.pricingRule === 'FIXED' && b.unitPrice > 0) ||
    childPolicy.bands[0];
  if (!fixedNonZeroBand) return 110;
  return Math.round((fixedNonZeroBand.minHeightCm + fixedNonZeroBand.maxHeightCm) / 2);
}

/**
 * Pure helper: creates an initial valid selection object matching a product's
 * own `pricingConfig` and `optionGroups` without hardcoding Da Nang assumptions.
 */
export function createDefaultProductSelection(product) {
  if (!product || typeof product !== 'object') {
    return { options: {}, requestedDate: '' };
  }

  const options = {};
  if (Array.isArray(product.optionGroups)) {
    for (const group of product.optionGroups) {
      if (group.kind === OPTION_GROUP_KINDS.SINGLE_SELECT) {
        if (group.required && group.options?.length > 0) {
          options[group.id] = group.options[0].id;
        }
      } else if (group.kind === OPTION_GROUP_KINDS.MULTI_ADDON) {
        options[group.id] = [];
      }
    }
  }

  const cfg = product.pricingConfig || {};
  const model = cfg.model;

  if (model === PRICING_MODELS.TIERED_PER_PERSON) {
    const initialAdults = cfg.basisGroupSize || cfg.minAdults || 2;
    return {
      adults: initialAdults,
      children: 0,
      childHeightsCm: [],
      options,
      requestedDate: '',
    };
  }

  if (model === PRICING_MODELS.PER_PERSON) {
    const minG = cfg.minGuests || 1;
    const maxG = cfg.maxGuests || 12;
    const initialAdults = Math.min(maxG, Math.max(minG, 2));
    return {
      adults: initialAdults,
      children: 0,
      childHeightsCm: [],
      options,
      requestedDate: '',
    };
  }

  if (model === PRICING_MODELS.PER_VEHICLE) {
    const vehicleGroup = product.optionGroups?.find(
      (g) => g.id === cfg.vehicleOptionGroupId
    );
    const firstOptCapacity = vehicleGroup?.options?.[0]?.maxPassengers || 2;
    return {
      passengers: Math.min(2, firstOptCapacity),
      vehicles: cfg.minVehicles || 1,
      options,
      requestedDate: '',
    };
  }

  if (model === PRICING_MODELS.PER_UNIT) {
    return {
      quantity: cfg.minQuantity || 1,
      options,
      requestedDate: '',
    };
  }

  return {
    adults: 2,
    children: 0,
    options,
    requestedDate: '',
  };
}

/**
 * Pure helper: strips UI-only empty `requestedDate` before invoking `calculateProductPrice`
 * so blank optional dates never trigger `INVALID_REQUESTED_DATE`.
 */
export function normalizeSelectionForCalculator(product, rawSelection) {
  const base =
    rawSelection && typeof rawSelection === 'object'
      ? rawSelection
      : createDefaultProductSelection(product);

  const model = product?.pricingConfig?.model;
  const cleaned = {};

  if (
    model === PRICING_MODELS.TIERED_PER_PERSON ||
    model === PRICING_MODELS.PER_PERSON
  ) {
    cleaned.adults = base.adults;
    cleaned.children = base.children ?? 0;
    if (Array.isArray(base.childHeightsCm) && cleaned.children > 0) {
      cleaned.childHeightsCm = [...base.childHeightsCm];
    }
  } else if (model === PRICING_MODELS.PER_VEHICLE) {
    cleaned.passengers = base.passengers;
    cleaned.vehicles = base.vehicles ?? (product?.pricingConfig?.minVehicles || 1);
  } else if (model === PRICING_MODELS.PER_UNIT) {
    cleaned.quantity = base.quantity;
  } else {
    if (base.adults !== undefined) cleaned.adults = base.adults;
    if (base.children !== undefined) cleaned.children = base.children;
  }

  if (base.options && typeof base.options === 'object') {
    cleaned.options = { ...base.options };
  }

  if (
    typeof base.requestedDate === 'string' &&
    base.requestedDate.trim().length > 0 &&
    isValidCalendarDate(base.requestedDate.trim())
  ) {
    cleaned.requestedDate = base.requestedDate.trim();
  }

  return cleaned;
}

/**
 * Pure helper: updates a `SINGLE_SELECT` or `MULTI_ADDON` option value immutably.
 */
export function updateOptionInSelection(product, prevSelection, groupId, optionId) {
  const base = prevSelection || createDefaultProductSelection(product);
  const group = product?.optionGroups?.find((g) => g.id === groupId);
  if (!group) return base;

  const prevOptions = { ...(base.options || {}) };

  if (group.kind === OPTION_GROUP_KINDS.MULTI_ADDON) {
    const currentList = Array.isArray(prevOptions[groupId]) ? prevOptions[groupId] : [];
    const exists = currentList.includes(optionId);
    prevOptions[groupId] = exists
      ? currentList.filter((id) => id !== optionId)
      : [...currentList, optionId];
  } else {
    prevOptions[groupId] = optionId;
  }

  return {
    ...base,
    options: prevOptions,
  };
}

/**
 * Pure helper: updates child count and keeps `childHeightsCm` synchronized when
 * the product uses height-band child pricing.
 */
export function updateChildCountInSelection(product, prevSelection, nextChildren) {
  const base = prevSelection || createDefaultProductSelection(product);
  const clamped = Math.max(0, Math.min(20, Number.isSafeInteger(nextChildren) ? nextChildren : 0));
  const childPolicy = product?.pricingConfig?.childPolicy;

  if (childPolicy?.enabled && childPolicy.mode === 'HEIGHT_BANDS') {
    const existing = Array.isArray(base.childHeightsCm) ? base.childHeightsCm : [];
    const defaultCm = defaultHeightForChildPolicy(childPolicy);
    const nextHeights = Array.from({ length: clamped }, (_, idx) =>
      Number.isSafeInteger(existing[idx]) ? existing[idx] : defaultCm
    );
    return {
      ...base,
      children: clamped,
      childHeightsCm: nextHeights,
    };
  }

  return {
    ...base,
    children: clamped,
    childHeightsCm: [],
  };
}

/**
 * Pure helper: updates a single child's height (cm) at `childIndex` immutably.
 */
export function updateChildHeightInSelection(product, prevSelection, childIndex, heightCm) {
  const base = prevSelection || createDefaultProductSelection(product);
  const existing = Array.isArray(base.childHeightsCm) ? [...base.childHeightsCm] : [];
  if (childIndex < 0 || childIndex >= existing.length) return base;
  if (!Number.isSafeInteger(heightCm) || heightCm < 0 || heightCm > 240) return base;

  existing[childIndex] = heightCm;
  return {
    ...base,
    childHeightsCm: existing,
  };
}

export function captureScrollSnapshot({ productId = null, sectionId = null, triggerElement = null } = {}) {
  const scrollY = typeof window !== 'undefined' && typeof window.scrollY === 'number' ? window.scrollY : 0;
  const fallbackTrigger =
    triggerElement ||
    (typeof document !== 'undefined' ? document.activeElement : null);

  return {
    scrollY,
    sectionId,
    productId,
    triggerElement: fallbackTrigger,
  };
}

/**
 * React hook managing Quick Preview product state, product-keyed option persistence
 * across KO/VI toggles, live pricing evaluation, and scroll/focus snapshot metadata.
 */
export function useCommerceQuickPreview({
  visibilityContext,
  entryRoute = '/destinations/da-nang',
} = {}) {
  const [activeProduct, setActiveProduct] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectionsByProductId, setSelectionsByProductId] = useState({});
  const scrollSnapshotRef = useRef({
    scrollY: 0,
    sectionId: null,
    productId: null,
    triggerElement: null,
  });

  const openQuickPreview = useCallback(
    (product, meta = {}) => {
      if (!product || !isProductVisible(product, visibilityContext)) {
        return false;
      }

      scrollSnapshotRef.current = captureScrollSnapshot({
        productId: product.id,
        sectionId: meta?.sectionId || null,
        triggerElement: meta?.triggerElement || null,
      });

      setSelectionsByProductId((prev) => {
        if (prev[product.id]) return prev;
        return {
          ...prev,
          [product.id]: createDefaultProductSelection(product),
        };
      });

      setActiveProduct(product);
      setIsOpen(true);
      return true;
    },
    [visibilityContext]
  );

  const closeQuickPreview = useCallback(() => {
    setIsOpen(false);
  }, []);

  const activeSelection = useMemo(() => {
    if (!activeProduct) return null;
    return (
      selectionsByProductId[activeProduct.id] ||
      createDefaultProductSelection(activeProduct)
    );
  }, [activeProduct, selectionsByProductId]);

  const mutateActiveSelection = useCallback(
    (updater) => {
      if (!activeProduct) return;
      const pid = activeProduct.id;
      setSelectionsByProductId((prev) => {
        const current = prev[pid] || createDefaultProductSelection(activeProduct);
        const next = updater(current, activeProduct);
        return { ...prev, [pid]: next };
      });
    },
    [activeProduct]
  );

  const setOption = useCallback(
    (groupId, optionId) => {
      mutateActiveSelection((curr, prod) =>
        updateOptionInSelection(prod, curr, groupId, optionId)
      );
    },
    [mutateActiveSelection]
  );

  const setAdults = useCallback(
    (nextAdults) => {
      const clamped = Math.max(1, Math.min(30, Number.isSafeInteger(nextAdults) ? nextAdults : 1));
      mutateActiveSelection((curr) => ({ ...curr, adults: clamped }));
    },
    [mutateActiveSelection]
  );

  const setChildren = useCallback(
    (nextChildren) => {
      mutateActiveSelection((curr, prod) =>
        updateChildCountInSelection(prod, curr, nextChildren)
      );
    },
    [mutateActiveSelection]
  );

  const setChildHeight = useCallback(
    (childIndex, heightCm) => {
      mutateActiveSelection((curr, prod) =>
        updateChildHeightInSelection(prod, curr, childIndex, heightCm)
      );
    },
    [mutateActiveSelection]
  );

  const setPassengers = useCallback(
    (nextPassengers) => {
      const clamped = Math.max(
        1,
        Math.min(30, Number.isSafeInteger(nextPassengers) ? nextPassengers : 1)
      );
      mutateActiveSelection((curr) => ({ ...curr, passengers: clamped }));
    },
    [mutateActiveSelection]
  );

  const setVehicles = useCallback(
    (nextVehicles) => {
      const clamped = Math.max(
        1,
        Math.min(10, Number.isSafeInteger(nextVehicles) ? nextVehicles : 1)
      );
      mutateActiveSelection((curr) => ({ ...curr, vehicles: clamped }));
    },
    [mutateActiveSelection]
  );

  const setQuantity = useCallback(
    (nextQuantity) => {
      const clamped = Math.max(
        1,
        Math.min(30, Number.isSafeInteger(nextQuantity) ? nextQuantity : 1)
      );
      mutateActiveSelection((curr) => ({ ...curr, quantity: clamped }));
    },
    [mutateActiveSelection]
  );

  const setRequestedDate = useCallback(
    (nextDateString) => {
      const val = typeof nextDateString === 'string' ? nextDateString.trim() : '';
      mutateActiveSelection((curr) => ({ ...curr, requestedDate: val }));
    },
    [mutateActiveSelection]
  );

  const resetSelection = useCallback(() => {
    if (!activeProduct) return;
    setSelectionsByProductId((prev) => ({
      ...prev,
      [activeProduct.id]: createDefaultProductSelection(activeProduct),
    }));
  }, [activeProduct]);

  const calculationOutcome = useMemo(() => {
    if (!activeProduct) return null;
    const normalized = normalizeSelectionForCalculator(activeProduct, activeSelection);
    return calculateProductPrice(activeProduct, normalized);
  }, [activeProduct, activeSelection]);

  const startingPriceOutcome = useMemo(() => {
    if (!activeProduct) return null;
    return getProductStartingPrice(activeProduct);
  }, [activeProduct]);

  const bookingCapability = useMemo(() => {
    if (!activeProduct) return null;
    return resolveBookingCapability(activeProduct, {
      visibilityContext,
      entryRoute,
    });
  }, [activeProduct, visibilityContext, entryRoute]);

  const detailRoute = useMemo(() => {
    if (!activeProduct) return null;
    return getProductDetailRoute(activeProduct, { visibilityContext });
  }, [activeProduct, visibilityContext]);

  return {
    isOpen: Boolean(isOpen && activeProduct && isProductVisible(activeProduct, visibilityContext)),
    activeProduct,
    activeSelection,
    selectionsByProductId,
    calculationOutcome,
    startingPriceOutcome,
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
  };
}
