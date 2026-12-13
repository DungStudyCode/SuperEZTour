import StayQuote from '../accommodation/StayQuote';
import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {dailyEstimate} from './dailyTourModel';
import {checkProduct,createItem} from '../../../my-trip/catalog';
import {saveItemToActiveTrip} from '../../../my-trip/store';

export default function DailyTourRequest({product,tour,locale,tr,openNewConsultation,preview,onPriceLabel,onCurrency}) {
  const [inquiry,setInquiry]=useState(null);
  const [currency,setCurrency]=useState(locale==='ko'?'KRW':'VND'),[date,setDate]=useState('');
  const [counts,setCounts]=useState(()=>Object.fromEntries(tour.tiers.map(t=>[t.key,t.min??0])));
  const [zone,setZone]=useState(''),[hotel,setHotel]=useState(''),[notes,setNotes]=useState('');
  const [result,setResult]=useState(null),[error,setError]=useState(''),[state,setState]=useState('');
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
  const configuration={kind:product.categoryId,serviceDate:date||null,tierCounts:counts,pickupZoneId:zone||null,hotel:hotel.trim().normalize('NFC'),notes:notes.trim().normalize('NFC'),currency};
  const signature=JSON.stringify(configuration), available=!preview&&!product.illustrative&&['open','inquiry'].includes(product.salesStatus);
  useEffect(()=>{
    setResult(null);setError('');setState('');
    if(!date||!tour.tiers.length)return;
    const abort=new AbortController();
    const timer=setTimeout(()=>dailyEstimate(product,JSON.parse(signature),abort.signal,preview).then(value=>setResult({signature,value})).catch(e=>{
      if(e.name!=='AbortError')setError(tr('날짜와 인원을 확인하고 다시 시도해 주세요.','Kiểm tra ngày và số khách rồi thử lại.'));
    }),180);
    return ()=>{clearTimeout(timer);abort.abort()};
  },[signature,product.id,product.revision,preview]);
  const estimate=result?.signature===signature?result.value:null;
  const money=n=>new Intl.NumberFormat(currency==='KRW'?'ko-KR':'vi-VN',{style:'currency',currency,maximumFractionDigits:0}).format(n);
  const adultPrice=tour.marketPrices?.[tour.tiers.find(t=>t.role==='adult')?.key]?.[currency];
  useEffect(()=>onPriceLabel?.(adultPrice?money(adultPrice):''),[adultPrice,currency]);
  useEffect(()=>onCurrency?.(currency),[currency]);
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
        setInquiry({trip:snapshot,summary:[product.name[locale],date, ...current.lines.map(line=>line.title[locale]+' × '+line.quantity+' · '+money(line.amount)),current.total==null?tr('추가 요금 상담 필요','Phụ phí cần tư vấn'):money(current.total),hotel,notes].filter(Boolean).join('\n')});
        setState('');return;
      }
      const saved=await saveItemToActiveTrip(item,tr('새 여행','Chuyến đi mới'));
      setState(saved.trips.find(t=>t.id===saved.activeTripId)?.items.some(i=>i.id===item.id)?'saved':'duplicate');
    }catch{setError(tr('상품을 다시 확인해 주세요. 새로고침 후 다시 시도하세요.','Vui lòng tải lại trang để kiểm tra sản phẩm và thử lại.'));setState('')}
  }
  return <><form id="daily-booking" className="booking" onSubmit={submit}>
    <div className="booking-header"><h2>{tr('투어 계획하기','Lên kế hoạch đi tour')}</h2><button type="button" className="curr-btn" onClick={()=>setCurrency(currency==='KRW'?'VND':'KRW')}>{currency} ⇄</button></div>
    {adultPrice&&<><div className="price-intro">{tr('성인 1인 기준 · 예상 요금','Giá tham khảo/người lớn')}</div><div className="main-price">{money(adultPrice)}</div><hr/></>}
    <label className="field"><span className="form-label">{tr('출발일','Ngày khởi hành')}</span><input type="date" required min={today} value={date} onChange={e=>setDate(e.target.value)}/></label>
    {tour.tiers.map(t=><div className="counter" key={t.key}><div className="counter-info"><b>{t.title[locale]}</b><small>{t.policy?.[locale]}{tour.marketPrices?.[t.key]?.[currency]!=null?' · '+money(tour.marketPrices[t.key][currency]):''}</small></div><div className="counter-controls">
      <button type="button" disabled={counts[t.key]<=(t.min??0)} aria-label={tr('인원 감소','Giảm')+' '+t.title[locale]} onClick={()=>setCounts({...counts,[t.key]:counts[t.key]-1})}>−</button><strong>{counts[t.key]}</strong>
      <button type="button" disabled={counts[t.key]>=t.max} aria-label={tr('인원 증가','Tăng')+' '+t.title[locale]} onClick={()=>setCounts({...counts,[t.key]:counts[t.key]+1})}>+</button></div></div>)}
    {tour.transferEnabled&&<label className="field"><span className="form-label">{tr('픽업 구역','Khu vực đón')}</span><select value={zone} onChange={e=>setZone(e.target.value)}><option value="">{tr('미정 · 상담 필요','Chưa rõ · Cần tư vấn')}</option>{tour.pickupZones.map(z=><option value={z.key} key={z.key}>{z.title[locale]}</option>)}</select></label>}
    {tour.hotelEnabled&&<label className="field"><span className="form-label">{tr('호텔 이름 (선택)','Tên khách sạn (tùy chọn)')}</span><input value={hotel} maxLength={120} onChange={e=>setHotel(e.target.value)}/></label>}
    {tour.notesEnabled&&<label className="field"><span className="form-label">{tr('요청 사항 (선택)','Ghi chú (tùy chọn)')}</span><textarea maxLength={350} value={notes} onChange={e=>setNotes(e.target.value)}/></label>}
    <div className="breakdown" aria-live="polite">{estimate? <>{estimate.lines.map(line=><div className="bill-row" key={line.key}><span>{line.title[locale]} × {line.quantity}</span><strong>{money(line.amount)}</strong></div>)}<div className="bill-row total"><span>{estimate.total==null?tr('소계','Tạm tính'):tr('예상 총액','Tổng dự kiến')}</span><strong>{money(estimate.subtotal)}</strong></div>{estimate.total==null&&<p className="tip">{tr('추가 요금은 상담 후 확정됩니다.','Phụ phí cần xác nhận khi tư vấn.')}</p>}</>:tr('날짜와 인원을 선택해 요금을 확인하세요.','Chọn ngày và số khách để kiểm tra giá.')}</div>
    {error&&<p role="alert">{error}</p>}
    <button className="cta" value="trip" disabled={!available||!estimate||state==='saving'}>{tr('내 여행에 추가','Thêm vào chuyến đi')}</button>
    <button className="cta orange" value="consult" disabled={!available||(tour.tiers.length>0&&!estimate)||state==='saving'}>{tr('상담 요청','Yêu cầu tư vấn')}</button>
    {['saved','duplicate'].includes(state)&&<Link to="/my-trip" role="status">{tr('내 여행 보기','Xem chuyến đi')}</Link>}
    <p className="status-note">{tr('예약 가능 여부와 최종 요금은 상담 후 확정됩니다.','Khả năng đáp ứng và giá cuối cùng được xác nhận khi tư vấn.')}</p>
  </form><div className="mobilebar"><div className="price"><small>{tr('예상 요금','Giá dự kiến')}</small><strong>{estimate?money(estimate.subtotal):tr('요금 문의','Liên hệ báo giá')}</strong></div><a className="cta" href="#daily-booking">{tr('날짜와 인원 선택','Chọn ngày và khách')}</a></div>{inquiry&&<StayQuote product={product} locale={locale} daily={inquiry} onDismiss={()=>setInquiry(null)}/>}</>;
}
