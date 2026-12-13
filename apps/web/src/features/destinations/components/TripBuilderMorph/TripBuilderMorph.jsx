import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Bed,
  Briefcase,
  Calendar,
  Car,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Plane,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import {
  submitConsultation,
  unavailableCopy,
} from '../../../../components/common/QuoteModal/consultationModel';
import { useConsultation } from '../../../../context/ConsultationContext';
import { useLanguage } from '../../../../context/LanguageContext';
import { getDaNangMediaSrc } from '../../data/media/da-nang.media';
import { loadTrips } from '../../../my-trip/store';
import {
  isCulinarySelected,
  readPrivateTours,
  useTripBuilder,
} from '../../context/TripBuilderContext';
import SavedPrivateTours from './SavedPrivateTours';
import './TripBuilderMorph.css';

const STEPS_VI = Object.freeze([
  { id: 1, label: 'Thông tin' },
  { id: 2, label: 'Dịch vụ' },
  { id: 3, label: 'Trải nghiệm' },
  { id: 4, label: 'Xác nhận' },
]);

const STEPS_KO = Object.freeze([
  { id: 1, label: '기본 정보' },
  { id: 2, label: '서비스 구성' },
  { id: 3, label: '명소 · 미식' },
  { id: 4, label: '확인 · 상담' },
]);

const SERVICE_TABS = Object.freeze([
  { id: 'accommodation', Icon: Bed, vi: 'Lưu trú', ko: '숙소' },
  { id: 'transport', Icon: Car, vi: 'Xe riêng', ko: '전용 차량' },
  { id: 'guide', Icon: UserCheck, vi: 'HDV riêng', ko: '가이드' },
  { id: 'flight', Icon: Plane, vi: 'Vé máy bay', ko: '항공권' },
]);

function readSyncedTripProducts(destinationSlug) {
  const synced = [];
  const seen = new Set();

  // 1. Sync from My Trip store (Homepage, Marketplace, PDP)
  try {
    const store = loadTrips();
    const activeTrip = store?.trips?.find((t) => t.id === store.activeTripId) || store?.trips?.[0];
    if (Array.isArray(activeTrip?.items)) {
      for (const item of activeTrip.items) {
        const destIds = item.destinationIds || item.displaySnapshot?.destinationIds || [];
        const matchesDest =
          !destinationSlug || destIds.length === 0 || destIds.includes(destinationSlug);
        if (!matchesDest) continue;
        const key = item.productId || item.id;
        if (seen.has(key)) continue;
        seen.add(key);

        // Strictly use valid Backend price only (never Reference Price)
        const priceObj = item.verifiedPrice || item.backendEstimate || null;
        const validAmount =
          priceObj && Number.isSafeInteger(priceObj.amount) && priceObj.amount > 0
            ? priceObj.amount
            : null;

        synced.push({
          id: key,
          name: item.displaySnapshot?.name || { ko: item.title || '', vi: item.title || '' },
          salesStatus: item.salesStatus || 'open',
          validAmount,
          currency: priceObj?.currency || 'KRW',
          source: 'my-trip',
        });
      }
    }
  } catch {
    // Ignore storage read error
  }

  // 2. Sync from Saved Private Tours (PDP Trip Builder)
  try {
    const savedTours = readPrivateTours();
    for (const entry of savedTours) {
      if (seen.has(entry.productId)) continue;
      seen.add(entry.productId);
      const validAmount =
        Number.isSafeInteger(entry.total) && entry.total > 0 ? entry.total : null;
      synced.push({
        id: entry.productId,
        name: entry.name || { ko: entry.slug, vi: entry.slug },
        salesStatus: entry.salesStatus || 'open',
        validAmount,
        currency: entry.currency || 'KRW',
        source: 'private-tour',
      });
    }
  } catch {
    // Ignore storage read error
  }

  return synced;
}

const TripBuilderMorph = ({ destinationConfig }) => {
  const {
    tripState,
    setStep,
    nextStep,
    prevStep,
    updateField,
    toggleAttraction,
    toggleCulinary,
  } = useTripBuilder();

  const { isKorean } = useLanguage();
  const { openNewConsultation } = useConsultation();
  const lang = isKorean ? 'ko' : 'vi';
  const tr = (ko, vi) => (isKorean ? ko : vi);
  const unselectedLabel = tr('선택 안 함', 'Chưa chọn');

  const destSlug = destinationConfig?.id || destinationConfig?.slug || 'da-nang';
  const isHanoiDestination = destSlug === 'ha-noi';

  const destNameDisplay = isKorean
    ? destinationConfig
      ? `${destinationConfig.nameKr} (${destinationConfig.nameEn})`
      : '다낭 (Da Nang)'
    : destinationConfig?.name || tripState.destination || 'Đà Nẵng';

  const destShortName = isKorean
    ? destinationConfig?.nameKr || '다낭'
    : destinationConfig?.name || 'Đà Nẵng';

  const summaryHeroImage =
    destinationConfig?.hero?.image ||
    destinationConfig?.hero?.poster ||
    destinationConfig?.attractions?.items?.[0]?.image ||
    getDaNangMediaSrc('city-arrival-panorama');

  const [activeServiceTab, setActiveServiceTab] = useState('accommodation');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [submissionStatus, setSubmissionStatus] = useState(null);
  const [syncedProducts, setSyncedProducts] = useState(() => readSyncedTripProducts(destSlug));
  const sectionRef = useRef(null);

  // Keep synced products fresh on focus / storage updates
  useEffect(() => {
    const refreshSynced = () => setSyncedProducts(readSyncedTripProducts(destSlug));
    refreshSynced();
    window.addEventListener('storage', refreshSynced);
    window.addEventListener('focus', refreshSynced);
    return () => {
      window.removeEventListener('storage', refreshSynced);
      window.removeEventListener('focus', refreshSynced);
    };
  }, [destSlug]);

  // Refresh downstream ScrollTrigger positions softly on height change (no forced scroll!)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    let lastHeight = Math.round(el.offsetHeight || 0);
    let rafId = null;

    const ro = new ResizeObserver(() => {
      const nextHeight = Math.round(el.offsetHeight || 0);
      if (Math.abs(nextHeight - lastHeight) < 6) return;
      lastHeight = nextHeight;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    });

    ro.observe(el);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const accommodationOptions = useMemo(
    () =>
      isHanoiDestination
        ? isKorean
          ? [
              { id: 'heritage', title: '5성급 프렌치 헤리티지 럭셔리 호텔', desc: '소피텔 레전드 메트로폴, 카펠라 하노이 등' },
              { id: 'westlake', title: '서호 레이크뷰 5성급 럭셔리 호텔', desc: '인터컨티넨탈 하노이 웨스트레이크, 롯데호텔 등' },
              { id: 'boutique', title: '구시가지 최고급 부티크 호텔', desc: '디 오리엔탈 제이드, 라 시에스타 등 올드쿼터 중심' },
              { id: 'city5star', title: '시내 중심가 5성급 비즈니스 호텔', desc: '주요 명소 인접, 최적의 동선' },
              { id: 'self', title: '숙소 직접 예약 (기타 서비스만 이용)', desc: '이미 호텔을 예약하셨거나 개별 예약 예정' },
            ]
          : [
              { id: 'heritage', title: 'Khách Sạn Di Sản 5 Sao Phong Cách Pháp', desc: 'Sofitel Legend Metropole, Capella Hanoi' },
              { id: 'westlake', title: 'Khách Sạn 5 Sao Ven Hồ Tây', desc: 'InterContinental Hanoi Westlake, Lotte Hotel' },
              { id: 'boutique', title: 'Khách Sạn Boutique Cao Cấp Phố Cổ', desc: 'The Oriental Jade, La Siesta ngay lòng Phố Cổ' },
              { id: 'city5star', title: 'Khách Sạn 5 Sao Trung Tâm Hiện Đại', desc: 'Tiện nghi quốc tế, tối ưu di chuyển' },
              { id: 'self', title: 'Khách Tự Đặt Phòng', desc: 'Chỉ cần Super EZ Tour sắp xếp các dịch vụ còn lại' },
            ]
        : isKorean
        ? [
            { id: 'resort', title: '5성급 럭셔리 비치 리조트', desc: '프라이빗 비치 & 인피니티 풀 (하얏트, 인터컨티넨탈, 풀만)' },
            { id: 'villa', title: '프라이빗 풀빌라 (개별 수영장)', desc: '2~4베드룸 독채 빌라, 프라이빗 BBQ (프리미어 빌리지, 나만)' },
            { id: '5star', title: '5성급 시내 / 한강 뷰 호텔', desc: '한강 야경 및 시내 중심가 특급 호텔 (노보텔, 힐튼)' },
            { id: '4star', title: '미케비치 인근 4성급 호텔', desc: '해변 접근성 우수, 오션뷰 호텔 (TMS, 살라)' },
            { id: 'self', title: '숙소 직접 예약 (기타 서비스만 이용)', desc: '이미 숙소를 예약하셨거나 개별 예약 예정' },
          ]
        : [
            { id: 'resort', title: 'Luxury Resort 5 Sao Ven Biển', desc: 'Bãi biển riêng, hồ bơi vô cực (Hyatt, InterCon, Pullman)' },
            { id: 'villa', title: 'Private Villa Có Hồ Bơi Riêng', desc: 'Biệt thự 2–4 phòng ngủ cho gia đình (Premier Village, Naman)' },
            { id: '5star', title: 'Khách Sạn 5 Sao Trung Tâm / Ven Sông', desc: 'Ngắm sông Hàn và các cây cầu (Novotel, Hilton)' },
            { id: '4star', title: 'Khách Sạn 4 Sao Sát Biển Mỹ Khê', desc: 'Sát biển, phòng hướng biển tối ưu chi phí (TMS, Sala)' },
            { id: 'self', title: 'Khách Tự Đặt Phòng', desc: 'Đã có phòng, chỉ cần sắp xếp các dịch vụ còn lại' },
          ],
    [isHanoiDestination, isKorean]
  );

  const transportOptions = useMemo(
    () =>
      isKorean
        ? [
            { id: 'suv-7', title: '7인승 최고급 SUV / MPV', desc: '포튜너, 카니발 최신형 · 성인 3~5명 최적' },
            { id: 'van-16', title: '16인승 최신형 투어 밴', desc: '포드 트랜짓 / 쏠라티 · 가족 단체 6~12명' },
            { id: 'limousine-vip', title: 'VIP 비즈니스 리무진 (Dcar VIP)', desc: '마사지 캡틴 시트 · VIP 7~9명' },
            { id: 'coach-35', title: '35인승 유니버스 대형 버스', desc: '단체 / 기업 워크숍 15~28명' },
            { id: 'coach-45', title: '45인승 하이클래스 대형 버스', desc: '대규모 단체 30~42명' },
            { id: 'consultant', title: '전문 상담원 추천', desc: '인원 및 수하물에 맞춰 최적 차량 배정' },
          ]
        : [
            { id: 'suv-7', title: 'Xe 7 Chỗ SUV / MPV Cao Cấp', desc: 'Fortuner, Kia Carnival đời mới · 3–5 khách' },
            { id: 'van-16', title: 'Xe 16 Chỗ Du Lịch Hiện Đại', desc: 'Ford Transit Premium / Solati · 6–12 khách' },
            { id: 'limousine-vip', title: 'Limousine VIP Hạng Thương Gia', desc: 'Ghế massage cơ trưởng · 7–9 khách VIP' },
            { id: 'coach-35', title: 'Xe Du Lịch Universe 35 Chỗ', desc: 'Đoàn công ty 15–28 khách' },
            { id: 'coach-45', title: 'Xe Du Lịch Universe 45 Chỗ', desc: 'Đoàn doanh nghiệp lớn 30–42 khách' },
            { id: 'consultant', title: 'Để chuyên viên đề xuất loại xe phù hợp', desc: 'Tối ưu theo số khách và hành lý thực tế' },
          ],
    [isKorean]
  );

  const attractionOptions = useMemo(
    () =>
      destinationConfig?.attractions?.items
        ? destinationConfig.attractions.items.map((spot) => ({
            id: spot.id,
            name: isKorean ? spot.nameKr || spot.name : spot.nameVi || spot.name,
          }))
        : isKorean
        ? [
            { id: 'ba-na-hills', name: '바나힐 & 골든 브릿지' },
            { id: 'my-khe-beach', name: '미케 비치 해변' },
            { id: 'son-tra-peninsula', name: '손짜 반도 & 린응사' },
            { id: 'marble-mountains', name: '오행산 & 후옌콩 동굴' },
            { id: 'dragon-bridge', name: '용다리 야경 & 한강 유람선' },
            { id: 'hai-van-pass', name: '하이반 고개 & 랑코만' },
            { id: 'hoi-an-ancient-town', name: '호이안 올드타운' },
          ]
        : [
            { id: 'ba-na-hills', name: 'Bà Nà Hills & Cầu Vàng' },
            { id: 'my-khe-beach', name: 'Bãi biển Mỹ Khê' },
            { id: 'son-tra-peninsula', name: 'Bán đảo Sơn Trà & Chùa Linh Ứng' },
            { id: 'marble-mountains', name: 'Ngũ Hành Sơn & Động Huyền Không' },
            { id: 'dragon-bridge', name: 'Cầu Rồng & Du thuyền sông Hàn' },
            { id: 'hai-van-pass', name: 'Đèo Hải Vân & Vịnh Lăng Cô' },
            { id: 'hoi-an-ancient-town', name: 'Phố cổ Hội An' },
          ],
    [destinationConfig, isKorean]
  );

  const culinaryOptions = useMemo(
    () =>
      destinationConfig?.culinary?.dishes
        ? destinationConfig.culinary.dishes.map((dish) =>
            isKorean ? dish.nameKr || dish.name : dish.nameVi || dish.name
          )
        : isKorean
        ? [
            '현지 대표 미식 (미꽝, 반짱팃헤오)',
            '당일 조업 활 해산물 만찬',
            '비치 프론트 파인다이닝',
            '가족 단위 편안한 다이닝',
          ]
        : [
            'Đặc sản địa phương (Mì Quảng, Bánh tráng thịt heo)',
            'Hải sản tươi sống bắt tại bể',
            'Fine Dining / Tiệc tối ven biển',
            'Ẩm thực gia đình đa thế hệ',
          ],
    [destinationConfig, isKorean]
  );

  // Resolved Summary Labels (strictly "Chưa chọn" / "선택 안 함" when not chosen by user)
  const selectedAccommodationLabel = tripState.accommodationType
    ? accommodationOptions.find((opt) => opt.id === tripState.accommodationType)?.title ||
      tripState.accommodationName ||
      tripState.accommodationType
    : unselectedLabel;

  const selectedTransportLabel = tripState.transportType
    ? transportOptions.find((v) => v.id === tripState.transportType)?.title ||
      tripState.transportType
    : unselectedLabel;

  const selectedGuideLabel = !tripState.guideOption
    ? unselectedLabel
    : tripState.guideOption === 'dedicated'
    ? tr(`전담 가이드 (${tripState.guideLanguage})`, `HDV riêng (${tripState.guideLanguage})`)
    : tr('가이드 미포함', 'Không cần HDV');

  const selectedFlightLabel = !tripState.flightOption
    ? unselectedLabel
    : tripState.flightOption === 'need_support'
    ? tr(`항공권 지원 (${tripState.departureCity})`, `Hỗ trợ vé (${tripState.departureCity})`)
    : tripState.flightOption === 'have_ticket'
    ? tr('개별 발권 완료', 'Đã tự đặt vé')
    : tr('추후 결정', 'Tư vấn sau');

  const selectedAttractionNames = tripState.selectedAttractions.map((spotId) => {
    const matched = attractionOptions.find((spot) => spot.id === spotId);
    return matched ? matched.name : spotId;
  });

  const closedSyncedProducts = syncedProducts.filter(
    (p) => p.salesStatus === 'closed' || p.salesStatus === 'paused'
  );

  const steps = isKorean ? STEPS_KO : STEPS_VI;
  const currentStep = Math.min(Math.max(Number(tripState.currentStep) || 1, 1), 4);

  const validateStep = (stepToCheck) => {
    const errors = {};
    if (stepToCheck === 1) {
      if (tripState.adultsCount < 1) {
        errors.adultsCount = tr('성인 1명 이상을 선택해 주세요.', 'Vui lòng chọn ít nhất 1 người lớn.');
      }
    } else if (stepToCheck === 4) {
      if (!tripState.contactName.trim()) {
        errors.contactName = tr('성함을 입력해 주세요.', 'Vui lòng nhập họ và tên.');
      }
      if (!tripState.contactPhone.trim()) {
        errors.contactPhone = tr(
          '연락처 또는 카카오톡 ID를 입력해 주세요.',
          'Vui lòng nhập số điện thoại hoặc Zalo.'
        );
      }
      if (closedSyncedProducts.length > 0) {
        errors.closedProducts = tr(
          '저장된 상품 중 현재 판매 중단된 항목이 포함되어 있습니다.',
          'Có sản phẩm đã lưu đang tạm ngừng bán — chuyên viên sẽ tư vấn phương án thay thế.'
        );
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).filter((k) => k !== 'closedProducts').length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      nextStep();
    }
  };

  const handleStepSelect = (targetStep) => {
    if (targetStep <= currentStep || validateStep(currentStep)) {
      setStep(targetStep);
    }
  };

  const handleOpenSharedConsultation = () => {
    const summaryLines = [
      `${tr('목적지', 'Điểm đến')}: ${destShortName}`,
      `${tr('기간', 'Thời gian')}: ${tripState.durationDays}N${tripState.durationDays - 1}Đ`,
      `${tr('인원', 'Quy mô')}: ${tripState.adultsCount} ${tr('성인', 'người lớn')}${tripState.childrenCount > 0 ? `, ${tripState.childrenCount} ${tr('아동', 'trẻ em')}` : ''}`,
      `${tr('숙소', 'Lưu trú')}: ${selectedAccommodationLabel}`,
      `${tr('차량', 'Xe riêng')}: ${selectedTransportLabel}`,
      `${tr('가이드', 'HDV')}: ${selectedGuideLabel}`,
      `${tr('항공권', 'Vé máy bay')}: ${selectedFlightLabel}`,
      selectedAttractionNames.length > 0
        ? `${tr('명소', 'Địa điểm')}: ${selectedAttractionNames.join(', ')}`
        : null,
      tripState.specialRequests ? `${tr('요청', 'Ghi chú')}: ${tripState.specialRequests}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    if (typeof openNewConsultation === 'function') {
      openNewConsultation({
        source: 'trip-builder',
        destinationId: destSlug,
        departureDate: tripState.departureDate || undefined,
        notes: summaryLines.slice(0, 900),
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateStep(4)) return;
    if (!import.meta.env.PROD) {
      setSubmissionStatus(submitConsultation().status);
    }
  };

  const serviceStatusMap = {
    accommodation: Boolean(tripState.accommodationType),
    transport: Boolean(tripState.transportType),
    guide: Boolean(tripState.guideOption),
    flight: Boolean(tripState.flightOption),
  };

  const renderSummaryBody = () => (
    <>
      <div className="td-sum-hero">
        <img src={summaryHeroImage} alt={destShortName} loading="lazy" decoding="async" />
        <div className="td-sum-hero-scrim" aria-hidden="true" />
        <div className="td-sum-hero-copy">
          <span className="td-sum-badge">
            <ShieldCheck size={12} aria-hidden="true" />
            <span>{tr('100% 프라이빗 맞춤', 'Tour riêng 100%')}</span>
          </span>
          <h4 className="td-sum-title">{tr('나의 맞춤 여행 요약', 'Tóm tắt hành trình')}</h4>
          <span className="td-sum-dest">{destNameDisplay}</span>
        </div>
      </div>

      <div className="td-sum-rows">
        <div className="td-sum-row">
          <Calendar size={14} className="td-sum-icon" aria-hidden="true" />
          <div>
            <span className="td-sum-lbl">{tr('일정', 'Thời gian')}</span>
            <strong>
              {isKorean
                ? `${tripState.durationDays - 1}박 ${tripState.durationDays}일`
                : `${tripState.durationDays} ngày ${tripState.durationDays - 1} đêm`}
              {tripState.departureDate ? ` · ${tripState.departureDate}` : ''}
            </strong>
          </div>
        </div>

        <div className="td-sum-row">
          <Users size={14} className="td-sum-icon" aria-hidden="true" />
          <div>
            <span className="td-sum-lbl">{tr('인원', 'Quy mô đoàn')}</span>
            <strong>
              {isKorean
                ? `성인 ${tripState.adultsCount}명${tripState.childrenCount > 0 ? ` · 아동 ${tripState.childrenCount}명` : ''}`
                : `${tripState.adultsCount} người lớn${tripState.childrenCount > 0 ? ` · ${tripState.childrenCount} trẻ em` : ''}`}
            </strong>
          </div>
        </div>

        <div className="td-sum-row">
          <Bed size={14} className="td-sum-icon" aria-hidden="true" />
          <div>
            <span className="td-sum-lbl">{tr('숙소', 'Lưu trú')}</span>
            <strong className={!tripState.accommodationType ? 'td-sum-unset' : ''}>
              {selectedAccommodationLabel}
            </strong>
          </div>
        </div>

        <div className="td-sum-row">
          <Car size={14} className="td-sum-icon" aria-hidden="true" />
          <div>
            <span className="td-sum-lbl">{tr('전용 차량', 'Xe riêng')}</span>
            <strong className={!tripState.transportType ? 'td-sum-unset' : ''}>
              {selectedTransportLabel}
            </strong>
          </div>
        </div>

        <div className="td-sum-row">
          <UserCheck size={14} className="td-sum-icon" aria-hidden="true" />
          <div>
            <span className="td-sum-lbl">{tr('가이드', 'Hướng dẫn viên')}</span>
            <strong className={!tripState.guideOption ? 'td-sum-unset' : ''}>
              {selectedGuideLabel}
            </strong>
          </div>
        </div>

        <div className="td-sum-row">
          <Plane size={14} className="td-sum-icon" aria-hidden="true" />
          <div>
            <span className="td-sum-lbl">{tr('항공권', 'Vé máy bay')}</span>
            <strong className={!tripState.flightOption ? 'td-sum-unset' : ''}>
              {selectedFlightLabel}
            </strong>
          </div>
        </div>

        <div className="td-sum-row">
          <MapPin size={14} className="td-sum-icon" aria-hidden="true" />
          <div>
            <span className="td-sum-lbl">
              {tr(`명소 (${selectedAttractionNames.length})`, `Địa điểm (${selectedAttractionNames.length})`)}
            </span>
            <strong className={selectedAttractionNames.length === 0 ? 'td-sum-unset' : 'td-sum-multi'}>
              {selectedAttractionNames.length > 0 ? selectedAttractionNames.join(', ') : unselectedLabel}
            </strong>
          </div>
        </div>

        {tripState.culinaryPreferences.length > 0 && (
          <div className="td-sum-row">
            <UtensilsCrossed size={14} className="td-sum-icon" aria-hidden="true" />
            <div>
              <span className="td-sum-lbl">
                {tr(`미식 (${tripState.culinaryPreferences.length})`, `Ẩm thực (${tripState.culinaryPreferences.length})`)}
              </span>
              <strong className="td-sum-multi">{tripState.culinaryPreferences.join(', ')}</strong>
            </div>
          </div>
        )}

        {syncedProducts.length > 0 && (
          <div className="td-sum-synced">
            <span className="td-sum-synced-title">
              <Briefcase size={13} aria-hidden="true" />
              <span>
                {tr(
                  `동기화된 상품 (${syncedProducts.length})`,
                  `Sản phẩm đã đồng bộ (${syncedProducts.length})`
                )}
              </span>
            </span>
            <ul>
              {syncedProducts.map((prod) => (
                <li key={prod.id}>
                  <span>{prod.name?.[lang] || prod.name?.vi || prod.name?.ko}</span>
                  <small>
                    {prod.validAmount
                      ? new Intl.NumberFormat(isKorean ? 'ko-KR' : 'vi-VN', {
                          style: 'currency',
                          currency: prod.currency,
                        }).format(prod.validAmount)
                      : tr('별도 견적', 'Báo giá riêng')}
                  </small>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="td-sum-guarantee">
        <Check size={13} aria-hidden="true" />
        <span>{tr('쇼핑 강요 0% · 숨은 추가 비용 없음', 'Cam kết 0% Shopping · Không phụ phí ẩn')}</span>
      </div>
    </>
  );

  return (
    <section
      className="dest-section td-section"
      id="trip-builder"
      ref={sectionRef}
      lang={lang}
      aria-labelledby="td-heading"
    >
      <div className="td-container">
        <SavedPrivateTours />

        {/* Compact Luxury Header */}
        <header className="td-header">
          <div className="td-header-copy">
            <span className="td-eyebrow">
              <Compass size={13} aria-hidden="true" />
              <span>TRIP DESIGNER</span>
            </span>
            <h2 id="td-heading" className="td-title">
              {tr('나만의 맞춤 여행 설계', 'Thiết kế chuyến đi của riêng bạn')}
            </h2>
            <p className="td-subtitle">
              {tr(
                `4단계로 ${destShortName} 맞춤 일정을 간편하게 구성하고 전담 컨시어지 상담을 받아보세요.`,
                `Chỉ với 4 bước gọn nhẹ để hoàn thiện ý tưởng hành trình ${destShortName} theo nhịp điệu riêng.`
              )}
            </p>
          </div>

          {/* Compact 4-Step Stepper */}
          <nav className="td-stepper" aria-label={tr('여행 설계 단계', 'Các bước thiết kế chuyến đi')}>
            {steps.map((s) => {
              const isActive = currentStep === s.id;
              const isDone = currentStep > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`td-step-btn${isActive ? ' td-step-btn--active' : ''}${isDone ? ' td-step-btn--done' : ''}`}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => handleStepSelect(s.id)}
                >
                  <span className="td-step-dot" aria-hidden="true">
                    {isDone ? <Check size={12} strokeWidth={2.5} /> : s.id}
                  </span>
                  <span className="td-step-label">{s.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Mobile Collapsible Summary Bar */}
        <div className="td-mobile-summary">
          <button
            type="button"
            className="td-mobile-summary-toggle"
            aria-expanded={mobileSummaryOpen}
            onClick={() => setMobileSummaryOpen((v) => !v)}
          >
            <div>
              <strong>{tr('나의 맞춤 여행 요약', 'Tóm tắt hành trình')}</strong>
              <span>
                {destShortName} · {tripState.durationDays}N{tripState.durationDays - 1}Đ ·{' '}
                {tripState.adultsCount + tripState.childrenCount} {tr('명', 'khách')}
              </span>
            </div>
            <ChevronDown
              size={18}
              className={mobileSummaryOpen ? 'td-rotated' : ''}
              aria-hidden="true"
            />
          </button>
          {mobileSummaryOpen && (
            <div className="td-mobile-summary-panel">{renderSummaryBody()}</div>
          )}
        </div>

        {/* Desktop 60/40 Layout: Form Left (60%) + Sticky Summary Right (40%) */}
        <div className="td-layout">
          <div className="td-form-card">
            <div key={`step-${currentStep}`} className="td-step-stage">
              {/* STEP 1: Thông tin */}
              {currentStep === 1 && (
                <div className="td-pane">
                  <div className="td-pane-head">
                    <span className="td-pane-kicker">{tr('STEP 01 / 04', 'BƯỚC 01 / 04')}</span>
                    <h3 className="td-pane-title">
                      {tr('여행 기간 및 인원 정보', 'Thông tin chuyến đi')}
                    </h3>
                  </div>

                  {(syncedProducts.length > 0 || tripState.selectedAttractions.length > 0) && (
                    <div className="td-sync-notice">
                      <Sparkles size={14} aria-hidden="true" />
                      <span>
                        {tr(
                          `기존에 선택한 ${syncedProducts.length}개 상품과 ${tripState.selectedAttractions.length}개 명소가 자동 반영되었습니다.`,
                          `Đã tự động đồng bộ ${syncedProducts.length} sản phẩm và ${tripState.selectedAttractions.length} địa điểm bạn đã chọn.`
                        )}
                      </span>
                    </div>
                  )}

                  <div className="td-grid-2">
                    <div className="td-field">
                      <label className="td-label">{tr('목적지', 'Điểm đến')}</label>
                      <input type="text" className="td-input" value={destNameDisplay} readOnly />
                    </div>

                    <div className="td-field">
                      <label className="td-label">{tr('예정 출발일', 'Ngày khởi hành dự kiến')}</label>
                      <input
                        type="date"
                        className="td-input"
                        value={tripState.departureDate}
                        onChange={(e) => updateField('departureDate', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="td-field">
                    <label className="td-label">{tr('여행 기간', 'Số ngày hành trình')}</label>
                    <div className="td-pill-group">
                      {[3, 4, 5, 6, 7].map((days) => (
                        <button
                          key={days}
                          type="button"
                          className={`td-pill${tripState.durationDays === days ? ' td-pill--active' : ''}`}
                          onClick={() => updateField('durationDays', days)}
                        >
                          {isKorean ? `${days - 1}박 ${days}일` : `${days}N${days - 1}Đ`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="td-grid-2">
                    <div className="td-field">
                      <label className="td-label">{tr('성인 (만 12세 이상)', 'Người lớn (từ 12 tuổi)')}</label>
                      <div className="td-counter">
                        <button
                          type="button"
                          aria-label={tr('성인 감소', 'Giảm người lớn')}
                          onClick={() => updateField('adultsCount', Math.max(1, tripState.adultsCount - 1))}
                        >
                          −
                        </button>
                        <span>{tripState.adultsCount}</span>
                        <button
                          type="button"
                          aria-label={tr('성인 증가', 'Tăng người lớn')}
                          onClick={() => updateField('adultsCount', tripState.adultsCount + 1)}
                        >
                          +
                        </button>
                      </div>
                      {formErrors.adultsCount && (
                        <span className="td-error">{formErrors.adultsCount}</span>
                      )}
                    </div>

                    <div className="td-field">
                      <label className="td-label">{tr('아동 (만 12세 미만)', 'Trẻ em (dưới 12 tuổi)')}</label>
                      <div className="td-counter">
                        <button
                          type="button"
                          aria-label={tr('아동 감소', 'Giảm trẻ em')}
                          onClick={() => updateField('childrenCount', Math.max(0, tripState.childrenCount - 1))}
                        >
                          −
                        </button>
                        <span>{tripState.childrenCount}</span>
                        <button
                          type="button"
                          aria-label={tr('아동 증가', 'Tăng trẻ em')}
                          onClick={() => updateField('childrenCount', tripState.childrenCount + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Dịch vụ (Accommodation · Transport · Guide · Flights — Optional & Skippable) */}
              {currentStep === 2 && (
                <div className="td-pane">
                  <div className="td-pane-head">
                    <span className="td-pane-kicker">{tr('STEP 02 / 04', 'BƯỚC 02 / 04')}</span>
                    <h3 className="td-pane-title">
                      {tr('필요한 서비스만 선택하세요', 'Chọn dịch vụ cần thiết')}
                    </h3>
                    <p className="td-pane-desc">
                      {tr(
                        '원하지 않는 항목은 선택하지 않고 건너뛸 수 있습니다.',
                        'Bạn có thể chọn từng hạng mục hoặc bỏ qua những dịch vụ chưa cần.'
                      )}
                    </p>
                  </div>

                  {/* Compact Sub-tabs for the 4 Service Groups */}
                  <div className="td-service-tabs" role="tablist">
                    {SERVICE_TABS.map((tab) => {
                      const TabIcon = tab.Icon;
                      const isCurrent = activeServiceTab === tab.id;
                      const isChosen = serviceStatusMap[tab.id];
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          className={`td-service-tab${isCurrent ? ' td-service-tab--active' : ''}`}
                          onClick={() => setActiveServiceTab(tab.id)}
                        >
                          <TabIcon size={14} aria-hidden="true" />
                          <span>{tab[lang]}</span>
                          <span
                            className={`td-service-dot${isChosen ? ' td-service-dot--filled' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* 2A. Accommodation */}
                  {activeServiceTab === 'accommodation' && (
                    <div className="td-service-panel">
                      <div className="td-service-bar">
                        <span className="td-label">{tr('선호 숙소 스타일', 'Phong cách lưu trú')}</span>
                        {tripState.accommodationType && (
                          <button
                            type="button"
                            className="td-skip-link"
                            onClick={() => {
                              updateField('accommodationType', '');
                              updateField('accommodationName', '');
                            }}
                          >
                            {tr('선택 해제 (건너뛰기)', 'Bỏ chọn (Chưa cần)')}
                          </button>
                        )}
                      </div>
                      <div className="td-options-list">
                        {accommodationOptions.map((opt) => {
                          const active = tripState.accommodationType === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              className={`td-option-card${active ? ' td-option-card--active' : ''}`}
                              onClick={() => {
                                updateField('accommodationType', active ? '' : opt.id);
                                updateField('accommodationName', active ? '' : opt.title);
                              }}
                            >
                              <span className="td-radio" aria-hidden="true" />
                              <span className="td-option-text">
                                <strong>{opt.title}</strong>
                                <small>{opt.desc}</small>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 2B. Transport */}
                  {activeServiceTab === 'transport' && (
                    <div className="td-service-panel">
                      <div className="td-service-bar">
                        <span className="td-label">{tr('전용 차량 선택', 'Loại xe riêng phục vụ')}</span>
                        {tripState.transportType && (
                          <button
                            type="button"
                            className="td-skip-link"
                            onClick={() => updateField('transportType', '')}
                          >
                            {tr('선택 해제 (건너뛰기)', 'Bỏ chọn (Chưa cần)')}
                          </button>
                        )}
                      </div>
                      <div className="td-options-list">
                        {transportOptions.map((v) => {
                          const active = tripState.transportType === v.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              className={`td-option-card${active ? ' td-option-card--active' : ''}`}
                              onClick={() => updateField('transportType', active ? '' : v.id)}
                            >
                              <span className="td-radio" aria-hidden="true" />
                              <span className="td-option-text">
                                <strong>{v.title}</strong>
                                <small>{v.desc}</small>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 2C. Local Guide */}
                  {activeServiceTab === 'guide' && (
                    <div className="td-service-panel">
                      <div className="td-service-bar">
                        <span className="td-label">{tr('전담 현지 가이드', 'Hướng dẫn viên riêng')}</span>
                        {tripState.guideOption && (
                          <button
                            type="button"
                            className="td-skip-link"
                            onClick={() => updateField('guideOption', '')}
                          >
                            {tr('선택 해제 (건너뛰기)', 'Bỏ chọn (Chưa cần)')}
                          </button>
                        )}
                      </div>
                      <div className="td-options-list">
                        {(isKorean
                          ? [
                              { id: 'dedicated', title: '1:1 전담 프라이빗 가이드', desc: '문화 해설, 사진 촬영, 명소 우선 입장 지원' },
                              { id: 'none', title: '가이드 미포함 (전용 차량 & 기사님만)', desc: '자유로운 독립 일정 선호' },
                            ]
                          : [
                              { id: 'dedicated', title: 'Hướng dẫn viên riêng chuyên tuyến', desc: 'Thuyết minh văn hóa, hỗ trợ chụp ảnh, sắp xếp vé ưu tiên' },
                              { id: 'none', title: 'Không cần HDV (Chỉ xe riêng & tài xế)', desc: 'Ưu tiên tự do khám phá theo nhịp riêng' },
                            ]
                        ).map((g) => {
                          const active = tripState.guideOption === g.id;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              className={`td-option-card${active ? ' td-option-card--active' : ''}`}
                              onClick={() => updateField('guideOption', active ? '' : g.id)}
                            >
                              <span className="td-radio" aria-hidden="true" />
                              <span className="td-option-text">
                                <strong>{g.title}</strong>
                                <small>{g.desc}</small>
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {tripState.guideOption === 'dedicated' && (
                        <div className="td-sub-field">
                          <label className="td-label">{tr('가이드 언어', 'Ngôn ngữ hướng dẫn')}</label>
                          <div className="td-pill-group">
                            {(isKorean
                              ? ['한국어 (전담)', '영어', '베트남어']
                              : ['Tiếng Việt', 'Tiếng Anh', 'Tiếng Hàn', 'Tiếng Trung', 'Tiếng Nhật']
                            ).map((gLang) => (
                              <button
                                key={gLang}
                                type="button"
                                className={`td-pill${tripState.guideLanguage === gLang ? ' td-pill--active' : ''}`}
                                onClick={() => updateField('guideLanguage', gLang)}
                              >
                                {gLang}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2D. Flights */}
                  {activeServiceTab === 'flight' && (
                    <div className="td-service-panel">
                      <div className="td-service-bar">
                        <span className="td-label">{tr('항공권 예약 지원', 'Hỗ trợ vé máy bay')}</span>
                        {tripState.flightOption && (
                          <button
                            type="button"
                            className="td-skip-link"
                            onClick={() => updateField('flightOption', '')}
                          >
                            {tr('선택 해제 (건너뛰기)', 'Bỏ chọn (Chưa cần)')}
                          </button>
                        )}
                      </div>
                      <div className="td-options-list">
                        {(isKorean
                          ? [
                              { id: 'need_support', title: '왕복 항공권 예약 지원 요청', desc: '최적 시간대 안내 및 공항 픽업 연계' },
                              { id: 'have_ticket', title: '항공권 개별 발권 완료', desc: '도착 시간에 맞춰 공항 픽업만 연결' },
                              { id: 'undecided', title: '일정 확정 후 추후 결정', desc: '견적 확인 후 항공권 결정' },
                            ]
                          : [
                              { id: 'need_support', title: 'Cần hỗ trợ đặt vé máy bay khứ hồi', desc: 'Tư vấn giờ bay đẹp kết nối đón sân bay' },
                              { id: 'have_ticket', title: 'Đã tự đặt vé máy bay', desc: 'Chỉ cần xe riêng đón theo giờ hạ cánh' },
                              { id: 'undecided', title: 'Chưa quyết định (Tư vấn sau)', desc: 'Xem lịch trình trước rồi mới đặt vé' },
                            ]
                        ).map((f) => {
                          const active = tripState.flightOption === f.id;
                          return (
                            <button
                              key={f.id}
                              type="button"
                              className={`td-option-card${active ? ' td-option-card--active' : ''}`}
                              onClick={() => updateField('flightOption', active ? '' : f.id)}
                            >
                              <span className="td-radio" aria-hidden="true" />
                              <span className="td-option-text">
                                <strong>{f.title}</strong>
                                <small>{f.desc}</small>
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {tripState.flightOption === 'need_support' && (
                        <div className="td-sub-field">
                          <label className="td-label">{tr('출발 공항', 'Điểm khởi hành dự kiến')}</label>
                          <div className="td-pill-group">
                            {(isKorean
                              ? ['인천 (ICN)', '부산 (PUS)', '대구 (TAE)', '기타 / 국내선']
                              : isHanoiDestination
                              ? ['TP. Hồ Chí Minh (SGN)', 'Đà Nẵng (DAD)', 'Nha Trang (CXR)', 'Quốc tế']
                              : ['Hà Nội (HAN)', 'TP. Hồ Chí Minh (SGN)', 'Hải Phòng (HPH)', 'Quốc tế']
                            ).map((city) => (
                              <button
                                key={city}
                                type="button"
                                className={`td-pill${tripState.departureCity === city ? ' td-pill--active' : ''}`}
                                onClick={() => updateField('departureCity', city)}
                              >
                                {city}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: Trải nghiệm (Attractions + Culinary + Special Requests) */}
              {currentStep === 3 && (
                <div className="td-pane">
                  <div className="td-pane-head">
                    <span className="td-pane-kicker">{tr('STEP 03 / 04', 'BƯỚC 03 / 04')}</span>
                    <h3 className="td-pane-title">
                      {tr('명소 · 미식 & 맞춤 요청', 'Trải nghiệm & Ẩm thực')}
                    </h3>
                  </div>

                  <div className="td-field">
                    <label className="td-label">
                      {tr(
                        `방문 희망 명소 (${tripState.selectedAttractions.length}개 선택)`,
                        `Địa điểm muốn ghé thăm (${tripState.selectedAttractions.length} đã chọn)`
                      )}
                    </label>
                    <div className="td-chip-grid">
                      {attractionOptions.map((spot) => {
                        const checked = tripState.selectedAttractions.includes(spot.id);
                        return (
                          <button
                            key={spot.id}
                            type="button"
                            className={`td-chip${checked ? ' td-chip--active' : ''}`}
                            aria-pressed={checked}
                            onClick={() => toggleAttraction(spot.id)}
                          >
                            <span className="td-chip-check" aria-hidden="true">
                              {checked && <Check size={11} strokeWidth={2.6} />}
                            </span>
                            <span>{spot.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="td-field">
                    <label className="td-label">{tr('선호 미식 스타일', 'Phong cách ẩm thực')}</label>
                    <div className="td-chip-grid">
                      {culinaryOptions.map((food) => {
                        const checked = isCulinarySelected(tripState.culinaryPreferences, food);
                        return (
                          <button
                            key={food}
                            type="button"
                            className={`td-chip${checked ? ' td-chip--active' : ''}`}
                            aria-pressed={checked}
                            onClick={() => toggleCulinary(food)}
                          >
                            <span className="td-chip-check" aria-hidden="true">
                              {checked && <Check size={11} strokeWidth={2.6} />}
                            </span>
                            <span>{food}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="td-field">
                    <label className="td-label">{tr('추가 요청 사항 (선택)', 'Yêu cầu riêng (tùy chọn)')}</label>
                    <textarea
                      rows={2}
                      className="td-textarea"
                      placeholder={tr(
                        '예: 유아용 카시트 필요, 부모님 기념 여행, 천천히 쉬는 일정 선호...',
                        'Ví dụ: cần ghế trẻ em, chuyến đi kỷ niệm gia đình, ưu tiên lịch trình thong thả...'
                      )}
                      disabled={import.meta.env.PROD}
                      value={tripState.specialRequests}
                      onChange={(e) => updateField('specialRequests', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* STEP 4: Xác nhận & Liên hệ */}
              {currentStep === 4 && (
                <div className="td-pane">
                  <div className="td-pane-head">
                    <span className="td-pane-kicker">{tr('STEP 04 / 04', 'BƯỚC 04 / 04')}</span>
                    <h3 className="td-pane-title">
                      {tr('확인 및 상담 요청', 'Xác nhận & nhận tư vấn')}
                    </h3>
                  </div>

                  <p className="td-status-note" role={submissionStatus ? 'alert' : 'status'}>
                    {unavailableCopy[lang]}
                  </p>

                  {formErrors.closedProducts && (
                    <p className="td-warn-note" role="alert">
                      {formErrors.closedProducts}
                    </p>
                  )}

                  <div className="td-grid-2">
                    <div className="td-field">
                      <label className="td-label">{tr('성함 *', 'Họ và tên *')}</label>
                      <input
                        type="text"
                        className={`td-input${formErrors.contactName ? ' td-input--err' : ''}`}
                        placeholder={tr('예: 김민준', 'Ví dụ: Nguyễn Văn An')}
                        disabled={import.meta.env.PROD}
                        value={tripState.contactName}
                        onChange={(e) => updateField('contactName', e.target.value)}
                      />
                      {formErrors.contactName && (
                        <span className="td-error">{formErrors.contactName}</span>
                      )}
                    </div>

                    <div className="td-field">
                      <label className="td-label">
                        {tr('연락처 / 카카오톡 ID *', 'Số điện thoại / Zalo *')}
                      </label>
                      <input
                        type="tel"
                        className={`td-input${formErrors.contactPhone ? ' td-input--err' : ''}`}
                        placeholder={tr('예: 010-1234-5678', 'Ví dụ: 0912 345 678')}
                        disabled={import.meta.env.PROD}
                        value={tripState.contactPhone}
                        onChange={(e) => updateField('contactPhone', e.target.value)}
                      />
                      {formErrors.contactPhone && (
                        <span className="td-error">{formErrors.contactPhone}</span>
                      )}
                    </div>
                  </div>

                  <div className="td-grid-2">
                    <div className="td-field">
                      <label className="td-label">
                        {tr('이메일 (선택)', 'Email nhận lịch trình (tùy chọn)')}
                      </label>
                      <input
                        type="email"
                        className="td-input"
                        placeholder="email@example.com"
                        disabled={import.meta.env.PROD}
                        value={tripState.contactEmail}
                        onChange={(e) => updateField('contactEmail', e.target.value)}
                      />
                    </div>

                    <div className="td-field">
                      <label className="td-label">{tr('선호 상담 채널', 'Kênh tư vấn ưu tiên')}</label>
                      <div className="td-pill-group">
                        {[
                          { id: 'zalo', label: tr('카카오톡', 'Zalo') },
                          { id: 'phone', label: tr('전화', 'Điện thoại') },
                          { id: 'whatsapp', label: 'WhatsApp' },
                        ].map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            className={`td-pill${tripState.preferredChannel === ch.id ? ' td-pill--active' : ''}`}
                            onClick={() => updateField('preferredChannel', ch.id)}
                          >
                            {ch.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <label className="td-privacy">
                    <input
                      type="checkbox"
                      checked={tripState.agreePrivacy}
                      onChange={(e) => updateField('agreePrivacy', e.target.checked)}
                    />
                    <span>
                      {tr(
                        '입력한 내용은 상담 안내 목적으로만 사용되며 현재 테스트 환경에서는 실제 전송되지 않음을 확인했습니다.',
                        'Tôi xác nhận thông tin chỉ dùng cho tư vấn lịch trình và chưa gửi Lead thật ngoài phạm vi được duyệt.'
                      )}
                    </span>
                  </label>
                </div>
              )}
            </div>

            {/* Footer Action Bar */}
            <div className="td-actions">
              {currentStep > 1 ? (
                <button type="button" className="td-btn-ghost" onClick={prevStep}>
                  <ChevronLeft size={16} aria-hidden="true" />
                  <span>{tr('이전 단계', 'Quay lại')}</span>
                </button>
              ) : (
                <span />
              )}

              {currentStep < 4 ? (
                <button type="button" className="td-btn-primary" onClick={handleNext}>
                  <span>{tr('다음 단계', 'Tiếp tục')}</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              ) : (
                <div className="td-submit-group">
                  <button
                    type="button"
                    className="td-btn-secondary"
                    onClick={handleOpenSharedConsultation}
                  >
                    <span>{tr('컨시어지 창에서 상담', 'Mở khung tư vấn chi tiết')}</span>
                  </button>
                  <button
                    type="button"
                    className="td-btn-primary"
                    onClick={handleSubmit}
                    disabled={import.meta.env.PROD}
                  >
                    <span>{tr('상담 요청하기', 'Gửi yêu cầu tư vấn')}</span>
                    <Sparkles size={15} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (40%): Sticky Navy & Champagne Gold Trip Summary */}
          <aside className="td-summary-col" aria-label={tr('여행 요약', 'Tóm tắt hành trình')}>
            <div className="td-summary-card">{renderSummaryBody()}</div>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default TripBuilderMorph;
