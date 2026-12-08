import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Menu, X, Phone, ArrowUpRight, ChevronRight } from 'lucide-react';
import { BRAND_CONFIG } from '../../../../constants/brand.config';
import BrandLogo from '../../../../components/common/BrandLogo/BrandLogo';
import { useLanguage } from '../../../../context/LanguageContext';
import { useConsultation } from '../../../../context/ConsultationContext';
import { getDestinationNav } from '../../data/destinationNav.config';
import { getLenis } from '../../../../utils/lenisManager';
import { useNavbarScroll } from '../../../../hooks/useNavbarScroll';
import { marketplaceEnabled, marketplacePath } from '../../../../pages/Marketplace/paths';
import MyTripNavLink from '../../../my-trip/MyTripNavLink';
import './DestinationHeader.css';

function isReducedMotionPreferred() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Super EZ Tour — Destination Smart Navigation Header
 * Standardized across all 3D Interactive Destination pages (Da Nang, Hanoi, etc.)
 * Architectural Principle: "ONE SHARED HEADER — MULTIPLE DESTINATION IDENTITIES"
 */
const DestinationHeader = ({ destination, onOpenConsultModal }) => {
  const { setLanguage, t, isKorean } = useLanguage();
  const { openNewConsultation } = useConsultation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isScrolled, isHidden, scrollProgress, suppressAutoHide } = useNavbarScroll({
    pauseHide: isMobileMenuOpen,
  });
  const [activeSection, setActiveSection] = useState('');
  const [mountedSectionIds, setMountedSectionIds] = useState(() => new Set());
  const [domRevision, setDomRevision] = useState(0);

  const observedElementsRef = useRef(new Map());
  const mountedSignatureRef = useRef('');

  // Destination-specific navigation items from centralized registry
  const navItems = useMemo(() => {
    return getDestinationNav(destination?.id || destination?.slug);
  }, [destination?.id, destination?.slug]);

  // Destination identity & scoped variants
  const destId = destination?.id || destination?.slug || 'da-nang';
  const marketplaceDestination = `${marketplacePath}?destination=${encodeURIComponent(destId)}`;
  const marketplaceLabel = isKorean ? '여행 상품' : 'Sản phẩm du lịch';
  const isHanoi = destId === 'ha-noi';
  const isDaNang = destId === 'da-nang';
  const showHotline = !isHanoi && !isDaNang;

  // Destination dynamic localized name
  const destDisplayName = isKorean
    ? destination?.nameKr || destination?.name || '베트남'
    : destination?.name || destination?.nameVi || 'Việt Nam';

  // Track which configured navigation target IDs actually exist in the live DOM
  // (prevents dead anchors when optional/commerce sections are hidden in PUBLIC mode,
  // and re-binds IntersectionObserver if a <Suspense> section swaps its DOM node)
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    const syncMountedTargets = () => {
      const nextSet = new Set();
      let nodeSwapped = false;

      for (const item of navItems) {
        if (!item.sectionId) continue;
        const el = document.getElementById(item.sectionId);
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

    const mutationObserver = new MutationObserver(() => {
      syncMountedTargets();
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
    };
  }, [navItems]);

  const visibleNavItems = useMemo(() => {
    return navItems.filter((item) =>
      item.action ? true : Boolean(item.sectionId && mountedSectionIds.has(item.sectionId))
    );
  }, [navItems, mountedSectionIds]);

  // Clear activeSection when returning to top hero
  useEffect(() => {
    if (!isScrolled) {
      setActiveSection('');
    }
  }, [isScrolled]);

  // Active Section Observer via IntersectionObserver (re-binds when lazy DOM nodes swap)
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return undefined;

    const elements = visibleNavItems
      .filter((item) => Boolean(item.sectionId))
      .map((item) => document.getElementById(item.sectionId))
      .filter(Boolean);

    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.filter((entry) => entry.isIntersecting);
        if (intersecting.length > 0) {
          intersecting.sort(
            (a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top)
          );
          setActiveSection(intersecting[0].target.id);
        }
      },
      {
        rootMargin: '-80px 0px -55% 0px',
        threshold: [0, 0.2, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [visibleNavItems, domRevision]);

  // Prevent background scroll & support Escape key when mobile drawer is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          setIsMobileMenuOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  // Smooth scroll handler with Lenis support, reduced-motion respect, URL #hash sync & ScrollTrigger refresh
  const scrollToSection = useCallback((id, options = {}) => {
    const { updateHistory = true, immediate = false } = options;
    setIsMobileMenuOpen(false);
    if (!id || typeof document === 'undefined') return false;

    const element = document.getElementById(id);
    if (!element) return false;

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('superez:reveal-destination-sections'));
    }

    suppressAutoHide(1400);

    const reducedMotion = immediate || isReducedMotionPreferred();

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    const headerOffset = 76;
    const lenis = getLenis();
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.resize();
      lenis.scrollTo(element, {
        offset: -headerOffset,
        duration: reducedMotion ? 0 : 1.15,
        immediate: reducedMotion,
      });
    } else {
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = Math.max(0, elementPosition + window.pageYOffset - headerOffset);
      window.scrollTo({
        top: offsetPosition,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }

    setActiveSection(id);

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
  }, [suppressAutoHide]);

  // Deep-link on initial URL #hash + Browser Back/Forward (popstate / hashchange) + Footer section sync
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const applyLocationHash = () => {
      const rawHash = decodeURIComponent(window.location.hash.replace(/^#/, '')).trim();
      if (!rawHash) {
        const reducedMotion = isReducedMotionPreferred();
        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(0, {
            duration: reducedMotion ? 0 : 0.9,
            immediate: reducedMotion,
          });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        setActiveSection('');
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
      initialTimer = window.setTimeout(() => {
        const matched = scrollToSection(initialHash, { updateHistory: false });
        if (!matched) {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}`
          );
        }
      }, 280);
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
  }, [destId, scrollToSection]);

  // In-place Quick Consultation trigger (preserves scrollY & injects current destination context)
  const handleOpenConsultationInPlace = useCallback(() => {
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
    }
  }, [destination?.id, onOpenConsultModal, openNewConsultation]);

  const handleNavItemClick = useCallback(
    (item) => {
      if (item?.action === 'consultation') {
        handleOpenConsultationInPlace();
        return;
      }
      if (item?.sectionId) {
        scrollToSection(item.sectionId);
      }
    },
    [handleOpenConsultationInPlace, scrollToSection]
  );

  // CTA Click: Opens consultation context with destination or scrolls to TripBuilder
  const handleCtaClick = useCallback(() => {
    setIsMobileMenuOpen(false);
    if (typeof onOpenConsultModal === 'function') {
      onOpenConsultModal({
        destinationId: destination?.id || 'da-nang',
        source: 'destination-header',
      });
      return;
    }
    const tripBuilderEl = document.getElementById('trip-builder');
    if (tripBuilderEl) {
      scrollToSection('trip-builder');
    } else if (openNewConsultation) {
      openNewConsultation({
        destinationId: destination?.id || 'da-nang',
        source: 'destination-header',
      });
    }
  }, [destination?.id, onOpenConsultModal, openNewConsultation, scrollToSection]);

  return (
    <>
      <header
        className={`dest-header ${isScrolled ? 'dest-header-scrolled' : ''} ${
          isHidden ? 'dest-header-hidden' : ''
        }`}
        data-destination={destId}
      >
        <div className="dest-header-container">
          {/* Logo & Destination Badge */}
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
              <BrandLogo variant="light" size="navbar" />
            </Link>
            <div className="dest-header-divider" aria-hidden="true" />
            <div className="dest-header-cur-dest">
              <span className="dest-header-flag" aria-hidden="true">🇻🇳</span>
              <span className="dest-header-dest-name">{destDisplayName}</span>
              {!isDaNang && (
                <span className="dest-header-tag">
                  {t('destinationNav.privateBadge', isKorean ? '100% 프라이빗 투어' : 'Tour Riêng 100%')}
                </span>
              )}
            </div>
          </div>

          {/* Dynamic Desktop Navigation Links */}
          <nav
            className="dest-header-nav"
            aria-label={t('destinationNav.menuAria', 'Destination navigation')}
          >
            {visibleNavItems.map((item) => {
              const label = t(item.labelKey, isKorean ? item.labelKo : item.labelVi);
              const isActive = Boolean(item.sectionId && activeSection === item.sectionId);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavItemClick(item)}
                  className={`dest-nav-link ${isActive ? 'is-active' : ''} ${
                    item.isHighlight ? 'dest-nav-link-highlight' : ''
                  }`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {label}
                </button>
              );
            })}
            {marketplaceEnabled && <Link className="dest-nav-link" to={marketplaceDestination}>{marketplaceLabel}</Link>}
            <MyTripNavLink
              className="dest-nav-link"
              label={isKorean ? '내 여행' : 'Chuyến đi'}
            />
          </nav>

          {/* Action CTAs & Language Switcher */}
          <div className="dest-header-actions">
            {/* Desktop Language Switcher */}
            <div
              className="dest-header-lang-switcher"
              role="group"
              aria-label={t('common.switchLangAria', 'Language selection')}
            >
              <button
                type="button"
                className={`dest-lang-btn ${isKorean ? 'is-active' : ''}`}
                onClick={() => setLanguage('ko')}
                title={t('common.langKorean', '한국어')}
                aria-pressed={isKorean}
                aria-label="한국어 (Korean)"
              >
                KO
              </button>
              <span className="dest-lang-divider" aria-hidden="true">/</span>
              <button
                type="button"
                className={`dest-lang-btn ${!isKorean ? 'is-active' : ''}`}
                onClick={() => setLanguage('vi')}
                title={t('common.langVietnamese', 'Tiếng Việt')}
                aria-pressed={!isKorean}
                aria-label="Tiếng Việt (Vietnamese)"
              >
                VI
              </button>
            </div>

            {/* Hotline Link (Hidden on Hanoi & Da Nang until Korean hotline is verified) */}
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

            {/* Primary Action Button (Omitted on Da Nang Compact Navbar where item 4 is Consultation) */}
            {!isDaNang && (
              <button
                type="button"
                onClick={handleCtaClick}
                className="dest-header-btn-quote"
              >
                <span>
                  {t(
                    'destinationNav.primaryCta',
                    isKorean ? '나만의 여행 만들기' : 'Thiết kế chuyến đi'
                  )}
                </span>
                <ArrowUpRight size={16} />
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              className="dest-mobile-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={t('destinationNav.menuToggle', 'Toggle navigation menu')}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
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
        <div className="dest-mobile-drawer-content" role="dialog" aria-modal="true">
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
              <BrandLogo variant="light" size="navbar" />
            </Link>
            <button
              type="button"
              className="dest-mobile-close"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close navigation"
            >
              <X size={22} />
            </button>
          </div>

          {/* Current Destination Context Banner */}
          <div className="dest-mobile-dest-info">
            <span className="dest-mobile-dest-label">
              {t('destinationNav.currentViewing', isKorean ? '현재 여행지' : 'Điểm đến đang xem')}
            </span>
            <h3 className="dest-mobile-dest-title">
              {isHanoi || isDaNang
                ? destDisplayName
                : `${destDisplayName} — ${t('destinationNav.privateBadge', isKorean ? '100% 프라이빗 투어' : 'Tour Riêng 100%')}`}
            </h3>
          </div>

          {/* Mobile Language Switcher Row */}
          <div className="dest-mobile-lang-wrap">
            <span className="dest-mobile-lang-label">
              {isKorean ? '언어 선택 (Language)' : 'Ngôn ngữ hiển thị'}:
            </span>
            <div className="dest-mobile-lang-pills">
              <button
                type="button"
                className={`dest-mobile-lang-btn ${isKorean ? 'is-active' : ''}`}
                onClick={() => setLanguage('ko')}
                aria-pressed={isKorean}
              >
                한국어
              </button>
              <button
                type="button"
                className={`dest-mobile-lang-btn ${!isKorean ? 'is-active' : ''}`}
                onClick={() => setLanguage('vi')}
                aria-pressed={!isKorean}
              >
                Tiếng Việt
              </button>
            </div>
          </div>

          {/* Dynamic Mobile Navigation Links */}
          <nav
            className="dest-mobile-nav"
            aria-label={t('destinationNav.menuAria', 'Mobile destination navigation')}
          >
            {visibleNavItems.map((item, index) => {
              const numStr = String(index + 1).padStart(2, '0') + '. ';
              const label = t(item.labelKey, isKorean ? item.labelKo : item.labelVi);
              const isActive = Boolean(item.sectionId && activeSection === item.sectionId);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavItemClick(item)}
                  className={`${isActive ? 'dest-mobile-nav-active' : ''} ${
                    item.isHighlight ? 'dest-mobile-nav-featured' : ''
                  }`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span>
                    {numStr}
                    {label}
                  </span>
                  {item.isHighlight ? <ArrowUpRight size={18} /> : <ChevronRight size={18} />}
                </button>
              );
            })}
            {marketplaceEnabled && (
              <Link className="dest-mobile-marketplace" to={marketplaceDestination} onClick={() => setIsMobileMenuOpen(false)}>
                {marketplaceLabel}<ChevronRight size={18} />
              </Link>
            )}
          </nav>

          {/* Mobile Footer CTAs */}
          <div className="dest-mobile-footer">
            {!isDaNang && (
              <button
                type="button"
                className="dest-mobile-consult-btn"
                onClick={handleCtaClick}
              >
                <span>
                  {t(
                    'destinationNav.mobileConsultCta',
                    isKorean ? '프라이빗 투어 상담받기' : 'Nhận tư vấn tour riêng'
                  )}
                </span>
                <ArrowUpRight size={17} />
              </button>
            )}
            {showHotline && (
              <a href="tel:19008899" className="dest-mobile-hotline-btn">
                <Phone size={16} />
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
