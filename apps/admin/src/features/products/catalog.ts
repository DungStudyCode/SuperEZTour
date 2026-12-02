import {categories,destinations} from './model.ts';
import type {Category,Product} from './model.ts';

type Pair={ko:string;vi:string};
type Image={url:string;alt?:Pair;caption?:Pair};
type Card={id:string;slug:string;categoryId:Category;name:Pair;summary:Pair;cover:Image;destinationIds:string[];
  serviceFormat:string|null;durationMinutes:number|null;price:{currency:string;amount:number|null;unit:string|null;mode:string};
  salesStatus:'open'|'inquiry'|'closed';illustrative:boolean;overview?:Pair;updatedAt?:string;media?:(Image&{kind?:string})[];
  content?:{kind:string;heading:Pair|null;body:Pair}[];placements?:Record<string,number>};
const destinationIds=['ha-noi','da-nang','sa-pa','ha-long','ninh-binh','hue','nha-trang','da-lat','ho-chi-minh','phu-quoc'];
const tourFormats:Record<string,string>={'multi-day':'Tour nhiều ngày','day':'Tour trong ngày','half-day':'Tour nửa ngày'};
const serviceFormats:Record<string,string>={'multi-day':'Nhiều ngày','day':'Trong ngày','half-day':'Nửa ngày','single-use':'Một lần','flexible':'Linh hoạt'};
export const allowIllustrative=typeof location!=='undefined'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname);

export async function fetchCatalog(path:string,signal:AbortSignal){
  const response=await fetch('/api/v1/catalog'+path,{signal,cache:'no-store',headers:{Accept:'application/json'}});
  if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw new Error('Catalog unavailable');
  return response.json();
}

function safeImage(value:string|undefined){
  return value&&(/^\/assets\//.test(value)||/^https:\/\//.test(value))?value:'';
}
export function mapCatalog(row:Card):Product{
  const destination=destinations[destinationIds.indexOf(row.destinationIds[0])]??row.destinationIds[0]??'';
  function content(kind:string,lang:keyof Pair){
    return (row.content??[]).filter(item=>item.kind===kind)
      .map(item=>[item.heading?.[lang],item.body[lang]].filter(Boolean).join('\n')).join('\n\n');
  }
  return {
    id:row.id,kind:row.categoryId,name:row.name.vi||row.name.ko||'Chưa đặt tên',destination,
    price:row.price.amount===null?'':String(row.price.amount),currency:row.price.currency,
    publication:row.illustrative?'unknown':'published',sale:row.salesStatus==='inquiry'?'quote':row.salesStatus,
    source:row.illustrative?'illustrative':'catalog',updated:row.updatedAt??'',
    fields:{slug:row.slug,nameVi:row.name.vi,nameKo:row.name.ko,summaryVi:row.summary.vi,summaryKo:row.summary.ko,
      descriptionVi:row.overview?.vi??'',descriptionKo:row.overview?.ko??'',cover:safeImage(row.cover?.url),
      coverAltKo:row.cover?.alt?.ko??'',coverAltVi:row.cover?.alt?.vi??'',priceUnit:row.price.unit??'',
      priceMode:row.price.mode,type:row.categoryId==='private-tours'?(tourFormats[row.serviceFormat??'']??''):(row.categoryId==='accommodation'?'':serviceFormats[row.serviceFormat??'']??''),
      duration:row.durationMinutes&&row.durationMinutes%1440===0?String(row.durationMinutes/1440):'',
      durationMinutes:row.durationMinutes===null?'':String(row.durationMinutes),
      faqKo:content('faq','ko'),faqVi:content('faq','vi'),highlightsKo:content('highlight','ko'),highlightsVi:content('highlight','vi'),
      includedKo:content('included','ko'),includedVi:content('included','vi'),excludedKo:content('excluded','ko'),excludedVi:content('excluded','vi'),
      policyKo:content('policy','ko'),policyVi:content('policy','vi'),
      ...(row.placements&&Object.fromEntries(Object.entries(row.placements).map(([key,order])=>[key==='destination'?'destinationPlacement':key,String(order>=0)])))},
    records:{gallery:(row.media??[]).filter(image=>image.kind!=='video'&&safeImage(image.url)).map(image=>({image:image.url,
      altVi:image.alt?.vi??'',altKo:image.alt?.ko??'',captionVi:image.caption?.vi??'',captionKo:image.caption?.ko??''}))},
  };
}

export async function catalogList(signal:AbortSignal){
  const products:Product[]=[];
  for(let page=1;;page++){
    const data:{items:Card[];hasMore:boolean}=await fetchCatalog('/products?limit=50&page='+page,signal);
    for(const row of data.items){
      if(categories.some(([key])=>row.categoryId===key)&&(!row.illustrative||allowIllustrative))products.push(mapCatalog(row));
    }
    if(!data.hasMore)return products;
  }
}
export async function catalogDetail(slug:string,signal:AbortSignal){
  const row:Card=await fetchCatalog('/products/'+encodeURIComponent(slug),signal);
  if(row.illustrative&&!allowIllustrative)throw new Error('Illustrative Catalog is unavailable');
  return mapCatalog(row);
}
