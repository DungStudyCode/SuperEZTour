import {useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {ErrorMessage,StateView} from '../../ui/components';
import {displayMoney,type CurrencyPolicy} from '@superez/contracts/marketplace';
import CurrencySettings from './CurrencySettings';
import './golf/golf.css';
import './currency.css';

export type Market={method:'manual'|'automatic';manualKrw:number|null;version:number};
type Row=Market&{id:string;name:string;ko:string;amount:number;cost:number|null;packageKey:string;category:string};
type Data={policy:CurrencyPolicy|null;items:Row[]};
const path='/catalog/market-prices';
const vnd=(n:number)=>Math.round(n).toLocaleString('vi-VN')+' ₫';
const won=(n:number)=>n.toLocaleString('ko-KR')+'원';
function margin(sale:number|null,cost:number|null){
 if(!sale||cost==null)return '—';
 const profit=sale-cost;
 return vnd(profit)+' · '+(100*profit/sale).toFixed(1)+'%';
}
function Amount({value,change,label,required=false}:{value:number|null;change:(n:number|null)=>void;label:string;required?:boolean}){
 return <label>{label}<input inputMode="numeric" required={required} aria-invalid={required&&!value||Number(value)>2147483647} value={value==null?'':value.toLocaleString('ko-KR')} onChange={e=>{const digits=e.target.value.replace(/\D/g,'');change(digits?Number(digits):null)}}/></label>
}
export function MarketFields({value,change,amount,cost}:{value:Market;change:(v:Market)=>void;amount:number|null;cost:number|null}){
 const {api}=useSession(),{t}=useLocale();
 const query=useQuery({queryKey:['catalog-currency'],queryFn:({signal})=>api.get<{policy:CurrencyPolicy|null}>('/catalog/currency','golf',signal)});
 const policy=query.data?.policy;
 const auto=policy&&amount?displayMoney(amount,'VND','ko',policy):null;
 const krw=value.method==='manual'?value.manualKrw:auto?.currency==='KRW'?auto.amount:null;
 return <div className="market-fields">
 <label>{t('Định giá KRW','원화 가격 설정')}<select value={value.method} onChange={e=>change({...value,method:e.target.value as Market['method']})}>
 <option value="manual">{t('Thủ công','직접 입력')}</option><option value="automatic">{t('Tự động','자동 환산')}</option></select></label>
 {value.method==='manual'?<Amount required label={t('Giá bán KRW','판매가 KRW')} value={value.manualKrw} change={manualKrw=>change({...value,manualKrw})}/>:<label>{t('Giá bán KRW','판매가 KRW')}<output>{krw?won(krw):'—'}</output></label>}
 <label>{t('Lãi gộp VN · Biên lợi nhuận','베트남 매출총이익 · 이익률')}<output>{margin(amount,cost)}</output></label>
 <label>{t('Lãi gộp Hàn · Biên lợi nhuận','한국 매출총이익 · 이익률')}<output>{margin(krw&&policy?krw*policy.rate:null,cost)}</output></label>
 {query.isError&&<ErrorMessage error={query.error}/>}
 </div>
}
function PriceRow({row}:{row:Row}){
 const {api}=useSession(),{t,locale}=useLocale(),cache=useQueryClient();
 const [value,change]=useState({...row,method:row.version?row.method:'manual' as Market['method']});
 const [busy,lock]=useState(false),[error,report]=useState<unknown>();
 const {id,packageKey,method,manualKrw,cost,version}=value;
 return <form className="market-card" onSubmit={async e=>{
  e.preventDefault();lock(true);report(null);
  try{
   const {data}=await api.write<Data>(path,'golf',{id,packageKey,method,manualKrw,cost,version});
   cache.setQueryData(['market-prices'],data);
  }catch(e){report(e)}finally{lock(false)}
 }}>
 <h3>{row.version>0&&<small>{row.method==="manual"?t("Thủ công","직접 입력"):t("Tự động","자동 환산")}</small>}{locale==='ko'?row.ko:row.name}</h3>
 <fieldset disabled={busy}><div className="market-fields">
 <Amount label={t('Giá vốn VNĐ','원가 VND')} value={cost} change={cost=>change({...value,cost})}/>
 <label>{t('Giá bán VNĐ','판매가 VND')}<output>{vnd(row.amount)}</output></label>
 <Link to={'/products/'+(['daily-tours','honeymoon'].includes(row.category)?'private-tours':row.category)+'/'+id}>{t('Sửa giá gốc','기본 요금 수정')}</Link>
 <button className="ag-save" disabled={Number(cost)>2147483647||Number(manualKrw)>2147483647||method==='manual'&&!manualKrw||JSON.stringify(row)===JSON.stringify(value)}>{busy?'…':t('Lưu giá','저장')}</button>
 </div>
 <MarketFields value={value} amount={row.amount} cost={cost} change={x=>change({...value,...x})}/></fieldset>
 {!!error&&<ErrorMessage error={error}/>}
 </form>
}
export function PriceManagement(){
 const {api}=useSession(),{t}=useLocale();
 const query=useQuery({queryKey:['market-prices'],queryFn:({signal})=>api.get<Data>(path,'golf',signal)});
 return <div className="ag"><div className="ag-head"><h2>{t('Giá theo thị trường','시장별 요금')}</h2><Link to="/settings/currency">{t('Cài đặt tỷ giá','환율 설정')}</Link></div>
 <section><Link to="/products/golf">{t('Golf · Quản lý giá theo từng gói tại Gói dịch vụ & Giá','골프 · 패키지별 요금 관리')}</Link>
 {query.isPending?<StateView kind="loading"/>:query.isError?<ErrorMessage error={query.error}/>:query.data.items.length?query.data.items.map(r=><PriceRow key={r.id+'-'+r.version} row={r}/>):<p>{t('Chưa có sản phẩm khác có giá VNĐ được công khai.','공개된 다른 VND 상품이 없습니다.')}</p>}</section></div>
}
export function CurrencyPage(){
 const {t}=useLocale();
 return <div className="ag"><div className="ag-head"><h2>{t('Cài đặt · Tiền tệ','설정 · 통화')}</h2><Link to="/products/prices">{t('Giá theo thị trường','시장별 요금')}</Link></div><CurrencySettings/></div>
}
