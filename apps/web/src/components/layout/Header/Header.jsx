import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, ChevronDown, Globe2, LogOut, Menu, Search, UserRound } from 'lucide-react';
import MegaMenu from '../MegaMenu/MegaMenu';
import MobileMenu from '../MobileMenu/MobileMenu';
import { useCustomerAccount } from '../../../features/customer-account/CustomerAccount';
import MyTripNavLink from '../../../features/my-trip/MyTripNavLink';
import DestinationSearchModal from '../../common/DestinationSearch/DestinationSearchModal';
import BrandLogo from '../../common/BrandLogo/BrandLogo';
import { BRAND_CONFIG } from '../../../constants/brand.config';
import { useLanguage } from '../../../context/LanguageContext';
import { useNavbarScroll } from '../../../hooks/useNavbarScroll';
import './Header.css';

const desktopQuery = '(min-width: 1152px)';

export default function Header({ onOpenQuoteModal, hideScrollProgress = false }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { isScrolled: isSticky, isHidden, scrollProgress } = useNavbarScroll({
    pauseHide: Boolean(activeMenu || mobileOpen || searchOpen),
  });
  const header = useRef(null);
  const searchReturnFocus = useRef(null);
  const mobileTrigger = useRef(null);
  const accountTrigger = useRef(null);
  const account = useCustomerAccount();
  const { setLanguage, t, isKorean,currency,setCurrency } = useLanguage();
  const tr = (ko, vi) => isKorean ? ko : vi;
  const tripLabel = tr('내 여행', 'Chuyến đi');
  const consultationLabel = tr('상담', 'Tư vấn');
  const menuItems = [
    ['destinations', t('nav.destinations', '여행지')],
    ['products', tr('여행 상품', 'Khám phá sản phẩm')],
  ];

  useEffect(() => {
    if (!activeMenu) return;
    const disclosure = header.current.querySelector('[data-nav-disclosure="' + activeMenu + '"]');
    const dismissOutside = event => {
      if (!disclosure?.contains(event.target)) setActiveMenu(null);
    };
    const escape = event => {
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
    const closeOnResize = event => {
      if (event.matches) setMobileOpen(false);
      else setActiveMenu(null);
    };
    desktop.addEventListener('change', closeOnResize);
    return () => desktop.removeEventListener('change', closeOnResize);
  }, []);

  function toggleMenu(id) {
    setActiveMenu(current => current === id ? null : id);
  }

  function openSearch(trigger) {
    searchReturnFocus.current = trigger;
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
    searchReturnFocus.current?.focus({ preventScroll: true });
  }

  const languageLabel = tr('언어', 'Ngôn ngữ');
  const accountLabel = account?.profile ? tr('계정', 'Tài khoản') : tr('로그인', 'Đăng nhập');
  const initials = account?.profile?.name?.trim().split(/\s+/).slice(0, 2)
    .map(word => Array.from(word)[0]).join('').toLocaleUpperCase();

  return (
    <>
      <div className="site-header-wrapper home-commerce-header">
        <header ref={header} className={`site-header ${isSticky ? 'header-sticky' : ''} ${isHidden ? 'header-hidden' : ''}`}>
          <div className="header-main-bar">
            <div className="container header-main-container">
              <Link to="/" className="brand-logo-container" aria-label={BRAND_CONFIG.brandName}>
                <BrandLogo variant="light" size="navbar" />
              </Link>
              <nav className="header-nav" aria-label={tr('주요 메뉴', 'Điều hướng chính')}>
                <ul className="nav-list">
                  {menuItems.map(([type, label]) => {
                    const open = activeMenu === type;
                    return (
                      <li key={type} className="nav-item home-commerce-disclosure" data-nav-disclosure={type}>
                        <button type="button" className="nav-link" aria-expanded={open}
                          aria-controls={open ? `home-mega-${type}` : undefined}
                          onClick={() => toggleMenu(type)}>
                          {label}<ChevronDown size={14} className="nav-chevron" aria-hidden="true" />
                        </button>
                        {open && <MegaMenu type={type} label={label} onClose={() => setActiveMenu(null)} onOpenQuoteModal={onOpenQuoteModal} />}
                      </li>
                    );
                  })}
                  <li className="nav-item header-nav-essential">
                    <MyTripNavLink className="nav-link header-trip-link" label={tripLabel} badgeLimit={99} />
                  </li>
                  <li className="nav-item"><a href="/#why-us" className="nav-link">{t('nav.aboutUs', '회사 소개')}</a></li>
                  <li className="nav-item header-nav-essential">
                    <button type="button" className="nav-link header-search-icon-btn"
                      aria-haspopup="dialog" onClick={event => openSearch(event.currentTarget)} aria-label={t('nav.search', '여행지 검색')}>
                      <Search size={19} aria-hidden="true" />
                    </button>
                  </li>
                </ul>
              </nav>
              <div className="header-actions">
                <div className="header-utility header-lang-switch" data-nav-disclosure="language">
                  <button type="button" className="header-utility-trigger"
                    aria-label={languageLabel + ' · ' + (isKorean ? 'KO' : 'VI')}
                    aria-expanded={activeMenu === 'language'}
                    aria-controls={activeMenu === 'language' ? 'shared-header-languages' : undefined}
                    onClick={() => toggleMenu('language')}>
                    <Globe2 size={18} aria-hidden="true" />
                    <span className="header-language-code">{isKorean ? 'KO' : 'VI'}</span>
                    <ChevronDown size={13} className="nav-chevron" aria-hidden="true" />
                  </button>
                  {activeMenu === 'language' && (
                    <ul id="shared-header-languages" className="header-utility-panel" aria-label={languageLabel}>
                      {[['ko', '한국어'], ['vi', 'Tiếng Việt']].map(([code, name]) => (
                        <li key={code}>
                          <button type="button" lang={code} aria-pressed={isKorean === (code === 'ko')}
                            onClick={event => {
                              event.currentTarget.closest('[data-nav-disclosure]').querySelector('button[aria-expanded]').focus();
                              setLanguage(code);
                              setActiveMenu(null);
                            }}>
                            <span>{name}</span><small>{code.toUpperCase()}</small>
                          </button>
                        </li>
                      ))}
                      <li style={{borderTop:'1px solid #dce3e6',padding:'8px 10px 3px',fontSize:12}}>{tr('표시 통화','Tiền tệ')}</li>
                      <li><button type="button" onClick={()=>{setCurrency(null);setActiveMenu(null)}}>
                        {tr('언어에 따라 자동 설정','Tự động theo ngôn ngữ')}</button></li>
                      {['KRW','VND'].map(code=><li key={code}><button type="button" aria-pressed={currency===code}
                        onClick={e=>{e.currentTarget.closest('[data-nav-disclosure]').querySelector('button[aria-expanded]').focus();setCurrency(code);setActiveMenu(null)}}>
                        <span>{code}</span><small>{currency===code?'✓':code==='KRW'?'₩':'₫'}</small>
                      </button></li>)}
                    </ul>
                  )}
                </div>
                {account && (
                  <div className="header-utility" data-nav-disclosure="account">
                    <button ref={accountTrigger} type="button" className="header-utility-trigger header-account-trigger"
                      aria-label={accountLabel} aria-haspopup={account.profile ? undefined : 'dialog'}
                      aria-expanded={account.profile ? activeMenu === 'account' : undefined}
                      aria-controls={activeMenu === 'account' ? 'shared-header-account' : undefined}
                      onClick={event => account.profile ? toggleMenu('account') : account.open(event.currentTarget)}>
                      {account.profile ? (
                        <span className="header-account-avatar" aria-hidden="true">
                          {initials || <UserRound size={16} aria-hidden="true" />}
                        </span>
                      ) : <UserRound size={18} aria-hidden="true" />}
                      <span className="header-account-label">{accountLabel}</span>
                      {account.profile && <ChevronDown size={13} className="nav-chevron" aria-hidden="true" />}
                    </button>
                    {account.profile && activeMenu === 'account' && (
                      <ul id="shared-header-account" className="header-utility-panel header-account-panel" aria-label={accountLabel}>
                        <li className="header-account-identity">
                          <strong>{account.profile.name || tr('여행자', 'Khách du lịch')}</strong>
                          <span>{account.profile.email}</span>
                        </li>
                        <li><Link to="/account/profile" onClick={() => setActiveMenu(null)}><UserRound size={16} aria-hidden="true" />{tr("개인 정보", "Thông tin cá nhân")}</Link></li>
                        <li><Link to="/my-trip" onClick={() => setActiveMenu(null)}><BriefcaseBusiness size={16} aria-hidden="true" />{tripLabel}</Link></li>
                        <li><Link to="/account/requests" onClick={() => setActiveMenu(null)}>{tr("상담 요청", "Yêu cầu tư vấn")}</Link></li>
                        <li><Link to="/account/security" onClick={() => setActiveMenu(null)}>{tr("계정 보안", "Bảo mật tài khoản")}</Link></li>
                        <li><button type="button" onClick={() => {
                          setActiveMenu(null);
                          account.signOut();
                          accountTrigger.current?.focus({ preventScroll: true });
                        }}><LogOut size={16} aria-hidden="true" />{tr('로그아웃', 'Đăng xuất')}</button></li>
                      </ul>
                    )}
                  </div>
                )}
                <button type="button" className="header-primary-cta" onClick={() => onOpenQuoteModal?.({ source: 'navbar' })}>
                  {consultationLabel}
                </button>
                <button ref={mobileTrigger} type="button" className="mobile-hamburger-btn" aria-haspopup="dialog"
                  aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)} aria-label={t('nav.menu', '메뉴 열기')}>
                  <Menu size={24} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          {!hideScrollProgress && (
            <div className="navbar-scroll-progress" style={{ transform: `scaleX(${scrollProgress / 100})` }} aria-hidden="true" />
          )}
        </header>
      </div>

      {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} onOpenQuoteModal={onOpenQuoteModal}
        onOpenSearch={() => openSearch(mobileTrigger.current)} menuItems={menuItems} tripLabel={tripLabel} consultationLabel={consultationLabel} />}
      <DestinationSearchModal isOpen={searchOpen} onClose={closeSearch} onOpenQuoteModal={onOpenQuoteModal} />
    </>
  );
}
