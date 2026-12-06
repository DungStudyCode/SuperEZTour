import { useMemo, useState } from 'react';
import {
  Accessibility,
  ArrowRight,
  Baby,
  BedDouble,
  Bike,
  Calendar,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Coffee,
  Compass,
  Dumbbell,
  ExternalLink,
  Eye,
  HelpCircle,
  ImageOff,
  Info,
  Layers,
  Luggage,
  MapPin,
  Maximize2,
  Minus,
  Plane,
  Plus,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Umbrella,
  Users,
  Utensils,
  Waves,
  Wifi,
  Wine,
  X,
} from 'lucide-react';
import { SafeRichTextOverview } from '../SafeRichTextOverview';
import SignatureConciergeCta from '../private-tour/SignatureConciergeCta';
import {
  AMENITY_CATEGORY_LABELS,
  AMENITY_CONDITION_LABELS,
  PROPERTY_TYPE_LABELS,
  ROOM_AMENITY_LABELS,
  ROOM_CATEGORY_LABELS,
  UNIT_TYPE_LABELS,
  UNIT_TYPE_ORDER,
  formatAreaRange,
  formatBedSummary,
  localizedText,
  normalizeSearchText,
  resolveAccommodationData,
} from './accommodationDataAdapter';
import {
  addDaysIso,
  normalizeStaySelection,
  validateRoomOccupancy,
} from './accommodationPricingAdapter';
import './AccommodationExperience.css';

const AMENITY_ICONS = {
  waves: Waves,
  coffee: Coffee,
  sparkles: Sparkles,
  plane: Plane,
  clock: Clock,
  dumbbell: Dumbbell,
  wine: Wine,
  baby: Baby,
  car: Car,
  wifi: Wifi,
  accessibility: Accessibility,
  umbrella: Umbrella,
  utensils: Utensils,
  users: Users,
  bike: Bike,
  luggage: Luggage,
  shield: Shield,
};

const INITIAL_ROOMS_IN_COLLECTION = 4;
const INITIAL_AMENITIES_VISIBLE = 8;

function AmenityIcon({ iconKey }) {
  const Icon = AMENITY_ICONS[iconKey] || Sparkles;
  return (
    <span className="sig-duotone-icon" aria-hidden="true">
      <Icon size={18} strokeWidth={1.65} />
    </span>
  );
}

function deriveTravelerFits(accData, locale) {
  const fits = [];
  const hasFamilyAmenity = accData.amenities.some((a) => a.category === 'family');
  const hasMultiBr = accData.rooms.some((r) => (r.bedrooms?.length || 0) >= 2 || r.unitType === 'residence' || r.unitType === 'villa');
  const hasSuites = accData.rooms.some((r) => r.unitType === 'suite');
  const hasLeisure = accData.amenities.some((a) => a.category === 'leisure');

  if (hasFamilyAmenity || hasMultiBr) {
    fits.push(locale === 'ko' ? '가족 · 다세대 여행' : 'Gia đình & đa thế hệ');
  }
  if (hasSuites) {
    fits.push(locale === 'ko' ? '커플 · 프라이빗 휴양' : 'Cặp đôi & nghỉ dưỡng riêng tư');
  }
  if (accData.rooms.some((r) => r.unitType === 'residence' || r.unitType === 'villa')) {
    fits.push(locale === 'ko' ? '장기 체류 · 프라이빗 그룹' : 'Lưu trú dài ngày & nhóm riêng');
  }
  if (hasLeisure) {
    fits.push(locale === 'ko' ? '리조트 올데이 힐링' : 'Nghỉ dưỡng trọn ngày tại resort');
  }
  return fits.slice(0, 4);
}

function RoomBedConfigurations({ room, locale, compact = false }) {
  const isKo = locale === 'ko';
  if (room.bedrooms && room.bedrooms.length > 0) {
    return (
      <div className={`sig-bedrooms-box${compact ? ' is-compact' : ''}`}>
        <div className="sig-bedrooms-title">
          <Layers size={13} aria-hidden="true" />
          <span>
            {isKo
              ? `침실 구성 (${room.bedrooms.length}개 침실)`
              : `Cấu trúc phòng ngủ (${room.bedrooms.length} phòng ngủ)`}
          </span>
        </div>
        <div className="sig-bedrooms-list">
          {room.bedrooms.map((br, idx) => (
            <div key={br.id || idx} className="sig-bedroom-item">
              <strong>{localizedText(br.name, locale) || (isKo ? `침실 ${idx + 1}` : `Phòng ngủ ${idx + 1}`)}</strong>
              <div className="sig-bedroom-configs">
                {br.configurations.map((cfg, cIdx) => (
                  <span key={cfg.id || cIdx} className="sig-bed-config-chip">
                    {br.configurations.length > 1 && (
                      <em>{isKo ? `구성 ${cIdx + 1}` : `Tùy chọn ${cIdx + 1}`}: </em>
                    )}
                    {formatBedSummary(cfg.beds, locale)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const flatBeds = formatBedSummary(room.beds, locale);
  if (!flatBeds) return null;
  return (
    <span className="sig-spec-chip">
      <BedDouble size={14} aria-hidden="true" /> {flatBeds}
    </span>
  );
}

/* --------------------------------------------------------------------------
 * Section 02: Signature Overview (Visual-first Luxury Editorial)
 * ------------------------------------------------------------------------ */
function SignatureOverviewSection({ product, locale }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const highlights = useMemo(
    () => (product.content ?? []).filter((item) => item.kind === 'highlight'),
    [product.content],
  );
  const travelerFits = useMemo(() => deriveTravelerFits(accData, locale), [accData, locale]);
  const property = accData.property;
  const isKo = locale === 'ko';
  const districtText = localizedText(property?.district, locale);

  // Pull up to 3 real atmosphere images from product.media (excluding cover)
  const editorialPhotos = useMemo(() => {
    const coverUrl = product.cover?.url || '';
    return (product.media ?? [])
      .filter((m) => m.kind === 'image' && m.url && m.url !== coverUrl)
      .slice(0, 3);
  }, [product.media, product.cover?.url]);

  const unitSummary = useMemo(() => {
    if (!accData.rooms.length) return '';
    const counts = {};
    for (const r of accData.rooms) {
      counts[r.unitType] = (counts[r.unitType] || 0) + 1;
    }
    return UNIT_TYPE_ORDER
      .filter((t) => counts[t] > 0)
      .map((t) => `${UNIT_TYPE_LABELS[t][locale]} ${counts[t]}`)
      .join(' · ');
  }, [accData.rooms, locale]);

  return (
    <div className="sig-section">
      {/* Understated Signature Ribbon */}
      {(property || accData.rooms.length > 0) && (
        <div className="sig-meta-ribbon" aria-label={isKo ? '숙소 핵심 정보' : 'Thông tin cơ sở lưu trú'}>
          {(property?.starRating || property?.type) && (
            <div className="sig-ribbon-item">
              <span className="sig-ribbon-label">{isKo ? '등급 · 유형' : 'Hạng sao · Loại hình'}</span>
              <strong>
                {property.starRating && (
                  <span className="sig-stars">
                    <Star size={14} fill="currentColor" aria-hidden="true" /> {property.starRating}{isKo ? '성급' : ' sao'}
                  </span>
                )}
                {property.type ? ` ${PROPERTY_TYPE_LABELS[property.type]?.[locale] ?? property.type}` : ''}
              </strong>
            </div>
          )}
          {districtText && (
            <div className="sig-ribbon-item">
              <span className="sig-ribbon-label">{isKo ? '위치' : 'Khu vực'}</span>
              <strong><MapPin size={14} aria-hidden="true" /> {districtText}</strong>
            </div>
          )}
          {(property?.checkInTime || property?.checkOutTime) && (
            <div className="sig-ribbon-item">
              <span className="sig-ribbon-label">{isKo ? '체크인 · 체크아웃' : 'Nhận phòng · Trả phòng'}</span>
              <strong><Clock size={14} aria-hidden="true" /> {property.checkInTime || '—'} / {property.checkOutTime || '—'}</strong>
            </div>
          )}
          {accData.rooms.length > 0 && (
            <div className="sig-ribbon-item">
              <span className="sig-ribbon-label">{isKo ? `객실 컬렉션 (${accData.rooms.length})` : `Bộ sưu tập phòng (${accData.rooms.length})`}</span>
              <strong>{unitSummary}</strong>
            </div>
          )}
        </div>
      )}

      {/* Editorial Narrative + Visual Atmosphere Collage */}
      <div className={`sig-overview-editorial${editorialPhotos.length ? ' has-collage' : ''}`}>
        <div className="sig-overview-narrative">
          <div className="sig-section-head">
            <span className="sig-eyebrow">{isKo ? '02 · SIGNATURE OVERVIEW' : '02 · TỔNG QUAN TRẢI NGHIỆM'}</span>
            <h2>{isKo ? '머무는 순간이 여행이 되는 공간' : 'Không gian nghỉ dưỡng định hình hành trình riêng'}</h2>
          </div>

          {(localizedText(product.overview, locale) || localizedText(product.summary, locale)) && (
            <div className="sig-editorial-prose">
              <SafeRichTextOverview text={localizedText(product.overview, locale) || localizedText(product.summary, locale)} />
            </div>
          )}

          {highlights.length > 0 && (
            <div className="sig-editorial-subblock">
              <h3 className="sig-sub-title">{isKo ? '이 숙소를 선택하는 이유' : 'Lý do lựa chọn'}</h3>
              <ul className="sig-highlights-list">
                {highlights.map((item) => (
                  <li key={item.id}>
                    <span className="sig-hl-dot" aria-hidden="true"><Check size={13} /></span>
                    <span>{localizedText(item.body, locale)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {travelerFits.length > 0 && (
            <div className="sig-editorial-subblock">
              <h3 className="sig-sub-title">{isKo ? '추천 여행 스타일' : 'Phù hợp với nhóm khách'}</h3>
              <div className="sig-fit-pills">
                {travelerFits.map((label) => (
                  <span key={label} className="sig-fit-pill">
                    <Compass size={13} aria-hidden="true" /> {label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {editorialPhotos.length > 0 && (
          <div className="sig-editorial-collage" aria-label={isKo ? '리조트 분위기 갤러리' : 'Hình ảnh không gian nghỉ dưỡng'}>
            {editorialPhotos.map((photo, idx) => (
              <figure key={photo.id || idx} className={`sig-collage-tile sig-collage-${idx}`}>
                <img src={photo.url} alt={localizedText(photo.alt, locale) || localizedText(product.name, locale)} loading="lazy" />
              </figure>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Section 03: Facilities & Experiences
 * ------------------------------------------------------------------------ */
function SignatureFacilitiesSection({ product, locale }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const isKo = locale === 'ko';

  const categories = useMemo(() => {
    const present = new Set(accData.amenities.map((a) => a.category));
    return Object.keys(AMENITY_CATEGORY_LABELS).filter((k) => present.has(k));
  }, [accData.amenities]);

  const sortedAmenities = useMemo(() => {
    const base = activeCategory === 'all'
      ? accData.amenities
      : accData.amenities.filter((a) => a.category === activeCategory);
    return [...base].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [accData.amenities, activeCategory]);

  if (!accData.amenities.length) return null;

  const visibleAmenities = showAll ? sortedAmenities : sortedAmenities.slice(0, INITIAL_AMENITIES_VISIBLE);
  const hiddenCount = Math.max(0, sortedAmenities.length - visibleAmenities.length);

  return (
    <div className="sig-section">
      <div className="sig-section-header-row">
        <div className="sig-section-head">
          <span className="sig-eyebrow">{isKo ? '03 · FACILITIES & EXPERIENCES' : '03 · TIỆN ÍCH & TRẢI NGHIỆM'}</span>
          <h2>{isKo ? '리조트 주요 시설 및 휴양 경험' : 'Tiện ích & trải nghiệm nghỉ dưỡng'}</h2>
        </div>

        {categories.length > 1 && (
          <div className="sig-pill-tabs" role="tablist" aria-label={isKo ? '편의시설 분류' : 'Nhóm tiện ích'}>
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              className={`sig-pill-tab${activeCategory === 'all' ? ' is-active' : ''}`}
              onClick={() => { setActiveCategory('all'); setShowAll(false); }}
            >
              {isKo ? '전체' : 'Tất cả'} ({accData.amenities.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`sig-pill-tab${activeCategory === cat ? ' is-active' : ''}`}
                onClick={() => { setActiveCategory(cat); setShowAll(false); }}
              >
                {AMENITY_CATEGORY_LABELS[cat][locale]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="sig-amenities-grid">
        {visibleAmenities.map((item) => {
          const noteText = localizedText(item.note, locale);
          return (
            <article key={item.id} className={`sig-amenity-card${item.featured ? ' is-featured' : ''}`}>
              <AmenityIcon iconKey={item.icon} />
              <div className="sig-amenity-copy">
                <div className="sig-amenity-top">
                  <strong>{localizedText(item.name, locale)}</strong>
                  <span className={`sig-cond-badge sig-cond-${item.condition}`}>
                    {AMENITY_CONDITION_LABELS[item.condition]?.[locale] ?? item.condition}
                  </span>
                </div>
                {noteText && <p>{noteText}</p>}
              </div>
            </article>
          );
        })}
      </div>

      {sortedAmenities.length > INITIAL_AMENITIES_VISIBLE && (
        <div className="sig-expand-row">
          <button type="button" className="sig-ghost-btn" onClick={() => setShowAll((v) => !v)}>
            {showAll ? (
              <><ChevronUp size={15} aria-hidden="true" /> {isKo ? '간략히 보기' : 'Thu gọn tiện ích'}</>
            ) : (
              <><ChevronDown size={15} aria-hidden="true" /> {isKo ? `전체 편의시설 보기 (+${hiddenCount})` : `Xem tất cả tiện ích (+${hiddenCount})`}</>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Section 04: Accommodation Collection (Visual 4-Group Showcase + Journey Builder)
 * ------------------------------------------------------------------------ */
function SignatureCollectionSection({ product, locale, selection, onSelection, preview = false }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const stay = useMemo(() => normalizeStaySelection(selection, accData), [selection, accData]);
  const [inspectRoom, setInspectRoom] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCollection, setActiveCollection] = useState(() => {
    const first = UNIT_TYPE_ORDER.find((ut) => accData.rooms.some((r) => r.unitType === ut));
    return first || 'all';
  });
  const [onlyMultiBedroom, setOnlyMultiBedroom] = useState(false);
  const [showAllInCollection, setShowAllInCollection] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [journeyNoticeOpen, setJourneyNoticeOpen] = useState(false);
  const isKo = locale === 'ko';
  const tr = (ko, vi) => (isKo ? ko : vi);

  const nights = useMemo(() => {
    if (!stay.checkIn || !stay.checkOut || stay.checkOut <= stay.checkIn) return 0;
    const [y1, m1, d1] = stay.checkIn.split('-').map(Number);
    const [y2, m2, d2] = stay.checkOut.split('-').map(Number);
    return Math.max(0, Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000));
  }, [stay.checkIn, stay.checkOut]);

  // Build Visual Collection Showcase Cards (Room / Suite / Residence / Villa)
  const collections = useMemo(() => {
    return UNIT_TYPE_ORDER.map((ut) => {
      const groupRooms = accData.rooms.filter((r) => r.unitType === ut);
      if (!groupRooms.length) return null;
      // STRICT: representative photo MUST come from a room inside this group — never property cover!
      const repRoomWithPhoto = groupRooms.find((r) => Boolean(r.coverUrl)) || null;
      const areas = groupRooms.flatMap((r) => [r.area.min, r.area.max].filter((n) => Number.isFinite(n) && n > 0));
      const minArea = areas.length ? Math.min(...areas) : 0;
      const maxArea = areas.length ? Math.max(...areas) : 0;
      const areaSpan = minArea > 0 ? (maxArea > minArea ? `${minArea}–${maxArea}㎡` : `${minArea}㎡`) : '';
      return {
        unitType: ut,
        count: groupRooms.length,
        coverUrl: repRoomWithPhoto?.coverUrl || null,
        areaSpan,
      };
    }).filter(Boolean);
  }, [accData.rooms]);

  const multiBedroomCount = useMemo(
    () => accData.rooms.filter((r) => (r.bedrooms?.length || 0) >= 2).length,
    [accData.rooms],
  );

  const filteredRooms = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    const effectiveFilter = q ? 'all' : activeCollection;
    return accData.rooms.filter((room) => {
      if (effectiveFilter !== 'all' && room.unitType !== effectiveFilter) return false;
      if (onlyMultiBedroom && (room.bedrooms?.length || 0) < 2) return false;
      if (q) {
        const corpus = normalizeSearchText([
          room.name.ko,
          room.name.vi,
          room.view.ko,
          room.view.vi,
          room.description.ko,
          room.description.vi,
          UNIT_TYPE_LABELS[room.unitType]?.ko,
          UNIT_TYPE_LABELS[room.unitType]?.vi,
          ...room.amenities.map((id) => `${ROOM_AMENITY_LABELS[id]?.ko || ''} ${ROOM_AMENITY_LABELS[id]?.vi || ''}`),
        ].join(' '));
        if (!corpus.includes(q)) return false;
      }
      return true;
    });
  }, [accData.rooms, searchQuery, activeCollection, onlyMultiBedroom]);

  const visibleRooms = (showAllInCollection || Boolean(searchQuery.trim()))
    ? filteredRooms
    : filteredRooms.slice(0, INITIAL_ROOMS_IN_COLLECTION);
  const hiddenRoomsCount = Math.max(0, filteredRooms.length - visibleRooms.length);

  const selectedOccupancy = useMemo(
    () => validateRoomOccupancy(stay.room, stay),
    [stay],
  );

  const handleCheckInChange = (nextCheckIn) => {
    onSelection('accCheckIn', nextCheckIn);
    if (!stay.checkOut || stay.checkOut <= nextCheckIn) {
      onSelection('accCheckOut', addDaysIso(nextCheckIn, 1));
    }
  };

  const handleChildCountChange = (nextCount) => {
    const clamped = Math.max(0, Math.min(10, nextCount));
    onSelection('accChildren', clamped);
    onSelection('accChildAges', Array.from({ length: clamped }, (_, i) => stay.childAges[i] ?? 7));
  };

  const handleChildAgeChange = (idx, age) => {
    const nextAges = [...stay.childAges];
    nextAges[idx] = Math.max(0, Math.min(17, Number(age) || 0));
    onSelection('accChildAges', nextAges);
  };

  const isClosed = product.salesStatus === 'closed';

  const renderJourneySummary = () => (
    <div className="sig-summary-card">
      <div className="sig-summary-head">
        <span className="sig-eyebrow">{tr('YOUR TRAVEL JOURNEY', 'HÀNH TRÌNH CỦA BẠN')}</span>
        <h3>{tr('숙박 선택 요약', 'Tóm tắt lưu trú đã chọn')}</h3>
      </div>

      <div className="sig-summary-rows">
        <div className="sig-summary-row">
          <span>{tr('투숙 일정', 'Ngày lưu trú')}</span>
          <strong>{stay.checkIn} → {stay.checkOut} ({nights}{tr('박', ' đêm')})</strong>
        </div>
        <div className="sig-summary-row">
          <span>{tr('객실 · 인원', 'Phòng & khách')}</span>
          <strong>
            {stay.roomsCount}{tr('객실', ' phòng')} · {tr('성인', 'Người lớn')} {stay.adults}
            {stay.children > 0 ? `, ${tr('아동', 'Trẻ em')} ${stay.children}` : ''}
          </strong>
        </div>
      </div>

      {stay.room ? (
        <div className="sig-selected-room-box">
          <span className="sig-selected-label">{tr('선택한 객실', 'Hạng phòng đang chọn')}</span>
          <strong>{localizedText(stay.room.name, locale)}</strong>
          <div className="sig-selected-meta">
            <span>{UNIT_TYPE_LABELS[stay.room.unitType]?.[locale] ?? stay.room.unitType}</span>
            {formatAreaRange(stay.room.area) && <span>· {formatAreaRange(stay.room.area)}</span>}
            {localizedText(stay.room.view, locale) && <span>· {localizedText(stay.room.view, locale)}</span>}
          </div>
        </div>
      ) : (
        <div className="sig-soft-notice">
          <Info size={15} aria-hidden="true" />
          <p>{tr('컬렉션에서 원하시는 객실을 선택해 주세요.', 'Vui lòng chọn hạng phòng phù hợp từ bộ sưu tập.')}</p>
        </div>
      )}

      {stay.room && (!selectedOccupancy.isValid || selectedOccupancy.warnings.length > 0) && (
        <div className="sig-soft-guidance" role="note">
          <Info size={15} aria-hidden="true" />
          <p>
            {tr(
              `표시된 정원(기준 ${stay.room.capacity.standardAdults}인 / 참고 ${stay.room.capacity.maxGuests}인)은 참고 기준입니다. 가족·아동 동반 시 전담 플래너가 최적 객실 구성을 안내해 드립니다.`,
              `Sức chứa hiển thị (tiêu chuẩn ${stay.room.capacity.standardAdults} / tham khảo ${stay.room.capacity.maxGuests} khách) mang tính tham khảo. Chuyên viên sẽ tư vấn cấu hình chính xác cho gia đình & trẻ em.`,
            )}
          </p>
        </div>
      )}

      <div className="sig-quote-box">
        <span className="sig-quote-label">{tr('맞춤 여행 요금', 'Báo giá theo hành trình')}</span>
        <strong>{tr('전담 플래너 맞춤 견적', 'Báo giá riêng theo ngày')}</strong>
        <p>
          {tr(
            '항공·전용 차량·투어와 함께 묶어 최적의 프라이빗 여정을 제안해 드립니다.',
            'Kết hợp linh hoạt cùng xe riêng, tour tham quan và ưu đãi phòng tốt nhất theo ngày.',
          )}
        </p>
      </div>

      {preview ? (
        <div className="sig-preview-guard" role="status">
          <ShieldCheck size={16} aria-hidden="true" />
          <p>
            {tr(
              '관리자 미리보기 모드입니다. 실제 여행 저장 및 상담 리드 전송은 비활성화되어 있습니다.',
              'Chế độ xem trước quản trị. Chưa lưu hành trình thật và không tạo yêu cầu tư vấn.',
            )}
          </p>
        </div>
      ) : (
        <button
          type="button"
          className="sig-cta-primary"
          disabled={isClosed}
          onClick={() => setJourneyNoticeOpen(true)}
        >
          <span>{isClosed ? tr('현재 예약 중단', 'Tạm ngưng nhận khách') : tr('내 여행에 이 숙소 담기', 'Thêm lưu trú vào hành trình')}</span>
          {!isClosed && <ArrowRight size={16} aria-hidden="true" />}
        </button>
      )}
    </div>
  );

  return (
    <div className="sig-section sig-rooms-section">
      <div className="sig-section-head">
        <span className="sig-eyebrow">{tr('04 · ACCOMMODATION COLLECTION', '04 · BỘ SƯU TẬP HẠNG PHÒNG')}</span>
        <h2>
          {accData.rooms.length > 0
            ? tr(`객실 · 스위트 · 레지던스 · 빌라 (${accData.rooms.length})`, `Khám phá bộ sưu tập lưu trú (${accData.rooms.length} hạng phòng)`)
            : tr('객실 안내', 'Danh sách hạng phòng')}
        </h2>
      </div>

      {/* Visual 4-Group Collection Showcase Cards */}
      {collections.length > 0 && (
        <div className="sig-collection-grid" role="tablist" aria-label={tr('숙소 컬렉션 선택', 'Chọn nhóm bộ sưu tập hạng phòng')}>
          {collections.map((col) => {
            const isActive = !searchQuery.trim() && activeCollection === col.unitType;
            return (
              <button
                key={col.unitType}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`sig-collection-card${isActive ? ' is-active' : ''}`}
                onClick={() => {
                  setSearchQuery('');
                  setActiveCollection(col.unitType);
                  setShowAllInCollection(false);
                }}
              >
                <div className={`sig-collection-media${col.coverUrl ? '' : ' is-monogram'}`}>
                  {col.coverUrl ? (
                    <img src={col.coverUrl} alt={UNIT_TYPE_LABELS[col.unitType][locale]} loading="lazy" />
                  ) : (
                    <div className="sig-collection-monogram" aria-hidden="true">
                      <BedDouble size={24} />
                      <span>{UNIT_TYPE_LABELS[col.unitType][locale]}</span>
                    </div>
                  )}
                  <span className="sig-collection-count">{col.count}{tr('개 유형', ' hạng')}</span>
                </div>
                <div className="sig-collection-meta">
                  <strong>{UNIT_TYPE_LABELS[col.unitType][locale]}</strong>
                  {col.areaSpan && <span>{col.areaSpan}</span>}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Single Stay Configuration Bar */}
      <div className="sig-stay-bar" role="region" aria-label={tr('투숙 일정 및 인원 설정', 'Thiết lập lịch lưu trú và số khách')}>
        <div className="sig-stay-fields">
          <label className="sig-stay-field">
            <span><Calendar size={13} aria-hidden="true" /> {tr('체크인', 'Nhận phòng')}</span>
            <input type="date" value={stay.checkIn} onChange={(e) => handleCheckInChange(e.target.value)} />
          </label>
          <label className="sig-stay-field">
            <span><Calendar size={13} aria-hidden="true" /> {tr('체크아웃', 'Trả phòng')}</span>
            <input type="date" min={addDaysIso(stay.checkIn, 1)} value={stay.checkOut} onChange={(e) => onSelection('accCheckOut', e.target.value)} />
          </label>

          <div className="sig-stay-counter">
            <span>{tr('객실', 'Số phòng')}</span>
            <div className="sig-counter-ctrl">
              <button type="button" aria-label={tr('객실 감소', 'Giảm số phòng')} disabled={stay.roomsCount <= 1} onClick={() => onSelection('accRoomsCount', stay.roomsCount - 1)}>
                <Minus size={13} />
              </button>
              <strong>{stay.roomsCount}</strong>
              <button type="button" aria-label={tr('객실 증가', 'Tăng số phòng')} disabled={stay.roomsCount >= 10} onClick={() => onSelection('accRoomsCount', stay.roomsCount + 1)}>
                <Plus size={13} />
              </button>
            </div>
          </div>

          <div className="sig-stay-counter">
            <span>{tr('성인', 'Người lớn')}</span>
            <div className="sig-counter-ctrl">
              <button type="button" aria-label={tr('성인 감소', 'Giảm người lớn')} disabled={stay.adults <= 1} onClick={() => onSelection('accAdults', stay.adults - 1)}>
                <Minus size={13} />
              </button>
              <strong>{stay.adults}</strong>
              <button type="button" aria-label={tr('성인 증가', 'Tăng người lớn')} disabled={stay.adults >= 20} onClick={() => onSelection('accAdults', stay.adults + 1)}>
                <Plus size={13} />
              </button>
            </div>
          </div>

          <div className="sig-stay-counter">
            <span>{tr('아동', 'Trẻ em')}</span>
            <div className="sig-counter-ctrl">
              <button type="button" aria-label={tr('아동 감소', 'Giảm trẻ em')} disabled={stay.children <= 0} onClick={() => handleChildCountChange(stay.children - 1)}>
                <Minus size={13} />
              </button>
              <strong>{stay.children}</strong>
              <button type="button" aria-label={tr('아동 증가', 'Tăng trẻ em')} disabled={stay.children >= 10} onClick={() => handleChildCountChange(stay.children + 1)}>
                <Plus size={13} />
              </button>
            </div>
          </div>
        </div>

        {stay.children > 0 && (
          <div className="sig-stay-child-ages">
            <span className="sig-child-label"><Baby size={14} aria-hidden="true" /> {tr('아동 나이', 'Độ tuổi trẻ em')}:</span>
            <div className="sig-child-selects">
              {stay.childAges.map((age, idx) => (
                <label key={idx} className="sig-age-pill">
                  <span>{tr(`아동 ${idx + 1}`, `Trẻ ${idx + 1}`)}</span>
                  <select value={age} onChange={(e) => handleChildAgeChange(idx, e.target.value)}>
                    {Array.from({ length: 18 }, (_, n) => (
                      <option key={n} value={n}>{tr(`만 ${n}세`, `${n} tuổi`)}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2-Column Active Collection List + Contextual Sticky Journey Summary */}
      <div className="sig-rooms-workspace">
        <div className="sig-rooms-main">
          {!accData.rooms.length ? (
            <div className="sig-empty-box">
              <BedDouble size={22} aria-hidden="true" />
              <p>
                {tr(
                  '등록된 공개 객실 정보가 아직 없습니다. 희망 일정을 선택해 맞춤 여정을 문의해 주세요.',
                  'Chưa có danh sách hạng phòng công khai. Quý khách vui lòng chọn ngày để nhận tư vấn hành trình.',
                )}
              </p>
            </div>
          ) : (
            <>
              <div className="sig-search-row">
                <div className="sig-search-input-wrap">
                  <Search size={15} className="sig-search-icon" aria-hidden="true" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={tr('전체 22개 객실 중 이름, 전망, 클럽 혜택 검색…', 'Tìm trong toàn bộ hạng phòng theo tên, hướng biển, Club…')}
                    aria-label={tr('객실 검색', 'Tìm kiếm hạng phòng')}
                  />
                  {searchQuery && (
                    <button type="button" className="sig-clear-btn" aria-label={tr('지우기', 'Xóa')} onClick={() => setSearchQuery('')}>
                      <X size={14} />
                    </button>
                  )}
                </div>

                {multiBedroomCount > 0 && (
                  <label className="sig-filter-check">
                    <input
                      type="checkbox"
                      checked={onlyMultiBedroom}
                      onChange={(e) => setOnlyMultiBedroom(e.target.checked)}
                    />
                    <span>{tr(`다침실 구성 명시 (${multiBedroomCount})`, `Có cấu hình nhiều phòng ngủ (${multiBedroomCount})`)}</span>
                  </label>
                )}

                {activeCollection !== 'all' && !searchQuery.trim() && (
                  <button
                    type="button"
                    className="sig-reset-link"
                    onClick={() => { setActiveCollection('all'); setShowAllInCollection(false); }}
                  >
                    {tr(`전체 보기 (${accData.rooms.length})`, `Xem tất cả (${accData.rooms.length})`)}
                  </button>
                )}
              </div>

              {filteredRooms.length === 0 ? (
                <div className="sig-empty-box">
                  <Search size={20} aria-hidden="true" />
                  <div>
                    <p>{tr('검색 조건에 일치하는 객실이 없습니다.', 'Không tìm thấy hạng phòng phù hợp.')}</p>
                    <button type="button" className="sig-ghost-btn" onClick={() => { setSearchQuery(''); setOnlyMultiBedroom(false); }}>
                      <RotateCcw size={13} aria-hidden="true" /> {tr('필터 초기화', 'Đặt lại bộ lọc')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="sig-room-list">
                  {visibleRooms.map((room) => {
                    const isSelected = stay.room?.id === room.id;
                    const areaLabel = formatAreaRange(room.area);
                    const viewText = localizedText(room.view, locale);
                    const hasPhoto = Boolean(room.coverUrl);
                    const showCategory = room.category && room.category !== 'custom' && room.category !== room.unitType;

                    return (
                      <article
                        key={room.id}
                        className={`sig-room-card${hasPhoto ? ' has-photo' : ' is-compact'}${isSelected ? ' is-selected' : ''}`}
                      >
                        {hasPhoto && (
                          <div className="sig-room-photo">
                            <img src={room.coverUrl} alt={localizedText(room.name, locale)} loading="lazy" />
                            {room.featured && <span className="sig-room-featured">{tr('추천', 'Nổi bật')}</span>}
                          </div>
                        )}

                        <div className="sig-room-body">
                          <div className="sig-room-top">
                            <div className="sig-room-heading">
                              <div className="sig-room-tags">
                                <span className="sig-unit-tag">{UNIT_TYPE_LABELS[room.unitType]?.[locale]}</span>
                                {showCategory && <span className="sig-cat-tag">{ROOM_CATEGORY_LABELS[room.category]?.[locale]}</span>}
                                {room.bedrooms.length > 0 && (
                                  <span className="sig-br-tag">{room.bedrooms.length}{tr('침실', ' phòng ngủ')}</span>
                                )}
                                {!hasPhoto && (
                                  <span className="sig-no-photo-tag">
                                    <ImageOff size={12} aria-hidden="true" /> {tr('사진 준비 중', 'Ảnh đang cập nhật')}
                                  </span>
                                )}
                              </div>
                              <h4>{localizedText(room.name, locale)}</h4>
                            </div>

                            <div className="sig-room-actions">
                              <button type="button" className="sig-detail-link" onClick={() => setInspectRoom(room)}>
                                <Eye size={14} aria-hidden="true" />
                                <span>{tr('상세 보기', 'Chi tiết')}</span>
                              </button>
                              <button
                                type="button"
                                className={`sig-select-btn${isSelected ? ' is-selected' : ''}`}
                                onClick={() => onSelection('accRoomId', room.id)}
                              >
                                {isSelected
                                  ? <><Check size={14} aria-hidden="true" /> {tr('선택됨', 'Đã chọn')}</>
                                  : tr('여정에 선택', 'Chọn vào hành trình')}
                              </button>
                            </div>
                          </div>

                          <div className="sig-room-specs">
                            {areaLabel && <span className="sig-spec-chip"><Maximize2 size={14} aria-hidden="true" /> {areaLabel}</span>}
                            {viewText && <span className="sig-spec-chip"><Sparkles size={14} aria-hidden="true" /> {viewText}</span>}
                            <span className="sig-spec-chip">
                              <Users size={14} aria-hidden="true" />{' '}
                              {tr(
                                `기준 ${room.capacity.standardAdults}인 · 참고 정원 ${room.capacity.maxGuests}인`,
                                `Tiêu chuẩn ${room.capacity.standardAdults} · Tham khảo ${room.capacity.maxGuests} khách`,
                              )}
                            </span>
                            {room.bedrooms.length === 0 && <RoomBedConfigurations room={room} locale={locale} compact />}
                          </div>

                          {room.bedrooms.length > 0 && <RoomBedConfigurations room={room} locale={locale} compact />}
                        </div>
                      </article>
                    );
                  })}

                  {hiddenRoomsCount > 0 && (
                    <button type="button" className="sig-show-more-bar" onClick={() => setShowAllInCollection(true)}>
                      <span>{tr(`객실 ${hiddenRoomsCount}개 더 보기`, `Xem thêm ${hiddenRoomsCount} hạng phòng`)}</span>
                      <ChevronDown size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <aside className="sig-rooms-aside" aria-label={tr('여정 선택 요약', 'Tóm tắt hành trình')}>
          {renderJourneySummary()}
        </aside>
      </div>

      {/* Mobile / Tablet Sticky Journey Bottom Bar */}
      <div className="sig-mobile-summary-bar" role="region" aria-label={tr('모바일 여정 요약', 'Tóm tắt hành trình')}>
        <div className="sig-mobile-bar-info">
          <span className="sig-mobile-bar-sub">
            {nights}{tr('박', ' đêm')} · {stay.roomsCount}{tr('객실', ' phòng')} · {stay.adults + stay.children}{tr('명', ' khách')}
          </span>
          <strong>
            {stay.room ? localizedText(stay.room.name, locale) : tr('객실을 선택해 주세요', 'Chọn hạng phòng')}
          </strong>
        </div>
        <button type="button" className="sig-mobile-bar-btn" onClick={() => setMobileSummaryOpen(true)}>
          {tr('여정 요약', 'Xem tóm tắt')}
        </button>
      </div>

      {mobileSummaryOpen && (
        <div className="sig-modal-backdrop" role="dialog" aria-modal="true" aria-label={tr('여정 선택 요약', 'Tóm tắt hành trình')}>
          <div className="sig-drawer-sheet">
            <div className="sig-drawer-close-row">
              <strong>{tr('투숙 선택 요약', 'Tóm tắt lưu trú')}</strong>
              <button type="button" className="sig-icon-btn" aria-label={tr('닫기', 'Đóng')} onClick={() => setMobileSummaryOpen(false)}>
                <X size={18} />
              </button>
            </div>
            {renderJourneySummary()}
          </div>
        </div>
      )}

      {/* Spacious Room Detail Modal */}
      {inspectRoom && (
        <div className="sig-modal-backdrop" role="dialog" aria-modal="true" aria-label={localizedText(inspectRoom.name, locale)}>
          <div className="sig-room-detail-modal">
            <header className="sig-modal-head">
              <div>
                <div className="sig-room-tags">
                  <span className="sig-unit-tag">{UNIT_TYPE_LABELS[inspectRoom.unitType]?.[locale]}</span>
                  {inspectRoom.bedrooms.length > 0 && (
                    <span className="sig-br-tag">{inspectRoom.bedrooms.length}{tr('침실', ' phòng ngủ')}</span>
                  )}
                </div>
                <h3>{localizedText(inspectRoom.name, locale)}</h3>
              </div>
              <button type="button" className="sig-icon-btn" aria-label={tr('닫기', 'Đóng')} onClick={() => setInspectRoom(null)}>
                <X size={18} />
              </button>
            </header>

            <div className="sig-modal-body">
              {inspectRoom.coverUrl ? (
                <div className="sig-modal-gallery">
                  <img className="sig-modal-hero-img" src={inspectRoom.coverUrl} alt={localizedText(inspectRoom.name, locale)} />
                  {inspectRoom.media.filter((m) => m.kind === 'image' && m.url !== inspectRoom.coverUrl).length > 0 && (
                    <div className="sig-modal-thumbs">
                      {inspectRoom.media
                        .filter((m) => m.kind === 'image' && m.url !== inspectRoom.coverUrl)
                        .slice(0, 6)
                        .map((m) => (
                          <img key={m.id} src={m.url} alt={localizedText(m.alt, locale)} loading="lazy" />
                        ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="sig-modal-no-photo">
                  <ImageOff size={22} aria-hidden="true" />
                  <span>{tr('이 객실의 전용 사진은 현재 준비 중입니다.', 'Ảnh riêng của hạng phòng này đang được cập nhật.')}</span>
                </div>
              )}

              <div className="sig-modal-specs-strip">
                {formatAreaRange(inspectRoom.area) && (
                  <div><span>{tr('면적', 'Diện tích')}</span><strong>{formatAreaRange(inspectRoom.area)}</strong></div>
                )}
                {localizedText(inspectRoom.view, locale) && (
                  <div><span>{tr('전망', 'Hướng nhìn')}</span><strong>{localizedText(inspectRoom.view, locale)}</strong></div>
                )}
                <div>
                  <span>{tr('참고 정원', 'Sức chứa tham khảo')}</span>
                  <strong>{tr(`기준 ${inspectRoom.capacity.standardAdults}인 / 최대 ${inspectRoom.capacity.maxGuests}인`, `Tiêu chuẩn ${inspectRoom.capacity.standardAdults} / Tối đa ${inspectRoom.capacity.maxGuests} khách`)}</strong>
                </div>
              </div>

              {localizedText(inspectRoom.description, locale) && (
                <p className="sig-modal-desc">{localizedText(inspectRoom.description, locale)}</p>
              )}

              <RoomBedConfigurations room={inspectRoom} locale={locale} />

              {inspectRoom.highlights[locale]?.length > 0 && (
                <div className="sig-modal-block">
                  <h4>{tr('객실 하이라이트', 'Điểm nổi bật của hạng phòng')}</h4>
                  <ul className="sig-highlights-list">
                    {inspectRoom.highlights[locale].map((h, i) => (
                      <li key={i}><span className="sig-hl-dot" aria-hidden="true"><Check size={12} /></span><span>{h}</span></li>
                    ))}
                  </ul>
                </div>
              )}

              {inspectRoom.amenities.length > 0 && (
                <div className="sig-modal-block">
                  <h4>{tr('객실 내 편의시설', 'Tiện nghi trong phòng')}</h4>
                  <div className="sig-modal-amenity-grid">
                    {inspectRoom.amenities.map((id) => (
                      <span key={id} className="sig-modal-amenity-chip"><Check size={13} aria-hidden="true" /> {ROOM_AMENITY_LABELS[id]?.[locale] ?? id}</span>
                    ))}
                  </div>
                </div>
              )}

              {(localizedText(inspectRoom.policy, locale) || localizedText(inspectRoom.extraBedPolicy, locale)) && (
                <div className="sig-modal-block sig-modal-policies">
                  <h4>{tr('객실 규정 및 엑스트라 베드 안내', 'Quy định phòng & giường phụ')}</h4>
                  {localizedText(inspectRoom.policy, locale) && <p>{localizedText(inspectRoom.policy, locale)}</p>}
                  {localizedText(inspectRoom.extraBedPolicy, locale) && (
                    <p>
                      <strong>
                        {tr('엑스트라 베드', 'Giường phụ')}
                        {inspectRoom.extraBedPolicySource === 'property'
                          ? tr(' (숙소 공통 규정)', ' (Quy định chung của cơ sở)')
                          : inspectRoom.extraBedPolicySource === 'room'
                            ? tr(' (객실 전용 규정)', ' (Quy định riêng hạng phòng)')
                            : ''}:
                      </strong>{' '}
                      {localizedText(inspectRoom.extraBedPolicy, locale)}
                    </p>
                  )}
                </div>
              )}
            </div>

            <footer className="sig-modal-foot">
              <button
                type="button"
                className="sig-cta-primary"
                onClick={() => {
                  onSelection('accRoomId', inspectRoom.id);
                  setInspectRoom(null);
                }}
              >
                <Check size={16} aria-hidden="true" />
                <span>{tr('이 객실을 내 여행에 선택', 'Chọn hạng phòng này vào hành trình')}</span>
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Non-submitting Journey Preview Modal (Public PDP Wave 01) */}
      {journeyNoticeOpen && !preview && (
        <div className="sig-modal-backdrop" role="dialog" aria-modal="true" aria-label={tr('내 여행에 담기', 'Thêm vào hành trình')}>
          <div className="sig-drawer-sheet">
            <div className="sig-drawer-close-row">
              <strong>{tr('내 여행 구성 요약', 'Tóm tắt lưu trú trong hành trình')}</strong>
              <button type="button" className="sig-icon-btn" aria-label={tr('닫기', 'Đóng')} onClick={() => setJourneyNoticeOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="sig-summary-rows">
              <div className="sig-summary-row"><span>{tr('숙소', 'Cơ sở lưu trú')}</span><strong>{localizedText(product.name, locale)}</strong></div>
              <div className="sig-summary-row"><span>{tr('일정', 'Thời gian')}</span><strong>{stay.checkIn} → {stay.checkOut} ({nights}{tr('박', ' đêm')})</strong></div>
              {stay.room && <div className="sig-summary-row"><span>{tr('선택 객실', 'Hạng phòng')}</span><strong>{localizedText(stay.room.name, locale)}</strong></div>}
            </div>
            <div className="sig-soft-guidance">
              <Info size={15} aria-hidden="true" />
              <p>{tr('현재 Trip Builder 연동 준비 단계이며 실제 예약이나 결제는 진행되지 않습니다.', 'Đang ở giai đoạn chuẩn bị tích hợp Trip Builder; chưa tạo giao dịch hay thanh toán.')}</p>
            </div>
            <button type="button" className="sig-cta-primary" onClick={() => setJourneyNoticeOpen(false)}>{tr('확인', 'Đóng')}</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Section 05: Location & Discovery (Verified coordinates/address only)
 * ------------------------------------------------------------------------ */
function SignatureLocationSection({ product, locale }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const property = accData.property;
  const isKo = locale === 'ko';
  const addressText = localizedText(property?.address, locale);
  const districtText = localizedText(property?.district, locale);
  const lat = Number(property?.latitude);
  const lng = Number(property?.longitude);
  const hasCoords = Boolean(property?.latitude && property?.longitude && Number.isFinite(lat) && Number.isFinite(lng));

  if (!addressText && !districtText && !hasCoords) return null;

  const mapHref = hasCoords
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`
    : null;
  const osmEmbedUrl = hasCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.015}%2C${lat - 0.01}%2C${lng + 0.015}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lng}`
    : null;

  return (
    <div className="sig-section">
      <div className="sig-section-head">
        <span className="sig-eyebrow">{isKo ? '05 · LOCATION & DISCOVERY' : '05 · VỊ TRÍ & KHÁM PHÁ'}</span>
        <h2>{isKo ? '숙소 위치 및 주변 안내' : 'Vị trí & thông tin khu vực'}</h2>
      </div>

      <div className="sig-location-stage">
        <div className="sig-location-info-panel">
          {districtText && <span className="sig-unit-tag">{districtText}</span>}
          <h3>{localizedText(product.name, locale)}</h3>
          {addressText && (
            <p className="sig-location-address">
              <MapPin size={17} aria-hidden="true" />
              <span>{addressText}</span>
            </p>
          )}

          {(property?.checkInTime || property?.checkOutTime) && (
            <dl className="sig-arrival-times">
              <div>
                <dt>{isKo ? '체크인' : 'Nhận phòng'}</dt>
                <dd>{property.checkInTime || '—'}</dd>
              </div>
              <div>
                <dt>{isKo ? '체크아웃' : 'Trả phòng'}</dt>
                <dd>{property.checkOutTime || '—'}</dd>
              </div>
            </dl>
          )}

          {mapHref && (
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className="sig-map-btn">
              <span>{isKo ? 'Google 지도에서 열기' : 'Mở trên Google Maps'}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="sig-location-map-panel">
          {osmEmbedUrl ? (
            <iframe
              title={localizedText(product.name, locale)}
              src={osmEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="sig-map-placeholder">
              <MapPin size={28} aria-hidden="true" />
              <strong>{districtText || localizedText(product.name, locale)}</strong>
              <p>
                {isKo
                  ? '정확한 지도 핀(위도·경도)은 백엔드 좌표 연동 후 자동으로 표시됩니다.'
                  : 'Bản đồ ghim vị trí chính xác sẽ tự động hiển thị khi Backend mở trường tọa độ trong Customer DTO.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Section 06: Policies & FAQ + Section 08: Super EZ Consultation
 * ------------------------------------------------------------------------ */
function SignaturePoliciesAndConsultationSection({ product, locale, action, preview = false }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const [previewConsultNotice, setPreviewConsultNotice] = useState(false);
  const isKo = locale === 'ko';
  const property = accData.property;
  const apiPolicies = useMemo(
    () => (product.content ?? []).filter((item) => item.kind === 'policy'),
    [product.content],
  );
  const apiFaqs = useMemo(
    () => (product.content ?? []).filter((item) => item.kind === 'faq'),
    [product.content],
  );

  const structuredPolicies = [
    (property?.checkInTime || property?.checkOutTime) && {
      key: 'checkin',
      title: isKo ? '체크인 · 체크아웃' : 'Nhận phòng & Trả phòng',
      body: isKo
        ? `체크인 ${property.checkInTime || '—'} 이후 · 체크아웃 ${property.checkOutTime || '—'} 이전`
        : `Nhận phòng từ ${property.checkInTime || '—'} · Trả phòng trước ${property.checkOutTime || '—'}`,
    },
    localizedText(property?.childPolicy, locale) && {
      key: 'child',
      title: isKo ? '아동 투숙 안내' : 'Chính sách trẻ em',
      body: localizedText(property.childPolicy, locale),
    },
    localizedText(property?.extraBedPolicy, locale) && {
      key: 'extrabed',
      title: isKo ? '엑스트라 베드 안내' : 'Chính sách giường phụ',
      body: localizedText(property.extraBedPolicy, locale),
    },
    localizedText(property?.cancellationNote, locale) && {
      key: 'cancel',
      title: isKo ? '취소 및 변경 규정' : 'Chính sách hủy & đổi ngày',
      body: localizedText(property.cancellationNote, locale),
    },
  ].filter(Boolean);

  const handleConsultAction = (type) => {
    if (preview) {
      setPreviewConsultNotice(true);
      return;
    }
    action?.(type);
  };

  return (
    <div className="sig-section">
      {(structuredPolicies.length > 0 || apiPolicies.length > 0 || apiFaqs.length > 0) && (
        <>
          <div className="sig-section-head">
            <span className="sig-eyebrow">{isKo ? '06 · POLICIES & FAQ' : '06 · CHÍNH SÁCH & CÂU HỎI THƯỜNG GẶP'}</span>
            <h2>{isKo ? '투숙 규정 및 자주 묻는 질문' : 'Chính sách lưu trú & FAQ'}</h2>
          </div>

          {structuredPolicies.length > 0 && (
            <div className="sig-policy-grid">
              {structuredPolicies.map((p) => (
                <article key={p.key} className="sig-policy-item">
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </article>
              ))}
            </div>
          )}

          {apiPolicies.length > 0 && (
            <div className="sig-accordion-list">
              {apiPolicies.map((item) => (
                <details key={item.id} className="sig-accordion" open>
                  <summary>
                    <span>{localizedText(item.heading, locale) || (isKo ? '유의사항' : 'Quy định')}</span>
                    <ChevronDown size={16} aria-hidden="true" />
                  </summary>
                  <p>{localizedText(item.body, locale)}</p>
                </details>
              ))}
            </div>
          )}

          {apiFaqs.length > 0 && (
            <div className="sig-faq-wrap">
              <h3 className="sig-faq-title">
                <HelpCircle size={17} aria-hidden="true" />
                <span>{isKo ? '자주 묻는 질문' : 'Câu hỏi thường gặp'}</span>
              </h3>
              <div className="sig-accordion-list">
                {apiFaqs.map((item) => (
                  <details key={item.id} className="sig-accordion">
                    <summary>
                      <span>{localizedText(item.heading, locale) || 'FAQ'}</span>
                      <ChevronDown size={16} aria-hidden="true" />
                    </summary>
                    <p>{localizedText(item.body, locale)}</p>
                  </details>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Section 08: Super EZ Consultation (Reusing Shared SignatureConciergeCta) */}
      <div className="sig-consultation-wrap" id="pdp-consultation">
        <SignatureConciergeCta product={product} locale={locale} action={handleConsultAction} />
      </div>

      {previewConsultNotice && (
        <div className="sig-modal-backdrop" role="dialog" aria-modal="true" aria-label={isKo ? '미리보기 안내' : 'Thông báo xem trước'}>
          <div className="sig-drawer-sheet">
            <div className="sig-drawer-close-row">
              <strong>{isKo ? '관리자 미리보기 모드' : 'Chế độ Xem trước Admin'}</strong>
              <button type="button" className="sig-icon-btn" aria-label={isKo ? '닫기' : 'Đóng'} onClick={() => setPreviewConsultNotice(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="sig-preview-guard">
              <ShieldCheck size={16} aria-hidden="true" />
              <p>
                {isKo
                  ? '보호된 미리보기 화면에서는 실제 상담 리드가 전송되지 않습니다. 공개 페이지에서는 Super EZ Tour 맞춤 상담 시스템과 연결됩니다.'
                  : 'Ở chế độ Protected Preview, hệ thống không gửi Lead thật. Trên trang công khai, nút này kết nối trực tiếp với hệ thống tư vấn Super EZ Tour.'}
              </p>
            </div>
            <button type="button" className="sig-cta-primary" onClick={() => setPreviewConsultNotice(false)}>
              {isKo ? '확인' : 'Đóng'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Main Export — ACC-WEB-05 Signature Accommodation: Travel Journey Experience
 * ------------------------------------------------------------------------ */
export default function getAccommodationExperience(rawProduct, { preview = false } = {}) {
  if (!rawProduct || rawProduct.categoryId !== 'accommodation') return undefined;
  const accData = resolveAccommodationData(rawProduct);
  const hasAmenities = accData.amenities.length > 0;
  const hasLocation = Boolean(
    localizedText(accData.property?.address, 'ko') ||
    localizedText(accData.property?.district, 'ko') ||
    (accData.property?.latitude && accData.property?.longitude),
  );

  const BoundCollection = (props) => <SignatureCollectionSection {...props} preview={preview} />;
  const BoundPoliciesConsult = (props) => <SignaturePoliciesAndConsultationSection {...props} preview={preview} />;

  // Exact 5 Section Navigation entries: Tổng quan, Tiện ích, Hạng phòng, Vị trí, Chính sách
  const sections = [
    {
      id: 'pdp-overview',
      label: { ko: '숙소 소개', vi: 'Tổng quan' },
      Content: SignatureOverviewSection,
      hideHeading: true,
    },
    ...(hasAmenities ? [{
      id: 'pdp-amenities',
      label: { ko: '편의시설', vi: 'Tiện ích' },
      Content: SignatureFacilitiesSection,
      hideHeading: true,
    }] : []),
    {
      id: 'pdp-rooms',
      label: { ko: '객실 컬렉션', vi: 'Hạng phòng' },
      Content: BoundCollection,
      hideHeading: true,
    },
    ...(hasLocation ? [{
      id: 'pdp-location',
      label: { ko: '위치', vi: 'Vị trí' },
      Content: SignatureLocationSection,
      hideHeading: true,
    }] : []),
    {
      id: 'pdp-policies',
      label: { ko: '규정 · FAQ', vi: 'Chính sách' },
      Content: BoundPoliciesConsult,
      hideHeading: true,
    },
  ];

  return {
    product: rawProduct,
    fullWidthGallery: true,
    singleColumnLayout: true,
    eyebrowBrand: 'SUPER EZ · SIGNATURE STAY',
    replaceDefaultContent: true,
    ConfigurationPanel: () => null,
    sections,
  };
}
