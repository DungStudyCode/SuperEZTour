import { normalizeConfiguration } from '@superez/contracts/my-trip';

// A preferred part of the day is not a confirmed tee time.
export function golfConfiguration(serviceDate, players, period, extras) {
  if (!['morning', 'afternoon', 'flexible'].includes(period) ||
      extras.some(id => !['pickup','clubs'].includes(id))) return null;
  return normalizeConfiguration('golf', {
    kind:'golf', serviceDate, players, addOnIds:[period, ...extras],
  });
}
