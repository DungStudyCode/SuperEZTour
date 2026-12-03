import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import ProductMediaGallery, { DemoDialog } from './ProductMediaGallery';
import { categoryDetail, fields } from './productDetailPresentation';
import './ProductDetailFoundation.css';
import { SafeRichTextOverview } from './SafeRichTextOverview';

const amountText = (amount, locale, currency) => `${new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN').format(amount)} ${currency}`;

function ConfigurationPanel({ product, tr, locale, selection, onSelection, action, extraFields, formatPriceBasis }) {
  const { price, categoryId } = product;
  const quantityLabel = categoryId === 'accommodation' ? fields.rooms[locale]
    : price.unit === 'ticket' ? tr('입장권 수', 'Số vé') : price.unit === 'vehicle-trip' || price.unit === 'vehicle-day'
      ? tr('차량 수', 'Số xe') : tr('수량', 'Số lượng');
  const caption = product.illustrative ? tr('예시 가격','Giá minh họa') : price.mode === 'starting'
    ? tr('최저가','Giá từ') : tr('가격','Giá cố định');
  const hasVerifiedPrice = Number.isSafeInteger(price.amount) && price.amount > 0;
  return <aside className="pd-config" id="product-config">
    <p className="pd-price-label">{!hasVerifiedPrice ? tr('별도 견적','Yêu cầu báo giá') : caption}</p>
    {hasVerifiedPrice && <div className="pd-main-price"><strong>{amountText(price.amount, locale, price.currency)}</strong><small> / {formatPriceBasis(price, locale)}</small></div>}
    <h2>{tr('일정 및 옵션 선택','Chọn lịch và tùy chọn')}</h2>
    <div className="pd-fields">
      <label>{categoryId === 'accommodation' ? tr('체크인','Ngày nhận phòng') : tr('이용 날짜','Ngày sử dụng')}
        <input type="date" value={selection.requestedDate} onChange={e => onSelection('requestedDate',e.target.value)} /></label>
      <label>{quantityLabel}<input type="number" min="1" value={selection.quantity} onChange={e => onSelection('quantity',e.target.value)} /></label>
      {extraFields.map(key => <label key={key}>{fields[key][locale]}
        <input type={key === 'time' ? 'time' : key === 'checkout' ? 'date' : key === 'guests' ? 'number' : 'text'}
          min={key === 'guests' ? 1 : key === 'checkout' ? selection.requestedDate : undefined}
          value={selection[key] ?? ''} onChange={e => onSelection(key,e.target.value)} /></label>)}
    </div>
    <div className="pd-cost"><p>{tr('카탈로그 가격입니다. 옵션과 총액 계산은 준비 중입니다.','Giá lấy từ Catalog. Tùy chọn và tính tổng đang chuẩn bị.')}</p></div>
    <button type="button" className="pd-primary" onClick={() => action('trip')}>{tr('여행에 추가','Thêm vào chuyến đi')}</button>
    <button type="button" className="pd-secondary" onClick={() => action('quote')}>{tr('견적 요청','Yêu cầu báo giá')}</button>
  </aside>;
}

function CategoryContent({ product, layout, tr, locale }) {
  const blocks = kind => product.content?.filter(item => item.kind === kind) ?? [];
  const editorial = blocks('section');
  const policies = [...blocks('policy'), ...blocks('faq')];
  return <>
    <section className="pd-section" id="product-overview">
      <h2>{tr('상품 소개','Tổng quan')}</h2>
      <SafeRichTextOverview text={product.overview?.[locale] || product.summary[locale]} />
      {!!blocks('highlight').length && <ul>{blocks('highlight').map(item => <li key={item.id}>{item.body[locale]}</li>)}</ul>}
    </section>
    {(editorial.length > 0 || blocks('included').length > 0 || blocks('excluded').length > 0) && <section className="pd-section" id="product-content">
      <h2>{layout?.heading[locale] ?? tr('상품 구성','Nội dung dịch vụ')}</h2>
      {editorial.map(item => <details key={item.id}><summary>{item.heading[locale]}</summary><p>{item.body[locale]}</p></details>)}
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

function RelatedProducts({ related, tr, locale, listSearch, Image, relatedPath, relatedStatus }) {
  if (!related.loading && !related.error && !related.data?.items.length) return null;
  return <section className="pd-section pd-related" id="product-related">
    <h2>{tr('관련 상품','Sản phẩm liên quan')}</h2>
    {relatedStatus}
    {!!related.data?.items.length && <ul>{related.data.items.map(item => (
      <li key={item.id}><Link to={relatedPath(item.slug)} state={{ listSearch }}>
        <Image url={item.cover?.url} alt={item.cover?.alt?.[locale]} /><strong>{item.name[locale]}</strong>
      </Link></li>
    ))}</ul>}
  </section>;
}
export default function ProductDetailFoundation({
  product, tr, locale, returnTo, listSearch, categoryName, place, related, relatedPath,
  relatedStatus, Image, resolveMedia, formatPriceBasis, experience,
}) {
  const config = categoryDetail[product.categoryId];
  const [selection, setSelection] = useState({ quantity: '1', requestedDate: '' });
  const [actionType, setActionType] = useState(null);
  const notice = useRef(null);
  useLayoutEffect(() => { if (actionType && !notice.current.open) notice.current.showModal(); }, [actionType]);
  const onSelection = (key, value) => setSelection(previous => ({ ...previous, [key]: value }));
  const activeProduct = experience?.product ?? product;
  const Panel = experience?.ConfigurationPanel ?? ConfigurationPanel;
  const extraSections = experience?.sections ?? [];
  const replaceDefault = Boolean(experience?.replaceDefaultContent);
  const fullWidthGallery = Boolean(experience?.fullWidthGallery);
  const kinds = new Set((activeProduct.content ?? []).map(item => item.kind));
  const sections = replaceDefault
    ? [
      ...extraSections.map(({ id, label }) => [id, label[locale]]),
      ...(related.data?.items.length ? [['product-related', tr('관련 상품', 'Sản phẩm liên quan')]] : []),
    ]
    : [
      ['product-overview', tr('소개', 'Tổng quan')],
      ...(kinds.has('section') || kinds.has('included') || kinds.has('excluded') ? [['product-content', config?.heading[locale] ?? tr('상품 구성', 'Nội dung dịch vụ')]] : []),
      ...(kinds.has('policy') || kinds.has('faq') ? [['product-policies', tr('유의사항 및 FAQ', 'Chính sách & FAQ')]] : []),
      ...extraSections.map(({ id, label }) => [id, label[locale]]),
      ...(related.data?.items.length ? [['product-related', tr('관련 상품', 'Liên quan')]] : []),
    ];
  const galleryEl = <ProductMediaGallery product={activeProduct} tr={tr} locale={locale} Image={Image} resolveMedia={resolveMedia} />;
  const navEl = <nav className="pd-section-links" aria-label={tr('상품 정보', 'Thông tin sản phẩm')}>
    {sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
  </nav>;
  return <>
    <main className={`market pd${fullWidthGallery ? ' pd-signature-editorial' : ''}`}>
      <div className="market-wrap">
        <nav className="market-breadcrumb" aria-label={tr('현재 위치', 'Đường dẫn')}>
          <Link to="/">{tr('홈', 'Trang chủ')}</Link><span aria-hidden="true">/</span><Link to={returnTo}>Marketplace</Link><span aria-hidden="true">/</span><span aria-current="page">{categoryName ?? activeProduct.categoryId}</span>
        </nav>
        <div className="pd-heading">
          <p className="market-demo">{activeProduct.illustrative ? tr('예시 상품 · 판매 준비 중', 'Sản phẩm minh họa · Chưa mở bán') : activeProduct.salesStatus === 'paused' || activeProduct.salesStatus === 'closed' ? tr('판매 일시 중단', 'Tạm ngừng bán') : activeProduct.salesStatus === 'inquiry' ? tr('문의 가능', 'Có thể gửi yêu cầu') : tr('판매 공개', 'Đã mở bán')}</p>
          <h1>{activeProduct.name[locale]}</h1>
          <p className="market-place"><MapPin size={16} aria-hidden="true" />{place}<span>·</span>{categoryName ?? activeProduct.categoryId}</p>
          <p>{activeProduct.summary[locale]}</p>
        </div>
        {fullWidthGallery && <>
          {galleryEl}
          {navEl}
        </>}
        <div className="pd-layout">
          <div className="pd-main">
            {!fullWidthGallery && <>
              {galleryEl}
              {navEl}
            </>}
            {!replaceDefault && <CategoryContent product={activeProduct} layout={config} tr={tr} locale={locale} />}
            {extraSections.map(({ id, label, Content, hideHeading }) => <section className="pd-section" key={id} id={id}>
              {!hideHeading && <h2>{label[locale]}</h2>}
              <Content product={activeProduct} locale={locale} selection={selection} onSelection={onSelection} action={setActionType} />
            </section>)}
          </div>
          <Panel product={activeProduct} extraFields={config?.fields ?? []} tr={tr} locale={locale} formatPriceBasis={formatPriceBasis}
            selection={selection} onSelection={onSelection} action={setActionType} />
        </div>
        <RelatedProducts related={related} tr={tr} locale={locale} listSearch={listSearch} Image={Image}
          relatedPath={relatedPath} relatedStatus={relatedStatus} />
        <Link className="pd-back" to={returnTo}><ArrowLeft size={17} /> {tr('상품 목록으로', 'Quay lại Marketplace')}</Link>
      </div>
      <div className="pd-mobile-bar">
        <span>{product.price.amount === null ? tr('별도 견적','Yêu cầu báo giá')
          : amountText(product.price.amount, locale, product.price.currency)}{product.price.amount !== null && product.illustrative ? tr(' · 예시',' · Minh họa') : ''}</span>
        <a className="pd-primary" href="#product-config">{tr('옵션 선택', 'Chọn cấu hình')}</a>
      </div>
    </main>
    <DemoDialog dialogRef={notice} onClose={() => setActionType(null)} label={actionType === 'trip' ? tr('여행에 추가', 'Thêm vào chuyến đi') : tr('견적 요청', 'Yêu cầu báo giá')}
      closeLabel={tr('닫기', 'Đóng')}>
      <p>{actionType === 'trip'
        ? tr('이 예시 상품은 실제 여행 일정에 저장되지 않습니다.', 'Sản phẩm minh họa này chưa thể lưu vào chuyến đi.')
        : tr('이 화면은 견적 요청 흐름의 예시입니다. 입력 내용이 전송되지 않습니다.', 'Đây là minh họa luồng báo giá. Dữ liệu đã chọn không được gửi đi.')}</p>
    </DemoDialog>
  </>;
}
