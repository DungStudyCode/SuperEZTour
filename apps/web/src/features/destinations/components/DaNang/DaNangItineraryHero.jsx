import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Compass,
  MapPin,
  MessageCircle,
  ShieldCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import { useTripBuilder } from '../../context/TripBuilderContext';
import { loadTrips } from '../../../my-trip/store';
import { getLenis } from '../../../../utils/lenisManager';
import { getDestinationDiscoveryPath } from '../../data/destinationRoutes.config';
import './DaNangItineraryHero.css';

const QUICK_JUMP_SECTIONS = Object.freeze([
  { id: 'private-packages', ko: '프라이빗 패키지', vi: 'Gói Tour Riêng' },
  { id: 'itinerary', ko: '추천 일정', vi: 'Lịch trình đề xuất' },
  { id: 'accommodation', ko: '숙소 셀렉션', vi: 'Lưu trú' },
  { id: 'daily-tours', ko: '데이투어 · 체험', vi: 'Trải nghiệm' },
  { id: 'vouchers', ko: '미식 · 스파 · 티켓', vi: 'Lifestyle' },
  { id: 'essentials', ko: '여행 필수 케어', vi: 'Dịch vụ thiết yếu' },
  { id: 'trip-builder', ko: '맞춤 일정 설계', vi: 'Thiết kế chuyến đi' },
]);

const COPY = Object.freeze({
  ko: {
    backToDiscovery: '다낭 탐방으로 돌아가기',
    kicker: 'DA NANG PRIVATE SERVICES & EXPERIENCES',
    title: '다낭 프라이빗 여행 상품과\n맞춤 서비스',
    subtitle:
      '검증된 프라이빗 패키지, 5성급 리조트, 데이투어와 미식·스파, 공항 필수 케어까지 한눈에 비교하고 내 여행에 담아 바로 상담받으세요.',
    primaryCta: '맞춤 일정 설계하기',
    secondaryCta: '1:1 전담 상담 받기',
    plateBadge: '100% 프라이빗 · 쇼핑 강요 0%',
    plateCaption: '다낭 · 호이안 · 바나힐 전담 운영팀이 우리 일행만의 속도로 동선을 조율합니다.',
    quickNavAria: '다낭 여행 상품 및 서비스 섹션 바로가기',
    savedPlaces: '탐방에서 담은 명소',
    savedDishes: '선호 미식',
    myTripLabel: '내 여행에 담긴 서비스',
    unitPlace: '곳',
    unitDish: '가지',
    unitItem: '개',
    reviewTrip: '내 여행 보기',
  },
  vi: {
    backToDiscovery: 'Quay lại Khám phá Đà Nẵng',
    kicker: 'KHÁM PHÁ DỊCH VỤ ĐÀ NẴNG',
    title: 'Khám phá dịch vụ và\ntrải nghiệm riêng tại Đà Nẵng',
    subtitle:
      'Chọn gói tour riêng, tham khảo lịch trình đề xuất, so sánh lưu trú, trải nghiệm bản địa và dịch vụ thiết yếu — đồng bộ liền mạch cùng My Trip và tư vấn 1:1.',
    primaryCta: 'Thiết kế chuyến đi riêng',
    secondaryCta: 'Nhận tư vấn 1:1',
    plateBadge: 'Tour riêng 100% · 0% ép mua sắm',
    plateCaption: 'Đội ngũ điều hành địa phương Đà Nẵng · Hội An · Bà Nà thiết kế theo nhịp điệu riêng của đoàn.',
    quickNavAria: 'Đi nhanh đến các nhóm dịch vụ Đà Nẵng',
    savedPlaces: 'Địa điểm đã lưu từ Khám phá',
    savedDishes: 'Ẩm thực yêu thích',
    myTripLabel: 'Dịch vụ trong My Trip',
    unitPlace: 'điểm',
    unitDish: 'món',
    unitItem: 'dịch vụ',
    reviewTrip: 'Mở My Trip',
  },
});

function readActiveTripItemCount() {
  try {
    const data = loadTrips();
    const active =
      data?.trips?.find((entry) => entry.id === data.activeTripId) || data?.trips?.[0] || null;
    if (!Array.isArray(active?.items)) return 0;
    return active.items.reduce(
      (sum, item) => sum + (Number.isInteger(item.quantity) ? item.quantity : 1),
      0
    );
  } catch {
    return 0;
  }
}

const DaNangItineraryHero = ({ destination, onOpenConsultModal }) => {
  const { isKorean } = useLanguage();
  const { tripState } = useTripBuilder();
  const lang = isKorean ? 'ko' : 'vi';
  const copy = COPY[lang];

  const [myTripCount, setMyTripCount] = useState(readActiveTripItemCount);

  useEffect(() => {
    const sync = () => setMyTripCount(readActiveTripItemCount());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('my-trip-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('my-trip-updated', sync);
    };
  }, []);

  const savedPlacesCount = Array.isArray(tripState?.selectedAttractions)
    ? tripState.selectedAttractions.length
    : 0;
  const savedDishesCount = Array.isArray(tripState?.culinaryPreferences)
    ? tripState.culinaryPreferences.length
    : 0;
  const hasSavedContext = savedPlacesCount > 0 || savedDishesCount > 0 || myTripCount > 0;

  const discoveryPath = getDestinationDiscoveryPath(destination?.id || 'da-nang');
  const heroPlateImage =
    destination?.accommodation?.items?.[0]?.image ||
    destination?.hero?.posterImage ||
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=85';

  const scrollToLocalSection = useCallback((sectionId) => {
    if (typeof window === 'undefined' || !sectionId) return;
    window.dispatchEvent(new Event('superez:reveal-destination-sections'));

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const performJump = () => {
      const host =
        document.querySelector(`[data-lazy-section="${sectionId}"]`) ||
        document.getElementById(sectionId);
      if (!host) return;
      const offset = window.innerWidth <= 768 ? 58 : 66;
      const top = Math.max(0, Math.round(host.getBoundingClientRect().top + window.scrollY - offset));
      const lenis = getLenis();
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.resize();
        lenis.scrollTo(top, { duration: reducedMotion ? 0 : 0.85, immediate: reducedMotion });
      } else {
        window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    };

    performJump();
    window.setTimeout(performJump, 260);
  }, []);

  const titleLines = copy.title.split('\n');

  return (
    <section
      id="itinerary-hero"
      className="dn-itin-hero"
      lang={lang}
      aria-labelledby="dn-itin-hero-title"
    >
      <div className="dn-itin-hero__ambient" aria-hidden="true" />

      <div className="dn-itin-hero__container">
        <div className="dn-itin-hero__top-bar">
          <Link to={discoveryPath} className="dn-itin-hero__back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{copy.backToDiscovery}</span>
          </Link>
        </div>

        <div className="dn-itin-hero__grid">
          {/* Left Editorial Column */}
          <div className="dn-itin-hero__copy">
            <span className="dn-itin-hero__kicker">{copy.kicker}</span>

            <h1 id="dn-itin-hero-title" className="dn-itin-hero__title">
              {titleLines.map((line, idx) => (
                <React.Fragment key={idx}>
                  {line}
                  {idx < titleLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </h1>

            <p className="dn-itin-hero__subtitle">{copy.subtitle}</p>

            {hasSavedContext && (
              <div className="dn-itin-hero__context-bar" aria-live="polite">
                {savedPlacesCount > 0 && (
                  <button
                    type="button"
                    className="dn-itin-hero__context-pill"
                    onClick={() => scrollToLocalSection('trip-builder')}
                  >
                    <MapPin size={13} aria-hidden="true" />
                    <span>
                      {copy.savedPlaces}:{' '}
                      <strong>
                        {savedPlacesCount} {copy.unitPlace}
                      </strong>
                    </span>
                  </button>
                )}

                {savedDishesCount > 0 && (
                  <button
                    type="button"
                    className="dn-itin-hero__context-pill"
                    onClick={() => scrollToLocalSection('trip-builder')}
                  >
                    <UtensilsCrossed size={13} aria-hidden="true" />
                    <span>
                      {copy.savedDishes}:{' '}
                      <strong>
                        {savedDishesCount} {copy.unitDish}
                      </strong>
                    </span>
                  </button>
                )}

                {myTripCount > 0 && (
                  <Link to="/my-trip" className="dn-itin-hero__context-pill dn-itin-hero__context-pill--trip">
                    <BriefcaseBusiness size={13} aria-hidden="true" />
                    <span>
                      {copy.myTripLabel}:{' '}
                      <strong>
                        {myTripCount} {copy.unitItem}
                      </strong>
                    </span>
                    <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}

            <div className="dn-itin-hero__actions">
              <button
                type="button"
                className="dn-itin-hero__btn-primary"
                onClick={() => scrollToLocalSection('trip-builder')}
              >
                <Compass size={17} aria-hidden="true" />
                <span>{copy.primaryCta}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="dn-itin-hero__btn-secondary"
                onClick={() =>
                  onOpenConsultModal?.({
                    source: 'destination-itinerary-hero',
                    destinationId: destination?.id || 'da-nang',
                  })
                }
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>{copy.secondaryCta}</span>
              </button>
            </div>
          </div>

          {/* Right Architectural Editorial Plate (Distinct from Airplane Portal Hero) */}
          <div className="dn-itin-hero__visual">
            <figure className="dn-itin-hero__plate">
              <div className="dn-itin-hero__plate-media">
                <img
                  src={heroPlateImage}
                  alt={isKorean ? '다낭 프라이빗 여정 풍경' : 'Khung cảnh hành trình riêng Đà Nẵng'}
                  loading="eager"
                  decoding="async"
                />
                <div className="dn-itin-hero__plate-scrim" aria-hidden="true" />
                <span className="dn-itin-hero__plate-badge">
                  <ShieldCheck size={13} aria-hidden="true" />
                  <span>{copy.plateBadge}</span>
                </span>
              </div>
              <figcaption className="dn-itin-hero__plate-caption">{copy.plateCaption}</figcaption>
            </figure>
          </div>
        </div>

        {/* Section Quick-Jump Index for the 7 Commerce & Itinerary Sections Below */}
        <nav className="dn-itin-hero__quick-nav" aria-label={copy.quickNavAria}>
          {QUICK_JUMP_SECTIONS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="dn-itin-hero__quick-pill"
              onClick={() => scrollToLocalSection(item.id)}
            >
              <span className="dn-itin-hero__quick-num" aria-hidden="true">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{item[lang]}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
};

export default DaNangItineraryHero;
