import {unifiedTestPolicy} from '../../../../services/consultationIntake';
import {useLanguage} from '../../../../context/LanguageContext';
import {CalendarDays,ChevronDown,Plus,Minus,MessageCircle,BookmarkPlus,NotebookPen} from 'lucide-react';
import StayQuote from '../accommodation/StayQuote';
import {useEffect,useState,useRef} from 'react';
import {Link} from 'react-router-dom';
import {dailyEstimate} from './dailyTourModel';
import {checkProduct,createItem} from '../../../my-trip/catalog';
import {saveItemToActiveTrip} from '../../../my-trip/store';

export default function DailyTourRequest({product,tour,locale,tr,openNewConsultation,preview,onPriceLabel}) {
  const [inquiry,setInquiry]=useState(null);
  const {currency}=useLanguage();
  const [date,setDate]=useState('');
  const [counts,setCounts]=useState(()=>Object.fromEntries(tour.tiers.map(t=>[t.key,t.min??0])));
  const [zone,setZone]=useState(''),[hotel,setHotel]=useState(''),[notes,setNotes]=useState('');
  const [result,setResult]=useState(null),[error,setError]=useState(''),[state,setState]=useState('');
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
  const configuration={kind:product.categoryId,serviceDate:date||null,tierCounts:counts,pickupZoneId:zone||null,hotel:hotel.trim().normalize('NFC'),notes:notes.trim().normalize('NFC'),currency};
  const signature=JSON.stringify(configuration), available=!preview&&!product.illustrative&&['open','inquiry'].includes(product.salesStatus);
  const estimateError=tr('날짜와 인원을 확인하고 다시 시도해 주세요.','Kiểm tra ngày và số khách rồi thử lại.');
  const {id,slug,revision}=product;
  useEffect(()=>{
    setResult(null);setError('');setState('');
    if((!available && !preview)||!date||!tour.tiers.length)return;
    const abort=new AbortController();
    const timer=setTimeout(()=>dailyEstimate({id,slug,revision},JSON.parse(signature),abort.signal,preview).then(value=>setResult({signature,value})).catch(e=>{
      if(e.name!=='AbortError')setError(estimateError);
    }),180);
    return ()=>{clearTimeout(timer);abort.abort()};
  },[signature,id,slug,revision,preview,available,date,tour.tiers.length,estimateError]);
  const estimate=result?.signature===signature?result.value:null;
  const money=n=>new Intl.NumberFormat(currency==='KRW'?'ko-KR':'vi-VN',{style:'currency',currency,maximumFractionDigits:0}).format(n);
  const adultPrice=tour.marketPrices?.[tour.tiers.find(t=>t.role==='adult')?.key]?.[currency];
  const priceLabel=adultPrice?money(adultPrice):'';
  useEffect(()=>{onPriceLabel?.(priceLabel)},[priceLabel,onPriceLabel]);
  async function submit(event){
    event.preventDefault();if(!available||state==='saving')return;
    if(!estimate&&tour.tiers.length)return;
    setState('saving');
    try{
      const verified=await checkProduct(product.slug,product.id,product.destinationIds[0]);
      if(verified.revision!==product.revision)throw Error('Changed');
      if(!tour.tiers.length){openNewConsultation?.({destinationId:product.destinationIds[0],source:'direct',departureDate:date,specialRequests:[product.name[locale],notes].filter(Boolean).join('\n')});setState('');return;}
      const current=tour.tiers.length?await dailyEstimate(product,configuration):null;
      if(current?.token!==estimate?.token){setResult({signature,value:current});setState('');setError(tr('요금이 변경되었습니다. 확인 후 다시 진행하세요.','Giá đã thay đổi. Vui lòng kiểm tra rồi tiếp tục.'));return}
      const config=tour.tiers.length?{...configuration,estimateToken:current.token}:{kind:product.categoryId,serviceDate:date||null};
      const item=createItem(verified,product.destinationIds[0],config);
      if(event.nativeEvent.submitter?.value==='consult'){
        const snapshot={tripId:crypto.randomUUID(),destinationIds:[item.destinationId],requestKind:'SERVICES',items:[{
          itemId:item.id,productId:item.productId,categoryId:item.categoryId,destinationId:item.destinationId,configuration:item.configuration,
          quantity:1,observedProductRevision:product.revision,estimate:current?.total!=null?{amount:current.total,currency,pricingRevision:product.revision,rateRevision:current.rateRevision}:null,
        }]};
        const summary=[product.name[locale],date, ...current.lines.map(line=>line.title[locale]+' × '+line.quantity+' · '+money(line.amount)),current.total==null?tr('추가 요금 상담 필요','Phụ phí cần tư vấn'):money(current.total),hotel,notes].filter(Boolean).join('\n');
        if(unifiedTestPolicy()){
          openNewConsultation({source:'direct',destinationId:item.destinationId,productName:product.name,dailyTourSnapshot:snapshot,specialRequests:summary,
            tripSnapshot:{destinationId:item.destinationId,departureDate:date,guests:{adults:tour.tiers.filter(t=>t.role==='adult').reduce((a,t)=>a+counts[t.key],0),
              children:tour.tiers.filter(t=>t.role!=='adult').reduce((a,t)=>a+counts[t.key],0)}}});
        }else setInquiry({trip:snapshot,summary});
        setState('');return;
      }
      const saved=await saveItemToActiveTrip(item,tr('새 여행','Chuyến đi mới'));
      setState(saved.trips.find(t=>t.id===saved.activeTripId)?.items.some(i=>i.id===item.id)?'saved':'duplicate');
    }catch{setError(tr('상품을 다시 확인해 주세요. 새로고침 후 다시 시도하세요.','Vui lòng tải lại trang để kiểm tra sản phẩm và thử lại.'));setState('')}
  }
  const panel=useRef(null);
  useEffect(()=>{
    const element=panel.current;
    const measure=()=>element.style.setProperty('--panel-height',element.offsetHeight+'px');
    const observer=new ResizeObserver(measure);
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);
  const selected=tour.pickupZones.find(z=>z.key===zone);
  const policies=tour.tiers.filter(t=>t.policy?.[locale]);
  const totalLabel=estimate?.total==null?tr('소계','Tạm tính'):tr('예상 총액','Tổng dự kiến');
  return <><form ref={panel} id="daily-booking" className="booking" onSubmit={submit}>
    <div className="booking-header">
      <h2>{tr('투어 예약 문의','Lên kế hoạch đi tour')}</h2>
    </div>
    <label className="field"><span className="form-label"><CalendarDays size={15}/>{tr('출발일','Ngày khởi hành')}</span><input type="date" required min={today} value={date} onChange={e=>setDate(e.target.value)}/></label>
    {tour.tiers.map(t=><div className="counter" key={t.key}><div className="counter-info"><b>{t.title[locale]}</b><small>{tour.marketPrices?.[t.key]?.[currency]!=null?money(tour.marketPrices[t.key][currency]):tr('상담','Liên hệ')}</small></div><div className="counter-controls">
      <button type="button" disabled={counts[t.key]<=(t.min??0)} aria-label={tr('인원 감소','Giảm')+' '+t.title[locale]} onClick={()=>setCounts({...counts,[t.key]:counts[t.key]-1})}><Minus size={16}/></button><strong>{counts[t.key]}</strong>
      <button type="button" disabled={counts[t.key]>=t.max} aria-label={tr('인원 증가','Tăng')+' '+t.title[locale]} onClick={()=>setCounts({...counts,[t.key]:counts[t.key]+1})}><Plus size={16}/></button></div></div>)}
    {!!policies.length&&<details className="guest-help"><summary>{tr('인원별 요금 안내','Điều kiện theo nhóm khách')} <ChevronDown size={14}/></summary>
      {policies.map(t=><p key={t.key}><b>{t.title[locale]}</b> · {t.policy[locale]}</p>)}</details>}
    {tour.transferEnabled&&<label className="field"><span className="form-label">{tr('픽업 구역','Khu vực đón')}</span><select value={zone} onChange={e=>setZone(e.target.value)}><option value="">{tr('미정 · 상담 필요','Chưa rõ · Cần tư vấn')}</option>{tour.pickupZones.map(z=><option value={z.key} key={z.key}>{z.title[locale]}</option>)}</select></label>}
    {(tour.hotelEnabled||tour.notesEnabled)&&<details className="extras">
      <summary><NotebookPen size={15}/>{tour.hotelEnabled?tr('숙소 및 요청 사항','Nơi đón và yêu cầu'):tr('요청 사항','Ghi chú')} {(hotel||notes)?'✓':tr('(선택)','(tùy chọn)')}<ChevronDown size={15}/></summary>
    {tour.hotelEnabled&&<label className="field"><span className="form-label">{tr('호텔 이름 (선택)','Tên khách sạn (tùy chọn)')}</span><input value={hotel} maxLength={120} onChange={e=>setHotel(e.target.value)}/></label>}
    {tour.notesEnabled&&<label className="field"><span className="form-label">{tr('요청 사항 (선택)','Ghi chú (tùy chọn)')}</span><textarea maxLength={350} value={notes} onChange={e=>setNotes(e.target.value)}/></label>}
    </details>}
    <div className="breakdown" aria-live="polite">
      {estimate?<>{estimate.lines.map(line=>{
        const fee=selected?.key===line.key;
        return <div className={'bill-row'+(fee?' surcharge':'')} key={line.key}>
          <span>{fee?tr('픽업 추가 요금','Phụ phí đón'):line.title[locale]} × {line.quantity}</span>
          <strong>{fee?'+ ':''}{money(line.amount)}</strong>
        </div>
      })}
      {selected?.mode==='included'&&<div className="bill-row"><span>{tr('픽업','Đưa đón')}</span><strong>{tr('포함','Đã bao gồm')}</strong></div>}
      <div className="bill-row total"><span>{totalLabel}</span><strong>{money(estimate.subtotal)}</strong></div>
      {estimate.total==null&&<p className="tip">{tr('추가 요금은 상담 후 확정됩니다.','Phụ phí cần xác nhận khi tư vấn.')}</p>}</>:
      <div className="pending">{!date?tr('출발일을 선택해 주세요','Chọn ngày để xem tổng tiền'):error?tr('선택 확인','Kiểm tra lựa chọn'):tr('요금 확인 중…','Đang tính giá…')}</div>}
    </div>
    {error&&<p role="alert">{error}</p>}
    <div className="booking-actions"><button className="cta" value="trip" disabled={!available||!estimate||state==='saving'}><BookmarkPlus size={17}/>{tr('내 여행에 추가','Thêm vào chuyến đi')}</button>
    <button className="cta orange" value="consult" disabled={!available||(tour.tiers.length>0&&!estimate)||state==='saving'}><MessageCircle size={17}/>{tr('상담 요청','Tư vấn')}</button></div>
    {['saved','duplicate'].includes(state)&&<Link to="/my-trip" role="status">{tr('내 여행 보기','Xem chuyến đi')}</Link>}
    <p className="status-note">{tr('예약 가능 여부와 최종 요금은 상담 후 확정됩니다.','Khả năng đáp ứng và giá cuối cùng được xác nhận khi tư vấn.')}</p>
  </form><div className="mobilebar"><div className="price"><small>{estimate?totalLabel:tr('성인 1인 기준','Giá từ / người lớn')}</small><strong>{estimate?money(estimate.subtotal):adultPrice?money(adultPrice):tr('요금 문의','Liên hệ báo giá')}</strong></div><a className="cta" href="#daily-booking">{estimate?tr('선택 확인','Xem lựa chọn'):tr('날짜와 인원 선택','Chọn ngày và khách')}</a></div>{available&&inquiry&&<StayQuote product={product} locale={locale} daily={inquiry} onDismiss={()=>setInquiry(null)}/>}</>;
}
