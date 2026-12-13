import { marketSummary } from '../../../../pages/Marketplace/marketplaceData.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, MessageCircle, Minus, Plus, Sunrise, Sun, Clock3 } from 'lucide-react';
import { checkProduct, createItem } from '../../../my-trip/catalog';
import { saveItemToActiveTrip } from '../../../my-trip/store';
import { golfConfiguration } from './golfRequest.js';

export default function GolfRequest({product, locale, tr, openNewConsultation}) {
  const [count, setCount] = useState(2);
  const [state, setState] = useState('');
  const destinationId = product.destinationIds[0];
  const available = destinationId && !product.illustrative && ['open','inquiry'].includes(product.salesStatus);
  const min = product.minGuests || 1;
  const max = product.maxGuests || 999;
  const players = Math.max(min, Math.min(count,max));
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Ho_Chi_Minh'}).format(new Date());
  const periods = [['morning',tr('오전','Sáng'),Sunrise],['afternoon',tr('오후','Chiều'),Sun],['flexible',tr('시간 무관','Linh hoạt'),Clock3]];
  const extras = [['pickup',tr('픽업 서비스','Đưa đón')],['clubs',tr('클럽 대여','Thuê gậy')]];
  async function submit(event) {
    event.preventDefault();
    if (state === 'saving') return;
    const data = new FormData(event.currentTarget);
    const period = periods.find(([id]) => id === data.get('period'));
    const requested = extras.filter(([id]) => data.has(id));
    const serviceDate = data.get('date') || null;
    if (event.nativeEvent.submitter?.value !== 'trip') {
      const specialRequests = [
        product.name[locale],
        tr('희망일','Ngày chơi')+' · '+(serviceDate || tr('미정','Chưa chọn')),
        tr('인원','Người chơi')+' · '+players+' · '+period[1],
        ...requested.map(([,label]) => label),
        data.get('notes').trim(),
      ].filter(Boolean).join('\n');
      openNewConsultation({destinationId,source:'direct',golfRequest:true,travelers:String(players),specialRequests,
        tripSnapshot:{destinationId,guests:{adults:players,children:0}}});
      return;
    }
    if (!available) return;
    setState('saving');
    try {
      const verified = await checkProduct(product.slug, product.id, destinationId);
      if (verified.categoryId !== 'golf' || verified.revision !== product.revision) throw Error('Changed');
      const config = golfConfiguration(serviceDate, players, period[0], requested.map(([id]) => id));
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
  return <form className="gf-form" onSubmit={submit} onChange={() => setState('')}>
    <h2>{tr('나만의 골프 여행','Lên kế hoạch chơi Golf')}</h2>
    <strong>{summary.primaryText} {summary.basisText}</strong>
    <p>{tr('희망 일정을 알려주세요. 예약이 확정되지는 않습니다.','Chia sẻ mong muốn của bạn. Thao tác này không xác nhận đặt sân.')}</p>
    <fieldset disabled={busy}>
      <div className="gf-pair">
        <label>{tr('희망일','Ngày dự kiến')}<input type="date" name="date" min={today}/></label>
        <div><span id="gf-count">{tr('플레이 인원','Người chơi')}</span>
          <div className="gf-counter" role="group" aria-labelledby="gf-count">
            <button type="button" disabled={players<=min} aria-label={tr('인원 줄이기','Giảm')} onClick={()=>{setCount(players-1);setState('');}}><Minus size={16}/></button>
            <output>{players}</output>
            <button type="button" disabled={players>=max} aria-label={tr('인원 추가','Tăng')} onClick={()=>{setCount(players+1);setState('');}}><Plus size={16}/></button>
          </div>
        </div>
      </div>
      <fieldset><legend>{tr('선호 시간대','Thời gian mong muốn')}</legend>
        <div className="gf-times">{periods.map(([id,label,Icon])=><label key={id}>
          <input type="radio" name="period" value={id} defaultChecked={id==='flexible'}/><Icon size={16}/>{label}
        </label>)}</div>
      </fieldset>
      <div className="gf-extra">{extras.map(([id,label])=><label key={id}><input type="checkbox" name={id}/>{label}</label>)}</div>
      <label>{tr('상담 메모','Ghi chú cho tư vấn')}<textarea name="notes" maxLength={600} rows={2}
        placeholder={tr('숙소, 동행, 여행 일정 등','Khách sạn, lịch trình, nhu cầu khác…')}/></label>
      <div className="gf-actions">
        <button value="trip" disabled={!available || state==='saved' || state==='duplicate'}><BriefcaseBusiness size={17}/>{busy ? tr('저장 중…','Đang lưu…') : tr('내 여행에 담기','Thêm vào chuyến đi')}</button>
        <button value="consult"><MessageCircle size={17}/>{tr('상담 요청','Yêu cầu tư vấn')}</button>
      </div>
    </fieldset>
    <div role="status">
      {!available && tr('현재 이 상품은 내 여행에 담을 수 없습니다.','Sản phẩm này hiện chưa thể thêm vào chuyến đi.')}
      {state==='error' && tr('저장하지 못했습니다. 새로고침 후 다시 시도해 주세요.','Không lưu được. Vui lòng tải lại trang và thử lại.')}
      {['saved','duplicate'].includes(state) && <Link to="/my-trip">{state==='saved' ? tr('저장 완료 · 내 여행 보기','Đã thêm · Xem chuyến đi') : tr('이미 담은 일정 · 내 여행 보기','Đã có trong chuyến đi · Xem')}</Link>}
    </div>
  </form>;
}
