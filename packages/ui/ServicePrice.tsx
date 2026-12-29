import {useEffect,useRef,useState,type ReactNode} from 'react';
import {pricedCategory} from '../contracts/marketplace.js';
import type {Line,Seed} from './Quotation';

type Pair={vi:string;ko:string};
type Option={key:string;title:Pair};
type Product={id:string;revision:number;slug:string;golf?:{packages:Option[];facts:{holes:number}};dailyTour?:{transferEnabled:boolean;hotelEnabled:boolean;tiers:Option[];pickupZones:Option[]};honeymoon?:{stays:{key:string;label:Pair}[];experiences:{optional:boolean;upgradeKey:string;title:Pair}[]}};
export type TourReference={productId:string;revision:string;currency:string;amount:number;unit:'person'|'group';mode:string;tier?:{from:number;to:number}|null};
export function tourPriceText(price:TourReference,vi:boolean){
 const t=(a:string,b:string)=>vi?a:b;
 const range=price.tier&&price.tier.from>0
  ? (price.tier.to>price.tier.from?price.tier.from+'–'+price.tier.to:price.tier.from)+t(' khách','명'):'';
 return [
  price.mode==='starting'?t('Từ','최저'):'',
  price.amount.toLocaleString(vi?'vi-VN':'ko-KR'),
  price.currency==='VND'?'₫':'₩',
  price.unit==='group'?t('/ đoàn','/ 팀'):t('/ người','/ 인'),
  range?'· '+range:''
 ].filter(Boolean).join(' ');
}
type Props={onReference?:(value:TourReference|null)=>void;line:Line;seed?:Seed;vi:boolean;v:boolean;date:string;dated:boolean;patch:(p:Partial<Line>)=>void;advanced:ReactNode;discount:number;setDiscount:(n:number)=>void;total:number;show:boolean;terms:(p:Pair)=>void};
const fields:Record<string,string[]>={
 'private-tours':['adults','children'],'daily-tours':['pickup','hotel'],honeymoon:['nights','upgrades'],
 golf:['players','holes','time'],'attraction-tickets':['ticket','units'],cruises:['route','cabin','units'],
 accommodation:['room','rooms','guests'],'private-transport':['route','time','guests'],
 'spa-wellness':['treatment','time','duration','guests'],'local-guides':['language','time','duration','scope','guests']
};
const labels:Record<string,[string,string]>={
 adults:['Người lớn','성인'],children:['Trẻ em','아동'],guests:['Số khách','인원'],players:['Người chơi','인원'],holes:['Số hố','홀 수'],
 route:['Hành trình','경로'],time:['Thời gian','시간'],duration:['Thời lượng','소요 시간'],language:['Ngôn ngữ','언어'],scope:['Phạm vi','범위'],rooms:['Số phòng','객실 수'],room:['Hạng phòng','객실 등급'],cabin:['Cabin','객실'],pickup:['Vùng đón','픽업 지역'],ticket:['Loại vé','티켓 종류'],treatment:['Liệu trình','프로그램'],nights:['Số đêm','숙박 일수'],upgrades:['Nâng cấp','업그레이드'],units:['Số lượng','수량'],hotel:['Khách sạn','호텔']
};
const numeric=new Set(['adults','children','guests','rooms','players','holes','units','nights']);
const endpoint='/api/v1/catalog/products';
async function get(path:string,signal:AbortSignal,body?:unknown){
 const res=await fetch(endpoint+path,{signal,...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 if(!res.ok)throw Error();
 return res.json();
}
export function ServicePrice({onReference,line:l,seed,vi,v,date,dated,patch,advanced,discount,setDiscount,total,show,terms}:Props){
 const t=(a:string,b:string)=>vi?a:b,lang=vi?'vi':'ko';
 const currency=v?'VND':'KRW',key=v?'vnd':'krw',saved=v?'manualV':'manualK',extra=v?'extraV':'extraK';
 const cat=l.category,privateTour=cat==='private-tours',paid=!l.billing||l.billing==='extra';
 const source=seed?.items.find(x=>x.productId===l.productId);
 const config=source?.configuration;
 const [detail,set]=useState<Product>(),[packages,options]=useState<Option[]>([]);
 const [reference,setReference]=useState<TourReference|null>(null);
 const [pending,busy]=useState(false),[error,fail]=useState(false);
 const latest=useRef({patch,l,terms});latest.current={patch,l,terms};
 const eligible=paid&&!!l.productId&&pricedCategory(cat);
 const u=l.usage||{};
 const adults=u.adults??config?.adults??seed?.adults;
 const children=Math.min(99,Math.max(0,Number(u.children??config?.childAges?.length??seed?.children??0)||0));
 const ages=Array.from({length:children},(_,i)=>u.ages!==undefined?u.ages.split(',')[i]??'':String(config?.childAges?.[i]??seed?.ages?.[i]??''));
 const [uniformKey,uniform]=useState('');
 const rateKey=[l.productId,l.revision,currency].join(':');
 const sameRate=privateTour&&uniformKey===rateKey;
 const missing=privateTour&&!sameRate&&ages.some(x=>!/^\d{1,2}$/.test(x)||Number(x)>17);
 const defaults:Record<string,unknown>={adults,children,players:config?.players,holes:config?.holes??detail?.golf?.facts.holes,time:config?.preferredTimeWindow,guests:adults!=null?Number(adults)+children:undefined,units:source?.quantity,room:source?.packageName?.[lang],pickup:config?.pickupZoneId,upgrades:config?.upgradeIds?.join(',')};
 const value=(name:string)=>String(u[name]??defaults[name]??'');
 function usage(name:string,x:string){
  const next={...u,[name]:x};
  if(name==='children')next.ages=ages.slice(0,Number(x)).join(',');
  patch({usage:next});
 }
 useEffect(()=>{
  if(!eligible)return;
  const ac=new AbortController();
  const load=async()=>{
   let slug=l.slug;
   if(!slug&&l.code)slug=(await get('?q='+encodeURIComponent(l.code),ac.signal)).items.find((i:Product)=>i.id===l.productId)?.slug;
   if(!slug){fail(true);return}
   const product:Product=await get('/'+slug,ac.signal);
   if(product.id!==l.productId||String(product.revision)!==l.revision){fail(true);return}
   set(product);
   if(!privateTour)options(product.golf?.packages||product.honeymoon?.stays.map(x=>({key:x.key,title:x.label}))||[]);
  };
  void load().catch(()=>{if(!ac.signal.aborted)fail(true)});
  return ()=>ac.abort();
 },[l.productId,l.revision,eligible]);
 useEffect(()=>{
  uniform('');
  setReference(null);
  onReference?.(null);
  if(!privateTour||!eligible)return;
  const slug=l.slug||detail?.slug;
  if(!slug)return;
  const ac=new AbortController();
  void get('/'+slug+'/pricing?currency='+currency,ac.signal).then(pricing=>{
   if(ac.signal.aborted||pricing.currency!==currency||String(pricing.revision)!==l.revision)return;
   if(Array.isArray(pricing.childRules)&&!pricing.childRules.length&&pricing.mode!=='quote-only')uniform(rateKey);
   options(pricing.packages.map((x:{id:string;name:Pair})=>({key:x.id,title:x.name})));
   const ref=pricing.reference;
   if(!Number.isSafeInteger(ref?.amount)||ref.amount<=0||!['person','group'].includes(ref.unit))return;
   const value={...ref,productId:l.productId,revision:l.revision,currency};
   setReference(value);
   onReference?.(value);
  }).catch(()=>{/* A missing reference must not block negotiated pricing. */});
  return ()=>ac.abort();
 },[privateTour,eligible,l.slug||detail?.slug,l.productId,l.revision,currency,onReference]);
 const active=eligible&&l.mode!=='manual'&&!missing;
 const signature=JSON.stringify([date,currency,l.packageId,u,adults,ages,sameRate,config?.pickupZoneId]);
 useEffect(()=>{
  if(!active||!detail){
   if(missing&&l.mode==='catalog'&&l[key])patch({[key]:0,mode:'catalog'});
   busy(false);return
  }
  const ac=new AbortController();
  const request=async()=>{
   const path='/'+detail.slug;
   const calculate=async()=>{
    if(privateTour){
     if(!date||!adults)return;
     // Count adult-rate units only for estimation. Keep the actual party in the quote.
     return get(path+'/pricing/estimate?currency='+currency,ac.signal,{adults:Number(adults)+(sameRate?children:0),childAges:sameRate?[]:ages.map(Number),departureDate:date,packageId:l.packageId||null,surchargeIds:source?seed?.surcharges||[]:[]});
    }
    if(cat==='golf'){
     if(!l.packageId||!value('players')||!date||!value('time')||Number(value('holes'))!==detail.golf?.facts.holes)return;
     return get(path+'/golf-estimate?'+new URLSearchParams({currency,players:value('players'),packageId:l.packageId}),ac.signal);
    }
    if(cat==='daily-tours'){
     const tierCounts=Object.fromEntries((detail.dailyTour?.tiers||[]).map(x=>[x.key,Number(u['tier-'+x.key]??config?.tierCounts?.[x.key]??0)]));
     if(!date||!Object.values(tierCounts).some(Boolean))return;
     return get(path+'/daily-estimate',ac.signal,{revision:detail.revision,configuration:{currency,serviceDate:date,tierCounts,pickupZoneId:value('pickup')||null,hotel:value('hotel')}});
    }
    if(cat==='honeymoon'){
     if(!l.packageId||!date||adults!=null&&Number(adults)!==2||children)return;
     return get(path+'/honeymoon-estimate',ac.signal,{revision:detail.revision,configuration:{currency,serviceDate:date,stayId:l.packageId,upgradeIds:value('upgrades').split(',').filter(Boolean)}});
    }
    if(['attraction-tickets','cruises'].includes(cat)&&Number(value('units'))>0)return get(path+'/estimate?'+new URLSearchParams({currency,units:value('units')}),ac.signal);
   };
   const result=await calculate();
   if(ac.signal.aborted)return;
   const price=result?.total??result?.amount;
   if(!Number.isSafeInteger(price)||price<=0||result.currency!==currency||String(result.revision??result.pricingRevision??l.revision)!==l.revision)throw Error();
   const current=latest.current;
   if(current.l.mode==='manual'||current.l.mode==='catalog'&&current.l[key]===price&&current.l.qty===1)return;
   current.patch({mode:'catalog',qty:1,[key]:price});
   if(result.terms?.conditions)current.terms(result.terms.conditions);
  };
  busy(true);fail(false);
  const timeout=setTimeout(()=>void request().catch(()=>{
   if(ac.signal.aborted)return;
   fail(true);
   const current=latest.current;
   if(current.l.mode==='catalog'&&current.l[key])current.patch({[key]:0,mode:'catalog'});
  }).finally(()=>{if(!ac.signal.aborted)busy(false)}),250);
  return ()=>{clearTimeout(timeout);ac.abort()};
 },[active,detail,signature]);
 if(!show)return null;
 const manual=!eligible||missing||l.mode==='manual'||error;
 const upgrades=detail?.honeymoon?.experiences.filter(x=>x.optional&&x.upgradeKey)||[];
 const number=(name:string,n:number,setValue:(x:number)=>void)=><label>{name}<input type="number" min="0" step="1" value={n||''} onChange={e=>setValue(Math.max(0,Math.floor(+e.target.value)))}/></label>;
 const manualPrice=(amount:number)=>patch({mode:'manual',[key]:amount,[saved]:amount,qty:1});
 return <div className="qc-pricing">
 <strong>{l[lang]}</strong>
 {privateTour&&!packages.length&&<p>{l[vi?'option':'optionKo']||t('Gói cơ bản','기본 패키지')}</p>}
 {!dated&&<div className="qc-fields">
 <label>{cat==='accommodation'?t('Nhận phòng','체크인'):t('Ngày sử dụng','이용일')}<input type="date" value={date} onChange={e=>patch({date:e.target.value,day:undefined})}/></label>
 {cat==='accommodation'&&<label>{t('Trả phòng','체크아웃')}<input type="date" value={l.end} min={date} onChange={e=>patch({end:e.target.value})}/></label>}
 {cat==='accommodation'&&date&&l.end&&l.end>date&&<small>{(Date.parse(l.end)-Date.parse(date))/86400000} {t('đêm','박')}</small>}
 </div>}
 {packages.length?<label>{t('Gói dịch vụ','패키지')}<select value={l.packageId||''} onChange={e=>{
   const id=e.target.value,name=packages.find(x=>x.key===id)?.title;
   patch({packageId:id,option:name?.vi||'',optionKo:name?.ko||''});
 }}><option value="">{privateTour?t('Gói cơ bản','기본'):t('Chọn gói','패키지 선택')}</option>{packages.map(x=><option key={x.key} value={x.key}>{x.title[lang]}</option>)}</select></label>:privateTour?null:<p>{l[vi?'option':'optionKo']}</p>}
 <div className="qc-fields">
 {(fields[cat]||[]).filter(name=>name==='hotel'?!!detail?.dailyTour?.hotelEnabled:name!=='pickup'||detail?.dailyTour?.transferEnabled!==false).map(name=>name==='upgrades'&&upgrades.length?<div key={name}>{upgrades.map(x=>{
  const ids=value(name).split(',').filter(Boolean);
  return <label key={x.upgradeKey}><input type="checkbox" checked={ids.includes(x.upgradeKey)} onChange={e=>usage(name,(e.target.checked?[...ids,x.upgradeKey]:ids.filter(id=>id!==x.upgradeKey)).join(','))}/>{x.title[lang]}</label>
 })}</div>:name==='pickup'&&detail?.dailyTour?.pickupZones.length?<label key={name}>{t(...labels[name])}<select value={value(name)} onChange={e=>usage(name,e.target.value)}><option value="">—</option>{detail.dailyTour.pickupZones.map(x=><option key={x.key} value={x.key}>{x.title[lang]}</option>)}</select></label>:
 <label key={name}>{t(...labels[name])}<input type={numeric.has(name)?'number':'text'} min="0" value={value(name)} onChange={e=>{if(!numeric.has(name)||/^\d{0,3}$/.test(e.target.value)&&(name!=='children'||+e.target.value<=99))usage(name,e.target.value)}}/></label>)}
 {detail?.dailyTour?.tiers.map(x=><div key={x.key}>{number(x.title[lang],Number(u['tier-'+x.key]??config?.tierCounts?.[x.key]??0),n=>usage('tier-'+x.key,String(n)))}</div>)}
 {privateTour&&!sameRate&&ages.map((a,i)=><label key={i}>{t('Tuổi trẻ em ','아동 나이 ')}{i+1}<input type="number" min="0" max="17" value={a} onChange={e=>usage('ages',ages.map((x,j)=>j===i?e.target.value:x).join(','))}/></label>)}
 </div>
 {paid&&<>
 <div className="qc-flex">
 {eligible&&<button disabled={missing||!manual||pending} aria-pressed={!manual} onClick={()=>{fail(false);patch({mode:'catalog',[saved]:l.mode==='manual'?l[key]*l.qty:l[saved],[key]:0,qty:1})}}>{t('Giá Catalog','카탈로그 가격')}</button>}
 <button aria-pressed={manual} onClick={()=>manualPrice(l.mode==='manual'?l[key]*l.qty:l[saved]||l[key]*l.qty)}>{t('Giá thỏa thuận','협의 가격')}</button>
 </div>
 {sameRate&&children>0&&<small>{t('Trẻ em tính cùng giá người lớn.','아동에게도 성인 요금이 적용됩니다.')}</small>}
 {missing&&<small>{t('Chưa đủ tuổi từng bé. Có thể nhập giá thỏa thuận.','아동 나이가 없어 협의 가격을 입력할 수 있습니다.')}</small>}
 {reference?.currency===currency&&<div className="qc-price-ref"><span>{t('Giá niêm yết','상품 기준가')}</span><strong>{tourPriceText(reference,vi)}</strong></div>}
 {pending&&<small>{t('Đang tính giá…','계산 중…')}</small>}
 {number((privateTour?t('Giá trọn gói','전체 가격'):t('Giá dịch vụ','서비스 가격'))+' '+currency,l.qty*l[key],manualPrice)}
 <div className="qc-fields">{number(t('Phụ thu','추가 요금'),l[extra],x=>patch({[extra]:x}))}{number(t('Giảm giá toàn báo giá','전체 할인'),discount,setDiscount)}</div>
 <div className="qc-row"><b>{t('Tổng thanh toán','결제 금액')}</b> {total.toLocaleString(vi?'vi-VN':'ko-KR')} {currency}</div>
 </>}
 <details><summary>{t('Thiết lập nâng cao','고급 설정')}</summary>{advanced}</details>
 </div>
}
