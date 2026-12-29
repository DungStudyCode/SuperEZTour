const hanoiRoutes = new Set(['/destinations/ha-noi', '/destinations/hanoi']);
const sources = new Set([
  'hero',
  'destination-header',
  'cinematic-ending',
  'ending-cta-quote',
  'travel-theme',
]);

const livePolicy = env =>
  (env?.PROD === true && env.MODE === 'production' && globalThis.location?.origin === 'https://superez.site') ||
  (env?.DEV === true && env.PROD === false && env.MODE === 'development' &&
    globalThis.location?.origin === 'https://localhost:3443');

export function unifiedTestPolicy(env = import.meta.env) {
  return livePolicy(env) || !!(
    env?.DEV &&
    !env.PROD &&
    env.MODE === 'test' &&
    env.VITE_CONSULTATION_SYNTHETIC === 'true' &&
    ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname)
  );
}

export function syntheticPolicy(draft, entry, env = import.meta.env) {
  if (draft?.quoteChannel) {
    const { kind, slug } = draft.quoteChannel;
    if (!['stay', 'daily', 'golf'].includes(kind) || !/^[a-z][a-z0-9-]{0,79}$/.test(slug)) return null;
    return {
      verified: { email: true },
      policyVersion: kind === 'daily' ? 'daily-tour-quote-v1' : kind + '-quote-v1',
    };
  }
  if (unifiedTestPolicy(env) && entry?.route) {
    return {
      policyVersion: livePolicy(env) ? 'consultation-v1' : 'synthetic-v1',
      verified: { phone: true, email: true, kakao: true, whatsapp: true },
      unified: true,
    };
  }
  if (draft?.catalogSnapshot) {
    if (import.meta.env?.PROD) return null;
    if (
      !env?.DEV ||
      env.PROD ||
      env.MODE !== 'test' ||
      env.VITE_CATALOG_SYNTHETIC_INTAKE !== 'true' ||
      globalThis.location?.hostname !== '127.0.0.1' ||
      entry?.source !== 'catalog-pdp' ||
      entry.route !== draft.entry?.route ||
      !/^\/marketplace\/products\/[a-z0-9-]+$/.test(entry.route) ||
      entry.destinationId !== draft.destinationId ||
      draft.catalogSnapshot.items?.length !== 1 ||
      !draft.catalogProductId ||
      draft.catalogSnapshot.items[0]?.productId !== draft.catalogProductId
    )
      return null;
    return { policyVersion: 'synthetic-v1', verified: { phone: true, email: true, kakao: false } };
  }
  if (draft?.honeymoonSnapshot) {
    if (
      !env?.DEV ||
      env.VITE_HONEYMOON_SYNTHETIC_INTAKE !== 'true' ||
      !/^synthetic-[a-z0-9-]{1,60}$/.test(env.VITE_HONEYMOON_SYNTHETIC_POLICY || '') ||
      !entry ||
      entry.route !== draft.entry.route ||
      entry.destinationId !== draft.destinationId
    )
      return null;
    if (
      !(entry.source === 'my-trip' && entry.route === '/my-trip') &&
      (entry.source !== 'honeymoon-pdp' ||
        !/^\/marketplace\/products\/(?:[a-z0-9-]+-)?honeymoon-[a-z0-9-]+$/.test(entry.route))
    )
      return null;
    return {
      policyVersion: env.VITE_HONEYMOON_SYNTHETIC_POLICY,
      verified: { phone: true, email: false, kakao: false },
    };
  }
  if (draft?.privateTour) {
    if (
      !env?.DEV ||
      env.VITE_PRIVATE_TOUR_SYNTHETIC_INTAKE !== 'true' ||
      !/^synthetic-[a-z0-9-]{1,60}$/.test(env.VITE_PRIVATE_TOUR_SYNTHETIC_POLICY || '') ||
      draft.destinationId !== entry?.destinationId ||
      draft.entry?.route !== entry.route ||
      !(
        (entry.source === 'private-tour-pdp' &&
          entry.route === '/marketplace/products/' + draft.privateTour.slug) ||
        (entry.source === 'private-tour-trip-builder' &&
          [
            '/destinations/da-nang',
            '/destinations/da-nang/itinerary',
            '/destinations/ha-noi',
            '/destinations/hanoi',
          ].includes(entry.route))
      )
    )
      return null;
    return {
      policyVersion: env.VITE_PRIVATE_TOUR_SYNTHETIC_POLICY,
      verified: { phone: true, email: false, kakao: false },
    };
  }
  if (
    !env?.DEV ||
    env.VITE_HANOI_SYNTHETIC_INTAKE !== 'true' ||
    !/^synthetic-[a-z0-9-]{1,60}$/.test(env.VITE_HANOI_SYNTHETIC_POLICY || '') ||
    draft?.destinationId !== 'ha-noi' ||
    entry?.destinationId !== 'ha-noi' ||
    !hanoiRoutes.has(draft.entry?.route) ||
    !hanoiRoutes.has(entry.route) ||
    !sources.has(draft.entry?.source) ||
    !sources.has(entry.source)
  )
    return null;
  const methods = (env.VITE_HANOI_SYNTHETIC_CONTACT_METHODS || '').split(',');
  if (methods.some((method) => !['phone', 'email'].includes(method))) return null;
  return {
    policyVersion: env.VITE_HANOI_SYNTHETIC_POLICY,
    verified: { phone: methods.includes('phone'), email: methods.includes('email'), kakao: false },
  };
}
