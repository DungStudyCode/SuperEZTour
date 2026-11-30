import { PRODUCT_CATEGORIES, validateProduct } from '../catalog/productSchema.js';
import { evaluateProductPublication } from '../catalog/publicationPolicy.js';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Fail-Closed Product Routing Policy
 *
 * Current Reality (Audited):
 * `apps/web/src/App.jsx` registers zero Product Detail Page (PDP) or Category
 * Listing routes. Until PDP routes are implemented and verified in `App.jsx`,
 * `getProductDetailRoute(product)` MUST return `null`—never `'/'` and never an
 * unverified `product.detailRoute` fixture string.
 */

export const PROPOSED_CANONICAL_ROUTE_TEMPLATES = Object.freeze({
  [PRODUCT_CATEGORIES.PRIVATE_PACKAGE]: '/private-packages/:slug',
  [PRODUCT_CATEGORIES.DAILY_TOUR]: '/daily-tours/:slug',
  [PRODUCT_CATEGORIES.VOUCHER]: '/travel-services/:serviceSegment/:slug',
  [PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL]: '/travel-services/:serviceSegment/:slug',
});

const SUBTYPE_SERVICE_SEGMENTS = Object.freeze({
  DINING: 'vouchers',
  WELLNESS: 'vouchers',
  AIRPORT_TRANSFER: 'transfers',
  ESIM: 'esim',
  FAST_TRACK: 'fast-track',
  TICKET: 'tickets',
  LOCAL_GUIDE: 'guides',
});

export const DEFAULT_ROUTING_CAPABILITIES = Object.freeze({
  pdpRoutesRegistered: false,
  enabledCategories: Object.freeze([]),
});

const ALLOWED_ROUTING_KEYS = new Set(['pdpRoutesRegistered', 'enabledCategories']);
const CATEGORY_SET = new Set(Object.values(PRODUCT_CATEGORIES));

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function normalizeRoutingCapabilities(raw) {
  if (raw === undefined) {
    return DEFAULT_ROUTING_CAPABILITIES;
  }
  if (!isPlainObject(raw)) {
    return null;
  }
  for (const key of Object.keys(raw)) {
    if (!ALLOWED_ROUTING_KEYS.has(key)) {
      return null;
    }
  }
  if (typeof raw.pdpRoutesRegistered !== 'boolean') {
    return null;
  }
  if (
    !Array.isArray(raw.enabledCategories) ||
    !raw.enabledCategories.every((c) => typeof c === 'string' && CATEGORY_SET.has(c))
  ) {
    return null;
  }
  return raw;
}

/**
 * Computes the proposed future canonical URL path for architectural alignment only.
 * Not navigable until verified PDP routes are registered in `App.jsx`.
 */
export function buildProposedCanonicalDetailPath(product) {
  if (!isPlainObject(product)) return null;
  const check = validateProduct(product);
  if (!check.valid) return null;

  const { category, subtype, slug } = product;
  if (category === PRODUCT_CATEGORIES.PRIVATE_PACKAGE) {
    return `/private-packages/${slug}`;
  }
  if (category === PRODUCT_CATEGORIES.DAILY_TOUR) {
    return `/daily-tours/${slug}`;
  }
  if (
    category === PRODUCT_CATEGORIES.VOUCHER ||
    category === PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL
  ) {
    const segment = SUBTYPE_SERVICE_SEGMENTS[subtype];
    return segment ? `/travel-services/${segment}/${slug}` : null;
  }
  return null;
}

/**
 * Fail-closed product detail route resolver.
 * Returns `null` in all default runtime states so UI never renders dead links
 * or falls back to homepage `/`.
 */
export function getProductDetailRoute(
  product,
  {
    visibilityContext,
    routingCapabilities = DEFAULT_ROUTING_CAPABILITIES,
  } = {}
) {
  if (!isPlainObject(product)) return null;

  const caps = normalizeRoutingCapabilities(routingCapabilities);
  if (!caps || caps.pdpRoutesRegistered !== true) {
    return null;
  }

  if (!caps.enabledCategories.includes(product.category)) {
    return null;
  }

  const pub = evaluateProductPublication(product, visibilityContext);
  if (!pub.visible) {
    return null;
  }

  // Never trust arbitrary `product.detailRoute` strings; always build canonical path
  const canonicalPath = buildProposedCanonicalDetailPath(product);
  if (!canonicalPath || canonicalPath === '/') {
    return null;
  }

  return canonicalPath;
}
