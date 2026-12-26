import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useConsultation } from '../../../../context/ConsultationContext';
import { useLanguage } from '../../../../context/LanguageContext';
import { catalogPaths, useCatalog } from '../../../../pages/Marketplace/catalogClient';
import { productDetailPath } from '../../../../pages/Marketplace/paths';
import { usePublicTourPricing } from '../../../commerce/product-detail/private-tour/usePublicTourPricing';
import { privateTourConsultation } from '../../../commerce/product-detail/private-tour/privateTourConsultation';
import { readPrivateTours, removePrivateTour } from '../../context/TripBuilderContext';

function SavedTour({ item, remove, tr, locale }) {
  const { openNewConsultation } = useConsultation();
  const product = useCatalog(catalogPaths.detail(item.slug));
  const available = product.data?.id === item.productId
    && ['open','inquiry'].includes(product.data.salesStatus) && !product.data.illustrative;
  const { selection } = item;
  const partySize = selection.adults + selection.childAges.length;
  const allowedOptions = config => (!selection.packageId || config.packages.some(option=>option.id===selection.packageId))
    && selection.surchargeIds.every(id=>config.surcharges.some(option=>option.id===id && option.selectable));
  const {config,result,loading,error} = usePublicTourPricing(item.slug,available,current =>
    partySize >= (current.minGuests ?? 1) && partySize <= (current.maxGuests ?? 1000) && allowedOptions(current)
      ? JSON.stringify(selection) : null, locale);
  const largeGroup = config && partySize > Math.min(config.maxGuests ?? 1000, 1000) && allowedOptions(config);
  const canConsult = available && !error && (result || largeGroup);
  const options = config && product.data && privateTourConsultation(product.data,selection,config,'private-tour-trip-builder');
  const currentPrice = result?.total > 0 ? new Intl.NumberFormat(locale,{style:'currency',currency:result.currency}).format(result.total) : null;
  const changed = result && (result.total !== item.total || result.currency !== item.currency);
  return <li>
    <strong>{(product.data?.name ?? item.name)[locale]}</strong>
    <p>{selection.departureDate || tr('출발일 미정','Chưa chốt ngày đi')} · {tr(`성인 ${selection.adults}명 · 아동 ${selection.childAges.length}명`,
      `${selection.adults} người lớn · ${selection.childAges.length} trẻ em`)}
      {selection.childAges.length > 0 && ` (${selection.childAges.join(', ')})`}
    </p>
    {options?.tourDisplay.options[locale] && <p>{options.tourDisplay.options[locale]}</p>}
    <p>{currentPrice || (canConsult ? tr('별도 견적','Cần báo giá')
      : loading || product.loading ? tr('요금 확인 중…','Đang kiểm tra giá…')
        : available ? tr('옵션을 다시 확인해 주세요.','Vui lòng kiểm tra lại lựa chọn.')
          : tr('현재 이용할 수 없는 상품입니다.','Tour hiện không khả dụng.'))}
      {changed && <small> · {tr('요금 업데이트됨','Giá đã cập nhật')}</small>}
    </p>
    {available && <Link to={productDetailPath(item.slug)+'?editTrip=1#product-config'}>{tr('변경','Chỉnh sửa')}</Link>}
    {' '}
    <button type="button" onClick={()=>remove(item.productId)}>{tr('삭제','Xóa lựa chọn')}</button>
    {' '}
    <button type="button" disabled={!canConsult} onClick={()=>openNewConsultation(options)}>
      {tr('상담 요청','Yêu cầu tư vấn')}
    </button>
  </li>;
}

export default function SavedPrivateTours() {
  const {isKorean} = useLanguage();
  const [items,setItems] = useState(readPrivateTours);
  const [failed,setFailed] = useState(false);
  if (!items.length) return null;
  const tr = (ko,vi)=>isKorean?ko:vi;
  return <section className="trip-saved-tours" aria-label={tr('저장한 프라이빗 투어','Tour riêng đã lưu')}>
    <h3>{tr('저장한 프라이빗 투어','Tour riêng đã lưu')}</h3>
    <ul>{items.map(item=><SavedTour key={item.productId} item={item} tr={tr} locale={isKorean?'ko':'vi'}
      remove={id=>{try { setItems(removePrivateTour(id)); setFailed(false); } catch { setFailed(true); }}} />)}</ul>
    {failed && <p role="status">{tr('삭제할 수 없습니다.','Không xóa được lựa chọn.')}</p>}
  </section>;
}
