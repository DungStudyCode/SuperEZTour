import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dailyDocument,estimateDaily,publicDailyTour} from '../../src/modules/catalog/daily-tour.ts';
import {dailyManagement} from '../../src/modules/admin/daily-tour.ts';
import {normalizeConfiguration} from '@superez/contracts/my-trip';
import {dailyFixture,dailySelection} from '../fixtures/daily-tour.ts';
const now=new Date('2026-12-13T00:00:00Z');
const doc=()=>dailyDocument(dailyFixture().dailyTour,true);
test('Multiple activity photos belong to this gallery, maintain order and expose no internal pricing',()=>{
  const d:any=dailyFixture(),second='b'.repeat(64);
  d.gallery.push({...d.gallery[0],id:second});
  const step=d.dailyTour.itinerary[0];
  Object.assign(step,{endTime:'10:00',location:{vi:'Bến cảng',ko:'항구'},extraAssetIds:[second]});
  const view=publicDailyTour(dailyManagement(d,true).dailyTour);
  assert.deepEqual(view.itinerary[0]?.extraAssetIds,[second]);
  assert.equal(view.itinerary[0]?.location?.ko,'항구');
  assert.doesNotMatch(JSON.stringify(view),/cost|supplier|profit|rightsProof/);
  for(const ids of [[second,second],['c'.repeat(64)],[step.assetId]]){
    step.extraAssetIds=ids;assert.throws(()=>dailyManagement(d,true));
  }
  step.extraAssetIds=[];step.endTime='07:59';assert.throws(()=>dailyManagement(d,true));
});
test('Handoff KRW/VND vectors: pickup once per booking, unit prices and revision',()=>{
  const krw=estimateDaily(doc(),dailySelection,7,null,now),vnd=estimateDaily(doc(),{...dailySelection,currency:'VND'},7,null,now);
  assert.equal(krw.total,207000);assert.equal(vnd.total,3580000);assert.equal(krw.lines.at(-1)?.quantity,1);
  assert.equal(krw.lines[0]?.unitAmount,69000);assert.equal(krw.pricingRevision,7);
  assert.notEqual(krw.token,estimateDaily(doc(),dailySelection,8,null,now).token);
});
test('Unknown zone has subtotal only; included and per-guest zones follow policy',()=>{
  for(const pickupZoneId of [null,'unknown']){const x=estimateDaily(doc(),{...dailySelection,pickupZoneId},1,null,now);assert.equal(x.total,null);assert.equal(x.subtotal,187000)}
  assert.equal(estimateDaily(doc(),{...dailySelection,pickupZoneId:'central'},1,null,now).total,187000);
  const t=doc();t.pickupZones[1]!.unit='guest';assert.equal(estimateDaily(t,dailySelection,1,null,now).total,247000);
});
test('Date, count, zone, validity and disabled tiers are validated by server',()=>{
  for(const change of [{serviceDate:'2026-02-30'},{serviceDate:'2026-12-12'},{tierCounts:{adult:0,child:1}},{tierCounts:{adult:1.5}},{tierCounts:{adult:20,child:1}},{tierCounts:{adult:1,alien:1}},{pickupZoneId:'alien'},{hotel:'a'.repeat(121)},{currency:'USD'}])assert.throws(()=>estimateDaily(doc(),{...dailySelection,...change},1,null,now));
  const t=doc();t.weekdays=[];assert.throws(()=>estimateDaily(t,dailySelection,1,null,now));
  t.weekdays=[0,1,2,3,4,5,6];t.validUntil='2026-12-19';assert.throws(()=>estimateDaily(t,dailySelection,1,null,now));
});
test('Shared automatic currency policy, no hardcoded exchange rate',()=>{
  const t=doc();for(const tier of t.tiers)tier.price.method='automatic';t.pickupZones[1]!.price.method='automatic';
  assert.throws(()=>estimateDaily(t,dailySelection,1,null,now));
  const a=estimateDaily(t,dailySelection,1,{rate:20,step:1,revision:2},now);
  assert.equal(a.total,179000);assert.equal(a.rateRevision,2);
});
test('Public projection has no internal fields and survives repeated projection',()=>{
  const publicData=publicDailyTour(doc());assert.equal(publicData.tiers.length,2);
  assert.doesNotMatch(JSON.stringify(publicData),/supplier|cost|profit|INTERNAL/);
  assert.equal(publicDailyTour(publicData as ReturnType<typeof doc>).tiers.length,2);
});
test('Publish guards cover translations, media rights, duplicate identities and chronology',()=>{
  assert.doesNotThrow(()=>dailyManagement(dailyFixture(),true));
  for(const mutate of [(d:any)=>d.name.ko='',(d:any)=>d.gallery[0].rightsProof='',(d:any)=>d.coverId='b'.repeat(64),
    (d:any)=>d.dailyTour.tiers.push({...d.dailyTour.tiers[0]}),(d:any)=>d.dailyTour.itinerary.push({...d.dailyTour.itinerary[0],key:'second',time:'07:00'})]){
    const d=dailyFixture();mutate(d);assert.throws(()=>dailyManagement(d,true));
  }
});
test('Selection normalization preserves KO/VI, stable identity, rejects client totals and vehicles',()=>{
  const normalized=normalizeConfiguration('experiences',dailySelection);assert.equal(normalized?.hotel,'Khách sạn');assert.equal(normalized?.notes,'문의');
  assert.deepEqual(normalizeConfiguration('experiences',JSON.parse(JSON.stringify(normalized))),normalized);
  assert.equal(normalizeConfiguration('experiences',{...dailySelection,total:1}),null);
  assert.equal(normalizeConfiguration('experiences',{...dailySelection,vehicle:'car'}),null);
});
test('Infant quote-required and configured free child pricing are not treated as confirmed full totals',()=>{
  const t=doc();t.tiers.push({...t.tiers[1]!,key:'infant',role:'infant',price:{amount:null,manualKrw:null,method:'automatic'}});
  assert.doesNotThrow(()=>dailyDocument(t,true));
  const selection={...dailySelection,tierCounts:{adult:2,child:1,infant:1}};
  assert.equal(estimateDaily(t,selection,1,null,now).total,null);
  t.tiers[1]!.price={amount:0,manualKrw:null,method:'automatic'};
  assert.equal(estimateDaily(t,{...dailySelection,tierCounts:{adult:2,child:1,infant:0}},1,null,now).total,158000);
});
