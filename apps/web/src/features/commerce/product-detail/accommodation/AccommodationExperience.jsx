import { useMemo, useState } from 'react';
import {
  Accessibility,
  AlertCircle,
  Baby,
  BedDouble,
  Bike,
  Car,
  Check,
  ChevronDown,
  Clock,
  Coffee,
  Dumbbell,
  ExternalLink,
  Eye,
  HelpCircle,
  ImageOff,
  Layers,
  Luggage,
  MapPin,
  Maximize2,
  Plane,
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
import AccommodationPricingPanel from './AccommodationPricingPanel';
import {
  AMENITY_CATEGORY_LABELS,
  AMENITY_CONDITION_LABELS,
  MEAL_PLAN_META,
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
  calculateAccommodationQuote,
  formatAccommodationMoney,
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

function AmenityIcon({ iconKey }) {
  const Icon = AMENITY_ICONS[iconKey] || Sparkles;
  return (
    <span className="acc-duotone-icon" aria-hidden="true">
      <Icon size={18} strokeWidth={1.75} />
    </span>
  );
}

function RoomBedConfigurations({ room, locale, compact = false }) {
  const isKo = locale === 'ko';
  if (room.bedrooms && room.bedrooms.length > 0) {
    return (
      <div className={`acc-bedrooms-box${compact ? ' is-compact' : ''}`}>
        <div className="acc-bedrooms-title">
          <Layers size={13} aria-hidden="true" />
          <span>
            {isKo
              ? `침실 구성 (${room.bedrooms.length}개 침실)`
              : `Cấu trúc phòng ngủ (${room.bedrooms.length} phòng ngủ)`}
          </span>
        </div>
        <div className="acc-bedrooms-list">
          {room.bedrooms.map((br, idx) => (
            <div key={br.id || idx} className="acc-bedroom-item">
              <strong>{localizedText(br.name, locale) || (isKo ? `침실 ${idx + 1}` : `Phòng ngủ ${idx + 1}`)}</strong>
              <div className="acc-bedroom-configs">
                {br.configurations.map((cfg, cIdx) => (
                  <span key={cfg.id || cIdx} className="acc-bed-config-chip">
                    {br.configurations.length > 1 && (
                      <em>{isKo ? `옵션 ${cIdx + 1}` : `Lựa chọn ${cIdx + 1}`}: </em>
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
    <span className="acc-spec-inline">
      <BedDouble size={13} aria-hidden="true" /> {flatBeds}
    </span>
  );
}

function HotelOverviewSection({ product, locale }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const highlights = useMemo(
    () => (product.content ?? []).filter((item) => item.kind === 'highlight'),
    [product.content],
  );
  const property = accData.property;
  const isKo = locale === 'ko';
  const addressText = localizedText(property?.address, locale);
  const districtText = localizedText(property?.district, locale);
  const mapHref = property?.latitude && property?.longitude
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${property.latitude},${property.longitude}`)}`
    : null;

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
    <div className="acc-section-block">
      <div className="acc-section-head">
        <span className="acc-eyebrow">{isKo ? 'HOTEL OVERVIEW & LOCATION' : 'TỔNG QUAN & VỊ TRÍ'}</span>
        <h2>{isKo ? '숙소 소개 및 위치 안내' : 'Tổng quan cơ sở lưu trú & vị trí'}</h2>
      </div>

      {(property || accData.rooms.length > 0) && (
        <div className="acc-quick-facts">
          {(property?.starRating || property?.type) && (
            <div className="acc-fact-card">
              <Star size={16} className="acc-fact-icon" aria-hidden="true" />
              <div>
                <span>{isKo ? '등급 · 유형' : 'Hạng sao · Loại hình'}</span>
                <strong>
                  {property.starRating ? `${property.starRating}${isKo ? '성급' : ' sao'}` : ''}
                  {property.starRating && property.type ? ' · ' : ''}
                  {property.type ? (PROPERTY_TYPE_LABELS[property.type]?.[locale] ?? property.type) : ''}
                </strong>
              </div>
            </div>
          )}
          {(property?.checkInTime || property?.checkOutTime) && (
            <div className="acc-fact-card">
              <Clock size={16} className="acc-fact-icon" aria-hidden="true" />
              <div>
                <span>{isKo ? '체크인 / 체크아웃' : 'Nhận phòng / Trả phòng'}</span>
                <strong>{property.checkInTime || '—'} / {property.checkOutTime || '—'}</strong>
              </div>
            </div>
          )}
          {accData.rooms.length > 0 && (
            <div className="acc-fact-card">
              <BedDouble size={16} className="acc-fact-icon" aria-hidden="true" />
              <div>
                <span>{isKo ? `객실 타입 (${accData.rooms.length}개)` : `Hạng phòng (${accData.rooms.length})`}</span>
                <strong>{unitSummary}</strong>
              </div>
            </div>
          )}
        </div>
      )}

      {(localizedText(product.overview, locale) || localizedText(product.summary, locale)) && (
        <div className="acc-editorial-prose">
          <SafeRichTextOverview text={localizedText(product.overview, locale) || localizedText(product.summary, locale)} />
        </div>
      )}

      {highlights.length > 0 && (
        <ul className="acc-highlights-grid">
          {highlights.map((item) => (
            <li key={item.id}>
              <Check size={15} className="acc-check-icon" aria-hidden="true" />
              <span>{localizedText(item.body, locale)}</span>
            </li>
          ))}
        </ul>
      )}

      {(addressText || districtText) && (
        <div className="acc-location-card">
          <div className="acc-location-main">
            <span className="acc-location-pin" aria-hidden="true"><MapPin size={18} /></span>
            <div>
              <span className="acc-location-label">{isKo ? '숙소 위치' : 'Địa chỉ cơ sở lưu trú'}</span>
              {addressText && <strong>{addressText}</strong>}
              {districtText && (
                <p>{isKo ? `${districtText} 지역` : `Khu vực ${districtText}`}</p>
              )}
            </div>
          </div>
          {mapHref && (
            <a href={mapHref} target="_blank" rel="noopener noreferrer" className="acc-map-link">
              <span>{isKo ? '지도에서 보기' : 'Xem trên bản đồ'}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function HotelAmenitiesSection({ product, locale }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const [activeCategory, setActiveCategory] = useState('all');
  const isKo = locale === 'ko';

  const categories = useMemo(() => {
    const present = new Set(accData.amenities.map((a) => a.category));
    return Object.keys(AMENITY_CATEGORY_LABELS).filter((k) => present.has(k));
  }, [accData.amenities]);

  const filtered = useMemo(
    () => (activeCategory === 'all'
      ? accData.amenities
      : accData.amenities.filter((a) => a.category === activeCategory)),
    [accData.amenities, activeCategory],
  );

  if (!accData.amenities.length) return null;

  return (
    <div className="acc-section-block">
      <div className="acc-section-head">
        <span className="acc-eyebrow">{isKo ? 'AMENITY TAXONOMY & SERVICES' : 'TIỆN ÍCH & DỊCH VỤ'}</span>
        <h2>{isKo ? '숙소 주요 편의시설 및 서비스' : 'Tiện ích & dịch vụ cơ sở lưu trú'}</h2>
      </div>

      {categories.length > 1 && (
        <div className="acc-filter-row" role="tablist" aria-label={isKo ? '편의시설 카테고리' : 'Nhóm tiện ích'}>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            className={`acc-filter-chip${activeCategory === 'all' ? ' is-active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            {isKo ? '전체' : 'Tất cả'} ({accData.amenities.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              className={`acc-filter-chip${activeCategory === cat ? ' is-active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {AMENITY_CATEGORY_LABELS[cat][locale]}
            </button>
          ))}
        </div>
      )}

      <div className="acc-amenities-grid">
        {filtered.map((item) => {
          const noteText = localizedText(item.note, locale);
          return (
            <article key={item.id} className={`acc-amenity-card${item.featured ? ' is-featured' : ''}`}>
              <AmenityIcon iconKey={item.icon} />
              <div className="acc-amenity-copy">
                <div className="acc-amenity-top">
                  <strong>{localizedText(item.name, locale)}</strong>
                  <span className={`acc-cond-badge acc-cond-${item.condition}`}>
                    {AMENITY_CONDITION_LABELS[item.condition]?.[locale] ?? item.condition}
                  </span>
                </div>
                {noteText && <p>{noteText}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function RoomExplorerSection({ product, locale, selection, onSelection }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const stay = useMemo(() => normalizeStaySelection(selection, accData), [selection, accData]);
  const [inspectRoom, setInspectRoom] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState('all');
  const [bedroomFilter, setBedroomFilter] = useState('all');
  const [fitGuestsOnly, setFitGuestsOnly] = useState(false);
  const isKo = locale === 'ko';

  const unitCounts = useMemo(() => {
    const map = { all: accData.rooms.length };
    for (const r of accData.rooms) {
      map[r.unitType] = (map[r.unitType] || 0) + 1;
    }
    return map;
  }, [accData.rooms]);

  const presentUnits = useMemo(
    () => UNIT_TYPE_ORDER.filter((t) => (unitCounts[t] || 0) > 0),
    [unitCounts],
  );

  const hasMultiBedroom = useMemo(
    () => accData.rooms.some((r) => (r.bedrooms?.length || 0) >= 2),
    [accData.rooms],
  );

  const filteredRooms = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    return accData.rooms.filter((room) => {
      if (unitFilter !== 'all' && room.unitType !== unitFilter) return false;
      const brCount = room.bedrooms?.length || 0;
      if (bedroomFilter === '1' && brCount > 1) return false;
      if (bedroomFilter === '2' && brCount !== 2) return false;
      if (bedroomFilter === '3+' && brCount < 3) return false;
      if (fitGuestsOnly) {
        const occ = validateRoomOccupancy(room, stay);
        if (!occ.isValid) return false;
      }
      if (q) {
        const corpus = normalizeSearchText([
          room.name.ko,
          room.name.vi,
          room.view.ko,
          room.view.vi,
          room.description.ko,
          room.description.vi,
          room.code,
          UNIT_TYPE_LABELS[room.unitType]?.ko,
          UNIT_TYPE_LABELS[room.unitType]?.vi,
          ...room.amenities.map((id) => `${ROOM_AMENITY_LABELS[id]?.ko || ''} ${ROOM_AMENITY_LABELS[id]?.vi || ''}`),
        ].join(' '));
        if (!corpus.includes(q)) return false;
      }
      return true;
    });
  }, [accData.rooms, searchQuery, unitFilter, bedroomFilter, fitGuestsOnly, stay]);

  const groupedRooms = useMemo(() => {
    if (unitFilter !== 'all') {
      return [{ unitType: unitFilter, rooms: filteredRooms }];
    }
    return UNIT_TYPE_ORDER
      .map((ut) => ({ unitType: ut, rooms: filteredRooms.filter((r) => r.unitType === ut) }))
      .filter((g) => g.rooms.length > 0);
  }, [filteredRooms, unitFilter]);

  const hasActiveFilters = Boolean(searchQuery.trim() || unitFilter !== 'all' || bedroomFilter !== 'all' || fitGuestsOnly);

  const resetFilters = () => {
    setSearchQuery('');
    setUnitFilter('all');
    setBedroomFilter('all');
    setFitGuestsOnly(false);
  };

  if (!accData.rooms.length) {
    return (
      <div className="acc-section-block">
        <div className="acc-section-head">
          <span className="acc-eyebrow">{isKo ? 'ROOM EXPLORER' : 'KHÁM PHÁ HẠNG PHÒNG'}</span>
          <h2>{isKo ? '객실 안내' : 'Danh sách hạng phòng'}</h2>
        </div>
        <div className="acc-empty-rooms">
          <BedDouble size={22} aria-hidden="true" />
          <p>
            {isKo
              ? '등록된 공개 객실 정보가 아직 없습니다. 우측 패널에서 희망 일정을 선택해 별도 견적을 요청해 주세요.'
              : 'Chưa có danh sách hạng phòng công khai cho cơ sở này. Quý khách vui lòng chọn ngày ở cột bên phải để nhận báo giá theo yêu cầu.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="acc-section-block">
      <div className="acc-section-head">
        <span className="acc-eyebrow">{isKo ? 'ROOM EXPLORER' : 'KHÁM PHÁ HẠNG PHÒNG'}</span>
        <h2>
          {isKo
            ? `객실 유형 탐색 (${accData.rooms.length}개 객실)`
            : `Khám phá hạng phòng (${accData.rooms.length} hạng phòng)`}
        </h2>
      </div>

      {/* Synced Stay Bar */}
      <div className="acc-stay-bar">
        <label>
          <span>{isKo ? '체크인' : 'Nhận phòng'}</span>
          <input
            type="date"
            value={stay.checkIn}
            onChange={(e) => {
              onSelection('accCheckIn', e.target.value);
              if (!stay.checkOut || stay.checkOut <= e.target.value) {
                onSelection('accCheckOut', addDaysIso(e.target.value, 1));
              }
            }}
          />
        </label>
        <label>
          <span>{isKo ? '체크아웃' : 'Trả phòng'}</span>
          <input
            type="date"
            min={addDaysIso(stay.checkIn, 1)}
            value={stay.checkOut}
            onChange={(e) => onSelection('accCheckOut', e.target.value)}
          />
        </label>
        <label>
          <span>{isKo ? '객실' : 'Số phòng'}</span>
          <select value={stay.roomsCount} onChange={(e) => onSelection('accRoomsCount', Number(e.target.value))}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n}{isKo ? '개' : ' phòng'}</option>
            ))}
          </select>
        </label>
        <label>
          <span>{isKo ? '성인' : 'Người lớn'}</span>
          <select value={stay.adults} onChange={(e) => onSelection('accAdults', Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
              <option key={n} value={n}>{n}{isKo ? '명' : ' khách'}</option>
            ))}
          </select>
        </label>
        <label>
          <span>{isKo ? '아동' : 'Trẻ em'}</span>
          <select
            value={stay.children}
            onChange={(e) => {
              const count = Number(e.target.value);
              onSelection('accChildren', count);
              onSelection('accChildAges', Array.from({ length: count }, (_, i) => stay.childAges[i] ?? 7));
            }}
          >
            {[0, 1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>{n}{isKo ? '명' : ' trẻ'}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Room Explorer Controls (Search + Unit Type Tabs + Bedroom/Capacity Filters) */}
      <div className="acc-explorer-toolbar">
        <div className="acc-search-wrap">
          <Search size={15} className="acc-search-icon" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isKo ? '객실명, 전망, 침대, 편의시설 검색…' : 'Tìm theo tên phòng, hướng nhìn, tiện nghi…'}
            aria-label={isKo ? '객실 검색' : 'Tìm kiếm hạng phòng'}
          />
          {searchQuery && (
            <button type="button" className="acc-search-clear" aria-label={isKo ? '검색어 지우기' : 'Xóa từ khóa'} onClick={() => setSearchQuery('')}>
              <X size={14} />
            </button>
          )}
        </div>

        <div className="acc-explorer-filters">
          {hasMultiBedroom && (
            <select
              className="acc-explorer-select"
              aria-label={isKo ? '침실 수 필터' : 'Lọc theo số phòng ngủ'}
              value={bedroomFilter}
              onChange={(e) => setBedroomFilter(e.target.value)}
            >
              <option value="all">{isKo ? '모든 침실 수' : 'Mọi số phòng ngủ'}</option>
              <option value="1">{isKo ? '스튜디오 / 1침실' : 'Studio / 1 phòng ngủ'}</option>
              <option value="2">{isKo ? '2침실' : '2 phòng ngủ'}</option>
              <option value="3+">{isKo ? '3침실 이상' : 'Từ 3 phòng ngủ'}</option>
            </select>
          )}

          <label className="acc-fit-toggle">
            <input
              type="checkbox"
              checked={fitGuestsOnly}
              onChange={(e) => setFitGuestsOnly(e.target.checked)}
            />
            <span>{isKo ? '내 인원 수용 객실만' : 'Chỉ phòng đủ sức chứa'}</span>
          </label>
        </div>
      </div>

      {presentUnits.length > 1 && (
        <div className="acc-filter-row" role="tablist" aria-label={isKo ? '객실 유형 분류' : 'Phân nhóm hạng phòng'}>
          <button
            type="button"
            role="tab"
            aria-selected={unitFilter === 'all'}
            className={`acc-filter-chip${unitFilter === 'all' ? ' is-active' : ''}`}
            onClick={() => setUnitFilter('all')}
          >
            {isKo ? '전체' : 'Tất cả'} ({unitCounts.all})
          </button>
          {presentUnits.map((ut) => (
            <button
              key={ut}
              type="button"
              role="tab"
              aria-selected={unitFilter === ut}
              className={`acc-filter-chip${unitFilter === ut ? ' is-active' : ''}`}
              onClick={() => setUnitFilter(ut)}
            >
              {UNIT_TYPE_LABELS[ut][locale]} ({unitCounts[ut]})
            </button>
          ))}
        </div>
      )}

      <div className="acc-explorer-meta" aria-live="polite">
        <span>
          {isKo
            ? `${filteredRooms.length}개 객실 표시 중 (전체 ${accData.rooms.length}개)`
            : `Đang hiển thị ${filteredRooms.length} / ${accData.rooms.length} hạng phòng`}
        </span>
        {hasActiveFilters && (
          <button type="button" className="acc-reset-btn" onClick={resetFilters}>
            <RotateCcw size={13} aria-hidden="true" />
            <span>{isKo ? '필터 초기화' : 'Đặt lại bộ lọc'}</span>
          </button>
        )}
      </div>

      {/* Empty Filter Result */}
      {filteredRooms.length === 0 ? (
        <div className="acc-empty-rooms">
          <Search size={20} aria-hidden="true" />
          <div>
            <p>{isKo ? '조건에 일치하는 객실이 없습니다.' : 'Không tìm thấy hạng phòng phù hợp bộ lọc hiện tại.'}</p>
            <button type="button" className="acc-reset-btn" onClick={resetFilters}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{isKo ? '전체 객실 보기' : 'Xem toàn bộ hạng phòng'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="acc-room-groups">
          {groupedRooms.map((group) => (
            <div key={group.unitType} className="acc-room-group">
              {groupedRooms.length > 1 && (
                <div className="acc-group-heading">
                  <h3>{UNIT_TYPE_LABELS[group.unitType]?.[locale] ?? group.unitType}</h3>
                  <span>{group.rooms.length}{isKo ? '개 타입' : ' hạng phòng'}</span>
                </div>
              )}

              <div className="acc-rooms-list">
                {group.rooms.map((room) => {
                  const plans = accData.ratePlans.filter((p) => p.roomId === room.id);
                  const isSelectedRoom = stay.room?.id === room.id;
                  const occ = validateRoomOccupancy(room, stay);
                  const areaLabel = formatAreaRange(room.area);
                  const viewText = localizedText(room.view, locale);
                  const descText = localizedText(room.description, locale);

                  return (
                    <article key={room.id} className={`acc-room-card${isSelectedRoom ? ' is-selected' : ''}`}>
                      <div className="acc-room-header">
                        <div className={`acc-room-media${!room.coverUrl ? ' is-empty' : ''}`}>
                          {room.coverUrl ? (
                            <img
                              src={room.coverUrl}
                              alt={localizedText(room.name, locale)}
                              loading="lazy"
                            />
                          ) : (
                            <div className="acc-room-media-placeholder" aria-label={isKo ? '객실 사진 준비 중' : 'Chưa có ảnh hạng phòng'}>
                              <ImageOff size={24} aria-hidden="true" />
                              <span>{isKo ? '객실 사진 준비 중' : 'Chưa có ảnh phòng'}</span>
                            </div>
                          )}
                          <span className="acc-room-unit-pill">
                            {UNIT_TYPE_LABELS[room.unitType]?.[locale] ?? room.unitType}
                          </span>
                          {room.featured && (
                            <span className="acc-room-badge">{isKo ? '추천' : 'Nổi bật'}</span>
                          )}
                        </div>

                        <div className="acc-room-info">
                          <div className="acc-room-title-row">
                            <div>
                              <span className="acc-room-cat">
                                {ROOM_CATEGORY_LABELS[room.category]?.[locale] || room.category}
                                {room.bedrooms.length > 0 && ` · ${room.bedrooms.length}${isKo ? '침실' : ' phòng ngủ'}`}
                              </span>
                              <h3>{localizedText(room.name, locale)}</h3>
                            </div>
                            <button type="button" className="acc-room-detail-btn" onClick={() => setInspectRoom(room)}>
                              <Eye size={14} aria-hidden="true" />
                              <span>{isKo ? '상세 보기' : 'Chi tiết'}</span>
                            </button>
                          </div>

                          <div className="acc-room-specs">
                            {areaLabel && <span><Maximize2 size={13} aria-hidden="true" /> {areaLabel}</span>}
                            {viewText && <span><Sparkles size={13} aria-hidden="true" /> {viewText}</span>}
                            <span>
                              <Users size={13} aria-hidden="true" />{' '}
                              {isKo
                                ? `기준 ${room.capacity.standardAdults}인 · 최대 ${room.capacity.maxGuests}인 (성인 ${room.capacity.maxAdults}, 아동 ${room.capacity.maxChildren})`
                                : `Tiêu chuẩn ${room.capacity.standardAdults} · Tối đa ${room.capacity.maxGuests} khách (${room.capacity.maxAdults} NL, ${room.capacity.maxChildren} TE)`}
                            </span>
                            {room.capacity.childAgeFrom != null && room.capacity.childAgeTo != null && (
                              <span>
                                <Baby size={13} aria-hidden="true" />{' '}
                                {isKo
                                  ? `아동 기준 만 ${room.capacity.childAgeFrom}~${room.capacity.childAgeTo}세`
                                  : `Trẻ em ${room.capacity.childAgeFrom}–${room.capacity.childAgeTo} tuổi`}
                              </span>
                            )}
                          </div>

                          <RoomBedConfigurations room={room} locale={locale} compact />

                          {descText && <p className="acc-room-desc">{descText}</p>}

                          {room.amenities.length > 0 && (
                            <div className="acc-room-amenity-pills">
                              {room.amenities.slice(0, 6).map((id) => (
                                <span key={id}>{ROOM_AMENITY_LABELS[id]?.[locale] ?? id}</span>
                              ))}
                              {room.amenities.length > 6 && (
                                <button type="button" className="acc-more-pill" onClick={() => setInspectRoom(room)}>
                                  +{room.amenities.length - 6}
                                </button>
                              )}
                            </div>
                          )}

                          {!occ.isValid && (
                            <div className="acc-room-cap-warn">
                              <AlertCircle size={14} aria-hidden="true" />
                              <span>{isKo ? occ.errors[0].ko : occ.errors[0].vi}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Wave 02 Rate Plans OR Wave 01 QUOTE_REQUIRED footer */}
                      {plans.length > 0 ? (
                        <div className="acc-plans-table" role="region" aria-label={isKo ? '요금제 목록' : 'Danh sách gói giá'}>
                          {plans.map((plan) => {
                            const isSelectedPlan = isSelectedRoom && stay.ratePlan?.id === plan.id;
                            const planQuote = calculateAccommodationQuote({
                              checkIn: stay.checkIn,
                              checkOut: stay.checkOut,
                              roomsCount: stay.roomsCount,
                              adults: stay.adults,
                              children: stay.children,
                              childAges: stay.childAges,
                              room,
                              ratePlan: plan,
                              pricingRules: accData.pricingRules,
                              surcharges: accData.surcharges,
                              selectedOptionalSurchargeIds: [],
                            });
                            const mealMeta = MEAL_PLAN_META[plan.mealPlan] || MEAL_PLAN_META.custom;
                            return (
                              <div key={plan.id} className={`acc-plan-row${isSelectedPlan ? ' is-selected' : ''}`}>
                                <div className="acc-plan-main">
                                  <div className="acc-plan-title">
                                    <strong>{localizedText(plan.name, locale)}</strong>
                                    <span className="acc-meal-chip">{mealMeta[locale]}</span>
                                  </div>
                                  <p className="acc-plan-cancel">
                                    <ShieldCheck size={13} aria-hidden="true" /> {localizedText(plan.cancellation, locale)}
                                  </p>
                                </div>
                                <div className="acc-plan-pricing">
                                  <strong className="acc-plan-total">
                                    {formatAccommodationMoney(planQuote.totalSaleAmount, plan.currency, locale)}
                                  </strong>
                                  <button
                                    type="button"
                                    className={`acc-select-plan-btn${isSelectedPlan ? ' is-selected' : ''}`}
                                    onClick={() => {
                                      onSelection('accRoomId', room.id);
                                      onSelection('accRatePlanId', plan.id);
                                    }}
                                  >
                                    {isSelectedPlan
                                      ? <><Check size={14} aria-hidden="true" /> {isKo ? '선택됨' : 'Đã chọn'}</>
                                      : (isKo ? '선택' : 'Chọn gói')}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="acc-quote-bar">
                          <div className="acc-quote-bar-copy">
                            <span className="acc-quote-pill">QUOTE_REQUIRED</span>
                            <span>
                              {isKo
                                ? '날짜별 정확한 요금은 컨시어지 맞춤 견적으로 안내됩니다.'
                                : 'Giá theo ngày được báo giá chính xác qua chuyên viên tư vấn.'}
                            </span>
                          </div>
                          <button
                            type="button"
                            className={`acc-select-room-btn${isSelectedRoom ? ' is-selected' : ''}`}
                            onClick={() => onSelection('accRoomId', room.id)}
                          >
                            {isSelectedRoom
                              ? <><Check size={14} aria-hidden="true" /> {isKo ? '견적 대상 선택됨' : 'Đã chọn báo giá'}</>
                              : (isKo ? '이 객실로 견적 확인' : 'Chọn hạng phòng này')}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Room Detail Modal */}
      {inspectRoom && (
        <div className="acc-modal-backdrop" role="dialog" aria-modal="true" aria-label={localizedText(inspectRoom.name, locale)}>
          <div className="acc-modal acc-room-modal">
            <div className="acc-modal-head">
              <div>
                <span className="acc-eyebrow-sm">
                  {UNIT_TYPE_LABELS[inspectRoom.unitType]?.[locale]} · {ROOM_CATEGORY_LABELS[inspectRoom.category]?.[locale]}
                </span>
                <h3>{localizedText(inspectRoom.name, locale)}</h3>
              </div>
              <button type="button" className="acc-icon-btn" aria-label={isKo ? '닫기' : 'Đóng'} onClick={() => setInspectRoom(null)}>
                <X size={18} />
              </button>
            </div>

            {inspectRoom.coverUrl ? (
              <img
                className="acc-room-modal-img"
                src={inspectRoom.coverUrl}
                alt={localizedText(inspectRoom.name, locale)}
              />
            ) : (
              <div className="acc-room-modal-placeholder">
                <ImageOff size={28} aria-hidden="true" />
                <span>{isKo ? '등록된 객실 사진이 아직 없습니다' : 'Hạng phòng này chưa có ảnh riêng'}</span>
              </div>
            )}

            {inspectRoom.media.filter((m) => m.kind === 'image' && m.url !== inspectRoom.coverUrl).length > 0 && (
              <div className="acc-room-modal-thumbs">
                {inspectRoom.media
                  .filter((m) => m.kind === 'image' && m.url !== inspectRoom.coverUrl)
                  .slice(0, 6)
                  .map((m) => (
                    <img key={m.id} src={m.url} alt={localizedText(m.alt, locale)} loading="lazy" />
                  ))}
              </div>
            )}

            {localizedText(inspectRoom.description, locale) && (
              <p className="acc-room-modal-desc">{localizedText(inspectRoom.description, locale)}</p>
            )}

            <div className="acc-room-specs">
              {formatAreaRange(inspectRoom.area) && (
                <span><Maximize2 size={13} aria-hidden="true" /> {formatAreaRange(inspectRoom.area)}</span>
              )}
              {localizedText(inspectRoom.view, locale) && (
                <span><Sparkles size={13} aria-hidden="true" /> {localizedText(inspectRoom.view, locale)}</span>
              )}
              <span>
                <Users size={13} aria-hidden="true" />{' '}
                {isKo
                  ? `기준 ${inspectRoom.capacity.standardAdults}인 / 최대 ${inspectRoom.capacity.maxGuests}인 (성인 ${inspectRoom.capacity.maxAdults}, 아동 ${inspectRoom.capacity.maxChildren})`
                  : `Tiêu chuẩn ${inspectRoom.capacity.standardAdults} / Tối đa ${inspectRoom.capacity.maxGuests} khách`}
              </span>
            </div>

            <RoomBedConfigurations room={inspectRoom} locale={locale} />

            {(inspectRoom.highlights[locale]?.length > 0) && (
              <div className="acc-room-modal-group">
                <h4>{isKo ? '객실 하이라이트' : 'Điểm nổi bật của hạng phòng'}</h4>
                <ul className="acc-highlights-grid">
                  {inspectRoom.highlights[locale].map((h, i) => (
                    <li key={i}><Check size={14} aria-hidden="true" /> {h}</li>
                  ))}
                </ul>
              </div>
            )}

            {inspectRoom.amenities.length > 0 && (
              <div className="acc-room-modal-group">
                <h4>{isKo ? '객실 내 편의시설' : 'Tiện nghi trong phòng'}</h4>
                <div className="acc-room-amenity-pills">
                  {inspectRoom.amenities.map((id) => (
                    <span key={id}>{ROOM_AMENITY_LABELS[id]?.[locale] ?? id}</span>
                  ))}
                </div>
              </div>
            )}

            {localizedText(inspectRoom.policy, locale) && (
              <p className="acc-room-modal-note">
                <strong>{isKo ? '객실 전용 규정:' : 'Quy định riêng hạng phòng:'}</strong>{' '}
                {localizedText(inspectRoom.policy, locale)}
              </p>
            )}

            {localizedText(inspectRoom.extraBedPolicy, locale) && (
              <p className="acc-room-modal-note">
                <strong>
                  {isKo ? '엑스트라 베드 안내' : 'Chính sách giường phụ'}
                  {inspectRoom.extraBedPolicySource === 'property'
                    ? (isKo ? ' (숙소 공통 규정)' : ' (Áp dụng quy định chung của cơ sở)')
                    : inspectRoom.extraBedPolicySource === 'room'
                      ? (isKo ? ' (객실 전용 규정)' : ' (Quy định riêng hạng phòng)')
                      : ''}
                  :
                </strong>{' '}
                {localizedText(inspectRoom.extraBedPolicy, locale)}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function HotelPoliciesSection({ product, locale }) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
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
      title: isKo ? '체크인 · 체크아웃 시간' : 'Giờ nhận phòng & trả phòng',
      body: isKo
        ? `체크인 ${property.checkInTime || '—'} 이후 · 체크아웃 ${property.checkOutTime || '—'} 이전`
        : `Nhận phòng từ ${property.checkInTime || '—'} · Trả phòng trước ${property.checkOutTime || '—'}`,
    },
    localizedText(property?.childPolicy, locale) && {
      key: 'child',
      title: isKo ? '아동 투숙 정책' : 'Chính sách trẻ em',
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

  if (!structuredPolicies.length && !apiPolicies.length && !apiFaqs.length) return null;

  return (
    <div className="acc-section-block">
      <div className="acc-section-head">
        <span className="acc-eyebrow">{isKo ? 'POLICIES & FAQ' : 'CHÍNH SÁCH & FAQ'}</span>
        <h2>{isKo ? '투숙 규정 및 자주 묻는 질문' : 'Chính sách lưu trú & câu hỏi thường gặp'}</h2>
      </div>

      {structuredPolicies.length > 0 && (
        <div className="acc-policy-grid">
          {structuredPolicies.map((p) => (
            <article key={p.key} className="acc-policy-card">
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </article>
          ))}
        </div>
      )}

      {apiPolicies.length > 0 && (
        <div className="acc-accordion-list">
          {apiPolicies.map((item) => (
            <details key={item.id} className="acc-accordion-item" open>
              <summary>
                <span>{localizedText(item.heading, locale) || (isKo ? '유의사항' : 'Quy định')}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <p>{localizedText(item.body, locale)}</p>
            </details>
          ))}
        </div>
      )}

      {apiFaqs.length > 0 && (
        <div className="acc-faq-block">
          <h3 className="acc-faq-heading">
            <HelpCircle size={16} aria-hidden="true" />
            <span>{isKo ? '자주 묻는 질문 (FAQ)' : 'Câu hỏi thường gặp (FAQ)'}</span>
          </h3>
          <div className="acc-accordion-list">
            {apiFaqs.map((item) => (
              <details key={item.id} className="acc-accordion-item">
                <summary>
                  <span>{localizedText(item.heading, locale) || 'FAQ'}</span>
                  <ChevronDown size={15} aria-hidden="true" />
                </summary>
                <p>{localizedText(item.body, locale)}</p>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function HotelConciergeSection({ locale }) {
  const isKo = locale === 'ko';
  return (
    <div className="acc-concierge-banner">
      <div>
        <span className="acc-eyebrow">{isKo ? 'PRIVATE HOTEL CONCIERGE' : 'TƯ VẤN LƯU TRÚ CHUYÊN BIỆT'}</span>
        <h2>{isKo ? '객실 업그레이드나 가족 맞춤 구성이 필요하신가요?' : 'Cần tư vấn hạng phòng gia đình hoặc nâng hạng ưu đãi?'}</h2>
        <p>
          {isKo
            ? '커넥팅 룸, 공항 픽업, 늦은 체크아웃까지 Super EZ Tour 한국어 전담 플래너가 일정에 맞춰 제안해 드립니다.'
            : 'Từ phòng thông nhau, đón sân bay đến nhận phòng sớm — đội ngũ chuyên viên Super EZ Tour sẽ tối ưu lịch trình lưu trú cho đoàn của bạn.'}
        </p>
      </div>
      <a href="#product-config" className="acc-cta-primary acc-banner-btn">
        <span>{isKo ? '일정 선택 · 견적 확인' : 'Chọn ngày & xem báo giá'}</span>
      </a>
    </div>
  );
}

export default function getAccommodationExperience(rawProduct, { preview = false } = {}) {
  if (!rawProduct || rawProduct.categoryId !== 'accommodation') return undefined;
  const accData = resolveAccommodationData(rawProduct);
  const hasAmenities = accData.amenities.length > 0;
  const hasPolicies = Boolean(
    accData.property?.checkInTime ||
    accData.property?.checkOutTime ||
    localizedText(accData.property?.childPolicy, 'ko') ||
    localizedText(accData.property?.extraBedPolicy, 'ko') ||
    localizedText(accData.property?.cancellationNote, 'ko') ||
    (rawProduct.content ?? []).some((c) => c.kind === 'policy' || c.kind === 'faq'),
  );

  const BoundPricingPanel = (props) => <AccommodationPricingPanel {...props} preview={preview} />;

  const sections = [
    {
      id: 'pdp-overview',
      label: { ko: '숙소 소개', vi: 'Tổng quan' },
      Content: HotelOverviewSection,
      hideHeading: true,
    },
    ...(hasAmenities ? [{
      id: 'pdp-amenities',
      label: { ko: '편의시설', vi: 'Tiện ích' },
      Content: HotelAmenitiesSection,
      hideHeading: true,
    }] : []),
    {
      id: 'pdp-rooms',
      label: { ko: '객실 탐색', vi: 'Hạng phòng' },
      Content: RoomExplorerSection,
      hideHeading: true,
    },
    ...(hasPolicies ? [{
      id: 'pdp-policies',
      label: { ko: '규정 · FAQ', vi: 'Chính sách & FAQ' },
      Content: HotelPoliciesSection,
      hideHeading: true,
    }] : []),
    ...(!preview ? [{
      id: 'pdp-consultation',
      label: { ko: '맞춤 상담', vi: 'Tư vấn' },
      Content: HotelConciergeSection,
      hideHeading: true,
    }] : []),
  ];

  return {
    product: rawProduct,
    fullWidthGallery: false,
    replaceDefaultContent: true,
    ConfigurationPanel: BoundPricingPanel,
    sections,
  };
}
