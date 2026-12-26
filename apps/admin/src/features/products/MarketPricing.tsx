import {useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {ErrorMessage,StateView} from '../../ui/components';
import {salePrices,type SalePrice,type CurrencyPolicy} from '@superez/contracts/marketplace';
import CurrencySettings from './CurrencySettings';
import './golf/golf.css';
import './currency.css';

export type Market={source?:'VND'|'KRW';method:'manual'|'automatic';manualKrw:number|null;version:number};
type Row=Market&{id:string;name:string;ko:string;amount:number|null;cost:number|null;packageKey:string;category:string};
type Data={policy:CurrencyPolicy|null;items:Row[]};
const path='/catalog/market-prices';
const vnd=(n:number)=>Math.round(n).toLocaleString('vi-VN')+' ₫';

function margin(sale:number|null,cost:number|null){
 if(!sale||cost==null)return '—';
 const profit=sale-cost;
 return vnd(profit)+' · '+(100*profit/sale).toFixed(1)+'%';
}
function Amount({value,change,label,required=false}:{value:number|null;change:(n:number|null)=>void;label:string;required?:boolean}){
 return <label>{label}<input inputMode="numeric" required={required} aria-invalid={required&&!value||Number(value)>2147483647} value={value==null?'':value.toLocaleString('ko-KR')} onChange={e=>{const digits=e.target.value.replace(/\D/g,'');change(digits?Number(digits):null)}}/></label>
}
export function MarketPreview({values,currency}:{values:SalePrice[];currency:'KRW'|'VND'}){
 const {api}=useSession(),{t,locale}=useLocale();
 const query=useQuery({queryKey:['catalog-currency'],queryFn:({signal})=>api.get<{policy:CurrencyPolicy|null}>('/catalog/currency','golf',signal)});
 const amounts=values.map(value=>salePrices(value,query.data?.policy??null)[currency]).filter((n):n is number=>n!=null);
 return <span>{amounts.length?(values.length>1?t('Từ ','최저 '):'')+Math.min(...amounts).toLocaleString(locale)+' '+currency:t('Chưa có giá','요금 미등록')}</span>
}
export function MarketFields({value,change,cost=null}:{value:SalePrice;change:(v:SalePrice)=>void;cost?:number|null}){
 const {api}=useSession(),{t}=useLocale();
 const query=useQuery({queryKey:['catalog-currency'],queryFn:({signal})=>api.get<{policy:CurrencyPolicy|null}>('/catalog/currency','golf',signal)});
 const policy=query.data?.policy??null;
 const pair=salePrices(value,policy);
 const source=value.source??'VND';
 const manual=value.method==='manual';
 function enter(code:'KRW'|'VND',n:number|null){
   const other=code==='KRW'?'VND':'KRW';
   const both=n!=null&&(manual||source!==code)&&pair[other]!=null;
   const next:SalePrice={method:both?'manual':'automatic',source:both?source:n==null?other:code,
     amount:code==='VND'?n:pair.VND,manualKrw:code==='KRW'?n:pair.KRW};
   if(!both&&n==null&&!manual){next.amount=null;next.manualKrw=null;next.source=code}
   if(next.method==='automatic'&&next.source==='VND')next.manualKrw=null;
   change({...next,amount:salePrices(next,policy).VND});
 }
 return <div className="sale-fields">
   <label>{t('Cách định giá','가격 설정')}
    <select value={manual?'manual':source} onChange={e=>{
      const mode=e.target.value;
      change({method:mode==='manual'?'manual':'automatic',source:mode==='KRW'?'KRW':mode==='VND'?'VND':source,
        amount:pair.VND,manualKrw:mode==='VND'?null:pair.KRW});
    }}>
      <option value="VND">{t('Tự động','자동')} · VND → KRW</option>
      <option value="KRW">{t('Tự động','자동')} · KRW → VND</option>
      <option value="manual">{t('Thủ công','직접 입력')}</option>
    </select>
   </label>
   <div className="sale-pair">{(['KRW','VND'] as const).map(code=>{
     const auto=!manual&&source!==code;
     return <label key={code}>{code} · {auto?t('Quy đổi','환산'):t('Giá bán','판매가')}
       <input inputMode="numeric" aria-label={code} value={auto?'':pair[code]?.toLocaleString('ko-KR')??''}
        placeholder={auto?pair[code]?.toLocaleString('ko-KR')??'—':'—'}
        onChange={e=>{const digits=e.target.value.replace(/[.,\s]/g,'');if(/^\d*$/.test(digits)&&Number(digits)<=2147483647)enter(code,digits?Number(digits):null)}}/>
     </label>;
   })}</div>
   {cost!=null&&<small>{t('Lãi gộp','매출총이익')} · VND {margin(pair.VND,cost)} · KRW {margin(pair.KRW&&policy?pair.KRW*policy.rate:null,cost)}</small>}
   {query.isError&&<ErrorMessage error={query.error}/>}
 </div>
}
function PriceRow({row}:{row:Row}){
 const {api}=useSession(),{t,locale}=useLocale(),cache=useQueryClient();
 const [value,change]=useState(row);
 const [busy,lock]=useState(false),[error,report]=useState<unknown>();
 const {id,packageKey,amount,source,method,manualKrw,cost,version}=value;
 return <form className="market-card" onSubmit={async e=>{
  e.preventDefault();lock(true);report(null);
  try{
   const {data}=await api.write<Data>(path,'golf',{id,packageKey,amount,source,method,manualKrw,cost,version});
   cache.setQueryData(['market-prices'],data);
  }catch(e){report(e)}finally{lock(false)}
 }}>
 <h3>{row.version>0&&<small>{row.method==="manual"?t("Thủ công","직접 입력"):t("Tự động","자동 환산")}</small>}{locale==='ko'?row.ko:row.name}</h3>
 <fieldset disabled={busy}><div className="market-fields">
 <Amount label={t('Giá vốn VNĐ','원가 VND')} value={cost} change={cost=>change({...value,cost})}/>
 <button className="ag-save" disabled={!amount||Number(cost)>2147483647||Number(manualKrw)>2147483647||method==='manual'&&!manualKrw||JSON.stringify(row)===JSON.stringify(value)}>{busy?'…':t('Lưu giá','저장')}</button>
 </div>
 <MarketFields value={value} cost={cost} change={x=>change({...value,...x})}/></fieldset>
 {!!error&&<ErrorMessage error={error}/>}
 </form>
}
export function PriceManagement(){
 const {api}=useSession(),{t}=useLocale();
 const query=useQuery({queryKey:['market-prices'],queryFn:({signal})=>api.get<Data>(path,'golf',signal)});
 return <div className="ag"><div className="ag-head"><h2>{t('Giá theo thị trường','시장별 요금')}</h2><Link to="/settings/currency">{t('Cài đặt tỷ giá','환율 설정')}</Link></div>
 <section><nav className="market-fields">
 <Link to="/products/private-tours">{t('Tour riêng · Quản lý giá','프라이빗 투어 · 요금')}</Link>
 <Link to="/products/daily-tours">{t('Daily Tour · Nhóm khách và đưa đón','데이 투어 · 인원 및 픽업')}</Link>
 <Link to="/products/honeymoon">{t('Honeymoon · Giá trọn gói','허니문 · 패키지 요금')}</Link>
 <Link to="/products/golf">{t('Golf · Quản lý giá theo từng gói tại Gói dịch vụ & Giá','골프 · 패키지별 요금 관리')}</Link></nav>
 {query.isPending?<StateView kind="loading"/>:query.isError?<ErrorMessage error={query.error}/>:query.data.items.length?query.data.items.map(r=><PriceRow key={r.id+'-'+r.version} row={r}/>):<p>{t('Chưa có sản phẩm khác có giá được công khai.','공개된 다른 유료 상품이 없습니다.')}</p>}</section></div>
}
export function CurrencyPage(){
 const {t}=useLocale();
 return <div className="ag"><div className="ag-head"><h2>{t('Cài đặt · Tiền tệ','설정 · 통화')}</h2><Link to="/products/prices">{t('Giá theo thị trường','시장별 요금')}</Link></div><CurrencySettings/></div>
}
