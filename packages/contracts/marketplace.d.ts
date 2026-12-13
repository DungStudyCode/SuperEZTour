export const marketCategories: ReadonlyArray<{id:string; name:{vi:string;ko:string}; priced:boolean; order:number}>;
export function marketCategory(product:object):string;
export function pricedCategory(id:string):boolean;
export function marketPrice(product:object):{amount:number;currency:string;mode:string;unit?:string}|null;
export function priceFallback(product:object,locale:string):string;
export function tripMoney(product:object,item:object):{amount:number;currency:string}|null;

export interface CurrencyPolicy {revision:number;rate:number;step:number}
export function displayMoney(amount:number,currency:string,locale:string,policy:CurrencyPolicy|null,units?:number):{currency:string;amount:number};
export function tripUnits(item:object):number;

export function golfMapStyle(key?:string,fallback?:boolean):string;
export function addGolfRelief(map:object,streets?:boolean):void;
export function showGolfRelief(map:object,enabled:boolean):void;

export function priceForMarket(money:{currency:string;amount:number},target:string,policy:CurrencyPolicy|null,offer?:{amount:number;krw:number|null},units?:number):{amount:number;currency:string};
