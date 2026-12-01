import { ArrowRight, ChevronDown } from 'lucide-react';
import PrivateTourTravelJournal from './PrivateTourTravelJournal';
import { contentOf, labels, localized, publishedJournal, selectedPackage, verifiedReviews } from './privateTourPresentation';
import './PrivateTourExperience.css';

const serviceLabels = {
  accommodation: { ko: '숙소', vi: 'Khách sạn' },
  transport: { ko: '차량', vi: 'Phương tiện' },
  dining: { ko: '식사', vi: 'Ẩm thực' },
  guide: { ko: '가이드', vi: 'Hướng dẫn viên' },
};

const packageLabels = {
  full: { ko: '풀 패키지', vi: 'Gói trọn bộ' },
  land: { ko: '랜드 투어', vi: 'Land Tour' },
};

function TourPackages({ product, locale, selection, onSelection }) {
  const active = selectedPackage(product, selection);
  return <div className="private-tour-packages" role="group" aria-label={labels.packages[locale]}>
    {product.privateTour.packages.map(item => (
      <button type="button" key={item.id} aria-pressed={active?.id === item.id}
        onClick={() => onSelection('packageId', item.id)}>
        <strong>{localized(item.name ?? packageLabels[item.kind], locale)}</strong>
        {item.summary && <span>{localized(item.summary, locale)}</span>}
      </button>
    ))}
  </div>;
}

function TourItinerary({ product, locale, selection }) {
  const itinerary = selectedPackage(product, selection)?.itinerary ?? product.privateTour?.itinerary ?? [];
  const daily = product.privateTour?.kind === 'daily' || ['day', 'half-day'].includes(product.serviceFormat);
  if (!itinerary.length) return <p>{locale === 'ko' ? '상세 일정은 상담 시 확인할 수 있습니다.' : 'Lịch trình chi tiết sẽ được trao đổi khi tư vấn.'}</p>;
  return <div className="private-tour-itinerary">
    {itinerary.map((entry, index) => <details key={entry.id}>
      <summary>
        <span>{daily ? (locale === 'ko' ? '코스' : 'Chặng') : (locale === 'ko' ? '일차' : 'Ngày')} {entry.day ?? index + 1}</span>
        <strong>{localized(entry.title, locale)}</strong><ChevronDown size={18} aria-hidden="true" />
      </summary>
      {entry.image?.url && <img src={entry.image.url} alt={localized(entry.image.alt, locale)} loading="lazy" />}
      {entry.activities?.length > 0 && <ul>{entry.activities.map(activity => (
        <li key={activity.id}>{localized(activity.text, locale)}</li>
      ))}</ul>}
    </details>)}
  </div>;
}

function TourServices({ product, locale, selection }) {
  const services = selectedPackage(product, selection)?.services ?? product.privateTour?.services ?? {};
  return <dl className="private-tour-services">
    {Object.entries(serviceLabels).filter(([key]) => services[key]?.[locale]).map(([key, label]) =>
      <div key={key}><dt>{label[locale]}</dt><dd>{services[key][locale]}</dd></div>
    )}
  </dl>;
}

function TourInclusions({ product, locale, selection }) {
  const active = selectedPackage(product, selection);
  const groups = [
    ['included', locale === 'ko' ? '포함' : 'Bao gồm'],
    ['excluded', locale === 'ko' ? '불포함' : 'Không bao gồm'],
    ['surcharge', locale === 'ko' ? '추가 요금' : 'Phụ thu'],
  ];
  return <div className="private-tour-services">
    {groups.map(([kind, title]) => {
      const entries = active?.[kind] ?? contentOf(product, kind);
      return entries.length > 0 && <div key={kind}>
        <h3>{title}</h3><ul>{entries.map(entry => <li key={entry.id}>{localized(entry.body, locale)}</li>)}</ul>
      </div>;
    })}
  </div>;
}

function TourPolicies({ product, locale }) {
  return <div className="private-tour-itinerary">
    {['policy', 'faq'].flatMap(kind => contentOf(product, kind)).map(entry => (
      <details key={entry.id}><summary><strong>{localized(entry.heading, locale)}</strong><ChevronDown size={18} aria-hidden="true" /></summary>
        <p>{localized(entry.body, locale)}</p>
      </details>
    ))}
  </div>;
}

function TourReviews({ product, locale }) {
  const reviews = verifiedReviews(product);
  if (!reviews.length) return <p>{locale === 'ko' ? '아직 공개된 인증 후기가 없습니다.' : 'Chưa có đánh giá đã xác minh được công bố.'}</p>;
  return reviews.map(review => <blockquote key={review.id}>
    <p>{localized(review.body, locale)}</p>
    {review.displayName && <footer>{review.displayName}</footer>}
  </blockquote>);
}

function TourConsultation({ locale }) {
  return <a className="private-tour-consult" href="#product-config">
    {locale === 'ko' ? '일정 및 상담 옵션 보기' : 'Xem cấu hình và lựa chọn tư vấn'} <ArrowRight size={19} aria-hidden="true" />
  </a>;
}

function ConfigurationPanel({ product, locale, tr, formatPriceBasis, selection, onSelection, action }) {
  const packages = product.privateTour?.packages ?? [];
  const active = selectedPackage(product, selection);
  const stays = active?.accommodationTiers ?? [];
  const stay = stays.some(item => item.id === selection.stayId) ? selection.stayId : '';
  const price = product.price;
  const amount = Number.isSafeInteger(price?.amount) && price.amount >= 0
    ? new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN', { style: 'currency', currency: 'KRW' }).format(price.amount)
    : null;
  return <aside className="pd-config private-tour-config" id="product-config">
    <p className="pd-price-label">{product.illustrative ? tr('예시 가격', 'Giá minh họa')
      : price?.mode === 'starting' ? tr('최저가', 'Giá từ') : tr('카탈로그 가격', 'Giá danh mục')}</p>
    <div className="pd-main-price"><strong>{amount ?? tr('별도 견적', 'Yêu cầu báo giá')}</strong>
      {amount && <small> / {formatPriceBasis(price, locale)}</small>}
    </div>
    <h2>{tr('맞춤 여행 구성', 'Cấu hình chuyến đi')}</h2>
    {packages.length > 0 && <label>{labels.packages[locale]}
      <select value={active?.id ?? ''} onChange={event => onSelection('packageId', event.target.value)}>
        {packages.map(item => <option key={item.id} value={item.id}>{localized(item.name ?? packageLabels[item.kind], locale)}</option>)}
      </select>
    </label>}
    <label>{tr('출발일', 'Ngày khởi hành')}
      <input type="date" value={selection.requestedDate} onChange={event => onSelection('requestedDate', event.target.value)} />
    </label>
    <div className="pd-fields">
      <label>{tr('성인', 'Người lớn')}<input type="number" min="1" step="1" value={selection.adults ?? '1'}
        onChange={event => onSelection('adults', event.target.value)} /></label>
      <label>{tr('아동', 'Trẻ em')}<input type="number" min="0" step="1" value={selection.children ?? '0'}
        onChange={event => onSelection('children', event.target.value)} /></label>
    </div>
    {stays.length > 0 && <label>{tr('숙소 등급', 'Hạng lưu trú')}
      <select value={stay} onChange={event => onSelection('stayId', event.target.value)}>
        <option value="">{tr('선택', 'Chọn hạng')}</option>
        {stays.map(item => <option value={item.id} key={item.id}>{localized(item.name, locale)}</option>)}
      </select>
    </label>}
    <label>{tr('특별 요청', 'Yêu cầu riêng')}
      <textarea value={selection.notes ?? ''} rows="3" maxLength={500} onChange={event => onSelection('notes', event.target.value)} />
    </label>
    <div className="pd-cost"><strong>{tr('예상 총액', 'Tổng chi phí dự kiến')}</strong>
      <p>{tr('별도 견적', 'Yêu cầu báo giá')}</p></div>
    {product.illustrative && <button type="button" className="pd-primary" onClick={() => action('quote')}>
      {tr('상담 절차 미리보기', 'Xem trước luồng tư vấn')}</button>}
    <p className="private-tour-action-note">{tr('여행 일정 저장 및 견적 접수는 현재 제공되지 않습니다.',
      'Hiện chưa hỗ trợ lưu vào chuyến đi hoặc gửi yêu cầu báo giá tại đây.')}</p>
  </aside>;
}

export default function getPrivateTourExperience(product) {
  if (product?.categoryId !== 'private-tours') return undefined;
  const tour = product.privateTour;
  const candidates = [
    ['packages', TourPackages, tour?.packages?.length],
    ['itinerary', TourItinerary, true],
    ['services', TourServices, tour?.services || tour?.packages?.some(item => item.services)],
    ['inclusions', TourInclusions, ['included', 'excluded', 'surcharge'].some(kind =>
      contentOf(product, kind).length || tour?.packages?.some(item => item[kind]?.length))],
    ['policies', TourPolicies, contentOf(product, 'policy').length || contentOf(product, 'faq').length],
    ['reviews', TourReviews, true],
    ['journal', PrivateTourTravelJournal, publishedJournal(product).length],
    ['consultation', TourConsultation, true],
  ];
  return {
    ConfigurationPanel,
    sections: candidates.filter(([, , visible]) => visible)
      .map(([id, Content]) => ({ id: 'private-tour-' + id, label: labels[id], Content })),
  };
}
