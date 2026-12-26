type Prices = Partial<Record<'KRW' | 'VND', number>>;
import {useQuery} from '@tanstack/react-query';
import {useSession} from '../../app/session';

import {productRegistry as previewRegistry} from '@superez/contracts/marketplace';
export function productPreviewUrl(k:string,id:string,lang:string){
 return '/marketplace/admin-preview/'+(k==='private-tours'||previewRegistry[k]?.editor==='catalog'?'':k==='honeymoon'?'catalog/':k+'/')+id+'?lang='+lang+(k==='honeymoon'?'&category=honeymoon':'');
}
export type CatalogContent={
  id:string;kind:'highlight'|'included'|'excluded'|'section'|'policy'|'faq';
  headingKo:string|null;headingVi:string|null;bodyKo:string;bodyVi:string;
};
export type Publication='draft'|'published'|'unpublished'|'archived';
export type ChildPricingRule={
  prices?: Prices;
  id:string;labelVi:string;labelKo:string;ageFrom:number;ageTo:number;pricingType:'free'|'fixed'|'percent';value:number;
};
export type PricingSurcharge={
  prices?: Prices;
  id:string;kind:'holiday'|'weekend'|'addon';nameVi:string;nameKo:string;chargeBasis:'per-person'|'per-group';
  amount:number;dateFrom?:string|null;dateTo?:string|null;optional?:boolean;
};
export type ServicePackageTier={packageTier?:string|null;
  prices?: Prices;
  id:string;tier:'standard'|'premium'|'custom';nameVi:string;nameKo:string;
  adjustmentType:'included'|'fixed-per-person'|'fixed-per-group'|'percent';adjustmentValue:number;
};
export type SeasonalPriceRule={
  prices?: Prices;
  id:string;nameVi:string;nameKo:string;dateFrom:string;dateTo:string;
  adjustmentType:'fixed-per-person'|'fixed-per-group'|'percent';adjustmentValue:number;
};
export type PricingNotes={
  taxIncluded:boolean;conditionsVi:string;conditionsKo:string;notesVi:string;notesKo:string;
};
export type TourPricing={
  fixedPrices?: Prices; groupPrices?: Prices;
  mode:'fixed'|'tiered'|'group'|'quote-only';currency:'KRW'|'VND';minGuests:number|null;maxGuests:number|null;
  fixed:number|null;groupAmount?:number|null;tiers:{ prices?: Prices;from:number;to:number;amount:number}[];
  childRules?:ChildPricingRule[];surcharges?:PricingSurcharge[];packages?:ServicePackageTier[];
  seasons?:SeasonalPriceRule[];notes?:PricingNotes;
};
// Both Admin previews read the current editor state. Never mutate the save payload.
export function liveTourPricing(value:TourPricing):TourPricing {
  const {mode,currency,minGuests,maxGuests}=value;
  const dated=/^\d{4}-\d{2}-\d{2}$/;
  const tiers=mode==='tiered'?value.tiers.flatMap(({from,to,amount,prices})=>{
    const base=prices?.[currency]??amount;
    if(!base&&!prices&&from===to)return [];
    return [{from,to,amount:base,prices}];
  }):[];
  return {
    mode,currency,minGuests,maxGuests,tiers,
    fixed:mode==='fixed'?(value.fixedPrices?.[currency]??value.fixed):null,
    ...(mode==='fixed'?{fixedPrices:value.fixedPrices}:{}),
    ...(mode==='group'?{groupAmount:value.groupPrices?.[currency]??value.groupAmount,groupPrices:value.groupPrices}:{}),
    childRules:value.childRules?.filter(r=>r.labelVi.trim()&&r.labelKo.trim()),
    surcharges:value.surcharges?.filter(r=>r.nameVi.trim()&&r.nameKo.trim()&&r.amount>0)
      .map(r=>({...r,dateFrom:r.dateFrom||null,dateTo:r.dateTo||null})),
    packages:value.packages?.filter(r=>r.nameVi.trim()&&r.nameKo.trim()),
    seasons:value.seasons?.filter(r=>r.nameVi.trim()&&r.nameKo.trim()&&dated.test(r.dateFrom)&&dated.test(r.dateTo)),
  };
}

export type ItineraryImage={
  id:string;assetId?:string|null;url:string;altKo:string;altVi:string;
};
export type ItineraryActivity={
  id:string;startTime?:string|null;endTime?:string|null;titleVi:string;titleKo:string;
  descriptionVi:string;descriptionKo:string;location?:string|null;image?:ItineraryImage|null;
};
export type ItineraryMeals={
  breakfast:boolean;breakfastNoteVi?:string;breakfastNoteKo?:string;
  lunch:boolean;lunchNoteVi?:string;lunchNoteKo?:string;
  dinner:boolean;dinnerNoteVi?:string;dinnerNoteKo?:string;
};
export type ItineraryDay={
  id:string;dayNumber:number;titleVi:string;titleKo:string;overviewVi:string;overviewKo:string;
  meals:ItineraryMeals;accommodationVi:string;accommodationKo:string;transportVi:string;transportKo:string;
  images:ItineraryImage[];activities:ItineraryActivity[];
};
export type TourItinerary={days:ItineraryDay[]};
export type TourFinance={
  unit:'person'|'group';costAmount:number|null;costCurrency:'KRW'|'VND';saleAmount:number|null;saleCurrency:'KRW'|'VND';
};
export type CatalogDraft = {
  accommodation?: {
    profile:import('./accommodation/AccommodationModules').AccommodationExtendedState;
    rooms:import('./accommodation/roomManagerModel').RoomTypeItem[];
  };
  id:string; category:string; slug:string; destination:string;
  nameKo:string|null; nameVi:string|null; summaryKo:string|null; summaryVi:string|null;
  revision:number; publication:Publication; salesStatus?:'closed'|'inquiry'|'open'; updatedAt:string;coverUrl?:string|null;
  overviewKo?:string|null;overviewVi?:string|null;serviceFormat?:string|null;durationMinutes?:number|null;
  durationNights?:number|null;serviceMode?:'package'|'land-tour'|'custom'|null;productCode?:string|null;productTier?:string|null;
  hasBeenPublished?:boolean;additionalDestinations?:string[];
  content?:CatalogContent[];
  finance?:TourFinance&{profit:number|null;margin:number|null};
  mediaOrder?:string[];
  gallery?:CatalogImage[];
  videos?:CatalogVideo[];
  styles?:string[];
  placements?:string[];
  priceMode?:string|null;
  priceAmount?:number|null;
  priceUnit?:string|null;
  priceCurrency?:'KRW'|'VND';
  marketSale?:import('@superez/contracts/marketplace').SalePrice&{version:number};
  pricing?:TourPricing;
  itinerary?:TourItinerary;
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
export async function readInventory(api:ReturnType<typeof useSession>['api'],params:URLSearchParams,signal?:AbortSignal){
  const read=(query:URLSearchParams)=>api.get<InventoryPage>('/catalog/inventory?'+query,'catalog_inventory',signal);
  return read(params);
}
export function useInventory(filters:Record<string,string>){
  const {api,state}=useSession();
  const identity=state.kind==='ready'?state.identity:undefined;
  const params=new URLSearchParams(Object.entries(filters).filter(([,value])=>value));
  return useQuery({queryKey:['catalog-inventory',identity?.id,params.toString()],enabled:identity?.role==='ADMIN',
    queryFn:({signal})=>readInventory(api,params,signal)});
}
export function useDrafts(page:number, category?:string) {
  const {api,state}=useSession();
  const identity=state.kind==='ready'?state.identity:undefined;
  return useQuery({queryKey:['catalog-drafts',identity?.id,page,category],enabled:identity?.role==='ADMIN',
    queryFn:({signal})=>api.get<DraftPage>('/catalog/drafts?'+new URLSearchParams({page:String(page),...(category?{category}:{})}),'catalog_draft_page',signal)});
}
export function useCatalogDestinations(){
  const {api,state}=useSession();
  const identity=state.kind==='ready'?state.identity:undefined;
  return useQuery({queryKey:['catalog-destinations',identity?.id],enabled:identity?.role==='ADMIN',
    queryFn:({signal})=>api.get<{items:{id:string}[]}>('/catalog/destinations','catalog_destinations',signal),
    staleTime:300_000});
}
