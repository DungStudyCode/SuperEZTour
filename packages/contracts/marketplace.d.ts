export const marketCategories: ReadonlyArray<{id:string; name:{vi:string;ko:string}; priced:boolean; order:number}>;
export function marketCategory(product:object):string;
export function pricedCategory(id:string):boolean;
export function marketPrice(product:object):{amount:number;currency:string;mode:string;unit?:string}|null;
export function priceFallback(product:object,locale:string):string;
export function tripMoney(product:object,item:object):{amount:number;currency:string}|null;
