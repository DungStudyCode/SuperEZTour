const key = 'superez_my_trip_v1';
import { normalizeConfiguration } from '@superez/contracts/my-trip';

const lifetime = 30 * 86400000;
const QUANTITY_ESSENTIAL_PATTERN = /\b(e-?sim|sim\s*card|fast[\s-]*track)\b/i;

export function supportsQuantityMerge(item) {
  if (!item) return false;
  if (item.categoryId === 'attraction-tickets') return true;
  const corpus = [
    item.displaySnapshot?.slug,
    item.displaySnapshot?.name?.vi,
    item.displaySnapshot?.name?.ko,
  ]
    .filter(Boolean)
    .join(' ');
  return QUANTITY_ESSENTIAL_PATTERN.test(corpus);
}

export function loadTrips(storage = localStorage, now = Date.now()) {
  const envelope = JSON.parse(
    storage.getItem(key) ??
      '{"schemaVersion":1,"activeTripId":null,"trips":[],"legacyImport":{"state":"pending","importedKeys":[]}}'
  );
  if (envelope.schemaVersion !== 1 || !Array.isArray(envelope.trips)) {
    throw new Error('Unsupported trip storage');
  }
  const trips = envelope.trips.filter((trip) => Date.parse(trip.updatedAt) + lifetime > now);
  const activeTripId = trips.some((trip) => trip.id === envelope.activeTripId)
    ? envelope.activeTripId
    : trips[0]?.id ?? null;
  return { ...envelope, trips, activeTripId };
}

export async function storeTrips(update, storage = localStorage) {
  return navigator.locks.request(key, () => {
    const next = update(loadTrips(storage));
    storage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new Event('my-trip-updated'));
    return next;
  });
}

export function newTrip(name) {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name,
    destinationIds: [],
    primaryDestinationId: null,
    travelWindow: null,
    party: null,
    items: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function updateTrip(envelope, id, updater) {
  return {
    ...envelope,
    trips: envelope.trips.map((trip) => {
      if (trip.id !== id) return trip;
      const updated = updater(trip);
      return updated === trip ? trip : { ...updated, updatedAt: new Date().toISOString() };
    }),
  };
}

export function matchingItem(trip, item) {
  const configurationKey = (value) => JSON.stringify(normalizeConfiguration(value.kind, value));
  return trip.items.find(
    (existing) =>
      existing.id !== item.id &&
      existing.productId === item.productId &&
      existing.destinationId === item.destinationId &&
      configurationKey(existing.configuration) === configurationKey(item.configuration)
  );
}

export function addItem(trip, item) {
  const duplicate = matchingItem(trip, item);
  if (duplicate) {
    if (!supportsQuantityMerge(item) || duplicate.quantity + item.quantity > 999) {
      return trip;
    }
    return {
      ...trip,
      items: trip.items.map((existing) =>
        existing.id === duplicate.id
          ? { ...existing, quantity: existing.quantity + item.quantity, updatedAt: item.updatedAt }
          : existing
      ),
    };
  }
  const destinationIds = [...new Set([...trip.destinationIds, item.destinationId])];
  return {
    ...trip,
    destinationIds,
    primaryDestinationId: trip.primaryDestinationId ?? item.destinationId,
    items: [...trip.items, item],
  };
}

export function editItem(trip, item) {
  const duplicate = matchingItem(trip, item);
  if (duplicate) {
    if (!supportsQuantityMerge(item) || duplicate.quantity + item.quantity > 999) {
      return trip;
    }
    const remaining = { ...trip, items: trip.items.filter((existing) => existing.id !== item.id) };
    return addItem(remaining, item);
  }
  return {
    ...trip,
    items: trip.items.map((existing) => (existing.id === item.id ? item : existing)),
  };
}

export function saveItemToActiveTrip(item, defaultName) {
  return storeTrips((envelope) => {
    if (envelope.activeTripId) {
      return updateTrip(envelope, envelope.activeTripId, (trip) => addItem(trip, item));
    }
    const trip = addItem(newTrip(defaultName), item);
    return { ...envelope, activeTripId: trip.id, trips: [...envelope.trips, trip] };
  });
}
