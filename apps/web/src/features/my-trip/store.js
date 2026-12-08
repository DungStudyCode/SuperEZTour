const key = 'superez_my_trip_v1';
const lifetime = 30 * 86400000;

export function loadTrips(storage = localStorage, now = Date.now()) {
  const envelope = JSON.parse(storage.getItem(key) ?? '{"schemaVersion":1,"activeTripId":null,"trips":[],"legacyImport":{"state":"pending","importedKeys":[]}}');
  if (envelope.schemaVersion !== 1 || !Array.isArray(envelope.trips)) throw new Error('Unsupported trip storage');
  const trips = envelope.trips.filter(trip => Date.parse(trip.updatedAt) + lifetime > now);
  const activeTripId = trips.some(trip => trip.id === envelope.activeTripId) ? envelope.activeTripId : trips[0]?.id ?? null;
  return { ...envelope, trips, activeTripId };
}

export function storeTrips(update, storage = localStorage) {
  const next = update(loadTrips(storage));
  storage.setItem(key, JSON.stringify(next));
  window.dispatchEvent(new Event('my-trip-updated'));
  return next;
}

export function newTrip(name) {
  const now = new Date().toISOString();
  return { id: crypto.randomUUID(), name, destinationIds: [], primaryDestinationId: null,
    travelWindow: null, party: null, items: [], createdAt: now, updatedAt: now };
}

export function updateTrip(envelope, id, updater) {
  return { ...envelope, trips: envelope.trips.map(trip => {
    if (trip.id !== id) return trip;
    const updated = updater(trip);
    return updated === trip ? trip : { ...updated, updatedAt: new Date().toISOString() };
  }) };
}

export function addItem(trip, item) {
  const configurationKey = value => JSON.stringify(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)));
  const dated = item.configuration.serviceDate || item.configuration.departureDate || item.configuration.checkIn;
  const duplicate = dated && trip.items.find(existing => existing.productId === item.productId
    && existing.destinationId === item.destinationId
    && configurationKey(existing.configuration) === configurationKey(item.configuration));
  if (duplicate) return trip;
  const destinationIds = [...new Set([...trip.destinationIds, item.destinationId])];
  return { ...trip, destinationIds, primaryDestinationId: trip.primaryDestinationId ?? item.destinationId,
    items: [...trip.items, item] };
}
