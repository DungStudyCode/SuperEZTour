import {readAccommodationPreview} from '../../src/modules/admin/catalog-drafts.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import type {PoolClient} from 'pg';
import {saveAccommodation} from '../../src/modules/admin/accommodation.ts';
import type {Accommodation} from '../../src/modules/admin/accommodation.ts';
import {ApiError} from '../../src/shared/errors.ts';

const productId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const assetId='b'.repeat(64);
const url='/api/v1/catalog/media/'+assetId;
const canonicalVideo=(value:string)=>value;

function accommodation():Accommodation{
  return {
    profile:{latitude:'',longitude:''},
    rooms:[{
      id:'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',code:'DOUBLE',category:'standard',customCategory:'',
      standardAdults:2,maxAdults:2,maxChildren:0,maxGuests:2,
      nameVi:'Phòng đôi',nameKo:'더블룸',areaSqm:32,viewVi:'',viewKo:'',descriptionVi:'',descriptionKo:'',
      highlightsVi:[],highlightsKo:[],extraBedPolicyVi:'',extraBedPolicyKo:'',amenities:[],
      status:'draft',displayOrder:1,featured:false,
      beds:[{id:'legacy-bed',type:'king',quantity:1}],coverUrl:url,
      gallery:[{id:'original-tile',assetId,url,altVi:'Phòng',altKo:'객실',captionVi:null,captionKo:null}],
      videos:[],
    }],
  };
}

function database(){
  const savedRooms:Accommodation['rooms']=[];
  const db={query:async (sql:string,params?:unknown[])=>{
    if(sql.includes('SELECT id,mime'))return {rows:[{id:assetId,mime:'image/png'}]};
    if(sql.includes('INSERT INTO superez_catalog.accommodation_rooms'))
      savedRooms.push(params?.[3] as Accommodation['rooms'][number]);
    return {rows:[]};
  }} as Pick<PoolClient,'query'>;
  return {db,savedRooms};
}

test('legacy cover URL resolves to a stable gallery ID on save',async()=>{
  const {db,savedRooms}=database();
  await saveAccommodation(db,productId,accommodation(),'accommodation',canonicalVideo);
  assert.equal(savedRooms[0].coverMediaId,'original-tile');
  assert.equal(savedRooms[0].coverUrl,url);
});

test('replacing the asset keeps the cover attached to the same gallery item',async()=>{
  const input=accommodation();
  input.rooms[0].coverMediaId='original-tile';
  input.rooms[0].coverUrl='/api/v1/catalog/media/'+'c'.repeat(64);
  const {db,savedRooms}=database();
  await saveAccommodation(db,productId,input,'accommodation',canonicalVideo);
  assert.equal(savedRooms[0].coverMediaId,'original-tile');
  assert.equal(savedRooms[0].coverUrl,url);
});

test('normalized duplicate amenity names are rejected before writing',async()=>{
  const input=accommodation();
  const wifi={id:'wifi',category:'general' as const,nameVi:'Wi-Fi toàn khu',nameKo:'무료 와이파이',
    noteVi:'',noteKo:'',condition:'free' as const,selected:true,featured:false};
  input.profile.propertyAmenities=[wifi,{...wifi,id:'wifi-2',nameVi:'  WI-Fi    toàn khu  ',nameKo:'다른 이름'}];
  const {db,savedRooms}=database();
  await assert.rejects(saveAccommodation(db,productId,input,'accommodation',canonicalVideo),
    error=>error instanceof ApiError&&error.status===422);
  assert.equal(savedRooms.length,0);
});

test('inverted floor area range is rejected',async()=>{
  const input=accommodation();
  input.rooms[0].areaSqmMax=30;
  const {db,savedRooms}=database();
  await assert.rejects(saveAccommodation(db,productId,input,'accommodation',canonicalVideo),
    error=>error instanceof ApiError&&error.status===422);
  assert.equal(savedRooms.length,0);
});



test('protected preview exposes the canonical block and preserves the legacy aliases',async()=>{
  const input=accommodation();
  const [room]=input.rooms;
  input.rooms.push({...room,id:'00000000-0000-4000-8000-000000000099',status:'hidden'});
  Object.assign(input.profile,{
    address:'Địa chỉ thử',district:'Đà Nẵng',districtKo:'다낭',
    supplierName:'PRIVATE_SUPPLIER_VALUE',internalCostNote:'PRIVATE_COST_VALUE',
  });
  const db={query:async (sql:string)=>{
    if(sql.includes('accommodation_profiles'))return {rows:[{profile:input.profile,rooms:input.rooms,sales_status:'closed',placements:[]}]};
    if(sql.includes('WHERE id=$1 AND illustrative'))return {rows:[{
      id:productId,category_id:'accommodation',publication:'draft',updated_at:new Date(),revision:3,
      primary_destination_id:'da-nang',name_vi:'Cơ sở thử',name_ko:'테스트 숙소',slug:'fixture-accommodation',
    }]};
    return {rows:[]};
  }} as Pick<PoolClient,'query'>;
  const preview=await readAccommodationPreview(db,productId);
  assert.equal(preview.property.address,'Địa chỉ thử');
  assert.deepEqual(preview.accommodation.property.address,{ko:'',vi:'Địa chỉ thử'});
  assert.deepEqual(preview.accommodation.property.district,{ko:'다낭',vi:'Đà Nẵng'});
  assert.deepEqual(preview.accommodation.rooms.map(item=>item.id),[room.id]);
  assert.deepEqual(preview.rooms,preview.accommodation.rooms);
  assert.equal(preview.rooms[0].coverUrl,'/api/v1/admin/catalog/media/'+assetId);
  assert.deepEqual(preview.accommodation.ratePlans,[]);
  assert.equal(preview.accommodation.pricing.status,'QUOTE_REQUIRED');
  assert.doesNotMatch(JSON.stringify(preview),/supplierName|internalCostNote|PRIVATE_SUPPLIER_VALUE|PRIVATE_COST_VALUE/);
});

test('protected preview projects coordinates, bilingual address/district and nearby places',async()=>{
  const input=accommodation();
  Object.assign(input.profile,{
    address:'5 Truong Sa, Ngu Hanh Son, Da Nang',
    addressKo:'다낭 응우한선 쯔엉사 5번지',
    district:'Ngũ Hành Sơn',
    districtKo:'응우한선',
    latitude:'16.0149',
    longitude:'108.2627',
    nearbyPlaces:[{
      id:'marble-mountains',
      nameVi:'Danh thắng Ngũ Hành Sơn',
      nameKo:'오행산 (마블 마운틴)',
      category:'landmark' as const,
      distanceKm:1.4,
      travelMinutes:5,
      travelMode:'drive' as const,
      latitude:'16.0044',
      longitude:'108.2633',
    }],
  });
  const db={query:async (sql:string)=>{
    if(sql.includes('accommodation_profiles'))return {rows:[{profile:input.profile,rooms:input.rooms,sales_status:'closed',placements:[]}]};
    if(sql.includes('WHERE id=$1 AND illustrative'))return {rows:[{
      id:productId,category_id:'accommodation',publication:'draft',updated_at:new Date(),revision:4,
      primary_destination_id:'da-nang',name_vi:'Cơ sở thử',name_ko:'테스트 숙소',slug:'fixture-accommodation',
    }]};
    return {rows:[]};
  }} as Pick<PoolClient,'query'>;
  const preview=await readAccommodationPreview(db,productId);
  assert.deepEqual(preview.accommodation.property.coordinates,{lat:16.0149,lng:108.2627});
  assert.deepEqual(preview.accommodation.property.address,{ko:'다낭 응우한선 쯔엉사 5번지',vi:'5 Truong Sa, Ngu Hanh Son, Da Nang'});
  assert.deepEqual(preview.accommodation.property.district,{ko:'응우한선',vi:'Ngũ Hành Sơn'});
  assert.equal(preview.accommodation.property.nearbyPlaces?.length,1);
  assert.deepEqual(preview.accommodation.property.nearbyPlaces?.[0],{
    id:'marble-mountains',
    name:{ko:'오행산 (마블 마운틴)',vi:'Danh thắng Ngũ Hành Sơn'},
    category:'landmark',
    distanceKm:1.4,
    travelMinutes:5,
    travelMode:'drive',
    coordinates:{lat:16.0044,lng:108.2633},
  });
});

test('incomplete nearby place coordinates are rejected on save',async()=>{
  const input=accommodation();
  input.profile.nearbyPlaces=[{
    id:'bad-place',
    nameVi:'Địa điểm lỗi',
    nameKo:'오류 명소',
    category:'landmark',
    latitude:'16.01',
    longitude:'',
  }];
  const {db,savedRooms}=database();
  await assert.rejects(saveAccommodation(db,productId,input,'accommodation',canonicalVideo),
    error=>error instanceof ApiError&&error.status===422);
  assert.equal(savedRooms.length,0);
});
