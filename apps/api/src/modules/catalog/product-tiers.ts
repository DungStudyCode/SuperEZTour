import {isProductTier,type ProductTier} from '@superez/contracts/marketplace';
import {ApiError} from '../../shared/errors.ts';

export function checkedTier(value:unknown):ProductTier|null{
  if(value===null||isProductTier(value))return value;
  throw new ApiError(422,'VALIDATION_FAILED',[{path:'productTier',code:'INVALID_TIER'}]);
}
export function tierPatch(input:Record<string,unknown>){
  return Object.hasOwn(input,'productTier')?{productTier:checkedTier(input.productTier)}:{};
}
export function packageTier(input:Record<string,unknown>):{packageTier?:ProductTier|null}{
  if(!Object.hasOwn(input,'packageTier'))return {};
  if(input.packageTier!==null&&!isProductTier(input.packageTier))
    throw new ApiError(422,'VALIDATION_FAILED',[{path:'packageTier',code:'INVALID_TIER'}]);
  return {packageTier:input.packageTier};
}

// Older editors omit the key. Explicit null is a deliberate removal.
export function retainPackageTiers(items:{key?:string;id?:string;packageTier?:ProductTier|null}[],prior:unknown){
  if(!Array.isArray(prior))return;
  for(const item of items){
    if(Object.hasOwn(item,'packageTier'))continue;
    const key=item.key??item.id;
    const old=key&&prior.find(p=>p&&(p.key??p.id)===key);
    if(old&&isProductTier(old.packageTier))item.packageTier=old.packageTier;
  }
}
