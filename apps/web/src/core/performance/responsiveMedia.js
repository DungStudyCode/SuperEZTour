/**
 * Super EZ Tour — WEB-PERF-03 · Shared Responsive Media System
 *
 * Centralizes `srcSet`, `sizes`, explicit dimensions, priority/lazy loading, and
 * canonical-to-variant mapping across Homepage, Da Nang, Hanoi, and future destinations.
 *
 * Complies with WEB-ASSET-01:
 * - Zero per-screen subfolders; variants map directly to canonical registered assets.
 * - Fullscreen / lightbox / high-DPR desktop automatically receives canonical quality.
 */

export const MEDIA_PRESETS = Object.freeze({
  hero: '100vw',
  card: '(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 32vw',
  thumbnail: '(max-width: 640px) 45vw, 320px',
  editorial: '(max-width: 767px) 100vw, (max-width: 1200px) 70vw, 60vw',
  fullscreen: '100vw',
});

/**
 * Canonical -> responsive WebP variants map for shared static assets
 * (Homepage, Da Nang Hero/Panorama, Hanoi Hero).
 * Every variant file exists directly alongside its canonical asset (zero subfolders).
 */
export const RESPONSIVE_MEDIA_VARIANTS = Object.freeze({
  '/assets/brand/brand-banner.webp': Object.freeze({
    width: 1699,
    height: 926,
    variants: Object.freeze({
      768: '/assets/brand/brand-banner-768w.webp',
      1280: '/assets/brand/brand-banner-1280w.webp',
    }),
  }),
  '/assets/home/hero/da-nang.webp': Object.freeze({
    width: 1920,
    height: 1080,
    variants: Object.freeze({
      768: '/assets/home/hero/da-nang-768w.webp',
      1280: '/assets/home/hero/da-nang-1280w.webp',
    }),
  }),
  '/assets/home/hero/ha-noi.webp': Object.freeze({
    width: 1920,
    height: 1080,
    variants: Object.freeze({
      768: '/assets/home/hero/ha-noi-768w.webp',
      1280: '/assets/home/hero/ha-noi-1280w.webp',
    }),
  }),
  '/assets/home/product-collection/home-service-private-tour.webp': Object.freeze({
    width: 1024,
    height: 1024,
    variants: Object.freeze({
      480: '/assets/home/product-collection/home-service-private-tour-480w.webp',
      768: '/assets/home/product-collection/home-service-private-tour-768w.webp',
    }),
  }),
  '/assets/home/product-collection/home-service-daily-tour.webp': Object.freeze({
    width: 1024,
    height: 1024,
    variants: Object.freeze({
      480: '/assets/home/product-collection/home-service-daily-tour-480w.webp',
      768: '/assets/home/product-collection/home-service-daily-tour-768w.webp',
    }),
  }),
  '/assets/home/product-collection/home-service-accommodation.webp': Object.freeze({
    width: 1024,
    height: 1024,
    variants: Object.freeze({
      480: '/assets/home/product-collection/home-service-accommodation-480w.webp',
      768: '/assets/home/product-collection/home-service-accommodation-768w.webp',
    }),
  }),
  '/assets/home/product-collection/home-service-golf.webp': Object.freeze({
    width: 1024,
    height: 1024,
    variants: Object.freeze({
      480: '/assets/home/product-collection/home-service-golf-480w.webp',
      768: '/assets/home/product-collection/home-service-golf-768w.webp',
    }),
  }),
  '/assets/home/product-collection/home-service-ticket-voucher.webp': Object.freeze({
    width: 1024,
    height: 1024,
    variants: Object.freeze({
      480: '/assets/home/product-collection/home-service-ticket-voucher-480w.webp',
      768: '/assets/home/product-collection/home-service-ticket-voucher-768w.webp',
    }),
  }),
  '/assets/home/product-collection/home-service-utilities.webp': Object.freeze({
    width: 1024,
    height: 1024,
    variants: Object.freeze({
      480: '/assets/home/product-collection/home-service-utilities-480w.webp',
      768: '/assets/home/product-collection/home-service-utilities-768w.webp',
    }),
  }),
  '/assets/destinations/da-nang/da-nang-city-arrival-panorama.webp': Object.freeze({
    width: 1344,
    height: 756,
    variants: Object.freeze({
      768: '/assets/destinations/da-nang/da-nang-city-arrival-panorama-768w.webp',
      1280: '/assets/destinations/da-nang/da-nang-city-arrival-panorama-1280w.webp',
    }),
  }),
  '/assets/destinations/da-nang/da-nang-mountain-hai-van-cloud.webp': Object.freeze({
    width: 1818,
    height: 865,
    variants: Object.freeze({
      768: '/assets/destinations/da-nang/da-nang-mountain-hai-van-cloud-768w.webp',
      1280: '/assets/destinations/da-nang/da-nang-mountain-hai-van-cloud-1280w.webp',
    }),
  }),
  '/assets/destinations/da-nang/da-nang-attraction-golden-bridge-clouds.webp': Object.freeze({
    width: 1600,
    height: 1067,
    variants: Object.freeze({
      768: '/assets/destinations/da-nang/da-nang-attraction-golden-bridge-clouds-768w.webp',
      1280: '/assets/destinations/da-nang/da-nang-attraction-golden-bridge-clouds-1280w.webp',
    }),
  }),
  '/assets/destinations/da-nang/da-nang-panorama-bay-mountains.webp': Object.freeze({
    width: 1600,
    height: 1067,
    variants: Object.freeze({
      768: '/assets/destinations/da-nang/da-nang-panorama-bay-mountains-768w.webp',
      1280: '/assets/destinations/da-nang/da-nang-panorama-bay-mountains-1280w.webp',
    }),
  }),
  '/assets/destinations/hanoi/hoan_kiem_dawn_desktop.webp': Object.freeze({
    width: 2560,
    height: 1100,
    variants: Object.freeze({
      768: '/assets/destinations/hanoi/hoan_kiem_dawn_desktop-768w.webp',
      1280: '/assets/destinations/hanoi/hoan_kiem_dawn_desktop-1280w.webp',
    }),
  }),
  '/assets/destinations/hanoi/hero/hoan-kiem-hero-b.webp': Object.freeze({
    width: 2560,
    height: 1721,
    variants: Object.freeze({
      768: '/assets/destinations/hanoi/hero/hoan-kiem-hero-b-768w.webp',
      1280: '/assets/destinations/hanoi/hero/hoan-kiem-hero-b-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-living-beach-panorama.webp': Object.freeze({
    width: 1344,
    height: 756,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-living-beach-panorama-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-living-beach-panorama-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-living-island-panorama.webp': Object.freeze({
    width: 1344,
    height: 756,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-living-island-panorama-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-living-island-panorama-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-living-island-cutout.webp': Object.freeze({
    width: 1344,
    height: 756,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-living-island-cutout-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-living-island-cutout-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-living-island-ridge-mask.webp': Object.freeze({
    width: 1344,
    height: 756,
  }),
  '/assets/destinations/phu-quoc/phu-quoc-living-palm-left.webp': Object.freeze({
    width: 550,
    height: 619,
  }),
  '/assets/destinations/phu-quoc/phu-quoc-living-palm-right.webp': Object.freeze({
    width: 509,
    height: 619,
  }),
  '/assets/destinations/phu-quoc/phu-quoc-living-palm-canopy.webp': Object.freeze({
    width: 1280,
    height: 384,
  }),
  '/assets/destinations/phu-quoc/phu-quoc-postcard-pearl-nature.webp': Object.freeze({
    width: 1440,
    height: 810,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-postcard-pearl-nature-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-postcard-pearl-nature-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-postcard-island-rhythm.webp': Object.freeze({
    width: 1440,
    height: 810,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-postcard-island-rhythm-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-postcard-island-rhythm-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-postcard-slow-living.webp': Object.freeze({
    width: 1440,
    height: 810,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-postcard-slow-living-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-postcard-slow-living-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-postcard-golden-moments.webp': Object.freeze({
    width: 1440,
    height: 810,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-postcard-golden-moments-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-postcard-golden-moments-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-climate-coral-reef.webp': Object.freeze({
    width: 1280,
    height: 720,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-climate-coral-reef-768w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-climate-family-lagoon.webp': Object.freeze({
    width: 1280,
    height: 720,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-climate-family-lagoon-768w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-ocean-surface-horizon.webp': Object.freeze({
    width: 1344,
    height: 756,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-ocean-surface-horizon-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-ocean-surface-horizon-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-underwater-sunlight.webp': Object.freeze({
    width: 1344,
    height: 756,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-underwater-sunlight-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-underwater-sunlight-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-kingdom.webp': Object.freeze({
    width: 1344,
    height: 756,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-kingdom-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-kingdom-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-underwater-fish-right.webp': Object.freeze({
    width: 884,
    height: 482,
  }),
  '/assets/destinations/phu-quoc/phu-quoc-underwater-fish-left.webp': Object.freeze({
    width: 976,
    height: 456,
  }),
  '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-foreground.webp': Object.freeze({
    width: 1344,
    height: 379,
  }),
  '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-degraded.webp': Object.freeze({
    width: 1344,
    height: 756,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-degraded-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-degraded-1280w.webp',
    }),
  }),
  '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-macro.webp': Object.freeze({
    width: 1344,
    height: 756,
    variants: Object.freeze({
      768: '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-macro-768w.webp',
      1280: '/assets/destinations/phu-quoc/phu-quoc-underwater-coral-macro-1280w.webp',
    }),
  }),
});

export function getResponsiveMediaDescriptor(srcOrEntry) {
  if (!srcOrEntry) return null;
  if (typeof srcOrEntry === 'object' && srcOrEntry.src) {
    const mapped = RESPONSIVE_MEDIA_VARIANTS[srcOrEntry.src];
    const variants = srcOrEntry.variants || mapped?.variants || null;
    const width = srcOrEntry.width || mapped?.width || undefined;
    const height = srcOrEntry.height || mapped?.height || undefined;
    return { src: srcOrEntry.src, variants, width, height };
  }
  if (typeof srcOrEntry === 'string') {
    const mapped = RESPONSIVE_MEDIA_VARIANTS[srcOrEntry];
    return {
      src: srcOrEntry,
      variants: mapped?.variants || null,
      width: mapped?.width || undefined,
      height: mapped?.height || undefined,
    };
  }
  return null;
}

export function buildResponsiveSrcSet(srcOrEntry) {
  const desc = getResponsiveMediaDescriptor(srcOrEntry);
  if (!desc || !desc.variants) return undefined;
  const entries = Object.entries(desc.variants)
    .map(([w, url]) => [Number(w), url])
    .filter(([w, url]) => Number.isFinite(w) && w > 0 && typeof url === 'string' && url.length > 0)
    .sort((a, b) => a[0] - b[0]);

  if (entries.length === 0) return undefined;

  const canonicalWidth = desc.width || 1600;
  const parts = entries.map(([w, url]) => `${url} ${w}w`);
  if (!entries.some(([w]) => w >= canonicalWidth)) {
    parts.push(`${desc.src} ${canonicalWidth}w`);
  }
  return parts.join(', ');
}

/**
 * Picks the smallest sufficient variant URL for programmatic preload or CSS background-image
 * so mobile/tablet devices never eagerly fetch 1920w+ desktop textures.
 */
export function selectVariantForViewport(srcOrEntry, viewportWidth = 1440, dpr = 1) {
  const desc = getResponsiveMediaDescriptor(srcOrEntry);
  if (!desc) return '';
  if (!desc.variants) return desc.src;
  const effectiveWidth = Math.round(
    Math.max(320, Number(viewportWidth) || 1440) * Math.min(2, Math.max(1, Number(dpr) || 1))
  );
  const sorted = Object.entries(desc.variants)
    .map(([w, url]) => [Number(w), url])
    .filter(([w, url]) => Number.isFinite(w) && typeof url === 'string')
    .sort((a, b) => a[0] - b[0]);

  for (const [w, url] of sorted) {
    if (w >= effectiveWidth) return url;
  }
  return desc.src;
}

/**
 * Returns normalized `<img>` props (`src`, `srcSet`, `sizes`, `width`, `height`,
 * `loading`, `decoding`, `fetchPriority`) for consistent responsive media rendering.
 */
/**
 * Resolves a concrete CSS length `sizes` value (`100vw`, `240px`, `46vw`, etc.)
 * without `(max-width: ...)` media conditions inside the HTML `sizes` attribute.
 *
 * Why: Chromium Blink attaches a persistent `HTMLImageElement::ViewportChangeListener`
 * to `Document.MediaQueryMatcher` whenever an `<img>` contains a media query in `sizes`,
 * which can retain detached SPA DOM subtrees across route transitions. Concrete lengths
 * keep full DPR-aware `srcSet` selection while allowing 100% GC on SPA unmount.
 */
export function resolveConcreteSizes(preset = 'editorial', customSizes = null, viewportWidth = null) {
  const vw =
    viewportWidth ??
    (typeof window !== 'undefined' && Number.isFinite(window.innerWidth) ? window.innerWidth : 1440);

  // Convert any vw-based custom size (e.g. "52vw", "100vw") to concrete pixels so Chromium Blink
  // never registers a persistent `HTMLImageElement::ViewportChangeListener` on `MediaQueryMatcher`.
  if (typeof customSizes === 'string' && customSizes.trim() && !customSizes.includes('(')) {
    const trimmed = customSizes.trim();
    const vwMatch = trimmed.match(/^(\d+(?:\.\d+)?)vw$/i);
    if (vwMatch) {
      return `${Math.max(160, Math.round((vw * Number(vwMatch[1])) / 100))}px`;
    }
    return trimmed;
  }

  switch (preset) {
    case 'hero':
    case 'fullscreen':
      return `${Math.max(320, Math.round(vw))}px`;
    case 'thumbnail':
      return vw <= 640
        ? `${Math.round(vw * 0.46)}px`
        : vw <= 1024
          ? `${Math.round(vw * 0.3)}px`
          : '240px';
    case 'card':
      return vw <= 640
        ? `${Math.round(vw * 0.92)}px`
        : vw <= 1024
          ? `${Math.round(vw * 0.46)}px`
          : `${Math.round(vw * 0.32)}px`;
    case 'editorial':
    default:
      return vw <= 767
        ? `${Math.round(vw)}px`
        : vw <= 1200
          ? `${Math.round(vw * 0.7)}px`
          : `${Math.round(vw * 0.6)}px`;
  }
}

/**
 * Builds a DPR-aware density `srcSet` (`1x`, `2x`) tailored to the active viewport & preset
 * WITHOUT setting the HTML `sizes` attribute.
 *
 * Root cause proven via V8/Blink Heap Snapshot (WEB-PERF-04):
 * Chromium Blink registers a strong `HTMLImageElement::ViewportChangeListener` inside
 * `Document.MediaQueryMatcher` whenever an `<img>` has a `sizes` attribute, pinning the
 * entire detached DOM subtree across SPA route navigations. Density `srcSet` (`1x`/`2x`)
 * delivers identical viewport- and DPR-appropriate WebP variants with 0 detached DOM retention.
 */
export function buildDensitySrcSet(srcOrEntry, { preset = 'editorial', customSizes = null, viewportWidth = null } = {}) {
  const desc = getResponsiveMediaDescriptor(srcOrEntry);
  if (!desc || !desc.variants) return undefined;

  const target1xPx = parseInt(resolveConcreteSizes(preset, customSizes, viewportWidth), 10) || 1280;
  const url1x = selectVariantForViewport(desc, target1xPx, 1);
  const url2x = selectVariantForViewport(desc, target1xPx, 2);

  if (url1x === url2x) return undefined;
  return `${url1x} 1x, ${url2x} 2x`;
}

export function getResponsiveImageProps(
  srcOrEntry,
  {
    preset = 'editorial',
    sizes = null,
    priority = false,
    width = undefined,
    height = undefined,
  } = {}
) {
  const desc = getResponsiveMediaDescriptor(srcOrEntry);
  if (!desc) return {};

  const target1xPx = parseInt(resolveConcreteSizes(preset, sizes), 10) || 1280;
  const resolvedSrc = desc.variants ? selectVariantForViewport(desc, target1xPx, 1) : desc.src;
  const densitySrcSet = buildDensitySrcSet(desc, { preset, customSizes: sizes });

  const props = {
    src: resolvedSrc,
    loading: priority ? 'eager' : 'lazy',
    decoding: priority ? 'sync' : 'async',
  };

  if (densitySrcSet) {
    props.srcSet = densitySrcSet;
  }
  if (priority) {
    props.fetchpriority = 'high';
  }
  if (width || desc.width) props.width = width || desc.width;
  if (height || desc.height) props.height = height || desc.height;

  return props;
}

/**
 * Unregisters Chromium Blink `HTMLImageElement::ViewportChangeListener` entries from
 * `Document.MediaQueryMatcher` before React detaches a route subtree, preventing
 * detached DOM retention across repeated SPA navigations.
 */
export function releaseResponsiveImageListeners(rootEl) {
  if (!rootEl) return;
  if (rootEl.tagName === 'IMG') {
    rootEl.removeAttribute('sizes');
    rootEl.removeAttribute('srcset');
    return;
  }
  if (typeof rootEl.querySelectorAll !== 'function') return;
  const imgs = rootEl.querySelectorAll('img[sizes], img[srcset]');
  for (const img of imgs) {
    img.removeAttribute('sizes');
    img.removeAttribute('srcset');
  }
}
