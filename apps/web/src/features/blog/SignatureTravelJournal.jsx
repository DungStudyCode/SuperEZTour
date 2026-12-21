import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import Header from '../../components/layout/Header/Header';
import DestinationHeader from '../destinations/components/DestinationHeader/DestinationHeader';
import { VIETNAM_DESTINATIONS } from '../../data/vietnamDestinations';
import { normalizeDestinationSlug } from '../destinations/data/destinationRoutes.config';
import { useLanguage } from '../../context/LanguageContext';
import { useConsultation } from '../../context/ConsultationContext';
import { BlogCategoryIcon } from './BlogIcons';
import { resolveBlogMedia } from './blogMedia';
import { getBlogDestinationConfig, resolveDisplayCategories } from './blogDestinationConfig';
import { useBlogSeo } from './useBlogSeo';
import {
  getServiceCategoryMeta,
  loadBlogArticleDetail,
  loadBlogListing,
  resolveLiveRelatedProducts,
} from './blogApi';
import './SignatureTravelJournal.css';

function isReducedMotionPreferred() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const COPY = Object.freeze({
  vi: {
    eyebrow: 'SUPER EZ TOUR · TRAVEL JOURNAL',
    globalHeading: 'Việt Nam qua từng câu chuyện',
    globalSub: 'Cẩm nang du lịch tuyển chọn, ẩm thực bản địa và kinh nghiệm hành trình riêng.',
    destHeading: (name) => `${name} qua từng câu chuyện`,
    destSub: 'Hiểu thêm về điểm đến. Tận hưởng trọn vẹn chuyến đi.',
    search: 'Tìm cẩm nang, địa điểm, ẩm thực…',
    clear: 'Xóa',
    all: 'Tất cả',
    allDestinations: 'Tất cả điểm đến',
    feat: 'Bài viết nổi bật',
    read: 'Đọc bài viết',
    collection: 'Khám phá thêm những câu chuyện',
    result: 'bài viết',
    more: 'Xem thêm',
    less: 'Thu gọn',
    nothing: 'Không tìm thấy bài viết phù hợp.',
    emptyDestTitle: (name) => `Chưa có bài viết đã xuất bản cho ${name}`,
    emptyDestBody:
      'Đội ngũ biên tập đang hoàn thiện các bài viết chuyên sâu cho điểm đến này. Bạn có thể khám phá dịch vụ hoặc đọc Travel Journal Đà Nẵng.',
    exploreDaNangJournal: 'Xem Travel Journal Đà Nẵng',
    minute: 'phút đọc',
    draft: 'Bản duyệt nội dung · Chưa xuất bản',
    back: 'Quay lại Travel Journal',
    toc: 'Mục lục',
    related: 'Bài viết liên quan',
    services: 'Dịch vụ liên quan',
    serviceText: 'Khám phá sản phẩm và điều kiện thực tế trên trang dịch vụ.',
    sources: 'Nguồn tham khảo',
    illustration: 'Ảnh minh họa AI, không phải ảnh tư liệu tại địa điểm.',
    exploreRegion: 'Khám phá vùng đảo trên bản đồ',
    link: 'Khám phá dịch vụ',
    viewProduct: 'Xem sản phẩm',
    copy: 'Sao chép liên kết',
    copied: 'Đã sao chép',
    categories: 'Chuyên mục',
    sortFeatured: 'Nổi bật',
    sortNewest: 'Mới xuất bản',
    notFoundTitle: 'Không tìm thấy bài viết',
    notFoundBody: 'Bài viết bạn tìm hiện không khả dụng hoặc chưa được xuất bản công khai.',
  },
  ko: {
    eyebrow: 'SUPER EZ TOUR · TRAVEL JOURNAL',
    globalHeading: '이야기로 만나는 베트남',
    globalSub: '프라이빗 여행을 위한 선별 가이드, 미식, 그리고 현지의 이야기.',
    destHeading: (name) => `이야기로 만나는 ${name}`,
    destSub: '여행지를 더 깊이 이해하고, 나만의 여행을 온전히 즐겨 보세요.',
    search: '여행 가이드, 명소, 미식 검색…',
    clear: '지우기',
    all: '전체',
    allDestinations: '전체 여행지',
    feat: '추천 글',
    read: '글 읽기',
    collection: '더 많은 여행 이야기',
    result: '개의 글',
    more: '더 보기',
    less: '접기',
    nothing: '검색 조건에 맞는 글이 없습니다.',
    emptyDestTitle: (name) => `${name}의 게시된 글이 아직 없습니다`,
    emptyDestBody:
      '편집팀이 해당 여행지의 가이드를 준비 중입니다. 다낭 트래블 저널 또는 여행 상품을 먼저 살펴보세요.',
    exploreDaNangJournal: '다낭 트래블 저널 보기',
    minute: '분 읽기',
    draft: '콘텐츠 검토본 · 미게시',
    back: '트래블 저널로 돌아가기',
    toc: '목차',
    related: '관련 글',
    services: '관련 여행 상품',
    serviceText: '여행 상품 화면에서 실제 상품과 이용 조건을 확인하세요.',
    sources: '참고 자료',
    illustration: 'AI로 제작한 예시 이미지이며 현지 기록 사진이 아닙니다.',
    exploreRegion: '지도에서 지역 탐험하기',
    link: '여행 상품 둘러보기',
    viewProduct: '상품 상세 보기',
    copy: '링크 복사',
    copied: '복사 완료',
    categories: '카테고리',
    sortFeatured: '추천순',
    sortNewest: '최신 게시순',
    notFoundTitle: '글을 찾을 수 없습니다',
    notFoundBody: '요청하신 글이 존재하지 않거나 아직 공개 게시되지 않았습니다.',
  },
});

const PAGE_STEP = 9;
const listingScrollMemory = new Map();

function normalizeSearch(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function getDestinationMeta(destSlug) {
  if (!destSlug) return null;
  const canonical = normalizeDestinationSlug(destSlug);
  const found = VIETNAM_DESTINATIONS.find((d) => d.id === canonical);
  if (found) {
    return {
      id: found.id,
      slug: found.id,
      name: found.nameVi,
      nameVi: found.nameVi,
      nameKr: found.nameKr,
    };
  }
  return { id: canonical, slug: canonical, name: canonical, nameVi: canonical, nameKr: canonical };
}

function formatPublishDate(iso, locale) {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return String(iso).slice(0, 10);
  }
}

function LightboxDialog({ image, onClose, closeLabel }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!image) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        closeBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [image, onClose]);

  if (!image) return null;
  return (
    <div
      className="stj-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={image.alt || 'Image preview'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        ref={closeBtnRef}
        type="button"
        className="stj-lightbox__close"
        aria-label={closeLabel}
        onClick={onClose}
      >
        <X size={22} aria-hidden="true" />
      </button>
      <img src={image.src} alt={image.alt || ''} />
      {image.caption && <p className="stj-lightbox__caption">{image.caption}</p>}
    </div>
  );
}

/* ============================================================================
   1. BLOG LISTING PAGE (Global `/blog` & Destination `/destinations/:slug/blog`)
   ============================================================================ */
export function BlogListingPage({ destinationMode = false }) {
  const { slug: routeSlug } = useParams();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { language } = useLanguage();
  const { openNewConsultation } = useConsultation();
  const locale = language === 'vi' ? 'vi' : 'ko';
  const copy = COPY[locale];

  const destinationId = destinationMode ? normalizeDestinationSlug(routeSlug || 'da-nang') : null;
  const destCfg = useMemo(() => getBlogDestinationConfig(destinationId), [destinationId]);
  const destMeta = useMemo(() => getDestinationMeta(destinationId), [destinationId]);
  const destName = destMeta ? (locale === 'ko' ? destMeta.nameKr : destMeta.nameVi) : '';

  const activeCategory = searchParams.get('category') || 'all';
  const query = searchParams.get('q') || '';
  const selectedGlobalDest = searchParams.get('destination') || 'all';
  const sortMode = searchParams.get('sort') || 'featured';
  const [limit, setLimit] = useState(PAGE_STEP);

  const [state, setState] = useState({
    loading: true,
    categories: [],
    articles: [],
    isDraftPreview: false,
    source: '',
  });

  const catHolderRef = useRef(null);
  const catTrackRef = useRef(null);
  const catBtnRefs = useRef(new Map());
  const sliderRef = useRef(null);
  const sliderInitializedRef = useRef(false);
  const resultsWrapRef = useRef(null);
  const prevCategoryRef = useRef(activeCategory);
  const [stickyTopPx, setStickyTopPx] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth <= 900 ? 56 : 62,
  );
  const [headerHidden, setHeaderHidden] = useState(false);

  // Sync Sticky Sub-Navbar flush with Main Navbar (0px gap when visible or hidden on scroll)
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const findHeader = () => document.querySelector('.dest-header, .site-header');
    let headerEl = findHeader();

    const syncStickyOffset = () => {
      headerEl = headerEl && headerEl.isConnected ? headerEl : findHeader();
      if (!headerEl) return;
      const hidden =
        headerEl.classList.contains('dest-header-hidden') ||
        headerEl.classList.contains('header-hidden');
      const h = Math.round(headerEl.getBoundingClientRect().height);
      setHeaderHidden(hidden);
      setStickyTopPx(hidden ? 0 : h);
    };

    syncStickyOffset();

    const mo = new MutationObserver(syncStickyOffset);
    if (headerEl) {
      mo.observe(headerEl, { attributes: true, attributeFilter: ['class'] });
    }
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncStickyOffset) : null;
    if (ro && headerEl) ro.observe(headerEl);
    window.addEventListener('resize', syncStickyOffset, { passive: true });
    window.addEventListener('scroll', syncStickyOffset, { passive: true });

    return () => {
      mo.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', syncStickyOffset);
      window.removeEventListener('scroll', syncStickyOffset);
    };
  }, [destinationMode]);

  useEffect(() => {
    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true }));
    loadBlogListing({ destination: destinationId, signal: controller.signal })
      .then((res) => {
        setState({
          loading: false,
          categories: res.categories || [],
          articles: res.articles || [],
          isDraftPreview: Boolean(res.isDraftPreview),
          source: res.source || '',
        });
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setState({ loading: false, categories: [], articles: [], isDraftPreview: false, source: 'error' });
        }
      });
    return () => controller.abort();
  }, [destinationId]);

  // Restore scroll when returning from an article via Back/Forward
  useEffect(() => {
    const saved = listingScrollMemory.get(location.pathname + location.search);
    if (typeof saved === 'number' && saved > 0) {
      window.requestAnimationFrame(() => window.scrollTo(0, saved));
    }
  }, [location.pathname, location.search]);

  const updateParams = useCallback(
    (patch) => {
      const next = new URLSearchParams(searchParams);
      for (const [k, v] of Object.entries(patch)) {
        if (!v || v === 'all' || (k === 'sort' && v === 'featured')) next.delete(k);
        else next.set(k, v);
      }
      setSearchParams(next, { replace: true });
      setLimit(PAGE_STEP);
    },
    [searchParams, setSearchParams],
  );

  // Category switch with smooth alignment to top of results below Main Navbar + Sticky Sub-Navbar
  const handleSelectCategory = useCallback(
    (nextCatId) => {
      updateParams({ category: nextCatId });

      const activeBtn = catBtnRefs.current.get(nextCatId);
      if (activeBtn && catTrackRef.current && catTrackRef.current.scrollWidth > catTrackRef.current.clientWidth + 4) {
        activeBtn.scrollIntoView({
          behavior: isReducedMotionPreferred() ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }

      window.requestAnimationFrame(() => {
        const anchor = document.getElementById('stj-results-anchor');
        if (!anchor) return;
        const barH = catHolderRef.current ? Math.round(catHolderRef.current.getBoundingClientRect().height) : 62;
        const headerEl = document.querySelector('.dest-header, .site-header');
        const isHidden = Boolean(
          headerEl &&
          (headerEl.classList.contains('dest-header-hidden') || headerEl.classList.contains('header-hidden')),
        );
        const visibleHeaderH = !isHidden && headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 0;
        const topOffset = visibleHeaderH + barH + 10;
        const anchorTop = anchor.getBoundingClientRect().top + window.scrollY;
        const targetY = Math.max(0, Math.round(anchorTop - topOffset));

        // Only scroll when user is scrolled past or away from the article list top
        if (Math.abs(window.scrollY - targetY) > 16) {
          window.scrollTo({
            top: targetY,
            behavior: isReducedMotionPreferred() ? 'auto' : 'smooth',
          });
        }
      });
    },
    [updateParams],
  );

  // Sliding Active Indicator measurement & smooth GSAP animation
  useLayoutEffect(() => {
    const track = catTrackRef.current;
    const slider = sliderRef.current;
    const activeBtn = catBtnRefs.current.get(activeCategory);
    if (!track || !slider || !activeBtn) return undefined;

    const syncSlider = (immediate = false) => {
      const x = activeBtn.offsetLeft;
      const y = activeBtn.offsetTop;
      const w = activeBtn.offsetWidth;
      const h = activeBtn.offsetHeight;
      if (w <= 0 || h <= 0) return;

      if (immediate || !sliderInitializedRef.current || isReducedMotionPreferred()) {
        gsap.set(slider, { x, y, width: w, height: h, opacity: 1 });
        sliderInitializedRef.current = true;
      } else {
        gsap.to(slider, {
          x,
          y,
          width: w,
          height: h,
          opacity: 1,
          duration: 0.36,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    };

    syncSlider(false);

    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => syncSlider(true));
    ro.observe(track);
    ro.observe(activeBtn);
    return () => ro.disconnect();
  }, [activeCategory, locale, state.categories.length]);

  // Subtle GSAP stagger reveal on category change (respects prefers-reduced-motion)
  useEffect(() => {
    if (prevCategoryRef.current === activeCategory) return undefined;
    prevCategoryRef.current = activeCategory;

    if (isReducedMotionPreferred() || !resultsWrapRef.current) return undefined;

    const ctx = gsap.context(() => {
      const targets = resultsWrapRef.current.querySelectorAll(
        '.stj-main-feature, .stj-small-feature, .stj-card',
      );
      if (!targets.length) return;
      gsap.fromTo(
        targets,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.38,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    }, resultsWrapRef);

    return () => ctx.revert();
  }, [activeCategory]);

  const hasPublishedDates = useMemo(
    () => state.articles.some((a) => Boolean(a.publishedAt)),
    [state.articles],
  );

  const filteredArticles = useMemo(() => {
    const nq = normalizeSearch(query);
    const list = state.articles.filter((a) => {
      if (!destinationMode && selectedGlobalDest !== 'all' && !a.destinationSlugs.includes(selectedGlobalDest)) {
        return false;
      }
      if (activeCategory !== 'all' && a.categoryId !== activeCategory) return false;
      if (!nq) return true;
      const corpus = normalizeSearch(
        [
          a.title?.vi,
          a.title?.ko,
          a.excerpt?.vi,
          a.excerpt?.ko,
          ...(a.sections?.vi || []).flatMap((s) => [s.heading, ...(s.paragraphs || [])]),
          ...(a.sections?.ko || []).flatMap((s) => [s.heading, ...(s.paragraphs || [])]),
        ].join(' '),
      );
      return corpus.includes(nq);
    });

    if (sortMode === 'newest' && hasPublishedDates) {
      return [...list].sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
    }
    return list;
  }, [state.articles, destinationMode, selectedGlobalDest, activeCategory, query, sortMode, hasPublishedDates]);

  const showSpotlight =
    activeCategory === 'all' &&
    !query.trim() &&
    (destinationMode || selectedGlobalDest === 'all');

  const spotlightArticles = useMemo(() => {
    if (!showSpotlight) return [];
    return state.articles
      .filter((a) => Number.isInteger(a.featuredOrder) && a.featuredOrder > 0)
      .sort((a, b) => a.featuredOrder - b.featuredOrder)
      .slice(0, 3);
  }, [state.articles, showSpotlight]);

  const spotlightIds = useMemo(() => new Set(spotlightArticles.map((a) => a.id)), [spotlightArticles]);

  const collectionArticles = useMemo(
    () => filteredArticles.filter((a) => !showSpotlight || !spotlightIds.has(a.id)),
    [filteredArticles, showSpotlight, spotlightIds],
  );

  const displayCategories = useMemo(
    () => resolveDisplayCategories(destinationId, state.categories, state.articles),
    [destinationId, state.categories, state.articles],
  );

  const categoryById = useMemo(() => {
    const map = new Map();
    for (const c of displayCategories) map.set(c.id, c);
    return map;
  }, [displayCategories]);

  const pageHeading = destinationMode
    ? destCfg?.heading?.[locale] || copy.destHeading(destName)
    : copy.globalHeading;
  const pageSub = destinationMode
    ? destCfg?.sub?.[locale] || copy.destSub
    : copy.globalSub;
  const basePath = destinationMode ? `/destinations/${destinationId}/blog` : '/blog';

  useBlogSeo({
    title: `${pageHeading} | Super EZ Tour`,
    description: pageSub,
    canonicalPath: basePath,
    imageUrl: spotlightArticles[0]
      ? resolveBlogMedia(spotlightArticles[0].coverMediaId, destinationId).src
      : '',
    locale,
    isDraft: state.isDraftPreview,
  });

  const rememberScrollAndNavigate = () => {
    listingScrollMemory.set(location.pathname + location.search, window.scrollY);
  };

  const articleHref = (a) => {
    const targetDest = destinationId || a.destinationSlugs?.[0];
    const path = destinationMode && targetDest ? `/destinations/${targetDest}/blog/${a.slug}` : `/blog/${a.slug}`;
    return `${path}${location.search}`;
  };

  const renderMeta = (a, isFeat = false) => {
    const catObj = categoryById.get(a.categoryId);
    const catLabel = catObj ? catObj.name?.[locale] || catObj.id : a.categoryId;
    const mins = a.readingMinutes?.[locale] || 1;
    const pubDate = formatPublishDate(a.publishedAt, locale);
    return (
      <div className="stj-meta">
        <span>
          {catLabel}
          {isFeat ? ` · ${copy.feat}` : ''}
        </span>
        <span className="stj-meta__time">
          {mins} {copy.minute}
          {pubDate ? ` · ${pubDate}` : ''}
        </span>
      </div>
    );
  };

  return (
    <div className="stj-page" lang={locale} data-blog-mode={destinationMode ? 'destination' : 'global'}>
      {destinationMode ? (
        <DestinationHeader destination={destMeta} onOpenConsultModal={openNewConsultation} />
      ) : (
        <Header onOpenQuoteModal={openNewConsultation} />
      )}

      {state.isDraftPreview && state.articles.length > 0 && (
        <div className="stj-notice" role="status">
          {copy.draft}
        </div>
      )}

      <main className="stj-main">
        <div className="stj-wrap stj-top">
          <div>
            <div className="stj-eyebrow">{copy.eyebrow}</div>
            <h1>{pageHeading}</h1>
            <p>{pageSub}</p>
          </div>

          <div className="stj-search-controls">
            <div className="stj-search">
              <Search size={19} className="stj-search__icon" aria-hidden="true" />
              <input
                id="stj-search-input"
                type="search"
                value={query}
                onChange={(e) => updateParams({ q: e.target.value })}
                placeholder={copy.search}
                aria-label={copy.search}
              />
              {query && (
                <button
                  type="button"
                  className="stj-search__clear"
                  onClick={() => updateParams({ q: '' })}
                >
                  {copy.clear}
                </button>
              )}
            </div>

            {(!destinationMode || hasPublishedDates) && (
              <div className="stj-dest-filter">
                {!destinationMode && (
                  <select
                    className="stj-select"
                    value={selectedGlobalDest}
                    onChange={(e) => updateParams({ destination: e.target.value })}
                    aria-label={copy.allDestinations}
                  >
                    <option value="all">{copy.allDestinations}</option>
                    {VIETNAM_DESTINATIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {locale === 'ko' ? d.nameKr : d.nameVi}
                      </option>
                    ))}
                  </select>
                )}
                {hasPublishedDates && (
                  <select
                    className="stj-select"
                    value={sortMode}
                    onChange={(e) => updateParams({ sort: e.target.value })}
                    aria-label="Sort articles"
                  >
                    <option value="featured">{copy.sortFeatured}</option>
                    <option value="newest">{copy.sortNewest}</option>
                  </select>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Category Sticky Sub-Navbar (60-64px Desktop · Icon Left / Label Right · Flush Sticky) */}
        {displayCategories.length > 0 && (
          <div
            ref={catHolderRef}
            className={`stj-category-holder ${headerHidden ? 'is-flush-top' : ''}`}
            style={{
              '--stj-sticky-top': `${stickyTopPx}px`,
              '--stj-cat-count': String(displayCategories.length + 1),
            }}
          >
            <div className="stj-wrap">
              <nav
                ref={catTrackRef}
                className={`stj-categories${displayCategories.length <= 7 ? ' stj-categories--compact' : ''}`}
                aria-label={copy.categories}
              >
                <span ref={sliderRef} className="stj-cat-slider" aria-hidden="true" />
                <button
                  ref={(el) => {
                    if (el) catBtnRefs.current.set('all', el);
                    else catBtnRefs.current.delete('all');
                  }}
                  type="button"
                  className={`stj-category ${activeCategory === 'all' ? 'is-active' : ''}`}
                  aria-pressed={activeCategory === 'all'}
                  onClick={() => handleSelectCategory('all')}
                >
                  <span className="stj-cat-icon" aria-hidden="true">
                    <BlogCategoryIcon categoryId="all" size={20} />
                  </span>
                  <span className="stj-cat-label">{copy.all}</span>
                </button>
                {displayCategories.map((cat) => (
                  <button
                    key={cat.id}
                    ref={(el) => {
                      if (el) catBtnRefs.current.set(cat.id, el);
                      else catBtnRefs.current.delete(cat.id);
                    }}
                    type="button"
                    className={`stj-category ${activeCategory === cat.id ? 'is-active' : ''}`}
                    aria-pressed={activeCategory === cat.id}
                    onClick={() => handleSelectCategory(cat.id)}
                  >
                    <span className="stj-cat-icon" aria-hidden="true">
                      <BlogCategoryIcon categoryId={cat.id} size={20} />
                    </span>
                    <span className="stj-cat-label">{cat.name?.[locale] || cat.id}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        )}

        <div id="stj-results-anchor" ref={resultsWrapRef} className="stj-wrap stj-results-wrap">
          {state.loading ? (
            <div className="stj-empty" style={{ marginTop: 28 }}>
              <p>...</p>
            </div>
          ) : state.articles.length === 0 ? (
            <div className="stj-empty" style={{ marginTop: 32, marginBottom: 48 }}>
              <h3>{destinationMode ? copy.emptyDestTitle(destName) : copy.nothing}</h3>
              <p>{copy.emptyDestBody}</p>
              <Link to="/destinations/da-nang/blog" className="stj-btn">
                <span>{copy.exploreDaNangJournal}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <>
              {/* Editorial Spotlight: 1 Main + 2 Side */}
              {showSpotlight && spotlightArticles.length >= 3 && (
                <section className="stj-spotlight" aria-label={copy.feat}>
                  {(() => {
                    const main = spotlightArticles[0];
                    const mainMedia = resolveBlogMedia(main.coverMediaId, destinationId || main.destinationSlugs?.[0]);
                    return (
                      <Link
                        to={articleHref(main)}
                        state={{ fromListing: location.pathname + location.search }}
                        onClick={rememberScrollAndNavigate}
                        className="stj-main-feature"
                      >
                        <div className="stj-image-clip stj-feature-photo">
                          <img
                            src={mainMedia.src}
                            alt={main.title?.[locale] || ''}
                            style={{ objectPosition: mainMedia.objectPosition || '50% 44%' }}
                            loading="eager"
                          />
                        </div>
                        <div className="stj-feature-text">
                          {renderMeta(main, true)}
                          <h2>{main.title?.[locale]}</h2>
                          <p>{main.excerpt?.[locale]}</p>
                          <span className="stj-read">
                            <span>{copy.read}</span>
                            <span className="stj-read__arrow" aria-hidden="true">
                              →
                            </span>
                          </span>
                        </div>
                      </Link>
                    );
                  })()}

                  <div className="stj-side">
                    {spotlightArticles.slice(1, 3).map((item) => {
                      const m = resolveBlogMedia(item.coverMediaId, destinationId || item.destinationSlugs?.[0]);
                      return (
                        <Link
                          key={item.id}
                          to={articleHref(item)}
                          state={{ fromListing: location.pathname + location.search }}
                          onClick={rememberScrollAndNavigate}
                          className="stj-small-feature"
                        >
                          <div className="stj-image-clip">
                            <img src={m.src} alt={item.title?.[locale] || ''} loading="eager" />
                          </div>
                          <div className="stj-feature-text">
                            {renderMeta(item, false)}
                            <h3>{item.title?.[locale]}</h3>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Collection Grid */}
              <section className="stj-collection" id="stj-collection">
                <div className="stj-section-head">
                  <h2>
                    {activeCategory === 'all'
                      ? copy.collection
                      : categoryById.get(activeCategory)?.name?.[locale] || activeCategory}
                  </h2>
                  <p>
                    {collectionArticles.length} {copy.result}
                  </p>
                </div>

                <div className="stj-article-grid">
                  {collectionArticles.length === 0 ? (
                    <div className="stj-empty">
                      <p>{copy.nothing}</p>
                    </div>
                  ) : (
                    collectionArticles.slice(0, limit).map((item) => {
                      const m = resolveBlogMedia(item.coverMediaId, destinationId || item.destinationSlugs?.[0]);
                      return (
                        <Link
                          key={item.id}
                          to={articleHref(item)}
                          state={{ fromListing: location.pathname + location.search }}
                          onClick={rememberScrollAndNavigate}
                          className="stj-card"
                        >
                          <div className="stj-image-clip">
                            <img src={m.src} alt={item.title?.[locale] || ''} loading="lazy" decoding="async" />
                          </div>
                          {renderMeta(item, false)}
                          <h3>{item.title?.[locale]}</h3>
                          <p>{item.excerpt?.[locale]}</p>
                          <span className="stj-read">
                            <span>{copy.read}</span>
                            <span className="stj-read__arrow" aria-hidden="true">
                              →
                            </span>
                          </span>
                        </Link>
                      );
                    })
                  )}
                </div>

                {(collectionArticles.length > limit || limit > PAGE_STEP) && (
                  <div className="stj-load-area">
                    {collectionArticles.length > limit && (
                      <button
                        type="button"
                        className="stj-btn stj-btn--outline"
                        onClick={() => setLimit((n) => n + PAGE_STEP)}
                      >
                        {copy.more} ↓
                      </button>
                    )}
                    {limit > PAGE_STEP && (
                      <button
                        type="button"
                        className="stj-btn stj-btn--outline"
                        onClick={() => {
                          setLimit(PAGE_STEP);
                          document.getElementById('stj-collection')?.scrollIntoView({ block: 'start' });
                        }}
                      >
                        {copy.less} ↑
                      </button>
                    )}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

/* ============================================================================
   2. ARTICLE DETAIL PAGE (`/blog/:slug` & `/destinations/:slug/blog/:articleSlug`)
   ============================================================================ */
export function BlogArticleDetailPage({ destinationMode = false }) {
  const { slug: routeDestOrArticle, articleSlug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { openNewConsultation } = useConsultation();
  const locale = language === 'vi' ? 'vi' : 'ko';
  const copy = COPY[locale];

  const destinationId = destinationMode ? normalizeDestinationSlug(routeDestOrArticle || 'da-nang') : null;
  const slug = destinationMode ? articleSlug : routeDestOrArticle;
  const destCfg = useMemo(() => getBlogDestinationConfig(destinationId), [destinationId]);
  const destMeta = useMemo(() => getDestinationMeta(destinationId || 'da-nang'), [destinationId]);

  const [state, setState] = useState({
    loading: true,
    article: null,
    relatedArticles: [],
    categories: [],
    isDraftPreview: false,
    notFound: false,
  });
  const [liveCatalog, setLiveCatalog] = useState({
    serviceMeta: null,
    commerceUrl: destCfg?.itineraryPath || '/destinations/da-nang/itinerary',
    products: [],
  });
  const [readPct, setReadPct] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState('');
  const [copied, setCopied] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const lightboxReturnRef = useRef(null);
  const articleBodyRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const controller = new AbortController();
    setState((prev) => ({ ...prev, loading: true, notFound: false }));
    setCopied(false);

    loadBlogArticleDetail({ slug, destination: destinationId, signal: controller.signal })
      .then((res) => {
        setState({
          loading: false,
          article: res.article || null,
          relatedArticles: res.relatedArticles || [],
          categories: res.categories || [],
          isDraftPreview: Boolean(res.isDraftPreview),
          notFound: Boolean(res.notFound || !res.article),
        });
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setState({ loading: false, article: null, relatedArticles: [], categories: [], isDraftPreview: false, notFound: true });
        }
      });

    return () => controller.abort();
  }, [slug, destinationId]);

  // Resolve real live Shared Catalog products for this article
  useEffect(() => {
    if (!state.article) return undefined;
    const controller = new AbortController();
    resolveLiveRelatedProducts(state.article, locale, controller.signal).then((res) => {
      setLiveCatalog(res);
    });
    return () => controller.abort();
  }, [state.article, locale]);

  const sections = useMemo(() => {
    if (!state.article) return [];
    const list = state.article.sections?.[locale];
    return Array.isArray(list) ? list : [];
  }, [state.article, locale]);

  // Reading progress bar + sticky TOC active section tracking
  useEffect(() => {
    if (!state.article || sections.length === 0) return undefined;
    setActiveSectionId(sections[0]?.id || '');

    const onScroll = () => {
      const bodyEl = articleBodyRef.current;
      if (bodyEl) {
        const start = bodyEl.offsetTop - 80;
        const end = start + bodyEl.offsetHeight - window.innerHeight / 3;
        const pct = Math.max(0, Math.min(100, ((window.scrollY - start) / Math.max(1, end - start)) * 100));
        setReadPct(pct);
      }

      let current = sections[0]?.id || '';
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el && el.getBoundingClientRect().top < 150) {
          current = sec.id;
        }
      }
      setActiveSectionId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [state.article, sections]);

  const article = state.article;
  const articleDestId = destinationId || article?.destinationSlugs?.[0] || null;
  const detailCategories = useMemo(
    () => resolveDisplayCategories(articleDestId, state.categories, article ? [article] : []),
    [articleDestId, state.categories, article],
  );
  const categoryNameOf = useCallback(
    (catId) => detailCategories.find((c) => c.id === catId)?.name?.[locale] || catId,
    [detailCategories, locale],
  );
  const heroMedia = useMemo(
    () => resolveBlogMedia(article?.coverMediaId, articleDestId),
    [article?.coverMediaId, articleDestId],
  );
  const inlineImages = useMemo(
    () =>
      (article?.inlineMediaIds || [])
        .filter((id) => id !== article?.coverMediaId)
        .map((id) => ({
          id,
          ...resolveBlogMedia(id, articleDestId),
          customCaption: article?.inlineCaptions?.[id]?.[locale] || '',
          customAlt: article?.inlineCaptions?.[id]?.alt?.[locale] || '',
        }))
        .filter((media) => media.src),
    [article?.inlineMediaIds, article?.coverMediaId, article?.inlineCaptions, articleDestId, locale],
  );

  const seoTitle = article?.seo?.[locale]?.title || (article ? `${article.title?.[locale]} | Super EZ Tour` : copy.notFoundTitle);
  const seoDesc = article?.seo?.[locale]?.description || article?.excerpt?.[locale] || '';
  const canonicalPath = destinationMode
    ? `/destinations/${destinationId}/blog/${slug}`
    : `/blog/${slug}`;

  useBlogSeo({
    title: seoTitle,
    description: seoDesc,
    canonicalPath,
    imageUrl: heroMedia.src,
    locale,
    isDraft: !article || article.status !== 'PUBLISHED',
    article,
  });

  const handleBack = () => {
    const fromListing = location.state?.fromListing;
    if (typeof fromListing === 'string' && fromListing.includes('/blog')) {
      navigate(fromListing);
      return;
    }
    const fallback = destinationMode ? `/destinations/${destinationId}/blog${location.search}` : `/blog${location.search}`;
    navigate(fallback);
  };

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(window.location.href)
        .then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2500);
        })
        .catch(() => { });
    }
  };

  const openLightbox = (src, alt, caption, triggerEl) => {
    lightboxReturnRef.current = triggerEl || document.activeElement;
    setLightboxImage({ src, alt, caption });
  };

  const closeLightbox = useCallback(() => {
    setLightboxImage(null);
    window.requestAnimationFrame(() => {
      lightboxReturnRef.current?.focus?.({ preventScroll: true });
    });
  }, []);

  const serviceMeta =
    liveCatalog.serviceMeta ||
    getServiceCategoryMeta(article?.relatedServiceCategory || 'private-tours', articleDestId || 'da-nang');
  const serviceMedia = resolveBlogMedia(serviceMeta.mediaId, articleDestId);
  const realPubDate = formatPublishDate(article?.publishedAt, locale);

  const renderRelatedServiceCard = (className = 'stj-service') => (
    <div className={className}>
      <div className="stj-meta">{copy.services}</div>
      {article?.discoveryLink?.href && (
        <Link to={article.discoveryLink.href} className="stj-discovery-link">
          <span>{article.discoveryLink.label?.[locale] || copy.exploreRegion}</span>
          <span aria-hidden="true">→</span>
        </Link>
      )}
      {liveCatalog.products.length > 0 ? (
        liveCatalog.products.map((prod) => (
          <div key={prod.id} style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 10, borderBottom: '1px solid #ece8df' }}>
            {prod.coverSrc && (
              <div className="stj-service__img">
                <img src={prod.coverSrc} alt={prod.title} loading="lazy" />
              </div>
            )}
            <h3>{prod.title}</h3>
            {prod.price?.primary && (
              <div className="stj-service__price">
                {prod.price.primary}
                {prod.price.basis && <small>{prod.price.basis}</small>}
              </div>
            )}
            <Link to={prod.detailUrl} className="stj-btn">
              {copy.viewProduct} →
            </Link>
          </div>
        ))
      ) : (
        <>
          <div className="stj-service__img">
            <img src={serviceMedia.src} alt={serviceMeta[locale]} loading="lazy" />
          </div>
          <h3>{serviceMeta[locale]}</h3>
          <p>{copy.serviceText}</p>
        </>
      )}
      <Link to={liveCatalog.commerceUrl} className="stj-btn stj-btn--outline">
        {copy.link} →
      </Link>
    </div>
  );

  return (
    <div className="stj-page" lang={locale} data-blog-mode={destinationMode ? 'destination-article' : 'global-article'}>
      {destinationMode ? (
        <DestinationHeader destination={destMeta} onOpenConsultModal={openNewConsultation} />
      ) : (
        <Header onOpenQuoteModal={openNewConsultation} />
      )}

      {article && <div className="stj-progress" style={{ width: `${readPct}%` }} aria-hidden="true" />}

      {state.isDraftPreview && article && (
        <div className="stj-notice" role="status">
          {copy.draft}
        </div>
      )}

      <main className="stj-main stj-wrap">
        {state.loading ? (
          <div className="stj-empty" style={{ margin: '36px 0' }}>
            <p>...</p>
          </div>
        ) : state.notFound || !article ? (
          <div className="stj-empty" style={{ margin: '48px 0' }}>
            <h3>{copy.notFoundTitle}</h3>
            <p>{copy.notFoundBody}</p>
            <button type="button" className="stj-btn" onClick={handleBack}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{copy.back}</span>
            </button>
          </div>
        ) : (
          <>
            <div className="stj-article-top">
              <button type="button" className="stj-back" onClick={handleBack}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span>{copy.back}</span>
              </button>

              <div className="stj-meta">
                <span>{categoryNameOf(article.categoryId)}</span>
                <span className="stj-meta__time">
                  {article.readingMinutes?.[locale] || 1} {copy.minute}
                </span>
              </div>

              <h1>{article.title?.[locale]}</h1>
              <p className="stj-lede">{article.excerpt?.[locale]}</p>

              <div className="stj-byline">
                <span>{article.author}</span>
                <span aria-hidden="true">·</span>
                <span>{realPubDate || copy.draft}</span>
                <span aria-hidden="true">·</span>
                <button type="button" className="stj-copy-btn" onClick={handleCopyLink}>
                  {copied ? copy.copied : copy.copy}
                </button>
              </div>
            </div>

            {heroMedia.src && (
              <>
                <div className="stj-article-hero">
                  <img
                    src={heroMedia.src}
                    alt={article.title?.[locale] || ''}
                    className="stj-zoom"
                    tabIndex={0}
                    role="button"
                    aria-label={article.title?.[locale] || 'Zoom image'}
                    onClick={(e) =>
                      openLightbox(
                        heroMedia.src,
                        article.title?.[locale] || '',
                        heroMedia.isAiIllustration ? copy.illustration : '',
                        e.currentTarget,
                      )
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openLightbox(
                          heroMedia.src,
                          article.title?.[locale] || '',
                          heroMedia.isAiIllustration ? copy.illustration : '',
                          e.currentTarget,
                        );
                      }
                    }}
                  />
                </div>
                {heroMedia.isAiIllustration && <small className="stj-image-note">{copy.illustration}</small>}
              </>
            )}

            <div className="stj-reading-layout">
              <article className="stj-prose" id="articleBody" ref={articleBodyRef}>
                {sections.map((sec, idx) => (
                  <section key={sec.id} id={sec.id}>
                    <h2>{sec.heading}</h2>
                    {(sec.paragraphs || []).map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                    {inlineImages.filter((_, i) => Math.min(i, sections.length - 1) === idx).map((inlineMedia) => {
                      const figCaption = [
                        inlineMedia.customCaption,
                        inlineMedia.isAiIllustration ? copy.illustration : '',
                      ]
                        .filter(Boolean)
                        .join(' · ');
                      const figAlt = inlineMedia.customAlt || inlineMedia.alt?.[locale] || sec.heading || '';
                      return (
                        <figure key={inlineMedia.src}>
                          <img
                            src={inlineMedia.src}
                            alt={figAlt}
                            className="stj-zoom"
                            loading="lazy"
                            onClick={(e) =>
                              openLightbox(inlineMedia.src, figAlt, figCaption, e.currentTarget)
                            }
                          />
                          {figCaption && <figcaption>{figCaption}</figcaption>}
                        </figure>
                      );
                    })}
                  </section>
                ))}

                {Array.isArray(article.sources) && article.sources.length > 0 && (
                  <div className="stj-sources">
                    <h3>{copy.sources}</h3>
                    {article.sources.map((src, idx) => (
                      <a key={idx} href={src.url} target="_blank" rel="noopener noreferrer">
                        {src.name} ↗
                      </a>
                    ))}
                  </div>
                )}

                <div className="stj-mobile-service">{renderRelatedServiceCard('stj-service')}</div>
              </article>

              <aside className="stj-sidebar">
                {sections.length > 0 && (
                  <nav className="stj-toc" aria-label={copy.toc}>
                    <h3>{copy.toc}</h3>
                    {sections.map((sec) => (
                      <a
                        key={sec.id}
                        href={`#${sec.id}`}
                        className={activeSectionId === sec.id ? 'is-active' : ''}
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                      >
                        {sec.heading}
                      </a>
                    ))}
                  </nav>
                )}

                {renderRelatedServiceCard('stj-service')}
              </aside>
            </div>

            {state.relatedArticles.length > 0 && (
              <section className="stj-related" aria-label={copy.related}>
                <div className="stj-section-head">
                  <h2>{copy.related}</h2>
                </div>
                <div className="stj-article-grid">
                  {state.relatedArticles.map((rel) => {
                    const relDest = destinationId || rel.destinationSlugs?.[0];
                    const m = resolveBlogMedia(rel.coverMediaId, relDest);
                    const relHref = destinationMode
                      ? `/destinations/${destinationId}/blog/${rel.slug}`
                      : `/blog/${rel.slug}`;
                    return (
                      <Link key={rel.id} to={relHref} className="stj-card">
                        <div className="stj-image-clip">
                          <img src={m.src} alt={rel.title?.[locale] || ''} loading="lazy" />
                        </div>
                        <div className="stj-meta">
                          <span>{categoryNameOf(rel.categoryId)}</span>
                          <span className="stj-meta__time">
                            {rel.readingMinutes?.[locale] || 1} {copy.minute}
                          </span>
                        </div>
                        <h3>{rel.title?.[locale]}</h3>
                        <p>{rel.excerpt?.[locale]}</p>
                        <span className="stj-read">
                          <span>{copy.read}</span>
                          <span className="stj-read__arrow" aria-hidden="true">
                            →
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <LightboxDialog
        image={lightboxImage}
        onClose={closeLightbox}
        closeLabel={locale === 'ko' ? '닫기' : 'Đóng'}
      />
    </div>
  );
}

export default BlogListingPage;
