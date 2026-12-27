import {unifiedTestPolicy} from '../../../../services/consultationIntake';
import StayQuote from '../accommodation/StayQuote';
import {displayCurrency,formattedMoney,estimateContext} from '../../displayCurrency.js';
import { catalogPaths,useCatalog } from '../../../../pages/Marketplace/catalogClient';
import { normalizeConfiguration } from '@superez/contracts/my-trip';
import {seoulToday} from '@superez/contracts';
import { marketSummary } from '../../../../pages/Marketplace/marketplaceData.js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, MessageCircle, Minus, Plus, Sunrise, Sun, Clock3 } from 'lucide-react';
import { checkProduct, createItem } from '../../../my-trip/catalog';
import { saveItemToActiveTrip } from '../../../my-trip/store';
import { golfConfiguration } from './golfRequest.js';

export default function GolfRequest({product, locale, tr, openNewConsultation, selected, setSelected, money}) {
  const [inquiry,setInquiry]=useState(null);
  const [count, setCount] = useState(2);
  const [status,setStatus]=useState({});
  const state=status.pkg===selected?.key ? status.value : '';
  const setState=value=>setStatus({pkg:selected?.key,value});
  useEffect(()=>{setStatus({})},[selected]);
  const destinationId = product.destinationIds[0];
  const available = destinationId && !product.illustrative && ['open','inquiry'].includes(product.salesStatus);
  const min = product.minGuests || 1;
  const max = product.maxGuests || 999;
  const players = Math.max(min, Math.min(count,max));
  const today = seoulToday();
  const lookup = useCatalog(available && selected ? catalogPaths.golfEstimate(product.slug,selected.key,players,displayCurrency(locale)) : null);
  const estimate = lookup.data?.pricingRevision===product.revision ? lookup.data : null;
  const golf = product.golf;
  const periods = [['morning',tr('오전','Sáng'),Sunrise],['afternoon',tr('오후','Chiều'),Sun],['flexible',tr('시간 무관','Linh hoạt'),Clock3]];
  const extras = [['pickup',tr('픽업 서비스','Đưa đón')],['clubs',tr('클럽 대여','Thuê gậy')]];
  async function submit(event) {
    event.preventDefault();
    if (!available || state === 'saving') return;
    const data = new FormData(event.currentTarget);
    const period = periods.find(([id]) => id === data.get('period'));
    const requested = extras.filter(([id]) => data.has(id));
    const serviceDate = data.get('date') || null;
    const config = selected ? normalizeConfiguration('golf',{
      kind:'golf',packageId:selected.key,players,serviceDate,holes:golf.facts.holes,
      preferredTimeWindow:period[0],notes:data.get('notes').trim(),
    }) : golfConfiguration(serviceDate,players,period[0],requested.map(([id])=>id));
    if(!config || (selected && (!estimate || !serviceDate)))return;
    if (event.nativeEvent.submitter?.value !== 'trip') {
      const specialRequests = [
        product.name[locale],
        ...(selected ? [selected.title[locale],golf.pricing.totalPriceLabel[locale]+' · '+formattedMoney(estimate.amount,estimate.currency,locale)] : []),
        tr('희망일','Ngày chơi')+' · '+(serviceDate ? new Intl.DateTimeFormat(locale==='ko'?'ko-KR':'vi-VN',{dateStyle:'long'}).format(new Date(serviceDate+'T12:00:00')) : tr('미정','Chưa chọn')),
        tr('인원','Người chơi')+' · '+players+tr('명',' khách')+' · '+period[1],
        ...requested.map(([,label]) => label),
        data.get('notes').trim(),
      ].filter(Boolean).join('\n');
      const golfSnapshot=selected ? {
        tripId:crypto.randomUUID(),destinationIds:[destinationId],requestKind:'SERVICES',
        items:[{itemId:crypto.randomUUID(),productId:product.id,categoryId:'golf',destinationId,
          configuration:config,quantity:1,observedProductRevision:product.revision,estimate:{...estimate,...estimateContext(locale,product.id,selected.key)}}],
      } : undefined;
      if (!unifiedTestPolicy() && available && golfSnapshot && destinationId === 'phu-quoc') {
        setInquiry({trip:golfSnapshot, summary:specialRequests});
        return;
      }
      openNewConsultation({destinationId,source:'direct',productName:product.name,golfRequest:true,golfSnapshot,departureDate:serviceDate,travelers:String(players),specialRequests,
        tripSnapshot:{destinationId,departureDate:serviceDate,guests:{adults:players,children:0}}});
      return;
    }
    if (!available) return;
    setState('saving');
    try {
      const verified = await checkProduct(product.slug, product.id, destinationId);
      if (verified.categoryId !== 'golf' || verified.revision !== product.revision) throw Error('Changed');
      const item = createItem(verified,destinationId,config);
      const saved = await saveItemToActiveTrip(item,tr('새 여행','Chuyến đi mới'));
      const trip = saved.trips.find(t => t.id === saved.activeTripId);
      setState(trip?.items.some(i => i.id === item.id) ? 'saved' : 'duplicate');
    } catch {
      setState('error');
    }
  }
  const busy = state === 'saving';
  const summary = marketSummary(product, locale);
  return <><form id="golf-plan" className="gf-form" onSubmit={submit} onChange={() => setState('')}>
    <h2>{tr('나만의 골프 여행','Lên kế hoạch chơi Golf')}</h2>
    {selected ? <div className="gc-fee"><strong>{money(selected.price.amount)}</strong> {golf.pricing.displayPriceLabel[locale]}</div> :
      <strong>{summary.primaryText} {summary.basisText}</strong>}
    {!selected && <p>{tr('희망 일정을 알려주세요. 예약이 확정되지는 않습니다.','Chia sẻ mong muốn của bạn. Thao tác này không xác nhận đặt sân.')}</p>}
    <fieldset disabled={busy}>
      {selected && <label>{tr('패키지','Gói dịch vụ')}<select value={selected.key} onChange={e=>setSelected(golf.packages.find(pkg=>pkg.key===e.target.value))}>
        {golf.packages.map(pkg=><option key={pkg.key} value={pkg.key}>{pkg.title[locale]}</option>)}
      </select></label>}
      <div className="gf-pair">
        <label>{tr('희망일','Ngày dự kiến')}<input type="date" name="date" required={!!selected} min={today}/></label>
        <div><span id="gf-count">{tr('플레이 인원','Người chơi')}</span>
          <div className="gf-counter" role="group" aria-labelledby="gf-count">
            <button type="button" disabled={players<=min} aria-label={tr('인원 줄이기','Giảm')} onClick={()=>{setCount(players-1);setState('');}}><Minus size={16}/></button>
            <output>{players}{tr('명',' khách')}</output>
            <button type="button" disabled={players>=max} aria-label={tr('인원 추가','Tăng')} onClick={()=>{setCount(players+1);setState('');}}><Plus size={16}/></button>
          </div>
        </div>
      </div>
      <fieldset><legend>{tr('선호 시간대','Thời gian mong muốn')}</legend>
        <div className="gf-times">{periods.map(([id,label,Icon])=><label key={id}>
          <input type="radio" name="period" value={id} defaultChecked={id==='flexible'}/><Icon size={16}/>{label}
        </label>)}</div>
      </fieldset>
      {!selected && <div className="gf-extra">{extras.map(([id,label])=><label key={id}><input type="checkbox" name={id}/>{label}</label>)}</div>}
      <label>{tr('상담 메모','Ghi chú cho tư vấn')}<textarea name="notes" maxLength={selected?500:600} rows={2}
        placeholder={tr('숙소, 동행, 여행 일정 등','Khách sạn, lịch trình, nhu cầu khác…')}/></label>
      {selected && <div className="gc-est" aria-live="polite">
        <div>{golf.pricing.totalPriceLabel[locale]}<strong>{estimate ? formattedMoney(estimate.amount,estimate.currency,locale) : lookup.loading ? '…' : tr('확인 필요','Cần kiểm tra')}</strong></div>
        {!estimate && !lookup.loading && <button type="button" onClick={lookup.retry}>{tr('다시 시도','Thử lại')}</button>}
        <p>{tr('Super EZ Tour 참고가입니다. 상담 후 최종 금액과 시간을 확정합니다.','Giá tham khảo của Super EZ Tour. Xác nhận giá cuối và giờ chơi qua tư vấn.')}</p>
      </div>}
      <div className="gf-actions">
        <button value="trip" disabled={(!!selected && !estimate) || !available || state==='saved' || state==='duplicate'}><BriefcaseBusiness size={17}/>{busy ? tr('저장 중…','Đang lưu…') : tr('내 여행에 담기','Thêm vào chuyến đi')}</button>
        <button value="consult" disabled={!available || (!!selected && !estimate)}><MessageCircle size={17}/>{tr('상담 요청','Yêu cầu tư vấn')}</button>
      </div>
    </fieldset>
    <div role="status">
      {!available && tr('현재 이 상품은 내 여행에 담을 수 없습니다.','Sản phẩm này hiện chưa thể thêm vào chuyến đi.')}
      {state==='error' && tr('저장하지 못했습니다. 새로고침 후 다시 시도해 주세요.','Không lưu được. Vui lòng tải lại trang và thử lại.')}
      {['saved','duplicate'].includes(state) && <Link to="/my-trip">{state==='saved' ? tr('저장 완료 · 내 여행 보기','Đã thêm · Xem chuyến đi') : tr('이미 담은 일정 · 내 여행 보기','Đã có trong chuyến đi · Xem')}</Link>}
    </div>
  </form>{available && inquiry && <StayQuote product={product} locale={locale} golf={inquiry} onDismiss={() => setInquiry(null)} />}</>;
}
