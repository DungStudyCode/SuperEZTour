import { customerProductVisible } from '../customerVisibility.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import PremiumProductCard from '../components/PremiumProductCard';
import { localized, publishedJournal } from './private-tour/privateTourPresentation';
import './ProductFinalExperience.css';

gsap.registerPlugin(ScrollTrigger);

const CROSS_SELL_CATEGORIES = new Set([
  'accommodation',
  'private-transport',
  'golf',
  'attraction-tickets',
  'experiences',
  'dining',
  'cruises',
  'spa-wellness',
  'local-guides',
]);

function detectIncludedCategories(product) {
  const includedText = (product.content ?? [])
    .filter(item => item.kind === 'included')
    .map(item => `${item.body?.vi ?? ''} ${item.body?.ko ?? ''}`)
    .join(' ')
    .toLowerCase();

  const excluded = new Set();
  if (/xe riêng|tài xế|차량|픽업/.test(includedText)) excluded.add('private-transport');
  if (/khách sạn|lưu trú|resort|villa|호텔|숙박|리조트/.test(includedText)) excluded.add('accommodation');
  if (/hướng dẫn viên|가이드/.test(includedText)) excluded.add('local-guides');
  if (/vé phố cổ|vé khu tham quan|vé tham quan|입장권|티켓/.test(includedText)) excluded.add('attraction-tickets');
  return excluded;
}

export function extractPublishedStories(product) {
  const explicit = Array.isArray(product?.customerStories)
    ? product.customerStories.filter(item => item?.status === 'published' && item?.href && item?.image?.url)
    : [];
  const journal = publishedJournal(product);
  const combined = [...explicit, ...journal];
  const seen = new Set();
  return combined.filter((item) => {
    const key = item.id || item.href;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function selectCrossSellProducts(product, destinationCatalogItems = []) {
  if (!product || !Array.isArray(destinationCatalogItems) || !destinationCatalogItems.length) return [];
  const includedCats = detectIncludedCategories(product);
  const seen = new Set([product.id, product.slug]);

  return destinationCatalogItems.filter((item) => {
    if (!item || seen.has(item.id) || seen.has(item.slug)) return false;
    if (item.salesStatus === 'closed' || item.salesStatus === 'paused') return false;
    if (!customerProductVisible(item) || !CROSS_SELL_CATEGORIES.has(item.categoryId)) return false;
    if (item.categoryId === product.categoryId) return false;
    if (includedCats.has(item.categoryId) && !item.isUpgradeOption) return false;
    seen.add(item.id);
    seen.add(item.slug);
    return true;
  }).slice(0, 8);
}

export function selectRelatedProducts(product, apiRelatedItems = [], destinationCatalogItems = []) {
  if (!product) return [];
  const seen = new Set([product.id, product.slug]);
  const result = [];
  const pushValid = (item) => {
    if (!item || !customerProductVisible(item)) return;
    if (!item || seen.has(item.id) || seen.has(item.slug)) return;
    if (item.salesStatus === 'closed' || item.salesStatus === 'paused') return;
    seen.add(item.id);
    seen.add(item.slug);
    result.push(item);
  };

  // 1. Admin-configured / API related products first
  for (const item of apiRelatedItems) pushValid(item);

  // 2. Same-category destination products ranked by shared styles & duration proximity
  const currentStyles = new Set(product.styles ?? []);
  const candidates = (destinationCatalogItems ?? [])
    .filter(item => item && item.categoryId === product.categoryId && !seen.has(item.id) && !seen.has(item.slug))
    .map((item) => {
      const styleOverlap = (item.styles ?? []).filter(s => currentStyles.has(s)).length;
      const durDiff = product.durationMinutes && item.durationMinutes
        ? Math.abs(product.durationMinutes - item.durationMinutes)
        : 99999;
      return { item, score: styleOverlap * 10 - (durDiff < 2880 ? 0 : 2) };
    })
    .sort((a, b) => b.score - a.score);

  for (const { item } of candidates) pushValid(item);

  return result.slice(0, 8);
}

function CarouselHeader({ title, trackRef, count, locale, showProgress = false }) {
  const [progress, setProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const sync = () => {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      setCanPrev(el.scrollLeft > 4);
      setCanNext(maxScroll - el.scrollLeft > 4);
      setProgress(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 1);
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      el.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [trackRef, count]);

  const scrollByStep = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="pfe-head">
      <div className="pfe-head-main">
        <div className="pfe-title-mask">
          <h2 className="pfe-heading">{title}</h2>
        </div>
        {(canPrev || canNext) && (
          <div className="pfe-nav-controls">
            <button
              type="button"
              className="pfe-nav-btn"
              disabled={!canPrev}
              onClick={() => scrollByStep(-1)}
              aria-label={locale === 'ko' ? '이전' : 'Trước'}
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              className="pfe-nav-btn"
              disabled={!canNext}
              onClick={() => scrollByStep(1)}
              aria-label={locale === 'ko' ? '다음' : 'Tiếp theo'}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>
      {showProgress && (canPrev || canNext) && (
        <div className="pfe-progress-track" aria-hidden="true">
          <div className="pfe-progress-bar" style={{ transform: `scaleX(${Math.max(0.22, progress)})` }} />
        </div>
      )}
    </div>
  );
}

export function CustomerTravelStories({ stories, locale }) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !stories.length) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.pfe-story-media', {
        clipPath: 'inset(100% 0% 0% 0% round 14px)',
        duration: 0.68,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'clipPath',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });
      gsap.from('.pfe-story-card', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });
      root.querySelectorAll('.pfe-story-img').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -4 },
          { yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.closest('.pfe-story-media'), start: 'top bottom', end: 'bottom top', scrub: 0.5 } },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [stories.length]);

  if (!stories.length) return null;

  return (
    <section className="pfe-section pfe-stories" id="pdp-stories" ref={rootRef}>
      <CarouselHeader
        title={locale === 'ko' ? '고객이 전하는 여행 이야기' : 'Chuyến đi qua lời kể của khách hàng'}
        trackRef={trackRef}
        count={stories.length}
        locale={locale}
      />
      <div className={`pfe-story-track${stories.length <= 3 ? ' is-grid-3' : ''}`} ref={trackRef}>
        {stories.map((story) => {
          const isExternal = !story.href.startsWith('/');
          const title = typeof story.title === 'string' ? story.title : localized(story.title, locale);
          const excerpt = typeof story.summary === 'string' ? story.summary : localized(story.summary, locale);
          const sourceLabel = story.sourceName || (isExternal && /naver\.com/i.test(story.href) ? 'Naver Blog' : '');
          const cardContent = (
            <>
              <div className="pfe-story-media">
                <img
                  src={story.image.url}
                  alt={story.image.alt ? localized(story.image.alt, locale) : title}
                  loading="lazy"
                  decoding="async"
                  className="pfe-story-img"
                />
                {sourceLabel && <span className="pfe-story-source">{sourceLabel}</span>}
              </div>
              <div className="pfe-story-body">
                <h3>{title}</h3>
                {excerpt && <p>{excerpt}</p>}
                {(story.authorName || story.publishedAt) && (
                  <div className="pfe-story-meta">
                    {story.authorAvatar && (
                      <img src={story.authorAvatar} alt="" className="pfe-story-avatar" loading="lazy" />
                    )}
                    {story.authorName && <span className="pfe-story-author">{story.authorName}</span>}
                    {story.publishedAt && <time className="pfe-story-date">{story.publishedAt}</time>}
                  </div>
                )}
                <span className="pfe-story-cta">
                  <span>{locale === 'ko' ? '이야기 읽기' : 'Đọc câu chuyện'}</span>
                  {isExternal
                    ? <ArrowUpRight size={15} className="pfe-story-arrow" aria-hidden="true" />
                    : <ArrowRight size={15} className="pfe-story-arrow" aria-hidden="true" />}
                </span>
              </div>
            </>
          );

          return isExternal ? (
            <a key={story.id || story.href} href={story.href} target="_blank" rel="noopener noreferrer" className="pfe-story-card">
              {cardContent}
            </a>
          ) : (
            <Link key={story.id || story.href} to={story.href} className="pfe-story-card">
              {cardContent}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function CompleteYourJourney({ items, locale, listSearch, relatedPath }) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !items.length) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.pfe-card-slot', {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.075,
        ease: 'power2.out',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });
    }, root);

    return () => ctx.revert();
  }, [items.length]);

  if (!items.length) return null;

  return (
    <section className="pfe-section pfe-cross-sell" id="pdp-cross-sell" ref={rootRef}>
      <CarouselHeader
        title={locale === 'ko' ? '여정을 완성하는 추가 서비스' : 'Hoàn thiện chuyến đi của bạn'}
        trackRef={trackRef}
        count={items.length}
        locale={locale}
      />
      <div className={`pfe-product-track${items.length <= 4 ? ' is-grid-4' : ''}`} ref={trackRef}>
        {items.map((item, idx) => (
          <div className="pfe-card-slot" key={item.id}>
            <PremiumProductCard
              product={item}
              locale={locale}
              to={relatedPath(item.slug)}
              linkState={{ listSearch }}
              revealIndex={idx}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export function RelatedJourneys({ items, locale, listSearch, relatedPath, relatedStatus }) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !items.length) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.pfe-card-slot', {
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.075,
        ease: 'power2.out',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });
    }, root);

    return () => ctx.revert();
  }, [items.length]);

  if (!items.length && !relatedStatus) return null;
  if (!items.length) return null;

  return (
    <section className="pfe-section pfe-related" id="pdp-related" ref={rootRef}>
      <CarouselHeader
        title={locale === 'ko' ? '함께 둘러보면 좋은 여정' : 'Những hành trình bạn có thể yêu thích'}
        trackRef={trackRef}
        count={items.length}
        locale={locale}
        showProgress
      />
      <div className={`pfe-product-track${items.length <= 4 ? ' is-grid-4' : ''}`} ref={trackRef}>
        {items.map((item, idx) => (
          <div className="pfe-card-slot" key={item.id}>
            <PremiumProductCard
              product={item}
              locale={locale}
              to={relatedPath(item.slug)}
              linkState={{ listSearch }}
              revealIndex={idx}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
