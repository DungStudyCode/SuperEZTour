import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductTierBadge } from '@superez/contracts/tier-badge';
import {
  marketPrice,
  priceFallback,
  pricedCategory,
  marketCategory,
} from '@superez/contracts/marketplace';
import { TRAVEL_STYLE_LABELS } from '@superez/contracts';
import {
  ArrowRight,
  BedDouble,
  Car,
  Clock,
  Compass,
  Flag,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
} from 'lucide-react';
import {
  basisLabel,
  destinations,
  formats,
  formatCatalogDuration,
  formatCatalogPriceAmount,
  privateTourSalesLabel,
  mediaUrl,
  serviceModes,
} from '../../../pages/Marketplace/marketplaceData';
import { productDetailPath } from '../../../pages/Marketplace/paths';
import {
  fetchSecondaryGalleryImage,
  getInlineSecondaryImageUrl,
  inferHighlightIconKey,
  resolveAdaptiveHighlights,
  resolveCardDuration,
  resolveCardObjectPosition,
  resolveCardTags,
} from './productCardModel';
import './PremiumProductCard.css';

const HIGHLIGHT_ICONS = {
  shield: ShieldCheck,
  car: Car,
  users: Users,
  compass: Compass,
  bed: BedDouble,
  flag: Flag,
  heart: Heart,
  tag: Tag,
  sparkle: Sparkles,
};

function canDesktopHover() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export default function PremiumProductCard({
  product,
  locale = 'vi',
  categoryName,
  to,
  linkState,
  onClick,
  className = '',
  priority = false,
  deferCover = false,
  revealIndex,
  enableScrollReveal = false,
  dataFlipId,
  onPointerMove,
  onPointerLeave,
  childrenInMedia,
}) {
  const isKo = locale === 'ko';
  const [imgFailed, setImgFailed] = useState(false);
  const [tagsExpanded, setTagsExpanded] = useState(false);
  const [revealed, setRevealed] = useState(!enableScrollReveal);

  // Lazy secondary hover image state (never preloaded upfront across the catalog)
  const [secondaryUrl, setSecondaryUrl] = useState(null);
  const [secondaryReady, setSecondaryReady] = useState(false);
  const [secondaryFailed, setSecondaryFailed] = useState(false);
  const [isHoverPreview, setIsHoverPreview] = useState(false);
  const hoverIntentRef = useRef(false);
  const cardRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const coverUrl = mediaUrl(product.cover?.url);
  const [nearViewport, setNearViewport] = useState(false);
  const loadCover = priority || !deferCover || nearViewport || typeof IntersectionObserver === 'undefined';
  useEffect(() => {
    if (loadCover || !cardRef.current) return;
    // Keep distant full-size photos out of the initial mobile network queue.
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setNearViewport(true);
    }, { rootMargin: '160px 0px' });
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [loadCover]);
  const objectPosition = useMemo(() => resolveCardObjectPosition(product), [product]);
  const title = product.name?.[locale] || product.name?.vi || product.name?.ko || '';
  const placeName = useMemo(
    () =>
      (product.destinationIds ?? [])
        .map((id) => destinations.find((d) => d.id === id))
        .filter(Boolean)
        .map((d) => (isKo ? d.nameKr : d.nameVi))
        .join(' · '),
    [product.destinationIds, isKo]
  );

  // Reset media state if product cover changes
  useEffect(() => {
    setImgFailed(false);
    setSecondaryUrl(null);
    setSecondaryReady(false);
    setSecondaryFailed(false);
    setIsHoverPreview(false);
    setTagsExpanded(false);
  }, [product.id, coverUrl]);

  const durationText = useMemo(
    () => resolveCardDuration(product, locale, formatCatalogDuration),
    [product, locale]
  );

  // Existing price logic & conditions (preserved verbatim, KO -> KRW, VI -> VND)
  const categoryId = marketCategory(product);
  const price = marketPrice(product);
  const isPaused = product.salesStatus === 'paused' || product.salesStatus === 'closed';
  const hidePrice = !price;
  const salesLabel = product.illustrative
    ? isKo
      ? '상품 예시'
      : 'Sản phẩm minh họa'
    : product.categoryId === 'private-tours' || isPaused
      ? privateTourSalesLabel(product.salesStatus, locale)
      : '';
  const priceText = hidePrice ? null : formatCatalogPriceAmount(price, locale, product.id);
  const isHoneymoon = categoryId === 'honeymoon';
  const unitText = isHoneymoon
    ? isKo
      ? '2인 패키지'
      : 'Gói 2 người'
    : price?.unit
      ? basisLabel(price, locale)
      : '';
  const isStarting = isHoneymoon || price?.mode === 'starting';

  // Adaptive highlights (category-aware, zero empty or duplicated fields)
  const highlights = useMemo(
    () =>
      resolveAdaptiveHighlights(product, locale, {
        serviceModes,
        formats,
        durationText,
        unitText,
      }),
    [product, locale, durationText, unitText]
  );

  // Experience / category pill tags (2 visible + expandable inline +N)
  const { visibleTags, extraTags, extraCount } = useMemo(
    () => resolveCardTags(product, locale, categoryName, TRAVEL_STYLE_LABELS),
    [product, locale, categoryName]
  );

  // One-shot IntersectionObserver stagger reveal
  useEffect(() => {
    if (!enableScrollReveal || revealed || !cardRef.current) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealed(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [enableScrollReveal, revealed]);

  // On-demand secondary gallery loader (desktop hover only)
  const ensureSecondaryLoaded = useCallback(() => {
    if (!canDesktopHover() || secondaryFailed || product.isAdminPreview) return;
    if (secondaryUrl) return;

    const inlineUrl = getInlineSecondaryImageUrl(product, mediaUrl);
    if (inlineUrl) {
      setSecondaryUrl(inlineUrl);
      return;
    }

    if (!product.slug) return;
    fetchSecondaryGalleryImage(product.slug, product.cover?.url, mediaUrl).then((resolved) => {
      if (!mountedRef.current || !resolved) return;
      setSecondaryUrl(resolved);
    });
  }, [product, secondaryFailed, secondaryUrl]);

  const handleSecondaryLoad = useCallback(
    (e) => {
      const img = e.currentTarget;
      const markReady = () => {
        if (!mountedRef.current) return;
        setSecondaryReady(true);
        if (hoverIntentRef.current) {
          setIsHoverPreview(true);
        }
      };
      if (typeof img.decode === 'function') {
        img.decode().then(markReady).catch(markReady);
      } else {
        markReady();
      }
    },
    []
  );

  const handleMediaEnter = () => {
    if (!canDesktopHover()) return;
    hoverIntentRef.current = true;
    ensureSecondaryLoaded();
    if (secondaryReady && !secondaryFailed && secondaryUrl) {
      setIsHoverPreview(true);
    }
  };

  const handleMediaLeave = () => {
    hoverIntentRef.current = false;
    setIsHoverPreview(false);
  };

  const targetTo = to ?? productDetailPath(product.slug);

  // EF-47 — Universal Touch/Pointer/Keyboard Tilt & Tactile Feedback (direct DOM, 0 React re-renders)
  const applyCardPointerFeedback = (e) => {
    const el = cardRef.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const nx = (px - 0.5) * 2;
    const ny = (py - 0.5) * 2;
    el.style.setProperty('--ppc-rx', `${(-ny * 1.8).toFixed(2)}deg`);
    el.style.setProperty('--ppc-ry', `${(nx * 1.8).toFixed(2)}deg`);
    el.dataset.inputActive = 'true';
  };

  const resetCardPointerFeedback = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--ppc-rx', '0deg');
    el.style.setProperty('--ppc-ry', '0deg');
    delete el.dataset.inputActive;
  };

  const hasTierBadge = Boolean(product.productTier);
  const pricePrefix = isStarting
    ? product.categoryId === 'golf'
      ? isKo
        ? '참고가'
        : 'Tham khảo từ'
      : isKo
        ? '최저가'
        : 'Từ'
    : '';

  return (
    <article
      ref={cardRef}
      className={`ppc-card ${enableScrollReveal ? (revealed ? 'is-revealed' : 'is-pre-reveal') : ''} ${isHoverPreview ? 'is-hover-alt' : ''} ${className}`.trim()}
      style={typeof revealIndex === 'number' ? { '--ppc-i': revealIndex } : undefined}
      data-flip-id={dataFlipId}
      data-product-code={product.productCode || undefined}
      data-category-id={categoryId || undefined}
      aria-label={title}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') applyCardPointerFeedback(e);
      }}
      onPointerEnter={handleMediaEnter}
      onPointerMove={(e) => {
        applyCardPointerFeedback(e);
        onPointerMove?.(e);
      }}
      onPointerUp={resetCardPointerFeedback}
      onPointerCancel={resetCardPointerFeedback}
      onPointerLeave={(e) => {
        resetCardPointerFeedback();
        handleMediaLeave();
        onPointerLeave?.(e);
      }}
      onFocus={(e) => {
        handleMediaEnter();
        if (typeof e.currentTarget.matches === 'function' && e.currentTarget.matches(':focus-visible')) {
          cardRef.current?.setAttribute('data-input-active', 'true');
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          resetCardPointerFeedback();
          handleMediaLeave();
        }
      }}
    >
      <Link
        to={targetTo}
        state={linkState}
        onClick={onClick}
        aria-label={title}
        className="ppc-detail-link"
      />

      {/* 16:10 Clean Image Stage — Cover + On-demand Desktop Hover Crossfade (max 2 images) */}
      <div className="ppc-media">
        {coverUrl && !imgFailed ? (
          <>
            {loadCover && <img
              src={coverUrl}
              alt={product.cover?.alt?.[locale] || title}
              className="ppc-img ppc-img--primary"
              style={{ objectPosition }}
              loading={priority ? 'eager' : 'lazy'}
              fetchpriority={priority ? 'high' : undefined}
              decoding="async"
              onError={() => setImgFailed(true)}
            />}
            {secondaryUrl && !secondaryFailed && (
              <img
                src={secondaryUrl}
                alt=""
                aria-hidden="true"
                className={`ppc-img ppc-img--secondary${secondaryReady && isHoverPreview ? ' is-active' : ''}`}
                style={{ objectPosition }}
                decoding="async"
                onLoad={handleSecondaryLoad}
                onError={() => {
                  setSecondaryFailed(true);
                  setSecondaryReady(false);
                  setIsHoverPreview(false);
                }}
              />
            )}
          </>
        ) : (
          <div className="ppc-fallback">
            <MapPin size={22} aria-hidden="true" />
            <span>{placeName || title}</span>
          </div>
        )}

        {childrenInMedia}

        {/* Top-left: Existing Product Tier Badge (preserves exact tier colors) + non-overlapping status */}
        {(hasTierBadge || salesLabel) && (
          <div className="ppc-media-top-left">
            {hasTierBadge && (
              <ProductTierBadge
                compact
                tier={product.productTier}
                locale={locale}
              />
            )}
            {salesLabel && <span className="ppc-status-tag">{salesLabel}</span>}
          </div>
        )}

        {/* Top-right: Duration Badge (real duration only) */}
        {durationText && (
          <span className="ppc-duration-badge">
            <Clock size={12} className="ppc-duration-icon" aria-hidden="true" />
            <span>{durationText}</span>
          </span>
        )}
      </div>

      {/* Equal-height Card Body */}
      <div className="ppc-body">
        {/* Location + Product Code on ONE row */}
        {(placeName || product.productCode) && (
          <div className="ppc-meta-row">
            {placeName ? (
              <span className="ppc-location">
                <MapPin size={13} className="ppc-location-icon" aria-hidden="true" />
                <span>{placeName}</span>
              </span>
            ) : (
              <span />
            )}
            {product.productCode && (
              <span className="ppc-code">{product.productCode}</span>
            )}
          </div>
        )}

        {/* Prominent Title (max 3 lines) */}
        <h3 className="ppc-title">{title}</h3>

        {/* Adaptive Product-Specific Highlights with Icons */}
        {highlights.length > 0 && (
          <ul className="ppc-highlights">
            {highlights.map((item, idx) => {
              const iconKey = inferHighlightIconKey(item, idx);
              const Icon = HIGHLIGHT_ICONS[iconKey] || Sparkles;
              return (
                <li key={`${iconKey}-${idx}`} className="ppc-highlight-item">
                  <Icon size={14} className="ppc-highlight-icon" aria-hidden="true" />
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>
        )}

        {/* Experience Pill Tags: 2 visible + inline expandable +N (never triggers navigation) */}
        {visibleTags.length > 0 && (
          <div className="ppc-tags-wrap">
            <div className="ppc-tags-row">
              {visibleTags.map((tag) => (
                <span key={tag} className="ppc-tag-pill">
                  {tag}
                </span>
              ))}
              {tagsExpanded &&
                extraTags.map((tag) => (
                  <span key={tag} className="ppc-tag-pill ppc-tag-pill--extra">
                    {tag}
                  </span>
                ))}
              {extraCount > 0 && (
                <button
                  type="button"
                  className={`ppc-tag-more${tagsExpanded ? ' is-expanded' : ''}`}
                  aria-expanded={tagsExpanded}
                  aria-label={
                    tagsExpanded
                      ? isKo
                        ? '태그 접기'
                        : 'Thu gọn thẻ'
                      : isKo
                        ? `경험 태그 ${extraCount}개 더 보기`
                        : `Xem thêm ${extraCount} thẻ trải nghiệm`
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setTagsExpanded((prev) => !prev);
                  }}
                >
                  {tagsExpanded ? (isKo ? '접기' : 'Thu gọn') : `+${extraCount}`}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bottom-aligned Price & Brand Orange CTA Button (minimal, vertically centered) */}
        <div className="ppc-footer">
          <div className="ppc-price-block">
            {priceText ? (
              <div className="ppc-price-line">
                {pricePrefix && <span className="ppc-price-prefix">{pricePrefix}</span>}
                <strong className="ppc-price-amount">{priceText}</strong>
              </div>
            ) : (
              <strong className="ppc-price-quote">
                {pricedCategory(categoryId) && isPaused && salesLabel
                  ? salesLabel
                  : priceFallback(product, locale)}
              </strong>
            )}
          </div>

          <span className="ppc-cta" aria-hidden="true">
            <span>{isKo ? '자세히 보기' : 'Xem chi tiết'}</span>
            <ArrowRight size={14} className="ppc-cta-arrow" />
          </span>
        </div>
      </div>
    </article>
  );
}
