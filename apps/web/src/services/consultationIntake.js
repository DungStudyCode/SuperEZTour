const hanoiRoutes = new Set(['/destinations/ha-noi', '/destinations/hanoi']);
const sources = new Set(['hero', 'destination-header', 'cinematic-ending', 'ending-cta-quote', 'travel-theme']);

export function syntheticPolicy(draft, entry, env = import.meta.env) {
  if (draft?.privateTour) {
    if (!env?.DEV || env.VITE_PRIVATE_TOUR_SYNTHETIC_INTAKE !== 'true'
        || !/^synthetic-[a-z0-9-]{1,60}$/.test(env.VITE_PRIVATE_TOUR_SYNTHETIC_POLICY || '')
        || draft.destinationId !== entry?.destinationId || draft.entry?.route !== entry.route
        || !(entry.source === 'private-tour-pdp' && entry.route === '/marketplace/products/'+draft.privateTour.slug
          || entry.source === 'private-tour-trip-builder' && ['/destinations/da-nang','/destinations/da-nang/itinerary','/destinations/ha-noi','/destinations/hanoi'].includes(entry.route))) return null;
    return { policyVersion: env.VITE_PRIVATE_TOUR_SYNTHETIC_POLICY, verified: { phone: true, email: false, kakao: false } };
  }
  if (!env?.DEV || env.VITE_HANOI_SYNTHETIC_INTAKE !== 'true'
      || !/^synthetic-[a-z0-9-]{1,60}$/.test(env.VITE_HANOI_SYNTHETIC_POLICY || '')
      || draft?.destinationId !== 'ha-noi' || entry?.destinationId !== 'ha-noi'
      || !hanoiRoutes.has(draft.entry?.route) || !hanoiRoutes.has(entry.route)
      || !sources.has(draft.entry?.source) || !sources.has(entry.source)) return null;
  const methods = (env.VITE_HANOI_SYNTHETIC_CONTACT_METHODS || '').split(',');
  if (methods.some((method) => !['phone', 'email'].includes(method))) return null;
  return { policyVersion: env.VITE_HANOI_SYNTHETIC_POLICY, verified: { phone: methods.includes('phone'), email: methods.includes('email'), kakao: false } };
}
