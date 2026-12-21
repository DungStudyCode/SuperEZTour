import {Eye} from 'lucide-react';
import {DemoDialog as CatalogDialog} from '../product-detail/ProductMediaGallery';
import {ProductTierBadge} from '@superez/contracts/tier-badge';
import { marketPrice, priceFallback, pricedCategory, marketCategory } from '@superez/contracts/marketplace';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TRAVEL_STYLE_LABELS } from '@superez/contracts';
import {
  ArrowRight,
  Car,
  Check,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  basisLabel,
  destinations,
  formatCatalogDuration,
  formatCatalogPriceAmount,
  privateTourSalesLabel,
  mediaUrl,
  serviceModes,
} from '../../../pages/Marketplace/marketplaceData';
import { productDetailPath } from '../../../pages/Marketplace/paths';
import './PremiumProductCard.css';

function pickHighlightIcon(text, index) {
  const lower = String(text ?? '').toLowerCase();
  if (/riêng tư|độc lập|không ghép|단독|프라이빗|private|100%/.test(lower)) return ShieldCheck;
  if (/xe riêng|limousine|tài xế|차량|기사|픽업|hdv|hướng dẫn|가이드/.test(lower)) return Car;
  if (/khách|nhóm|인원|명|đoàn/.test(lower)) return Users;
  return index === 0 ? ShieldCheck : Sparkles;
}

function resolveRealHighlights(product, locale) {
  const results = [];
  const pushUnique = (text) => {
    const clean = typeof text === 'string' ? text.trim() : '';
    if (clean && !results.includes(clean)) results.push(clean);
  };

  if (Array.isArray(product.highlights?.[locale])) {
    for (const entry of product.highlights[locale]) pushUnique(entry);
  }

  if (results.length < 2 && Array.isArray(product.content)) {
    for (const entry of product.content) {
      if (entry.kind === 'highlight') pushUnique(entry.body?.[locale]);
      if (results.length >= 2) break;
    }
  }

  if (results.length < 2 && product.serviceMode && serviceModes[product.serviceMode]) {
    pushUnique(serviceModes[product.serviceMode][locale === 'ko' ? 0 : 1]);
  }

  if (
    results.length < 2 &&
    Number.isInteger(product.minGuests) &&
    Number.isInteger(product.maxGuests) &&
    product.minGuests > 0
  ) {
    pushUnique(
      locale === 'ko'
        ? `${product.minGuests}~${product.maxGuests}명`
        : `Đoàn ${product.minGuests}–${product.maxGuests} khách`
    );
  }

  if (results.length === 0 && product.summary?.[locale]) {
    pushUnique(product.summary[locale]);
  }

  return results.slice(0, 2);
}

function resolveTags(product, locale, categoryName) {
  const tags = [];
  const pushUnique = (label) => {
    const clean = typeof label === 'string' ? label.trim() : '';
    if (clean && !tags.includes(clean)) tags.push(clean);
  };

  if (Array.isArray(product.styles) && product.styles.length > 0) {
    for (const id of product.styles) {
      const label = TRAVEL_STYLE_LABELS[id]?.[locale];
      if (label) pushUnique(label);
    }
  }

  if (tags.length === 0 && categoryName) {
    pushUnique(categoryName);
  }

  return tags;
}

export default function PremiumProductCard({
  product,
  locale = 'vi',
  categoryName,
  to,
  linkState,
  onClick,
  className = '',
  revealIndex,
  enableScrollReveal = false,
  dataFlipId,
  onPointerMove,
  onPointerLeave,
  childrenInMedia,
}) {
  const isKo = locale === 'ko';
  const [imgFailed, setImgFailed] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [revealed, setRevealed] = useState(!enableScrollReveal);
  const cardRef = useRef(null);
  const popoverRef = useRef(null);

  const imgUrl = mediaUrl(product.cover?.url);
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

  // PC01: Real duration only (never fabricate duration for non-tour products without it)
  const durationText = useMemo(() => {
    if(marketCategory(product)==='honeymoon'&&product.durationMinutes&&product.durationNights!=null){
      const days=product.durationMinutes/1440;
      return locale==='ko'?product.durationNights+'박 '+days+'일 · 2인':days+'N'+product.durationNights+'Đ · 2 người';
    }
    if (product.durationLabel?.[locale]) return product.durationLabel[locale];
    return formatCatalogDuration(product, locale);
  }, [product, locale]);

  // PC02: Compact category / style tags (max 2 visible + +N popover)
  const allTags = useMemo(() => resolveTags(product, locale, categoryName), [product, locale, categoryName]);
  const visibleTags = allTags.slice(0, 2);
  const extraCount = Math.max(0, allTags.length - 2);

  // PC05: Max 2 real icon-based highlights
  const highlights = useMemo(() => resolveRealHighlights(product, locale), [product, locale]);

  // PC06: Existing price formatter & quote-only status
  const price = marketPrice(product);
  const isPaused = product.salesStatus === 'paused' || product.salesStatus === 'closed';
  const hidePrice = !price;
  const salesLabel = product.illustrative ? (isKo ? '상품 예시' : 'Sản phẩm minh họa') :
    product.categoryId === 'private-tours' || isPaused
    ? privateTourSalesLabel(product.salesStatus, locale) : '';
  const priceText = hidePrice ? null : formatCatalogPriceAmount(price, locale,product.id);
  const honeymoon=marketCategory(product)==='honeymoon';
  const unitText = honeymoon?(isKo?'2인 패키지':'Gói 2 người'):price?.unit ? basisLabel(price, locale) : '';
  const isStarting = honeymoon||price?.mode === 'starting';

  // PC08: One-shot IntersectionObserver stagger reveal (when not controlled by GSAP Flip)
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

  // Dismiss +N popover on outside click or Escape
  useEffect(() => {
    if (!popoverOpen) return undefined;
    const onDocClick = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setPopoverOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('pointerdown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [popoverOpen]);

  const previewDialog=useRef(null);
  const [previewOpen,setPreviewOpen]=useState(false);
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
    el.style.setProperty('--ppc-rx', `${(-ny * 2.4).toFixed(2)}deg`);
    el.style.setProperty('--ppc-ry', `${(nx * 2.4).toFixed(2)}deg`);
    el.dataset.inputActive = 'true';
  };

  const resetCardPointerFeedback = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--ppc-rx', '0deg');
    el.style.setProperty('--ppc-ry', '0deg');
    delete el.dataset.inputActive;
  };

  return (
    <article
      ref={cardRef}
      className={`ppc-card ${enableScrollReveal ? (revealed ? 'is-revealed' : 'is-pre-reveal') : ''} ${className}`.trim()}
      style={typeof revealIndex === 'number' ? { '--ppc-i': revealIndex } : undefined}
      data-flip-id={dataFlipId}
      aria-label={title}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') applyCardPointerFeedback(e);
      }}
      onPointerMove={(e) => {
        applyCardPointerFeedback(e);
        onPointerMove?.(e);
      }}
      onPointerUp={resetCardPointerFeedback}
      onPointerCancel={resetCardPointerFeedback}
      onPointerLeave={(e) => {
        resetCardPointerFeedback();
        onPointerLeave?.(e);
      }}
      onFocus={(e) => {
        if (typeof e.currentTarget.matches === 'function' && e.currentTarget.matches(':focus-visible')) {
          cardRef.current?.setAttribute('data-input-active', 'true');
        }
      }}
      onBlur={resetCardPointerFeedback}
    >
      <Link to={targetTo} state={linkState} onClick={onClick} aria-label={title} className="ppc-detail-link"/>
      {/* PC03: Clean 4:3 Product Image (no dark overlay) */}
      <div className="ppc-media">
        {imgUrl && !imgFailed ? (
          <img
            src={imgUrl}
            alt={product.cover?.alt?.[locale] || title}
            className="ppc-img"
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="ppc-fallback">
            <MapPin size={22} aria-hidden="true" />
            <span>{placeName || title}</span>
          </div>
        )}

        {childrenInMedia}

        {/* PC01: Duration Badge (top-right, hidden when product has no duration) */}
        {durationText && (
          <span className="ppc-duration-badge">
            <Clock size={13} className="ppc-duration-icon" aria-hidden="true" />
            <span>{durationText}</span>
          </span>
        )}

        {salesLabel ? (
          <span className="ppc-status-tag">
            {salesLabel}
          </span>
        ) : product.illustrative ? (
          <span className="ppc-status-tag">
            {isKo ? '예시' : 'Minh họa'}
          </span>
        ) : null}

        {/* PC02: Compact Category/Style Tags (bottom-left, max 2 + +N interactive popover) */}
        {visibleTags.length > 0 && (
          <div className="ppc-tags-wrap" ref={popoverRef}>
            <div className="ppc-tags-row">
              {visibleTags.map((tag) => (
                <span key={tag} className="ppc-tag-pill">
                  {tag}
                </span>
              ))}
              {extraCount > 0 && (
                <button
                  type="button"
                  className="ppc-tag-more"
                  aria-expanded={popoverOpen}
                  aria-label={
                    isKo
                      ? `카테고리 ${extraCount}개 더 보기: ${allTags.join(', ')}`
                      : `Xem thêm ${extraCount} phân loại: ${allTags.join(', ')}`
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setPopoverOpen((prev) => !prev);
                  }}
                >
                  +{extraCount}
                </button>
              )}
            </div>

            {extraCount > 0 && (
              <div
                className={`ppc-tags-popover${popoverOpen ? ' is-open' : ''}`}
                role="tooltip"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                {allTags.map((tag) => (
                  <span key={tag} className="ppc-popover-tag">
                    <Check size={11} aria-hidden="true" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* PC04–PC06, PC09: Equal-height card body */}
      <div className="ppc-body">
        {(product.productCode||product.tiers?.length>0)&&<div style={{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap'}}>
          <ProductTierBadge compact tier={product.productTier} tiers={product.tiers} locale={locale}/>
          <button type="button" className="ppc-preview-trigger" aria-haspopup="dialog"
            aria-label={(isKo?'빠른 보기':'Xem nhanh')+' · '+title}
            onClick={()=>{setPreviewOpen(true);previewDialog.current.showModal()}}>
            <Eye size={15} aria-hidden="true"/>{isKo?'빠른 보기':'Xem nhanh'}
          </button>
          <small style={{marginLeft:'auto',fontSize:12,color:'#605d59'}}>{product.productCode}</small>
        </div>}
        {placeName && (
          <div className="ppc-location">
            <MapPin size={13} className="ppc-location-icon" aria-hidden="true" />
            <span>{placeName}</span>
          </div>
        )}

        <h3 className="ppc-title">{title}</h3>

        {highlights.length > 0 && (
          <ul className="ppc-highlights">
            {highlights.map((text, idx) => {
              const Icon = pickHighlightIcon(text, idx);
              return (
                <li key={idx} className="ppc-highlight-item">
                  <Icon size={15} className="ppc-highlight-icon" aria-hidden="true" />
                  <span>{text}</span>
                </li>
              );
            })}
          </ul>
        )}

        {/* PC06: Footer with thin divider, prominent price left & CTA right */}
        <div className="ppc-footer">
          <div className="ppc-price-block">
            {priceText ? (
              <>
                <div className="ppc-price-line">
                  {isStarting && (
                    <span className="ppc-price-prefix">{product.categoryId==='golf' ? (isKo?'예상가':'Tham khảo từ') : (isKo ? '최저가' : 'Từ')}</span>
                  )}
                  <strong className="ppc-price-amount">{priceText}</strong>
                </div>
                {unitText && <small className="ppc-price-unit">/ {unitText}</small>}
              </>
            ) : (
              <>
                <strong className="ppc-price-quote">
                  {pricedCategory(marketCategory(product)) && isPaused && salesLabel ? salesLabel : priceFallback(product, locale)}
                </strong>
                {!hidePrice && unitText && <small className="ppc-price-unit">{unitText}</small>}
              </>
            )}
          </div>

          <span className="ppc-cta">
            <span>{isKo ? '자세히 보기' : 'Xem chi tiết'}</span>
            <ArrowRight size={15} className="ppc-cta-arrow" aria-hidden="true" />
          </span>
        </div>
      </div>
      <CatalogDialog dialogRef={previewDialog} label={title} closeLabel={isKo?'닫기':'Đóng'} onClose={()=>setPreviewOpen(false)}>
        {previewOpen&&<div className="ppc-preview-content">
          {imgUrl&&!imgFailed&&<img src={imgUrl} alt={product.cover?.alt?.[locale]||title}/>}
          <div><ProductTierBadge tier={product.productTier} tiers={product.tiers} locale={locale}/> {product.productCode}</div>
          {placeName&&<strong>{placeName}</strong>}
          <p>{product.summary?.[locale]}</p>
          <strong>{priceText?(isStarting?(isKo?'최저가 ':'Từ '):'')+priceText+(unitText?' / '+unitText:''):salesLabel||priceFallback(product,locale)}</strong>
          <Link to={targetTo} state={linkState} onClick={onClick}>{isKo?'자세히 보기':'Xem chi tiết'} →</Link>
        </div>}
      </CatalogDialog>
    </article>
  );
}
