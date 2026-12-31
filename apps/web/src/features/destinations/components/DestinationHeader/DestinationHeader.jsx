import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Menu, X, Phone, ArrowUpRight, ChevronRight } from 'lucide-react';
import BrandLogo from '../../../../components/common/BrandLogo/BrandLogo';
import LanguageSelector from '../../../../components/common/LanguageSelector/LanguageSelector';
import {
  SIGNATURE_DESTINATION_ICONS,
  SignatureDestinationIcon,
} from '../../../../components/common/SignatureIcons';
import { useLanguage } from '../../../../context/LanguageContext';
import { useConsultation } from '../../../../context/ConsultationContext';
import { getDestinationNav } from '../../data/destinationNav.config';
import {
  getDestinationDiscoveryPath,
  isSplitExperienceDestination,
  matchesDestinationPathname,
} from '../../data/destinationRoutes.config';
import { getLenis } from '../../../../utils/lenisManager';
import { useNavbarScroll, readCurrentScrollY } from '../../../../hooks/useNavbarScroll';
import { CustomerAccountButton } from '../../../customer-account/CustomerAccount';
import MyTripNavLink from '../../../my-trip/MyTripNavLink';
import './DestinationHeader.css';

const PHU_QUOC_WORLD_HASHES = new Set([
  'north-island',
  'west-coast',
  'east-island',
  'south-island',
  'hon-thom',
  'three-islands',
  'island-taste',
]);

function hasPhuQuocSavedMobileAnchor() {
  if (typeof window === 'undefined' || window.innerWidth > 767) return false;
  if (window.location.pathname !== '/destinations/phu-quoc') return false;
  try {
    const raw = window.sessionStorage.getItem('superez_pq_discovery_v1');
    if (!raw) return false;
    const saved = JSON.parse(raw);
    return Boolean(
      (saved?.scrollAnchor && typeof saved.scrollAnchor.scrollY === 'number' && saved.scrollAnchor.scrollY > 40) ||
      (typeof saved?.lastScrollY === 'number' && saved.lastScrollY > 40)
    );
  } catch {
    return false;
  }
}

function isReducedMotionPreferred() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getCompactHeaderOffset() {
  if (typeof window === 'undefined') return 62;
  return window.innerWidth <= 768 ? 56 : 62;
}

/**
 * Resolves the stable outer DOM container for a destination section ID:
 * - Prefers `[data-lazy-section="<id>"]` (ViewportLazySection host) because it never
 *   unmounts on Suspense resolution and always wraps GSAP's `.pin-spacer` cleanly.
 * - Falls back to `.pin-spacer` parent or the element itself for non-lazy sections.
 */
function getSectionAnchorElement(sectionId) {
  if (!sectionId || typeof document === 'undefined') return null;
  const escapedId =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(sectionId)
      : sectionId.replace(/["\\]/g, '\\$&');
  const lazyHost =
    document.querySelector(`[data-scene-controller="${escapedId}"]`) ||
    document.querySelector(`[data-lazy-section="${escapedId}"]`);
  if (lazyHost) return lazyHost;

  const el = document.getElementById(sectionId);
  if (!el) return null;
  if (el.parentElement && el.parentElement.classList.contains('pin-spacer')) {
    return el.parentElement;
  }
  return el;
}

/**
 * Super EZ Tour — Destination Smart Navigation Header
 * Standardized across 3D Interactive Destination pages (Da Nang, Hanoi, etc.)
 * Three-group layout: Brand (left) · Section Anchors (center) · My Trip, KO/VI & CTA (right)
 */
const DestinationHeader = ({ destination, onOpenConsultModal }) => {
  const { setLanguage, t, isKorean } = useLanguage();
  const { openNewConsultation } = useConsultation();
  const location = useLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const { isScrolled, isHidden, scrollProgress, suppressAutoHide } = useNavbarScroll({
    pauseHide: isMobileMenuOpen || isLangOpen,
  });
  const [activeSection, setActiveSection] = useState('');
  const [mountedSectionIds, setMountedSectionIds] = useState(() => new Set());
  const [domRevision, setDomRevision] = useState(0);

  const headerRef = useRef(null);
  const observedElementsRef = useRef(new Map());
  const mountedSignatureRef = useRef('');
  const programmaticScrollRef = useRef({ targetId: '', until: 0 });
  const settleTimersRef = useRef([]);
  const settleObserverRef = useRef(null);
  const settleSceneListenerRef = useRef(null);
  const langRestoreTimerRef = useRef(null);
  const userInteractedRef = useRef(false);

  const clearSettleTimers = useCallback(() => {
    for (const timerId of settleTimersRef.current) {
      window.clearTimeout(timerId);
    }
    settleTimersRef.current = [];
    if (settleObserverRef.current) {
      settleObserverRef.current.disconnect();
      settleObserverRef.current = null;
    }
    if (settleSceneListenerRef.current && typeof window !== 'undefined') {
      window.removeEventListener('superez:scene-mounted', settleSceneListenerRef.current);
      settleSceneListenerRef.current = null;
    }
  }, []);

  // Destination-specific navigation items from centralized registry
  const navItems = useMemo(() => {
    return getDestinationNav(destination?.id || destination?.slug);
  }, [destination?.id, destination?.slug]);

  // Destination identity & scoped variants
  const destId = destination?.id || destination?.slug || 'da-nang';
  const isHanoi = destId === 'ha-noi';
  const isDaNang = destId === 'da-nang';
  const isPhuQuoc = destId === 'phu-quoc';
  const isEditorialSplitHeader = isDaNang || isPhuQuoc;
  const isSplitDestination = isSplitExperienceDestination(destId);
  const isLightSubRoute = /\/(itinerary|blog|marketplace)(\/|$)/i.test(location.pathname);
  const isTransparentTop = !isLightSubRoute && !isScrolled;
  const hasBrandDestIcon = Boolean(!isHanoi && SIGNATURE_DESTINATION_ICONS[destId]);
  const showHotline = false;

  // Destination dynamic localized name
  const destDisplayName = isKorean
    ? destination?.nameKr || destination?.name || '베트남'
    : destination?.name || destination?.nameVi || 'Việt Nam';

  const tripLabelDesktop = isKorean ? '내 여행' : 'Chuyến đi';
  const tripLabelMobile = isKorean ? '내 여행' : 'Chuyến đi của tôi';
  const ctaLabel = isEditorialSplitHeader
    ? t('destinationNav.daNang.consultation', isKorean ? '맞춤 상담' : 'Tư vấn')
    : t('destinationNav.primaryCta', isKorean ? '나만의 여행 만들기' : 'Thiết kế chuyến đi');

  // Track which configured navigation target IDs exist in the live DOM
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    const syncMountedTargets = () => {
      const nextSet = new Set();
      let nodeSwapped = false;

      for (const item of navItems) {
        if (!item.sectionId) continue;
        const el = getSectionAnchorElement(item.sectionId);
        if (el) {
          nextSet.add(item.sectionId);
        }
        if (observedElementsRef.current.get(item.sectionId) !== (el || null)) {
          observedElementsRef.current.set(item.sectionId, el || null);
          nodeSwapped = true;
        }
      }

      const nextSignature = [...nextSet].join('|');
      if (nextSignature !== mountedSignatureRef.current) {
        mountedSignatureRef.current = nextSignature;
        setMountedSectionIds(nextSet);
      }
      if (nodeSwapped) {
        setDomRevision((rev) => rev + 1);
      }
    };

    syncMountedTargets();

    if (typeof MutationObserver === 'undefined' || !document.body) {
      return undefined;
    }

    let rafId = 0;
    const mutationObserver = new MutationObserver(() => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncMountedTargets();
      });
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
    };
  }, [navItems]);

  const visibleNavItems = useMemo(() => {
    return navItems.filter((item) => {
      if (item.type === 'route' || item.type === 'route-anchor') {
        return true;
      }
      return Boolean(item.sectionId && mountedSectionIds.has(item.sectionId));
    });
  }, [navItems, mountedSectionIds]);

  const activeRouteAnchorId = useMemo(() => {
    const cleanHash = location.hash ? location.hash.replace(/^#/, '') : '';
    for (const item of visibleNavItems) {
      if (item.type !== 'route-anchor') continue;
      const onTargetRoute = matchesDestinationPathname(location.pathname, item.matchPaths || []);
      if (!onTargetRoute) continue;
      if (
        (item.sectionId && activeSection === item.sectionId) ||
        (item.sectionId && cleanHash === item.sectionId)
      ) {
        return item.id;
      }
    }
    return '';
  }, [visibleNavItems, location.pathname, location.hash, activeSection]);

  const isNavItemActive = useCallback(
    (item) => {
      if (item.type === 'route-anchor') {
        return activeRouteAnchorId === item.id;
      }
      if (item.type === 'route') {
        const matchesRoute = matchesDestinationPathname(location.pathname, item.matchPaths || [item.to]);
        if (!matchesRoute) return false;
        // If a route-anchor (e.g. Blog) on this same route is active, defer active underline to it
        return !activeRouteAnchorId;
      }
      return Boolean(item.sectionId && activeSection === item.sectionId);
    },
    [activeRouteAnchorId, activeSection, location.pathname]
  );

  // Close mobile drawer automatically on route or hash navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Cancel programmatic scroll settle & language scroll restore if user manually interacts
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onUserScrollIntent = () => {
      userInteractedRef.current = true;
      programmaticScrollRef.current = { targetId: '', until: 0 };
      clearSettleTimers();
      if (langRestoreTimerRef.current !== null) {
        window.clearTimeout(langRestoreTimerRef.current);
        langRestoreTimerRef.current = null;
      }
    };
    window.addEventListener('wheel', onUserScrollIntent, { passive: true });
    window.addEventListener('touchstart', onUserScrollIntent, { passive: true });
    window.addEventListener('superez:cancel-anchor-settle', onUserScrollIntent);
    return () => {
      window.removeEventListener('wheel', onUserScrollIntent);
      window.removeEventListener('touchstart', onUserScrollIntent);
      window.removeEventListener('superez:cancel-anchor-settle', onUserScrollIntent);
    };
  }, [clearSettleTimers]);

  // Deterministic Scroll Spy (handles GSAP pin-spacers, fast scroll, and reverse scroll reliably)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const sectionIds = visibleNavItems
      .filter((item) => item.type !== 'route' && Boolean(item.sectionId))
      .map((item) => item.sectionId);
    if (sectionIds.length === 0) {
      setActiveSection('');
      return undefined;
    }

    let rafId = 0;

    const computeActiveSection = () => {
      rafId = 0;

      const now = Date.now();
      if (
        programmaticScrollRef.current.targetId &&
        now < programmaticScrollRef.current.until
      ) {
        setActiveSection(programmaticScrollRef.current.targetId);
        return;
      }

      const currentY = readCurrentScrollY();
      if (currentY <= 40) {
        setActiveSection('');
        return;
      }

      const headerHeight =
        headerRef.current?.getBoundingClientRect().height || getCompactHeaderOffset();
      const probeY = currentY + headerHeight + Math.min(180, window.innerHeight * 0.22);

      const measured = [];
      for (const sid of sectionIds) {
        const el = getSectionAnchorElement(sid);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        // Skip hidden/empty fail-closed sections (0px height) so Scroll Spy doesn't mis-highlight them
        if (rect.height < 8) continue;
        measured.push({
          id: sid,
          top: rect.top + currentY,
        });
      }

      if (measured.length === 0) {
        setActiveSection('');
        return;
      }

      measured.sort((a, b) => a.top - b.top);

      if (probeY < measured[0].top) {
        setActiveSection('');
        return;
      }

      let nextActive = measured[0].id;
      for (let i = 0; i < measured.length; i += 1) {
        if (probeY >= measured[i].top) {
          nextActive = measured[i].id;
        } else {
          break;
        }
      }

      setActiveSection((prev) => (prev === nextActive ? prev : nextActive));
    };

    const scheduleSpy = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(computeActiveSection);
    };

    computeActiveSection();
    window.addEventListener('scroll', scheduleSpy, { passive: true });
    window.addEventListener('resize', scheduleSpy, { passive: true });

    let boundLenis = null;
    const attachLenis = () => {
      const lenis = getLenis();
      if (lenis && lenis !== boundLenis && typeof lenis.on === 'function') {
        if (boundLenis && typeof boundLenis.off === 'function') {
          boundLenis.off('scroll', scheduleSpy);
        }
        boundLenis = lenis;
        boundLenis.on('scroll', scheduleSpy);
      }
    };
    attachLenis();
    const lenisTimer = window.setTimeout(attachLenis, 250);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(lenisTimer);
      window.removeEventListener('scroll', scheduleSpy);
      window.removeEventListener('resize', scheduleSpy);
      if (boundLenis && typeof boundLenis.off === 'function') {
        boundLenis.off('scroll', scheduleSpy);
      }
    };
  }, [visibleNavItems, domRevision]);

  // Close mobile drawer automatically when resizing to desktop breakpoint
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const desktopMq = window.matchMedia(isEditorialSplitHeader ? '(min-width: 901px)' : '(min-width: 1041px)');
    const handleViewportChange = (event) => {
      if (event.matches) {
        setIsMobileMenuOpen(false);
      }
    };
    desktopMq.addEventListener('change', handleViewportChange);
    return () => desktopMq.removeEventListener('change', handleViewportChange);
  }, [isEditorialSplitHeader]);

  // Lock background scroll (native + Lenis) & support Escape key when mobile drawer is open
  useEffect(() => {
    const lenis = getLenis();
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      lenis?.stop?.();
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          setIsMobileMenuOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        getLenis()?.start?.();
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    document.body.style.overflow = '';
    lenis?.start?.();
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  // Cleanup pending timers on unmount
  useEffect(() => {
    return () => {
      clearSettleTimers();
      if (langRestoreTimerRef.current !== null) {
        window.clearTimeout(langRestoreTimerRef.current);
      }
    };
  }, [clearSettleTimers]);

  // Smooth anchor scroll with Lenis + GSAP ScrollTrigger sync + lazy-mount settle correction
  const scrollToSection = useCallback(
    (id, options = {}) => {
      const { updateHistory = true, immediate = false } = options;
      setIsMobileMenuOpen(false);
      if (!id || typeof document === 'undefined') return false;

      const initialAnchor = getSectionAnchorElement(id);
      if (!initialAnchor) return false;

      clearSettleTimers();
      userInteractedRef.current = false;

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('superez:reveal-destination-sections', {
            detail: { targetId: id },
          })
        );
      }

      const reducedMotion = immediate || isReducedMotionPreferred();
      suppressAutoHide(2600);
      programmaticScrollRef.current = {
        targetId: id,
        until: Date.now() + (reducedMotion ? 400 : 2800),
      };
      setActiveSection(id);

      const performScrollToAnchor = (durationSec, forceImmediate = false) => {
        const anchorEl = getSectionAnchorElement(id);
        if (!anchorEl) return;

        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        const headerOffset = getCompactHeaderOffset();
        const currentY = readCurrentScrollY();
        const targetTop = Math.max(
          0,
          Math.round(anchorEl.getBoundingClientRect().top + currentY - headerOffset)
        );

        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.resize();
          lenis.scrollTo(targetTop, {
            duration: forceImmediate || reducedMotion ? 0 : durationSec,
            immediate: forceImmediate || reducedMotion,
          });
        } else {
          window.scrollTo({
            top: targetTop,
            behavior: forceImmediate || reducedMotion ? 'auto' : 'smooth',
          });
        }
      };

      const checkAndCorrectDrift = (durationSec = 0.45, forceImmediate = false) => {
        if (userInteractedRef.current) return;
        const anchorEl = getSectionAnchorElement(id);
        if (!anchorEl) return;

        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        getLenis()?.resize?.();

        const headerOffset = getCompactHeaderOffset();
        const drift = Math.abs(anchorEl.getBoundingClientRect().top - headerOffset);
        if (drift > 24) {
          suppressAutoHide(1400);
          programmaticScrollRef.current = {
            targetId: id,
            until: Date.now() + 1200,
          };
          performScrollToAnchor(durationSec, forceImmediate);
        }
      };

      performScrollToAnchor(0.95, immediate);

      // Re-align whenever an upstream lazy ViewportSceneController finishes resolving & pinning
      let sceneDebounceId = null;
      const onSceneMounted = () => {
        if (userInteractedRef.current) return;
        if (sceneDebounceId !== null) window.clearTimeout(sceneDebounceId);
        sceneDebounceId = window.setTimeout(() => {
          sceneDebounceId = null;
          checkAndCorrectDrift(immediate ? 0 : 0.35, immediate);
        }, 220);
        settleTimersRef.current.push(sceneDebounceId);
      };
      if (typeof window !== 'undefined') {
        window.addEventListener('superez:scene-mounted', onSceneMounted);
        settleSceneListenerRef.current = onSceneMounted;
      }

      // Watch document height mutations (lazy chunks & GSAP pin-spacers mounting above target)
      if (typeof ResizeObserver !== 'undefined' && document.documentElement) {
        let lastDocHeight = document.documentElement.scrollHeight;
        let debounceId = null;
        const ro = new ResizeObserver(() => {
          if (userInteractedRef.current) {
            ro.disconnect();
            return;
          }
          const nextHeight = document.documentElement.scrollHeight;
          if (Math.abs(nextHeight - lastDocHeight) < 20) return;
          lastDocHeight = nextHeight;
          if (debounceId !== null) window.clearTimeout(debounceId);
          debounceId = window.setTimeout(() => {
            debounceId = null;
            checkAndCorrectDrift(immediate ? 0 : 0.4, immediate);
          }, 160);
          settleTimersRef.current.push(debounceId);
        });
        ro.observe(document.documentElement);
        settleObserverRef.current = ro;
      }

      // Scheduled verification passes + automatic cleanup once layout settles
      const scheduleSettleCheck = (delayMs) => {
        const timerId = window.setTimeout(() => checkAndCorrectDrift(immediate ? 0 : 0.4, immediate), delayMs);
        settleTimersRef.current.push(timerId);
      };
      scheduleSettleCheck(420);
      scheduleSettleCheck(1150);
      scheduleSettleCheck(2100);
      if (immediate) scheduleSettleCheck(3200);

      const cleanupTimer = window.setTimeout(() => {
        if (settleObserverRef.current) {
          settleObserverRef.current.disconnect();
          settleObserverRef.current = null;
        }
        if (settleSceneListenerRef.current && typeof window !== 'undefined') {
          window.removeEventListener('superez:scene-mounted', settleSceneListenerRef.current);
          settleSceneListenerRef.current = null;
        }
      }, immediate ? 4200 : 3000);
      settleTimersRef.current.push(cleanupTimer);

      if (updateHistory && typeof window !== 'undefined') {
        const nextHash = `#${id}`;
        if (window.location.hash !== nextHash) {
          window.history.pushState(
            { sectionId: id },
            '',
            `${window.location.pathname}${window.location.search}${nextHash}`
          );
        }
      }

      return true;
    },
    [clearSettleTimers, suppressAutoHide]
  );

  // Deep-link on initial URL #hash + Browser Back/Forward (popstate / hashchange) + Footer sync
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const applyLocationHash = (event) => {
      const rawHash = decodeURIComponent(window.location.hash.replace(/^#/, '')).trim();
      clearSettleTimers();
      if (!rawHash) {
        // PQ06-01: Preserve saved SC06/SC07 scrollAnchor when returning on Phu Quoc Mobile
        if (event?.type === 'popstate' && hasPhuQuocSavedMobileAnchor()) {
          return;
        }
        const reducedMotion = isReducedMotionPreferred();
        suppressAutoHide(900);
        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(0, {
            duration: reducedMotion ? 0 : 0.85,
            immediate: reducedMotion,
          });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        setActiveSection('');
        return;
      }

      if (
        window.location.pathname === '/destinations/phu-quoc' &&
        PHU_QUOC_WORLD_HASHES.has(rawHash)
      ) {
        window.dispatchEvent(
          new CustomEvent('superez:reveal-destination-sections', {
            detail: { targetId: 'island-wonders' },
          })
        );
        return;
      }

      const matched = scrollToSection(rawHash, { updateHistory: false });
      if (!matched) {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}`
        );
      }
    };

    const initialHash = decodeURIComponent(window.location.hash.replace(/^#/, '')).trim();
    let initialTimer = null;
    if (initialHash) {
      if (
        window.location.pathname === '/destinations/phu-quoc' &&
        PHU_QUOC_WORLD_HASHES.has(initialHash)
      ) {
        window.dispatchEvent(
          new CustomEvent('superez:reveal-destination-sections', {
            detail: { targetId: 'island-wonders' },
          })
        );
      } else {
        initialTimer = window.setTimeout(() => {
          const matched = scrollToSection(initialHash, { updateHistory: false, immediate: true });
          if (!matched) {
            window.history.replaceState(
              null,
              '',
              `${window.location.pathname}${window.location.search}`
            );
          }
        }, 180);
      }
    }

    const handleFooterSync = (event) => {
      const sid = event?.detail?.sectionId;
      if (typeof sid === 'string' && sid) {
        setActiveSection(sid);
      }
    };

    window.addEventListener('popstate', applyLocationHash);
    window.addEventListener('hashchange', applyLocationHash);
    window.addEventListener('sez:section-navigate', handleFooterSync);

    return () => {
      if (initialTimer !== null) {
        window.clearTimeout(initialTimer);
      }
      window.removeEventListener('popstate', applyLocationHash);
      window.removeEventListener('hashchange', applyLocationHash);
      window.removeEventListener('sez:section-navigate', handleFooterSync);
    };
  }, [destId, location.pathname, location.hash, scrollToSection, suppressAutoHide, clearSettleTimers]);

  const scrollToTopSmooth = useCallback(() => {
    setIsMobileMenuOpen(false);
    clearSettleTimers();
    const reducedMotion = isReducedMotionPreferred();
    suppressAutoHide(900);
    const lenis = getLenis();
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(0, {
        duration: reducedMotion ? 0 : 0.75,
        immediate: reducedMotion,
      });
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
    setActiveSection('');
  }, [clearSettleTimers, suppressAutoHide]);

  const handleRouteItemClick = useCallback(
    (item, event) => {
      setIsMobileMenuOpen(false);
      const alreadyOnTarget = matchesDestinationPathname(
        location.pathname,
        item.matchPaths || [item.to]
      );

      if (item.type === 'route-anchor') {
        if (alreadyOnTarget && item.sectionId) {
          event.preventDefault();
          const anchorEl = getSectionAnchorElement(item.sectionId);
          if (anchorEl && anchorEl.getBoundingClientRect().height >= 8) {
            scrollToSection(item.sectionId);
          } else {
            // If fail-closed journal has no visible height, jump cleanly to the editorial bridge / journal anchor
            const fallbackId = getSectionAnchorElement('discovery-itinerary-bridge')
              ? 'discovery-itinerary-bridge'
              : item.sectionId;
            scrollToSection(fallbackId);
          }
        }
        return;
      }

      if (item.type === 'route' && alreadyOnTarget) {
        event.preventDefault();
        if (window.location.hash) {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}`
          );
        }
        scrollToTopSmooth();
      }
    },
    [location.pathname, scrollToSection, scrollToTopSmooth]
  );

  // Language switcher: preserves scroll position & prevents auto-hide flicker during text reflow
  const handleLanguageChange = useCallback(
    (nextLang) => {
      const currentLang = isKorean ? 'ko' : 'vi';
      if (nextLang === currentLang) return;

      suppressAutoHide(1000);
      const savedY = readCurrentScrollY();
      userInteractedRef.current = false;
      setLanguage(nextLang);

      if (langRestoreTimerRef.current !== null) {
        window.clearTimeout(langRestoreTimerRef.current);
      }
      langRestoreTimerRef.current = window.setTimeout(() => {
        langRestoreTimerRef.current = null;
        if (userInteractedRef.current) return;
        const currentY = readCurrentScrollY();
        if (Math.abs(currentY - savedY) > 60) {
          const lenis = getLenis();
          if (lenis && typeof lenis.scrollTo === 'function') {
            lenis.resize();
            lenis.scrollTo(savedY, { immediate: true });
          } else {
            window.scrollTo({ top: savedY, behavior: 'auto' });
          }
        }
      }, 220);
    },
    [isKorean, setLanguage, suppressAutoHide]
  );

  // Far-right Primary CTA: opens consultation modal in-place (preserves scrollY & destination context)
  const handleCtaClick = useCallback(() => {
    setIsMobileMenuOpen(false);
    const payload = {
      destinationId: destination?.id || 'da-nang',
      source: 'destination-header',
    };
    if (typeof onOpenConsultModal === 'function') {
      onOpenConsultModal(payload);
      return;
    }
    if (typeof openNewConsultation === 'function') {
      openNewConsultation(payload);
      return;
    }
    const tripBuilderEl = document.getElementById('trip-builder');
    if (tripBuilderEl) {
      scrollToSection('trip-builder');
    }
  }, [destination?.id, onOpenConsultModal, openNewConsultation, scrollToSection]);

  return (
    <>
      <header
        ref={headerRef}
        className={`dest-header ${isTransparentTop ? 'is-nav-transparent' : 'is-nav-ivory'} ${isScrolled ? 'dest-header-scrolled' : ''} ${
          isHidden ? 'dest-header-hidden' : ''
        }`}
        data-destination={destId}
        onFocusCapture={() => suppressAutoHide(1200)}
      >
        <div className="dest-header-container">
          {/* Group 1 (Left): Brand Logo & Destination Identity */}
          <div className="dest-header-brand">
            <Link
              to="/"
              className="dest-logo-link"
              title={
                isKorean
                  ? t('destinationNav.backHome', 'Super EZ Tour 홈으로')
                  : t('destinationNav.backHome', 'Về trang chủ Super EZ Tour')
              }
            >
              <BrandLogo variant={isTransparentTop ? 'dark' : 'light'} size="navbar" />
            </Link>
            <div className="dest-header-divider" aria-hidden="true" />
            {isSplitDestination ? (
              <Link
                to={getDestinationDiscoveryPath(destId)}
                className="dest-header-cur-dest dest-header-cur-dest--link"
                onClick={(e) => {
                  if (matchesDestinationPathname(location.pathname, [getDestinationDiscoveryPath(destId)])) {
                    e.preventDefault();
                    scrollToTopSmooth();
                  }
                }}
              >
                {hasBrandDestIcon ? (
                  <span className="dest-header-dest-icon" aria-hidden="true">
                    <SignatureDestinationIcon id={destId} size={22} />
                  </span>
                ) : (
                  <span className="dest-header-flag" aria-hidden="true">🇻🇳</span>
                )}
                <span className="dest-header-dest-name">{destDisplayName}</span>
              </Link>
            ) : (
              <div className="dest-header-cur-dest">
                {hasBrandDestIcon ? (
                  <span className="dest-header-dest-icon" aria-hidden="true">
                    <SignatureDestinationIcon id={destId} size={22} />
                  </span>
                ) : (
                  <span className="dest-header-flag" aria-hidden="true">🇻🇳</span>
                )}
                <span className="dest-header-dest-name">{destDisplayName}</span>
                {!isEditorialSplitHeader && (
                  <span className="dest-header-tag">
                    {t('destinationNav.privateBadge', isKorean ? '100% 프라이빗 투어' : 'Tour Riêng 100%')}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Group 2 (Center): Route / Section Navigation */}
          <nav
            className="dest-header-nav"
            aria-label={t('destinationNav.menuAria', 'Destination navigation')}
          >
            {visibleNavItems.map((item) => {
              const label = t(item.labelKey, isKorean ? item.labelKo : item.labelVi);
              const isActive = isNavItemActive(item);
              const linkClass = `dest-nav-link ${isActive ? 'is-active' : ''} ${
                item.isHighlight ? 'dest-nav-link-highlight' : ''
              }`;

              if (item.type === 'route' || item.type === 'route-anchor') {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    onClick={(e) => handleRouteItemClick(item, e)}
                    className={linkClass}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {label}
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.sectionId)}
                  className={linkClass}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Group 3 (Right): Account, My Trip, Hairline, Language V2 & Champagne CTA */}
          <div className="dest-header-actions">
            <MyTripNavLink
              className="dest-header-trip"
              label={tripLabelDesktop}
            />

            <i className="dest-tools-divider" aria-hidden="true" />

            <LanguageSelector
              variant="destination"
              idPrefix="dest-header"
              onSelectLanguage={handleLanguageChange}
              onOpenChange={setIsLangOpen}
            />

            <CustomerAccountButton />

            {showHotline && (
              <a
                href="tel:19008899"
                className="dest-header-hotline"
                title={
                  isKorean
                    ? t('destinationNav.hotlineLabel', '24시간 한국어 케어 1900 8899')
                    : t('destinationNav.hotlineLabel', 'Hotline 24/7: 1900 8899')
                }
              >
                <Phone size={14} className="dest-hotline-icon" />
                <span>1900 8899</span>
              </a>
            )}

            <button
              type="button"
              onClick={handleCtaClick}
              className="dest-header-btn-quote"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight size={17} strokeWidth={1.7} className="dest-cta-arrow" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="dest-mobile-toggle"
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              aria-label={t('destinationNav.menuToggle', 'Toggle navigation menu')}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div
          className="dest-header-progress"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
          aria-hidden="true"
        />
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        className={`dest-mobile-drawer ${
          isMobileMenuOpen ? 'dest-mobile-drawer-open' : ''
        }`}
        data-destination={destId}
        aria-hidden={!isMobileMenuOpen}
      >
        <div
          className="dest-mobile-drawer-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
        <div
          className="dest-mobile-drawer-content"
          role="dialog"
          aria-modal="true"
          aria-label={t('destinationNav.menuAria', 'Mobile destination navigation')}
          data-lenis-prevent
        >
          <div className="dest-mobile-drawer-header">
            <Link
              to="/"
              className="dest-logo-link"
              onClick={() => setIsMobileMenuOpen(false)}
              title={
                isKorean
                  ? t('destinationNav.backHome', 'Super EZ Tour 홈으로')
                  : t('destinationNav.backHome', 'Về trang chủ Super EZ Tour')
              }
            >
              <BrandLogo variant={isTransparentTop ? 'dark' : 'light'} size="navbar" />
            </Link>
            <button
              type="button"
              className="dest-mobile-close"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close navigation"
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>

          <div className="dest-mobile-dest-info">
            <span className="dest-mobile-dest-label">
              {t('destinationNav.currentViewing', isKorean ? '현재 여행지' : 'Điểm đến đang xem')}
            </span>
            <h3 className="dest-mobile-dest-title">
              {isHanoi || isEditorialSplitHeader
                ? destDisplayName
                : `${destDisplayName} — ${t('destinationNav.privateBadge', isKorean ? '100% 프라이빗 투어' : 'Tour Riêng 100%')}`}
            </h3>
          </div>

          <div className="dest-mobile-lang-wrap">
            <span className="dest-mobile-lang-label">
              {isKorean ? '언어 선택' : 'Ngôn ngữ'}:
            </span>
            <LanguageSelector
              variant="inline"
              idPrefix="dest-mobile"
              onSelectLanguage={handleLanguageChange}
            />
          </div>

          <nav
            className="dest-mobile-nav"
            aria-label={t('destinationNav.menuAria', 'Mobile destination navigation')}
          >
            {visibleNavItems.map((item, index) => {
              const numStr = String(index + 1).padStart(2, '0') + '. ';
              const label = t(item.labelKey, isKorean ? item.labelKo : item.labelVi);
              const isActive = isNavItemActive(item);
              const itemClass = `dest-mobile-nav-item ${isActive ? 'dest-mobile-nav-active' : ''} ${
                item.isHighlight ? 'dest-mobile-nav-featured' : ''
              }`;

              if (item.type === 'route' || item.type === 'route-anchor') {
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    onClick={(e) => handleRouteItemClick(item, e)}
                    className={itemClass}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span>
                      {numStr}
                      {label}
                    </span>
                    {item.isHighlight ? <ArrowUpRight size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
                  </Link>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.sectionId)}
                  className={itemClass}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span>
                    {numStr}
                    {label}
                  </span>
                  {item.isHighlight ? <ArrowUpRight size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
                </button>
              );
            })}

            <MyTripNavLink
              className="dest-mobile-trip-link"
              label={tripLabelMobile}
              onClick={() => setIsMobileMenuOpen(false)}
            />
          </nav>

          <div className="dest-mobile-account-slot">
            <CustomerAccountButton showLabel />
          </div>

          <div className="dest-mobile-footer">
            <button
              type="button"
              className="dest-mobile-consult-btn"
              onClick={handleCtaClick}
            >
              <span>
                {isEditorialSplitHeader
                  ? ctaLabel
                  : t(
                      'destinationNav.mobileConsultCta',
                      isKorean ? '프라이빗 투어 상담받기' : 'Nhận tư vấn tour riêng'
                    )}
              </span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>

            {showHotline && (
              <a href="tel:19008899" className="dest-mobile-hotline-btn">
                <Phone size={16} aria-hidden="true" />
                <span>
                  {isKorean
                    ? t('destinationNav.hotlineLabel', '24시간 한국어 케어: 1900 8899')
                    : t('destinationNav.hotlineLabel', 'Hotline 24/7: 1900 8899')}
                </span>
              </a>
            )}
            <Link
              to="/"
              className="dest-mobile-back-home"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {isKorean
                ? t('destinationNav.backHome', '← Super EZ Tour 홈으로 이동')
                : t('destinationNav.backHome', '← Quay lại trang chủ Super EZ Tour')}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default DestinationHeader;
