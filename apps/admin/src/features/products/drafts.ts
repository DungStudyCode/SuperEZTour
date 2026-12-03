import {useQuery} from '@tanstack/react-query';
import {useSession} from '../../app/session';

export type CatalogContent={
  id:string;kind:'highlight'|'included'|'excluded'|'section'|'policy'|'faq';
  headingKo:string|null;headingVi:string|null;bodyKo:string;bodyVi:string;
};
export type Publication='draft'|'published'|'unpublished'|'archived';
export type TourPricing={mode:'fixed'|'tiered'|'quote-only';currency:'KRW'|'VND';minGuests:number|null;maxGuests:number|null;fixed:number|null;
  tiers:{from:number;to:number;amount:number}[]};
export type TourFinance={
  unit:'person'|'group';costAmount:number|null;costCurrency:'KRW'|'VND';saleAmount:number|null;saleCurrency:'KRW'|'VND';
};
export type CatalogDraft = {
  id:string; category:'private-tours'|'accommodation'; slug:string; destination:string;
  nameKo:string|null; nameVi:string|null; summaryKo:string|null; summaryVi:string|null;
  revision:number; publication:Publication; salesStatus?:'closed'|'inquiry'|'open'; updatedAt:string;coverUrl?:string|null;
  overviewKo?:string|null;overviewVi?:string|null;serviceFormat?:string|null;durationMinutes?:number|null;
  content?:CatalogContent[];
  finance?:TourFinance&{profit:number|null;margin:number|null};
  gallery?:CatalogImage[];
  videos?:CatalogVideo[];
  styles?:string[];
  placements?:string[];
  priceMode?:string|null;
  priceAmount?:number|null;
  priceCurrency?:'KRW'|'VND';
  pricing?:TourPricing;
  priceGroupSize?:number|null;
};
export type CatalogImage={id:string;url:string;altKo:string;altVi:string;captionKo?:string|null;captionVi?:string|null;
  assetId?:string|null;filename?:string|null;mime?:string|null;bytes?:number|null;width?:number|null;height?:number|null};
export type CatalogVideo={id:string;url:string;altKo:string;altVi:string;
  assetId?:string|null;filename?:string|null;mime?:string|null;bytes?:number|null;durationSeconds?:number|null};
export type DraftPage={items:CatalogDraft[];hasMore:boolean};
export type InventoryItem=Omit<CatalogDraft,'publication'|'category'>&{
  publication:Publication;category:string;salesStatus:'closed'|'inquiry'|'open';editable:boolean;needsReview:boolean;
  priceMode?:string|null;priceAmount?:number|null;priceUnit?:string|null;
};
export type InventoryPage={items:InventoryItem[];total:number;counts:Record<Publication,number>;
  metrics?:{all:number;needsReview:number;open:number;closedPublished:number}};
export function useInventory(filters:Record<string,string>){
  const {api,state}=useSession();
  const identity=state.kind==='ready'?state.identity:undefined;
  const params=new URLSearchParams(Object.entries(filters).filter(([,value])=>value));
  return useQuery({queryKey:['catalog-inventory',identity?.id,params.toString()],enabled:identity?.role==='ADMIN',
    queryFn:({signal})=>api.get<InventoryPage>('/catalog/inventory?'+params,'catalog_inventory',signal)});
}
export function useDrafts(page:number, category?:string) {
  const {api,state}=useSession();
  const identity=state.kind==='ready'?state.identity:undefined;
  return useQuery({queryKey:['catalog-drafts',identity?.id,page,category],enabled:identity?.role==='ADMIN',
    queryFn:({signal})=>api.get<DraftPage>('/catalog/drafts?'+new URLSearchParams({page:String(page),...(category?{category}:{})}),'catalog_draft_page',signal)});
}
