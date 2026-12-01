import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, ChevronDown, Menu, Search } from 'lucide-react';
import MegaMenu from '../MegaMenu/MegaMenu';
import MobileMenu from '../MobileMenu/MobileMenu';
import DestinationSearchModal from '../../common/DestinationSearch/DestinationSearchModal';
import { BRAND_CONFIG } from '../../../constants/brand.config';
import { useLanguage } from '../../../context/LanguageContext';
import { useNavbarScroll } from '../../../hooks/useNavbarScroll';
import './Header.css';

export default function Header({ onOpenQuoteModal }) {
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { isScrolled: isSticky, isHidden, scrollProgress } = useNavbarScroll({
    pauseHide: Boolean(activeMenu || mobileOpen || searchOpen),
  });
  const navigation = useRef(null);
  const searchTrigger = useRef(null);
  const { setLanguage, t, isKorean } = useLanguage();
  const tripLabel = isKorean ? '내 여행' : 'Chuyến đi của tôi';
  const menuItems = [
    ['destinations', t('nav.destinations', '여행지')],
    ['products', isKorean ? '여행 상품' : 'Khám phá sản phẩm'],
  ];

  useEffect(() => {
    if (!activeMenu) return;
    const closeOutside = event => {
      if (!navigation.current?.contains(event.target)) setActiveMenu(null);
    };
    const closeOnEscape = event => {
      if (event.key !== 'Escape') return;
      navigation.current?.querySelector(`[aria-controls="home-mega-${activeMenu}"]`)?.focus();
      setActiveMenu(null);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [activeMenu]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnResize = event => {
      if (event.matches) setMobileOpen(false);
      else setActiveMenu(null);
    };
    desktop.addEventListener('change', closeOnResize);
    return () => desktop.removeEventListener('change', closeOnResize);
  }, []);

  return (
    <>
      <div className="site-header-wrapper home-commerce-header">
        <header className={`site-header ${isSticky ? 'header-sticky' : ''} ${isHidden ? 'header-hidden' : ''}`}>
          <div className="header-main-bar">
            <div className="container header-main-container">
              <Link to="/" className="brand-logo-container" aria-label={BRAND_CONFIG.brandName}>
                <img src={BRAND_CONFIG.logo} alt={BRAND_CONFIG.brandName} className="brand-logo-img" width="175" height="38" />
              </Link>
              <nav
                ref={navigation}
                className="header-nav"
                aria-label={isKorean ? '주요 메뉴' : 'Điều hướng chính'}
                onBlur={event => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setActiveMenu(null);
                }}
              >
                <ul className="nav-list">
                  {menuItems.map(([type, label]) => {
                    const open = activeMenu === type;
                    return (
                      <li key={type} className="nav-item home-commerce-disclosure">
                        <button type="button" className="nav-link" aria-expanded={open}
                          aria-controls={open ? `home-mega-${type}` : undefined}
                          onClick={() => setActiveMenu(open ? null : type)}>
                          {label}<ChevronDown size={14} className={`nav-chevron ${open ? 'rotate' : ''}`} aria-hidden="true" />
                        </button>
                        {open && <MegaMenu type={type} label={label} onClose={() => setActiveMenu(null)} onOpenQuoteModal={onOpenQuoteModal} />}
                      </li>
                    );
                  })}
                  <li className="nav-item"><a href="/#why-us" className="nav-link" onClick={() => setActiveMenu(null)}>{t('nav.aboutUs', '회사 소개')}</a></li>
                </ul>
              </nav>
              <div className="header-actions">
                <Link className="home-commerce-trip" to="/destinations/da-nang#trip-builder">
                  <BriefcaseBusiness size={17} aria-hidden="true" /><span>{tripLabel}</span>
                </Link>
                <button ref={searchTrigger} type="button" className="header-search-icon-btn"
                  onClick={() => setSearchOpen(true)} aria-label={t('nav.search', '여행지 검색')}>
                  <Search size={18} aria-hidden="true" />
                </button>
                <div className="navbar-lang-switcher" role="group" aria-label={t('common.switchLangAria', 'Language selection')}>
                  <button type="button" className={`nav-lang-btn ${isKorean ? 'is-active' : ''}`} aria-pressed={isKorean}
                    onClick={() => setLanguage('ko')} title="한국어">KO</button>
                  <span className="nav-lang-divider" aria-hidden="true">/</span>
                  <button type="button" className={`nav-lang-btn ${!isKorean ? 'is-active' : ''}`} aria-pressed={!isKorean}
                    onClick={() => setLanguage('vi')} title="Tiếng Việt">VI</button>
                </div>
                <button type="button" className="header-primary-cta" onClick={() => onOpenQuoteModal?.({ source: 'navbar' })}>
                  {t('nav.primaryCta', '맞춤 여행 상담')}
                </button>
                <button type="button" className="mobile-hamburger-btn" aria-haspopup="dialog"
                  aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)} aria-label={t('nav.menu', '메뉴 열기')}>
                  <Menu size={24} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          <div
            className="navbar-scroll-progress"
            style={{ transform: `scaleX(${scrollProgress / 100})` }}
            aria-hidden="true"
          />
        </header>
      </div>

      {mobileOpen && <MobileMenu onClose={() => setMobileOpen(false)} onOpenQuoteModal={onOpenQuoteModal}
        onOpenSearch={() => setSearchOpen(true)} menuItems={menuItems} tripLabel={tripLabel} />}
      <DestinationSearchModal isOpen={searchOpen} onClose={() => {
        setSearchOpen(false);
        searchTrigger.current?.focus();
      }} onOpenQuoteModal={onOpenQuoteModal} />
    </>
  );
}