import { validateCatalog } from './productSchema.js';
import { evaluateProductPublication } from './publicationPolicy.js';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Normalized Read-Only Catalog Repository
 *
 * Dataset-agnostic, immutable repository enforcing publication policy across
 * every lookup, category filter, and curated collection query.
 * Explicitly excludes Customer Stories, Reviews, CRM, Orders, and Payments.
 */

function cloneAndFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return Object.freeze(value.map((item) => cloneAndFreeze(item)));
  }
  const copy = {};
  for (const key of Object.keys(value)) {
    copy[key] = cloneAndFreeze(value[key]);
  }
  return Object.freeze(copy);
}

export function createCatalogRepository({
  products = [],
  collections = [],
  strictValidation = true,
} = {}) {
  const validation = validateCatalog({ products, collections });
  if (strictValidation && !validation.valid) {
    const summary = validation.errors
      .slice(0, 5)
      .map((err) => `${err.path}: ${err.code}`)
      .join('; ');
    const error = new Error(`Invalid commerce catalog configuration: ${summary}`);
    error.code = 'INVALID_COMMERCE_CATALOG';
    error.validationErrors = validation.errors;
    throw error;
  }

  const frozenProducts = cloneAndFreeze(products);
  const frozenCollections = cloneAndFreeze(collections);

  const productsById = new Map();
  const productsBySlug = new Map();
  const collectionsById = new Map();
  const collectionsByDestinationSlot = new Map();

  for (const product of frozenProducts) {
    if (product && typeof product.id === 'string' && !productsById.has(product.id)) {
      productsById.set(product.id, product);
    }
    if (product && typeof product.slug === 'string' && !productsBySlug.has(product.slug)) {
      productsBySlug.set(product.slug, product);
    }
  }

  for (const collection of frozenCollections) {
    if (collection && typeof collection.id === 'string' && !collectionsById.has(collection.id)) {
      collectionsById.set(collection.id, collection);
    }
    if (
      collection &&
      typeof collection.destinationId === 'string' &&
      typeof collection.slotKey === 'string'
    ) {
      const compositeKey = `${collection.destinationId}::${collection.slotKey}`;
      if (!collectionsByDestinationSlot.has(compositeKey)) {
        collectionsByDestinationSlot.set(compositeKey, collection);
      }
    }
  }

  function resolveVisibleProduct(product, visibilityContext) {
    if (!product) return null;
    const pub = evaluateProductPublication(product, visibilityContext);
    if (!pub.visible) return null;

    // If an unvalidated illustrative item was defensively downgraded, reflect effective status
    if (pub.effectivePublicationStatus !== product.publicationStatus) {
      return cloneAndFreeze({
        ...product,
        publicationStatus: pub.effectivePublicationStatus,
      });
    }
    return cloneAndFreeze(product);
  }

  function getProductById(productId, visibilityContext) {
    if (typeof productId !== 'string' || !productId.trim()) return null;
    const raw = productsById.get(productId.trim());
    return resolveVisibleProduct(raw, visibilityContext);
  }

  function getProductBySlug(slug, visibilityContext) {
    if (typeof slug !== 'string' || !slug.trim()) return null;
    const raw = productsBySlug.get(slug.trim());
    return resolveVisibleProduct(raw, visibilityContext);
  }

  function getProductsByDestination(destinationId, visibilityContext) {
    if (typeof destinationId !== 'string' || !destinationId.trim()) {
      return Object.freeze([]);
    }
    const target = destinationId.trim();
    const visible = [];
    for (const product of frozenProducts) {
      if (product?.destinationId !== target) continue;
      const resolved = resolveVisibleProduct(product, visibilityContext);
      if (resolved) visible.push(resolved);
    }
    return Object.freeze(visible);
  }

  function getProductsByCategory(destinationId, category, visibilityContext) {
    if (typeof category !== 'string' || !category.trim()) {
      return Object.freeze([]);
    }
    const targetCategory = category.trim();
    const byDest = getProductsByDestination(destinationId, visibilityContext);
    return Object.freeze(byDest.filter((product) => product.category === targetCategory));
  }

  function getProductsByCollection(collectionId, visibilityContext) {
    if (typeof collectionId !== 'string' || !collectionId.trim()) {
      return Object.freeze([]);
    }
    const collection = collectionsById.get(collectionId.trim());
    if (!collection || !Array.isArray(collection.productIds)) {
      return Object.freeze([]);
    }

    const orderedVisible = [];
    for (const pid of collection.productIds) {
      const raw = productsById.get(pid);
      if (!raw || raw.destinationId !== collection.destinationId) continue;
      const resolved = resolveVisibleProduct(raw, visibilityContext);
      if (resolved) orderedVisible.push(resolved);
    }
    return Object.freeze(orderedVisible);
  }

  function getDestinationCollection(destinationId, slotKey, visibilityContext) {
    if (
      typeof destinationId !== 'string' ||
      !destinationId.trim() ||
      typeof slotKey !== 'string' ||
      !slotKey.trim()
    ) {
      return null;
    }

    const compositeKey = `${destinationId.trim()}::${slotKey.trim()}`;
    const collection = collectionsByDestinationSlot.get(compositeKey);
    if (!collection) return null;

    const visibleProducts = getProductsByCollection(collection.id, visibilityContext);
    if (visibleProducts.length === 0) {
      return null;
    }

    const visibleMap = new Map(visibleProducts.map((p) => [p.id, p]));
    const rawFeaturedId = collection.presentation?.featuredProductId || null;
    const featuredProduct =
      (rawFeaturedId && visibleMap.get(rawFeaturedId)) || visibleProducts[0] || null;

    const rawSecondaryIds = Array.isArray(collection.presentation?.secondaryProductIds)
      ? collection.presentation.secondaryProductIds
      : [];
    const secondaryProducts = rawSecondaryIds
      .map((id) => visibleMap.get(id))
      .filter((p) => Boolean(p) && p.id !== featuredProduct?.id);

    return Object.freeze({
      id: collection.id,
      destinationId: collection.destinationId,
      slotKey: collection.slotKey,
      category: collection.category ?? null,
      layoutType: collection.layoutType,
      title: cloneAndFreeze(collection.title),
      subtitle: cloneAndFreeze(collection.subtitle),
      presentation: collection.presentation ? cloneAndFreeze(collection.presentation) : null,
      products: visibleProducts,
      featuredProduct,
      secondaryProducts: Object.freeze(secondaryProducts),
    });
  }

  return Object.freeze({
    getProductById,
    getProductBySlug,
    getProductsByDestination,
    getProductsByCategory,
    getProductsByCollection,
    getDestinationCollection,
  });
}
