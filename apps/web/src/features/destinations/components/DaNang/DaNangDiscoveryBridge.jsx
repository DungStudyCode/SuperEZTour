import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, MapPin, UtensilsCrossed } from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import { useTripBuilder } from '../../context/TripBuilderContext';
import { getDestinationItineraryPath } from '../../data/destinationRoutes.config';
import './DaNangDiscoveryBridge.css';

const COPY = Object.freeze({
  ko: {
    compactLabel: '저장한 명소를 나만의 프라이빗 일정으로 이어가 보세요',
    compactSavedPrefix: '현재 선택한 명소',
    compactSavedUnit: '곳',
    compactCta: '다낭 추천 일정 · 서비스 보기',
    eyebrow: 'NEXT CHAPTER · 다낭 일정 & 서비스',
    title: '영감이 머문 곳에서\n나만의 다낭 일정을 설계해 보세요.',
    desc: '프라이빗 투어 패키지, 5성급 리조트, 데이투어와 미식·스파, 여행 필수 서비스까지 한 페이지에서 비교하고 내 여행에 담을 수 있습니다.',
    primaryCta: '다낭 일정 및 서비스 보기',
    secondaryCta: '맞춤 여행 설계 바로가기',
    savedPlacesLabel: '선택한 명소',
    savedDishesLabel: '선택한 미식',
    unitPlace: '곳',
    unitDish: '가지',
  },
  vi: {
    compactLabel: 'Chuyển các điểm đến vừa khám phá thành lịch trình riêng tại Đà Nẵng',
    compactSavedPrefix: 'Đã lưu',
    compactSavedUnit: 'địa điểm',
    compactCta: 'Xem Lịch trình & Dịch vụ',
    eyebrow: 'CHƯƠNG TIẾP THEO · LỊCH TRÌNH & DỊCH VỤ',
    title: 'Từ cảm hứng khám phá,\nhoàn thiện hành trình Đà Nẵng của riêng bạn.',
    desc: 'Khám phá gói tour riêng, lịch trình đề xuất, bộ sưu tập lưu trú, trải nghiệm bản địa và thiết kế chuyến đi trọn vẹn trong một không gian riêng biệt.',
    primaryCta: 'Khám phá Lịch trình & Dịch vụ',
    secondaryCta: 'Thiết kế chuyến đi riêng',
    savedPlacesLabel: 'Địa điểm đã lưu',
    savedDishesLabel: 'Ẩm thực đã chọn',
    unitPlace: 'điểm',
    unitDish: 'món',
  },
});

const DaNangDiscoveryBridge = ({ destinationId = 'da-nang', variant = 'editorial', id }) => {
  const { isKorean } = useLanguage();
  const { tripState } = useTripBuilder();
  const lang = isKorean ? 'ko' : 'vi';
  const copy = COPY[lang];

  const itineraryPath = getDestinationItineraryPath(destinationId);
  const savedPlacesCount = Array.isArray(tripState?.selectedAttractions)
    ? tripState.selectedAttractions.length
    : 0;
  const savedDishesCount = Array.isArray(tripState?.culinaryPreferences)
    ? tripState.culinaryPreferences.length
    : 0;

  if (variant === 'compact') {
    return (
      <div
        id={id}
        className="dn-discovery-ribbon"
        lang={lang}
        role="region"
        aria-label={copy.compactCta}
      >
        <div className="dn-discovery-ribbon__inner">
          <div className="dn-discovery-ribbon__copy">
            <span className="dn-discovery-ribbon__icon" aria-hidden="true">
              <MapPin size={16} />
            </span>
            <p className="dn-discovery-ribbon__text">
              {savedPlacesCount > 0 ? (
                <>
                  <strong>
                    {copy.compactSavedPrefix} {savedPlacesCount} {copy.compactSavedUnit}
                  </strong>
                  <span className="dn-discovery-ribbon__sep" aria-hidden="true">·</span>
                  <span>{copy.compactLabel}</span>
                </>
              ) : (
                <span>{copy.compactLabel}</span>
              )}
            </p>
          </div>

          <Link to={itineraryPath} className="dn-discovery-ribbon__cta">
            <span>{copy.compactCta}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const titleLines = copy.title.split('\n');

  return (
    <section
      id={id || 'discovery-itinerary-bridge'}
      className="dn-discovery-bridge"
      lang={lang}
      aria-labelledby="dn-discovery-bridge-title"
    >
      <div className="dn-discovery-bridge__container">
        <div className="dn-discovery-bridge__panel">
          <div className="dn-discovery-bridge__copy">
            <span className="dn-discovery-bridge__eyebrow">
              <Compass size={14} aria-hidden="true" />
              <span>{copy.eyebrow}</span>
            </span>

            <h2 id="dn-discovery-bridge-title" className="dn-discovery-bridge__title">
              {titleLines.map((line, idx) => (
                <React.Fragment key={idx}>
                  {line}
                  {idx < titleLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </h2>

            <p className="dn-discovery-bridge__desc">{copy.desc}</p>

            {(savedPlacesCount > 0 || savedDishesCount > 0) && (
              <div className="dn-discovery-bridge__saved" aria-live="polite">
                {savedPlacesCount > 0 && (
                  <span className="dn-discovery-bridge__saved-chip">
                    <MapPin size={13} aria-hidden="true" />
                    <span>
                      {copy.savedPlacesLabel}:{' '}
                      <strong>
                        {savedPlacesCount} {copy.unitPlace}
                      </strong>
                    </span>
                  </span>
                )}
                {savedDishesCount > 0 && (
                  <span className="dn-discovery-bridge__saved-chip">
                    <UtensilsCrossed size={13} aria-hidden="true" />
                    <span>
                      {copy.savedDishesLabel}:{' '}
                      <strong>
                        {savedDishesCount} {copy.unitDish}
                      </strong>
                    </span>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="dn-discovery-bridge__actions">
            <Link to={itineraryPath} className="dn-discovery-bridge__btn-primary">
              <span>{copy.primaryCta}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link
              to={`${itineraryPath}#trip-builder`}
              className="dn-discovery-bridge__btn-secondary"
            >
              <Compass size={16} aria-hidden="true" />
              <span>{copy.secondaryCta}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DaNangDiscoveryBridge;
