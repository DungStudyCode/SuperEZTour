import type { FastifyInstance } from 'fastify';
import type { Pool, PoolClient } from 'pg';
import { normalizeConfiguration } from '@superez/contracts/my-trip';
import { transaction } from '../../database/pool.ts';
import { ApiError } from '../../shared/errors.ts';
import { bodyOf } from './routes.ts';
import { customerOrigin, digest, identify, isId, requireBrowserOrigin } from './security.ts';
import type { AccountRow } from './security.ts';
import type { CustomerOptions } from './options.ts';

const invalid = () => new ApiError(422,'INVALID_TRIP');
const lifetime=30*86400000;
function object(value: unknown): Record<string,unknown> {
  if (!value || typeof value!=='object' || Array.isArray(value)) throw invalid();
  return value as Record<string,unknown>;
}
function label(value:unknown,max:number) {
  if(typeof value!=='string'||!value.length||value.length>max)throw invalid();
  return value;
}
function date(value:unknown) {
  const s=label(value,32);
  if(!/^\d{4}-\d{2}-\d{2}T/.test(s)||!Number.isFinite(Date.parse(s)))throw invalid();
  return new Date(s).toISOString();
}
function calendar(value:unknown) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)throw invalid();
  return value;
}
function slug(value:unknown) {
  const s=label(value,160);
  if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(s))throw invalid();
  return s;
}
function item(raw:unknown,destinations:string[]) {
  const v=object(raw), id=v.id,productId=v.productId;
  if(!isId(id)||!isId(productId))throw invalid();
  const categoryId=slug(v.categoryId),destinationId=slug(v.destinationId);
  if(!destinations.includes(destinationId))throw invalid();
  const cfg=normalizeConfiguration(categoryId,v.configuration);
  if(!cfg)throw invalid();
  const quantity=v.quantity, revision=v.observedProductRevision;
  if(typeof quantity!=='number'||!Number.isInteger(quantity)||quantity<1||quantity>999||
    (revision!=null&&(typeof revision!=='number'||!Number.isSafeInteger(revision)||revision<0)))throw invalid();
  const display=object(v.displaySnapshot),name=object(display.name);
  let coverUrl=null;
  if(display.coverUrl) {
    coverUrl=label(display.coverUrl,2048);
    if(!/^https:\/\/[^\s]+$/.test(coverUrl)&&!/^\/(?!\/)[^\s\\]+$/.test(coverUrl))throw invalid();
  }
  return {id,productId,destinationId,categoryId,quantity,configuration:cfg,observedProductRevision:revision??null,
    updatedAt:date(v.updatedAt),createdAt:date(v.createdAt),
    displaySnapshot:{slug:slug(display.slug),name:{ko:label(name.ko,300),vi:label(name.vi,300)},coverUrl}};
}
export function tripSnapshot(raw:unknown, now=Date.now()) {
  const v=object(raw), id=v.id;
  if(!isId(id)||!Array.isArray(v.destinationIds)||v.destinationIds.length>40||!Array.isArray(v.items)||v.items.length>150)throw invalid();
  const destinationIds=[...new Set(v.destinationIds.map(slug))], primaryDestinationId=v.primaryDestinationId==null?null:slug(v.primaryDestinationId);
  if(primaryDestinationId&&!destinationIds.includes(primaryDestinationId))throw invalid();
  const items=v.items.map(value=>item(value,destinationIds));
  if(new Set(items.map(value=>value.id)).size!==items.length)throw invalid();
  const updatedAt=date(v.updatedAt),createdAt=date(v.createdAt);
  if(Date.parse(updatedAt)>now+5*60_000||createdAt>updatedAt)throw invalid();
  const w=v.travelWindow==null?null:object(v.travelWindow);
  const travelWindow=w?{startDate:calendar(w.startDate),endDate:w.endDate==null?null:calendar(w.endDate)}:null;
  if(travelWindow?.endDate && travelWindow.endDate<travelWindow.startDate)throw invalid();
  const party=v.party==null?null:object(v.party);
  if(party&&(typeof party.adults!=='number'||!Number.isInteger(party.adults)||party.adults<1||party.adults>999||
    !Array.isArray(party.childAges)||party.childAges.length>999||party.childAges.some(age=>!Number.isInteger(age)||age<0||age>17)))throw invalid();
  return {id,name:label(v.name,80),destinationIds,primaryDestinationId,items,updatedAt,createdAt,travelWindow,
    party:party?{adults:party.adults,childAges:party.childAges}:null};
}
function parseTrips(value:unknown) {
  if(!Array.isArray(value)||value.length>60)throw invalid();
  const trips=value.map(value=>tripSnapshot(value));
  if(new Set(trips.map(trip=>trip.id)).size!==trips.length)throw invalid();
  return trips.filter(trip=>Date.parse(trip.updatedAt)+lifetime>Date.now());
}
async function state(db:PoolClient, account:AccountRow) {
  const {rows}=await db.query<{snapshot:ReturnType<typeof tripSnapshot>}>(`
    SELECT snapshot FROM superez_customer.trips WHERE customer_id=$1 ORDER BY snapshot->>'updatedAt' DESC,id`,[account.id]);
  const trips=rows.map(row=>row.snapshot).filter(trip=>Date.parse(trip.updatedAt)+lifetime>Date.now());
  return {schemaVersion:1,activeTripId:trips.some(trip=>trip.id===account.active_trip_id)?account.active_trip_id:trips[0]?.id??null,
    revision:account.trip_revision,trips,legacyImport:account.trip_preferences};
}

export function registerCustomerTrips(app:FastifyInstance,pool:Pool,options:CustomerOptions) {
  const guard={onRequest:async (request:Parameters<typeof requireBrowserOrigin>[0])=>requireBrowserOrigin(request,customerOrigin(request)),bodyLimit:1024*1024};
  app.get('/api/v1/customer/trips',async request=>transaction(pool,async db=>state(db,await identify(db,request,true))));
  app.put('/api/v1/customer/trips',guard, async request=>{
    const body=bodyOf(request),trips=parseTrips(body.trips);
    if(body.schemaVersion!==1||!Number.isSafeInteger(body.revision))throw invalid();
    const preferences=object(body.legacyImport);
    if(!['pending','reviewed'].includes(String(preferences.state))||!Array.isArray(preferences.importedKeys)||
      preferences.importedKeys.length>200||preferences.importedKeys.some(value=>typeof value!=='string'||value.length>4096))throw invalid();
    return transaction(pool,async db=>{
      const account=await identify(db,request,true);
      if(account.trip_revision!==body.revision)throw new ApiError(409,'STALE_TRIPS');
      await db.query('DELETE FROM superez_customer.trips WHERE customer_id=$1 AND NOT(id=ANY($2::uuid[]))',[account.id,trips.map(trip=>trip.id)]);
      for(const trip of trips)await db.query(`INSERT INTO superez_customer.trips(customer_id,id,snapshot) VALUES($1,$2,$3)
        ON CONFLICT(customer_id,id) DO UPDATE SET snapshot=excluded.snapshot`,[account.id,trip.id,JSON.stringify(trip)]);
      const {rows:[next]}=await db.query<AccountRow>(`UPDATE superez_customer.accounts SET trip_revision=trip_revision+1,
        active_trip_id=$2,trip_preferences=$3 WHERE id=$1 RETURNING *`,
        [account.id,trips.some(trip=>trip.id===body.activeTripId)?body.activeTripId:null,JSON.stringify({state:preferences.state,importedKeys:preferences.importedKeys})]);
      return state(db,next);
    });
  });
  app.post('/api/v1/customer/trips/merge',guard,async request=>{
    const body=bodyOf(request),trips=parseTrips(body.trips);
    if(body.confirm!==true)throw new ApiError(422,'CONFIRMATION_REQUIRED');
    return transaction(pool,async db=>{
      const account=await identify(db,request,true);
      const {rows:[{count}]}=await db.query<{count:number}>('SELECT count(*)::int AS count FROM superez_customer.trips WHERE customer_id=$1',[account.id]);
      let inserted=0;
      const acceptedIds:string[]=[];
      for(const trip of trips) {
        const snapshotDigest = digest(JSON.stringify(trip));
        const {rows:[known]}=await db.query<{snapshot_digest:string}>('SELECT snapshot_digest FROM superez_customer.trip_imports WHERE customer_id=$1 AND id=$2',[account.id,trip.id]);
        if(known){if(known.snapshot_digest===snapshotDigest)acceptedIds.push(trip.id);continue;}
        if(count+inserted>=60)throw new ApiError(422,'TRIP_LIMIT');
        const saved=await db.query(`INSERT INTO superez_customer.trips(customer_id,id,snapshot) VALUES($1,$2,$3)
          ON CONFLICT(customer_id,id) DO NOTHING`,[account.id,trip.id,JSON.stringify(trip)]);
        if(saved.rowCount) {
          await db.query('INSERT INTO superez_customer.trip_imports(customer_id,id,snapshot_digest) VALUES($1,$2,$3)',[account.id,trip.id,snapshotDigest]);
          inserted++; acceptedIds.push(trip.id);
        }
      }
      if(inserted) await db.query('UPDATE superez_customer.accounts SET trip_revision=trip_revision+1 WHERE id=$1',[account.id]);
      return {acceptedIds};
    });
  });
}

