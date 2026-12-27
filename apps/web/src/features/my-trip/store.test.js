import assert from 'node:assert/strict';
import test from 'node:test';
import { addItem, editItem, loadTrips, newTrip, updateTrip } from './store.js';
import { normalizeConfiguration, tripFields } from '@superez/contracts/my-trip';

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

for (const [kind, fields] of Object.entries(tripFields)) {
  test(`${kind}: discriminated schema and date-specific duplicate rule`, () => {
    const date = Object.keys(fields).find(field => fields[field] === 'date');
    const undated = normalizeConfiguration(kind, { kind });
    const dated = normalizeConfiguration(kind, { kind, [date]: '2027-04-06' });
    assert.ok(undated && dated);
    assert.equal(normalizeConfiguration(kind, { kind, [date]: '2027-02-30' }), null);
    const item = { id:'one', productId:'product', destinationId:'ha-noi', categoryId:kind, configuration:dated, quantity:1 };
    const trip = addItem(newTrip('Travel'), item);
    const duplicate = addItem(trip, { ...item, id:'two' });
    assert.equal(duplicate.items.length, 1);
    assert.equal(duplicate.items[0].quantity, kind === 'attraction-tickets' ? 2 : 1);
    assert.equal(addItem(duplicate, { ...item, id:'three', configuration:undated }).items.length, 2);
  });
}

test('ticket edits merge same-day quantities and keep the original item ID', () => {
  const kind = 'attraction-tickets';
  const item = { id:'first', productId:'product', destinationId:'ha-noi', categoryId:kind,
    configuration:{kind,serviceDate:'2027-04-06',slotId:'morning'}, quantity:2 };
  const second = { ...item, id:'second', configuration:{...item.configuration,slotId:'evening'}, quantity:3 };
  const trip = addItem(addItem(newTrip('Travel'), item), second);
  const merged = editItem(trip, { ...second, configuration:item.configuration });
  assert.deepEqual(merged.items.map(entry => [entry.id, entry.quantity]), [['first',5]]);
});


test('equivalent undated travel essentials merge quantity while distinct configurations stay separate', () => {
  const esimBase = {
    id: 'esim-1',
    productId: 'prod-esim',
    categoryId: 'experiences',
    destinationId: 'da-nang',
    configuration: normalizeConfiguration('experiences', { kind: 'experiences' }),
    quantity: 1,
    displaySnapshot: { slug: 'vietnam-travel-data-esim', name: { ko: '베트남 eSIM', vi: 'eSIM Việt Nam' }, coverUrl: null },
  };
  const trip1 = addItem(newTrip('Da Nang'), esimBase);
  const trip2 = addItem(trip1, { ...esimBase, id: 'esim-2' });
  assert.equal(trip2.items.length, 1);
  assert.equal(trip2.items[0].quantity, 2);

  const datedEsim = {
    ...esimBase,
    id: 'esim-3',
    configuration: normalizeConfiguration('experiences', { kind: 'experiences', serviceDate: '2027-05-01' }),
  };
  const trip3 = addItem(trip2, datedEsim);
  assert.equal(trip3.items.length, 2);
});

import {serviceSelection} from '../commerce/product-detail/productSelection.js';
import {normalizeConfiguration as normalizeService} from '@superez/contracts/my-trip';

for(const categoryId of ['cruises','private-transport','spa-wellness','local-guides','dining','experiences','attraction-tickets']){
  test('PDP selection matches My Trip contract: '+categoryId,()=>{
    const {configuration,quantity}=serviceSelection({categoryId},{requestedDate:'2030-04-14',time:'13:30',adults:'3',children:'1'});
    const actual=normalizeService(categoryId,configuration);
    assert.equal(actual.serviceDate??actual.departureDate,'2030-04-14');
    assert.equal(quantity,categoryId==='attraction-tickets'?4:1);
    if(categoryId==='private-transport')assert.equal(actual.pickupTime,'13:30');
    if(categoryId==='dining')assert.equal(actual.guests,4);
    if(categoryId==='local-guides')assert.equal(actual.groupSize,4);
  });
}

test('per-person cruises retain the adult count for pricing without inventing child ages',()=>{
  const cruise={categoryId:'cruises',price:{unit:'person-cruise'}};
  const selection=serviceSelection(cruise,{adults:3,children:0});
  assert.deepEqual(selection.configuration.occupancy,[{adults:3,childAges:[]}]);
  assert.equal(selection.configuration.cabinCount,1);
  assert.equal(serviceSelection(cruise,{adults:2,children:1}).configuration.occupancy,undefined);
});
