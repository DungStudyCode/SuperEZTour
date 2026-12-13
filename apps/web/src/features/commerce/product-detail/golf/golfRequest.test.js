import test from 'node:test';
import assert from 'node:assert/strict';
import { golfConfiguration } from './golfRequest.js';
import { newTrip, addItem } from '../../../my-trip/store.js';
import { quickSeed, resumeQuickDraft } from '../../../../components/common/QuoteModal/consultationModel.js';

test('Golf preferences retain day, players and services without booking a tee time', () => {
  const configuration = golfConfiguration('2027-01-06',3,'morning',['pickup','clubs']);
  assert.equal(configuration.teeTime,null);
  assert.equal(configuration.players,3);
  assert.equal(configuration.serviceDate,'2027-01-06');
  assert.deepEqual(configuration.addOnIds,['clubs','morning','pickup']);
  const item = {id:'item',categoryId:'golf',productId:'round',destinationId:'da-nang',quantity:1,configuration};
  const trip = addItem(newTrip('Golf'),item);
  assert.equal(addItem(trip,{...item,id:'again'}),trip);
  assert.equal(addItem(trip,{...item,id:'other',configuration:golfConfiguration(null,2,'flexible',[])}).items.length,2);
  assert.equal(golfConfiguration(null,0,'flexible',[]),null);
  assert.equal(golfConfiguration(null,2,'09:00',[]),null);
});

test('Golf consultation refreshes requests but protects manually edited notes', () => {
  const options = {golfRequest:true,tripSnapshot:{destinationId:'da-nang',guests:{adults:3,children:0}}};
  const legacy = {destinationId:'da-nang',specialRequests:'round'};
  const initial = quickSeed(legacy,options);
  const next = quickSeed({...legacy,specialRequests:'round and clubs'},options);
  assert.equal(resumeQuickDraft(initial,next,options).notes,next.notes);
  const conflict = resumeQuickDraft({...initial,edited:{notes:true}},next,options);
  assert.equal(conflict.notes,initial.notes);
  assert.equal(conflict.pending.notes,next.notes);
});
