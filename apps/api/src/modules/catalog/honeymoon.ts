import {packageTier} from './product-tiers.ts';
import {canonicalizeVideoUrl} from './video-url.ts';
import {sanitizeRichText} from '../admin/rich-text-sanitizer.ts';
import {salePrices,type SalePrice} from '@superez/contracts/marketplace';
import {currencyPolicy,validateSale} from './currency.ts';
import {ApiError} from '../../shared/errors.ts';
import {key,list,number,object,pair as readPair,text} from './daily-tour.ts';
import type {PoolClient} from 'pg';

export function fail(path:string):never{
  throw new ApiError(422,'VALIDATION_FAILED',[{path,code:'INVALID_HONEYMOON'}]);
}
type Policy=Awaited<ReturnType<typeof currencyPolicy>>;
function sale(raw:unknown):SalePrice|undefined{
  if(!raw)return undefined;
  const {amount,manualKrw,source,method}=raw as SalePrice;
  return {amount,manualKrw,source,method};
}
function date(raw:unknown,path:string){
  const value=text(raw,path,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)fail(path);
  return value;
}
function packageOverview(value:unknown){
  const source=object(value??{});
  function localized(language:'ko'|'vi'){
    const raw=source[language],path='overview.'+language;
    if(typeof raw!=='string'||!/[<>]/.test(raw))return text(raw,path,5000);
    if(raw.length>5000||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(raw))fail(path);
    const safe=sanitizeRichText(raw.normalize('NFC'))||'';
    if(safe.length>5000||!safe.replace(/<[^>]*>|&nbsp;/g,'').trim())fail(path);
    return safe;
  }
  const ko=localized('ko'),vi=localized('vi');
  return {ko,vi};
}

export function honeymoonDocument(raw:unknown,live=true){
  try{
    return parseHoneymoon(raw,live);
  }catch(error){
    if(error instanceof ApiError && error.fields.some(field=>field.code==='INVALID_DAILY_TOUR')){
      throw new ApiError(error.status,error.code,error.fields.map(field=>
        field.code==='INVALID_DAILY_TOUR'?{...field,code:'INVALID_HONEYMOON'}:field));
    }
    throw error;
  }
}
function parseHoneymoon(raw:unknown,live:boolean){
  const d=object(raw);
  const missing=new Set<string>();
  function pair(value:unknown,path:string,required=false,max=500){
    const result=readPair(value,path,false,max);
    if(required&&(!result.ko||!result.vi))missing.add(path);
    return result;
  }
  function rows<T>(data:unknown,path:string,parse:(x:Record<string,unknown>,p:string)=>T,min=0,max=40){
    const values=list(data,path,max);
    if(live&&values.length<min)missing.add(path);
    return values.map((v,i)=>parse(object(v),path+'.'+i));
  }
  function choice(raw:unknown,path:string,options:string[]){
    const v=text(raw,path);
    if(!options.includes(v))fail(path);
    return v;
  }
  function url(v:unknown,path:string){
    const s=text(v,path,1000);
    if(s&&!/^https?:\/\/[^\s]+$/i.test(s))fail(path);
    return s;
  }
  const gallery=rows(d.gallery,'gallery',(x,p)=>{
    const id=text(x.id,p);
    if(!/^[a-f0-9]{64}$/.test(id))fail(p);
    const credit=text(x.credit,p+'.credit',500);
    if(live&&!credit)missing.add(p+'.credit');
    return {id,credit,concept:x.concept===true,source:url(x.source,p+'.source'),license:url(x.license,p+'.license'),
      alt:pair(x.alt,p+'.alt',live),caption:pair(x.caption,p+'.caption',live)};
  },1);
  const ids=new Set(gallery.map(x=>x.id));
  if(ids.size!==gallery.length)fail('gallery');
  function image(v:unknown,p:string,required=false){
    const id=text(v,p);
    if(id&&!ids.has(id))fail(p);
    if(!id&&required&&live)missing.add(p);
    return id;
  }
  function images(v:unknown,p:string){return [...new Set(list(v,p,12).map(id=>image(id,p,true)))].filter(Boolean)}
  const translated=(x:Record<string,unknown>,p:string,k:string)=>pair(x[k],p+'.'+k,live,3000);
  const copy=(name:string)=>rows(d[name],name,(x,p)=>pair(x,p,live,1500),1);
  const days=rows(d.days,'days',(x,p)=>({
    meals:pair(x.meals,p+'.meals'),transport:pair(x.transport,p+'.transport'),lodging:pair(x.lodging,p+'.lodging'),
    title:translated(x,p,'title'),summary:translated(x,p,'summary'),images:images(x.images,p+'.images'),
    activities:rows(x.activities,p+'.activities',(a,q)=>({
      period:choice(a.period,q+'.period',['arrival','morning','afternoon','evening','departure']),
      title:translated(a,q,'title'),description:translated(a,q,'description'),images:images(a.images,q+'.images')
    }),1)
  }),2,30);
  function serviceRules(raw:unknown,path:string){
    return Object.fromEntries(Object.entries(object(raw??{})).map(([id,state])=>{
      if(!['included','extra','unavailable'].includes(String(state)))fail(path);
      return [key(id,path),String(state)];
    }));
  }
  function options(name:string){
    const opts=rows(d[name],name,(x,p)=>({key:key(x.key,p+'.key'),label:translated(x,p,'label'),
      ...(name==='stays'?{...packageTier(x),active:x.active!==false,image:image(x.image,p+'.image'),description:pair(x.description,p+'.description'),
        lodging:pair(x.lodging,p+'.lodging'),room:pair(x.room,p+'.room'),meals:pair(x.meals,p+'.meals'),
        amenities:pair(x.amenities,p+'.amenities'),included:pair(x.included,p+'.included'),conditions:pair(x.conditions,p+'.conditions'),
        nights:x.nights==null?null:number(x.nights,p+'.nights',0,30),
        services:serviceRules(x.services,p+'.services'),
        benefits:pair(x.benefits,p+'.benefits'),price:sale(x.price)}:{})}),1);
    if(new Set(opts.map(v=>v.key)).size!==opts.length)fail(name);
    const value=text(d[name+'Default'],name+'Default');
    if(!value&&live)missing.add(name+'Default');
    if(value&&!opts.some(v=>v.key===value&&v.active!==false))fail(name+'Default');
    return {opts,value};
  }
  const stays=options('stays'),occasions=options('occasions');
  const overview=packageOverview(d.overview);
  if(live&&(!overview.ko||!overview.vi))missing.add('overview');
  const missingDestination=live&&!d.destination;
  if(missingDestination)missing.add('destination');
  const result={
    price:sale(d.price),quoteOnly:d.quoteOnly===true?true:undefined,
    seasons:rows(d.seasons,'seasons',(x,p)=>{
      const from=date(x.from,p+'.from'),to=date(x.to,p+'.to');
      if(from>to||!x.price)fail(p);
      return {from,to,price:sale(x.price)!};
    }),
    videos:rows(d.videos,'videos',(x,p)=>{
      const title=pair(x.title,p+'.title',live);
      try{return {url:canonicalizeVideoUrl(text(x.url,p+'.url',300)),title}}catch{fail(p+'.url')}
    },0,10),
    vacationType:pair(d.vacationType,'vacationType'),
    destination:missingDestination?'':key(d.destination,'destination'),name:pair(d.name,'name',live,180),summary:pair(d.summary,'summary',live),
    overview,subtitle:pair(d.subtitle,'subtitle',live),
    highlights:copy('highlights'),gallery,coverId:image(d.coverId,'coverId',true),days,
    nights:number(d.nights,'nights',0,30),
    experiences:rows(d.experiences,'experiences',(x,p)=>({
      title:translated(x,p,'title'),description:translated(x,p,'description'),image:image(x.image,p+'.image',true),optional:x.optional===true,active:x.active!==false,conditions:pair(x.conditions,p+'.conditions'),
      unit:pair(x.unit,p+'.unit'),
      ...(x.upgradePrice?{upgradeKey:key(x.upgradeKey,p+'.upgradeKey'),upgradePrice:sale(x.upgradePrice)}:{})
    }),1),
    includes:copy('includes'),excludes:copy('excludes'),
    policies:rows(d.policies,'policies',(x,p)=>({title:translated(x,p,'title'),body:translated(x,p,'body')}),1),
    faq:rows(d.faq,'faq',(x,p)=>({question:translated(x,p,'question'),answer:translated(x,p,'answer')}),1),
    stays:stays.opts,staysDefault:stays.value,occasions:occasions.opts,occasionsDefault:occasions.value,
    maxLength:number(d.maxLength,'maxLength',1,1000),
    labels:Object.fromEntries(['date','help','stay','occasion','notes','placeholder','cta','trip','quote'].map(k=>[k,translated(object(d.labels),'labels',k)]))
  };
  if(live&&result.nights>days.length)missing.add('nights');
  if(missing.size)throw new ApiError(422,'VALIDATION_FAILED',
    Array.from(missing,path=>({path,code:'INVALID_HONEYMOON'})));
  return result;
}
export async function readHoneymoon(db:Pick<PoolClient,'query'>,id:string,revision:number){
  const {rows:[r]}=await db.query(`SELECT h.document,p.revision FROM superez_catalog.honeymoon_management h
    JOIN superez_catalog.products p ON p.id=h.product_id WHERE h.product_id=$1 AND p.publication='published'`,[id]);
  if(!r)return;
  if(revision!==r.revision)throw new ApiError(409,'STALE_REVISION');
  const document=honeymoonDocument(r.document);
  return publicPackage(document,await currencyPolicy(db));
}
export function coupleSelection(h:ReturnType<typeof honeymoonDocument>,c:Record<string,unknown>){
  const stay=h.stays.find(v=>v.key===c.stayId),occasion=h.occasions.find(v=>v.key===c.occasionId);
  if(!stay||!occasion||c.adults!==2||!Array.isArray(c.childAges)||c.childAges.length||c.variantId||c.slotId||c.packageId||c.departureDate||c.largeGroup||Array.isArray(c.surchargeIds)&&c.surchargeIds.length||c.tierCounts||String(c.coupleNotes??'').length>h.maxLength)fail('configuration');
  return {stay:stay.label,lodging:stay.lodging,room:stay.room,occasion:occasion.label,adults:2,notes:c.coupleNotes||''};
}

type Package=ReturnType<typeof honeymoonDocument>;
export function validatePackagePrices(h:Package,policy:Policy){
  if(h.price)h.price=validateSale(h.price,policy,'price');
  h.stays.forEach((s,i)=>{if(s.price)s.price=validateSale(s.price,policy,'stays.'+i+'.price')});
  const keys=new Set();
  h.experiences.forEach((x,i)=>{
    if(!x.upgradePrice)return;
    if(!x.optional||keys.has(x.upgradeKey))fail('experiences.'+i+'.upgradeKey');
    keys.add(x.upgradeKey);
    x.upgradePrice=validateSale(x.upgradePrice,policy,'experiences.'+i+'.upgradePrice');
  });
  h.seasons.forEach((s,i)=>{
    if(h.seasons.slice(0,i).some(t=>s.from<=t.to&&t.from<=s.to))fail('seasons.'+i+'.from');
    s.price=validateSale(s.price,policy,'seasons.'+i+'.price');
  });
  for(const [i,s] of h.stays.entries()){
    if(Object.keys(s.services??{}).some(id=>!keys.has(id)))fail('stays.'+i+'.services');
  }
  const active=h.stays.filter(s=>s.active!==false);
  if(!h.price&&active.length&&active.every(s=>s.price))h.price=active[0].price;
  if(!h.price&&(h.stays.some(s=>s.price)||keys.size||h.seasons.length))fail('price');
  if(h.quoteOnly&&h.price)fail('price');
}
export function publicPackage(h:Package,policy:Policy){
  const stays=h.stays.filter(s=>s.active!==false).map(s=>{
    const price=s.price??h.price;
    return {...s,marketPrices:price?salePrices(price,policy):undefined};
  });
  const min=(c:'KRW'|'VND')=>{
    const values=stays.flatMap(s=>s.marketPrices?.[c]?[s.marketPrices[c]!]:[]);
    return values.length?Math.min(...values):null;
  };
  const experiences=h.experiences.filter(x=>x.active).map(x=>({...x,marketPrices:x.upgradePrice?salePrices(x.upgradePrice,policy):undefined}));
  const seasons=h.seasons.map(x=>({...x,marketPrices:salePrices(x.price,policy)}));
  return {...h,stays,experiences,seasons,marketPrices:h.price?{KRW:min('KRW'),VND:min('VND')}:undefined};
}
export function packageEstimate(h:ReturnType<typeof publicPackage>,c:Record<string,unknown>){
  const currency=c.currency;
  if(currency!=='KRW'&&currency!=='VND')fail('currency');
  const stay=h.stays.find(s=>s.key===c.stayId);
  if(!stay)fail('stayId');
  const day=c.serviceDate==null||c.serviceDate===''?null:date(c.serviceDate,'serviceDate');
  if(c.adults!=null&&c.adults!==2)fail('adults');
  const season=day&&h.seasons.find(s=>s.from<=day&&day<=s.to);
  const ids=list(c.upgradeIds,'upgradeIds',20);
  if(ids.length!==new Set(ids).size)fail('upgradeIds');
  const upgrades=ids.map(id=>{
    const x=h.experiences.find(x=>x.optional&&x.upgradeKey===id);
    const state=typeof id==='string'?stay.services?.[id]:undefined;
    if(!x||state==='unavailable')fail('upgradeIds');
    if(state==='included')return null;
    const amount=x?.marketPrices?.[currency];
    if(!x||!amount)fail('upgradeIds');
    return {id:x.upgradeKey,title:x.title,amount};
  }).filter(x=>x!==null);
  const baseAmount=stay.marketPrices?.[currency];
  const seasonAmount=season?season.marketPrices[currency]:0;
  if(!baseAmount||seasonAmount==null)fail('price');
  const total=baseAmount+seasonAmount+upgrades.reduce((n,u)=>n+u.amount,0);
  if(!Number.isSafeInteger(total)||total>2147483647)fail('total');
  return {currency,baseAmount,seasonAmount,upgrades,total,packageName:stay.label,lodging:stay.lodging,room:stay.room,serviceDate:day,stayId:stay.key,guests:2};
}
