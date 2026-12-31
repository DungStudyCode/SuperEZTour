import { useEffect, useRef, useState } from 'react';
import { Link, useMatch } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, ChevronDown, LogOut, Menu, Search, UserRound } from 'lucide-react';
import MegaMenu from '../MegaMenu/MegaMenu';
import MobileMenu from '../MobileMenu/MobileMenu';
import LanguageSelector from '../../common/LanguageSelector/LanguageSelector';
import { useCustomerAccount } from '../../../features/customer-account/CustomerAccount';
import MyTripNavLink from '../../../features/my-trip/MyTripNavLink';
import DestinationSearchModal from '../../common/DestinationSearch/DestinationSearchModal';
import BrandLogo from '../../common/BrandLogo/BrandLogo';
import { BRAND_CONFIG } from '../../../constants/brand.config';
import { useLanguage } from '../../../context/LanguageContext';
import { useNavbarScroll } from '../../../hooks/useNavbarScroll';
import './Header.css';

const desktopQuery = '(min-width: 1061px)';

export default function Header({ onOpenQuoteModal, hideScrollProgress = false }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [heroTone, setHeroTone] = useState('light');
  const { isScrolled: isSticky, isHidden, scrollProgress, suppressAutoHide } = useNavbarScroll({
    pauseHide: Boolean(activeMenu || mobileOpen || searchOpen || langOpen),
  });
  const header = useRef(null);
  const searchReturnFocus = useRef(null);
  const mobileTrigger = useRef(null);
  const accountTrigger = useRef(null);
  const account = useCustomerAccount();
  const { t, isKorean } = useLanguage();
  const tr = (ko, vi) => (isKorean ? ko : vi);
  const tripLabel = tr('나의 여행', 'Chuyến đi');
  const consultationLabel = tr('여행 상담', 'Tư vấn');

  useEffect(() => {
    const reveal = () => suppressAutoHide(2600);
    const onTone = (e) => setHeroTone(e?.detail?.tone === 'dark' ? 'dark' : 'light');
    window.addEventListener('superez:reveal-destination-sections', reveal);
    window.addEventListener('superez:hero-slide-tone', onTone);
    return () => {
      window.removeEventListener('superez:reveal-destination-sections', reveal);
      window.removeEventListener('superez:hero-slide-tone', onTone);
    };
  }, [suppressAutoHide]);

  const onHomeHero = Boolean(useMatch('/'));
  const onDestination = useMatch('/destinations/*');
  const onMarketplace = useMatch('/marketplace/*');
  const isTransparentHero = onHomeHero && !isSticky && !activeMenu && !searchOpen && heroTone === 'dark';
  const menuItems = [
    ['destinations', t('nav.destinations', '여행지')],
    ['products', tr('여행 상품', 'Khám phá sản phẩm')],
  ];

  useEffect(() => {
    if (!activeMenu) return;
    const disclosure = header.current?.querySelector(`[data-nav-disclosure="${activeMenu}"]`);
    const dismissOutside = (event) => {
      if (!disclosure?.contains(event.target)) setActiveMenu(null);
    };
    const escape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      disclosure?.querySelector('button[aria-expanded]')?.focus();
      setActiveMenu(null);
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [activeMenu]);

  useEffect(() => {
    const desktop = window.matchMedia(desktopQuery);
    const closeOnResize = (event) => {
      if (event.matches) setMobileOpen(false);
      else setActiveMenu(null);
    };
    desktop.addEventListener('change', closeOnResize);
    return () => desktop.removeEventListener('change', closeOnResize);
  }, []);

  function toggleMenu(id) {
    setActiveMenu((current) => (current === id ? null : id));
  }

  function openSearch(trigger) {
    setActiveMenu(null);
    searchReturnFocus.current = trigger;
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
    searchReturnFocus.current?.focus({ preventScroll: true });
  }

  const accountLabel = account?.profile ? tr('계정', 'Tài khoản') : tr('로그인', 'Đăng nhập');
  const initials = account?.profile?.name?.trim().split(/\s+/).slice(0, 2)
    .map((word) => Array.from(word)[0]).join('').toLocaleUpperCase();

  return (
    <>
      <div className={`site-header-wrapper home-commerce-header ${onHomeHero ? 'is-hero-overlay' : ''}`}>
        <header
          ref={header}
          className={`site-header ${isTransparentHero ? 'is-nav-transparent' : 'is-nav-ivory'} ${isSticky ? 'header-sticky' : ''} ${isHidden ? 'header-hidden' : ''}`}
          onFocusCapture={() => suppressAutoHide(1200)}
        >
          <div className="header-main-bar">
            <div className="header-main-container">
              <Link to="/" className="brand-logo-container" aria-label={BRAND_CONFIG.brandName}>
                <BrandLogo variant={isTransparentHero ? 'dark' : 'light'} size="navbar" />
              </Link>

              <nav className="header-nav" aria-label={tr('주요 메뉴', 'Điều hướng chính')}>
                <ul className="nav-list">
                  {menuItems.map(([type, label]) => {
                    const open = activeMenu === type;
                    const current = type === 'destinations' ? onDestination : onMarketplace;
                    return (
                      <li key={type} className="nav-item home-commerce-disclosure" data-nav-disclosure={type}>
                        <button
                          type="button"
                          className={`nav-link ${open ? 'is-open' : ''}`}
                          aria-expanded={open}
                          aria-current={current ? 'location' : undefined}
                          aria-controls={open ? `home-mega-${type}` : undefined}
                          onClick={() => toggleMenu(type)}
                        >
                          <span>{label}</span>
                          <ChevronDown size={13} strokeWidth={1.7} className="nav-chevron" aria-hidden="true" />
                        </button>
                        {open && (
                          <MegaMenu
                            type={type}
                            label={label}
                            onClose={() => setActiveMenu(null)}
                            onOpenQuoteModal={onOpenQuoteModal}
                          />
                        )}
                      </li>
                    );
                  })}
                  <li className="nav-item">
                    <MyTripNavLink className="nav-link header-trip-link" label={tripLabel} badgeLimit={99} />
                  </li>
                  <li className="nav-item">
                    <Link to="/#why-us" className="nav-link">
                      <span>{t('nav.aboutUs', '회사 소개')}</span>
                    </Link>
                  </li>
                </ul>
              </nav>

              <div className="header-actions">
                <button
                  type="button"
                  className="header-icon-btn header-search-icon-btn"
                  aria-haspopup="dialog"
                  onClick={(event) => openSearch(event.currentTarget)}
                  aria-label={t('nav.search', '여행지 검색')}
                >
                  <Search size={19} strokeWidth={1.65} aria-hidden="true" />
                </button>

                <i className="header-tools-divider" aria-hidden="true" />

                <LanguageSelector
                  variant="header"
                  idPrefix="shared-header"
                  onOpenChange={setLangOpen}
                />

                {account && (
                  <div className="header-utility header-account-slot" data-nav-disclosure="account">
                    <button
                      ref={accountTrigger}
                      type="button"
                      className="header-utility-trigger header-account-trigger"
                      aria-label={accountLabel}
                      aria-haspopup={account.profile ? undefined : 'dialog'}
                      aria-expanded={account.profile ? activeMenu === 'account' : undefined}
                      aria-controls={activeMenu === 'account' ? 'shared-header-account' : undefined}
                      onClick={(event) => (account.profile ? toggleMenu('account') : account.open(event.currentTarget))}
                    >
                      {account.profile ? (
                        <span className="header-account-avatar" aria-hidden="true">
                          {initials || <UserRound size={15} strokeWidth={1.7} aria-hidden="true" />}
                        </span>
                      ) : (
                        <UserRound size={18} strokeWidth={1.65} aria-hidden="true" />
                      )}
                      <span className="header-account-label">{accountLabel}</span>
                      {account.profile && <ChevronDown size={13} strokeWidth={1.7} className="nav-chevron" aria-hidden="true" />}
                    </button>
                    {account.profile && activeMenu === 'account' && (
                      <ul id="shared-header-account" className="header-utility-panel header-account-panel" aria-label={accountLabel}>
                        <li className="header-account-identity">
                          <strong>{account.profile.name || tr('여행자', 'Khách du lịch')}</strong>
                          <span>{account.profile.email}</span>
                        </li>
                        <li><Link to="/account/profile" onClick={() => setActiveMenu(null)}><UserRound size={16} aria-hidden="true" />{tr('개인 정보', 'Thông tin cá nhân')}</Link></li>
                        <li><Link to="/bookings" onClick={() => setActiveMenu(null)}><BriefcaseBusiness size={16} aria-hidden="true" />{tr('내 여행', 'Chuyến đi của tôi')}</Link></li>
                        <li><Link to="/account/requests" onClick={() => setActiveMenu(null)}>{tr('상담 요청', 'Yêu cầu tư vấn')}</Link></li>
                        <li><Link to="/account/security" onClick={() => setActiveMenu(null)}>{tr('계정 보안', 'Bảo mật tài khoản')}</Link></li>
                        <li>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveMenu(null);
                              account.signOut();
                              accountTrigger.current?.focus({ preventScroll: true });
                            }}
                          >
                            <LogOut size={16} aria-hidden="true" />{tr('로그아웃', 'Đăng xuất')}
                          </button>
                        </li>
                      </ul>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  className="header-primary-cta"
                  onClick={() => onOpenQuoteModal?.({ source: 'navbar' })}
                >
                  <span>{consultationLabel}</span>
                  <ArrowUpRight size={17} strokeWidth={1.7} className="header-cta-arrow" aria-hidden="true" />
                </button>

                <button
                  ref={mobileTrigger}
                  type="button"
                  className="mobile-hamburger-btn"
                  aria-haspopup="dialog"
                  aria-expanded={mobileOpen}
                  onClick={() => setMobileOpen(true)}
                  aria-label={t('nav.menu', '메뉴 열기')}
                >
                  <Menu size={23} strokeWidth={1.65} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          {!hideScrollProgress && (
            <div className="navbar-scroll-progress" style={{ transform: `scaleX(${scrollProgress / 100})` }} aria-hidden="true" />
          )}
        </header>
      </div>

      {mobileOpen && (
        <MobileMenu
          onClose={() => setMobileOpen(false)}
          onOpenQuoteModal={onOpenQuoteModal}
          onOpenSearch={() => openSearch(mobileTrigger.current)}
          menuItems={menuItems}
          tripLabel={tripLabel}
          consultationLabel={consultationLabel}
        />
      )}
      <DestinationSearchModal isOpen={searchOpen} onClose={closeSearch} onOpenQuoteModal={onOpenQuoteModal} />
    </>
  );
}
