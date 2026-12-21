import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import { useConsultation } from '../../../../context/ConsultationContext';
import { useTripBuilder } from '../../context/TripBuilderContext';
import { loadTrips } from '../../../my-trip/store';
import { getDestinationDiscoveryPath } from '../../data/destinationRoutes.config';
import './DaNangItineraryClosingCta.css';

const getClosingCopy = (nameKo, nameVi, lang) => (lang === 'ko' ? {
  eyebrow: `COMPLETE YOUR ${nameKo === '푸꾸옥' ? 'PHU QUOC' : nameKo === '다낭' ? 'DA NANG' : 'VIETNAM'} JOURNEY`,
  title: `우리 일행만을 위한 ${nameKo} 여정,\n지금 전담 컨시어지와 완성하세요.`,
  desc: '탐방에서 담은 명소와 선택한 서비스 구성을 바탕으로 1:1 전담 상담원이 최적의 동선과 투명한 견적을 안내해 드립니다.',
  primaryCta: '여행 완성 및 1:1 맞춤 상담',
  myTripCta: '내 여행 확인하기',
  backDiscoveryCta: `${nameKo} 탐방 다시 보기`,
  savedPlacesLabel: '선택한 명소',
  selectedServicesLabel: '선택한 서비스 항목',
  myTripCountLabel: '내 여행 담긴 상품',
  unitPlace: '곳',
  unitService: '개',
  unitItem: '개',
  guarantee: '100% 프라이빗 단독 진행 · 쇼핑 강요 0% · 한국어/베트남어 전담 케어',
} : {
  eyebrow: `HOÀN THIỆN HÀNH TRÌNH ${nameVi.toUpperCase()}`,
  title: `Hoàn thiện chuyến đi ${nameVi}\nvà nhận tư vấn riêng 1:1`,
  desc: 'Dựa trên các địa điểm bạn đã lưu và dịch vụ bạn quan tâm, chuyên viên Super EZ Tour sẽ tối ưu lịch trình thực tế và gửi phương án chi tiết theo đúng nhu cầu đoàn.',
  primaryCta: 'Hoàn thiện chuyến đi & Nhận tư vấn',
  myTripCta: 'Xem My Trip của tôi',
  backDiscoveryCta: `Quay lại Khám phá ${nameVi}`,
  savedPlacesLabel: 'Địa điểm đã chọn',
  selectedServicesLabel: 'Hạng mục dịch vụ',
  myTripCountLabel: 'Dịch vụ trong My Trip',
  unitPlace: 'điểm',
  unitService: 'mục',
  unitItem: 'dịch vụ',
  guarantee: '100% Tour riêng theo đoàn · 0% ép mua sắm · Hỗ trợ song ngữ Việt – Hàn',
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

const DaNangItineraryClosingCta = ({ destination, onOpenConsultModal }) => {
  const { isKorean } = useLanguage();
  const { openNewConsultation } = useConsultation();
  const { tripState } = useTripBuilder();
  const lang = isKorean ? 'ko' : 'vi';
  const nameKo = destination?.nameKr || '다낭';
  const nameVi = destination?.nameVi || 'Đà Nẵng';
  const copy = getClosingCopy(nameKo, nameVi, lang);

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
  const selectedServiceCount = [
    tripState?.accommodationType,
    tripState?.transportType,
    tripState?.guideOption,
    tripState?.flightOption,
  ].filter(Boolean).length;

  const hasProgressSummary =
    savedPlacesCount > 0 || selectedServiceCount > 0 || myTripCount > 0;

  const discoveryPath = getDestinationDiscoveryPath(destination?.id || 'da-nang');

  const handleOpenConsult = () => {
    const summaryParts = [
      savedPlacesCount > 0
        ? `${copy.savedPlacesLabel}: ${savedPlacesCount} ${copy.unitPlace}`
        : null,
      selectedServiceCount > 0
        ? `${copy.selectedServicesLabel}: ${selectedServiceCount} ${copy.unitService}`
        : null,
      myTripCount > 0 ? `${copy.myTripCountLabel}: ${myTripCount} ${copy.unitItem}` : null,
    ].filter(Boolean);

    const payload = {
      source: 'destination-itinerary-cta',
      destinationId: destination?.id || 'da-nang',
      departureDate: tripState?.departureDate || undefined,
      notes: summaryParts.length > 0 ? summaryParts.join(' · ') : undefined,
    };

    if (typeof onOpenConsultModal === 'function') {
      onOpenConsultModal(payload);
    } else if (typeof openNewConsultation === 'function') {
      openNewConsultation(payload);
    }
  };

  const titleLines = copy.title.split('\n');

  return (
    <section
      id="itinerary-final-cta"
      className="dn-itin-closing"
      lang={lang}
      aria-labelledby="dn-itin-closing-title"
    >
      <div className="dn-itin-closing__container">
        <div className="dn-itin-closing__card">
          <div className="dn-itin-closing__copy">
            <span className="dn-itin-closing__eyebrow">
              <Compass size={14} aria-hidden="true" />
              <span>{copy.eyebrow}</span>
            </span>

            <h2 id="dn-itin-closing-title" className="dn-itin-closing__title">
              {titleLines.map((line, idx) => (
                <React.Fragment key={idx}>
                  {line}
                  {idx < titleLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </h2>

            <p className="dn-itin-closing__desc">{copy.desc}</p>

            {hasProgressSummary && (
              <div className="dn-itin-closing__chips" aria-live="polite">
                {savedPlacesCount > 0 && (
                  <span className="dn-itin-closing__chip">
                    <MapPin size={13} aria-hidden="true" />
                    <span>
                      {copy.savedPlacesLabel}:{' '}
                      <strong>
                        {savedPlacesCount} {copy.unitPlace}
                      </strong>
                    </span>
                  </span>
                )}
                {selectedServiceCount > 0 && (
                  <span className="dn-itin-closing__chip">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    <span>
                      {copy.selectedServicesLabel}:{' '}
                      <strong>
                        {selectedServiceCount} {copy.unitService}
                      </strong>
                    </span>
                  </span>
                )}
                {myTripCount > 0 && (
                  <span className="dn-itin-closing__chip">
                    <BriefcaseBusiness size={13} aria-hidden="true" />
                    <span>
                      {copy.myTripCountLabel}:{' '}
                      <strong>
                        {myTripCount} {copy.unitItem}
                      </strong>
                    </span>
                  </span>
                )}
              </div>
            )}

            <p className="dn-itin-closing__guarantee">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>{copy.guarantee}</span>
            </p>
          </div>

          <div className="dn-itin-closing__actions">
            <button
              type="button"
              className="dn-itin-closing__btn-primary"
              onClick={handleOpenConsult}
            >
              <MessageCircle size={17} aria-hidden="true" />
              <span>{copy.primaryCta}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>

            <div className="dn-itin-closing__secondary-row">
              <Link to="/my-trip" className="dn-itin-closing__btn-secondary">
                <BriefcaseBusiness size={15} aria-hidden="true" />
                <span>
                  {copy.myTripCta}
                  {myTripCount > 0 ? ` (${myTripCount})` : ''}
                </span>
              </Link>

              <Link to={discoveryPath} className="dn-itin-closing__btn-ghost">
                <ArrowLeft size={15} aria-hidden="true" />
                <span>{copy.backDiscoveryCta}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DaNangItineraryClosingCta;
