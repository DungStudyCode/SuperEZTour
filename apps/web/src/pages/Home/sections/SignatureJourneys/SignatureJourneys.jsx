import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  AllCategoriesGridIcon,
  CompassTourIcon,
  GolfGreenIcon,
  PrivateVehicleIcon,
  ResortVillaIcon,
  SpaLotusIcon,
} from '../../../../components/common/SignatureIcons';
import { catalogPaths, useCatalog } from '../../../Marketplace/catalogClient';
import { basisLabel, destinations, formats, mediaUrl } from '../../../Marketplace/marketplaceData';
import { marketplaceCategoryPath, marketplaceEnabled, productDetailPath } from '../../../Marketplace/paths';
import './SignatureJourneys.css';

const TRAVEL_STYLES = [
  {
    id: 'all',
    apiStyle: null,
    Icon: AllCategoriesGridIcon,
    ko: '전체',
    vi: 'Tất cả',
    subKo: '',
    subVi: '',
  },
  {
    id: 'luxury',
    apiStyle: 'luxury',
    catalogStyles: ['luxury'],
    Icon: ResortVillaIcon,
    ko: 'Luxury',
    vi: 'Luxury',
    subKo: '럭셔리 휴양',
    subVi: 'Nghỉ dưỡng cao cấp',
  },
  {
    id: 'family',
    apiStyle: 'family',
    catalogStyles: ['family'],
    Icon: PrivateVehicleIcon,
    ko: 'Family',
    vi: 'Family',
    subKo: '가족 프라이빗',
    subVi: 'Du lịch gia đình',
  },
  {
    id: 'golf',
    apiStyle: 'outdoor',
    catalogStyles: ['golf', 'outdoor'],
    requireMultiDay: true,
    Icon: GolfGreenIcon,
    ko: 'Golf',
    vi: 'Golf',
    subKo: '프리미엄 골프',
    subVi: 'Hành trình Golf',
  },
  {
    id: 'honeymoon',
    apiStyle: 'couple',
    catalogStyles: ['couple', 'wellness'],
    Icon: SpaLotusIcon,
    ko: 'Honeymoon',
    vi: 'Honeymoon',
    subKo: '로맨틱 허니문',
    subVi: 'Kỳ nghỉ lãng mạn',
  },
  {
    id: 'discovery',
    apiStyle: 'culture',
    catalogStyles: ['culture', 'food'],
    Icon: CompassTourIcon,
    ko: 'Discovery',
    vi: 'Discovery',
    subKo: '로컬 디스커버리',
    subVi: 'Khám phá',
  },
];

function formatDuration(item, locale) {
  if (item.durationLabel?.[locale]) return item.durationLabel[locale];
  if (Number.isFinite(item.durationMinutes) && item.durationMinutes > 0) {
    const hours = Math.round(item.durationMinutes / 60);
    if (hours >= 24) {
      const days = Math.max(1, Math.round(hours / 24));
      return locale === 'ko' ? `${days}일` : `${days} ngày`;
    }
    return locale === 'ko' ? `${hours}시간` : `${hours} giờ`;
  }
  const fmt = formats[item.serviceFormat];
  return fmt ? fmt[locale === 'ko' ? 0 : 1] : (locale === 'ko' ? '맞춤 일정' : 'Lịch trình linh hoạt');
}

function resolveStyleBadge(item, locale) {
  const itemStyles = item.styles ?? [];
  const matched = TRAVEL_STYLES.find(
    (s) => s.id !== 'all' && s.catalogStyles?.some((code) => itemStyles.includes(code))
  );
  if (matched) return `${matched[locale]} · ${locale === 'ko' ? matched.subKo : matched.subVi}`;
  return locale === 'ko' ? '프라이빗 투어' : 'Tour riêng';
}

function resolveHighlights(item, locale) {
  if (Array.isArray(item.highlights?.[locale]) && item.highlights[locale].length > 0) {
    return item.highlights[locale].slice(0, 3);
  }
  const fromContent = (item.content ?? [])
    .filter((entry) => entry.kind === 'highlight')
    .map((entry) => entry.body?.[locale])
    .filter(Boolean)
    .slice(0, 3);
  if (fromContent.length > 0) return fromContent;
  return locale === 'ko'
    ? ['100% 우리 일행 단독', '전용 차량 · 전담 가이드']
    : ['100% riêng tư không ghép', 'Xe riêng & HDV đồng hành'];
}

function formatCatalogPrice(price, locale) {
  if (!price || !Number.isSafeInteger(price.amount) || price.amount <= 0) return null;
  const formatted = new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN').format(price.amount);
  const currency = price.currency || 'KRW';
  return currency === 'KRW' ? `₩${formatted}` : `${formatted} ${currency}`;
}

const SignatureJourneys = ({ onOpenQuoteModal }) => {
  const { t, isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';
  const [activeStyle, setActiveStyle] = useState('all');
  const [failedImages, setFailedImages] = useState(() => new Set());

  const featuredRequest = useCatalog(
    marketplaceEnabled ? catalogPaths.featured({ placement: 'homepage', category: 'private-tours', limit: '4' }) : null
  );
  const catalogRequest = useCatalog(
    marketplaceEnabled ? catalogPaths.products({ category: 'private-tours', limit: '24' }) : null
  );

  const featuredTours = useMemo(() => {
    return (featuredRequest.data?.items ?? [])
      .filter((item) => item.categoryId === 'private-tours')
      .slice(0, 4);
  }, [featuredRequest.data]);

  const allTours = useMemo(() => {
    return (catalogRequest.data?.items ?? [])
      .filter((item) => item.categoryId === 'private-tours');
  }, [catalogRequest.data]);

  const hasApiError = Boolean(
    (catalogRequest.error && !catalogRequest.data) ||
    (activeStyle === 'all' && featuredRequest.error && !featuredRequest.data && !catalogRequest.data)
  );
  const isLoading = Boolean(
    (catalogRequest.loading || (activeStyle === 'all' && featuredRequest.loading)) &&
    allTours.length === 0 &&
    featuredTours.length === 0 &&
    !hasApiError
  );

  const handleRetry = () => {
    if (featuredRequest.error) featuredRequest.retry();
    if (catalogRequest.error) catalogRequest.retry();
  };

  const filteredTours = useMemo(() => {
    if (activeStyle === 'all') {
      return featuredTours.length > 0 ? featuredTours : allTours.slice(0, 4);
    }
    const styleDef = TRAVEL_STYLES.find((s) => s.id === activeStyle);
    const codes = styleDef?.catalogStyles ?? [activeStyle];
    return allTours
      .filter((item) => {
        const styleMatch = (item.styles ?? []).some((code) => codes.includes(code));
        if (!styleMatch) return false;
        if (styleDef?.requireMultiDay) return item.serviceFormat === 'multi-day';
        return true;
      })
      .slice(0, 4);
  }, [featuredTours, allTours, activeStyle]);

  const viewAllHref = useMemo(() => {
    const base = marketplaceCategoryPath('private-tours');
    const styleDef = TRAVEL_STYLES.find((s) => s.id === activeStyle);
    if (!styleDef?.apiStyle) return base;
    const params = [`style=${encodeURIComponent(styleDef.apiStyle)}`];
    if (styleDef.requireMultiDay) params.push('format=multi-day');
    return `${base}&${params.join('&')}`;
  }, [activeStyle]);

  const handleImageError = (id) => {
    setFailedImages((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <section
      id="signature-journeys"
      className="sig-tour-section"
      aria-label={isKorean ? '슈퍼 이지 시그니처 프라이빗 투어' : 'Super EZ Signature Journeys'}
    >
      <div className="sig-tour-container">
        {/* 01. Section Header */}
        <div className="sig-tour-header">
          <div className="sig-tour-header-copy">
            <span className="sig-tour-eyebrow">SUPER EZ SIGNATURE JOURNEYS</span>
            <h2 className="sig-tour-title">
              {t('home.journeys.title', isKorean ? '당신만을 위한 프라이빗 여정' : 'Hành trình dành riêng cho bạn')}
            </h2>
            <p className="sig-tour-subtitle">
              {isKorean
                ? '우리 일행의 취향과 일정에 맞춰 1:1로 설계하는 베트남 프리미엄 프라이빗 투어 컬렉션.'
                : 'Bộ sưu tập tour riêng tư cao cấp được cá nhân hóa theo đúng nhịp điệu và phong cách của bạn.'}
            </p>
          </div>

          <Link to={viewAllHref} className="sig-tour-viewall">
            <span>{isKorean ? '프라이빗 투어 전체 보기' : 'Xem tất cả tour riêng'}</span>
            <ArrowRight size={15} className="sig-tour-viewall-arrow" aria-hidden="true" />
          </Link>
        </div>

        {/* 02. Travel Style Filters with Signature Icons */}
        <div
          className="sig-style-tabs"
          role="tablist"
          aria-label={isKorean ? '여행 스타일 필터' : 'Lọc theo phong cách du lịch'}
        >
          {TRAVEL_STYLES.map(({ id, Icon, ko, vi, subKo, subVi }) => {
            const isActive = activeStyle === id;
            const sub = isKorean ? subKo : subVi;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`sig-style-${id}`}
                aria-selected={isActive}
                aria-controls="sig-tour-grid"
                className={`sig-style-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveStyle(id)}
              >
                <span className="sig-style-icon" aria-hidden="true">
                  <Icon size={28} />
                </span>
                <span className="sig-style-text">
                  <strong>{isKorean ? ko : vi}</strong>
                  {sub && <small>{sub}</small>}
                </span>
                {isActive && <span className="sig-style-bar" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        {/* 03. Premium 4-Column Tour Cards (Horizontal Swipe on Mobile) */}
        <div id="sig-tour-grid" className="sig-tour-grid" role="region" aria-live="polite">
          {isLoading ? (
            <div className="sig-tour-empty sig-tour-loading" role="status">
              <p>{isKorean ? '프라이빗 투어 정보를 불러오는 중입니다...' : 'Đang tải danh sách tour riêng...'}</p>
            </div>
          ) : hasApiError ? (
            <div className="sig-tour-empty sig-tour-error" role="alert">
              <p>
                {isKorean
                  ? '카탈로그 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
                  : 'Không thể tải dữ liệu sản phẩm từ Catalog API. Vui lòng thử lại.'}
              </p>
              <button type="button" className="sig-tour-reset-btn" onClick={handleRetry}>
                {isKorean ? '다시 시도' : 'Thử lại'}
              </button>
            </div>
          ) : allTours.length === 0 && featuredTours.length === 0 ? (
            <div className="sig-tour-empty sig-tour-catalog-empty">
              <p>
                {isKorean
                  ? '현재 공개된 시그니처 프라이빗 투어를 준비 중입니다. 맞춤 일정을 바로 상담해 보세요.'
                  : 'Hiện chưa có tour riêng công khai. Bạn có thể yêu cầu thiết kế hành trình riêng ngay.'}
              </p>
              {onOpenQuoteModal ? (
                <button
                  type="button"
                  className="sig-tour-reset-btn"
                  onClick={() => onOpenQuoteModal({ source: 'signature-journey' })}
                >
                  {isKorean ? '1:1 맞춤 일정 상담' : 'Tư vấn hành trình riêng'}
                </button>
              ) : (
                <Link to={marketplaceCategoryPath('private-tours')} className="sig-tour-reset-btn">
                  {isKorean ? '마켓플레이스 둘러보기' : 'Khám phá Marketplace'}
                </Link>
              )}
            </div>
          ) : filteredTours.length === 0 ? (
            <div className="sig-tour-empty">
              <p>
                {isKorean
                  ? '선택한 여행 스타일에 해당하는 공개 프라이빗 투어가 없습니다.'
                  : 'Hiện chưa có tour riêng công khai thuộc phong cách này.'}
              </p>
              <button type="button" className="sig-tour-reset-btn" onClick={() => setActiveStyle('all')}>
                {isKorean ? '전체 프라이빗 투어 보기' : 'Xem tất cả tour riêng'}
              </button>
            </div>
          ) : (
            filteredTours.map((item) => {
              const title = item.name?.[locale] || item.name?.ko || '';
              const place = (item.destinationIds ?? [])
                .map((id) => destinations.find((d) => d.id === id))
                .filter(Boolean)
                .map((d) => (isKorean ? d.nameKr : d.nameVi))
                .join(' · ');
              const duration = formatDuration(item, locale);
              const styleLabel = resolveStyleBadge(item, locale);
              const highlights = resolveHighlights(item, locale);
              const priceText = formatCatalogPrice(item.price, locale);
              const unitText = item.price?.unit ? basisLabel(item.price, locale) : '';
              const isPaused = item.salesStatus === 'paused' || item.salesStatus === 'closed';
              const imgUrl = mediaUrl(item.cover?.url);
              const hasError = !imgUrl || failedImages.has(item.id);

              return (
                <Link
                  key={item.id}
                  to={productDetailPath(item.slug)}
                  className="sig-tour-card"
                  aria-label={title}
                >
                  <div className="sig-card-media">
                    {!hasError ? (
                      <img
                        src={imgUrl}
                        alt={item.cover?.alt?.[locale] || title}
                        className="sig-card-img"
                        loading="lazy"
                        onError={() => handleImageError(item.id)}
                      />
                    ) : (
                      <div className="sig-card-fallback">
                        <MapPin size={22} aria-hidden="true" />
                        <span>{place || title}</span>
                      </div>
                    )}
                    <span className="sig-card-style-badge">{styleLabel}</span>
                    {isPaused ? (
                      <span className="sig-card-sample-tag">
                        {isKorean ? '판매 일시 중단' : 'Tạm ngừng bán'}
                      </span>
                    ) : item.illustrative ? (
                      <span className="sig-card-sample-tag">
                        {isKorean ? '예시' : 'Minh họa'}
                      </span>
                    ) : null}
                  </div>

                  <div className="sig-card-body">
                    <div className="sig-card-meta">
                      {place && (
                        <span className="sig-meta-item">
                          <MapPin size={13} aria-hidden="true" />
                          <span>{place}</span>
                        </span>
                      )}
                      <span className="sig-meta-sep" aria-hidden="true">·</span>
                      <span className="sig-meta-item">
                        <Clock size={13} aria-hidden="true" />
                        <span>{duration}</span>
                      </span>
                    </div>

                    <h3 className="sig-card-title">{title}</h3>

                    <div className="sig-card-highlights">
                      {highlights.map((hl, idx) => (
                        <span key={idx} className="sig-hl-chip">{hl}</span>
                      ))}
                    </div>

                    <div className="sig-card-footer">
                      <div className="sig-card-price">
                        {priceText ? (
                          <>
                            <strong>{priceText}</strong>
                            {unitText && <small>/ {unitText}</small>}
                          </>
                        ) : (
                          <strong className="is-quote">
                            {isKorean ? '별도 견적 문의' : 'Liên hệ báo giá'}
                          </strong>
                        )}
                      </div>
                      <span className="sig-card-cta">
                        <span>{isKorean ? '자세히 보기' : 'Xem chi tiết'}</span>
                        <ArrowRight size={14} className="sig-card-cta-arrow" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

export default SignatureJourneys;
