import { ArrowRight, Check, ChevronDown, Info, Minus, Plus, ShieldCheck, Sparkles, X } from 'lucide-react';
import {
  CompassTourIcon,
  CulinaryClocheIcon,
  LocalGuideMapIcon,
  PrivateVehicleIcon,
  ResortVillaIcon,
} from '../../../../components/common/SignatureIcons';
import PrivateTourTravelJournal from './PrivateTourTravelJournal';
import {
  categorySectionCopy,
  contentOf,
  enrichPrivateTourPreview,
  labels,
  localized,
  publishedJournal,
  selectedPackage,
  verifiedReviews,
} from './privateTourPresentation';
import { SafeRichTextOverview } from '../SafeRichTextOverview';
import './PrivateTourExperience.css';

const SERVICE_META = [
  { key: 'accommodation', Icon: ResortVillaIcon, label: { ko: '호텔 · 리조트', vi: 'Khách sạn & Resort' } },
  { key: 'transport', Icon: PrivateVehicleIcon, label: { ko: '전용 차량', vi: 'Phương tiện riêng' } },
  { key: 'dining', Icon: CulinaryClocheIcon, label: { ko: '엄선된 미식', vi: 'Ẩm thực tuyển chọn' } },
  { key: 'guide', Icon: LocalGuideMapIcon, label: { ko: '전담 가이드', vi: 'Hướng dẫn viên' } },
];

const PACKAGE_LABELS = {
  full: { ko: '풀 패키지', vi: 'Full Package' },
  land: { ko: '랜드 투어', vi: 'Land Tour' },
};

const SIGNATURE_PILLARS = [
  { Icon: CompassTourIcon, ko: '100% 프라이빗 단독 투어', vi: '100% Tour riêng không ghép đoàn' },
  { Icon: PrivateVehicleIcon, ko: '전용 차량 · 전담 기사', vi: 'Xe riêng & tài xế chuyên biệt' },
  { Icon: ResortVillaIcon, ko: '엄선된 5성급 숙소 옵션', vi: 'Tùy chọn resort 5 sao tuyển chọn' },
  { Icon: LocalGuideMapIcon, ko: '한국어 로컬 전담 케어', vi: 'Hướng dẫn viên tiếng Hàn tận tâm' },
];

function TourOverview({ product, locale }) {
  const highlights = contentOf(product, 'highlight');
  return (
    <div className="pt-overview">
      <SafeRichTextOverview
        text={product.overview?.[locale] || product.summary?.[locale]}
        className="pt-lead"
      />
      <div className="pt-pillars">
        {SIGNATURE_PILLARS.map(({ Icon, ko, vi }, idx) => (
          <div className="pt-pillar" key={idx}>
            <div className="pt-pillar-icon"><Icon size={40} /></div>
            <span>{locale === 'ko' ? ko : vi}</span>
          </div>
        ))}
      </div>
      {highlights.length > 0 && (
        <ul className="pt-highlights">
          {highlights.map(item => (
            <li key={item.id}>
              <Check size={16} className="pt-check-icon" aria-hidden="true" />
              <span>{localized(item.body, locale)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TourPackages({ product, locale, selection, onSelection }) {
  const active = selectedPackage(product, selection);
  return (
    <div className="pt-packages" role="group" aria-label={labels.packages[locale]}>
      {product.privateTour.packages.map(item => {
        const isSelected = active?.id === item.id;
        return (
          <button
            type="button"
            key={item.id}
            className={`pt-package-card${isSelected ? ' is-selected' : ''}`}
            aria-pressed={isSelected}
            onClick={() => onSelection('packageId', item.id)}
          >
            <div className="pt-package-top">
              <span className="pt-package-badge">{item.badge || (item.kind === 'full' ? 'FULL PACKAGE' : 'LAND TOUR')}</span>
              <span className="pt-package-check" aria-hidden="true">{isSelected && <Check size={15} />}</span>
            </div>
            <strong>{localized(item.name ?? PACKAGE_LABELS[item.kind], locale)}</strong>
            {item.summary && <p>{localized(item.summary, locale)}</p>}
          </button>
        );
      })}
    </div>
  );
}

function TourItinerary({ product, locale, selection }) {
  const structured = selectedPackage(product, selection)?.itinerary ?? product.privateTour?.itinerary ?? [];
  const fallbackSections = contentOf(product, 'section');
  const itinerary = structured.length > 0 ? structured : fallbackSections.map((sec, idx) => ({
    id: sec.id,
    day: idx + 1,
    title: sec.heading,
    activities: [{ id: `${sec.id}-body`, text: sec.body }],
  }));
  const daily = product.privateTour?.kind === 'daily' || product.categoryId !== 'private-tours' || ['day', 'half-day'].includes(product.serviceFormat);
  if (!itinerary.length) {
    return <p className="pt-muted-copy">{locale === 'ko' ? '상세 구성은 상담 시 안내해 드립니다.' : 'Chi tiết lịch trình và dịch vụ sẽ được trao đổi khi tư vấn.'}</p>;
  }
  return (
    <div className="pt-itinerary">
      {itinerary.map((entry, index) => (
        <details key={entry.id} className="pt-day-card" open={index === 0}>
          <summary className="pt-day-summary">
            <span className="pt-day-badge">
              {daily ? `STEP ${String(entry.day ?? index + 1).padStart(2, '0')}`
                : `DAY ${String(entry.day ?? index + 1).padStart(2, '0')}`}
            </span>
            <strong className="pt-day-title">{localized(entry.title, locale)}</strong>
            <ChevronDown size={19} className="pt-day-chevron" aria-hidden="true" />
          </summary>
          <div className="pt-day-body">
            {entry.image?.url && (
              <div className="pt-day-photo">
                <img src={entry.image.url} alt={localized(entry.image.alt, locale)} loading="lazy" />
              </div>
            )}
            {entry.activities?.length > 0 && (
              <ul className="pt-day-timeline">
                {entry.activities.map(activity => (
                  <li key={activity.id}>{localized(activity.text, locale)}</li>
                ))}
              </ul>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}

function TourServices({ product, locale, selection }) {
  const services = selectedPackage(product, selection)?.services ?? product.privateTour?.services ?? {};
  const visible = SERVICE_META.filter(({ key }) => services[key]?.[locale]);
  return (
    <div className="pt-services-grid">
      {visible.map(({ key, Icon, label }) => (
        <article className="pt-service-card" key={key}>
          <div className="pt-service-icon"><Icon size={44} /></div>
          <div className="pt-service-copy">
            <h3>{label[locale]}</h3>
            <p>{services[key][locale]}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function TourInclusions({ product, locale, selection }) {
  const active = selectedPackage(product, selection);
  const groups = [
    { kind: 'included', title: locale === 'ko' ? '포함 사항' : 'Dịch vụ bao gồm', tone: 'inc', Icon: Check },
    { kind: 'excluded', title: locale === 'ko' ? '불포함 사항' : 'Không bao gồm', tone: 'exc', Icon: X },
    { kind: 'surcharge', title: locale === 'ko' ? '추가 요금 안내' : 'Phụ thu (nếu có)', tone: 'sur', Icon: Info },
  ];
  return (
    <div className="pt-inclusions-grid">
      {groups.map(({ kind, title, tone, Icon }) => {
        const entries = active?.[kind]?.length ? active[kind] : contentOf(product, kind);
        if (!entries.length) return null;
        return (
          <div className={`pt-inclusion-col is-${tone}`} key={kind}>
            <h3><Icon size={16} aria-hidden="true" /><span>{title}</span></h3>
            <ul>
              {entries.map(entry => <li key={entry.id}>{localized(entry.body, locale)}</li>)}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function TourPolicies({ product, locale }) {
  const items = ['policy', 'faq'].flatMap(kind => contentOf(product, kind));
  return (
    <div className="pt-accordion">
      {items.map(entry => (
        <details key={entry.id} className="pt-accordion-item">
          <summary>
            <strong>{localized(entry.heading, locale)}</strong>
            <ChevronDown size={18} className="pt-day-chevron" aria-hidden="true" />
          </summary>
          <p>{localized(entry.body, locale)}</p>
        </details>
      ))}
    </div>
  );
}

function TourReviews({ product, locale }) {
  const reviews = verifiedReviews(product);
  if (!reviews.length) return null;
  return (
    <div className="pt-reviews-grid">
      {reviews.map(review => (
        <blockquote key={review.id} className="pt-review-card">
          <p>{localized(review.body, locale)}</p>
          {review.displayName && <footer>— {review.displayName}</footer>}
        </blockquote>
      ))}
    </div>
  );
}

function TourConsultation({ locale, action }) {
  return (
    <div className="pt-final-cta">
      <div className="pt-final-cta-copy">
        <span className="pt-final-eyebrow"><Sparkles size={14} aria-hidden="true" /> SUPER EZ PRIVATE CONCIERGE</span>
        <h2>{locale === 'ko' ? '우리 일행만의 일정으로 맞춤 설계해 드립니다' : 'Thiết kế lịch trình riêng theo đúng nhịp điệu chuyến đi của bạn'}</h2>
        <p>{locale === 'ko'
          ? '출발일, 인원, 선호 숙소 등급만 알려주시면 전담 플래너가 1:1 맞춤 견적을 제안해 드립니다.'
          : 'Chỉ cần chọn ngày khởi hành, số lượng khách và hạng lưu trú mong muốn — chuyên viên sẽ tư vấn phương án tối ưu.'}</p>
      </div>
      <div className="pt-final-cta-actions">
        <a className="pt-final-btn" href="#product-config">
          <span>{locale === 'ko' ? '일정 구성하기' : 'Tùy chỉnh lịch trình'}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </a>
        {action && (
          <button type="button" className="pt-final-btn-ghost" onClick={() => action('quote')}>
            {locale === 'ko' ? '맞춤 상담 미리보기' : 'Xem trước luồng tư vấn'}
          </button>
        )}
      </div>
    </div>
  );
}

function ConfigurationPanel({ product, locale, tr, formatPriceBasis, selection, onSelection, action }) {
  const catCopy = categorySectionCopy[product.categoryId] ?? categorySectionCopy['private-tours'];
  const packages = product.privateTour?.packages ?? [];
  const active = selectedPackage(product, selection);
  const stays = active?.accommodationTiers ?? [];
  const stay = stays.some(item => item.id === selection.stayId) ? selection.stayId : (stays[0]?.id ?? '');
  const adults = Math.max(1, Number.parseInt(selection.adults ?? '2', 10) || 2);
  const children = Math.max(0, Number.parseInt(selection.children ?? '0', 10) || 0);
  const price = product.price;
  const amount = Number.isSafeInteger(price?.amount) && price.amount > 0
    ? new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN').format(price.amount)
    : null;
  const currencyPrefix = (price?.currency || 'KRW') === 'KRW' ? '₩' : '';
  const currencySuffix = (price?.currency || 'KRW') === 'KRW' ? '' : ` ${price.currency}`;

  return (
    <aside className="pd-config private-tour-config" id="product-config">
      <div className="pt-config-head">
        <p className="pd-price-label">
          {!amount ? tr('별도 견적', 'Liên hệ báo giá')
            : product.illustrative ? tr('예시 요금', 'Giá minh họa')
              : price?.mode === 'starting' ? tr('최저가', 'Giá từ') : tr('카탈로그 요금', 'Giá danh mục')}
        </p>
        <div className="pd-main-price">
          <strong>{amount ? `${currencyPrefix}${amount}${currencySuffix}` : tr('별도 견적', 'Liên hệ báo giá')}</strong>
          {amount && <small> / {formatPriceBasis(price, locale)}</small>}
        </div>
      </div>

      {packages.length > 0 && (
        <div className="pt-config-block">
          <span className="pt-config-label">{(catCopy.packages ?? labels.packages)[locale]}</span>
          <div className="pt-segmented" role="group" aria-label={(catCopy.packages ?? labels.packages)[locale]}>
            {packages.map(item => (
              <button
                type="button"
                key={item.id}
                className={active?.id === item.id ? 'is-active' : ''}
                aria-pressed={active?.id === item.id}
                onClick={() => onSelection('packageId', item.id)}
              >
                {item.badge || localized(PACKAGE_LABELS[item.kind] ?? item.name, locale)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-config-block">
        <label className="pt-config-label" htmlFor="pt-date-input">{catCopy.dateLabel[locale]}</label>
        <input
          id="pt-date-input"
          type="date"
          className="pt-config-input"
          value={selection.requestedDate}
          onChange={event => onSelection('requestedDate', event.target.value)}
        />
      </div>

      {catCopy.hasCheckout && (
        <div className="pt-config-block">
          <label className="pt-config-label" htmlFor="pt-checkout-input">{tr('체크아웃 날짜', 'Ngày trả phòng')}</label>
          <input
            id="pt-checkout-input"
            type="date"
            className="pt-config-input"
            min={selection.requestedDate || undefined}
            value={selection.checkout ?? ''}
            onChange={event => onSelection('checkout', event.target.value)}
          />
        </div>
      )}

      {catCopy.hasTime && (
        <div className="pt-config-block">
          <label className="pt-config-label" htmlFor="pt-time-input">{tr('희망 시간', 'Khung giờ mong muốn')}</label>
          <input
            id="pt-time-input"
            type="time"
            className="pt-config-input"
            value={selection.time ?? ''}
            onChange={event => onSelection('time', event.target.value)}
          />
        </div>
      )}

      <div className="pt-config-block">
        <span className="pt-config-label">{product.categoryId === 'accommodation' ? tr('투숙 인원', 'Số khách lưu trú') : tr('이용 인원', 'Số lượng khách')}</span>
        <div className="pt-stepper-grid">
          <div className="pt-stepper">
            <span>{tr('성인', 'Người lớn')}</span>
            <div className="pt-stepper-ctrl">
              <button type="button" aria-label={tr('성인 감소', 'Giảm người lớn')} onClick={() => onSelection('adults', String(Math.max(1, adults - 1)))}><Minus size={14} /></button>
              <strong>{adults}</strong>
              <button type="button" aria-label={tr('성인 증가', 'Tăng người lớn')} onClick={() => onSelection('adults', String(adults + 1))}><Plus size={14} /></button>
            </div>
          </div>
          <div className="pt-stepper">
            <span>{tr('아동', 'Trẻ em')}</span>
            <div className="pt-stepper-ctrl">
              <button type="button" aria-label={tr('아동 감소', 'Giảm trẻ em')} onClick={() => onSelection('children', String(Math.max(0, children - 1)))}><Minus size={14} /></button>
              <strong>{children}</strong>
              <button type="button" aria-label={tr('아동 증가', 'Tăng trẻ em')} onClick={() => onSelection('children', String(children + 1))}><Plus size={14} /></button>
            </div>
          </div>
        </div>
      </div>

      {stays.length > 0 && (
        <div className="pt-config-block">
          <span className="pt-config-label">{tr('세부 옵션', 'Tùy chọn chi tiết')}</span>
          <div className="pt-tier-pills">
            {stays.map(item => (
              <button
                type="button"
                key={item.id}
                className={stay === item.id ? 'is-active' : ''}
                aria-pressed={stay === item.id}
                onClick={() => onSelection('stayId', item.id)}
              >
                {localized(item.name, locale)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-config-summary">
        <div className="pt-config-summary-row">
          <span>{tr('예상 견적 안내', 'Chi phí dự kiến')}</span>
          <strong>{tr('1:1 맞춤 견적', 'Báo giá riêng')}</strong>
        </div>
        <p>{tr('출발 시즌 · 인원 · 옵션 구성에 맞춰 정확한 원화(KRW) 견적을 안내해 드립니다.', 'Báo giá KRW chính xác theo mùa khởi hành, số khách và tùy chọn thực tế.')}</p>
      </div>

      <button type="button" className="pd-primary pt-cta-primary" onClick={() => action('quote')}>
        <span>{product.illustrative ? tr('맞춤 상담 미리보기', 'Xem trước tư vấn & báo giá') : tr('맞춤 견적 문의', 'Yêu cầu tư vấn & báo giá')}</span>
        <ArrowRight size={17} aria-hidden="true" />
      </button>
      <button type="button" className="pd-secondary pt-cta-secondary" onClick={() => action('trip')}>
        {tr('내 여행에 담기', 'Lưu vào hành trình')}
      </button>

      <p className="pt-trust-note">
        <ShieldCheck size={15} aria-hidden="true" />
        <span>{tr('실시간 결제가 진행되지 않으며, 전담 플래너 확인 후 확정됩니다.', 'Không thu phí trực tuyến; dịch vụ chỉ xác nhận sau khi tư vấn 1:1.')}</span>
      </p>
    </aside>
  );
}

export default function getPrivateTourExperience(rawProduct) {
  if (!rawProduct) return undefined;
  const product = enrichPrivateTourPreview(rawProduct);
  const catCopy = categorySectionCopy[product.categoryId] ?? categorySectionCopy['private-tours'];
  const tour = product.privateTour;
  const hasReviews = verifiedReviews(product).length > 0;
  const hasItinerary = Boolean(tour?.itinerary?.length || tour?.packages?.some(item => item.itinerary?.length) || contentOf(product, 'section').length);
  const candidates = [
    { id: 'overview', label: catCopy.overview ?? labels.overview, Content: TourOverview, visible: true },
    { id: 'packages', label: catCopy.packages ?? labels.packages, Content: TourPackages, visible: Boolean(tour?.packages?.length) },
    { id: 'itinerary', label: catCopy.itinerary ?? labels.itinerary, Content: TourItinerary, visible: hasItinerary },
    { id: 'services', label: catCopy.services ?? labels.services, Content: TourServices, visible: Boolean(tour?.services || tour?.packages?.some(item => item.services)) },
    {
      id: 'inclusions',
      label: labels.inclusions,
      Content: TourInclusions,
      visible: ['included', 'excluded', 'surcharge'].some(kind => contentOf(product, kind).length || tour?.packages?.some(item => item[kind]?.length)),
    },
    { id: 'policies', label: labels.policies, Content: TourPolicies, visible: Boolean(contentOf(product, 'policy').length || contentOf(product, 'faq').length) },
    { id: 'reviews', label: labels.reviews, Content: TourReviews, visible: hasReviews },
    { id: 'journal', label: labels.journal, Content: PrivateTourTravelJournal, visible: publishedJournal(product).length > 0 },
    { id: 'consultation', label: labels.consultation, Content: TourConsultation, visible: true, hideHeading: true },
  ];

  return {
    product,
    fullWidthGallery: true,
    replaceDefaultContent: true,
    ConfigurationPanel,
    sections: candidates
      .filter(item => item.visible)
      .map(({ id, label, Content, hideHeading }) => ({
        id: 'pdp-' + id,
        label,
        Content,
        hideHeading,
      })),
  };
}
