import assert from 'node:assert/strict';
import test from 'node:test';
import { addItem, loadTrips, newTrip, updateTrip } from './store.js';

test('expiration is independent and the active trip falls back after 30 days', () => {
  const expired = { ...newTrip('Expired'), updatedAt: '2026-10-01T00:00:00Z' };
  const active = { ...newTrip('Active'), updatedAt: '2026-11-12T00:00:00Z' };
  const storage = { getItem: () => JSON.stringify({
    schemaVersion: 1, activeTripId: expired.id, trips: [expired, active],
  }) };
  const envelope = loadTrips(storage, Date.parse('2026-12-07T00:00:00Z'));
  assert.deepEqual(envelope.trips.map(trip => trip.id), [active.id]);
  assert.equal(envelope.activeTripId, active.id);
});

test('a second destination is added without replacing the primary destination', () => {
  const trip = newTrip('Travel');
  const config = { kind: 'private-tours', departureDate: '2027-01-01' };
  const first = { id: 'one', productId: 'tour-1', destinationId: 'ha-noi', configuration: config };
  const second = { ...first, id: 'two', productId: 'tour-2', destinationId: 'da-nang' };
  const updated = addItem(addItem(trip, first), second);
  assert.deepEqual(updated.destinationIds, ['ha-noi', 'da-nang']);
  assert.equal(updated.primaryDestinationId, 'ha-noi');
  assert.equal(addItem(updated, { ...second, id: 'duplicate' }), updated);
});

test('unchanged trip does not have its lease renewed', () => {
  const trip = newTrip('Travel');
  const result = updateTrip({ trips: [trip] }, trip.id, previous => previous);
  assert.equal(result.trips[0], trip);
});
