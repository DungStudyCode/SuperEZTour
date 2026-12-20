export const marketCategories: ReadonlyArray<{id:string; name:{vi:string;ko:string}; priced:boolean; order:number;editor:string;schedule:string;capabilities:Readonly<Record<string,"REQUIRED"|"OPTIONAL"|"NOT_APPLICABLE"|"LOCKED">>;exceptions:Record<string,string>}>;
export function marketCategory(product:object):string;
export function pricedCategory(id:string):boolean;
export function marketPrice(product:object):{amount:number;currency:string;mode:string;unit?:string}|null;
export function priceFallback(product:object,locale:string):string;
export function tripMoney(product:object,item:object):{amount:number;currency:string}|null;

export interface CurrencyPolicy {revision:number;rate:number;step:number}
export function displayMoney(amount:number,currency:string,locale:string,policy:CurrencyPolicy|null,units?:number):{currency:string;amount:number};
export function tripUnits(item:object):number;


export function priceForMarket(money:{currency:string;amount:number},target:string,policy:CurrencyPolicy|null,offer?:{amount:number;krw:number|null},units?:number):{amount:number;currency:string};

export type SalePrice={amount:number|null;manualKrw:number|null;method:'automatic'|'manual';source?:'KRW'|'VND'};
export function salePrices(price:SalePrice,policy:CurrencyPolicy|null):Record<'KRW'|'VND',number|null>;

export type ProductTier='COMFORT'|'PREMIUM'|'SIGNATURE';
export const productTiers:Record<ProductTier,{vi:string;ko:string;background:string;color:string}>;
export const tierKeys:readonly ProductTier[];
export const tierSchema:{type:string[];enum:(ProductTier|null)[]};
export function isProductTier(value:unknown):value is ProductTier;
export function effectiveTiers(productTier?:ProductTier|null,packages?:{active?:boolean;packageTier?:ProductTier|null}[]):ProductTier[];

export const productRegistry:Readonly<Record<string,typeof marketCategories[number]>>;
export const requiredProductCapabilities:readonly string[];
