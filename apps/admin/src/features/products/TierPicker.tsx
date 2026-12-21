import {productTiers,tierKeys,type ProductTier} from '@superez/contracts/marketplace';
import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {useLocale} from '../../app/locale';
import './tierPicker.css';

export function TierPicker({value,onChange,pack=false}:{value?:string|null;onChange:(v:ProductTier|null)=>void;pack?:boolean}){
 const {t,locale}=useLocale();
 return <fieldset className="ez-tier-picker">
  <legend>{pack?t('Phân hạng gói','패키지 등급'):t('Phân hạng sản phẩm','상품 등급')}</legend>
  <div>{tierKeys.map(key=><button type="button" key={key} aria-pressed={value===key} onClick={()=>onChange(value===key?null:key)}>
    <ProductTierBadge tier={key} locale={locale}/><span>{productTiers[key][locale]}</span>
  </button>)}</div>
  <button type="button" disabled={!value} onClick={()=>onChange(null)}>{pack?t('Theo hạng sản phẩm','상품 등급 사용'):t('Chưa phân hạng','등급 미지정')}</button>
 </fieldset>
}
