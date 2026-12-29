// Only expose the live controls on the same origin as the protected API.
// The API independently checks access, quote acceptance and each transition.
export const bookingAvailable = import.meta.env.MODE === 'test' ||
  (import.meta.env.PROD && globalThis.location?.origin === 'https://superez.site');
