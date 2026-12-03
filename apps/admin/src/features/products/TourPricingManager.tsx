import {useEffect,useState} from 'react';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import type {TourPricing} from './drafts';
import css from './products.module.css';

type Preview={reference:number|null;each:number|null;total:number|null};
type Props={value:TourPricing;change:(value:TourPricing)=>void;locked:boolean;openClassification:()=>void};
const numeric=(value:string)=>value===''?null:Number(value);

export function TourPricingManager({value,change,locked,openClassification}:Props){
  const {t,locale}=useLocale(),{api}=useSession();
  const [guests,setGuests]=useState<number|null>(null);
  const [preview,setPreview]=useState<Preview>();
  const [invalid,setInvalid]=useState(false);
  const [pending,setPending]=useState(false);
  const [confirmCurrency,setConfirmCurrency]=useState<TourPricing['currency']>();
  const min=Math.trunc(Math.min(1000,Math.max(1,value.minGuests??1)));
  const max=Math.trunc(Math.min(1000,Math.max(min,value.maxGuests??1000)));
  const hasBounds=value.minGuests!==null&&value.maxGuests!==null&&value.minGuests===min&&value.maxGuests===max;
  const testGuests=Math.min(max,Math.max(min,guests??min));
  const money=(amount:number)=>new Intl.NumberFormat(locale==='ko'?'ko-KR':'vi-VN',{style:'currency',currency:value.currency}).format(amount);
  const number=new Intl.NumberFormat(locale==='ko'?'ko-KR':'vi-VN');
  const amountInput=(label:string,amount:number|null,onAmount:(value:number|null)=>void,invalid=false)=>
    <span className={css.pricingAmount}><input aria-label={label} inputMode="numeric" disabled={locked} aria-invalid={invalid}
      value={amount==null||amount===0?'':number.format(amount)} onChange={event=>{
        const text=event.target.value;
        if(!/^[0-9.,\s]*$/.test(text))return;
        const digits=text.replace(/[^0-9]/g,'');
        if(!digits||Number(digits)<=2147483647)onAmount(numeric(digits));
      }}/><span aria-hidden="true">{value.currency==='KRW'?'₩':'₫'}</span></span>;
  useEffect(()=>{
    setPreview(undefined);setInvalid(false);
    if(value.mode==='quote-only'){setPending(false);return;}
    setPending(true);
    let active=true;
    const timer=setTimeout(()=>{
      void api.write<Preview>('/catalog/tours/pricing-preview','tour_pricing_preview',{pricing:value,guests:testGuests})
        .then(result=>{if(active)setPreview(result.data);})
        .catch(()=>{if(active)setInvalid(true);})
        .finally(()=>{if(active)setPending(false);});
    },400);
    return ()=>{active=false;clearTimeout(timer);};
  },[api,value,testGuests]);
  const conflict=(index:number)=>{
    const row=value.tiers[index];
    return row.from<1||row.to<row.from||row.amount<1||(value.minGuests!==null&&row.from<value.minGuests)||
      (value.maxGuests!==null&&row.to>value.maxGuests)||
      value.tiers.some((other,i)=>i!==index&&other.from<=row.to&&row.from<=other.to);
  };
  return <div className={css.pricingLayout}>
    <div className={css.pricingColumn}>
    <fieldset className={css.pricingModes} disabled={locked}>
      <legend>{t('Hình thức tính giá','가격 책정 방식')}</legend>
      {([['fixed','Giá cố định trên mỗi khách','1인 고정 요금'],['tiered','Giá theo số lượng khách','인원별 요금'],
        ['quote-only','Liên hệ báo giá','요금 문의']] as const).map(([mode,vi,ko])=><label key={mode} data-selected={value.mode===mode}>
        <input type="radio" name="tour-pricing-mode" checked={value.mode===mode} onChange={()=>change({...value,mode})}/>{t(vi,ko)}
      </label>)}
    </fieldset>
    <section className={css.pricingPanel}>
      <h3>{t('Thiết lập giá bán','판매가 설정')}</h3>
      {value.mode==='quote-only'?<p>{t('Liên hệ báo giá','요금 문의')}</p>:<>
        <div className={css.saleInputs}>
          <label>{t('Tiền tệ','통화')}<select disabled={locked} value={value.currency} onChange={event=>{
            const currency=event.target.value==='VND'?'VND':'KRW';
            if(value.fixed!==null||value.tiers.some(row=>row.amount>0))setConfirmCurrency(currency);
            else change({...value,currency});
          }}><option value="KRW">{t('KRW — Won Hàn Quốc','KRW — 대한민국 원')}</option><option value="VND">{t('VND — Việt Nam đồng','VND — 베트남 동')}</option></select></label>
          {value.mode==='fixed'&&<label>{t('Giá bán trên mỗi khách','1인 판매가')}
            {amountInput(t('Giá bán trên mỗi khách','1인 판매가'),value.fixed,fixed=>change({...value,fixed}))}
          </label>}
        </div>
        <p className={css.pricingGuestRange}>{hasBounds?t(`Sức chứa: ${min}–${max} khách`,`인원: ${min}–${max}명`):t('Chưa thiết lập số khách.','인원 범위가 설정되지 않았습니다.')}
          {' '}<button type="button" className={css.pricingOverviewLink} onClick={openClassification}>{t('Chỉnh tại Thông tin & phân loại','정보 및 분류에서 수정')}</button></p>
        {confirmCurrency&&<div role="alert" className="actions">
          <span>{t('Đổi tiền tệ và giữ nguyên các số tiền đã nhập?','입력한 금액은 유지하고 통화만 변경할까요?')}</span>
          <button type="button" onClick={()=>{change({...value,currency:confirmCurrency});setConfirmCurrency(undefined);}}>{t('Xác nhận','확인')}</button>
          <button type="button" onClick={()=>setConfirmCurrency(undefined)}>{t('Hủy','취소')}</button>
        </div>}
        {value.mode==='tiered'&&<div className="scroll-table"><table>
          <thead><tr><th>{t('Số khách từ','최소 인원')}</th><th>{t('Số khách đến','최대 인원')}</th><th>{t('Giá mỗi khách','1인 요금')}</th><th>{t('Thao tác','작업')}</th></tr></thead>
          <tbody>{value.tiers.map((row,index)=><tr key={index}>
            {(['from','to'] as const).map((key,column)=><td key={key}><input type="number" min={1}
              max={1000} disabled={locked} aria-invalid={conflict(index)}
              aria-label={t(['Từ khách','Đến khách'][column],['최소 인원','최대 인원'][column])+' '+(index+1)}
              value={row[key]||''} onChange={event=>{
                change({...value,tiers:value.tiers.map((item,i)=>i===index?{...item,[key]:Number(event.target.value)}:item)});
              }}/></td>)}
            <td>{amountInput(t('Giá mỗi khách','1인 요금')+' '+(index+1),row.amount,amount=>
              change({...value,tiers:value.tiers.map((item,i)=>index===i?{...item,amount:amount??0}:item)}),conflict(index))}</td>
            <td><button type="button" disabled={locked} onClick={()=>change({...value,tiers:value.tiers.filter((_,i)=>i!==index)})}>{t('Xóa','삭제')}</button>
              {conflict(index)&&<small role="alert">{t('Kiểm tra khoảng khách và giá.','인원 범위와 요금을 확인하세요.')}</small>}</td>
          </tr>)}</tbody>
        </table><button type="button" disabled={locked||value.tiers.length>=100} onClick={()=>{
          const next=value.tiers.length?Math.max(...value.tiers.map(row=>row.to))+1:min;
          if(next<=max)change({...value,tiers:[...value.tiers,{from:next,to:next,amount:0}]});
        }}>{t('Thêm khoảng số khách','인원 구간 추가')}</button></div>}
      </>}
    </section>
    </div>
    <div className={css.pricingColumn}>
    {value.mode!=='quote-only'&&<section className={css.pricingPanel}>
      <h3>{t('Tính thử giá tour','투어 요금 계산')}</h3>
      <label>{t('Số lượng khách','인원수')}<select aria-label={t('Số lượng khách','인원수')} className={css.pricingGuest} value={testGuests}
        onChange={e=>setGuests(Number(e.target.value))}>
        {Array.from({length:max-min+1},(_,index)=>min+index).map(guest=><option key={guest}>{guest}</option>)}
      </select></label>
      <div aria-live="polite">{pending?t('Đang tính…','계산 중…'):invalid||preview?.total==null?t('Chưa có giá hợp lệ cho số khách này.','해당 인원의 유효한 요금이 없습니다.'):
        <dl className={css.pricingTotals}><div><dt>{t('Giá mỗi khách','1인 요금')}</dt><dd>{money(preview.each!)}</dd></div>
          <div><dt>{t('Tổng giá tour','총 요금')}</dt><dd>{money(preview.total)}</dd></div></dl>}</div>
    </section>}
    <section className={css.pricingPanel}>
      <h3>{t('Giá hiển thị trên website','웹사이트 표시 가격')}</h3>
      {value.mode==='quote-only'?<p className={css.pricingWebsite}>{t('Liên hệ báo giá','요금 문의')}</p>:
        preview?.reference==null?<p className="muted">{t('Chưa thiết lập giá','가격 미설정')}</p>:
          <p className={css.pricingWebsite}>
            {value.mode==='tiered'&&<small>{t('Từ','최저가')}</small>}
            <strong>{money(preview.reference)}</strong><small>{t('/ khách','/ 인')}</small>
          </p>}
    </section>
    </div>
  </div>;
}
