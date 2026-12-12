import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Search, X } from 'lucide-react';
import MyTripNavLink from '../../../features/my-trip/MyTripNavLink';
import { BRAND_CONFIG } from '../../../constants/brand.config';
import BrandLogo from '../../common/BrandLogo/BrandLogo';
import { useLanguage } from '../../../context/LanguageContext';
import { CollectionLink, DestinationLinks, ProductLinks } from '../MegaMenu/MegaMenu';
import './MobileMenu.css';

export default function MobileMenu({ onClose, onOpenQuoteModal, onOpenSearch, menuItems, tripLabel, consultationLabel }) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const { isKorean, setLanguage, t } = useLanguage();

  useLayoutEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    closeButton.current.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function dismiss() {
    dialog.current.close();
    onClose();
  }

  return (
    <dialog ref={dialog} className="home-commerce-mobile"
      aria-label={isKorean ? '주요 메뉴' : 'Điều hướng chính'}
      onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <div className="home-commerce-mobile-inner">
        <div className="mobile-menu-top">
          <Link to="/" className="mobile-logo" onClick={dismiss} aria-label={BRAND_CONFIG.brandName}>
            <BrandLogo variant="light" size="mobile" />
          </Link>
          <button ref={closeButton} type="button" className="mobile-menu-close" onClick={dismiss}
            aria-label={t('nav.closeMenu', '메뉴 닫기')}><X size={22} aria-hidden="true" /></button>
        </div>
        <div className="home-commerce-mobile-content" data-lenis-prevent>
          <button type="button" className="mobile-search-trigger-btn" onClick={() => {
            dismiss();
            onOpenSearch();
          }}>
            <Search size={17} aria-hidden="true" />
            {t('nav.search', '여행지 검색')}
          </button>
          <div className="home-commerce-mobile-actions">
            <div className="navbar-lang-switcher" role="group" aria-label={t('common.switchLangAria', 'Language selection')}>
              <button type="button" className={`nav-lang-btn ${isKorean ? 'is-active' : ''}`}
                aria-pressed={isKorean} onClick={() => setLanguage('ko')} title="한국어">KO</button>
              <span className="nav-lang-divider" aria-hidden="true">/</span>
              <button type="button" className={`nav-lang-btn ${!isKorean ? 'is-active' : ''}`}
                aria-pressed={!isKorean} onClick={() => setLanguage('vi')} title="Tiếng Việt">VI</button>
            </div>
            <button type="button" className="mobile-primary-cta-btn" onClick={() => {
              dismiss();
              onOpenQuoteModal?.({ source: 'mobile-menu' });
            }}>{consultationLabel}</button>
          </div>
          <nav aria-label={isKorean ? '주요 메뉴' : 'Điều hướng chính'}>
            {menuItems.map(([type, label]) => (
              <details key={type} name="home-commerce-mobile-sections">
                <summary>{label}<ChevronDown size={16} aria-hidden="true" /></summary>
                {type === 'destinations'
                  ? <DestinationLinks onClose={dismiss} onOpenQuoteModal={onOpenQuoteModal} source="mobile-menu" />
                  : <ProductLinks onClose={dismiss} />}
                <CollectionLink type={type} onClose={dismiss} />
              </details>
            ))}
            <a href="/#why-us" className="home-commerce-mobile-link" onClick={dismiss}>{t('nav.aboutUs', '회사 소개')}</a>
            <MyTripNavLink
              className="home-commerce-mobile-link"
              label={tripLabel}
              onClick={dismiss}
            />
          </nav>

        </div>
      </div>
    </dialog>
  );
}
