import { pricedCategory } from '@superez/contracts/marketplace';
import { useMemo, useRef, useState } from 'react';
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
  ChevronLeft,
  ChevronRight,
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
  Navigation,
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
import AccommodationLocationMap from './AccommodationLocationMap';
import { useConsultation } from '../../../../context/ConsultationContext';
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

/* --------------------------------------------------------------------------
 * Signature SVG Line Icons — Luxury Resort Editorial (Champagne Gold, 1.35px)
 * No background boxes, no circles, no emojis.
 * ------------------------------------------------------------------------ */
function FamilyEscapeIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 5v15" />
      <path d="M5 13a9 9 0 0 1 18 0H5Z" />
      <path d="M9.5 13a4.5 7 0 0 1 4.5-8 4.5 7 0 0 1 4.5 8" />
      <path d="M4 22.5c2.2-1.2 4.4-1.2 6.6 0s4.4 1.2 6.8 0 4.4-1.2 6.6 0" />
    </svg>
  );
}

function RomanticRetreatIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 6.5v2" />
      <path d="M7.8 9.2l1.4 1.4" />
      <path d="M20.2 9.2l-1.4 1.4" />
      <path d="M9 17a5 5 0 0 1 10 0" />
      <path d="M4.5 17h19" />
      <path d="M7 20.5h14" />
      <path d="M10.5 23.5h7" />
    </svg>
  );
}

function PrivateSanctuaryIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 13L14 6l9.5 7" />
      <path d="M7 11.2V21h14V11.2" />
      <path d="M12 21v-5.5a2 2 0 0 1 4 0V21" />
      <path d="M4 21h20" />
    </svg>
  );
}

function ResortLivingIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 21.5V11" />
      <path d="M14 11c-2.5-3.2-6.5-3.5-8.5-1.2 2.4-.3 5.2.3 8.5 1.2Z" />
      <path d="M14 11c2.5-3.2 6.5-3.5 8.5-1.2-2.4-.3-5.2.3-8.5 1.2Z" />
      <path d="M14 11c-1.5-3.8-1-6.2 0-7 1 .8 1.5 3.2 0 7Z" />
      <path d="M5 23c3-1 6-1 9 0s6 1 9 0" />
    </svg>
  );
}

function deriveTravelerFitCards(accData, locale) {
  const isKo = locale === 'ko';
  const cards = [];
  const rooms = accData?.rooms ?? [];
  const amenities = accData?.amenities ?? [];

  const familyAmenity = amenities.find((a) => a.category === 'family');
  const hasMultiBr = rooms.some(
    (r) => (r.bedrooms?.length || 0) >= 2 || r.unitType === 'residence' || r.unitType === 'villa',
  );
  const suiteCount = rooms.filter((r) => r.unitType === 'suite').length;
  const privateUnitCount = rooms.filter((r) => r.unitType === 'villa' || r.unitType === 'residence').length;
  const leisureCount = amenities.filter((a) => a.category === 'leisure').length;
  const diningCount = amenities.filter((a) => a.category === 'dining').length;

  if (familyAmenity || hasMultiBr) {
    cards.push({
      key: 'family',
      Icon: FamilyEscapeIcon,
      title: isKo ? '가족 · 다세대 여행' : 'Du lịch gia đình',
      desc: familyAmenity
        ? (isKo
          ? `${localizedText(familyAmenity.name, 'ko')} 및 멀티 베드룸 구성으로 온 가족이 편안하게 머물 수 있습니다.`
          : `Có ${localizedText(familyAmenity.name, 'vi')} và không gian rộng phù hợp cho gia đình nhiều thế hệ.`)
        : (isKo
          ? '멀티 베드룸·레지던스·빌라 구성을 갖추어 가족 단위 일정에 적합합니다.'
          : 'Sở hữu hạng phòng nhiều phòng ngủ, phù hợp cho gia đình và nhóm nhỏ.'),
    });
  }

  if (suiteCount > 0) {
    cards.push({
      key: 'couple',
      Icon: RomanticRetreatIcon,
      title: isKo ? '커플 · 로맨틱 휴양' : 'Kỳ nghỉ cặp đôi',
      desc: isKo
        ? `${suiteCount}가지 스위트 컬렉션으로 여유롭고 프라이빗한 둘만의 휴식을 선사합니다.`
        : `${suiteCount} hạng Suite riêng tư, lý tưởng cho kỳ nghỉ lãng mạn và thư giãn trọn vẹn.`,
    });
  }

  if (privateUnitCount > 0) {
    cards.push({
      key: 'private',
      Icon: PrivateSanctuaryIcon,
      title: isKo ? '프라이빗 휴양 · 장기 체류' : 'Nghỉ dưỡng riêng tư',
      desc: isKo
        ? `레지던스·빌라 ${privateUnitCount}개 유형으로 독립된 공간에서 프라이빗하게 머무를 수 있습니다.`
        : `${privateUnitCount} hạng Residence & Villa tách biệt, đảm bảo sự yên tĩnh và riêng tư cao.`,
    });
  }

  if (leisureCount > 0 && diningCount > 0) {
    cards.push({
      key: 'all-day',
      Icon: ResortLivingIcon,
      title: isKo ? '리조트 올데이 힐링' : 'Nghỉ dưỡng trọn ngày tại chỗ',
      desc: isKo
        ? `휴양 시설 ${leisureCount}곳과 다이닝 ${diningCount}곳을 한 공간에서 여유롭게 즐길 수 있습니다.`
        : `Kết hợp ${leisureCount} tiện ích nghỉ dưỡng và ${diningCount} điểm ẩm thực ngay trong khuôn viên.`,
    });
  }

  return cards.slice(0, 4);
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
 * Section 02: Signature Stay Overview — PA1 Luxury Travel Editorial
 * Left: Understated editorial heading + dynamic Admin prose + 2×2 borderless
 *       experience matrix (Signature Champagne Gold SVG Line Icons) + quiet
 *       Super EZ Tour editorial signature.
 * Right: 3-photo composition prioritizing Room space, Family/Pool experience,
 *        and Villa rather than repeating the Hero panoramic cover.
 * ------------------------------------------------------------------------ */
function selectSection02EditorialPhotos(product, accData) {
  const coverUrl = product?.cover?.url || '';
  const mediaImages = (product?.media ?? []).filter(
    (m) => m && m.kind !== 'video' && m.url && m.url !== coverUrl,
  );
  const used = new Set(coverUrl ? [coverUrl] : []);

  const pickRoomMedia = (unitTypes) => {
    for (const room of accData?.rooms ?? []) {
      if (!unitTypes.includes(room.unitType)) continue;
      for (const m of room.media ?? []) {
        if (m && m.kind !== 'video' && m.url && !used.has(m.url)) {
          used.add(m.url);
          return { url: m.url, alt: m.alt || room.name };
        }
      }
    }
    return null;
  };

  const pickPropertyMedia = (pattern, excludePattern = /\b(aerial|panorama|cover)\b/i) => {
    const found = mediaImages.find((m) => {
      if (used.has(m.url)) return false;
      const txt = mediaSearchableText(m);
      if (!txt || !pattern.test(txt)) return false;
      if (excludePattern && excludePattern.test(txt)) return false;
      return true;
    });
    if (found) {
      used.add(found.url);
      return found;
    }
    return null;
  };

  // 1. Room / Suite / Residence interior space
  const roomSpacePhoto =
    pickRoomMedia(['suite', 'residence', 'hotel-room']) ||
    pickPropertyMedia(/\b(rooms?|suites?|residences?|bedrooms?|king|twin|interior|phong)\b|객실|스위트/i);

  // 2. Family / Courtyard Pool / Leisure experience (non-aerial)
  const familyExpPhoto =
    pickPropertyMedia(/\b(family|kids|camp|courtyard|pool|lagoon|spa|garden|lounge|ho boi|gia dinh)\b|가족|키즈|수영장|스파/i) ||
    pickPropertyMedia(/\b(pool|dining|beach|spa)\b/i, null);

  // 3. Villa / Private Sanctuary
  const villaPhoto =
    pickRoomMedia(['villa']) ||
    pickPropertyMedia(/\b(villas?|private pool|penthouse|biet thu)\b|빌라|풀빌라/i, null) ||
    pickRoomMedia(['residence']);

  const picked = [roomSpacePhoto, familyExpPhoto, villaPhoto].filter(Boolean);
  for (const m of mediaImages) {
    if (picked.length >= 3) break;
    if (!used.has(m.url) && !/\b(aerial|panorama|cover)\b/i.test(mediaSearchableText(m))) {
      used.add(m.url);
      picked.push(m);
    }
  }
  for (const m of mediaImages) {
    if (picked.length >= 3) break;
    if (!used.has(m.url)) {
      used.add(m.url);
      picked.push(m);
    }
  }
  return picked.slice(0, 3);
}

function buildEditorialHeadline(product, accData, locale) {
  const isKo = locale === 'ko';
  const property = accData?.property;
  const type = property?.type || '';
  const combinedLoc = normalizeSearchText([
    localizedText(property?.district, 'vi'),
    localizedText(property?.address, 'vi'),
    localizedText(product?.summary, 'vi'),
    localizedText(product?.summary, 'ko'),
  ].join(' '));
  const isBeach = /\b(beach|beachfront|ocean|non nuoc|bai bien|ven bien)\b|해변|비치|오션/i.test(combinedLoc) ||
    (accData?.amenities ?? []).some((a) => /\b(beach|ocean|bai bien)\b|해변|비치/i.test(normalizeSearchText(`${localizedText(a.name, 'ko')} ${localizedText(a.name, 'vi')}`)));

  if (type === 'villa') {
    return isKo ? '온전한 쉼을 위한 프라이빗 빌라' : 'Không gian biệt thự riêng tư trọn vẹn';
  }
  if (type === 'resort' && isBeach) {
    return isKo ? '바다와 함께 머무는 프라이빗 휴양' : 'Nghỉ dưỡng riêng tư bên bờ biển';
  }
  if (type === 'resort') {
    return isKo ? '머무는 순간이 여행이 되는 리조트' : 'Không gian nghỉ dưỡng định hình hành trình';
  }
  return isKo ? '여정의 품격을 높이는 시그니처 스테이' : 'Không gian lưu trú nâng tầm hành trình';
}

function SignatureOverviewSection({ product, locale }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const fitCards = useMemo(() => deriveTravelerFitCards(accData, locale), [accData, locale]);
  const editorialPhotos = useMemo(() => selectSection02EditorialPhotos(product, accData), [product, accData]);
  const isKo = locale === 'ko';

  const propertyName = localizedText(product.name, locale);
  const overviewText = localizedText(product.overview, locale) || localizedText(product.summary, locale);
  const editorialHeadline = useMemo(() => buildEditorialHeadline(product, accData, locale), [product, accData, locale]);

  return (
    <div className="sig-s02-section">
      <div className={`sig-s02-grid${editorialPhotos.length ? ' has-visuals' : ''}`}>
        {/* Left Column: PA1 Luxury Travel Editorial */}
        <div className="sig-s02-narrative">
          <header className="sig-s02-head">
            <span className="sig-s02-eyebrow">
              {isKo ? 'SIGNATURE STAY' : 'KHÔNG GIAN LƯU TRÚ'}
            </span>
            <h2 className="sig-s02-title">{editorialHeadline}</h2>
          </header>

          {overviewText && (
            <div className="sig-s02-prose">
              <SafeRichTextOverview text={overviewText} />
            </div>
          )}

          {fitCards.length > 0 && (
            <div className="sig-s02-fits">
              <h3 className="sig-s02-subheading">
                {isKo ? '당신의 여행에 어울리는 스타일' : 'Phù hợp với chuyến đi của bạn'}
              </h3>
              <div className="sig-s02-fit-grid">
                {fitCards.map(({ key, Icon, title, desc }) => (
                  <div key={key} className="sig-s02-fit-item">
                    <span className="sig-s02-fit-svg" aria-hidden="true">
                      <Icon />
                    </span>
                    <div className="sig-s02-fit-body">
                      <strong>{title}</strong>
                      <p>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <footer className="sig-s02-editorial-signature" aria-label={isKo ? 'Super EZ Tour 큐레이션' : 'Dấu ấn chọn lọc Super EZ Tour'}>
            <p className="sig-s02-signature-copy">
              {isKo
                ? 'Super EZ Tour는 단순한 객실 예약이 아닌, 일행 구성과 여행의 리듬에 가장 잘 어우러지는 숙소와 객실 유형을 선별해 프라이빗 여정 전체와 자연스럽게 연결합니다.'
                : 'Super EZ Tour không chỉ giới thiệu phòng nghỉ, mà đồng hành chọn lọc cơ sở lưu trú và hạng phòng hài hòa nhất với thành phần đoàn và nhịp nghỉ dưỡng riêng của bạn.'}
            </p>
            <div className="sig-s02-signature-mark">
              <span className="sig-s02-signature-rule" aria-hidden="true" />
              <span>{isKo ? 'SUPER EZ TOUR · CURATED PRIVATE STAY' : 'SUPER EZ TOUR · CHỌN LỌC HÀNH TRÌNH RIÊNG'}</span>
            </div>
          </footer>
        </div>

        {/* Right Column: 3-Photo Editorial Composition (Room · Family/Leisure · Villa) */}
        {editorialPhotos.length > 0 && (
          <div
            className={`sig-s02-visuals sig-s02-visuals-count-${editorialPhotos.length}`}
            aria-label={isKo ? '리조트 분위기 이미지' : 'Hình ảnh không gian nghỉ dưỡng'}
          >
            {editorialPhotos.map((photo, idx) => (
              <figure key={photo.id || photo.url || idx} className={`sig-s02-photo-frame sig-s02-photo-${idx}`}>
                <img
                  src={photo.url}
                  alt={localizedText(photo.alt, locale) || propertyName}
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Section 03: PA3 — Signature Experience & Facilities (Hybrid)
 * Layer 1: Signature Experiences (editorial photo showcase, context-matched)
 * Layer 2: Facilities Directory (compact, grouped, zero duplication, semantic SVG)
 * ------------------------------------------------------------------------ */
function SemanticFacilitySvg({ item }) {
  const iconHint = String(item?.icon || '').toLowerCase();
  const text = normalizeSearchText(
    `${localizedText(item?.name, 'ko')} ${localizedText(item?.name, 'vi')} ${iconHint}`,
  );
  const cat = item?.category || 'general';

  const svgProps = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.45,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  if (/\b(wifi|wi fi|internet)\b|와이파이/i.test(text)) {
    return (
      <svg {...svgProps}>
        <path d="M5 12.55a11 11 0 0 1 14.08 0" />
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
        <circle cx="12" cy="19.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (/\b(pool|swim|ho boi|be boi)\b|수영장/i.test(text) && !/\b(pool house)\b/i.test(text)) {
    return (
      <svg {...svgProps}>
        <path d="M2 16c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0" />
        <path d="M2 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0" />
        <path d="M8 12V6a2 2 0 0 1 2-2" />
        <path d="M15 12V6a2 2 0 0 1 2-2" />
        <path d="M8 8h7" />
      </svg>
    );
  }
  if (/\b(beach|ocean|sea|bai bien|bien)\b|비치|해변/i.test(text)) {
    return (
      <svg {...svgProps}>
        <path d="M12 3v2" />
        <path d="M5.6 5.6l1.4 1.4" />
        <path d="M18.4 5.6l-1.4 1.4" />
        <path d="M7 14a5 5 0 0 1 10 0" />
        <path d="M3 17c2.5-1.3 5-1.3 7.5 0s5 1.3 7.5 0 2.5-1 3-.6" />
        <path d="M3 20.5c2.5-1.2 5-1.2 7.5 0s5 1.2 7.5 0" />
      </svg>
    );
  }
  if (/\b(spa|massage|wellness|tri lieu|thao moc)\b|스파|마사지/i.test(text)) {
    return (
      <svg {...svgProps}>
        <path d="M12 20c4.5-2.5 7-6 7-10.5-2.8 0-5.2 1.2-7 3.5-1.8-2.3-4.2-3.5-7-3.5 0 4.5 2.5 8 7 10.5Z" />
        <path d="M12 13c1.6-3 1.4-6.2 0-8.5-1.4 2.3-1.6 5.5 0 8.5Z" />
      </svg>
    );
  }
  if (/\b(gym|fitness|tennis|sport|phong tap|san tennis)\b|피트니스|테니스/i.test(text)) {
    return (
      <svg {...svgProps}>
        <path d="M6.5 7v10" />
        <path d="M17.5 7v10" />
        <path d="M4 9.5v5" />
        <path d="M20 9.5v5" />
        <path d="M6.5 12h11" />
      </svg>
    );
  }
  if (/\b(lounge|club|bar|cocktail|wine)\b|라운지|클럽/i.test(text) && !/\b(kids|camp)\b|키즈/i.test(text)) {
    return (
      <svg {...svgProps}>
        <path d="M8 21h8" />
        <path d="M12 15v6" />
        <path d="M7 4h10l-1.2 6.2a3.9 3.9 0 0 1-7.6 0L7 4Z" />
      </svg>
    );
  }
  if (/\b(restaurant|dining|osteria|oceane|pool house|breakfast|nha hang|am thuc)\b|레스토랑|다이닝|조식/i.test(text) || cat === 'dining') {
    return (
      <svg {...svgProps}>
        <path d="M3 17h18" />
        <path d="M5 17a7 7 0 0 1 14 0" />
        <path d="M12 7v3" />
        <path d="M10.5 7h3" />
      </svg>
    );
  }
  if (/\b(crib|baby|infant|noi em be|tre duoi)\b|유아|침대/i.test(text)) {
    return (
      <svg {...svgProps}>
        <path d="M4 10h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6Z" />
        <path d="M8 10V7" />
        <path d="M12 10V7" />
        <path d="M16 10V7" />
        <path d="M6 19v2" />
        <path d="M18 19v2" />
      </svg>
    );
  }
  if (/\b(kids|camp|playground|family|tre em|vui choi)\b|키즈|캠프|가족/i.test(text) || cat === 'family') {
    return (
      <svg {...svgProps}>
        <circle cx="9" cy="7.5" r="2" />
        <circle cx="15.5" cy="8.5" r="1.7" />
        <path d="M5.5 18v-3.5a3.5 3.5 0 0 1 7 0V18" />
        <path d="M13 18v-2.8a2.8 2.8 0 0 1 5.5 0V18" />
      </svg>
    );
  }
  if (/\b(airport|shuttle|pickup|transfer|car|san bay|dua don)\b|공항|픽업|샌딩/i.test(text) || cat === 'transport') {
    return (
      <svg {...svgProps}>
        <path d="M3 14.5l2-5.5A2 2 0 0 1 6.9 7.7h10.2a2 2 0 0 1 1.9 1.3l2 5.5" />
        <rect x="3" y="14" width="18" height="4" rx="1.2" />
        <circle cx="7" cy="18.5" r="1.2" />
        <circle cx="17" cy="18.5" r="1.2" />
      </svg>
    );
  }
  if (/\b(luggage|shower|baggage|hanh ly|phong tam)\b|수하물|샤워/i.test(text)) {
    return (
      <svg {...svgProps}>
        <rect x="6" y="7" width="12" height="13" rx="2" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        <path d="M10 11v5" />
        <path d="M14 11v5" />
      </svg>
    );
  }
  if (/\b(wheelchair|accessible|accessibility|xe lan|loi di)\b|휠체어|접근/i.test(text) || cat === 'accessibility') {
    return (
      <svg {...svgProps}>
        <circle cx="12" cy="5.5" r="1.6" />
        <path d="M12 9.5v4.5h4.2l1.8 4" />
        <path d="M9.5 13a4 4 0 1 0 4.5 5.5" />
      </svg>
    );
  }
  return (
    <svg {...svgProps}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.5 2" />
    </svg>
  );
}

const EXPERIENCE_PHOTO_RULES = [
  {
    key: 'pool',
    amenityRe: /\b(pool|swim|ho boi|be boi)\b|수영장/i,
    amenityExclude: /\b(pool house)\b/i,
    mediaRe: /\b(courtyard pool|poolside|pools?|lagoon|swim)\b|수영장/i,
    mediaExclude: /\b(aerial|cover|pool house)\b/i,
  },
  {
    key: 'beach',
    amenityRe: /\b(beach|ocean|sea|bai bien|non nuoc)\b|비치|해변/i,
    amenityExclude: /\b(club|restaurant)\b|클럽|레스토랑/i,
    mediaRe: /\b(beach panorama|beach view|beach|coastline)\b|해변|비치/i,
    mediaExclude: /\b(aerial|cover|villa)\b/i,
  },
  {
    key: 'spa',
    amenityRe: /\b(spa|massage|wellness|tri lieu)\b|스파/i,
    mediaRe: /\b(spa|tub|wellness|massage)\b|스파/i,
    mediaExclude: null,
  },
  {
    key: 'dining',
    amenityRe: /\b(restaurant|dining|beach club|nha hang|am thuc)\b|레스토랑|다이닝|비치 클럽/i,
    mediaRe: /\b(dining|breakfast|terrace dining|restaurant|interior|osteria|oceane)\b|레스토랑|다이닝/i,
    mediaExclude: /\b(bar lounge)\b/i,
    allowMultiple: true,
  },
  {
    key: 'lounge',
    amenityRe: /\b(lounge|club lounge|bar)\b|라운지/i,
    mediaRe: /\b(bar lounge|lounge|club)\b|라운지/i,
    mediaExclude: null,
  },
  {
    key: 'fitness',
    amenityRe: /\b(gym|fitness|tennis|sport|phong tap|san tennis)\b|피트니스|테니스/i,
    mediaRe: /\b(tennis|gym|fitness|court)\b|테니스|피트니스/i,
    mediaExclude: null,
  },
  {
    key: 'family',
    amenityRe: /\b(kids|camp|family|tre em|vui choi)\b|키즈|캠프|가족/i,
    mediaRe: /\b(kids|camp|playground|family club)\b|키즈|캠프/i,
    mediaExclude: null,
  },
];

function matchSignatureExperiences(amenities, product) {
  const mediaImages = (product?.media ?? []).filter((m) => m && m.kind !== 'video' && m.url);
  const usedMediaUrls = new Set();
  const usedAmenityIds = new Set();
  const experiences = [];

  for (const rule of EXPERIENCE_PHOTO_RULES) {
    const matchingAmenities = amenities.filter((a) => {
      if (usedAmenityIds.has(a.id)) return false;
      const txt = normalizeSearchText(`${localizedText(a.name, 'ko')} ${localizedText(a.name, 'vi')}`);
      if (!rule.amenityRe.test(txt)) return false;
      if (rule.amenityExclude && rule.amenityExclude.test(txt)) return false;
      return true;
    });

    const candidates = rule.allowMultiple ? matchingAmenities : matchingAmenities.slice(0, 1);

    for (const amenity of candidates) {
      // Explicit Admin-linked media takes highest priority when available in future DTO
      const directMedia = amenity.mediaId
        ? mediaImages.find((m) => m.id === amenity.mediaId && !usedMediaUrls.has(m.url))
        : null;

      const amenityTokens = normalizeSearchText(`${localizedText(amenity.name, 'vi')} ${localizedText(amenity.name, 'ko')}`)
        .split(/\s+/)
        .filter((t) => t.length >= 4 && !/^(nha|hang|beach|club|restaurant|resort)$/.test(t));

      let matchedPhoto = directMedia;
      if (!matchedPhoto) {
        matchedPhoto = mediaImages.find((m) => {
          if (usedMediaUrls.has(m.url)) return false;
          const mTxt = mediaSearchableText(m);
          if (rule.mediaExclude && rule.mediaExclude.test(mTxt)) return false;
          return rule.mediaRe.test(mTxt) && amenityTokens.some((tok) => mTxt.includes(tok));
        });
      }
      if (!matchedPhoto && !rule.allowMultiple) {
        matchedPhoto = mediaImages.find((m) => {
          if (usedMediaUrls.has(m.url)) return false;
          const mTxt = mediaSearchableText(m);
          if (rule.mediaExclude && rule.mediaExclude.test(mTxt)) return false;
          return rule.mediaRe.test(mTxt);
        });
      }

      // Strict contextual rule (PO-D08): ONLY include if a verified context-matched photo exists
      if (!matchedPhoto) continue;

      usedAmenityIds.add(amenity.id);
      usedMediaUrls.add(matchedPhoto.url);
      experiences.push({
        amenity,
        photo: matchedPhoto,
      });
    }
  }

  return { experiences, showcasedIds: usedAmenityIds };
}

function SignatureFacilitiesSection({ product, locale }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const [activeExpIndex, setActiveExpIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const expTouchStartX = useRef(null);
  const isKo = locale === 'ko';

  const { experiences, showcasedIds } = useMemo(
    () => matchSignatureExperiences(accData.amenities, product),
    [accData.amenities, product],
  );

  // Non-duplicating directory pool when viewing 'all'; full category view when filtering a specific group
  const directoryPool = useMemo(() => {
    if (activeCategory === 'all') {
      return accData.amenities
        .filter((a) => !showcasedIds.has(a.id))
        .sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return accData.amenities
      .filter((a) => a.category === activeCategory)
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [accData.amenities, activeCategory, showcasedIds]);

  const categories = useMemo(() => {
    const present = new Set(accData.amenities.map((a) => a.category));
    return Object.keys(AMENITY_CATEGORY_LABELS).filter((k) => present.has(k));
  }, [accData.amenities]);

  if (!accData.amenities.length) return null;

  const safeExpIndex = experiences.length ? Math.min(activeExpIndex, experiences.length - 1) : 0;
  const activeExp = experiences[safeExpIndex] ?? null;
  const stepExperience = (delta) => {
    if (experiences.length <= 1) return;
    setActiveExpIndex((prev) => (prev + delta + experiences.length) % experiences.length);
  };
  const onExpKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepExperience(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepExperience(1);
    }
  };
  const onExpTouchStart = (event) => {
    expTouchStartX.current = event.touches?.[0]?.clientX ?? null;
  };
  const onExpTouchEnd = (event) => {
    if (expTouchStartX.current === null) return;
    const endX = event.changedTouches?.[0]?.clientX ?? expTouchStartX.current;
    const delta = expTouchStartX.current - endX;
    if (Math.abs(delta) > 40) stepExperience(delta > 0 ? 1 : -1);
    expTouchStartX.current = null;
  };

  const visibleDirectory = showAll ? directoryPool : directoryPool.slice(0, INITIAL_AMENITIES_VISIBLE);
  const hiddenCount = Math.max(0, directoryPool.length - visibleDirectory.length);

  return (
    <div className="sig-s03-section">
      {/* Section Header — consistent with PA1 Luxury Editorial */}
      <header className="sig-s03-head">
        <span className="sig-s03-eyebrow">
          {isKo ? 'SIGNATURE EXPERIENCES & FACILITIES' : 'TIỆN ÍCH & TRẢI NGHIỆM NGHỈ DƯỠNG'}
        </span>
        <h2 className="sig-s03-title">
          {isKo ? '머무는 시간이 채워지는 리조트 경험' : 'Trải nghiệm & tiện ích trong khuôn viên'}
        </h2>
      </header>

      {/* Layer 1: PA3 Interactive Signature Experience Gallery (No autoplay, zero layout shift) */}
      {activeExp && (
        <div
          className="sig-s03-gallery"
          role="region"
          aria-roledescription="carousel"
          aria-label={isKo ? '시그니처 리조트 경험 갤러리' : 'Thư viện trải nghiệm nổi bật'}
          tabIndex={0}
          onKeyDown={onExpKeyDown}
        >
          <div
            className="sig-s03-gallery-stage"
            onTouchStart={onExpTouchStart}
            onTouchEnd={onExpTouchEnd}
          >
            <figure
              key={activeExp.amenity.id}
              className="sig-s03-stage-media"
            >
              <img
                src={activeExp.photo.url}
                alt={localizedText(activeExp.amenity.name, locale)}
                loading="lazy"
              />
            </figure>

            <div key={`copy-${activeExp.amenity.id}`} className="sig-s03-stage-editorial">
              <div className="sig-s03-stage-top">
                <div className="sig-s03-exp-meta">
                  <span className="sig-s03-exp-cat">
                    {AMENITY_CATEGORY_LABELS[activeExp.amenity.category]?.[locale] ?? activeExp.amenity.category}
                  </span>
                  <span className="sig-s03-meta-sep" aria-hidden="true">·</span>
                  <span className={`sig-s03-cond sig-s03-cond-${activeExp.amenity.condition}`}>
                    {AMENITY_CONDITION_LABELS[activeExp.amenity.condition]?.[locale] ?? activeExp.amenity.condition}
                  </span>
                </div>

                <h3 className="sig-s03-stage-title">
                  {localizedText(activeExp.amenity.name, locale)}
                </h3>

                {localizedText(activeExp.amenity.note, locale) && (
                  <p className="sig-s03-stage-desc">
                    {localizedText(activeExp.amenity.note, locale)}
                  </p>
                )}
              </div>

              {experiences.length > 1 && (
                <div className="sig-s03-stage-nav">
                  <span className="sig-s03-stage-counter" aria-live="polite">
                    <strong>{String(safeExpIndex + 1).padStart(2, '0')}</strong>
                    <span className="sig-s03-counter-slash" aria-hidden="true">/</span>
                    <span>{String(experiences.length).padStart(2, '0')}</span>
                  </span>
                  <div className="sig-s03-nav-btns">
                    <button
                      type="button"
                      className="sig-s03-nav-btn"
                      onClick={() => stepExperience(-1)}
                      aria-label={isKo ? '이전 경험 보기' : 'Trải nghiệm trước'}
                    >
                      <ChevronLeft size={18} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      className="sig-s03-nav-btn"
                      onClick={() => stepExperience(1)}
                      aria-label={isKo ? '다음 경험 보기' : 'Trải nghiệm tiếp theo'}
                    >
                      <ChevronRight size={18} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {experiences.length > 1 && (
            <div
              className="sig-s03-thumb-rail"
              role="tablist"
              aria-label={isKo ? '경험 선택 썸네일' : 'Chọn trải nghiệm nổi bật'}
            >
              {experiences.map(({ amenity, photo }, idx) => {
                const name = localizedText(amenity.name, locale);
                const isSelected = idx === safeExpIndex;
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`sig-s03-thumb${isSelected ? ' is-active' : ''}`}
                    onClick={() => setActiveExpIndex(idx)}
                  >
                    <span className="sig-s03-thumb-img">
                      <img src={photo.url} alt="" loading="lazy" />
                    </span>
                    <span className="sig-s03-thumb-label">{name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Layer 2: Compact Facilities Directory */}
      <div className="sig-s03-directory">
        <div className="sig-s03-dir-header">
          <div className="sig-s03-dir-heading-wrap">
            <h3 className="sig-s03-dir-heading">
              {isKo ? '시설 및 서비스 안내' : 'Danh mục tiện ích & dịch vụ'}
            </h3>
            <span className="sig-s03-dir-count">
              {isKo
                ? `총 ${accData.amenities.length}개 항목`
                : `${accData.amenities.length} tiện ích xác minh`}
            </span>
          </div>

          {categories.length > 1 && (
            <div className="sig-s03-filter-bar" role="tablist" aria-label={isKo ? '편의시설 분류' : 'Nhóm tiện ích'}>
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'all'}
                className={`sig-s03-filter-tab${activeCategory === 'all' ? ' is-active' : ''}`}
                onClick={() => { setActiveCategory('all'); setShowAll(false); }}
              >
                {isKo ? '전체' : 'Tất cả'}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`sig-s03-filter-tab${activeCategory === cat ? ' is-active' : ''}`}
                  onClick={() => { setActiveCategory(cat); setShowAll(false); }}
                >
                  {AMENITY_CATEGORY_LABELS[cat][locale]}
                </button>
              ))}
            </div>
          )}
        </div>

        <ul className="sig-s03-dir-list">
          {visibleDirectory.map((item) => {
            const name = localizedText(item.name, locale);
            const note = localizedText(item.note, locale);
            const condLabel = AMENITY_CONDITION_LABELS[item.condition]?.[locale] ?? item.condition;
            const catLabel = AMENITY_CATEGORY_LABELS[item.category]?.[locale] ?? item.category;
            return (
              <li key={item.id} className="sig-s03-dir-row">
                <span className="sig-s03-dir-icon">
                  <SemanticFacilitySvg item={item} />
                </span>
                <div className="sig-s03-dir-body">
                  <div className="sig-s03-dir-top">
                    <strong className="sig-s03-dir-name">{name}</strong>
                    <span className={`sig-s03-cond sig-s03-cond-${item.condition}`}>{condLabel}</span>
                  </div>
                  {note ? (
                    <p className="sig-s03-dir-note">{note}</p>
                  ) : (
                    <span className="sig-s03-dir-cat-hint">{catLabel}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {(hiddenCount > 0 || (showAll && directoryPool.length > INITIAL_AMENITIES_VISIBLE)) && (
          <div className="sig-s03-dir-actions">
            <button
              type="button"
              className="sig-s03-expand-btn"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll
                ? (isKo ? '간략히 보기' : 'Thu gọn danh mục')
                : (isKo ? `나머지 시설 더 보기 (+${hiddenCount})` : `Xem thêm tiện ích (+${hiddenCount})`)}
              {showAll ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Section 04: ACC-WEB-08 — PA3 Signature Stay Explorer
 * Compact visual category nav (Room / Suite / Residence / Villa), full-width
 * editorial room cards (KRW-first pricing, zero fake prices), slide-over
 * Room Detail Drawer with visual multi-bedroom layout & on-demand Stay Config.
 * ------------------------------------------------------------------------ */
function resolveRoomUnitLabel(unitType, locale, explicitUnit = null) {
  const isWholeUnit = explicitUnit
    ? explicitUnit === 'UNIT_PER_NIGHT'
    : (unitType === 'residence' || unitType === 'villa');
  if (locale === 'ko') return isWholeUnit ? '채 1박' : '객실 1박';
  return isWholeUnit ? 'căn/đêm' : 'phòng/đêm';
}

function formatCurrencyDisplay(amount, currency, locale) {
  const isUsd = currency === 'USD';
  const formatted = new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN', {
    minimumFractionDigits: isUsd && !Number.isInteger(amount) ? 2 : 0,
    maximumFractionDigits: isUsd ? 2 : 0,
  }).format(amount);
  if (currency === 'KRW') return `₩${formatted}`;
  if (currency === 'VND') return `${formatted} ₫`;
  if (currency === 'USD') return `$${formatted}`;
  return `${formatted} ${currency}`;
}

function resolveRoomDisplayPrice(room, locale, { preview = false, demoListing = false } = {}) {
  if (!pricedCategory('accommodation')) return {
    hasVerifiedPrice:false, isReference:false, display:locale === 'ko' ? '상담 전용' : 'Chỉ tư vấn', unit:'', caption:'',
  };
  // 1. Verified selling/starting price (if provided by future booking DTO)
  const candidate = room?.startingPrice ?? room?.price ?? null;
  const amount = Number(candidate?.amount);
  const defaultUnit = resolveRoomUnitLabel(room?.unitType, locale);

  if (Number.isSafeInteger(amount) && amount > 0) {
    const currency = candidate?.currency || 'KRW';
    return {
      hasVerifiedPrice: true,
      isReference: false,
      display: formatCurrencyDisplay(amount, currency, locale),
      unit: defaultUnit,
      caption: locale === 'ko' ? '1박 기준 시작가' : 'Giá từ',
    };
  }

  // 2. Reference Price (Protected Preview OR Public Demo Listing — never used for Estimate or Trip Builder)
  const ref = (preview || demoListing) ? room?.referencePrice : null;
  const refAmount = Number(ref?.amount);
  if (ref && Number.isFinite(refAmount) && refAmount > 0) {
    const unit = resolveRoomUnitLabel(room?.unitType, locale, ref.unit);
    return {
      hasVerifiedPrice: true,
      isReference: true,
      display: formatCurrencyDisplay(refAmount, ref.currency || 'KRW', locale),
      unit,
      caption: preview
        ? (locale === 'ko' ? '참고 요금 (미리보기)' : 'Giá tham khảo (Preview)')
        : (locale === 'ko' ? '참고 요금 (데모)' : 'Giá tham khảo (Demo)'),
    };
  }

  return {
    hasVerifiedPrice: false,
    isReference: false,
    display: locale === 'ko' ? '맞춤 견적 안내' : 'Báo giá theo ngày',
    unit: defaultUnit,
    caption: locale === 'ko' ? `${defaultUnit} 기준` : `Theo ${defaultUnit}`,
  };
}

function VisualBedroomArchitecture({ room, locale }) {
  const isKo = locale === 'ko';
  const bedrooms = room?.bedrooms ?? [];
  if (!bedrooms.length) return null;

  return (
    <div className="sig-s04-bedrooms-block">
      <div className="sig-s04-bedrooms-head">
        <h4>{isKo ? `침실 구성 (${bedrooms.length} 베드룸)` : `Cấu trúc không gian (${bedrooms.length} phòng ngủ)`}</h4>
      </div>
      <div className="sig-s04-bedrooms-grid">
        {bedrooms.map((br, idx) => {
          const brLabel = localizedText(br.name, locale) || (isKo ? `침실 ${idx + 1}` : `Phòng ngủ ${idx + 1}`);
          const configs = (br.configurations ?? []).filter((c) => c.beds?.length > 0);
          return (
            <div key={br.id || idx} className="sig-s04-bedroom-card">
              <div className="sig-s04-bedroom-top">
                <span className="sig-s04-bedroom-num">{String(idx + 1).padStart(2, '0')}</span>
                <strong>{brLabel}</strong>
              </div>
              {configs.length > 0 ? (
                <div className="sig-s04-bedroom-beds">
                  {configs.map((cfg, cIdx) => (
                    <div key={cfg.id || cIdx} className="sig-s04-bed-option">
                      <BedDouble size={14} strokeWidth={1.65} aria-hidden="true" />
                      <span>
                        {cIdx > 0 && <em className="sig-s04-or">{isKo ? '또는 ' : 'hoặc '}</em>}
                        {formatBedSummary(cfg.beds, locale)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="sig-s04-bedroom-empty">
                  {isKo ? '침대 구성 확인 중' : 'Cấu hình giường đang cập nhật'}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SignatureCollectionSection({ product, locale, selection, onSelection, preview = false }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const stay = useMemo(() => normalizeStaySelection(selection, accData), [selection, accData]);
  const [drawerRoom, setDrawerRoom] = useState(null);
  const [drawerPhotoIdx, setDrawerPhotoIdx] = useState(0);
  const [drawerStayOpen, setDrawerStayOpen] = useState(false);
  const [journeyConfirmed, setJourneyConfirmed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCollection, setActiveCollection] = useState(() => {
    const first = UNIT_TYPE_ORDER.find((ut) => accData.rooms.some((r) => r.unitType === ut));
    return first || 'all';
  });
  const [onlyMultiBedroom, setOnlyMultiBedroom] = useState(false);
  const isKo = locale === 'ko';
  const tr = (ko, vi) => (isKo ? ko : vi);
  const isClosed = product.salesStatus === 'closed';

  const nights = useMemo(() => {
    if (!stay.checkIn || !stay.checkOut || stay.checkOut <= stay.checkIn) return 0;
    const [y1, m1, d1] = stay.checkIn.split('-').map(Number);
    const [y2, m2, d2] = stay.checkOut.split('-').map(Number);
    return Math.max(0, Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000));
  }, [stay.checkIn, stay.checkOut]);

  // Compact Visual Category Navigation (Hotel Room / Suite / Residence / Villa)
  // PO-D08 compliant: representative photo MUST come from a verified room in the same group
  const collections = useMemo(() => {
    return UNIT_TYPE_ORDER.map((ut) => {
      const groupRooms = accData.rooms.filter((r) => r.unitType === ut);
      if (!groupRooms.length) return null;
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

  const openRoomDrawer = (room, { openStayConfig = false } = {}) => {
    setDrawerRoom(room);
    setDrawerPhotoIdx(0);
    setJourneyConfirmed(false);
    if (openStayConfig && !isClosed && !preview) {
      onSelection('accRoomId', room.id);
      setDrawerStayOpen(true);
    } else {
      setDrawerStayOpen(false);
    }
  };

  const closeRoomDrawer = () => {
    setDrawerRoom(null);
    setDrawerStayOpen(false);
    setJourneyConfirmed(false);
  };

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

  const drawerRoomPhotos = useMemo(() => {
    if (!drawerRoom) return [];
    const list = [];
    const seen = new Set();
    if (drawerRoom.coverUrl) {
      seen.add(drawerRoom.coverUrl);
      list.push({ id: 'cover', url: drawerRoom.coverUrl, alt: drawerRoom.name });
    }
    for (const m of drawerRoom.media ?? []) {
      if (m && m.kind !== 'video' && m.url && !seen.has(m.url)) {
        seen.add(m.url);
        list.push(m);
      }
    }
    return list;
  }, [drawerRoom]);

  const drawerOccupancy = useMemo(
    () => (drawerRoom ? validateRoomOccupancy(drawerRoom, stay) : { isValid: true, warnings: [] }),
    [drawerRoom, stay],
  );

  return (
    <div className="sig-s04-section">
      {/* Luxury Editorial Section Header */}
      <header className="sig-s04-head">
        <div className="sig-s04-head-copy">
          <span className="sig-s04-eyebrow">
            {tr('SIGNATURE STAY EXPLORER', 'BỘ SƯU TẬP HẠNG PHÒNG')}
          </span>
          <h2 className="sig-s04-title">
            {accData.rooms.length > 0
              ? tr(`객실 · 스위트 · 레지던스 · 빌라 (${accData.rooms.length})`, `Khám phá ${accData.rooms.length} hạng phòng lưu trú`)
              : tr('객실 안내', 'Danh sách hạng phòng')}
          </h2>
        </div>

        {isClosed && (
          <div className="sig-s04-closed-pill" role="status">
            <Info size={14} aria-hidden="true" />
            <span>{tr('정보 소개 전용 · 현재 예약 중단', 'Chỉ xem thông tin · Tạm ngưng nhận khách')}</span>
          </div>
        )}
      </header>

      {/* Compact Visual Category Navigation (Hotel Room / Suite / Residence / Villa) */}
      {collections.length > 0 && (
        <div
          className="sig-s04-group-nav"
          role="tablist"
          aria-label={tr('숙소 유형 선택', 'Chọn nhóm hạng phòng')}
        >
          {collections.map((col) => {
            const isActive = !searchQuery.trim() && activeCollection === col.unitType;
            return (
              <button
                key={col.unitType}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`sig-s04-group-tab${isActive ? ' is-active' : ''}`}
                onClick={() => {
                  setSearchQuery('');
                  setActiveCollection(col.unitType);
                }}
              >
                <span className={`sig-s04-group-thumb${col.coverUrl ? '' : ' is-monogram'}`}>
                  {col.coverUrl ? (
                    <img src={col.coverUrl} alt="" loading="lazy" />
                  ) : (
                    <BedDouble size={18} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </span>
                <span className="sig-s04-group-meta">
                  <strong>
                    {UNIT_TYPE_LABELS[col.unitType][locale]}
                    <span className="sig-s04-group-count">{col.count}</span>
                  </strong>
                  {col.areaSpan && <span className="sig-s04-group-area">{col.areaSpan}</span>}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Subtle Utility Bar: Search + Multi-Bedroom Filter */}
      {accData.rooms.length > 0 && (
        <div className="sig-s04-utility-bar">
          <div className="sig-s04-search-wrap">
            <Search size={15} className="sig-s04-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr('객실명, 전망, 침실 수로 검색…', 'Tìm tên phòng, hướng nhìn, số phòng ngủ…')}
              aria-label={tr('객실 검색', 'Tìm kiếm hạng phòng')}
            />
            {searchQuery && (
              <button
                type="button"
                className="sig-s04-clear-btn"
                aria-label={tr('검색어 지우기', 'Xóa từ khóa')}
                onClick={() => setSearchQuery('')}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="sig-s04-utility-right">
            {multiBedroomCount > 0 && (
              <button
                type="button"
                className={`sig-s04-filter-chip${onlyMultiBedroom ? ' is-active' : ''}`}
                onClick={() => setOnlyMultiBedroom((v) => !v)}
              >
                <Layers size={14} aria-hidden="true" />
                <span>{tr(`2+ 침실 (${multiBedroomCount})`, `2+ phòng ngủ (${multiBedroomCount})`)}</span>
              </button>
            )}
            <span className="sig-s04-result-count">
              {tr(`${filteredRooms.length}개 표시`, `Hiển thị ${filteredRooms.length} hạng phòng`)}
            </span>
          </div>
        </div>
      )}

      {/* Full-Width Editorial Room Grid (Zero default Stay Bar, zero fixed sidebar) */}
      {!accData.rooms.length ? (
        <div className="sig-s04-empty">
          <BedDouble size={22} strokeWidth={1.5} aria-hidden="true" />
          <p>{tr('등록된 공개 객실 정보가 아직 없습니다.', 'Chưa có danh sách hạng phòng công khai.')}</p>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="sig-s04-empty">
          <p>{tr('조건에 맞는 객실이 없습니다.', 'Không tìm thấy hạng phòng phù hợp bộ lọc.')}</p>
          <button
            type="button"
            className="sig-s04-reset-btn"
            onClick={() => { setSearchQuery(''); setOnlyMultiBedroom(false); }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{tr('필터 초기화', 'Đặt lại bộ lọc')}</span>
          </button>
        </div>
      ) : (
        <div className="sig-s04-room-grid">
          {filteredRooms.map((room) => {
            const areaText = formatAreaRange(room.area);
            const viewText = localizedText(room.view, locale);
            const roomPrice = resolveRoomDisplayPrice(room, locale, { preview, demoListing: Boolean(accData.property?.demoListing) });
            const isResidenceOrVilla = room.unitType === 'residence' || room.unitType === 'villa';
            const roomPhotoCount = (() => {
              const seen = new Set();
              if (room.coverUrl) seen.add(room.coverUrl);
              for (const m of room.media ?? []) {
                if (m && m.kind !== 'video' && m.url) seen.add(m.url);
              }
              return seen.size;
            })();
            const bedSummaryText = room.bedrooms.length > 0
              ? tr(`${room.bedrooms.length} 베드룸`, `${room.bedrooms.length} phòng ngủ`)
              : formatBedSummary(room.beds, locale);

            return (
              <article
                key={room.id}
                className={`sig-s04-card${room.coverUrl ? ' has-photo' : ' no-photo'}`}
                data-room-id={room.id}
                data-unit-type={room.unitType}
              >
                {/* Room Photo (PO-D08: ONLY verified room photo, NEVER property cover) */}
                <div
                  className="sig-s04-card-media"
                  onClick={() => openRoomDrawer(room)}
                  role="button"
                  tabIndex={0}
                  aria-label={tr(`${localizedText(room.name, locale)} 상세 보기`, `Xem chi tiết ${localizedText(room.name, locale)}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openRoomDrawer(room);
                    }
                  }}
                >
                  {room.coverUrl ? (
                    <img src={room.coverUrl} alt={localizedText(room.name, locale)} loading="lazy" />
                  ) : (
                    <div className="sig-s04-no-photo">
                      <BedDouble size={22} strokeWidth={1.35} aria-hidden="true" />
                      <span>{tr('객실 전용 이미지 준비 중', 'Ảnh riêng hạng phòng đang cập nhật')}</span>
                    </div>
                  )}
                  <div className="sig-s04-card-tags">
                    <span className="sig-s04-unit-tag">{UNIT_TYPE_LABELS[room.unitType]?.[locale] ?? room.unitType}</span>
                    {room.bedrooms.length > 0 && (
                      <span className="sig-s04-br-tag">{room.bedrooms.length}{tr('침실', ' PN')}</span>
                    )}
                  </div>
                  {room.coverUrl && roomPhotoCount > 1 && (
                    <span className="sig-s04-photo-count">
                      {tr(`사진 ${roomPhotoCount}장`, `${roomPhotoCount} ảnh`)}
                    </span>
                  )}
                </div>

                {/* Editorial Card Content */}
                <div className="sig-s04-card-body">
                  <div className="sig-s04-card-top">
                    <h3 className="sig-s04-card-title">{localizedText(room.name, locale)}</h3>
                    {localizedText(room.description, locale) && (
                      <p className="sig-s04-card-desc">{localizedText(room.description, locale)}</p>
                    )}
                  </div>

                  {/* Verified Specs Row */}
                  <ul className="sig-s04-specs">
                    {areaText && (
                      <li>
                        <Maximize2 size={13} strokeWidth={1.7} aria-hidden="true" />
                        <span>{areaText}</span>
                      </li>
                    )}
                    {viewText && (
                      <li>
                        <Eye size={13} strokeWidth={1.7} aria-hidden="true" />
                        <span>{viewText}</span>
                      </li>
                    )}
                    {bedSummaryText && (
                      <li>
                        <BedDouble size={13} strokeWidth={1.7} aria-hidden="true" />
                        <span>{bedSummaryText}</span>
                      </li>
                    )}
                    <li>
                      <Users size={13} strokeWidth={1.7} aria-hidden="true" />
                      <span>
                        {room.capacity.verified
                          ? tr(
                            `기준 ${room.capacity.standardAdults}인 · 최대 ${room.capacity.maxGuests}인`,
                            `Tiêu chuẩn ${room.capacity.standardAdults} · Tối đa ${room.capacity.maxGuests} khách`,
                          )
                          : tr(
                            `기준 ${room.capacity.standardAdults}인`,
                            `Tiêu chuẩn ${room.capacity.standardAdults} người lớn`,
                          )}
                      </span>
                    </li>
                  </ul>

                  {/* Compact Visual Bedroom Chips for Multi-Bedroom Residence/Villa */}
                  {isResidenceOrVilla && room.bedrooms.length > 0 && (
                    <div className="sig-s04-card-br-pills">
                      {room.bedrooms.map((br, idx) => {
                        const firstBeds = br.configurations?.[0]?.beds;
                        const label = localizedText(br.name, locale) || (isKo ? `침실 ${idx + 1}` : `PN ${idx + 1}`);
                        return (
                          <span key={br.id || idx} className="sig-s04-br-pill">
                            <strong>{label}</strong>
                            {firstBeds?.length > 0 && <span>· {formatBedSummary(firstBeds, locale)}</span>}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Prominent Price Footer + Editorial Actions */}
                  <div className="sig-s04-card-foot">
                    <div className={`sig-s04-price-block${roomPrice.hasVerifiedPrice ? ' is-verified' : ' is-quote'}`}>
                      <span className="sig-s04-price-caption">{roomPrice.caption}</span>
                      <div className="sig-s04-price-row">
                        <strong className="sig-s04-price-value">{roomPrice.display}</strong>
                        {roomPrice.hasVerifiedPrice && (
                          <span className="sig-s04-price-unit">/ {roomPrice.unit}</span>
                        )}
                      </div>
                    </div>

                    <div className="sig-s04-card-actions">
                      <button
                        type="button"
                        className="sig-s04-btn-detail"
                        onClick={() => openRoomDrawer(room)}
                      >
                        {tr('상세 보기', 'Xem chi tiết')}
                      </button>

                      {isClosed ? (
                        <button type="button" className="sig-s04-btn-closed" disabled>
                          {tr('현재 예약 중단', 'Tạm ngưng nhận khách')}
                        </button>
                      ) : !preview ? (
                        <button
                          type="button"
                          className="sig-s04-btn-select"
                          onClick={() => openRoomDrawer(room, { openStayConfig: true })}
                        >
                          <span>{tr('일정 선택', 'Chọn phòng')}</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Luxury Slide-Over Room Detail Drawer */}
      {drawerRoom && (
        <div
          className="sig-s04-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={localizedText(drawerRoom.name, locale)}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeRoomDrawer();
          }}
        >
          <aside className="sig-s04-drawer">
            <header className="sig-s04-drawer-head">
              <div className="sig-s04-drawer-title-group">
                <div className="sig-s04-drawer-tags">
                  <span className="sig-s04-unit-tag">{UNIT_TYPE_LABELS[drawerRoom.unitType]?.[locale]}</span>
                  {drawerRoom.bedrooms.length > 0 && (
                    <span className="sig-s04-br-tag">
                      {drawerRoom.bedrooms.length}{tr(' 베드룸', ' phòng ngủ')}
                    </span>
                  )}
                </div>
                <h3>{localizedText(drawerRoom.name, locale)}</h3>
              </div>
              <button
                type="button"
                className="sig-s04-drawer-close"
                aria-label={tr('닫기', 'Đóng')}
                onClick={closeRoomDrawer}
              >
                <X size={20} />
              </button>
            </header>

            <div className="sig-s04-drawer-body">
              {/* Interactive Room Gallery */}
              {drawerRoomPhotos.length > 0 ? (
                <div className="sig-s04-drawer-gallery">
                  <figure className="sig-s04-drawer-hero">
                    <img
                      src={drawerRoomPhotos[Math.min(drawerPhotoIdx, drawerRoomPhotos.length - 1)].url}
                      alt={localizedText(drawerRoom.name, locale)}
                    />
                    {drawerRoomPhotos.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="sig-s04-drawer-nav is-prev"
                          aria-label={tr('이전 사진', 'Ảnh trước')}
                          onClick={() => setDrawerPhotoIdx((prev) => (prev - 1 + drawerRoomPhotos.length) % drawerRoomPhotos.length)}
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <button
                          type="button"
                          className="sig-s04-drawer-nav is-next"
                          aria-label={tr('다음 사진', 'Ảnh tiếp theo')}
                          onClick={() => setDrawerPhotoIdx((prev) => (prev + 1) % drawerRoomPhotos.length)}
                        >
                          <ChevronRight size={18} />
                        </button>
                        <span className="sig-s04-drawer-counter" aria-live="polite">
                          {String(Math.min(drawerPhotoIdx, drawerRoomPhotos.length - 1) + 1).padStart(2, '0')} / {String(drawerRoomPhotos.length).padStart(2, '0')}
                        </span>
                      </>
                    )}
                  </figure>
                  {drawerRoomPhotos.length > 1 && (
                    <div className="sig-s04-drawer-thumbs">
                      {drawerRoomPhotos.map((m, idx) => (
                        <button
                          key={m.id || idx}
                          type="button"
                          className={`sig-s04-drawer-thumb${idx === drawerPhotoIdx ? ' is-active' : ''}`}
                          onClick={() => setDrawerPhotoIdx(idx)}
                          aria-label={`${tr('객실 사진', 'Ảnh phòng')} ${idx + 1}`}
                        >
                          <img src={m.url} alt="" loading="lazy" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="sig-s04-drawer-no-photo">
                  <ImageOff size={20} aria-hidden="true" />
                  <span>{tr('이 객실의 전용 사진은 현재 준비 중입니다.', 'Ảnh riêng của hạng phòng này đang được cập nhật.')}</span>
                </div>
              )}

              {/* Prominent Price + Specs Strip */}
              {(() => {
                const dp = resolveRoomDisplayPrice(drawerRoom, locale, { preview, demoListing: Boolean(accData.property?.demoListing) });
                return (
                  <div className="sig-s04-drawer-price-bar">
                    <div className={`sig-s04-price-block${dp.hasVerifiedPrice ? ' is-verified' : ' is-quote'}${dp.isReference ? ' is-reference' : ''}`}>
                      <span className="sig-s04-price-caption">{dp.caption}</span>
                      <div className="sig-s04-price-row">
                        <strong className="sig-s04-price-value">{dp.display}</strong>
                        {dp.hasVerifiedPrice && <span className="sig-s04-price-unit">/ {dp.unit}</span>}
                      </div>
                      {dp.isReference && (
                        <span className="sig-s04-price-note">
                          {tr('세금/봉사료 별도 · 일정별 변동 가능 (미리보기 전용)', 'Chưa gồm thuế/phí · Thay đổi theo ngày (chỉ xem trước)')}
                        </span>
                      )}
                    </div>
                    <div className="sig-s04-drawer-specs">
                      {formatAreaRange(drawerRoom.area) && (
                        <div><span>{tr('면적', 'Diện tích')}</span><strong>{formatAreaRange(drawerRoom.area)}</strong></div>
                      )}
                      {localizedText(drawerRoom.view, locale) && (
                        <div><span>{tr('전망', 'Hướng nhìn')}</span><strong>{localizedText(drawerRoom.view, locale)}</strong></div>
                      )}
                      <div>
                        <span>{tr('정원', 'Sức chứa')}</span>
                        <strong>
                          {drawerRoom.capacity.verified
                            ? tr(
                              `기준 ${drawerRoom.capacity.standardAdults}인 / 최대 ${drawerRoom.capacity.maxGuests}인`,
                              `Tiêu chuẩn ${drawerRoom.capacity.standardAdults} / Tối đa ${drawerRoom.capacity.maxGuests} khách`,
                            )
                            : tr(
                              `기준 ${drawerRoom.capacity.standardAdults}인`,
                              `Tiêu chuẩn ${drawerRoom.capacity.standardAdults} người lớn`,
                            )}
                        </strong>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {localizedText(drawerRoom.description, locale) && (
                <p className="sig-s04-drawer-desc">{localizedText(drawerRoom.description, locale)}</p>
              )}

              {/* Visual Multi-Bedroom Architecture (Residence / Villa) or Standard Bed Setup */}
              {drawerRoom.bedrooms.length > 0 ? (
                <VisualBedroomArchitecture room={drawerRoom} locale={locale} />
              ) : (
                <RoomBedConfigurations room={drawerRoom} locale={locale} />
              )}

              {drawerRoom.highlights[locale]?.length > 0 && (
                <div className="sig-s04-drawer-block">
                  <h4>{tr('객실 하이라이트', 'Điểm nổi bật của hạng phòng')}</h4>
                  <ul className="sig-s04-drawer-highlights">
                    {drawerRoom.highlights[locale].map((h, i) => (
                      <li key={i}><Check size={14} aria-hidden="true" /><span>{h}</span></li>
                    ))}
                  </ul>
                </div>
              )}

              {drawerRoom.amenities.length > 0 && (
                <div className="sig-s04-drawer-block">
                  <h4>{tr('객실 내 편의시설', 'Tiện nghi trong phòng')}</h4>
                  <ul className="sig-s04-drawer-amenities">
                    {drawerRoom.amenities.map((id) => (
                      <li key={id}><Check size={13} aria-hidden="true" /><span>{ROOM_AMENITY_LABELS[id]?.[locale] ?? id}</span></li>
                    ))}
                  </ul>
                </div>
              )}

              {(localizedText(drawerRoom.policy, locale) || localizedText(drawerRoom.extraBedPolicy, locale)) && (
                <div className="sig-s04-drawer-block sig-s04-drawer-policies">
                  <h4>{tr('객실 규정 및 엑스트라 베드', 'Chính sách phòng & giường phụ')}</h4>
                  {localizedText(drawerRoom.policy, locale) && <p>{localizedText(drawerRoom.policy, locale)}</p>}
                  {localizedText(drawerRoom.extraBedPolicy, locale) && (
                    <p>
                      <strong>
                        {tr('엑스트라 베드', 'Giường phụ')}
                        {drawerRoom.extraBedPolicySource === 'property'
                          ? tr(' (숙소 공통)', ' (Quy định chung)')
                          : drawerRoom.extraBedPolicySource === 'room'
                            ? tr(' (객실 전용)', ' (Quy định riêng)')
                            : ''}:
                      </strong>{' '}
                      {localizedText(drawerRoom.extraBedPolicy, locale)}
                    </p>
                  )}
                </div>
              )}

              {/* On-Demand Stay Configuration (ONLY when user actively selects room & salesStatus allows) */}
              {drawerStayOpen && !isClosed && !preview && (
                <div className="sig-s04-ondemand-stay" role="region" aria-label={tr('투숙 일정 설정', 'Thiết lập lịch lưu trú')}>
                  <div className="sig-s04-ondemand-head">
                    <h4>{tr('투숙 일정 및 인원 설정', 'Thiết lập lịch lưu trú & số khách')}</h4>
                    <span>{nights}{tr('박', ' đêm')}</span>
                  </div>
                  <div className="sig-s04-stay-grid">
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
                        <button type="button" aria-label={tr('객실 감소', 'Giảm số phòng')} disabled={stay.roomsCount <= 1} onClick={() => onSelection('accRoomsCount', stay.roomsCount - 1)}><Minus size={13} /></button>
                        <strong>{stay.roomsCount}</strong>
                        <button type="button" aria-label={tr('객실 증가', 'Tăng số phòng')} disabled={stay.roomsCount >= 10} onClick={() => onSelection('accRoomsCount', stay.roomsCount + 1)}><Plus size={13} /></button>
                      </div>
                    </div>
                    <div className="sig-stay-counter">
                      <span>{tr('성인', 'Người lớn')}</span>
                      <div className="sig-counter-ctrl">
                        <button type="button" aria-label={tr('성인 감소', 'Giảm người lớn')} disabled={stay.adults <= 1} onClick={() => onSelection('accAdults', stay.adults - 1)}><Minus size={13} /></button>
                        <strong>{stay.adults}</strong>
                        <button type="button" aria-label={tr('성인 증가', 'Tăng người lớn')} disabled={stay.adults >= 20} onClick={() => onSelection('accAdults', stay.adults + 1)}><Plus size={13} /></button>
                      </div>
                    </div>
                    <div className="sig-stay-counter">
                      <span>{tr('아동', 'Trẻ em')}</span>
                      <div className="sig-counter-ctrl">
                        <button type="button" aria-label={tr('아동 감소', 'Giảm trẻ em')} disabled={stay.children <= 0} onClick={() => handleChildCountChange(stay.children - 1)}><Minus size={13} /></button>
                        <strong>{stay.children}</strong>
                        <button type="button" aria-label={tr('아동 증가', 'Tăng trẻ em')} disabled={stay.children >= 10} onClick={() => handleChildCountChange(stay.children + 1)}><Plus size={13} /></button>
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

                  {(!drawerOccupancy.isValid || drawerOccupancy.warnings.length > 0) && (
                    <div className="sig-soft-guidance" role="note">
                      <Info size={15} aria-hidden="true" />
                      <p>
                        {tr(
                          `표시된 정원(기준 ${drawerRoom.capacity.standardAdults}인 / 최대 ${drawerRoom.capacity.maxGuests}인)을 초과할 수 있습니다. 전담 플래너가 최적 구성을 안내해 드립니다.`,
                          `Số khách vượt tiêu chuẩn tham khảo (${drawerRoom.capacity.standardAdults}–${drawerRoom.capacity.maxGuests} khách). Chuyên viên sẽ tư vấn cấu hình phù hợp.`,
                        )}
                      </p>
                    </div>
                  )}

                  {journeyConfirmed && (
                    <div className="sig-s04-confirmed-note" role="status">
                      <Check size={15} aria-hidden="true" />
                      <p>
                        {tr(
                          '현재 Trip Builder 연동 준비 단계이며 실제 예약이나 결제는 진행되지 않습니다.',
                          'Đã ghi nhận lựa chọn tham khảo. Trip Builder đang ở giai đoạn chuẩn bị; chưa phát sinh đặt chỗ hay thanh toán.',
                        )}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <footer className="sig-s04-drawer-foot">
              {isClosed ? (
                <button type="button" className="sig-s04-btn-closed is-full" disabled>
                  {tr('현재 예약 중단', 'Tạm ngưng nhận khách')}
                </button>
              ) : preview ? (
                <div className="sig-preview-guard" role="status">
                  <ShieldCheck size={16} aria-hidden="true" />
                  <p>
                    {tr(
                      '관리자 미리보기 모드입니다. 실제 일정 저장 및 상담 리드 전송은 비활성화되어 있습니다.',
                      'Chế độ xem trước quản trị. Chưa lưu hành trình thật và không tạo yêu cầu tư vấn.',
                    )}
                  </p>
                </div>
              ) : !drawerStayOpen ? (
                <button
                  type="button"
                  className="sig-s04-btn-primary"
                  onClick={() => {
                    onSelection('accRoomId', drawerRoom.id);
                    setDrawerStayOpen(true);
                  }}
                >
                  <span>{tr('이 객실로 일정 설정하기', 'Chọn hạng phòng & thiết lập lịch')}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  className="sig-s04-btn-primary"
                  onClick={() => setJourneyConfirmed(true)}
                >
                  <Check size={16} aria-hidden="true" />
                  <span>{tr('내 여행에 이 숙소 담기', 'Thêm lưu trú vào hành trình')}</span>
                </button>
              )}
            </footer>
          </aside>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Section 05: ACC-WEB-09 — PA1 Minimal Location & Connectivity
 * ------------------------------------------------------------------------ */
const NEARBY_CATEGORY_LABELS = {
  airport: { ko: '공항', vi: 'Sân bay' },
  beach: { ko: '해변', vi: 'Bãi biển' },
  landmark: { ko: '명소', vi: 'Danh thắng' },
  dining: { ko: '다이닝', vi: 'Ẩm thực' },
  shopping: { ko: '쇼핑', vi: 'Mua sắm' },
  golf: { ko: '골프', vi: 'Sân golf' },
  transit: { ko: '교통', vi: 'Giao thông' },
  other: { ko: '주변', vi: 'Lân cận' },
};

function formatNearbyConnectivity(place, isKo) {
  const parts = [];
  if (typeof place.distanceKm === 'number' && Number.isFinite(place.distanceKm) && place.distanceKm > 0) {
    const formatted = Number.isInteger(place.distanceKm)
      ? `${place.distanceKm} km`
      : `${Number(place.distanceKm.toFixed(1))} km`;
    parts.push(formatted);
  }
  if (typeof place.travelMinutes === 'number' && Number.isFinite(place.travelMinutes) && place.travelMinutes > 0) {
    const modeLabel = place.travelMode === 'walk'
      ? (isKo ? '도보 ' : 'đi bộ ')
      : place.travelMode === 'drive'
        ? (isKo ? '차량 ' : 'ô tô ')
        : '';
    parts.push(isKo ? `${modeLabel}약 ${place.travelMinutes}분` : `${modeLabel}~${place.travelMinutes} phút`);
  }
  return parts.join(' · ');
}

function SignatureLocationSection({ product, locale }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);
  const property = accData.property;
  const isKo = locale === 'ko';
  const hotelName = localizedText(product.name, locale);
  const addressText = localizedText(property?.address, locale);
  const districtText = localizedText(property?.district, locale);
  const coordinates = property?.coordinates ?? null;
  const nearbyPlaces = property?.nearbyPlaces ?? [];
  const hasCoords = Boolean(coordinates && Number.isFinite(coordinates.lat) && Number.isFinite(coordinates.lng));

  if (!addressText && !districtText && !hasCoords && nearbyPlaces.length === 0) return null;

  const destinationQuery = hasCoords
    ? `${coordinates.lat},${coordinates.lng}`
    : (addressText || hotelName);
  const directionsHref = destinationQuery
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destinationQuery)}`
    : null;

  const handleSelectPlace = (placeId) => {
    setSelectedPlaceId((prev) => (prev === placeId ? null : placeId));
  };

  return (
    <div className="sig-s05-section">
      <header className="sig-s05-head">
        <span className="sig-s05-eyebrow">
          {isKo ? 'LOCATION & CONNECTIVITY' : 'VỊ TRÍ & KẾT NỐI'}
        </span>
        <h2 className="sig-s05-title">
          {isKo ? '위치 및 주변 접근성' : 'Vị trí & kết nối khu vực'}
        </h2>
      </header>

      <div className="sig-s05-stage">
        {/* Left 40%: Minimal Luxury Location & Connectivity Info */}
        <div className="sig-s05-info">
          <div className="sig-s05-property-block">
            {districtText && (
              <span className="sig-s05-district">{districtText}</span>
            )}
            <h3 className="sig-s05-hotel-name">
              {hasCoords ? (
                <button
                  type="button"
                  className={`sig-s05-hotel-focus-btn${!selectedPlaceId ? ' is-active' : ''}`}
                  onClick={() => setSelectedPlaceId(null)}
                >
                  {hotelName}
                </button>
              ) : (
                hotelName
              )}
            </h3>
            {addressText && (
              <p className="sig-s05-address">
                <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{addressText}</span>
              </p>
            )}
          </div>

          {nearbyPlaces.length > 0 && (
            <div className="sig-s05-nearby">
              <div className="sig-s05-nearby-head">
                <span className="sig-s05-nearby-label">
                  {isKo ? '주변 주요 명소' : 'Địa điểm lân cận'}
                </span>
                {selectedPlaceId && hasCoords && (
                  <button
                    type="button"
                    className="sig-s05-reset-btn"
                    onClick={() => setSelectedPlaceId(null)}
                  >
                    {isKo ? '숙소로 돌아가기' : 'Về khách sạn'}
                  </button>
                )}
              </div>
              <ul className="sig-s05-nearby-list">
                {nearbyPlaces.map((place, index) => {
                  const placeName = localizedText(place.name, locale);
                  const categoryLabel = NEARBY_CATEGORY_LABELS[place.category]?.[locale] ?? '';
                  const metaText = formatNearbyConnectivity(place, isKo);
                  const isActive = selectedPlaceId === place.id;
                  const canFocusMap = Boolean(hasCoords && place.coordinates);

                  return (
                    <li key={place.id} className="sig-s05-nearby-item">
                      <button
                        type="button"
                        className={`sig-s05-nearby-btn${isActive ? ' is-active' : ''}${canFocusMap ? ' has-pin' : ''}`}
                        onClick={() => handleSelectPlace(place.id)}
                        aria-pressed={isActive}
                      >
                        <span className="sig-s05-nearby-index" aria-hidden="true">
                          {place.coordinates ? index + 1 : '·'}
                        </span>
                        <span className="sig-s05-nearby-copy">
                          <span className="sig-s05-nearby-name">{placeName}</span>
                          {categoryLabel && (
                            <span className="sig-s05-nearby-cat">{categoryLabel}</span>
                          )}
                        </span>
                        {metaText && (
                          <span className="sig-s05-nearby-meta">{metaText}</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {directionsHref && (
            <div className="sig-s05-actions">
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="sig-s05-directions-btn"
              >
                <Navigation size={15} strokeWidth={1.85} aria-hidden="true" />
                <span>{isKo ? 'Google 지도 길찾기' : 'Chỉ đường Google Maps'}</span>
                <ExternalLink size={13} strokeWidth={1.85} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        {/* Right 60%: Minimal 2D MapLibre Interactive Map */}
        <div className="sig-s05-map-col">
          <AccommodationLocationMap
            hotelName={hotelName}
            districtText={districtText}
            addressText={addressText}
            coordinates={coordinates}
            nearbyPlaces={nearbyPlaces}
            selectedPlaceId={selectedPlaceId}
            onSelectPlace={setSelectedPlaceId}
            mapHref={directionsHref}
            locale={locale}
          />
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Section 06: ACC-WEB-10 — Luxury Concierge (Stay Policies, FAQ & Concierge)
 * ------------------------------------------------------------------------ */
const CONCIERGE_EDITORIAL_IMAGE = '/assets/home/product-collection/local-guides.jpg';
const CHECKIN_HEADING_RE = /check[\s-]*in|check[\s-]*out|nh[aậ]n\s*(ph[oò]ng)?\s*(v[aà]|&)\s*tr[aả]\s*ph[oò]ng|체크인|체크아웃/i;
const EARLY_LATE_BODY_RE = /nh[aậ]n\s*s[oớ]m|tr[aả]\s*mu[oộ]n|gia\s*h[aạ]n|early\s*check|late\s*check|이른\s*체크인|늦은\s*체크아웃|연장/i;

function stripRedundantCheckInLead(body, checkInTime, checkOutTime) {
  const trimmed = String(body || '').trim();
  if (!trimmed || (!checkInTime && !checkOutTime)) return trimmed;
  const sentences = trimmed.split(/(?<=[.!?])\s+/);
  if (sentences.length <= 1) {
    const hasIn = !checkInTime || trimmed.includes(checkInTime);
    const hasOut = !checkOutTime || trimmed.includes(checkOutTime);
    if (hasIn && hasOut && !EARLY_LATE_BODY_RE.test(trimmed)) return '';
    return trimmed;
  }
  const first = sentences[0];
  const mentionsIn = Boolean(checkInTime && first.includes(checkInTime));
  const mentionsOut = Boolean(checkOutTime && first.includes(checkOutTime));
  if (mentionsIn && mentionsOut && !EARLY_LATE_BODY_RE.test(first)) {
    return sentences.slice(1).join(' ').trim();
  }
  return trimmed;
}

function buildMinimalPolicyItems(property, apiPolicies, locale) {
  const isKo = locale === 'ko';
  const items = [];
  const seenBodies = new Set();

  const pushUnique = (key, title, body) => {
    const cleanBody = String(body || '').trim();
    if (!cleanBody) return;
    const fingerprint = normalizeSearchText(cleanBody);
    if (seenBodies.has(fingerprint)) return;
    seenBodies.add(fingerprint);
    items.push({ key, title, body: cleanBody });
  };

  pushUnique(
    'child',
    isKo ? '아동 투숙 정책' : 'Chính sách trẻ em',
    localizedText(property?.childPolicy, locale),
  );
  pushUnique(
    'extrabed',
    isKo ? '엑스트라 베드 안내' : 'Chính sách giường phụ',
    localizedText(property?.extraBedPolicy, locale),
  );
  pushUnique(
    'cancel',
    isKo ? '취소 및 일정 변경 규정' : 'Chính sách hủy & đổi ngày',
    localizedText(property?.cancellationNote, locale),
  );

  for (const item of apiPolicies) {
    const rawHeading = localizedText(item.heading, locale);
    const rawBody = localizedText(item.body, locale);
    if (!rawBody) continue;

    const isCheckInBlock = CHECKIN_HEADING_RE.test(rawHeading);
    const hasTimeHeader = Boolean(property?.checkInTime || property?.checkOutTime);

    if (isCheckInBlock && hasTimeHeader) {
      const cleanedBody = stripRedundantCheckInLead(rawBody, property?.checkInTime, property?.checkOutTime);
      if (!cleanedBody) continue;
      const title = EARLY_LATE_BODY_RE.test(cleanedBody)
        ? (isKo ? '이른 체크인 · 늦은 체크아웃' : 'Nhận phòng sớm & Trả phòng muộn')
        : (rawHeading || (isKo ? '체크인 · 체크아웃 안내' : 'Quy định nhận & trả phòng'));
      pushUnique(`policy-${item.id}`, title, cleanedBody);
      continue;
    }

    pushUnique(
      `policy-${item.id}`,
      rawHeading || (isKo ? '투숙 규정 안내' : 'Quy định lưu trú'),
      rawBody,
    );
  }

  return items;
}

function SignaturePoliciesAndConsultationSection({ product, locale, preview = false }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const { openNewConsultation } = useConsultation();
  const [previewConsultNotice, setPreviewConsultNotice] = useState(false);
  const [openPolicyKey, setOpenPolicyKey] = useState(null);
  const [openFaqIds, setOpenFaqIds] = useState(() => new Set());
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

  const policyItems = useMemo(
    () => buildMinimalPolicyItems(property, apiPolicies, locale),
    [property, apiPolicies, locale],
  );

  const hasCheckTimes = Boolean(property?.checkInTime || property?.checkOutTime);
  const activePolicyKey = openPolicyKey === '__closed__'
    ? null
    : (openPolicyKey ?? policyItems[0]?.key ?? null);

  const togglePolicy = (key) => {
    setOpenPolicyKey((current) => {
      const resolved = current === '__closed__' ? null : (current ?? policyItems[0]?.key ?? null);
      return resolved === key ? '__closed__' : key;
    });
  };

  const toggleFaq = (id) => {
    setOpenFaqIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConciergeClick = () => {
    if (preview) {
      setPreviewConsultNotice(true);
      return;
    }
    openNewConsultation({
      source: 'accommodation-concierge',
      destinationId: product?.destinationIds?.[0] || '',
    });
  };

  return (
    <div className="sig-s06-section">
      <header className="sig-s06-head">
        <span className="sig-s06-eyebrow">
          {isKo ? 'STAY POLICIES & CONCIERGE' : 'CHÍNH SÁCH LƯU TRÚ & CONCIERGE'}
        </span>
        <h2 className="sig-s06-title">
          {isKo ? '투숙 규정 및 자주 묻는 질문' : 'Chính sách lưu trú & Giải đáp'}
        </h2>
      </header>

      <div className="sig-s06-grid">
        {/* Left 65%: Check-in/Check-out + Minimal Policies Accordion + Smooth FAQ Accordion */}
        <div className="sig-s06-main">
          {hasCheckTimes && (
            <div
              className="sig-s06-times"
              aria-label={isKo ? '체크인 및 체크아웃 시간' : 'Giờ nhận và trả phòng'}
            >
              <div className="sig-s06-time-block">
                <span className="sig-s06-time-icon" aria-hidden="true">
                  <Clock size={22} strokeWidth={1.5} />
                </span>
                <div className="sig-s06-time-copy">
                  <span className="sig-s06-time-label">
                    {isKo ? '체크인 · CHECK-IN' : 'NHẬN PHÒNG · CHECK-IN'}
                  </span>
                  <div className="sig-s06-time-value-row">
                    <strong className="sig-s06-time-value">{property?.checkInTime || '—'}</strong>
                    <span className="sig-s06-time-note">{isKo ? '이후' : 'trở đi'}</span>
                  </div>
                </div>
              </div>

              <span className="sig-s06-time-divider" aria-hidden="true" />

              <div className="sig-s06-time-block">
                <span className="sig-s06-time-icon" aria-hidden="true">
                  <Clock size={22} strokeWidth={1.5} />
                </span>
                <div className="sig-s06-time-copy">
                  <span className="sig-s06-time-label">
                    {isKo ? '체크아웃 · CHECK-OUT' : 'TRẢ PHÒNG · CHECK-OUT'}
                  </span>
                  <div className="sig-s06-time-value-row">
                    <strong className="sig-s06-time-value">{property?.checkOutTime || '—'}</strong>
                    <span className="sig-s06-time-note">{isKo ? '이전' : 'trở về trước'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {policyItems.length > 0 && (
            <div className="sig-s06-group">
              <div className="sig-s06-group-head">
                <h3 className="sig-s06-subhead">
                  {isKo ? '세부 투숙 규정' : 'Điều kiện & quy định lưu trú'}
                </h3>
              </div>
              <div className="sig-s06-accordion-list" role="region" aria-label={isKo ? '세부 투숙 규정' : 'Điều kiện lưu trú'}>
                {policyItems.map((item) => {
                  const isOpen = activePolicyKey === item.key;
                  const panelId = `sig-s06-policy-panel-${item.key}`;
                  return (
                    <div key={item.key} className={`sig-s06-acc-item${isOpen ? ' is-open' : ''}`}>
                      <button
                        type="button"
                        className="sig-s06-acc-trigger"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => togglePolicy(item.key)}
                      >
                        <span className="sig-s06-acc-title">{item.title}</span>
                        <span className="sig-s06-acc-icon" aria-hidden="true">
                          {isOpen ? <Minus size={17} strokeWidth={1.65} /> : <Plus size={17} strokeWidth={1.65} />}
                        </span>
                      </button>
                      <div id={panelId} className="sig-s06-acc-panel" hidden={false}>
                        <div className="sig-s06-acc-inner">
                          <p className="sig-s06-acc-body">{item.body}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {apiFaqs.length > 0 && (
            <div className="sig-s06-group sig-s06-faq-group">
              <div className="sig-s06-group-head">
                <h3 className="sig-s06-subhead">
                  {isKo ? '자주 묻는 질문' : 'Câu hỏi thường gặp'}
                </h3>
                <span className="sig-s06-count">{String(apiFaqs.length).padStart(2, '0')}</span>
              </div>
              <div className="sig-s06-accordion-list" role="region" aria-label={isKo ? '자주 묻는 질문' : 'Câu hỏi thường gặp'}>
                {apiFaqs.map((item) => {
                  const isOpen = openFaqIds.has(item.id);
                  const panelId = `sig-s06-faq-panel-${item.id}`;
                  return (
                    <div key={item.id} className={`sig-s06-acc-item${isOpen ? ' is-open' : ''}`}>
                      <button
                        type="button"
                        className="sig-s06-acc-trigger"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleFaq(item.id)}
                      >
                        <span className="sig-s06-acc-title">
                          {localizedText(item.heading, locale) || 'FAQ'}
                        </span>
                        <span className="sig-s06-acc-icon" aria-hidden="true">
                          {isOpen ? <Minus size={17} strokeWidth={1.65} /> : <Plus size={17} strokeWidth={1.65} />}
                        </span>
                      </button>
                      <div id={panelId} className="sig-s06-acc-panel">
                        <div className="sig-s06-acc-inner">
                          <p className="sig-s06-acc-body">{localizedText(item.body, locale)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right 35%: Super EZ Tour Luxury Concierge */}
        <aside className="sig-s06-concierge" id="pdp-consultation" aria-label="Super EZ Tour Concierge">
          <figure className="sig-s06-concierge-media">
            <img
              src={CONCIERGE_EDITORIAL_IMAGE}
              alt={isKo ? 'Super EZ Tour 전담 컨시어지 상담' : 'Chuyên viên Super EZ Tour Concierge hỗ trợ khách hàng'}
              loading="lazy"
              decoding="async"
            />
          </figure>

          <div className="sig-s06-concierge-body">
            <span className="sig-s06-concierge-eyebrow">SUPER EZ TOUR CONCIERGE</span>
            <h3 className="sig-s06-concierge-title">
              {isKo ? '여정을 함께 설계하는 전담 컨시어지' : 'Đồng hành cùng kỳ nghỉ của bạn'}
            </h3>
            <p className="sig-s06-concierge-desc">
              {isKo
                ? '객실 선택부터 프라이빗 일정 구성, 공항 픽업 및 세부 투숙 조건 확인까지 Super EZ Tour 전담 팀이 1:1로 안내해 드립니다.'
                : 'Đội ngũ chuyên viên Super EZ Tour hỗ trợ tư vấn chọn hạng phòng, thiết kế lịch trình riêng, đưa đón sân bay và xác nhận chi tiết điều kiện lưu trú.'}
            </p>

            <ul className="sig-s06-concierge-points">
              <li>{isKo ? '1:1 맞춤형 전담 여행 상담' : 'Tư vấn 1:1 theo nhu cầu thực tế'}</li>
              <li>{isKo ? '전용 차량 · 프라이빗 일정 연계' : 'Kết nối xe riêng & lịch trình cá nhân hóa'}</li>
              <li>{isKo ? '투숙 규정 및 이용 조건 사전 확인' : 'Xác nhận rõ ràng các điều kiện lưu trú'}</li>
            </ul>

            <button
              type="button"
              className="sig-s06-concierge-cta"
              onClick={handleConciergeClick}
            >
              <span>{isKo ? '여행 상담 문의' : 'Tư vấn chuyến đi'}</span>
              <ArrowRight size={16} strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>
        </aside>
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
 * Section 01 Helpers — Signature Header, 1+4 Gallery Priority & Highlights
 * (100% generic across all destinations; zero property-specific hardcoding)
 * ------------------------------------------------------------------------ */
function mediaSearchableText(item) {
  return normalizeSearchText([
    item?.alt?.ko,
    item?.alt?.vi,
    item?.caption?.ko,
    item?.caption?.vi,
    item?.category,
    item?.role,
    item?.tag,
  ].filter(Boolean).join(' '))
    .replace(/[_\-./]+/g, ' ');
}

function prioritizeAccommodationGallery(rawProduct, accData) {
  const rawMedia = Array.isArray(rawProduct?.media) ? rawProduct.media : [];
  const coverUrl = rawProduct?.cover?.url || '';
  const imagePool = rawMedia.filter((m) => m && m.kind !== 'video' && m.url && m.url !== coverUrl);
  const videoPool = rawMedia.filter((m) => m && m.kind === 'video' && m.url);

  if (imagePool.length === 0 && (!accData?.rooms?.length)) {
    return rawProduct;
  }

  const usedUrls = new Set(coverUrl ? [coverUrl] : []);
  const pickFromMedia = (pattern, excludePattern = null) => {
    const found = imagePool.find((item) => {
      if (usedUrls.has(item.url)) return false;
      const text = mediaSearchableText(item);
      if (!text || !pattern.test(text)) return false;
      if (excludePattern && excludePattern.test(text)) return false;
      return true;
    });
    if (found) usedUrls.add(found.url);
    return found || null;
  };

  const pickVerifiedRoomPhoto = (unitTypes) => {
    for (const room of accData?.rooms ?? []) {
      if (!unitTypes.includes(room.unitType)) continue;
      for (const m of room.media ?? []) {
        if (m?.kind !== 'video' && m?.url && !usedUrls.has(m.url)) {
          usedUrls.add(m.url);
          return {
            kind: 'image',
            url: m.url,
            alt: m.alt || room.name,
            caption: m.caption || room.name,
          };
        }
      }
    }
    return null;
  };

  // Priority order for the 4 small tiles right after Cover (Resort Overview):
  // 1. Room (phòng nghỉ)  2. Pool (hồ bơi)  3. Dining (nhà hàng)  4. Villa
  const roomTile =
    pickFromMedia(
      /\b(rooms?|suites?|king|twin|beds?|guestrooms?|bedrooms?|phong|giuong)\b|객실|스위트|침실/i,
      /\b(villas?|biet thu)\b|빌라/i,
    ) || pickVerifiedRoomPhoto(['hotel-room', 'suite']);

  const poolTile = pickFromMedia(
    /\b(pools?|swimming|swim|lagoon|infinity|ho boi|be boi)\b|수영장|풀장|인피니티/i,
    /\b(pool house)\b/i,
  ) || pickFromMedia(/\b(pools?|swim|lagoon|ho boi|be boi)\b|수영장|풀/i);

  const diningTile = pickFromMedia(
    /\b(dining|restaurants?|osteria|oceane|cafe|bar|lounge|cuisine|breakfast|nha hang|am thuc|bua sang)\b|레스토랑|다이닝|라운지|조식/i,
  );

  const villaTile =
    pickFromMedia(/\b(villas?|residences?|penthouse|biet thu)\b|빌라|풀빌라|레지던스/i) ||
    pickVerifiedRoomPhoto(['villa', 'residence']);

  const prioritizedFour = [roomTile, poolTile, diningTile, villaTile].filter(Boolean);
  const remainingImages = imagePool.filter((item) => !usedUrls.has(item.url));

  const coverEntry = rawMedia.find((m) => m && m.url === coverUrl);
  const nextMedia = [
    ...(coverEntry ? [coverEntry] : []),
    ...prioritizedFour,
    ...remainingImages,
    ...videoPool,
  ];

  return {
    ...rawProduct,
    media: nextMedia,
  };
}

function SignatureAccommodationHeader({ product, locale, place, eyebrowBrand, accData }) {
  const isKo = locale === 'ko';
  const property = accData?.property;
  const starNum = property?.starRating ? Number(property.starRating) : 0;
  const typeLabel = property?.type ? (PROPERTY_TYPE_LABELS[property.type]?.[locale] ?? property.type) : '';
  const districtText = localizedText(property?.district, locale);

  // Build concise location string without duplicating destination name
  const locationParts = [];
  if (place) locationParts.push(place);
  if (districtText && !normalizeSearchText(districtText).includes(normalizeSearchText(place))) {
    locationParts.push(districtText);
  }
  const locationLabel = locationParts.join(' · ');

  return (
    <header className="sig-s01-header">
      <div className="sig-s01-eyebrow-row">
        <span className="sig-s01-eyebrow">
          <span className="sig-s01-eyebrow-line" aria-hidden="true" />
          <span>{eyebrowBrand}</span>
        </span>
      </div>

      <h1 className="sig-s01-title">{product.name[locale]}</h1>

      {(starNum > 0 || typeLabel || locationLabel) && (
        <div className="sig-s01-meta-line" aria-label={isKo ? '숙소 핵심 정보' : 'Thông tin cơ sở lưu trú'}>
          {starNum > 0 && (
            <span className="sig-s01-meta-item sig-s01-meta-stars">
              <span className="sig-s01-star-icons" aria-hidden="true">
                {Array.from({ length: Math.min(starNum, 5) }).map((_, i) => (
                  <Star key={i} size={14} fill="currentColor" strokeWidth={1.5} />
                ))}
              </span>
              <span>{isKo ? `${starNum}성급` : `${starNum} sao`}</span>
            </span>
          )}
          {starNum > 0 && typeLabel && <span className="sig-s01-meta-dot" aria-hidden="true">·</span>}
          {typeLabel && (
            <span className="sig-s01-meta-item sig-s01-meta-type">{typeLabel}</span>
          )}
          {(starNum > 0 || typeLabel) && locationLabel && (
            <span className="sig-s01-meta-dot" aria-hidden="true">·</span>
          )}
          {locationLabel && (
            <span className="sig-s01-meta-item sig-s01-meta-location">
              <MapPin size={15} strokeWidth={1.8} aria-hidden="true" />
              <span>{locationLabel}</span>
            </span>
          )}
        </div>
      )}

      {(accData?.property?.demoListing || product?.salesStatus === 'closed') && (
        <div className="sig-s01-demo-notice" role="note">
          <Info size={16} strokeWidth={1.85} aria-hidden="true" />
          <div>
            <strong>
              {isKo ? '데모 상품 안내 · 참고 요금 전용' : 'Sản phẩm Demo · Giá chỉ mang tính tham khảo'}
            </strong>
            <span>
              {isKo
                ? '본 숙소 정보, 데모 이미지 및 참고 요금은 화면 체험용이며, 예약·결제·서비스 제공 약정이 불가합니다.'
                : 'Thông tin lưu trú, hình ảnh demo và mức giá tham khảo chỉ phục vụ trải nghiệm giao diện. Hiện không nhận đặt phòng, thanh toán hay cam kết cung cấp dịch vụ.'}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}

function buildSection01Highlights(product, accData, locale, place) {
  const isKo = locale === 'ko';
  const items = [];
  const property = accData?.property;
  const rooms = accData?.rooms ?? [];
  const amenities = accData?.amenities ?? [];

  // 1. Coastal / Beachfront verified signal
  const beachAmenity = amenities.find((a) => {
    const txt = normalizeSearchText(`${localizedText(a.name, 'ko')} ${localizedText(a.name, 'vi')}`);
    return /\b(beach|ocean|sea|bai bien|bien)\b|해변|비치|오션/i.test(txt);
  });
  const combinedLocText = normalizeSearchText([
    localizedText(property?.district, 'vi'),
    localizedText(property?.address, 'vi'),
    localizedText(product?.summary, 'vi'),
    localizedText(product?.summary, 'ko'),
  ].join(' '));
  const isBeachfront = Boolean(beachAmenity) || /\b(beach|beachfront|non nuoc|bai bien|ven bien|sat bien)\b|해변|비치프론트|비치프런트/i.test(combinedLocText);

  if (isBeachfront) {
    items.push({
      key: 'beachfront',
      Icon: Waves,
      label: isKo ? '비치프론트 위치' : 'Vị trí ven biển',
      detail: beachAmenity
        ? localizedText(beachAmenity.name, locale)
        : (isKo ? '프라이빗 해변 인접 휴양' : 'Sát bờ biển nghỉ dưỡng'),
    });
  }

  // 2. Verified room collection count & unit types
  if (rooms.length > 0) {
    const presentTypes = UNIT_TYPE_ORDER
      .filter((t) => rooms.some((r) => r.unitType === t))
      .map((t) => UNIT_TYPE_LABELS[t]?.[locale] ?? t);
    items.push({
      key: 'rooms',
      Icon: BedDouble,
      label: isKo ? `총 ${rooms.length}개 객실 유형` : `${rooms.length} hạng phòng lưu trú`,
      detail: presentTypes.join(' · '),
    });
  }

  // 3. Family-friendly verified signal (family amenities or multi-bedroom / residence / villa)
  const familyAmenity = amenities.find((a) => a.category === 'family');
  const hasFamilyRooms = rooms.some((r) =>
    (r.bedrooms?.length || 0) >= 2 || r.unitType === 'residence' || r.unitType === 'villa',
  );
  if (familyAmenity || hasFamilyRooms) {
    items.push({
      key: 'family',
      Icon: Users,
      label: isKo ? '가족 · 다세대 추천' : 'Phù hợp gia đình',
      detail: familyAmenity
        ? localizedText(familyAmenity.name, locale)
        : (isKo ? '패밀리 스위트 · 멀티 베드룸 구성' : 'Suite gia đình & đa phòng ngủ'),
    });
  }

  // 4. Verified Area / District
  const districtText = localizedText(property?.district, locale);
  const areaValue = districtText || place;
  if (areaValue) {
    items.push({
      key: 'area',
      Icon: MapPin,
      label: isKo ? '위치 권역' : 'Khu vực',
      detail: areaValue,
    });
  }

  return items.slice(0, 4);
}

function SignatureAccommodationBelowGallery({ product, locale, place, accData }) {
  const isKo = locale === 'ko';
  const summaryText = localizedText(product?.summary, locale) || localizedText(product?.tagline, locale);
  const highlights = useMemo(
    () => buildSection01Highlights(product, accData, locale, place),
    [product, accData, locale, place],
  );

  if (!summaryText && highlights.length === 0) return null;

  return (
    <div className="sig-s01-below-gallery">
      {summaryText && (
        <p className="sig-s01-editorial-summary">{summaryText}</p>
      )}
      {highlights.length > 0 && (
        <ul className="sig-s01-highlights" aria-label={isKo ? '숙소 핵심 하이라이트' : 'Điểm nổi bật lưu trú'}>
          {highlights.map(({ key, Icon, label, detail }) => (
            <li key={key} className="sig-s01-highlight-item">
              <span className="sig-s01-highlight-icon" aria-hidden="true">
                <Icon size={17} strokeWidth={1.75} />
              </span>
              <div className="sig-s01-highlight-copy">
                <strong>{label}</strong>
                {detail && <span>{detail}</span>}
              </div>
            </li>
          ))}
        </ul>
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
  const prioritizedProduct = prioritizeAccommodationGallery(rawProduct, accData);
  const hasAmenities = accData.amenities.length > 0;
  const hasLocation = Boolean(
    localizedText(accData.property?.address, 'ko') ||
    localizedText(accData.property?.district, 'ko') ||
    accData.property?.coordinates ||
    (accData.property?.nearbyPlaces?.length ?? 0) > 0,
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
    product: prioritizedProduct,
    fullWidthGallery: true,
    singleColumnLayout: true,
    eyebrowBrand: 'SUPER EZ · SIGNATURE STAY',
    replaceDefaultContent: true,
    ConfigurationPanel: () => null,
    renderHeader: (headerProps) => <SignatureAccommodationHeader {...headerProps} accData={accData} />,
    renderBelowGallery: (belowProps) => <SignatureAccommodationBelowGallery {...belowProps} accData={accData} />,
    sections,
  };
}
