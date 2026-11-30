import {
  CANONICAL_DESTINATIONS,
  INTENDED_BOOKING_MODES,
  PUBLICATION_STATUSES,
  validateProduct,
} from '../catalog/productSchema.js';
import { evaluateProductPublication } from '../catalog/publicationPolicy.js';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Booking Mode & Runtime Capability Resolver
 *
 * Strictly separates business intention (`intendedBookingMode`) from verified
 * system capabilities (`effectiveBookingMode`, `actionAvailability`).
 * Never mutates product metadata, never simulates checkout/payment/inventory/QR,
 * and never enables live submission for Da Nang or illustrative products.
 */

export const EFFECTIVE_BOOKING_MODES = Object.freeze({
  INSTANT_BOOKING: 'INSTANT_BOOKING',
  REQUEST_BOOKING: 'REQUEST_BOOKING',
  REQUEST_QUOTE: 'REQUEST_QUOTE',
  CONSULTATION: 'CONSULTATION',
});

export const ACTION_AVAILABILITY = Object.freeze({
  LIVE_ACTION_AVAILABLE: 'LIVE_ACTION_AVAILABLE',
  PREVIEW_ONLY: 'PREVIEW_ONLY',
  UNAVAILABLE: 'UNAVAILABLE',
});

export const BOOKING_REASON_CODES = Object.freeze({
  INVALID_PRODUCT: 'INVALID_PRODUCT',
  INVALID_CAPABILITY_CONFIG: 'INVALID_CAPABILITY_CONFIG',
  PRODUCT_NOT_VISIBLE: 'PRODUCT_NOT_VISIBLE',
  PREVIEW_CONSULTATION_ONLY: 'PREVIEW_CONSULTATION_ONLY',
  LIVE_INSTANT_BOOKING_ENABLED: 'LIVE_INSTANT_BOOKING_ENABLED',
  LIVE_REQUEST_BOOKING_ENABLED: 'LIVE_REQUEST_BOOKING_ENABLED',
  LIVE_CONSULTATION_ENABLED: 'LIVE_CONSULTATION_ENABLED',
  DOWNGRADED_TO_LIVE_REQUEST_BOOKING: 'DOWNGRADED_TO_LIVE_REQUEST_BOOKING',
  DOWNGRADED_TO_LIVE_CONSULTATION: 'DOWNGRADED_TO_LIVE_CONSULTATION',
  DESTINATION_LIVE_SUBMISSION_DISABLED: 'DESTINATION_LIVE_SUBMISSION_DISABLED',
  ENTRY_ROUTE_NOT_SUPPORTED: 'ENTRY_ROUTE_NOT_SUPPORTED',
  NO_SUPPORTED_CAPABILITY: 'NO_SUPPORTED_CAPABILITY',
});

/**
 * Default verified runtime capabilities matching the live audited repository:
 * - Zero checkout, payment, inventory, instant-booking, request-booking, or voucher systems.
 * - Live consultation persistence is disabled by default in public runtime (and restricted
 *   in `@superez/api` exclusively to Hanoi when dev synthetic env gates are active).
 * - Non-submitting preview consultation modal is available only for visible preview items.
 */
export const DEFAULT_RUNTIME_CAPABILITIES = Object.freeze({
  instantBookingDestinations: Object.freeze([]),
  requestBookingDestinations: Object.freeze([]),
  checkoutEnabled: false,
  paymentEnabled: false,
  liveInventoryEnabled: false,
  voucherIssuanceEnabled: false,
  liveConsultationDestinations: Object.freeze([]),
  liveConsultationRoutes: Object.freeze(['/', '/destinations/ha-noi', '/destinations/hanoi']),
  previewConsultationDestinations: CANONICAL_DESTINATIONS,
});

const ALLOWED_CAPABILITY_KEYS = new Set([
  'instantBookingDestinations',
  'requestBookingDestinations',
  'checkoutEnabled',
  'paymentEnabled',
  'liveInventoryEnabled',
  'voucherIssuanceEnabled',
  'liveConsultationDestinations',
  'liveConsultationRoutes',
  'previewConsultationDestinations',
]);

const DESTINATION_SET = new Set(CANONICAL_DESTINATIONS);
const BOOKING_MODE_SET = new Set(Object.values(INTENDED_BOOKING_MODES));

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isValidDestinationList(list) {
  return Array.isArray(list) && list.every((d) => typeof d === 'string' && DESTINATION_SET.has(d));
}

function isValidRouteList(list) {
  return Array.isArray(list) && list.every((r) => typeof r === 'string' && r.startsWith('/'));
}

function normalizeCapabilities(rawCapabilities) {
  if (rawCapabilities === undefined) {
    return { valid: true, capabilities: DEFAULT_RUNTIME_CAPABILITIES };
  }
  if (!isPlainObject(rawCapabilities)) {
    return { valid: false, capabilities: null };
  }

  for (const key of Object.keys(rawCapabilities)) {
    if (!ALLOWED_CAPABILITY_KEYS.has(key)) {
      return { valid: false, capabilities: null };
    }
  }

  const merged = {
    instantBookingDestinations:
      rawCapabilities.instantBookingDestinations ??
      DEFAULT_RUNTIME_CAPABILITIES.instantBookingDestinations,
    requestBookingDestinations:
      rawCapabilities.requestBookingDestinations ??
      DEFAULT_RUNTIME_CAPABILITIES.requestBookingDestinations,
    checkoutEnabled:
      rawCapabilities.checkoutEnabled ?? DEFAULT_RUNTIME_CAPABILITIES.checkoutEnabled,
    paymentEnabled:
      rawCapabilities.paymentEnabled ?? DEFAULT_RUNTIME_CAPABILITIES.paymentEnabled,
    liveInventoryEnabled:
      rawCapabilities.liveInventoryEnabled ?? DEFAULT_RUNTIME_CAPABILITIES.liveInventoryEnabled,
    voucherIssuanceEnabled:
      rawCapabilities.voucherIssuanceEnabled ??
      DEFAULT_RUNTIME_CAPABILITIES.voucherIssuanceEnabled,
    liveConsultationDestinations:
      rawCapabilities.liveConsultationDestinations ??
      DEFAULT_RUNTIME_CAPABILITIES.liveConsultationDestinations,
    liveConsultationRoutes:
      rawCapabilities.liveConsultationRoutes ??
      DEFAULT_RUNTIME_CAPABILITIES.liveConsultationRoutes,
    previewConsultationDestinations:
      rawCapabilities.previewConsultationDestinations ??
      DEFAULT_RUNTIME_CAPABILITIES.previewConsultationDestinations,
  };

  if (
    !isValidDestinationList(merged.instantBookingDestinations) ||
    !isValidDestinationList(merged.requestBookingDestinations) ||
    !isValidDestinationList(merged.liveConsultationDestinations) ||
    !isValidDestinationList(merged.previewConsultationDestinations) ||
    !isValidRouteList(merged.liveConsultationRoutes) ||
    typeof merged.checkoutEnabled !== 'boolean' ||
    typeof merged.paymentEnabled !== 'boolean' ||
    typeof merged.liveInventoryEnabled !== 'boolean' ||
    typeof merged.voucherIssuanceEnabled !== 'boolean'
  ) {
    return { valid: false, capabilities: null };
  }

  return { valid: true, capabilities: merged };
}

function makeResolution({
  intendedBookingMode = null,
  effectiveBookingMode = null,
  actionAvailability = ACTION_AVAILABILITY.UNAVAILABLE,
  canSubmit = false,
  canCheckout = false,
  canPay = false,
  canReserveInventory = false,
  canIssueVoucher = false,
  reasonCode,
}) {
  return Object.freeze({
    intendedBookingMode,
    effectiveBookingMode,
    actionAvailability,
    canSubmit,
    canCheckout,
    canPay,
    canReserveInventory,
    canIssueVoucher,
    reasonCode,
  });
}

/**
 * Resolves the permitted booking action for a product without mutating the product.
 */
export function resolveBookingCapability(
  product,
  {
    visibilityContext,
    entryRoute = null,
    runtimeCapabilities = DEFAULT_RUNTIME_CAPABILITIES,
  } = {}
) {
  if (!isPlainObject(product) || !BOOKING_MODE_SET.has(product.intendedBookingMode)) {
    return makeResolution({
      intendedBookingMode: product?.intendedBookingMode ?? null,
      reasonCode: BOOKING_REASON_CODES.INVALID_PRODUCT,
    });
  }

  const { intendedBookingMode, destinationId } = product;

  const capCheck = normalizeCapabilities(runtimeCapabilities);
  if (!capCheck.valid) {
    return makeResolution({
      intendedBookingMode,
      reasonCode: BOOKING_REASON_CODES.INVALID_CAPABILITY_CONFIG,
    });
  }
  const caps = capCheck.capabilities;

  const pub = evaluateProductPublication(product, visibilityContext);
  if (!pub.visible) {
    return makeResolution({
      intendedBookingMode,
      reasonCode: BOOKING_REASON_CODES.PRODUCT_NOT_VISIBLE,
    });
  }

  // Structural validation check (except allowing defensive downgrade test cases handled by pub)
  if (!pub.wasDowngradedFromPublished) {
    const schemaCheck = validateProduct(product);
    if (!schemaCheck.valid) {
      return makeResolution({
        intendedBookingMode,
        reasonCode: BOOKING_REASON_CODES.INVALID_PRODUCT,
      });
    }
  }

  // Illustrative or PREVIEW products can NEVER execute live submissions, payments, or reservations
  if (
    product.isIllustrative === true ||
    pub.effectivePublicationStatus === PUBLICATION_STATUSES.PREVIEW
  ) {
    if (caps.previewConsultationDestinations.includes(destinationId)) {
      return makeResolution({
        intendedBookingMode,
        effectiveBookingMode: EFFECTIVE_BOOKING_MODES.CONSULTATION,
        actionAvailability: ACTION_AVAILABILITY.PREVIEW_ONLY,
        canSubmit: false,
        reasonCode: BOOKING_REASON_CODES.PREVIEW_CONSULTATION_ONLY,
      });
    }

    return makeResolution({
      intendedBookingMode,
      reasonCode: BOOKING_REASON_CODES.NO_SUPPORTED_CAPABILITY,
    });
  }

  // Verified PUBLISHED non-illustrative product capability evaluation
  const canInstantForDest =
    caps.instantBookingDestinations.includes(destinationId) &&
    caps.checkoutEnabled &&
    caps.paymentEnabled &&
    caps.liveInventoryEnabled;

  const canRequestBookingForDest = caps.requestBookingDestinations.includes(destinationId);

  const routeSupportedForLiveConsult =
    entryRoute === null ||
    (typeof entryRoute === 'string' && caps.liveConsultationRoutes.includes(entryRoute));

  const canLiveConsultForDest =
    caps.liveConsultationDestinations.includes(destinationId) && routeSupportedForLiveConsult;

  if (intendedBookingMode === INTENDED_BOOKING_MODES.INSTANT_BOOKING) {
    if (canInstantForDest) {
      return makeResolution({
        intendedBookingMode,
        effectiveBookingMode: EFFECTIVE_BOOKING_MODES.INSTANT_BOOKING,
        actionAvailability: ACTION_AVAILABILITY.LIVE_ACTION_AVAILABLE,
        canSubmit: true,
        canCheckout: true,
        canPay: true,
        canReserveInventory: true,
        canIssueVoucher: caps.voucherIssuanceEnabled,
        reasonCode: BOOKING_REASON_CODES.LIVE_INSTANT_BOOKING_ENABLED,
      });
    }
    if (canRequestBookingForDest) {
      return makeResolution({
        intendedBookingMode,
        effectiveBookingMode: EFFECTIVE_BOOKING_MODES.REQUEST_BOOKING,
        actionAvailability: ACTION_AVAILABILITY.LIVE_ACTION_AVAILABLE,
        canSubmit: true,
        reasonCode: BOOKING_REASON_CODES.DOWNGRADED_TO_LIVE_REQUEST_BOOKING,
      });
    }
    if (canLiveConsultForDest) {
      return makeResolution({
        intendedBookingMode,
        effectiveBookingMode: EFFECTIVE_BOOKING_MODES.CONSULTATION,
        actionAvailability: ACTION_AVAILABILITY.LIVE_ACTION_AVAILABLE,
        canSubmit: true,
        reasonCode: BOOKING_REASON_CODES.DOWNGRADED_TO_LIVE_CONSULTATION,
      });
    }
  } else if (intendedBookingMode === INTENDED_BOOKING_MODES.REQUEST_BOOKING) {
    if (canRequestBookingForDest) {
      return makeResolution({
        intendedBookingMode,
        effectiveBookingMode: EFFECTIVE_BOOKING_MODES.REQUEST_BOOKING,
        actionAvailability: ACTION_AVAILABILITY.LIVE_ACTION_AVAILABLE,
        canSubmit: true,
        reasonCode: BOOKING_REASON_CODES.LIVE_REQUEST_BOOKING_ENABLED,
      });
    }
    if (canLiveConsultForDest) {
      return makeResolution({
        intendedBookingMode,
        effectiveBookingMode: EFFECTIVE_BOOKING_MODES.CONSULTATION,
        actionAvailability: ACTION_AVAILABILITY.LIVE_ACTION_AVAILABLE,
        canSubmit: true,
        reasonCode: BOOKING_REASON_CODES.DOWNGRADED_TO_LIVE_CONSULTATION,
      });
    }
  } else if (
    intendedBookingMode === INTENDED_BOOKING_MODES.REQUEST_QUOTE ||
    intendedBookingMode === INTENDED_BOOKING_MODES.CONSULTATION
  ) {
    if (canLiveConsultForDest) {
      return makeResolution({
        intendedBookingMode,
        effectiveBookingMode:
          intendedBookingMode === INTENDED_BOOKING_MODES.REQUEST_QUOTE
            ? EFFECTIVE_BOOKING_MODES.REQUEST_QUOTE
            : EFFECTIVE_BOOKING_MODES.CONSULTATION,
        actionAvailability: ACTION_AVAILABILITY.LIVE_ACTION_AVAILABLE,
        canSubmit: true,
        reasonCode: BOOKING_REASON_CODES.LIVE_CONSULTATION_ENABLED,
      });
    }
  }

  // Route mismatch check when destination supports live consult but entryRoute is disallowed
  if (
    caps.liveConsultationDestinations.includes(destinationId) &&
    !routeSupportedForLiveConsult
  ) {
    if (caps.previewConsultationDestinations.includes(destinationId)) {
      return makeResolution({
        intendedBookingMode,
        effectiveBookingMode: EFFECTIVE_BOOKING_MODES.CONSULTATION,
        actionAvailability: ACTION_AVAILABILITY.PREVIEW_ONLY,
        canSubmit: false,
        reasonCode: BOOKING_REASON_CODES.ENTRY_ROUTE_NOT_SUPPORTED,
      });
    }
    return makeResolution({
      intendedBookingMode,
      reasonCode: BOOKING_REASON_CODES.ENTRY_ROUTE_NOT_SUPPORTED,
    });
  }

  // Fallback to non-submitting preview consultation modal when destination supports preview UI
  if (caps.previewConsultationDestinations.includes(destinationId)) {
    return makeResolution({
      intendedBookingMode,
      effectiveBookingMode: EFFECTIVE_BOOKING_MODES.CONSULTATION,
      actionAvailability: ACTION_AVAILABILITY.PREVIEW_ONLY,
      canSubmit: false,
      reasonCode: BOOKING_REASON_CODES.DESTINATION_LIVE_SUBMISSION_DISABLED,
    });
  }

  return makeResolution({
    intendedBookingMode,
    reasonCode: BOOKING_REASON_CODES.NO_SUPPORTED_CAPABILITY,
  });
}
