import {useState} from 'react';
import {normalizeConfiguration} from '@superez/contracts/my-trip';
import {useCatalog,catalogPaths} from '../../pages/Marketplace/catalogClient';
import {dailyEstimate} from '../commerce/product-detail/daily-tour/dailyTourModel';

export default function DailyTourConfiguration({item,save,tr,onClose}){
  const lookup=useCatalog(catalogPaths.detail(item.displaySnapshot.slug)),[error,setError]=useState(false),[busy,setBusy]=useState(false);
  const locale=document.documentElement.lang==='ko'?'ko':'vi',tour=lookup.data?.dailyTour,config=item.configuration;
  if(!tour)return <p>{tr('상품을 확인하는 중입니다.','Đang kiểm tra sản phẩm.')}<button type="button" onClick={lookup.retry}>{tr('다시 시도','Thử lại')}</button></p>;
  return <form className="mt-config-form" onSubmit={async e=>{
    e.preventDefault();setBusy(true);setError(false);const form=new FormData(e.currentTarget);
    try{const next={...config,serviceDate:form.get('date'),currency:form.get('currency'),tierCounts:Object.fromEntries(tour.tiers.map(t=>[t.key,Number(form.get(t.key))])),pickupZoneId:form.get('zone')||null,hotel:form.get('hotel')||'',notes:form.get('notes')||''};
      const estimate=await dailyEstimate(lookup.data,next);next.estimateToken=estimate.token;
      await save(normalizeConfiguration(item.categoryId,next),1);onClose();
    }catch{setError(true)}finally{setBusy(false)}
  }}><fieldset disabled={busy}><label>{tr('출발일','Ngày đi')}<input type="date" name="date" required defaultValue={config.serviceDate}/></label>
    {tour.tiers.map(t=><label key={t.key}>{t.title[locale]} · {t.policy[locale]}<input type="number" name={t.key} required min={t.min} max={t.max} defaultValue={config.tierCounts[t.key]??t.min}/></label>)}
    <label>{tr('통화','Tiền tệ')}<select name="currency" defaultValue={config.currency}><option>KRW</option><option>VND</option></select></label>
    {tour.transferEnabled&&<label>{tr('픽업 지역','Khu vực đón')}<select name="zone" defaultValue={config.pickupZoneId||''}><option value="">{tr('미정','Chưa rõ')}</option>{tour.pickupZones.map(z=><option key={z.key} value={z.key}>{z.title[locale]}</option>)}</select></label>}
    {tour.hotelEnabled&&<label>{tr('호텔','Khách sạn')}<input name="hotel" maxLength={120} defaultValue={config.hotel}/></label>}
    {tour.notesEnabled&&<label>{tr('요청 사항','Ghi chú')}<textarea name="notes" maxLength={350} defaultValue={config.notes}/></label>}
    {error&&<p role="alert">{tr('요금을 확인하지 못했습니다. 다시 시도하세요.','Chưa kiểm tra được giá. Vui lòng thử lại.')}</p>}
    <button type="submit">{tr('요금 확인 및 저장','Kiểm tra giá và lưu')}</button><button type="button" onClick={onClose}>{tr('닫기','Đóng')}</button></fieldset></form>;
}
