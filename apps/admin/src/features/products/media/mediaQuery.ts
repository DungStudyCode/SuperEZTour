import {createContext} from 'react';
import {marketCategories,marketCategory} from '@superez/contracts/marketplace';
import type {AdminClient} from '../../../api/client';
import type {InventoryPage} from '../drafts';
import {DESTINATION_LABELS} from '../tourOverviewModel.ts';
import type {MediaAsset} from './types';

export const destinations=Object.entries(DESTINATION_LABELS);
export const categories=[...marketCategories,{id:'blog',name:{ko:'블로그',vi:'Blog'}},{id:'website',name:{ko:'웹사이트',vi:'Website'}}];
type Scope={destination?:string;category?:string;ids?:string[]};
export const MediaScope=createContext<Scope>({});
export type LibraryResponse={items:MediaAsset[];hasMore:boolean;totals:{count:number;bytes:string};filtersVersion?:number};
const clean=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').normalize('NFC').replace(/[^a-z0-9가-힣]+/g,' ').trim();
const compact=(v:string)=>clean(v).replaceAll(' ','');
const validDay=(s:string)=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const destination=(s:string)=>destinations.some(([id])=>s===id);
export function mediaParams(filters:Record<string,string>,q:string,page:number,kind?:string,prefer?:string){
 const params=new URLSearchParams({page:String(Number.isInteger(page)&&page>0&&page<=9999?page:1)});
 const type=kind??filters.kind;
 if(type==='image'||type==='video')params.set('kind',type);
 const text=q.trim().slice(0,100);
 if(text){
   params.set('q',text);
   const place=compact(text)&&destinations.find(([id,n])=>[id,n.vi,n.ko].some(label=>compact(label)===compact(text)));
   if(place)params.set('place',place[0]);
 }
 if(destination(filters.destination))params.set('destination',filters.destination);
 else if(prefer&&destination(prefer))params.set('prefer',prefer);
 if(categories.some(c=>c.id===filters.category))params.set('category',filters.category);
 if(filters.trash==='1')params.set('trash','1');
 for(const key of ['from','to'])if(filters[key]&&validDay(filters[key]))params.set(key,filters[key]);
 return params;
}
export const readMedia=(api:AdminClient,params:URLSearchParams,signal:AbortSignal)=>
 api.get<LibraryResponse>('/catalog/media?'+params,'media_library',signal);

// Older Shared API only supports page, kind and filename. Read metadata once per
// library session so that filtering and destination priority precede pagination.
export async function legacyIndex(api:AdminClient,first:LibraryResponse,kind:string|null,signal:AbortSignal){
 const assets=new Map(first.items.map(item=>[item.id,item]));
 if(!first.hasMore)return first.items;
 const pages=Math.min(9999,Math.max(2,Math.ceil(first.totals.count/30)));
 for(let page=2;page<=pages;page+=3){
   const batch=await Promise.all(Array.from({length:Math.min(3,pages-page+1)},(_,i)=>
     readMedia(api,mediaParams({},'',page+i,kind??undefined),signal)));
   for(const part of batch)for(const item of part.items)assets.set(item.id,item);
   if(!batch.at(-1)?.hasMore)break;
 }
 return [...assets.values()];
}
type Ref={destination:string;category:string;label:string};
export async function coverIndex(api:AdminClient,signal:AbortSignal){
 const covers=new Map<string,Ref[]>();
 for(let page=1;page<=9999;page++){
   const batch=await api.get<InventoryPage>('/catalog/inventory?limit=100&page='+page,'catalog_inventory',signal);
   for(const row of batch.items){
     const id=row.coverUrl?.match(/[a-f0-9]{64}/)?.[0];
     if(!id)continue;
     const refs=covers.get(id)??[];
     for(const destination of [row.destination,...(row.additionalDestinations??[])])
       refs.push({destination,category:marketCategory(row),label:[row.nameVi,row.nameKo,row.slug].join(' ')});
     covers.set(id,refs);
   }
   if(page*100>=batch.total||!batch.items.length)break;
 }
 return covers;
}
const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'});
export function localPage(items:MediaAsset[],params:URLSearchParams,scope:Scope,covers?:Map<string,Ref[]>):LibraryResponse{
 const get=(k:string)=>params.get(k)??'';
 const from=get('from'),to=get('to'),dest=get('destination'),cat=get('category'),prefer=get('prefer'),q=get('q');
 const selected=new Set(scope.ids);
 const top:MediaAsset[]=[],rest:MediaAsset[]=[];
 let bytes=0;
 for(const item of items){
   if(from||to){
     const stamp=Date.parse(item.createdAt??'');
     if(!Number.isFinite(stamp))continue;
     const date=day.format(stamp);
     if((from&&date<from)||(to&&date>to))continue;
   }
   const refs=covers?.get(item.id)??[];
   const linked=selected.has(item.id);
   const filename=compact(item.filename);
   const at=(key:string)=>item.destination===key||(linked&&scope.destination===key)||refs.some(x=>x.destination===key)||
     (!item.destination&&[key,DESTINATION_LABELS[key]?.ko].some(x=>x&&filename.includes(compact(x))));
   if(dest&&!at(dest))continue;
   if(cat&&item.category!==cat&&!(linked&&scope.category===cat)&&!refs.some(x=>x.category===cat)&&
      ![cat,cat.replace(/s$/,''),categories.find(x=>x.id===cat)?.name.vi].some(x=>x&&filename.includes(compact(x))))continue;
   if(q){
     const fields=[item.filename,item.tags,item.author,item.altVi,item.altKo,item.category,item.destination,...refs.map(r=>r.label)];
     if(!fields.some(v=>v&&(v.toLowerCase().includes(q.toLowerCase())||(compact(q)&&compact(v).includes(compact(q)))))&&!(get('place')&&at(get('place'))))continue;
   }
   bytes+=item.bytes;
   (prefer&&at(prefer)?top:rest).push(item);
 }
 const all=top.concat(rest),offset=(Number(get('page'))-1)*30;
 return {items:all.slice(offset,offset+30),hasMore:all.length>offset+30,totals:{count:all.length,bytes:String(bytes)}};
}
