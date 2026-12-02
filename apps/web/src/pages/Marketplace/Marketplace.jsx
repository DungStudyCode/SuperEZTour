import { useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Header from '../../components/layout/Header/Header';
import Footer from '../../components/layout/Footer/Footer';
import { SignatureProductIcon } from '../../components/common/SignatureIcons';
import { useConsultation } from '../../context/ConsultationContext';
import { useLanguage } from '../../context/LanguageContext';
import { basisLabel, basisKey, basisUnits, categoryKey, destinations, formats, listingQuery, parseBasis, styles } from './marketplaceData';
import { catalogPaths, useCatalog } from './catalogClient';
import { CatalogImage, CatalogState } from './CatalogState';
import { productDetailPath } from './paths';
import './Marketplace.css';

const amounts = [10000, 30000, 50000, 100000, 200000, 500000, 1000000];
const localizedNumber = (value, lang) =>
  new Intl.NumberFormat(lang === 'ko' ? 'ko-KR' : 'vi-VN').format(value);

function iconIdForCategory(id) {
  if (!id) return 'all';
  if (id === 'experiences') return 'local-experiences';
  return id;
}

function rememberList(search) {
  try {
    sessionStorage.setItem('shop02-list-scroll', JSON.stringify({ search, top: window.scrollY }));
  } catch {
    /* URL preserves filter state if storage is unavailable. */
  }
}

function restoreList(search) {
  let top = 0;
  try {
    const saved = JSON.parse(sessionStorage.getItem('shop02-list-scroll'));
    if (saved?.search === search) top = saved.top;
  } catch {
    /* Default to top of list. */
  }
  window.scrollTo({ top, behavior: 'instant' });
}

function FilterGroup({ title, defaultOpen = true, children }) {
  return (
    <details className="market-filter-group" open={defaultOpen}>
      <summary className="market-filter-summary">
        <span>{title}</span>
        <ChevronDown size={16} aria-hidden="true" className="market-filter-chevron" />
      </summary>
      <div className="market-filter-body">{children}</div>
    </details>
  );
}

function ProductCard({ product, locale, text, listSearch, categories }) {
  const category = categories.find(item => item.id === product.categoryId);
  const placeName = product.destinationIds.map(id => destinations.find(item => item.id === id))
    .filter(Boolean).map(item => locale === 'ko' ? item.nameKr : item.nameVi).join(' · ');
  const durationText = product.durationMinutes && product.durationMinutes + ' ' + text('분','phút');
  const highlight = product.summary[locale];
  const price = product.price;

  return (
    <Link
      className="market-card market-card-link"
      to={productDetailPath(product.slug)}
      state={{ listSearch }}
      onClick={() => rememberList(listSearch)}
    >
      <div className="market-card-media">
        <CatalogImage url={product.cover?.url} alt={product.cover?.alt?.[locale]} />
      </div>

      <div className="market-card-content">
        <div className="market-card-meta">
          <span className="market-card-category">{category?.name[locale]}</span>
          <span className="market-card-meta-items">
            {placeName && (
              <span className="market-meta-item">
                <MapPin size={12} aria-hidden="true" />
                {placeName}
              </span>
            )}
            {durationText && (
              <span className="market-meta-item">
                <Clock size={12} aria-hidden="true" />
                {durationText}
              </span>
            )}
          </span>
        </div>

        <h3 className="market-card-title">{product.name[locale]}</h3>

        {highlight && <p className="market-features">{highlight}</p>}

        <div className="market-card-bottom">
          <div className="market-price-block">
            {Number.isSafeInteger(price.amount) && price.amount > 0 ? (
              <>
                <span className="market-price-caption">
                  {product.illustrative ? text('예시 가격', 'Giá minh họa') : price.mode === 'starting' ? text('최저가', 'Giá từ') : text('가격', 'Giá cố định')}
                </span>
                <strong className="market-price-amount">
                  {localizedNumber(price.amount, locale)} <span>{price.currency}</span>
                </strong>
                <small className="market-price-basis">
                  {text('기준:', 'Đơn vị:')} {basisLabel(price, locale)}
                </small>
              </>
            ) : (
              <>
                <span className="market-price-caption">
                  {text('요금 안내', 'Thông tin giá')}
                </span>
                <strong className="market-price-quote">
                  {text('별도 맞춤 견적', 'Yêu cầu báo giá')}
                </strong>
                <small className="market-price-basis">
                  {basisLabel(price, locale)}
                </small>
              </>
            )}
          </div>

          {(product.illustrative || product.salesStatus !== 'open') && <small className="market-price-basis">
            {product.illustrative
              ? text('예시 · 판매 중 아님', 'Minh họa · Chưa mở bán')
              : product.salesStatus === 'paused' || product.salesStatus === 'closed'
              ? text('판매 일시 중단', 'Tạm ngừng bán')
              : product.salesStatus === 'inquiry'
              ? text('문의 가능', 'Có thể gửi yêu cầu')
              : text('판매 준비 중', 'Chưa mở bán')}
          </small>}
          <span className="market-card-cta">
            <span>{text('상세 보기', 'Xem chi tiết')}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function Marketplace() {
  const { isKorean } = useLanguage();
  const { openNewConsultation } = useConsultation();
  const locale = isKorean ? 'ko' : 'vi';
  const text = (ko, vi) => (isKorean ? ko : vi);
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const filtersDialog = useRef(null);
  const searchInput = useRef(null);

  const query = listingQuery(params, locale);
  const categoryRequest = useCatalog(catalogPaths.categories);
  const listing = useCatalog(catalogPaths.products(query));
  const categories = categoryRequest.data?.items ?? [];
  const category = categories.find(item => item.id === query.category);
  const visible = listing.data?.items ?? [];
  const page = Number(query.page);
  const q = params.get('q') ?? '';
  const destination = params.get('destination') ?? '';
  const sort = params.get('sort') ?? '';
  const activeBasis = parseBasis(params.get('basis') ?? '');
  const basis = basisKey(activeBasis);
  const minVal = basis ? params.get('min') ?? '' : '';
  const maxVal = basis ? params.get('max') ?? '' : '';
  const activeFacets = { style: query.style, format: query.format };
  const facets = Object.fromEntries(Object.entries({ style: styles, format: formats }).map(([key, options]) => [
    key, Object.entries(options).map(([value, labels]) => ({ value, label: labels[isKorean ? 0 : 1] })),
  ]));
  const facetNames = { style: text('여행 스타일','Phong cách'), format: text('서비스 형태','Hình thức dịch vụ') };
  const showFeatured = Object.keys(query).every(key => ['page','limit'].includes(key)) && page === 1;
  const featured = useCatalog(showFeatured ? catalogPaths.featured({ placement: 'marketplace', limit: 4 }) : null);
  const retryCatalog = () => {
    for (const request of [categoryRequest, listing, featured]) {
      if (request.error) request.retry();
    }
  };
  const basisMap = new Map(basisUnits.map(unit => [unit, { unit }]));
  for (const item of [...visible, ...(featured.data?.items ?? [])]) {
    if (item.price.unit) basisMap.set(basisKey(item.price), item.price);
  }
  if (basis) basisMap.set(basis, activeBasis);
  const basisOptions = [...basisMap].map(([value, price]) => ({ value, label: basisLabel(price, locale) }));
  const restoreSearch = useRef(location.search);

  useEffect(() => {
    if (listing.data && restoreSearch.current === location.search) {
      restoreList(location.search);
      restoreSearch.current = null;
    }
  }, [listing.data, location.search]);
  useEffect(() => { if (searchInput.current) searchInput.current.value = q; }, [q]);

  function update(changes, resetPage = true) {
    const next = new URLSearchParams(params);
    if (resetPage) next.delete('page');
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (next.toString() !== params.toString()) setParams(next);
  }

  function setCategory(id) {
    const reset = Object.fromEntries(['style','format','duration','tour','stay','stars','amenity','vehicle','seats','service','holes','package','activity'].map(key => [key, '']));
    update({ ...reset, category: id, basis: '', sort: '', min: '', max: '' });
  }

  function resetFilters() {
    setParams(query.category ? { category: categoryKey(query.category) } : {});
  }

  function onSearch(event) {
    event.preventDefault();
    update({ q: new FormData(event.currentTarget).get('q').trim() });
  }

  const any = text('전체', 'Tất cả');
  const amountOptions = amounts.map((value) => ({
    value: String(value),
    label: `${localizedNumber(value, locale)} KRW`,
  }));

  // Active filter chips for visual clarity & one-click removal
  const activeChips = [];
  if (q) {
    activeChips.push({
      id: 'q',
      label: `"${q}"`,
      onRemove: () => update({ q: '' }),
    });
  }
  if (destination) {
    const destObj = destinations.find((d) => d.id === destination);
    if (destObj) {
      activeChips.push({
        id: 'destination',
        label: isKorean ? destObj.nameKr : destObj.nameVi,
        onRemove: () => update({ destination: '' }),
      });
    }
  }
  Object.entries(activeFacets).forEach(([key, val]) => {
    if (!val) return;
    const matched = facets[key]?.find((opt) => opt.value === val);
    if (matched) {
      activeChips.push({
        id: `facet-${key}`,
        label: `${facetNames[key]}: ${matched.label}`,
        onRemove: () => update({ [key]: '' }),
      });
    }
  });
  if (basis) {
    const matchedBasis = basisOptions.find((opt) => opt.value === basis);
    if (matchedBasis) {
      activeChips.push({
        id: 'basis',
        label: `${text('가격 기준', 'Đơn vị')}: ${matchedBasis.label}`,
        onRemove: () => update({ basis: '', min: '', max: '', sort: sort === 'name' ? 'name' : '' }),
      });
    }
  }
  if (minVal) {
    activeChips.push({
      id: 'min',
      label: `${text('최소', 'Từ')} ${localizedNumber(Number(minVal), locale)} KRW`,
      onRemove: () => update({ min: '' }),
    });
  }
  if (maxVal) {
    activeChips.push({
      id: 'max',
      label: `${text('최대', 'Đến')} ${localizedNumber(Number(maxVal), locale)} KRW`,
      onRemove: () => update({ max: '' }),
    });
  }

  const renderFilterGroups = (idPrefix) => (
    <div className="market-filter-stack">
      {/* 1. Destination Radio Group */}
      <FilterGroup title={text('여행지', 'Điểm đến')}>
        <div className="market-choice-list" role="radiogroup" aria-label={text('여행지', 'Điểm đến')}>
          <label className={`market-radio-row ${!destination ? 'is-checked' : ''}`}>
            <input
              type="radio"
              name={`${idPrefix}-destination`}
              checked={!destination}
              onChange={() => update({ destination: '' })}
            />
            <span className="market-radio-dot" aria-hidden="true" />
            <span className="market-choice-text">{any}</span>
            
          </label>
          {destinations.map((item) => {

            const checked = destination === item.id;
            return (
              <label
                key={item.id}
                className={`market-radio-row ${checked ? 'is-checked' : ''}`}
              >
                <input
                  type="radio"
                  name={`${idPrefix}-destination`}
                  checked={checked}
                  onChange={() => update({ destination: item.id })}
                />
                <span className="market-radio-dot" aria-hidden="true" />
                <span className="market-choice-text">
                  {isKorean ? item.nameKr : item.nameVi}
                </span>
                
              </label>
            );
          })}
        </div>
      </FilterGroup>

      {/* 2. Dynamic Category Facet Checkboxes */}
      {Object.entries(facets).map(([key, options]) => {
        const currentVal = activeFacets[key] || '';
        return (
          <FilterGroup key={key} title={facetNames[key]}>
            <div className="market-choice-list">
              {options.map((opt) => {
                const checked = currentVal === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`market-check-row ${checked ? 'is-checked' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => update({ [key]: checked ? '' : opt.value })}
                    />
                    <span className="market-check-box" aria-hidden="true">
                      {checked && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className="market-choice-text">{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </FilterGroup>
        );
      })}

      <p className="market-filter-hint">{text('세부 카테고리 필터는 준비 중입니다.','Bộ lọc chuyên biệt theo ngành hàng chưa có trong Catalog API.')}</p>
      <FilterGroup title={text('가격 비교 및 범위', 'Đơn vị & Khoảng giá')}>
        <div className="market-price-filter">
          <label className="market-select-field">
            <span>{text('가격 기준 단위', 'Đơn vị so sánh giá')}</span>
            <select
              value={basis}
              onChange={(event) =>
                update({ basis: event.target.value, min: '', max: '', sort: '' })
              }
            >
              <option value="">{text('기준 단위 선택', 'Chọn đơn vị tính')}</option>
              {basisOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <p className="market-filter-hint">
            {text(
              '동일한 가격 기준의 상품끼리만 금액 비교 및 가격순 정렬이 적용됩니다.',
              'Chỉ lọc khoảng giá và sắp xếp theo giá giữa các sản phẩm có cùng đơn vị tính.'
            )}
          </p>

          <div className="market-range">
            <label className="market-select-field">
              <span>{text('최소 금액', 'Giá tối thiểu')}</span>
              <select
                value={minVal}
                disabled={!basis}
                onChange={(event) => update({ min: event.target.value })}
              >
                <option value="">{any}</option>
                {amountOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="market-select-field">
              <span>{text('최대 금액', 'Giá tối đa')}</span>
              <select
                value={maxVal}
                disabled={!basis}
                onChange={(event) => update({ max: event.target.value })}
              >
                <option value="">{any}</option>
                {amountOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </FilterGroup>
    </div>
  );

  return (
    <>
      <Header onOpenQuoteModal={openNewConsultation} />
      <main className="market">
        {/* 1. Sky Blue Marketplace Header */}
        <section className="market-hero" aria-labelledby="market-hero-title">
          <div className="market-wrap">
            <nav className="market-breadcrumb" aria-label={text('현재 위치', 'Đường dẫn')}>
              <Link to="/">{text('홈', 'Trang chủ')}</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Marketplace</span>
            </nav>

            <div className="market-hero-center">
              <p className="market-eyebrow" lang="en">
                SUPER EZ TRAVEL SHOP
              </p>
              <h1 id="market-hero-title">
                {text('베트남 맞춤 여행 마켓플레이스', 'Khám Phá Dịch Vụ Du Lịch Việt Nam')}
              </h1>
              <p className="market-hero-desc">
                {text(
                  '프라이빗 투어부터 숙소, 전용 차량, 미식과 현지 체험까지 여정에 필요한 서비스를 한곳에서 살펴보세요.',
                  'Từ tour riêng, lưu trú, xe đưa đón đến ẩm thực và trải nghiệm — lựa chọn dịch vụ phù hợp cho hành trình của bạn.'
                )}
              </p>

              <form className="market-search" role="search" onSubmit={onSearch}>
                <Search size={20} className="market-search-icon" aria-hidden="true" />
                <input
                  ref={searchInput}
                  name="q"
                  type="search"
                  defaultValue={q}
                  maxLength={120}
                  aria-label={text('상품명 검색', 'Tìm theo tên sản phẩm')}
                  placeholder={text(
                    '찾으시는 여행 상품이나 키워드를 입력해 보세요',
                    'Tìm kiếm tour riêng, resort, xe đưa đón, trải nghiệm...'
                  )}
                />
                {q && (
                  <button
                    type="button"
                    className="market-search-clear"
                    onClick={() => update({ q: '' })}
                    aria-label={text('검색어 지우기', 'Xóa từ khóa')}
                  >
                    <X size={16} />
                  </button>
                )}
                <button type="submit" className="market-search-submit">
                  {text('검색', 'Tìm kiếm')}
                </button>
              </form>

              <p className="market-demo">
                {text(
                  '프로토타입 안내 · 표시된 상품 및 요금은 구성 이해를 위한 예시이며 실시간 결제는 제공되지 않습니다.',
                  'Bản mẫu · Sản phẩm và mức giá hiển thị chỉ mang tính minh họa, chưa mở đặt dịch vụ trực tuyến.'
                )}
              </p>
            </div>
          </div>
        </section>

        {/* 2. Signature SVG Category Navigation */}
        <div className="market-categories-band">
          <div className="market-wrap">
            <nav
              className="market-categories"
              aria-label={text('상품 카테고리', 'Danh mục sản phẩm')}
            >
              <button
                type="button"
                className="market-cat-tab"
                aria-pressed={!query.category}
                onClick={() => setCategory('')}
              >
                <span className="market-cat-icon">
                  <SignatureProductIcon id="all" size={42} />
                </span>
                <span className="market-cat-label">{text('전체', 'Tất cả')}</span>
              </button>

              {categories.map((item) => {
                const isActive = query.category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="market-cat-tab"
                    aria-pressed={isActive}
                    onClick={() => setCategory(categoryKey(item.id))}
                  >
                    <span className="market-cat-icon">
                      <SignatureProductIcon id={iconIdForCategory(item.id)} size={42} />
                    </span>
                    <span className="market-cat-label">{item.name[locale]}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* 3 & 4. Filter Sidebar + Premium Product Grid */}
        <div className="market-wrap">
          <CatalogState request={categoryRequest} text={text} onRetry={retryCatalog} />
          <div className="market-layout">
            <aside className="market-sidebar" aria-label={text('검색 필터', 'Bộ lọc')}>
              <div className="market-sidebar-head">
                <h2>{text('상세 필터', 'Bộ lọc')}</h2>
                {activeChips.length > 0 && (
                  <button type="button" className="market-sidebar-reset" onClick={resetFilters}>
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>{text('초기화', 'Xóa lọc')}</span>
                  </button>
                )}
              </div>
              {renderFilterGroups('desktop')}
            </aside>

            <section className="market-results" aria-labelledby="market-results-title">
              <div className="market-results-bar">
                <h2 id="market-results-title" aria-live="polite">
                  {category?.name[locale] ?? text('전체 상품', 'Tất cả sản phẩm')}
                  {listing.data && <span>{text(`${visible.length}개 표시`, `Hiển thị ${visible.length} sản phẩm`)}</span>}
                </h2>

                <div className="market-results-actions">
                  <button
                    type="button"
                    className="market-mobile-filter"
                    onClick={() => filtersDialog.current?.showModal()}
                  >
                    <SlidersHorizontal size={16} aria-hidden="true" />
                    <span>{text('필터', 'Bộ lọc')}</span>
                    {activeChips.length > 0 && (
                      <strong className="market-filter-badge">{activeChips.length}</strong>
                    )}
                  </button>

                  <label className="market-sort">
                    <span>{text('정렬', 'Sắp xếp')}</span>
                    <select
                      value={basis || sort === 'name' ? sort : ''}
                      onChange={(event) => update({ sort: event.target.value })}
                    >
                      <option value="">{text('추천순', 'Đề xuất')}</option>
                      <option value="name">{text('상품명순', 'Tên sản phẩm')}</option>
                      <option value="low" disabled={!basis}>
                        {text('낮은 가격순', 'Giá thấp trước')}
                      </option>
                      <option value="high" disabled={!basis}>
                        {text('높은 가격순', 'Giá cao trước')}
                      </option>
                    </select>
                  </label>
                </div>
              </div>

              {/* Active Filters Bar */}
              {activeChips.length > 0 && (
                <div
                  className="market-active-filters"
                  aria-label={text('적용된 필터', 'Bộ lọc đang áp dụng')}
                >
                  <div className="market-chip-list">
                    {activeChips.map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        className="market-chip"
                        onClick={chip.onRemove}
                      >
                        <span>{chip.label}</span>
                        <X size={13} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  <button type="button" className="market-clear-all" onClick={resetFilters}>
                    {text('필터 전체 해제', 'Xóa tất cả bộ lọc')}
                  </button>
                </div>
              )}

              <CatalogState request={listing} text={text} onRetry={retryCatalog} />
              {listing.data && (visible.length ? (
                <div className="market-grid">{visible.map(item =>
                  <ProductCard key={item.id} product={item} locale={locale} text={text} listSearch={location.search} categories={categories} />)}</div>
              ) : activeChips.length > 0 ? (
                <div className="market-empty">
                  <h3>{text('선택한 조건에 맞는 상품이 없습니다.', 'Không tìm thấy sản phẩm phù hợp với bộ lọc.')}</h3>
                  <button type="button" className="market-reset-btn" onClick={resetFilters}>{text('필터 초기화', 'Xóa bộ lọc')}</button>
                </div>
              ) : query.category ? (
                <div className="market-empty">
                  <h3>{text('이 카테고리에 공개된 상품이 아직 없습니다.', 'Hiện chưa có sản phẩm công khai trong danh mục này.')}</h3>
                  <button type="button" className="market-reset-btn" onClick={() => setCategory('')}>{text('전체 카테고리 보기', 'Xem tất cả danh mục')}</button>
                </div>
              ) : (
                <div className="market-empty">
                  <h3>{text('현재 공개된 상품이 준비 중입니다.', 'Hiện chưa có sản phẩm công khai trong Catalog.')}</h3>
                  <button type="button" className="market-reset-btn" onClick={() => openNewConsultation({ source: 'marketplace' })}>{text('1:1 맞춤 여행 상담', 'Tư vấn hành trình riêng')}</button>
                </div>
              ))}
              {listing.data && (page > 1 || listing.data.hasMore) && <nav className="catalog-pages" aria-label={text('페이지', 'Phân trang')}>
                <button className="market-reset-btn" disabled={page === 1} onClick={() => update({ page: page === 2 ? '' : String(page - 1) }, false)}>{text('이전', 'Trang trước')}</button>
                <span>{page}</span>
                <button className="market-reset-btn" disabled={!listing.data.hasMore} onClick={() => update({ page: String(page + 1) }, false)}>{text('다음', 'Trang sau')}</button>
              </nav>}
            </section>
          </div>
        </div>
        {showFeatured && (featured.loading || featured.error || Boolean(featured.data?.items.length)) && (
          <section className="market-wrap catalog-featured" aria-label={text('추천 상품', 'Sản phẩm nổi bật')}>
            <h2>{text('추천 상품', 'Sản phẩm nổi bật')}</h2>
            <CatalogState request={featured} text={text} onRetry={retryCatalog} />
            {!!featured.data?.items.length && <div className="market-grid">{featured.data.items.map(item =>
              <ProductCard key={item.id} product={item} locale={locale} text={text} listSearch={location.search} categories={categories} />)}</div>}
          </section>
        )}
      </main>

      {/* Mobile Filter Drawer */}
      <dialog
        className="market-dialog market-filter-drawer"
        ref={filtersDialog}
        aria-labelledby="market-filter-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) filtersDialog.current?.close();
        }}
      >
        <div className="market-drawer-inner">
          <div className="market-dialog-heading">
            <h2 id="market-filter-title">{text('상세 필터', 'Bộ lọc tìm kiếm')}</h2>
            <button
              type="button"
              aria-label={text('닫기', 'Đóng')}
              onClick={() => filtersDialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>

          <div className="market-drawer-body" data-lenis-prevent>
            {renderFilterGroups('mobile')}
          </div>

          <div className="market-drawer-footer">
            <button type="button" className="market-drawer-reset" onClick={resetFilters}>
              {text('초기화', 'Xóa lọc')}
            </button>
            <button
              type="button"
              className="market-drawer-apply"
              onClick={() => filtersDialog.current?.close()}
            >
              {text(`${visible.length}개 상품 보기`, `Xem ${visible.length} sản phẩm`)}
            </button>
          </div>
        </div>
      </dialog>

      <Footer onOpenQuoteModal={openNewConsultation} />
    </>
  );
}
