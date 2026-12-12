import { PUBLICATION_STATUSES } from './productSchema.js';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Fail-Closed Publication & Visibility Policy
 *
 * Enforces the commercial safety boundary between illustrative/unverified
 * data and public production commerce.
 *
 * SECURITY LIMITATION:
 * Task 02 does NOT implement server-authenticated preview sessions.
 * `createInternalPreviewContext()` is an explicit in-memory test/internal
 * context constructor—NOT an authentication mechanism. It must never be
 * populated from URL query parameters, hashes, web storage, cookies, or
 * NODE_ENV alone, and illustrative fixtures must not be wired into public
 * production entry points without separate authorization.
 */

export const VISIBILITY_MODES = Object.freeze({
  PUBLIC: 'PUBLIC',
  INTERNAL_PREVIEW: 'INTERNAL_PREVIEW',
});

export const PUBLICATION_REASON_CODES = Object.freeze({
  VISIBLE_VERIFIED_PUBLISHED: 'VISIBLE_VERIFIED_PUBLISHED',
  VISIBLE_APPROVED_PUBLIC_DEMO: 'VISIBLE_APPROVED_PUBLIC_DEMO',
  VISIBLE_AUTHORIZED_PREVIEW: 'VISIBLE_AUTHORIZED_PREVIEW',
  VISIBLE_DOWNGRADED_ILLUSTRATIVE_PREVIEW: 'VISIBLE_DOWNGRADED_ILLUSTRATIVE_PREVIEW',
  HIDDEN_INVALID_PRODUCT: 'HIDDEN_INVALID_PRODUCT',
  HIDDEN_DRAFT: 'HIDDEN_DRAFT',
  HIDDEN_UNAVAILABLE: 'HIDDEN_UNAVAILABLE',
  HIDDEN_PREVIEW_IN_PUBLIC: 'HIDDEN_PREVIEW_IN_PUBLIC',
  HIDDEN_ILLUSTRATIVE_IN_PUBLIC: 'HIDDEN_ILLUSTRATIVE_IN_PUBLIC',
  HIDDEN_ILLUSTRATIVE_DISALLOWED: 'HIDDEN_ILLUSTRATIVE_DISALLOWED',
  HIDDEN_UNVERIFIED_PUBLISHED: 'HIDDEN_UNVERIFIED_PUBLISHED',
  HIDDEN_UNKNOWN_STATUS: 'HIDDEN_UNKNOWN_STATUS',
});

const UNTRUSTED_CONTEXT_KEYS = Object.freeze([
  'queryParam',
  'query',
  'searchParams',
  'urlHash',
  'hash',
  'localStorage',
  'sessionStorage',
  'cookie',
  'cookies',
  'nodeEnv',
  'userAgent',
]);

const INTERNAL_PREVIEW_TOKEN = Symbol.for('superez.commerce.internalPreviewAuthorized');

const DEFAULT_PUBLIC_CONTEXT = Object.freeze({
  mode: VISIBILITY_MODES.PUBLIC,
  allowIllustrative: false,
  isAuthorizedPreview: false,
  failedClosed: false,
});

const FAIL_CLOSED_PUBLIC_CONTEXT = Object.freeze({
  mode: VISIBILITY_MODES.PUBLIC,
  allowIllustrative: false,
  isAuthorizedPreview: false,
  failedClosed: true,
});

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Constructs an explicit internal/test preview visibility context.
 * Must NEVER be driven by untrusted browser inputs or NODE_ENV alone.
 */
export function createInternalPreviewContext({ allowIllustrative = true } = {}) {
  if (typeof allowIllustrative !== 'boolean') {
    return FAIL_CLOSED_PUBLIC_CONTEXT;
  }
  return Object.freeze({
    mode: VISIBILITY_MODES.INTERNAL_PREVIEW,
    allowIllustrative,
    [INTERNAL_PREVIEW_TOKEN]: true,
  });
}

/**
 * Resolves caller visibility context using strict fail-closed semantics.
 * Missing, malformed, unknown, or browser-tainted contexts resolve to PUBLIC.
 */
export function resolveVisibilityContext(rawContext) {
  if (rawContext === undefined) {
    return DEFAULT_PUBLIC_CONTEXT;
  }

  if (!isPlainObject(rawContext)) {
    return FAIL_CLOSED_PUBLIC_CONTEXT;
  }

  for (const untrustedKey of UNTRUSTED_CONTEXT_KEYS) {
    if (untrustedKey in rawContext) {
      return FAIL_CLOSED_PUBLIC_CONTEXT;
    }
  }

  if (rawContext.mode === VISIBILITY_MODES.PUBLIC) {
    return DEFAULT_PUBLIC_CONTEXT;
  }

  if (
    rawContext.mode === VISIBILITY_MODES.INTERNAL_PREVIEW &&
    rawContext[INTERNAL_PREVIEW_TOKEN] === true
  ) {
    return Object.freeze({
      mode: VISIBILITY_MODES.INTERNAL_PREVIEW,
      allowIllustrative: rawContext.allowIllustrative !== false,
      isAuthorizedPreview: true,
      failedClosed: false,
    });
  }

  return FAIL_CLOSED_PUBLIC_CONTEXT;
}

/**
 * Verifies explicit commercial approval metadata required for public sale/display.
 * Never inferred solely from dataSource === "API" or publicationStatus === "PUBLISHED".
 */
export function isCommerciallyVerified(product) {
  if (!isPlainObject(product)) return false;
  if (product.isIllustrative !== false) return false;
  if (product.publicationStatus !== PUBLICATION_STATUSES.PUBLISHED) return false;

  const verification = product.commercialVerification;
  if (!isPlainObject(verification)) return false;
  if (verification.isVerified !== true) return false;
  if (!isNonEmptyString(verification.pricingReference)) return false;
  if (!isNonEmptyString(verification.verifiedBy)) return false;

  return true;
}

/**
 * Evaluates product publication & visibility rules against the resolved context.
 */
export function evaluateProductPublication(product, rawContext) {
  const context = resolveVisibilityContext(rawContext);

  if (!isPlainObject(product) || typeof product.isIllustrative !== 'boolean') {
    return Object.freeze({
      visible: false,
      contextMode: context.mode,
      effectivePublicationStatus: PUBLICATION_STATUSES.UNAVAILABLE,
      wasDowngradedFromPublished: false,
      isCommerciallyVerified: false,
      requiresIllustrativeWarning: false,
      reasonCode: PUBLICATION_REASON_CODES.HIDDEN_INVALID_PRODUCT,
    });
  }

  const rawStatus = product.publicationStatus;
  const illustrative = product.isIllustrative === true;

  if (rawStatus === PUBLICATION_STATUSES.DRAFT) {
    return Object.freeze({
      visible: false,
      contextMode: context.mode,
      effectivePublicationStatus: PUBLICATION_STATUSES.DRAFT,
      wasDowngradedFromPublished: false,
      isCommerciallyVerified: false,
      requiresIllustrativeWarning: illustrative,
      reasonCode: PUBLICATION_REASON_CODES.HIDDEN_DRAFT,
    });
  }

  if (rawStatus === PUBLICATION_STATUSES.UNAVAILABLE) {
    return Object.freeze({
      visible: false,
      contextMode: context.mode,
      effectivePublicationStatus: PUBLICATION_STATUSES.UNAVAILABLE,
      wasDowngradedFromPublished: false,
      isCommerciallyVerified: false,
      requiresIllustrativeWarning: illustrative,
      reasonCode: PUBLICATION_REASON_CODES.HIDDEN_UNAVAILABLE,
    });
  }

  const approvedPublicDemo = illustrative && product.publicDemoApproved === true &&
    product.salesStatus === 'closed' && product.bookingMode === 'UNAVAILABLE' &&
    product.destinationIds?.length === 1 && product.destinationIds[0] === 'da-nang';
  const wasDowngradedFromPublished =
    illustrative && !approvedPublicDemo && rawStatus === PUBLICATION_STATUSES.PUBLISHED;
  const effectiveStatus = wasDowngradedFromPublished
    ? PUBLICATION_STATUSES.PREVIEW
    : rawStatus;

  if (effectiveStatus === PUBLICATION_STATUSES.PREVIEW) {
    if (context.mode !== VISIBILITY_MODES.INTERNAL_PREVIEW || !context.isAuthorizedPreview) {
      return Object.freeze({
        visible: false,
        contextMode: context.mode,
        effectivePublicationStatus: PUBLICATION_STATUSES.PREVIEW,
        wasDowngradedFromPublished,
        isCommerciallyVerified: false,
        requiresIllustrativeWarning: illustrative,
        reasonCode: illustrative
          ? PUBLICATION_REASON_CODES.HIDDEN_ILLUSTRATIVE_IN_PUBLIC
          : PUBLICATION_REASON_CODES.HIDDEN_PREVIEW_IN_PUBLIC,
      });
    }

    if (illustrative && !context.allowIllustrative) {
      return Object.freeze({
        visible: false,
        contextMode: context.mode,
        effectivePublicationStatus: PUBLICATION_STATUSES.PREVIEW,
        wasDowngradedFromPublished,
        isCommerciallyVerified: false,
        requiresIllustrativeWarning: true,
        reasonCode: PUBLICATION_REASON_CODES.HIDDEN_ILLUSTRATIVE_DISALLOWED,
      });
    }

    return Object.freeze({
      visible: true,
      contextMode: context.mode,
      effectivePublicationStatus: PUBLICATION_STATUSES.PREVIEW,
      wasDowngradedFromPublished,
      isCommerciallyVerified: false,
      requiresIllustrativeWarning: illustrative,
      reasonCode: wasDowngradedFromPublished
        ? PUBLICATION_REASON_CODES.VISIBLE_DOWNGRADED_ILLUSTRATIVE_PREVIEW
        : PUBLICATION_REASON_CODES.VISIBLE_AUTHORIZED_PREVIEW,
    });
  }

  if (effectiveStatus === PUBLICATION_STATUSES.PUBLISHED) {
    if (approvedPublicDemo) {
      return Object.freeze({
        visible: true,
        contextMode: context.mode,
        effectivePublicationStatus: PUBLICATION_STATUSES.PUBLISHED,
        wasDowngradedFromPublished: false,
        isCommerciallyVerified: false,
        requiresIllustrativeWarning: true,
        reasonCode: PUBLICATION_REASON_CODES.VISIBLE_APPROVED_PUBLIC_DEMO,
      });
    }
    const verified = isCommerciallyVerified(product);
    if (!verified) {
      return Object.freeze({
        visible: false,
        contextMode: context.mode,
        effectivePublicationStatus: PUBLICATION_STATUSES.PUBLISHED,
        wasDowngradedFromPublished: false,
        isCommerciallyVerified: false,
        requiresIllustrativeWarning: false,
        reasonCode: PUBLICATION_REASON_CODES.HIDDEN_UNVERIFIED_PUBLISHED,
      });
    }

    return Object.freeze({
      visible: true,
      contextMode: context.mode,
      effectivePublicationStatus: PUBLICATION_STATUSES.PUBLISHED,
      wasDowngradedFromPublished: false,
      isCommerciallyVerified: true,
      requiresIllustrativeWarning: false,
      reasonCode: PUBLICATION_REASON_CODES.VISIBLE_VERIFIED_PUBLISHED,
    });
  }

  return Object.freeze({
    visible: false,
    contextMode: context.mode,
    effectivePublicationStatus: PUBLICATION_STATUSES.UNAVAILABLE,
    wasDowngradedFromPublished: false,
    isCommerciallyVerified: false,
    requiresIllustrativeWarning: illustrative,
    reasonCode: PUBLICATION_REASON_CODES.HIDDEN_UNKNOWN_STATUS,
  });
}

export function isProductVisible(product, rawContext) {
  return evaluateProductPublication(product, rawContext).visible;
}
