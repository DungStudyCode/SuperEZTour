import {salePrices,type SalePrice} from '@superez/contracts/marketplace';
import {currencyPolicy} from './currency.ts';
import {ApiError} from '../../shared/errors.ts';
import {key,list,number,object,pair,text} from './daily-tour.ts';
import type {PoolClient} from 'pg';

export function fail(path:string):never{
  throw new ApiError(422,'VALIDATION_FAILED',[{path,code:'INVALID_HONEYMOON'}]);
}
export function honeymoonDocument(raw:unknown,live=true){
  const d=object(raw);
  function rows<T>(data:unknown,path:string,parse:(x:Record<string,unknown>,p:string)=>T,min=0,max=40){
    const values=list(data,path,max);
    if(live&&values.length<min)fail(path);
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
    if(live&&!credit)fail(p+'.credit');
    return {id,credit,concept:x.concept===true,source:url(x.source,p+'.source'),license:url(x.license,p+'.license'),
      alt:pair(x.alt,p+'.alt',live),caption:pair(x.caption,p+'.caption',live)};
  },1);
  const ids=new Set(gallery.map(x=>x.id));
  if(ids.size!==gallery.length)fail('gallery');
  function image(v:unknown,p:string,required=false){
    const id=text(v,p);
    if((id||required&&live)&&!ids.has(id))fail(p);
    return id;
  }
  function images(v:unknown,p:string){return [...new Set(list(v,p,12).map(id=>image(id,p,true)))].filter(Boolean)}
  const translated=(x:Record<string,unknown>,p:string,k:string)=>pair(x[k],p+'.'+k,live,3000);
  const copy=(name:string)=>rows(d[name],name,(x,p)=>pair(x,p,live,1500),1);
  const days=rows(d.days,'days',(x,p)=>({
    title:translated(x,p,'title'),summary:translated(x,p,'summary'),images:images(x.images,p+'.images'),
    activities:rows(x.activities,p+'.activities',(a,q)=>({
      period:choice(a.period,q+'.period',['arrival','morning','afternoon','evening','departure']),
      title:translated(a,q,'title'),description:translated(a,q,'description'),images:images(a.images,q+'.images')
    }),1)
  }),2,30);
  function options(name:string){
    const opts=rows(d[name],name,(x,p)=>({key:key(x.key,p+'.key'),label:translated(x,p,'label')}),1);
    if(new Set(opts.map(v=>v.key)).size!==opts.length)fail(name);
    const value=text(d[name+'Default'],name+'Default');
    if((value||live)&&!opts.some(v=>v.key===value))fail(name+'Default');
    return {opts,value};
  }
  const stays=options('stays'),occasions=options('occasions');
  return {
    ...(d.price?{price:((p)=>({amount:p.amount,manualKrw:p.manualKrw,source:p.source,method:p.method}))(d.price as SalePrice)}:{}),
    destination:key(d.destination,'destination'),name:pair(d.name,'name',live,180),summary:pair(d.summary,'summary',live),
    overview:pair(d.overview,'overview',live,5000),subtitle:pair(d.subtitle,'subtitle',live),
    highlights:copy('highlights'),gallery,coverId:image(d.coverId,'coverId',true),days,
    nights:number(d.nights,'nights',0,Math.max(0,days.length)),
    experiences:rows(d.experiences,'experiences',(x,p)=>({
      title:translated(x,p,'title'),description:translated(x,p,'description'),image:image(x.image,p+'.image',true),optional:x.optional===true
    }),1),
    includes:copy('includes'),excludes:copy('excludes'),
    policies:rows(d.policies,'policies',(x,p)=>({title:translated(x,p,'title'),body:translated(x,p,'body')}),1),
    faq:rows(d.faq,'faq',(x,p)=>({question:translated(x,p,'question'),answer:translated(x,p,'answer')}),1),
    stays:stays.opts,staysDefault:stays.value,occasions:occasions.opts,occasionsDefault:occasions.value,
    maxLength:number(d.maxLength,'maxLength',1,1000),
    labels:Object.fromEntries(['date','help','stay','occasion','notes','placeholder','cta','trip','quote'].map(k=>[k,translated(object(d.labels),'labels',k)]))
  };
}
export async function readHoneymoon(db:Pick<PoolClient,'query'>,id:string,revision:number){
  const {rows:[r]}=await db.query(`SELECT h.document,p.revision FROM superez_catalog.honeymoon_management h
    JOIN superez_catalog.products p ON p.id=h.product_id WHERE h.product_id=$1 AND p.publication='published'`,[id]);
  if(!r)return;
  if(revision!==r.revision)throw new ApiError(409,'STALE_REVISION');
  const document=honeymoonDocument(r.document);
  return {...document,...(document.price?{marketPrices:salePrices(document.price,await currencyPolicy(db))}:{})};
}
export function coupleSelection(h:ReturnType<typeof honeymoonDocument>,c:Record<string,unknown>){
  const stay=h.stays.find(v=>v.key===c.stayId),occasion=h.occasions.find(v=>v.key===c.occasionId);
  if(!stay||!occasion||c.adults!==2||!Array.isArray(c.childAges)||c.childAges.length||c.variantId||c.slotId||c.packageId||c.departureDate||c.largeGroup||Array.isArray(c.surchargeIds)&&c.surchargeIds.length||c.tierCounts||String(c.coupleNotes??'').length>h.maxLength)fail('configuration');
  return {stay:stay.label,occasion:occasion.label,adults:2,notes:c.coupleNotes||''};
}
