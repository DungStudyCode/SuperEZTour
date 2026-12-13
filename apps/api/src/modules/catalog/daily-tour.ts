import {createHash} from 'node:crypto';
import {isValidCalendarDate} from '@superez/contracts';
import {displayMoney,type CurrencyPolicy} from '@superez/contracts/marketplace';
import {ApiError} from '../../shared/errors.ts';

export type Pair={ko:string;vi:string};
export type Price={amount:number|null;method:'automatic'|'manual';manualKrw:number|null};
export type Tier={key:string;role:'adult'|'child'|'infant';title:Pair;policy:Pair;min:number;max:number;active:boolean;price:Price;cost:number|null;supplier:string};
export type Zone={key:string;title:Pair;note:Pair;mode:'included'|'fixed'|'quote-required';unit:'booking'|'guest';price:Price;cost:number|null};
export type DailyTour={durationMinutes:number|null;startTime:string;endTime:string;meal:Pair;transferNote:Pair;
  transferEnabled:boolean;hotelEnabled:boolean;notesEnabled:boolean;maxGuests:number;validFrom:string;validUntil:string;weekdays:number[];
  format?:Pair;highlights:Pair[];includes:Pair[];excludes:Pair[];itinerary:{key:string;time:string;endTime?:string;timeLabel:Pair;location?:Pair;title:Pair;description:Pair;assetId:string;extraAssetIds?:string[]}[];
  policies:{key:string;title:Pair;description:Pair}[];faq:{key:string;question:Pair;answer:Pair}[];tiers:Tier[];pickupZones:Zone[]};
export function invalid(path:string):never{throw new ApiError(422,'VALIDATION_FAILED',[{path,code:'INVALID_DAILY_TOUR'}])}
export function object(raw:unknown):Record<string,unknown>{if(!raw||typeof raw!=='object'||Array.isArray(raw))invalid('document');return raw as Record<string,unknown>}
export function text(raw:unknown,path:string,max=500){if(raw==null)return '';if(typeof raw!=='string'||raw.length>max||/[<>\x00-\x08\x0b\x0c\x0e-\x1f]/.test(raw))invalid(path);return raw.normalize('NFC').trim()}
export function pair(raw:unknown,path:string,required=false,max=500):Pair{const x=object(raw??{}),p={ko:text(x.ko,path+'.ko',max),vi:text(x.vi,path+'.vi',max)};if(required&&(!p.ko||!p.vi))invalid(path);return p}
export function list(raw:unknown,path:string,max=60):unknown[]{if(raw==null)return [];if(!Array.isArray(raw)||raw.length>max)invalid(path);return raw}
export function number(raw:unknown,path:string,min=0,max=2147483647):number{if(typeof raw!=='number'||!Number.isSafeInteger(raw)||raw<min||raw>max)invalid(path);return raw}
export function key(raw:unknown,path:string){const value=text(raw,path,80);if(!/^[a-z][a-z0-9-]*$/.test(value))invalid(path);return value}
function time(raw:unknown,path:string){const value=text(raw,path,5);if(value&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))invalid(path);return value}
function day(raw:unknown,path:string){const value=text(raw,path,10);if(value&&!isValidCalendarDate(value))invalid(path);return value}
function cost(raw:unknown,path:string){return raw==null?null:number(raw,path)}
function price(raw:unknown,path:string,required:boolean,allowZero=false):Price{const x=object(raw??{}),method=x.method??'automatic';if(!['automatic','manual'].includes(String(method)))invalid(path+'.method');return {amount:x.amount==null&&!required?null:number(x.amount,path+'.amount',allowZero?0:1),method:method as Price['method'],manualKrw:method==='manual'?number(x.manualKrw,path+'.manualKrw',allowZero?0:1):null}}
function unique<T extends {key:string}>(items:T[],path:string){if(new Set(items.map(x=>x.key)).size!==items.length)invalid(path);return items}

export function dailyDocument(raw:unknown,live:boolean):DailyTour {
  const x=object(raw), array=(name:string)=>list(x[name],name), pairs=(name:string)=>{
    const values=array(name).map((v,i)=>pair(v,name+'.'+i,live,1500));
    for(const locale of ['ko','vi'] as const)if(new Set(values.map(v=>v[locale]).filter(Boolean)).size!==values.filter(v=>v[locale]).length)invalid(name);
    return values;
  };
  const tiers=unique(array('tiers').map((raw,i)=>{const a=object(raw),p='tiers.'+i,active=a.active!==false;
    if(!['adult','child','infant'].includes(String(a.role)))invalid(p+'.role');
    const min=number(a.min??0,p+'.min',0,999),max=number(a.max??20,p+'.max',1,999);if(min>max)invalid(p+'.max');
    return {key:key(a.key,p+'.key'),role:a.role as Tier['role'],title:pair(a.title,p+'.title',live&&active),policy:pair(a.policy,p+'.policy',live&&active),min,max,active,
      price:price(a.price,p+'.price',live&&active&&a.role!=='infant',a.role!=='adult'),cost:cost(a.cost,p+'.cost'),supplier:text(a.supplier,p+'.supplier',200)};
  }),'tiers');
  if(live&&(!tiers.some(t=>t.active&&t.role==='adult'&&t.min>=1)||!tiers.some(t=>t.active&&t.price.amount)))invalid('tiers');
  const pickupZones=unique(array('pickupZones').map((raw,i)=>{const a=object(raw),p='pickupZones.'+i;
    if(!['included','fixed','quote-required'].includes(String(a.mode))||!['booking','guest'].includes(String(a.unit)))invalid(p);
    return {key:key(a.key,p+'.key'),title:pair(a.title,p+'.title',live),note:pair(a.note,p+'.note'),mode:a.mode as Zone['mode'],unit:a.unit as Zone['unit'],price:price(a.price,p+'.price',live&&a.mode==='fixed'),cost:cost(a.cost,p+'.cost')};
  }),'pickupZones');
  let previous='';
  const itinerary=unique(array('itinerary').map((raw,i)=>{
    const a=object(raw),p='itinerary.'+i,start=time(a.time,p+'.time'),end=time(a.endTime,p+'.endTime');
    if(start&&start<previous)invalid(p+'.time');
    if(end&&(!start||end<=start))invalid(p+'.endTime');
    previous=start||previous;
    const assetId=text(a.assetId,p+'.assetId',64);
    const extra=list(a.extraAssetIds,p+'.extraAssetIds',39).map(v=>text(v,p+'.extraAssetIds',64));
    if(extra.length&&(!assetId||extra.includes(assetId)||new Set(extra).size!==extra.length))invalid(p+'.extraAssetIds');
    const location=pair(a.location,p+'.location');
    return {key:key(a.key,p+'.key'),time:start,...(end&&{endTime:end}),timeLabel:pair(a.timeLabel,p+'.timeLabel'),
      ...((location.vi||location.ko)&&{location:pair(location,p+'.location',live)}),
      title:pair(a.title,p+'.title',live),description:pair(a.description,p+'.description',live,2500),assetId,...(extra.length&&{extraAssetIds:extra})};
  }),'itinerary');
  const policies=unique(array('policies').map((raw,i)=>{const a=object(raw),p='policies.'+i;return {key:key(a.key,p+'.key'),title:pair(a.title,p+'.title',live),description:pair(a.description,p+'.description',live,2500)}}),'policies');
  const faq=unique(array('faq').map((raw,i)=>{const a=object(raw),p='faq.'+i;return {key:key(a.key,p+'.key'),question:pair(a.question,p+'.question',live),answer:pair(a.answer,p+'.answer',live,2500)}}),'faq');
  const validFrom=day(x.validFrom,'validFrom'),validUntil=day(x.validUntil,'validUntil');if(validFrom&&validUntil&&validUntil<validFrom)invalid('validUntil');
  const startTime=time(x.startTime,'startTime'),endTime=time(x.endTime,'endTime');if(startTime&&endTime&&endTime<=startTime)invalid('endTime');
  const format=pair(x.format,'format');
  return {...((format.vi||format.ko)&&{format:pair(format,'format',live)}),durationMinutes:x.durationMinutes==null&&!live?null:number(x.durationMinutes,'durationMinutes',1,1440),startTime,endTime,meal:pair(x.meal,'meal'),transferNote:pair(x.transferNote,'transferNote'),
    transferEnabled:x.transferEnabled===true,hotelEnabled:x.hotelEnabled===true,notesEnabled:x.notesEnabled!==false,maxGuests:number(x.maxGuests??20,'maxGuests',1,999),validFrom,validUntil,
    weekdays:list(x.weekdays??[0,1,2,3,4,5,6],'weekdays',7).map(v=>number(v,'weekdays',0,6)),highlights:pairs('highlights'),includes:pairs('includes'),excludes:pairs('excludes'),itinerary,policies,faq,tiers,pickupZones};
}
export function publicDailyTour(t:DailyTour,policy?:CurrencyPolicy|null){
  const marketPrices=policy===undefined?undefined:Object.fromEntries([...t.tiers.filter(t=>t.active!==false),...t.pickupZones].map(v=>{
    const converted=v.price.amount?displayMoney(v.price.amount,'VND','ko',policy):null;
    return [v.key,{VND:v.price.amount,KRW:v.price.method==='manual'?v.price.manualKrw:v.price.amount===0?0:converted?.currency==='KRW'?converted.amount:null}];
  }));
  return {...t,...(marketPrices?{marketPrices}:{}),tiers:t.tiers.filter(t=>t.active!==false).map(({cost,supplier,active,...p})=>p),pickupZones:t.pickupZones.map(({cost,...p})=>p)};
}
export const dailySection=(s:{heading?:{vi:string}|null})=>s.heading?.vi==='daily-tour-v1';
export function readDailyTour(content:{heading?:{vi:string}|null;body:{vi:string}}[]):DailyTour|undefined{const s=content.find(dailySection);return s?JSON.parse(s.body.vi):undefined}

export function estimateDaily(t:DailyTour,raw:unknown,revision:number,policy:CurrencyPolicy|null,now=new Date()){
  const x=object(raw),currency=x.currency;
  const allowed=new Set(['kind','serviceDate','tierCounts','pickupZoneId','hotel','notes','currency','estimateToken','slotId','variantId','adults','childAges','departureDate','packageId','surchargeIds','largeGroup']);
  if(Object.keys(x).some(k=>!allowed.has(k)))invalid('configuration');
  if(x.slotId||x.variantId||x.packageId||x.adults||x.departureDate||x.largeGroup||
    (Array.isArray(x.childAges)&&x.childAges.length)||(Array.isArray(x.surchargeIds)&&x.surchargeIds.length))invalid('configuration');
  if(!['VND','KRW'].includes(String(currency)))invalid('currency');
  const date=day(x.serviceDate,'serviceDate'),today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(now);
  if(!date||date<today||(t.validFrom&&date<t.validFrom)||(t.validUntil&&date>t.validUntil)||!t.weekdays.includes(new Date(date+'T12:00:00+07:00').getUTCDay()))invalid('serviceDate');
  const counts=object(x.tierCounts),tiers=t.tiers.filter(v=>v.active!==false);
  if(Object.keys(counts).some(k=>!tiers.some(t=>t.key===k)))invalid('tierCounts');
  let guests=0,unknown=false;
  const unitPrice=(p:Price)=>{if(p.amount==null)return null;if(currency==='VND')return p.amount;if(p.method==='manual')return p.manualKrw;if(p.amount===0)return 0;const converted=displayMoney(p.amount,'VND','ko',policy);if(converted.currency!=='KRW')throw new ApiError(503,'CURRENCY_UNAVAILABLE');return converted.amount};
  const lines:{key:string;title:Pair;quantity:number;unitAmount:number;amount:number}[]=[];
  for(const tier of tiers){const quantity=number(counts[tier.key]??0,'tierCounts.'+tier.key,tier.min,tier.max);guests+=quantity;if(!quantity)continue;const amount=unitPrice(tier.price);if(amount===null){unknown=true;continue}lines.push({key:tier.key,title:tier.title,quantity,unitAmount:amount,amount:amount*quantity})}
  if(!guests||guests>t.maxGuests)invalid('tierCounts');
  const zone=x.pickupZoneId==null?undefined:t.pickupZones.find(v=>v.key===x.pickupZoneId);
  if(x.pickupZoneId&&!zone)invalid('pickupZoneId');
  if(!t.transferEnabled&&x.pickupZoneId)invalid('pickupZoneId');
  if(t.transferEnabled){if(!zone||zone.mode==='quote-required')unknown=true;else if(zone.mode==='fixed'){const quantity=zone.unit==='guest'?guests:1,amount=unitPrice(zone.price);if(amount===null)unknown=true;else lines.push({key:zone.key,title:zone.title,quantity,unitAmount:amount,amount:amount*quantity})}}
  const hotel=text(x.hotel,'hotel',120),notes=text(x.notes,'notes',350);if((!t.hotelEnabled&&hotel)||(!t.notesEnabled&&notes))invalid('selection');
  const subtotal=lines.reduce((n,l)=>n+l.amount,0);if(!Number.isSafeInteger(subtotal)||subtotal>2147483647)invalid('total');
  const snapshot={pricingRevision:revision,rateRevision:policy?.revision??0,currency,lines,subtotal,total:unknown?null:subtotal};
  const token=createHash('sha256').update(JSON.stringify({snapshot,date,counts:tiers.map(t=>[t.key,counts[t.key]??0]),zone:zone?.key??null,hotel,notes})).digest('hex');
  return {...snapshot,token};
}
