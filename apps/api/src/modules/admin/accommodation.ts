import type {
  AccommodationAmenityCategory,
  AccommodationAmenityCondition,
  AccommodationBedType,
  AccommodationCustomerRoom,
  AccommodationNearbyCategory,
  AccommodationReferencePrice,
  AccommodationTravelMode,
  AccommodationUnitType,
} from '@superez/contracts';
import type {PoolClient} from 'pg';
import {ApiError} from '../../shared/errors.ts';

const text = {type:'string', maxLength:2000, pattern:'^[^<>]*$'};
const requiredText = {...text, minLength:1, pattern:'^[^<>]*[^<>\\s][^<>]*$'};
const uuid = {type:'string', pattern:'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'};
const time = {type:'string', pattern:'^(?:[01][0-9]|2[0-3]):[0-5][0-9]$'};
const ids = {type:'array', maxItems:60, uniqueItems:true, items:{type:'string', pattern:'^[a-z][a-z0-9-]{0,79}$'}};
const integer = (minimum:number, maximum:number) => ({type:'integer',minimum,maximum});
const object = (properties:Record<string,unknown>, optional:Record<string,unknown>={}) => ({
  type:'object', additionalProperties:false, required:Object.keys(properties), properties:{...properties,...optional},
});
const list = (items:unknown, maxItems:number) => ({type:'array',items,maxItems});
const asset = {type:['string','null'],pattern:'^[a-f0-9]{64}$'};
const referencePriceMax = 2147483647;
const referencePrice = {anyOf:[{type:'null'},object({
  amount:{type:'number',exclusiveMinimum:0,maximum:referencePriceMax},
  currency:{enum:['KRW','VND','USD']},
  unit:{enum:['ROOM_PER_NIGHT','UNIT_PER_NIGHT']},
})]};
const media = object({id:{...requiredText,maxLength:100},url:{type:'string',maxLength:300},
  assetId:asset,altVi:requiredText,altKo:requiredText,
  captionVi:{...text,type:['string','null']},captionKo:{...text,type:['string','null']}});

const localizedAmenity = object({
  id:{...requiredText,maxLength:80},
  category:{enum:['leisure','dining','family','transport','general','accessibility']},
  icon:{enum:['waves','sparkles','dumbbell','umbrella','utensils','coffee','wine','baby','users',
    'plane','car','bike','wifi','clock','concierge','luggage','accessibility','elevator','shield']},
  nameVi:{...requiredText,maxLength:160},nameKo:{...requiredText,maxLength:160},
  noteVi:text,noteKo:text,condition:{enum:['free','paid','by-plan','on-request']},
  selected:{type:'boolean'},featured:{type:'boolean'},
},{isCustom:{type:'boolean'}});

const bedTypes=['king','queen','twin','double','sofa-bed','bunk'];
const bedroom = object({
  id:uuid,nameVi:requiredText,nameKo:requiredText,
  configurations:{...list(object({
    id:uuid,beds:{...list(object({
      id:uuid,type:{enum:[...bedTypes,'extra-bed']},quantity:integer(1,50),
    }),20),minItems:1},
  }),8),minItems:1},
});

const nearbyPlace = object({
  id:{...requiredText,maxLength:80},
  nameVi:{...requiredText,maxLength:160},
  nameKo:{...requiredText,maxLength:160},
  category:{enum:['airport','beach','landmark','dining','shopping','golf','transit','other']},
},{
  distanceKm:{type:['number','null'],exclusiveMinimum:0,maximum:500},
  travelMinutes:{type:['integer','null'],minimum:1,maximum:600},
  travelMode:{type:['string','null'],enum:['drive','walk',null]},
  latitude:{type:'string',pattern:'^(?:-?[0-9]{1,2}(?:\\.[0-9]{1,8})?)?$'},
  longitude:{type:'string',pattern:'^(?:-?[0-9]{1,3}(?:\\.[0-9]{1,8})?)?$'},
});

export const accommodationSchema = object({
  profile:object({
    propertyType:{type:'string',enum:['','hotel','resort','villa','boutique','homestay','serviced-apartment']},
    starRating:{type:'string',enum:['','1','2','3','4','5']},district:text,address:text,
    latitude:{type:'string',pattern:'^(?:-?[0-9]{1,2}(?:\\.[0-9]{1,8})?)?$'},
    longitude:{type:'string',pattern:'^(?:-?[0-9]{1,3}(?:\\.[0-9]{1,8})?)?$'},
    checkInTime:time,checkOutTime:time,childPolicyNote:text,extraBedNote:text,cancellationNote:text,
    childPolicyNoteKo:text,extraBedNoteKo:text,cancellationNoteKo:text,
    hotelAmenities:ids,roomAmenities:ids,supplierName:text,supplierContact:text,
    supplierEmail:{type:'string',maxLength:254,pattern:'^(?:[^\\s@<>]+@[^\\s@<>]+\\.[^\\s@<>]+)?$'},internalCostNote:text,
  },{
    districtKo:text,
    addressKo:text,
    mediaRightsStatus:{type:'string',enum:['verified','demo-licensed','unverified']},
    propertyAmenities:list(localizedAmenity,60),
    nearbyPlaces:list(nearbyPlace,20),
  }),
  rooms:list(object({
    id:uuid,code:{type:'string',pattern:'^(?:[A-Z0-9][A-Z0-9-]{0,39})?$'},nameVi:requiredText,nameKo:requiredText,
    category:{type:'string',enum:['standard','superior','deluxe','suite','family','villa','custom']},
    customCategory:text,areaSqm:{type:'number',exclusiveMinimum:0,maximum:10000},
    viewVi:text,viewKo:text,descriptionVi:text,descriptionKo:text,
    highlightsVi:list(requiredText,20),highlightsKo:list(requiredText,20),
    beds:{...list(object({id:requiredText,type:{type:'string',enum:['king','queen','twin','double','sofa-bed','bunk']},quantity:integer(1,50)}),400),minItems:1},
    standardAdults:integer(1,100),maxAdults:integer(1,100),maxChildren:integer(0,100),maxGuests:integer(1,200),
    extraBedPolicyVi:text,extraBedPolicyKo:text,amenities:ids,coverUrl:{type:['string','null'],maxLength:300},
    gallery:list(media,30),videos:list(media,10),status:{type:'string',enum:['draft','visible','hidden']},
    displayOrder:integer(0,10000),featured:{type:'boolean'},ratePlanCount:{type:'integer',const:0},
  },{
    coverMediaId:{type:['string','null'],maxLength:100},unitType:{enum:['hotel-room','suite','residence','villa']},
    areaSqmMax:{type:['number','null'],exclusiveMinimum:0,maximum:10000},
    childAgeFrom:{type:['integer','null'],minimum:0,maximum:17},childAgeTo:{type:['integer','null'],minimum:0,maximum:17},
    bedrooms:list(bedroom,20),roomPolicyVi:text,roomPolicyKo:text,referencePrice,
  }),50),
});

type PropertyAmenity = {
  id:string;category:AccommodationAmenityCategory;nameVi:string;nameKo:string;noteVi:string;noteKo:string;
  condition:AccommodationAmenityCondition;selected:boolean;featured:boolean;
};
type Bedroom = {
  id:string;nameVi:string;nameKo:string;
  configurations:{id:string;beds:{id:string;type:AccommodationBedType;quantity:number}[]}[];
};
type Media = {id:string;url:string;assetId:string|null;altVi:string;altKo:string;captionVi:string|null;captionKo:string|null};
type Room = {
  id:string;code:string;category:AccommodationCustomerRoom['category'];customCategory:string;standardAdults:number;maxAdults:number;maxChildren:number;
  maxGuests:number;beds:{id:string;type:AccommodationBedType;quantity:number}[];coverUrl:string|null;coverMediaId?:string|null;gallery:Media[];videos:Media[];
  nameVi:string;nameKo:string;areaSqm:number;areaSqmMax?:number|null;viewVi:string;viewKo:string;
  descriptionVi:string;descriptionKo:string;highlightsVi:string[];highlightsKo:string[];
  extraBedPolicyVi:string;extraBedPolicyKo:string;amenities:string[];status:string;displayOrder:number;featured:boolean;
  unitType?:AccommodationUnitType;childAgeFrom?:number|null;childAgeTo?:number|null;bedrooms?:Bedroom[];roomPolicyVi?:string;roomPolicyKo?:string;
  referencePrice?:AccommodationReferencePrice|null;
};
type NearbyPlace = {
  id:string;nameVi:string;nameKo:string;category:AccommodationNearbyCategory;
  distanceKm?:number|null;travelMinutes?:number|null;travelMode?:AccommodationTravelMode|null;
  latitude?:string;longitude?:string;
};
export type Accommodation = {
  profile:Record<string,unknown>&{
    latitude:string;longitude:string;districtKo?:string;addressKo?:string;
    propertyAmenities?:PropertyAmenity[];nearbyPlaces?:NearbyPlace[];
  };
  rooms:Room[];
};
type Query = Pick<PoolClient,'query'>;

export async function readAccommodation(db:Query,id:string) {
  const {rows:[row]}=await db.query<{profile:Accommodation['profile']|null;rooms:Room[];sales_status:string;placements:string[]}>(
    `SELECT a.profile,p.sales_status,COALESCE((SELECT jsonb_agg(r.details ORDER BY r.position,r.id)
      FROM superez_catalog.accommodation_rooms r WHERE r.product_id=p.id),'[]') AS rooms,
      ARRAY(SELECT x.placement FROM superez_catalog.product_placements x WHERE x.product_id=p.id ORDER BY x.placement) AS placements
      FROM superez_catalog.products p LEFT JOIN superez_catalog.accommodation_profiles a ON a.product_id=p.id
      WHERE p.id=$1 AND p.category_id='accommodation' AND NOT p.illustrative`,[id]);
  if(!row)return {};
  return {salesStatus:row.sales_status,placements:row.placements,
    ...(row.profile?{accommodation:{profile:row.profile,
      rooms:row.rooms.map(room=>({...room,referencePrice:room.referencePrice??null}))}}:{})};
}

export async function saveAccommodation(
  db:Query,id:string,input:Accommodation,category:string,canonicalVideo:(url:string)=>string,
) {
  if(category!=='accommodation')throw new ApiError(404,'NOT_FOUND');
  const fail=(path:string,code:string):never=>{
    throw new ApiError(422,'VALIDATION_FAILED',[{path:`accommodation.${path}`,code}]);
  };
  const {profile,rooms}=input;
  if(Math.abs(Number(profile.latitude))>90||Math.abs(Number(profile.longitude))>180||
    Boolean(profile.latitude)!==Boolean(profile.longitude))fail('profile.latitude','INVALID_COORDINATES');
  if(profile.propertyAmenities){
    const normalize=(value:string)=>value.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
    for(const key of ['id','nameVi','nameKo'] as const){
      if(new Set(profile.propertyAmenities.map(item=>normalize(item[key]))).size!==profile.propertyAmenities.length)
        fail('profile.propertyAmenities','DUPLICATE_AMENITY');
    }
  }
  if(profile.nearbyPlaces){
    if(new Set(profile.nearbyPlaces.map(item=>item.id)).size!==profile.nearbyPlaces.length)
      fail('profile.nearbyPlaces','DUPLICATE_NEARBY_PLACE');
    for(const [index,place] of profile.nearbyPlaces.entries()){
      const lat=place.latitude?.trim()??'';
      const lng=place.longitude?.trim()??'';
      if(Boolean(lat)!==Boolean(lng)||
        (lat&&(!Number.isFinite(Number(lat))||Math.abs(Number(lat))>90||!Number.isFinite(Number(lng))||Math.abs(Number(lng))>180))){
        fail(`profile.nearbyPlaces.${index}.latitude`,'INVALID_COORDINATES');
      }
    }
  }
  const roomIds=new Set(rooms.map(room=>room.id));
  const codes=rooms.map(room=>room.code).filter(Boolean);
  if(roomIds.size!==rooms.length||new Set(codes).size!==codes.length)fail('rooms','DUPLICATE_ROOM');
  const mediaAssets=[...new Set(rooms.flatMap(room=>[...room.gallery,...room.videos]).map(item=>item.assetId)
    .filter((key):key is string=>Boolean(key)))];
  const {rows:assets}=await db.query<{id:string;mime:string}>(
    'SELECT id,mime FROM superez_catalog.media_assets WHERE id=ANY($1::text[])',[mediaAssets]);
  const mimeById=new Map(assets.map(item=>[item.id,item.mime]));
  for(const [index,room] of rooms.entries()){
    const field=`rooms.${index}`;
    if(room.referencePrice){
      const {amount,currency}=room.referencePrice;
      const precision=currency==='USD'?/^\d+(?:\.\d{1,2})?$/:/^\d+$/;
      if(amount<=0||amount>referencePriceMax||!precision.test(String(amount)))
        fail(field+'.referencePrice.amount','INVALID_REFERENCE_PRICE_AMOUNT');
    }
    if(room.maxAdults<room.standardAdults||room.maxGuests<room.maxAdults||
      room.maxGuests>room.maxAdults+room.maxChildren)fail(field+'.maxGuests','INVALID_ROOM_CAPACITY');
    if(room.category==='custom'&&!room.customCategory.trim())fail(field+'.customCategory','REQUIRED');
    if(new Set(room.beds.map(bed=>bed.id)).size!==room.beds.length)fail(field+'.beds','DUPLICATE_BED');
    if(room.areaSqmMax!=null&&room.areaSqmMax<room.areaSqm)fail(field+'.areaSqmMax','INVALID_AREA_RANGE');
    if((room.childAgeFrom==null)!==(room.childAgeTo==null)||
      (room.childAgeFrom!=null&&room.childAgeTo!=null&&(room.childAgeFrom>room.childAgeTo||room.maxChildren===0)))
      fail(field+'.childAgeTo','INVALID_CHILD_AGE_RANGE');
    const bedrooms=room.bedrooms??[];
    if(new Set(bedrooms.map(item=>item.id)).size!==bedrooms.length)fail(field+'.bedrooms','DUPLICATE_BEDROOM');
    for(const bedroom of bedrooms){
      if(new Set(bedroom.configurations.map(item=>item.id)).size!==bedroom.configurations.length)
        fail(field+'.bedrooms','DUPLICATE_BED_CONFIGURATION');
      for(const configuration of bedroom.configurations){
        if(!configuration.beds.some(bed=>bed.type!=='extra-bed'))fail(field+'.bedrooms','REQUIRED_PRIMARY_BED');
        if(new Set(configuration.beds.map(item=>item.id)).size!==configuration.beds.length)
          fail(field+'.bedrooms','DUPLICATE_BED');
      }
    }
    const mediaIds=[...room.gallery,...room.videos].map(item=>item.id);
    if(new Set(mediaIds).size!==mediaIds.length)fail(field+'.gallery','DUPLICATE_MEDIA');
    for(const [kind,items] of [['image',room.gallery],['video',room.videos]] as const){
      for(const item of items){
        if(item.assetId){
          if(item.url!=='/api/v1/catalog/media/'+item.assetId||
            !mimeById.get(item.assetId)?.startsWith(kind+'/'))fail(field+'.'+kind,'INVALID_MEDIA_REFERENCE');
        }else if(kind==='video')item.url=canonicalVideo(item.url);
        else if(!/^\/assets\/[A-Za-z0-9/_%.-]+$/.test(item.url)||item.url.split('/').includes('..')){
          fail(field+'.gallery','INVALID_MEDIA_REFERENCE');
        }
      }
    }
    const cover=room.gallery.find(item=>room.coverMediaId!=null?item.id===room.coverMediaId:item.url===room.coverUrl);
    if((room.coverMediaId||room.coverUrl)&&!cover)fail(field+'.coverMediaId','INVALID_MEDIA_REFERENCE');
    room.coverMediaId=cover?.id??null;
    room.coverUrl=cover?.url??null;
  }
  await db.query(`INSERT INTO superez_catalog.accommodation_profiles(product_id,profile)
    VALUES($1,$2) ON CONFLICT(product_id) DO UPDATE SET profile=superez_catalog.accommodation_profiles.profile || EXCLUDED.profile`,[id,profile]);
  await db.query('DELETE FROM superez_catalog.accommodation_rooms WHERE product_id=$1 AND NOT(id=ANY($2::uuid[]))',[id,[...roomIds]]);
  for(const [position,room] of rooms.entries()){
    await db.query(`INSERT INTO superez_catalog.accommodation_rooms AS existing(product_id,id,position,details)
      VALUES($1,$2,$3,$4) ON CONFLICT(product_id,id) DO UPDATE
      SET position=EXCLUDED.position,details=CASE
        WHEN EXCLUDED.details ? 'referencePrice' OR NOT (existing.details ? 'referencePrice') THEN EXCLUDED.details
        ELSE EXCLUDED.details || jsonb_build_object('referencePrice',existing.details->'referencePrice')
      END`,[id,room.id,position,room]);
  }
}
