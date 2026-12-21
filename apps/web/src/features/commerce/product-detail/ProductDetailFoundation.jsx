import {useConsultation} from '../../../context/ConsultationContext';
import {displayCurrency,estimateContext} from '../displayCurrency';
import {checkProduct,createItem,refreshItem} from '../../my-trip/catalog';
import {saveItemToActiveTrip} from '../../my-trip/store';
import {serviceSelection} from './productSelection.js';
import ProductCode from './ProductCode';
import {TimePicker} from '../../../../../../packages/ui/TimePicker';
import {formatCatalogPriceAmount} from '../../../pages/Marketplace/marketplaceData';
import { marketPrice, priceFallback } from '@superez/contracts/marketplace';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';
import {
  HeaderDestinationMapIcon,
  HeaderDurationCalendarIcon,
  HeaderGroupTravelersIcon,
  HeaderJourneyCompassIcon,
} from '../../../components/common/SignatureIcons';
import ProductMediaGallery from './ProductMediaGallery';
import ProductSectionNav from './ProductSectionNav';
import {
  CompleteYourJourney,
  CustomerTravelStories,
  RelatedJourneys,
  extractPublishedStories,
  selectCrossSellProducts,
  selectRelatedProducts,
} from './ProductFinalExperience';
import { categoryDetail, fields } from './productDetailPresentation';
import './ProductDetailFoundation.css';
import { SafeRichTextOverview } from './SafeRichTextOverview';
import SignatureItineraryViewer from './SignatureItineraryViewer';
import TravelStyleLinks from '../TravelStyleLinks';
import PremiumProductCard from '../components/PremiumProductCard';



function formatProductDurationMeta(product, locale) {
  if (!product) return null;
  if (product.serviceFormat === 'flexible') return locale === 'ko' ? '맞춤 일정' : 'Thời lượng theo yêu cầu';
  const mins = Number(product.durationMinutes);
  if (Number.isFinite(mins) && mins > 0) {
    if (product.serviceFormat === 'multi-day' || (mins >= 1440 && mins % 1440 === 0)) {
      const days = Math.max(1, Math.round(mins / 1440));
      if (days >= 2 && Number.isInteger(product.durationNights) && product.durationNights >= 0) {
        return locale === 'ko' ? `${product.durationNights}박 ${days}일` : `${days} ngày ${product.durationNights} đêm`;
      }
      return locale === 'ko' ? `${days}일` : `${days} ngày`;
    }
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    const parts = [];
    if (h > 0) parts.push(locale === 'ko' ? `${h}시간` : `${h} giờ`);
    if (m > 0) parts.push(locale === 'ko' ? `${m}분` : `${m} phút`);
    if (parts.length) return parts.join(' ');
  }
  return null;
}

function formatGuestBoundsMeta(product, locale) {
  const min = product?.minGuests;
  const max = product?.maxGuests;
  if (Number.isInteger(min) && Number.isInteger(max)) {
    return min === max
      ? (locale === 'ko' ? `${min}명` : `${min} khách`)
      : (locale === 'ko' ? `${min}~${max}명` : `${min}–${max} khách`);
  }
  if (Number.isInteger(min)) return locale === 'ko' ? `최소 ${min}명` : `Tối thiểu ${min} khách`;
  if (Number.isInteger(max)) return locale === 'ko' ? `최대 ${max}명` : `Tối đa ${max} khách`;
  return null;
}

const SERVICE_MODE_META = {
  package: { ko: '올인클루시브 패키지', vi: 'Tour trọn gói' },
  'land-tour': { ko: '랜드 투어', vi: 'Land tour' },
  custom: { ko: '맞춤형 서비스', vi: 'Theo yêu cầu' },
};

function ConfigurationPanel({ product, tr, locale, selection, onSelection, action, extraFields, formatPriceBasis }) {
  const { price, categoryId } = product;
  const quantityLabel = categoryId === 'accommodation' ? fields.rooms[locale]
    : price.unit === 'ticket' ? tr('입장권 수', 'Số vé') : price.unit === 'vehicle-trip' || price.unit === 'vehicle-day'
      ? tr('차량 수', 'Số xe') : tr('수량', 'Số lượng');
  const caption = product.illustrative ? tr('예시 가격','Giá minh họa') : price.mode === 'starting'
    ? tr('최저가','Giá từ') : tr('가격','Giá cố định');
  const hasVerifiedPrice = Boolean(marketPrice(product));
  return <aside className="pd-config" id="product-config">
    <p className="pd-price-label">{!hasVerifiedPrice ? priceFallback(product, locale) : caption}</p>
    {hasVerifiedPrice && <div className="pd-main-price"><strong>{formatCatalogPriceAmount(price,locale,product.id)}</strong><small> / {formatPriceBasis(price, locale)}</small></div>}
    <h2>{tr('일정 및 옵션 선택','Chọn lịch và tùy chọn')}</h2>
    <div className="pd-fields">
      <label>{categoryId === 'accommodation' ? tr('체크인','Ngày nhận phòng') : tr('이용 날짜','Ngày sử dụng')}
        <input type="date" value={selection.requestedDate} onChange={e => onSelection('requestedDate',e.target.value)} /></label>
      <label>{quantityLabel}<input type="number" min="1" value={selection.quantity} onChange={e => onSelection('quantity',e.target.value)} /></label>
      {extraFields.map(key => <label key={key}>{fields[key][locale]}
        {key==='time'?<TimePicker locale={locale} value={selection[key]??''} onValueChange={v=>onSelection(key,v)}/>:
        <input type={key === 'checkout' ? 'date' : key === 'guests' ? 'number' : 'text'}
          min={key === 'guests' ? 1 : key === 'checkout' ? selection.requestedDate : undefined}
          value={selection[key] ?? ''} onChange={e => onSelection(key,e.target.value)} />}</label>)}
    </div>
    <div className="pd-cost"><p>{tr('카탈로그 가격입니다. 옵션과 총액 계산은 준비 중입니다.','Giá lấy từ Catalog. Tùy chọn và tính tổng đang chuẩn bị.')}</p></div>
    <button type="button" className="pd-primary" disabled={!action} onClick={() => action('trip')}>{tr('여행에 추가','Thêm vào chuyến đi')}</button>
    <button type="button" className="pd-secondary" disabled={!action} onClick={() => action('quote')}>{tr('견적 요청','Yêu cầu báo giá')}</button>
  </aside>;
}

function CategoryContent({ product, layout, tr, locale }) {
  const blocks = kind => product.content?.filter(item => item.kind === kind) ?? [];
  const editorial = blocks('section');
  const hasItinerary = Boolean(product.itinerary?.length || editorial.length);
  const policies = [...blocks('policy'), ...blocks('faq')];
  return <>
    <section className="pd-section" id="product-overview">
      <h2>{tr('상품 소개','Tổng quan')}</h2>
      <SafeRichTextOverview text={product.overview?.[locale] || product.summary[locale]} />
      {!!blocks('highlight').length && <ul>{blocks('highlight').map(item => <li key={item.id}>{item.body[locale]}</li>)}</ul>}
    </section>
    {(hasItinerary || blocks('included').length > 0 || blocks('excluded').length > 0) && <section className="pd-section" id="product-content">
      {hasItinerary && (
        <SignatureItineraryViewer
          product={product}
          locale={locale}
          heading={layout?.heading?.[locale] ?? tr('상품 구성', 'Nội dung dịch vụ')}
        />
      )}
      {!hasItinerary && <h2>{layout?.heading[locale] ?? tr('상품 구성','Nội dung dịch vụ')}</h2>}
      {['included','excluded'].map((key, index) => blocks(key).length > 0 && <div key={key}>
        <h3>{index ? tr('불포함','Không bao gồm') : tr('포함','Bao gồm')}</h3>
        <ul>{blocks(key).map(item => <li key={item.id}>{item.body[locale]}</li>)}</ul>
      </div>)}
    </section>}
    {!!policies.length && <section className="pd-section" id="product-policies">
      <h2>{tr('정책 및 유의사항','Chính sách và câu hỏi thường gặp')}</h2>
      {policies.map(item => <details key={item.id}><summary>{item.heading[locale]}</summary><p>{item.body[locale]}</p></details>)}
    </section>}
  </>;
}

function RelatedProducts({ related, tr, locale, listSearch, relatedPath, relatedStatus }) {
  if (!related.loading && !related.error && !related.data?.items.length) return null;
  return <section className="pd-section pd-related" id="product-related">
    <h2>{tr('관련 상품','Sản phẩm liên quan')}</h2>
    {relatedStatus}
    {!!related.data?.items.length && <ul>{related.data.items.map((item, idx) => (
      <li key={item.id}>
        <PremiumProductCard
          product={item}
          locale={locale}
          to={relatedPath(item.slug)}
          linkState={{ listSearch }}
          revealIndex={idx}
          enableScrollReveal
        />
      </li>
    ))}</ul>}
  </section>;
}
export default function ProductDetailFoundation({
  product, tr, locale, returnTo, listSearch, categoryName, place, related, destinationCatalog, relatedPath,
  relatedStatus, Image, resolveMedia, formatPriceBasis, experience, preview=false,
}) {
  const config = categoryDetail[product.categoryId];
  const [selection, setSelection] = useState({ quantity: '1', requestedDate: '' });
  const {openNewConsultation}=useConsultation();
  const [result,setResult]=useState('');
  const pending=useRef(false);
  const feedback=result&&<p role="status" className="pd-section">
    {result==='loading'?tr('확인 중…','Đang kiểm tra…'):result==='changed'?tr('상품이 변경되었습니다. 새로고침해 주세요.','Sản phẩm đã thay đổi. Hãy tải lại trang.'):
     result==='error'?tr('선택한 서비스를 확인할 수 없습니다. 다시 시도해 주세요.','Chưa thể xác nhận dịch vụ. Vui lòng thử lại.'):
     <Link to="/my-trip">{result==='saved'?tr('저장되었습니다. 내 여행 보기','Đã lưu. Xem chuyến đi'):tr('이미 담긴 서비스입니다. 내 여행 보기','Đã có dịch vụ này. Xem chuyến đi')}</Link>}
  </p>;
  const [pricingConditions, setPricingConditions] = useState(null);
  const enabled=!preview&&!product.illustrative&&['open','inquiry'].includes(product.salesStatus);
  async function handleAction(action) {
    if(!enabled||pending.current)return;
    pending.current=true;
    setResult('loading');
    try {
      const destinationId=product.destinationIds[0];
      const fresh=await checkProduct(product.slug,product.id,destinationId);
      if(fresh.revision!==product.revision||fresh.categoryId!==product.categoryId){
        setResult('changed');
        return;
      }
      const {configuration,quantity,guests}=serviceSelection(fresh,selection);
      if(action==='quote'){
        const item={...createItem(fresh,destinationId,configuration),quantity};
        const quote=marketPrice(fresh)?await refreshItem(item,undefined,displayCurrency(locale)):{state:'QUOTE_REQUIRED'};
        if(!['VALID','QUOTE_REQUIRED'].includes(quote.state)){setResult('changed');return;}
        const catalogSnapshot={tripId:crypto.randomUUID(),destinationIds:[destinationId],requestKind:'SERVICES',
          items:[{itemId:item.id,productId:fresh.id,categoryId:fresh.categoryId,destinationId,
            configuration:item.configuration,quantity,observedProductRevision:fresh.revision,
            estimate:quote.money?{...quote.money,pricingRevision:quote.pricingRevision,...estimateContext(locale,fresh.id,'')}:null}]};
        const name=fresh.name[locale]||fresh.name.ko||fresh.name.vi;
        const details=[fresh.productCode,name,fresh.productTier&&'EZ '+fresh.productTier,selection.requestedDate,selection.time,
          tr('성인','Người lớn')+' '+guests.adults,tr('어린이','Trẻ em')+' '+guests.children];
        openNewConsultation({source:'direct',destinationId,travelers:String(guests.adults+guests.children),
          catalogProductId:fresh.id,catalogSnapshot,catalogSummary:details.slice(0,3).filter(Boolean).join(' · '),departureDate:selection.requestedDate,
          specialRequests:details.filter(Boolean).join(' · '),tripSnapshot:{destinationId,guests,departureDate:selection.requestedDate}});
        setResult('');
        return;
      }
      const item={...createItem(fresh,destinationId,configuration),quantity};
      const envelope=await saveItemToActiveTrip(item,tr('새 여행','Chuyến đi mới'));
      const trip=envelope.trips.find(x=>x.id===envelope.activeTripId);
      setResult(trip?.items.some(x=>x.id===item.id)?'saved':'duplicate');
    } catch {
      setResult('error');
    } finally { pending.current=false; }
  }
  const onSelection = (key, value) => {setResult('');setSelection(previous => ({ ...previous, [key]: value }));};
  const activeProduct = experience?.product ?? product;
  const Panel = experience?.ConfigurationPanel ?? ConfigurationPanel;
  const extraSections = (experience?.sections ?? []).filter(section =>
    !section.requiresPricingConditions || Boolean(pricingConditions?.[locale]));
  const replaceDefault = Boolean(experience?.replaceDefaultContent);
  const fullWidthGallery = Boolean(experience?.fullWidthGallery);
  const singleColumnLayout = Boolean(experience?.singleColumnLayout);
  const eyebrowBrand = experience?.eyebrowBrand ?? 'SUPER EZ · PRIVATE JOURNEY';
  const kinds = new Set((activeProduct.content ?? []).map(item => item.kind));
  const stories = useMemo(() => extractPublishedStories(activeProduct), [activeProduct]);
  const destinationItems = useMemo(() => destinationCatalog?.data?.items ?? [], [destinationCatalog?.data?.items]);
  const crossSellItems = useMemo(
    () => selectCrossSellProducts(activeProduct, destinationItems),
    [activeProduct, destinationItems],
  );
  const relatedItems = useMemo(
    () => selectRelatedProducts(activeProduct, related?.data?.items ?? [], destinationItems),
    [activeProduct, related?.data?.items, destinationItems],
  );
  const relatedNavTarget = crossSellItems.length > 0
    ? 'pdp-cross-sell'
    : relatedItems.length > 0
      ? 'pdp-related'
      : null;

  const finalNavEntries = [
    ...(stories.length > 0 ? [['pdp-stories', tr('고객 블로그', 'Blog khách hàng')]] : []),
    ...(relatedNavTarget ? [[relatedNavTarget, tr('관련 상품', 'Sản phẩm liên quan')]] : []),
  ];

  const sections = replaceDefault
    ? [
      ...extraSections.map(({ id, label }) => [id, label[locale]]),
      ...finalNavEntries,
    ]
    : [
      ['product-overview', tr('소개', 'Tổng quan')],
      ...(kinds.has('section') || kinds.has('included') || kinds.has('excluded') ? [['product-content', config?.heading[locale] ?? tr('상품 구성', 'Nội dung dịch vụ')]] : []),
      ...(kinds.has('policy') || kinds.has('faq') ? [['product-policies', tr('유의사항 및 FAQ', 'Chính sách & FAQ')]] : []),
      ...extraSections.map(({ id, label }) => [id, label[locale]]),
      ...finalNavEntries,
    ];
  const galleryEl = <ProductMediaGallery product={activeProduct} tr={tr} locale={locale} Image={Image} resolveMedia={resolveMedia} />;
  const navEl = <ProductSectionNav sections={sections} locale={locale} ariaLabel={tr('상품 정보', 'Thông tin sản phẩm')} />;
  const durationMeta = formatProductDurationMeta(activeProduct, locale);
  const guestBoundsMeta = formatGuestBoundsMeta(activeProduct, locale);
  const serviceModeMeta = activeProduct.serviceMode && SERVICE_MODE_META[activeProduct.serviceMode]
    ? SERVICE_MODE_META[activeProduct.serviceMode][locale]
    : null;
  const tourTypeBadgeLabel = serviceModeMeta ?? (categoryName && activeProduct.categoryId !== 'private-tours' ? categoryName : null);
  const hasStyles = Array.isArray(activeProduct.styles) && activeProduct.styles.length > 0;
  const shortSummary = activeProduct.summary?.[locale] ?? '';
  const belowGalleryEl = (hasStyles || shortSummary) ? (
    <div className="pd-below-gallery">
      {hasStyles && (
        <div className="pd-style-pills">
          <TravelStyleLinks codes={activeProduct.styles} locale={locale} category={activeProduct.categoryId} showIcons />
        </div>
      )}
      {shortSummary && <p className="pd-short-summary">{shortSummary}</p>}
    </div>
  ) : null;

  const metaItems = [
    place ? { key: 'place', Icon: HeaderDestinationMapIcon, text: place } : null,
    durationMeta ? { key: 'duration', Icon: HeaderDurationCalendarIcon, text: durationMeta } : null,
    guestBoundsMeta ? { key: 'guests', Icon: HeaderGroupTravelersIcon, text: guestBoundsMeta } : null,
  ].filter(Boolean);

  const renderProductHeader = (extraClass = '') => (
    <header className={`pd-heading pd-lux-head ${extraClass}`.trim()}>
      <div className="pd-eyebrow-row">
        <span className="pd-eyebrow-brand">
          <span className="pd-eyebrow-line" aria-hidden="true" />
          <span>{eyebrowBrand}</span>
        </span>
        {tourTypeBadgeLabel && (
          <span className="pd-eyebrow-type">
            <HeaderJourneyCompassIcon size={28} className="pd-meta-svg" />
            <span>{tourTypeBadgeLabel}</span>
          </span>
        )}
      </div>
      <div className="pd-title-mask">
        <h1>{activeProduct.name[locale]}</h1>
        <ProductCode product={activeProduct} locale={locale} />
      </div>
      {metaItems.length > 0 && (
        <>
          <div className="pd-head-divider" aria-hidden="true" />
          <div className="pd-meta-strip">
            {metaItems.map(({ key, Icon, text }, idx) => (
              <span className="pd-meta-chip" key={key} style={{ '--meta-idx': idx }}>
                <Icon size={30} className="pd-meta-svg" />
                <span className="pd-meta-text">{text}</span>
              </span>
            ))}
          </div>
        </>
      )}
    </header>
  );

  return <>
    <main className={`market pd${fullWidthGallery ? ' pd-signature-editorial' : ''}`}>
      <div className="market-wrap">
        <nav className="market-breadcrumb pd-lux-breadcrumb" aria-label={tr('현재 위치', 'Đường dẫn')}>
          <Link to="/" className="pd-bc-home">
            <Home size={14} aria-hidden="true" />
            <span>{tr('홈', 'Trang chủ')}</span>
          </Link>
          <ChevronRight size={13} className="pd-bc-sep" aria-hidden="true" />
          <Link to={returnTo}>Marketplace</Link>
          <ChevronRight size={13} className="pd-bc-sep" aria-hidden="true" />
          <span aria-current="page">{categoryName ?? activeProduct.categoryId}</span>
        </nav>
        {fullWidthGallery && <>
          {experience?.renderHeader
            ? experience.renderHeader({ product: activeProduct, locale, tr, place, eyebrowBrand,
                saveTrip: enabled ? () => handleAction('save') : undefined, tripFeedback: feedback, savingTrip: result==='loading' })
            : renderProductHeader()}
          {galleryEl}
          {experience?.renderBelowGallery
            ? experience.renderBelowGallery({ product: activeProduct, locale, tr, place })
            : belowGalleryEl}
          {navEl}
        </>}
        <div className={`pd-layout${singleColumnLayout ? ' pd-layout-single' : ''}`}>
          {!fullWidthGallery && renderProductHeader('pd-col-head')}
          {!fullWidthGallery && (
            <div className="pd-col-gallery">
              {galleryEl}
              {belowGalleryEl}
            </div>
          )}
          {!singleColumnLayout && !activeProduct.illustrative && (
            <><Panel key={activeProduct.slug} product={activeProduct} extraFields={config?.fields ?? []} tr={tr} locale={locale} formatPriceBasis={formatPriceBasis}
              selection={selection} onSelection={onSelection} action={enabled?handleAction:undefined} onPricingConditions={setPricingConditions} />{feedback}</>
          )}
          {activeProduct.illustrative && <p className="pd-section">{tr('상품 예시', 'Sản phẩm minh họa')}</p>}
          {activeProduct.demoCoverCredit && <p className="pd-section">
            {tr('사진 출처', 'Nguồn ảnh')}{' · '}
            {activeProduct.demoCoverCredit.sourceUrl
              ? <a href={activeProduct.demoCoverCredit.sourceUrl}>{activeProduct.demoCoverCredit.credit}</a>
              : activeProduct.demoCoverCredit.credit}
            {activeProduct.demoCoverCredit.licenseUrl && <>{' · '}
              <a href={activeProduct.demoCoverCredit.licenseUrl}>{tr('라이선스', 'Giấy phép')}</a>
            </>}
            {activeProduct.demoCoverCredit.changes && <>{' · '}{tr('크기 조정 및 필요시 자르기', 'Điều chỉnh kích thước và cắt ảnh khi cần')}</>}
          </p>}
          <div className="pd-col-details">
            {!fullWidthGallery && navEl}
            {!replaceDefault && <CategoryContent product={activeProduct} layout={config} tr={tr} locale={locale} />}
            {extraSections.map(({ id, label, Content, hideHeading }) => <section className="pd-section" key={id} id={id}>
              {!hideHeading && <h2>{label[locale]}</h2>}
              <Content product={activeProduct} locale={locale} selection={selection} onSelection={onSelection} action={enabled?handleAction:undefined}
                pricingConditions={pricingConditions?.[locale]} />
            </section>)}
          </div>
        </div>
        {(stories.length > 0 || crossSellItems.length > 0 || relatedItems.length > 0) && (
          <div className="pfe-fullwidth-wrap">
            <CustomerTravelStories stories={stories} locale={locale} />
            <CompleteYourJourney
              items={crossSellItems}
              locale={locale}
              listSearch={listSearch}
              relatedPath={relatedPath}
            />
            <RelatedJourneys
              items={relatedItems}
              locale={locale}
              listSearch={listSearch}
              relatedPath={relatedPath}
              relatedStatus={relatedStatus}
            />
          </div>
        )}
        <div className="pd-bottom-bar">
          <Link className="pd-back" to={returnTo}>
            <ArrowLeft size={16} strokeWidth={1.75} className="pd-back-arrow" aria-hidden="true" />
            <span>{tr('상품 목록으로', 'Quay lại Marketplace')}</span>
          </Link>
          <div className="pd-legal-links" aria-label={tr('법적 고지', 'Liên kết pháp lý')}>
            <span>© {new Date().getFullYear()} Super EZ Tour</span>
            <Link to="/#terms">{tr('이용약관', 'Điều khoản sử dụng')}</Link>
            <Link to="/#privacy">{tr('개인정보처리방침', 'Chính sách bảo mật')}</Link>
          </div>
        </div>
      </div>
      {!preview&&!activeProduct.illustrative&&<div className="pd-mobile-bar">
        {product.categoryId === 'private-tours' ? (
          <a className="pd-primary" href="#product-config">{tr('투어 요금 보기', 'Xem giá tour')}</a>
        ) : <>
          <span>{!marketPrice(product) ? priceFallback(product, locale)
            : formatCatalogPriceAmount(product.price,locale,product.id)}</span>
          <a className="pd-primary" href="#product-config">{tr('옵션 선택', 'Chọn cấu hình')}</a>
        </>}
      </div>}
    </main>

  </>;
}
