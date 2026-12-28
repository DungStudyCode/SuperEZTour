import React, { useEffect, useLayoutEffect, useState, useMemo, useRef, Suspense } from 'react';
import { useParams, useLocation, useNavigationType, Link, Navigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VIETNAM_DESTINATIONS } from '../../data/vietnamDestinations';
import { useLanguage } from '../../context/LanguageContext';
import { useConsultation } from '../../context/ConsultationContext';
import { TripBuilderProvider } from './context/TripBuilderContext';
import { initSmoothScroll, destroySmoothScroll, getLenis } from '../../utils/lenisManager';
import { readCurrentScrollY } from '../../hooks/useNavbarScroll';
import { lazyWithRetry, SmartLoadingShell } from '../../core/performance';
import {
  cancelScheduledScrollTriggerRefresh,
  scheduleScrollTriggerRefresh,
} from './components/DaNang/ViewportLazySection';
import {
  isSplitExperienceDestination,
  normalizeDestinationSlug,
  resolveDestinationHashRedirect,
} from './data/destinationRoutes.config';
import { marketplaceEnabled, marketplacePath } from '../../pages/Marketplace/paths';
import TravelStyleDiscovery from '../commerce/TravelStyleDiscovery';
import DestinationHeader from './components/DestinationHeader/DestinationHeader';
import './styles/destination-theme.css';

const IslandCatalog = React.lazy(() => import('./PhuQuocCatalog'));

gsap.registerPlugin(ScrollTrigger);

// Strictly separate async chunks: Discovery & Itinerary never bundle or mount simultaneously
const loadHanoiPage = () => import('./components/Hanoi/HanoiExperiencePage');
const loadDaNangDiscoveryPage = () => import('./components/DaNang/DaNangDiscoveryPage');
const loadDaNangItineraryPage = () => import('./components/DaNang/DaNangItineraryPage');
const loadPhuQuocDiscoveryPage = () => import('./components/PhuQuoc/PhuQuocDiscoveryPage');
const loadPhuQuocItineraryPage = () => import('./components/PhuQuoc/PhuQuocItineraryPage');

const HanoiExperiencePage = lazyWithRetry(loadHanoiPage);
const DaNangDiscoveryPage = lazyWithRetry(loadDaNangDiscoveryPage);
const DaNangItineraryPage = lazyWithRetry(loadDaNangItineraryPage);
const PhuQuocDiscoveryPage = lazyWithRetry(loadPhuQuocDiscoveryPage);
const PhuQuocItineraryPage = lazyWithRetry(loadPhuQuocItineraryPage);
const SharedSignatureBrandEnding = lazyWithRetry(
  () => import('./components/BrandEnding/SharedSignatureBrandEnding')
);

// Bounded LRU module caches prevent unbounded memory growth across long SPA sessions
const MAX_CONFIG_CACHE_ENTRIES = 3;
const MAX_SCROLL_MEMORY_ENTRIES = 20;
const destinationConfigCache = new Map();

// Per-route scroll restoration memory (keyed by history key & pathname)
const routeScrollMemoryByKey = new Map();
const routeScrollMemoryByPath = new Map();

function setBoundedMapEntry(map, key, value, limit) {
  if (!key) return;
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  while (map.size > limit) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
}

function saveRouteScrollPosition(historyKey, pathname) {
  if (typeof window === 'undefined') return;
  const y = Math.max(0, Math.round(readCurrentScrollY()));
  if (historyKey) setBoundedMapEntry(routeScrollMemoryByKey, historyKey, y, MAX_SCROLL_MEMORY_ENTRIES);
  if (pathname) setBoundedMapEntry(routeScrollMemoryByPath, pathname, y, MAX_SCROLL_MEMORY_ENTRIES);
}

function readSavedRouteScrollPosition(historyKey, pathname) {
  if (historyKey && routeScrollMemoryByKey.has(historyKey)) {
    return routeScrollMemoryByKey.get(historyKey);
  }
  if (pathname && routeScrollMemoryByPath.has(pathname)) {
    return routeScrollMemoryByPath.get(pathname);
  }
  return 0;
}

function cleanupOrphanedScrollTriggers() {
  try {
    const all = ScrollTrigger.getAll();
    for (const st of all) {
      const trig = st?.trigger;
      if (!trig || (trig instanceof Element && !trig.isConnected)) {
        st.kill(true);
      }
    }
    ScrollTrigger.clearScrollMemory?.();
  } catch {
    // Ignore GSAP cleanup errors during unmount
  }
}

function resolvePublishedDestinationKey(slug) {
  const canonical = normalizeDestinationSlug(slug);
  if (canonical === 'ha-noi' || canonical === 'da-nang' || canonical === 'phu-quoc') {
    return canonical;
  }
  return null;
}

const DestinationPage = ({ slugProp, mode = 'discovery' }) => {
  const { slug: routeSlug } = useParams();
  const location = useLocation();
  const navigationType = useNavigationType();

  const slug = slugProp || routeSlug || 'da-nang';
  const publishedKey = resolvePublishedDestinationKey(slug);
  const isSplitEnabled = Boolean(publishedKey && isSplitExperienceDestination(publishedKey));
  const effectiveMode = isSplitEnabled && mode === 'itinerary' ? 'itinerary' : 'discovery';
  const routeInstanceKey = `${publishedKey || slug}:${effectiveMode}`;

  const { language, isKorean } = useLanguage();
  const { openNewConsultation } = useConsultation();

  const restoreTimersRef = useRef([]);

  const [configLoader, setConfigLoader] = useState(() =>
    publishedKey ? destinationConfigCache.get(publishedKey) || null : null
  );

  // 0. LEGACY HASH COMPATIBILITY REDIRECT (e.g. /destinations/da-nang#accommodation -> /destinations/da-nang/itinerary#accommodation)
  const pendingHashRedirect = useMemo(() => {
    if (!publishedKey || !isSplitEnabled || !location.hash) return null;
    return resolveDestinationHashRedirect(publishedKey, effectiveMode, location.hash);
  }, [publishedKey, isSplitEnabled, effectiveMode, location.hash]);

  // Dynamically load ONLY the active destination's configuration + active route page chunk in parallel
  useEffect(() => {
    let cancelled = false;
    if (!publishedKey) {
      setConfigLoader(null);
      return undefined;
    }

    // Kick off ONLY the active route's chunk in parallel with config (never preload sibling heavy bundle)
    if (publishedKey === 'ha-noi') {
      loadHanoiPage();
    } else if (publishedKey === 'phu-quoc') {
      if (effectiveMode === 'itinerary') {
        loadPhuQuocItineraryPage();
      } else {
        loadPhuQuocDiscoveryPage();
      }
    } else if (effectiveMode === 'itinerary') {
      loadDaNangItineraryPage();
    } else {
      loadDaNangDiscoveryPage();
    }

    const cached = destinationConfigCache.get(publishedKey);
    if (cached) {
      setConfigLoader(cached);
      return undefined;
    }

    const load =
      publishedKey === 'ha-noi'
        ? import('./data/ha-noi.config.js').then((m) => ({
            key: 'ha-noi',
            getConfig: m.getLocalizedHaNoiConfig,
          }))
        : publishedKey === 'phu-quoc'
          ? import('./data/phu-quoc.config.js').then((m) => ({
              key: 'phu-quoc',
              getConfig: m.getLocalizedPhuQuocConfig,
            }))
          : import('./data/da-nang.config.js').then((m) => ({
              key: 'da-nang',
              getConfig: m.getLocalizedDaNangConfig,
            }));

    load.then((entry) => {
      setBoundedMapEntry(destinationConfigCache, publishedKey, entry, MAX_CONFIG_CACHE_ENTRIES);
      if (!cancelled) {
        setConfigLoader(entry);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [publishedKey, effectiveMode]);

  // Synchronous localization lookup on language toggle — zero remount, zero scroll reset
  const destination = useMemo(() => {
    if (!publishedKey || !configLoader || configLoader.key !== publishedKey) return null;
    return configLoader.getConfig(language);
  }, [publishedKey, configLoader, language]);

  const isLoadingPublished = Boolean(
    publishedKey && (!configLoader || configLoader.key !== publishedKey)
  );
  const destinationMeta = VIETNAM_DESTINATIONS.find((d) => d.id === (publishedKey || slug)) || null;

  // Reset scroll synchronously before paint on PUSH/REPLACE (or keep ready for POP restoration)
  useLayoutEffect(() => {
    if (typeof window === 'undefined' || pendingHashRedirect) return;
    if (location.hash) return;
    if (navigationType !== 'POP') {
      window.scrollTo(0, 0);
    }
  }, [routeInstanceKey, location.hash, navigationType, pendingHashRedirect]);

  // 1. ROUTE LIFECYCLE: Smooth Scroll, Scroll Restoration (POP) & Strict GSAP/Lenis Cleanup
  useEffect(() => {
    if (typeof window === 'undefined' || pendingHashRedirect) return undefined;

    const currentKey = location.key;
    const currentPath = location.pathname;

    // Clear any leftover scroll restoration timers
    for (const tid of restoreTimersRef.current) {
      window.clearTimeout(tid);
    }
    restoreTimersRef.current = [];

    // Ensure any stale triggers from an unmounted sibling route are purged
    cleanupOrphanedScrollTriggers();

    const lenis = initSmoothScroll();

    const hasHash = Boolean(location.hash);
    const isPqMobileManaged =
      publishedKey === 'phu-quoc' &&
      (currentPath === '/destinations/phu-quoc' ||
        currentPath === '/destinations/phu-quoc/itinerary') &&
      window.matchMedia('(max-width: 767px)').matches;
    const savedY =
      !isPqMobileManaged && navigationType === 'POP'
        ? readSavedRouteScrollPosition(currentKey, currentPath)
        : 0;

    if (isPqMobileManaged && navigationType === 'POP') {
      // PhuQuocDiscoveryPage owns deterministic section-anchored POP restoration on mobile <= 767px.
    } else if (!hasHash && navigationType === 'POP' && savedY > 40) {
      // Reveal lazy sections so scroll height matches the previous visit before restoring
      if (savedY > window.innerHeight * 0.7) {
        window.dispatchEvent(new Event('superez:reveal-destination-sections'));
      }

      const applyRestoredScroll = () => {
        const activeLenis = getLenis();
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        if (activeLenis && typeof activeLenis.scrollTo === 'function') {
          activeLenis.resize();
          activeLenis.scrollTo(savedY, { immediate: true, force: true });
        } else {
          window.scrollTo({ top: savedY, behavior: 'auto' });
        }
      };

      applyRestoredScroll();
      restoreTimersRef.current.push(window.setTimeout(applyRestoredScroll, 180));
      restoreTimersRef.current.push(window.setTimeout(applyRestoredScroll, 520));
    } else if (!hasHash && !isPqMobileManaged) {
      window.scrollTo(0, 0);
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(0, { immediate: true, force: true });
      }
    }

    // Track scroll position continuously so Browser Back/Forward restores accurately
    let scrollSaveRaf = 0;
    const onTrackScroll = () => {
      if (scrollSaveRaf) return;
      scrollSaveRaf = window.requestAnimationFrame(() => {
        scrollSaveRaf = 0;
        saveRouteScrollPosition(currentKey, currentPath);
      });
    };
    window.addEventListener('scroll', onTrackScroll, { passive: true });
    lenis?.on?.('scroll', onTrackScroll);

    return () => {
      if (scrollSaveRaf) window.cancelAnimationFrame(scrollSaveRaf);
      for (const tid of restoreTimersRef.current) {
        window.clearTimeout(tid);
      }
      restoreTimersRef.current = [];

      saveRouteScrollPosition(currentKey, currentPath);
      window.removeEventListener('scroll', onTrackScroll);
      lenis?.off?.('scroll', onTrackScroll);

      cancelScheduledScrollTriggerRefresh();
      destroySmoothScroll();
      // Allow child component cleanups (ctx.revert / mm.revert / WebGL dispose) to finish, then sweep orphans
      window.requestAnimationFrame(() => {
        cleanupOrphanedScrollTriggers();
      });
    };
  }, [routeInstanceKey, location.key, location.pathname, location.hash, navigationType, pendingHashRedirect, publishedKey]);

  // 2. LANGUAGE & SEO METADATA LIFECYCLE
  useEffect(() => {
    const origTitle = document.title;
    const origLang = document.documentElement.lang;

    if (!destination) {
      const destTitle = isKorean
        ? destinationMeta?.nameKr || slug
        : destinationMeta?.nameVi || slug;
      document.title = `${destTitle} — Super EZ Tour | Tour Riêng 100%`;
      document.documentElement.lang = isKorean ? 'ko' : 'vi';
      return () => {
        document.title = origTitle;
        document.documentElement.lang = origLang || 'ko';
      };
    }

    const destTitle = isKorean
      ? destination.nameKr || destination.name
      : destination.name || destination.nameVi || destination.nameKr;

    if (effectiveMode === 'itinerary') {
      document.title = isKorean
        ? `${destTitle} 여행 상품 둘러보기 · 프라이빗 서비스 | Super EZ Tour`
        : `${destTitle} — Khám phá dịch vụ & Tour Riêng | Super EZ Tour`;
    } else {
      document.title = isKorean
        ? `${destTitle} — 럭셔리 프라이빗 맞춤 여행 | Super EZ Tour`
        : `${destTitle} — Khám phá Trải nghiệm 3D | Super EZ Tour - Tour Riêng 100%`;
    }

    document.documentElement.lang = isKorean ? 'ko' : 'vi';

    return () => {
      document.title = origTitle;
      document.documentElement.lang = origLang || 'ko';
    };
  }, [destination, effectiveMode, isKorean, destinationMeta, slug]);

  // 3. SINGLE DEBOUNCED LAYOUT-AWARE SCROLLTRIGGER REFRESH (Handles mount & KO <-> VI toggle)
  useEffect(() => {
    if (!destination) return undefined;
    let isCancelled = false;

    const triggerRefresh = () => {
      if (!isCancelled) scheduleScrollTriggerRefresh(120);
    };

    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(triggerRefresh).catch(triggerRefresh);
    } else {
      triggerRefresh();
    }

    return () => {
      isCancelled = true;
    };
  }, [language, destination, effectiveMode]);

  if (pendingHashRedirect) {
    return <Navigate to={pendingHashRedirect} replace />;
  }

  if (isLoadingPublished) {
    return <SmartLoadingShell variant={effectiveMode === 'itinerary' ? 'local' : 'signature'} />;
  }

  if (!destination) {
    const destName = isKorean
      ? destinationMeta?.nameKr || slug
      : destinationMeta?.nameVi || slug;
    const regionName = isKorean
      ? destinationMeta?.regionKr || ''
      : destinationMeta?.regionVi || '';

    return (
      <div className="dest-discovery-shell" data-destination-mode="discovery">
        <DestinationHeader
          destination={destinationMeta || { id: slug, name: destName, nameKr: destName }}
          onOpenConsultModal={openNewConsultation}
        />
        {marketplaceEnabled && slug === 'phu-quoc' ? (
          <Suspense fallback={<div role="status">{isKorean ? '상품을 불러오는 중입니다…' : 'Đang tải sản phẩm…'}</div>}>
            <IslandCatalog locale={isKorean ? 'ko' : 'vi'} title={destName} />
          </Suspense>
        ) : (
        <div className="dest-coming-soon-wrapper">
          <div className="dest-coming-soon-card">
            <span className="dest-coming-soon-kicker">
              SUPER EZ TOUR {regionName ? `· ${regionName}` : ''}
            </span>
            <h1 className="dest-coming-soon-title">{destName}</h1>
            <p className="dest-coming-soon-lead">
              {isKorean
                ? `${destName} 3D 인터랙티브 가상 체험 페이지가 곧 공개됩니다.`
                : `Trải nghiệm tương tác 3D ${destName} đang được hoàn thiện và sẽ sớm ra mắt.`}
            </p>
            <p className="dest-coming-soon-desc">
              {isKorean
                ? '슈퍼이지투어는 100% 프라이빗 맞춤 여행 전문 여행사입니다. 지금 1:1 전담 컨시어지와 맞춤 일정을 설계해보세요.'
                : 'Super EZ Tour chuyên thiết kế tour riêng 100% theo yêu cầu. Quý khách có thể nhận tư vấn và thiết kế lịch trình riêng ngay hôm nay.'}
            </p>
            {destinationMeta && <TravelStyleDiscovery destination={destinationMeta.id} />}
            <div className="dest-coming-soon-actions">
              {marketplaceEnabled && destinationMeta && (
                <Link
                  className="dest-coming-soon-btn"
                  to={`${marketplacePath}?destination=${encodeURIComponent(destinationMeta.id)}`}
                >
                  {isKorean ? '여행 상품' : 'Sản phẩm du lịch'}
                </Link>
              )}
              <button
                type="button"
                className="dest-coming-soon-btn primary"
                onClick={() =>
                  openNewConsultation({
                    source: 'destination-page',
                    destinationId: destinationMeta?.id || slug,
                  })
                }
              >
                {isKorean ? '1:1 맞춤 여행 무료 상담' : 'Nhận tư vấn hành trình riêng'}
              </button>
              <Link to="/" className="dest-coming-soon-btn secondary">
                {isKorean ? '홈으로 돌아가기' : 'Về trang chủ'}
              </Link>
            </div>
          </div>
        </div>

        )}
        {/* Shared Signature Brand Ending (WEB-UX-16 · Unified across all 10 Destination Discovery Pages) */}
        <Suspense
          fallback={
            <section
              id="final-cta"
              style={{ minHeight: '100vh', background: '#051122' }}
              aria-busy="true"
            />
          }
        >
          <SharedSignatureBrandEnding id="final-cta" />
        </Suspense>
      </div>
    );
  }

  return (
    <TripBuilderProvider destinationConfig={destination}>
      <Suspense fallback={<SmartLoadingShell variant={effectiveMode === 'itinerary' ? 'local' : 'signature'} />}>
        {destination.id === 'ha-noi' ? (
          <HanoiExperiencePage
            key="ha-noi:discovery"
            destination={destination}
            onOpenConsultModal={openNewConsultation}
          />
        ) : destination.id === 'phu-quoc' ? (
          effectiveMode === 'itinerary' ? (
            <PhuQuocItineraryPage
              key="phu-quoc:itinerary"
              destination={destination}
              onOpenConsultModal={openNewConsultation}
            />
          ) : (
            <PhuQuocDiscoveryPage
              key="phu-quoc:discovery"
              destination={destination}
              onOpenConsultModal={openNewConsultation}
            />
          )
        ) : effectiveMode === 'itinerary' ? (
          <DaNangItineraryPage
            key="da-nang:itinerary"
            destination={destination}
            onOpenConsultModal={openNewConsultation}
          />
        ) : (
          <DaNangDiscoveryPage
            key="da-nang:discovery"
            destination={destination}
            onOpenConsultModal={openNewConsultation}
          />
        )}
      </Suspense>
    </TripBuilderProvider>
  );
};

export default DestinationPage;
