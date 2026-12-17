/**
 * Super EZ Tour — Destination Multi-Page Experience Registry
 *
 * Scalable architecture for separating Destination Discovery (`/destinations/:slug`)
 * and Itinerary & Commerce (`/destinations/:slug/itinerary`) across all 10 destinations.
 * Currently activated for `da-nang` (PA1 — WEB-UX-09).
 */

export const SPLIT_EXPERIENCE_DESTINATIONS = Object.freeze(['da-nang', 'phu-quoc']);

const DESTINATION_SLUG_ALIASES = Object.freeze({
  'da-nang': 'da-nang',
  danang: 'da-nang',
  'vietnam-danang': 'da-nang',
  'ha-noi': 'ha-noi',
  hanoi: 'ha-noi',
  'vietnam-hanoi': 'ha-noi',
  'phu-quoc': 'phu-quoc',
  phuquoc: 'phu-quoc',
  'vietnam-phuquoc': 'phu-quoc',
});

// Legacy anchors that moved from `/destinations/da-nang#<hash>` to `/destinations/da-nang/itinerary#<hash>`
export const ITINERARY_SECTION_HASHES = Object.freeze({
  'private-packages': 'private-packages',
  itinerary: 'itinerary',
  accommodation: 'accommodation',
  'daily-tours': 'daily-tours',
  vouchers: 'vouchers',
  essentials: 'essentials',
  'trip-builder': 'trip-builder',
  services: 'private-packages',
});

// Discovery anchors that belong on `/destinations/da-nang#<hash>`
export const DISCOVERY_SECTION_HASHES = Object.freeze({
  hero: 'hero',
  'hero-portal': 'hero',
  discover: 'discover',
  climate: 'climate',
  nature: 'nature',
  attractions: 'attractions',
  culinary: 'culinary',
  journal: 'journal',
  'final-cta': 'final-cta',
});

// Legacy Da Nang Discovery hashes remapped to their current canonical Discovery section
export const LEGACY_DISCOVERY_HASH_ALIASES = Object.freeze({});

export function normalizeDestinationSlug(slug) {
  const normalized = String(slug || '').toLowerCase().trim();
  return DESTINATION_SLUG_ALIASES[normalized] || normalized;
}

export function isSplitExperienceDestination(slug) {
  const canonical = normalizeDestinationSlug(slug);
  return SPLIT_EXPERIENCE_DESTINATIONS.includes(canonical);
}

export function getDestinationDiscoveryPath(slug) {
  const canonical = normalizeDestinationSlug(slug) || 'da-nang';
  return `/destinations/${canonical}`;
}

export function getDestinationItineraryPath(slug) {
  const canonical = normalizeDestinationSlug(slug) || 'da-nang';
  return `/destinations/${canonical}/itinerary`;
}

export function getDestinationBlogPath(slug) {
  const canonical = normalizeDestinationSlug(slug) || 'da-nang';
  return `/destinations/${canonical}/blog`;
}

/**
 * Preserves legacy hash links after separating Discovery and Itinerary & Commerce:
 * - `/destinations/da-nang#accommodation` -> `/destinations/da-nang/itinerary#accommodation`
 * - `/destinations/da-nang#private-packages` -> `/destinations/da-nang/itinerary#private-packages`
 * - `/destinations/da-nang#trip-builder` -> `/destinations/da-nang/itinerary#trip-builder`
 * - `/destinations/da-nang/itinerary#attractions` -> `/destinations/da-nang#attractions`
 *
 * Returns `null` when no redirect is needed.
 */
export function resolveDestinationHashRedirect(slug, mode, rawHash = '') {
  const canonical = normalizeDestinationSlug(slug);
  if (!isSplitExperienceDestination(canonical)) {
    return null;
  }

  let cleanHash = '';
  try {
    cleanHash = decodeURIComponent(String(rawHash || '').replace(/^#/, '')).trim();
  } catch {
    cleanHash = String(rawHash || '').replace(/^#/, '').trim();
  }
  if (!cleanHash) return null;

  if (cleanHash === 'journal' && (mode === 'discovery' || mode === 'itinerary')) {
    return getDestinationBlogPath(canonical);
  }

  if (mode === 'discovery' && ITINERARY_SECTION_HASHES[cleanHash]) {
    const mapped = ITINERARY_SECTION_HASHES[cleanHash];
    return `${getDestinationItineraryPath(canonical)}#${mapped}`;
  }

  if (mode === 'discovery' && LEGACY_DISCOVERY_HASH_ALIASES[cleanHash]) {
    const mapped = LEGACY_DISCOVERY_HASH_ALIASES[cleanHash];
    return `${getDestinationDiscoveryPath(canonical)}#${mapped}`;
  }

  if (mode === 'itinerary' && DISCOVERY_SECTION_HASHES[cleanHash]) {
    const mapped = DISCOVERY_SECTION_HASHES[cleanHash];
    return `${getDestinationDiscoveryPath(canonical)}#${mapped}`;
  }

  return null;
}

/**
 * Matches a pathname against a destination's canonical or alias route paths.
 */
export function matchesDestinationPathname(pathname, matchPaths = []) {
  const normalizedPath = String(pathname || '').replace(/\/+$/, '').toLowerCase() || '/';
  return matchPaths.some((candidate) => {
    const normalizedCandidate = String(candidate || '').replace(/\/+$/, '').toLowerCase() || '/';
    if (normalizedPath === normalizedCandidate) return true;
    // Allow nested article detail routes under `/blog/:articleSlug` to highlight Blog nav
    if (normalizedCandidate.endsWith('/blog') && normalizedPath.startsWith(`${normalizedCandidate}/`)) {
      return true;
    }
    return false;
  });
}
