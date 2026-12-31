import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, ChevronDown, LogOut, Search, UserRound, X } from 'lucide-react';
import MyTripNavLink from '../../../features/my-trip/MyTripNavLink';
import { useCustomerAccount } from '../../../features/customer-account/CustomerAccount';
import { BRAND_CONFIG } from '../../../constants/brand.config';
import BrandLogo from '../../common/BrandLogo/BrandLogo';
import LanguageSelector from '../../common/LanguageSelector/LanguageSelector';
import { useLanguage } from '../../../context/LanguageContext';
import { CollectionLink, DestinationLinks, ProductLinks } from '../MegaMenu/MegaMenu';
import './MobileMenu.css';

export default function MobileMenu({
  onClose,
  onOpenQuoteModal,
  onOpenSearch,
  menuItems,
  tripLabel,
  consultationLabel,
}) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const touchStartX = useRef(null);
  const account = useCustomerAccount();
  const { isKorean, t } = useLanguage();
  const tr = (ko, vi) => (isKorean ? ko : vi);

  useLayoutEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element.showModal();
    closeButton.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function dismiss() {
    dialog.current?.close();
    onClose();
  }

  function handleTouchStart(event) {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches?.[0]?.clientX ?? touchStartX.current;
    if (endX - touchStartX.current > 72) {
      dismiss();
    }
    touchStartX.current = null;
  }

  return (
    <dialog
      ref={dialog}
      className="home-commerce-mobile pa2-mobile-drawer"
      aria-label={tr('주요 메뉴', 'Điều hướng chính')}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="home-commerce-mobile-inner">
        <div className="mobile-menu-top">
          <Link to="/" className="mobile-logo" onClick={dismiss} aria-label={BRAND_CONFIG.brandName}>
            <BrandLogo variant="light" size="mobile" />
          </Link>
          <button
            ref={closeButton}
            type="button"
            className="mobile-menu-close"
            onClick={dismiss}
            aria-label={t('nav.closeMenu', '메뉴 닫기')}
          >
            <X size={22} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <div className="home-commerce-mobile-content" data-lenis-prevent>
          <button
            type="button"
            className="mobile-search-trigger-btn"
            onClick={() => {
              dismiss();
              onOpenSearch();
            }}
          >
            <Search size={17} strokeWidth={1.65} aria-hidden="true" />
            <span>{t('nav.search', '여행지 검색')}</span>
          </button>

          <nav className="pa2-mobile-nav" aria-label={tr('주요 메뉴', 'Điều hướng chính')}>
            {menuItems.map(([type, label]) => (
              <details key={type} name="home-commerce-mobile-sections">
                <summary>
                  <span>{label}</span>
                  <ChevronDown size={16} strokeWidth={1.7} aria-hidden="true" />
                </summary>
                {type === 'destinations' ? (
                  <DestinationLinks onClose={dismiss} onOpenQuoteModal={onOpenQuoteModal} source="mobile-menu" />
                ) : (
                  <ProductLinks onClose={dismiss} />
                )}
                <CollectionLink type={type} onClose={dismiss} />
              </details>
            ))}
            <MyTripNavLink
              className="home-commerce-mobile-link"
              label={tripLabel}
              onClick={dismiss}
            />
            <Link to="/#why-us" className="home-commerce-mobile-link" onClick={dismiss}>
              {t('nav.aboutUs', '회사 소개')}
            </Link>
          </nav>

          {account && (
            <div className="pa2-mobile-account">
              {account.profile ? (
                <div className="pa2-mobile-account-card">
                  <div className="pa2-mobile-account-head">
                    <UserRound size={17} strokeWidth={1.7} aria-hidden="true" />
                    <div>
                      <strong>{account.profile.name || tr('여행자', 'Khách du lịch')}</strong>
                      <span>{account.profile.email}</span>
                    </div>
                  </div>
                  <div className="pa2-mobile-account-links">
                    <Link to="/account/profile" onClick={dismiss}>{tr('개인 정보', 'Thông tin cá nhân')}</Link>
                    <Link to="/bookings" onClick={dismiss}><BriefcaseBusiness size={15} aria-hidden="true" />{tr('내 여행', 'Chuyến đi của tôi')}</Link>
                    <button
                      type="button"
                      onClick={() => {
                        dismiss();
                        account.signOut();
                      }}
                    >
                      <LogOut size={15} aria-hidden="true" />{tr('로그아웃', 'Đăng xuất')}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="pa2-mobile-login-btn"
                  onClick={() => {
                    dismiss();
                    account.open(null);
                  }}
                >
                  <UserRound size={18} strokeWidth={1.65} aria-hidden="true" />
                  <span>{tr('로그인 / 회원가입', 'Đăng nhập / Tài khoản')}</span>
                </button>
              )}
            </div>
          )}

          <div className="pa2-mobile-lang-block">
            <span className="pa2-mobile-lang-eyebrow">{tr('언어 선택', 'NGÔN NGỮ')}</span>
            <LanguageSelector variant="inline" idPrefix="mobile-menu" />
          </div>
        </div>

        <div className="pa2-mobile-footer">
          <button
            type="button"
            className="mobile-primary-cta-btn pa2-mobile-cta"
            onClick={() => {
              dismiss();
              onOpenQuoteModal?.({ source: 'mobile-menu' });
            }}
          >
            <span>{consultationLabel}</span>
            <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
