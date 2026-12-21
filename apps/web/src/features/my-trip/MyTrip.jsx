import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {formatClock} from '../../../../../packages/ui/clock';
import {TimePicker} from '../../../../../packages/ui/TimePicker';
import {displayCurrency,convertedItem,formattedMoney} from '../commerce/displayCurrency.js';
import { marketCategory, priceFallback } from '@superez/contracts/marketplace';
import { marketSummary } from '../../pages/Marketplace/marketplaceData';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  FolderPlus,
  MapPin,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { normalizeConfiguration } from '@superez/contracts/my-trip';
import {CoupleEditor} from '../commerce/product-detail/Honeymoon';
import DailyTourConfiguration from './DailyTourConfiguration';
import StayQuote from '../commerce/product-detail/accommodation/StayQuote';
import Header from '../../components/layout/Header/Header';
import { useLanguage } from '../../context/LanguageContext';
import { useConsultation } from '../../context/ConsultationContext';
import { catalogPaths, useCatalog } from '../../pages/Marketplace/catalogClient';
import { destinations, mediaUrl } from '../../pages/Marketplace/marketplaceData';
import { getDaNangMediaSrc } from '../destinations/data/media/da-nang.media';
import { marketplaceEnabled, marketplacePath, productDetailPath } from '../../pages/Marketplace/paths';
import { readPrivateTours } from '../destinations/context/TripBuilderContext';
import { checkProduct, createItem, refreshItem } from './catalog';
import { addItem, editItem, loadTrips, newTrip, storeTrips, supportsQuantityMerge, updateTrip } from './store';
import TripConsultation from './TripConsultation';
import './myTrip.css';

const configurationFields = {
  'private-tours': ['departureDate', 'adults', 'childAges'],
  accommodation: ['checkIn', 'checkOut', 'roomCount'],
  'private-transport': ['serviceDate', 'pickupTime', 'passengers', 'luggageCount', 'vehicleCount'],
  golf: ['serviceDate', 'players'],
  'attraction-tickets': ['serviceDate'],
  experiences: ['serviceDate', 'adults', 'childAges'],
  dining: ['serviceDate', 'seatingTime', 'guests'],
  cruises: ['departureDate', 'cabinCount'],
  'spa-wellness': ['serviceDate', 'startTime', 'durationMinutes', 'guests'],
  'local-guides': ['serviceDate', 'startTime', 'durationMinutes', 'groupSize'],
};

const labels = {
  departureDate: ['출발일', 'Ngày khởi hành'],
  serviceDate: ['이용일', 'Ngày sử dụng'],
  checkIn: ['체크인', 'Nhận phòng'],
  checkOut: ['체크아웃', 'Trả phòng'],
  adults: ['성인', 'Người lớn'],
  childAges: ['아동 나이 (쉼표 구분)', 'Tuổi trẻ em (cách dấu phẩy)'],
  roomCount: ['객실 수', 'Số phòng'],
  pickupTime: ['픽업 시간', 'Giờ đón'],
  passengers: ['승객 수', 'Số hành khách'],
  luggageCount: ['수하물 수', 'Số kiện hành lý'],
  vehicleCount: ['차량 수', 'Số xe'],
  teeTime: ['티타임', 'Giờ phát bóng'],
  players: ['플레이어 수', 'Số người chơi'],
  holes: ['홀 수', 'Số hố'],
  seatingTime: ['예약 시간', 'Giờ dùng bữa'],
  guests: ['인원', 'Số khách'],
  cabinCount: ['객실 수', 'Số cabin'],
  startTime: ['시작 시간', 'Giờ bắt đầu'],
  durationMinutes: ['소요 시간 (분)', 'Thời lượng (phút)'],
  groupSize: ['인원', 'Số người'],
};

const CATEGORY_FALLBACK_LABELS = Object.freeze({
  'private-tours': { ko: '프라이빗 투어', vi: 'Tour riêng' },
  accommodation: { ko: '숙소', vi: 'Lưu trú' },
  'private-transport': { ko: '전용 차량', vi: 'Xe riêng' },
  golf: { ko: '골프', vi: 'Golf' },
  'attraction-tickets': { ko: '입장권', vi: 'Vé tham quan' },
  experiences: { ko: '로컬 체험', vi: 'Trải nghiệm' },
  dining: { ko: '미식 · 다이닝', vi: 'Ẩm thực' },
  cruises: { ko: '크루즈', vi: 'Du thuyền' },
  'spa-wellness': { ko: '스파 & 웰니스', vi: 'Spa & Wellness' },
  'local-guides': { ko: '전담 가이드', vi: 'Hướng dẫn viên' },
});

function formatLine(item,money,locale){const {amount,currency}=convertedItem(item,money,locale);return formatMoney(amount,currency,locale)}
const formatMoney=formattedMoney;

function formatExpiryDays(updatedAt) {
  if (!updatedAt) return 30;
  const elapsedMs = Date.now() - Date.parse(updatedAt);
  const remaining = Math.ceil((30 * 86400000 - elapsedMs) / 86400000);
  return Math.max(1, Math.min(30, remaining));
}

const TRAVEL_ESSENTIAL_PATTERN = /\b(e-?sim|sim\s*card|fast[\s-]*track)\b/i;

function isEsimProduct(item) {
  const c = [item?.displaySnapshot?.slug, item?.slug, item?.displaySnapshot?.name?.vi, item?.name?.vi].filter(Boolean).join(' ');
  return /\b(e-?sim|sim\s*card)\b/i.test(c);
}

function isFastTrackProduct(item) {
  const c = [item?.displaySnapshot?.slug, item?.slug, item?.displaySnapshot?.name?.vi, item?.name?.vi].filter(Boolean).join(' ');
  return /fast[\s-]*track/i.test(c);
}

function isTravelEssentialDisplay(item) {
  if (!item) return false;
  if (item.categoryId === 'private-transport' || item.categoryId === 'local-guides') return true;
  const corpus = [
    item.displaySnapshot?.slug,
    item.slug,
    item.displaySnapshot?.name?.vi,
    item.displaySnapshot?.name?.ko,
    item.name?.vi,
    item.name?.ko,
  ]
    .filter(Boolean)
    .join(' ');
  return TRAVEL_ESSENTIAL_PATTERN.test(corpus);
}

function summarizeItemConfig(item, tr) {
  const cfg = item.configuration || {};
  const parts = [];
  if(cfg.stayId)return [tr('허니문 · 2인','Honeymoon · 2 người'),cfg.serviceDate,cfg.coupleNotes].filter(Boolean).join(' · ');
  if(cfg.tierCounts){const guests=Object.values(cfg.tierCounts).reduce((n,v)=>n+v,0);parts.push(tr(`${guests}명`,`${guests} khách`));if(cfg.hotel)parts.push(cfg.hotel);}

  if (cfg.departureDate) parts.push(cfg.departureDate);
  else if (cfg.serviceDate) parts.push(cfg.serviceDate);
  else if (cfg.checkIn) {
    parts.push(cfg.checkOut ? `${cfg.checkIn} → ${cfg.checkOut}` : cfg.checkIn);
  }

  if (cfg.pickupTime || cfg.teeTime || cfg.seatingTime || cfg.startTime) {
    parts.push(formatClock(cfg.pickupTime || cfg.teeTime || cfg.seatingTime || cfg.startTime));
  }

  if (Number.isInteger(cfg.adults) && cfg.adults > 0) {
    const childCount = Array.isArray(cfg.childAges) ? cfg.childAges.length : 0;
    parts.push(
      childCount > 0
        ? tr(`성인 ${cfg.adults} · 아동 ${childCount}`, `${cfg.adults} người lớn · ${childCount} trẻ em`)
        : tr(`성인 ${cfg.adults}명`, `${cfg.adults} người lớn`)
    );
  } else if (Number.isInteger(cfg.guests) && cfg.guests > 0) {
    parts.push(tr(`${cfg.guests}명`, `${cfg.guests} khách`));
  } else if (Number.isInteger(cfg.players) && cfg.players > 0) {
    parts.push(tr(`플레이어 ${cfg.players}명`, `${cfg.players} golfer`));
  } else if (Number.isInteger(cfg.passengers) && cfg.passengers > 0) {
    parts.push(tr(`승객 ${cfg.passengers}명`, `${cfg.passengers} hành khách`));
  } else if (Number.isInteger(cfg.groupSize) && cfg.groupSize > 0) {
    parts.push(tr(`${cfg.groupSize}명`, `${cfg.groupSize} khách`));
  }

  if (Number.isInteger(cfg.roomCount) && cfg.roomCount > 0) {
    parts.push(tr(`객실 ${cfg.roomCount}`, `${cfg.roomCount} phòng`));
  }
  if (Number.isInteger(cfg.vehicleCount) && cfg.vehicleCount > 0) {
    parts.push(tr(`차량 ${cfg.vehicleCount}대`, `${cfg.vehicleCount} xe`));
  }
  if (cfg.tripMode === 'ONE_WAY') parts.push(tr('편도', 'Một chiều'));
  if (cfg.tripMode === 'ROUND_TRIP') parts.push(tr('왕복', 'Khứ hồi'));
  if (Number.isInteger(cfg.holes) && cfg.holes > 0) parts.push(tr(`${cfg.holes}홀`, `${cfg.holes} hố`));
  if (cfg.kind === 'golf') {
    const labels = {
      morning: tr('오전', 'Buổi sáng'), afternoon: tr('오후', 'Buổi chiều'),
      flexible: tr('시간 조율 가능', 'Linh hoạt'), pickup: tr('픽업', 'Đưa đón'),
      clubs: tr('클럽 대여', 'Thuê gậy'),
    };
    if (cfg.preferredTimeWindow) parts.push(labels[cfg.preferredTimeWindow]);
    if (cfg.notes) parts.push(cfg.notes);
    for (const id of cfg.addOnIds ?? []) if (labels[id]) parts.push(labels[id]);
  }
  if (Number.isInteger(cfg.cabinCount) && cfg.cabinCount > 0) {
    parts.push(tr(`캐빈 ${cfg.cabinCount}`, `${cfg.cabinCount} cabin`));
  }
  if (Number.isInteger(cfg.durationMinutes) && cfg.durationMinutes > 0) {
    parts.push(tr(`${cfg.durationMinutes}분`, `${cfg.durationMinutes} phút`));
  }
  if (cfg.languageCode) {
    const langMap = { ko: tr('한국어', 'Tiếng Hàn'), vi: tr('베트남어', 'Tiếng Việt'), en: tr('영어', 'Tiếng Anh') };
    parts.push(langMap[cfg.languageCode] || cfg.languageCode);
  }

  if (supportsQuantityMerge(item) && item.quantity > 1) {
    parts.push(tr(`수량 ${item.quantity}`, `SL: ${item.quantity}`));
  }

  if (parts.length > 0) return parts.join(' · ');

  // Category-specific helpful prompt when unconfigured (never one generic default!)
  if (isEsimProduct(item)) return tr('개통 예정일 미지정 · 수량 조절 가능', 'Chưa chọn ngày kích hoạt eSIM');
  if (isFastTrackProduct(item)) return tr('도착·출발 항공편 날짜 미지정', 'Chưa chọn ngày hạ cánh / khởi hành');
  switch (item.categoryId) {
    case 'private-tours':
      return tr('출발일 · 인원 · 패키지 미지정', 'Chưa chọn ngày khởi hành & gói tour');
    case 'accommodation':
      return tr('체크인·체크아웃 날짜 및 객실 수 미지정', 'Chưa chọn ngày nhận/trả phòng & số phòng');
    case 'private-transport':
      return tr('픽업 시간 · 이동 방식 · 인원 미지정', 'Chưa chọn giờ đón, hình thức & số khách');
    case 'golf':
      return tr('희망일과 인원을 선택하세요', 'Chọn ngày dự kiến và số người chơi');
    case 'attraction-tickets':
      return tr('이용일 미지정 · 매수 바로 조절 가능', 'Chưa chọn ngày tham quan');
    case 'dining':
      return tr('예약 날짜 · 식사 시간 · 인원 미지정', 'Chưa chọn ngày & khung giờ đặt bàn');
    case 'cruises':
      return tr('출항일 · 캐빈 수 미지정', 'Chưa chọn ngày khởi hành & số cabin');
    case 'spa-wellness':
      return tr('희망 날짜 · 시작 시간 · 소요 시간 미지정', 'Chưa chọn khung giờ & thời lượng trị liệu');
    case 'local-guides':
      return tr('동행 날짜 · 가이드 언어 · 인원 미지정', 'Chưa chọn ngày & ngôn ngữ hướng dẫn');
    default:
      return tr('체험 날짜 및 인원 미지정', 'Chưa chọn ngày trải nghiệm & số khách');
  }
}

function ConfigurationForm({ item, save, tr, onClose }) {
  if(item.configuration?.stayId)return <CoupleEditor {...{item,save,tr,onClose}}/>;
  return item.configuration?.tierCounts ? <DailyTourConfiguration {...{item,save,tr,onClose}}/> : <LegacyConfigurationForm {...{item,save,tr,onClose}}/>;
}
function LegacyConfigurationForm({ item, save, tr, onClose }) {
  const [invalid, setInvalid] = useState(false);
  const privateTour = item.categoryId === 'private-tours';
  const pricing = useCatalog(
    privateTour && item.displaySnapshot?.slug
      ? `${catalogPaths.detail(item.displaySnapshot.slug)}/pricing`
      : null
  );
  const roomBased = ['accommodation', 'cruises'].includes(item.categoryId);

  return (
    <form
      className="mt-config-form"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const configuration = { ...item.configuration };
        for (const field of configurationFields[item.categoryId] ?? []) {
          const value = form.get(field);
          configuration[field] =
            field === 'childAges'
              ? value
                ? String(value).split(',').map(Number)
                : []
              : /Date|Time|checkIn|checkOut/.test(field)
              ? value || null
              : value
              ? Number(value)
              : null;
        }
        if (privateTour && pricing.data) {
          configuration.packageId = form.get('packageId') || null;
          configuration.surchargeIds = form.getAll('surchargeIds');
        }
        if (roomBased) {
          configuration.occupancy = String(form.get('occupancy') || '')
            .split(';')
            .filter(Boolean)
            .map((room) => {
              const [adults, ...childAges] = room.split(',').map(Number);
              return { adults, childAges };
            });
        }
        if (item.categoryId === 'private-transport') {
          configuration.tripMode = form.get('tripMode') || null;
        }
        if (item.categoryId === 'local-guides') {
          configuration.languageCode = form.get('languageCode') || null;
        }
        const normalized = normalizeConfiguration(item.categoryId, configuration);
        setInvalid(!normalized);
        if (normalized) {
          save(
            normalized,
            item.categoryId === 'attraction-tickets' ? Number(form.get('quantity')) : item.quantity
          );
          if (onClose) onClose();
        }
      }}
    >
      <div className="mt-config-grid">
        {(configurationFields[item.categoryId] ?? []).map((field) => (
          <label key={field} className="mt-field">
            <span>{tr(...labels[field])}</span>
            {/Time$/.test(field)?<TimePicker locale={tr('ko','vi')} name={field} defaultValue={item.configuration[field]??''}/>:
            <input
              name={field}
              type={
                /Date|checkIn|checkOut/.test(field)
                  ? 'date'
                  : field === 'childAges'
                  ? 'text'
                  : 'number'
              }
              min={field === 'luggageCount' ? 0 : 1}
              step="1"
              pattern={field === 'childAges' ? '[0-9]{1,2}(,[0-9]{1,2})*' : undefined}
              placeholder={field === 'childAges' ? '5,8' : undefined}
              defaultValue={
                field === 'childAges'
                  ? (item.configuration[field] ?? []).join(',')
                  : item.configuration[field] ?? ''
              }
            />}
          </label>
        ))}

        {roomBased && (
          <label className="mt-field mt-field--wide">
            <span>{tr('객실별 성인 수 및 아동 나이', 'Số người lớn & tuổi trẻ em từng phòng')}</span>
            <input
              name="occupancy"
              placeholder="2,5;2"
              pattern="[0-9]+(,[0-9]+)*(;[0-9]+(,[0-9]+)*)*"
              defaultValue={item.configuration.occupancy
                ?.map((room) => [room.adults, ...room.childAges].join(','))
                .join(';')}
            />
            <small>{tr('객실은 세미콜론(;)으로 구분하세요.', 'Dùng dấu chấm phẩy (;) để tách các phòng.')}</small>
          </label>
        )}

        {item.categoryId === 'attraction-tickets' && (
          <label className="mt-field">
            <span>{tr('매수', 'Số lượng vé')}</span>
            <input name="quantity" type="number" min="1" max="999" required defaultValue={item.quantity} />
          </label>
        )}

        {item.categoryId === 'private-transport' && (
          <label className="mt-field">
            <span>{tr('이동 방식', 'Hình thức di chuyển')}</span>
            <select name="tripMode" defaultValue={item.configuration.tripMode ?? ''}>
              <option value="">—</option>
              <option value="ONE_WAY">{tr('편도', 'Một chiều')}</option>
              <option value="ROUND_TRIP">{tr('왕복', 'Khứ hồi')}</option>
            </select>
          </label>
        )}

        {item.categoryId === 'local-guides' && (
          <label className="mt-field">
            <span>{tr('가이드 언어', 'Ngôn ngữ hướng dẫn')}</span>
            <select name="languageCode" defaultValue={item.configuration.languageCode ?? ''}>
              <option value="">—</option>
              <option value="ko">한국어</option>
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </label>
        )}

        {pricing.data && (
          <div className="mt-field mt-field--wide">
            <label className="mt-field">
              <span>{tr('패키지 옵션', 'Gói tour')}</span>
              <select name="packageId" defaultValue={item.configuration.packageId ?? ''}>
                <option value="">—</option>
                {pricing.data.packages.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name[tr('ko', 'vi')]}
                  </option>
                ))}
              </select>
            </label>
            {pricing.data.surcharges.filter((option) => option.selectable).length > 0 && (
              <div className="mt-surcharge-list">
                <span className="mt-surcharge-label">{tr('선택 추가 옵션', 'Phụ thu tùy chọn')}</span>
                <div className="mt-surcharge-chips">
                  {pricing.data.surcharges
                    .filter((option) => option.selectable)
                    .map((option) => (
                      <label key={option.id} className="mt-surcharge-chip">
                        <input
                          name="surchargeIds"
                          type="checkbox"
                          value={option.id}
                          defaultChecked={item.configuration.surchargeIds?.includes(option.id)}
                        />
                        <span>{option.name[tr('ko', 'vi')]}</span>
                      </label>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {invalid && (
        <p className="mt-inline-alert" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{tr('입력 내용을 확인해 주세요.', 'Vui lòng kiểm tra lại cấu hình đã nhập.')}</span>
        </p>
      )}

      <div className="mt-modal-actions">
        <button type="button" className="mt-btn-ghost" onClick={onClose}>
          {tr('취소', 'Hủy')}
        </button>
        <button type="submit" className="mt-btn-navy">
          <Check size={14} aria-hidden="true" />
          <span>{tr('구성 저장', 'Lưu cấu hình')}</span>
        </button>
      </div>
    </form>
  );
}

function TripDialog({ children, labelledBy, onClose, lang, feedback }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      lang={lang}
      className="mt-dialog"
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
      {feedback && <p className="mt-dialog-feedback" role="alert">{feedback}</p>}
    </dialog>
  );
}

export default function MyTrip() {
  const [dailyInquiry,setDailyInquiry]=useState(null);
  const { isKorean } = useLanguage();
  const { openNewConsultation } = useConsultation();
  const tr = (ko, vi) => (isKorean ? ko : vi);
  const locale = isKorean ? 'ko' : 'vi';

  const [data, setData] = useState(() => {
    try {
      return loadTrips();
    } catch {
      return null;
    }
  });
  const [error, setError] = useState(false);
  const [destination, setDestination] = useState('da-nang');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [checks, setChecks] = useState({});
  const [refresh, setRefresh] = useState(0);
  const [legacy, setLegacy] = useState(readPrivateTours);
  const [removed, setRemoved] = useState(null);
  const [addedFeedback, setAddedFeedback] = useState(null);

  // PA1 Interactive Modals / Drawers
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [manageMenuOpen, setManageMenuOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [configModalItemId, setConfigModalItemId] = useState(null);
  const [openCardMenuId, setOpenCardMenuId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const manageMenuRef = useRef(null);

  const trip = data?.trips.find((entry) => entry.id === data.activeTripId);
  const categories = useCatalog(catalogPaths.categories);
  const products = useCatalog(
    explorerOpen && destination
      ? catalogPaths.marketplace({ destination, ...(category && { category }), page })
      : null
  );

  useEffect(() => {
    function reload() {
      try {
        setData(loadTrips());
      } catch {
        setError(true);
      }
    }
    window.addEventListener('storage', reload);
    window.addEventListener('my-trip-updated', reload);
    return () => {
      window.removeEventListener('storage', reload);
      window.removeEventListener('my-trip-updated', reload);
    };
  }, []);

  useEffect(() => {
    const onFocus = () => setRefresh((value) => value + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  useEffect(() => {
    if (!manageMenuOpen) return undefined;
    const onOutside = (e) => {
      if (manageMenuRef.current && !manageMenuRef.current.contains(e.target)) {
        setManageMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [manageMenuOpen]);

  const targetCurrency = displayCurrency(locale);
  // Live revalidation & Price Drift detection (preserved 100%)
  useEffect(() => {
    const controller = new AbortController();
    if (!trip) return () => controller.abort();
    Promise.all(trip.items.map(async (item) => [item.id, await refreshItem(item, controller.signal, targetCurrency)]))
      .then((results) => {
        if (controller.signal.aborted) return;
        setChecks((previous) =>
          Object.fromEntries(
            results.map(([id, result]) => {
              const item = trip.items.find((entry) => entry.id === id);
              const selection = JSON.stringify([item.configuration, item.quantity, targetCurrency]);
              const last = previous[id]?.selection === selection ? previous[id] : null;
              const usable = ['VALID', 'QUOTE_REQUIRED'].includes(result.state);
              const old = last?.lastUsable;
              const changed =
                usable &&
                old &&
                (last.changed ||
                  old.state !== result.state ||
                  old.pricingRevision !== result.pricingRevision ||
                  old.money?.amount !== result.money?.amount ||
                  old.money?.currency !== result.money?.currency);
              return [
                id,
                { result, changed, trip, refresh, targetCurrency, selection, lastUsable: usable ? result : old },
              ];
            })
          )
        );
      })
      .catch(() => {});
    return () => controller.abort();
  }, [trip, refresh, targetCurrency]);

  async function commit(update) {
    try {
      await storeTrips(update);
      setError(false);
      return true;
    } catch {
      setError(true);
      return false;
    }
  }

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  async function add(product, saved) {
    if (!trip || !destination) return;
    try {
      const verified = await checkProduct(product.slug, product.id, destination);
      const item = createItem(
        verified,
        destination,
        saved && {
          kind: 'private-tours',
          ...saved.selection,
          largeGroup: Boolean(saved.largeGroup),
        }
      );
      const marker = saved && JSON.stringify([saved.productId, saved.selection, saved.largeGroup]);
      const prevCount = trip.items.length;
      let mergedDuplicate = false;
      const ok = await commit((envelope) => {
        if (
          !envelope.trips.some((entry) => entry.id === trip.id) ||
          (marker && envelope.legacyImport.importedKeys.includes(marker))
        ) {
          return envelope;
        }
        const updated = updateTrip(envelope, trip.id, (entry) => {
          const nextEntry = addItem(entry, item);
          if (nextEntry.items.length === prevCount) mergedDuplicate = true;
          return nextEntry;
        });
        return marker
          ? {
              ...updated,
              legacyImport: {
                state: 'reviewed',
                importedKeys: [...envelope.legacyImport.importedKeys, marker],
              },
            }
          : updated;
      });
      if (ok) {
        setAddedFeedback(product.id);
        setTimeout(() => setAddedFeedback(null), 1500);
        showToast(
          mergedDuplicate
            ? tr('동일 서비스의 수량/구성을 반영했습니다.', 'Đã gộp vào dịch vụ tương đương trong chuyến đi.')
            : tr('내 여행에 서비스를 추가했습니다.', 'Đã thêm dịch vụ vào chuyến đi.')
        );
      }
      setLegacy(readPrivateTours());
    } catch {
      setError(true);
    }
  }

  const handleAdjustQuantity = (item, delta) => {
    const nextQty = Math.min(999, Math.max(1, (item.quantity || 1) + delta));
    if (nextQty === item.quantity) return;
    void commit((envelope) =>
      updateTrip(envelope, trip.id, (entry) => {
        const latest = entry.items.find((existing) => existing.id === item.id);
        if (!latest) return entry;
        return editItem(entry, {
          ...latest,
          quantity: nextQty,
          updatedAt: new Date().toISOString(),
        });
      })
    );
  };

  // Group selected services by destinationId
  const groupedServices = useMemo(() => {
    if (!trip || !trip.items.length) return [];
    const map = new Map();
    for (const item of trip.items) {
      const destId = item.destinationId || trip.primaryDestinationId || 'da-nang';
      if (!map.has(destId)) map.set(destId, []);
      map.get(destId).push(item);
    }
    return Array.from(map.entries()).map(([destId, items]) => ({ destId, items }));
  }, [trip]);

  // Verified multi-currency totals (strictly VALID & non-drifted — never Reference Price!)
  const totals = new Map();
  let quoteCount = 0;
  let driftCount = 0;
  let unavailableCount = 0;
  for (const item of trip?.items ?? []) {
    const check = checks[item.id];
    if (check?.trip !== trip || check?.refresh !== refresh || check?.targetCurrency !== targetCurrency) continue;
    if (check.changed) {
      driftCount += 1;
      continue;
    }
    if (check.result.state === 'VALID') {
      const { currency, amount } = convertedItem(item,check.result.money,locale);
      const scale = currency === 'USD' ? 100 : 1;
      totals.set(currency, (totals.get(currency) ?? 0) + Math.round(amount * scale));
    } else if (check.result.state === 'QUOTE_REQUIRED') {
      quoteCount += 1;
    } else {
      unavailableCount += 1;
    }
  }

  const canConsult = Boolean(
    trip?.primaryDestinationId &&
      trip.items.length <= 15 &&
      trip.items.every((item) => {
        const check = checks[item.id];
        return (
          check?.trip === trip &&
          check.refresh === refresh && check.targetCurrency === targetCurrency &&
          !check.changed &&
          ['VALID', 'QUOTE_REQUIRED'].includes(check.result.state)
        );
      })
  );

  const unimportedLegacy = data
    ? legacy.filter(
        (saved) =>
          !data.legacyImport.importedKeys.includes(
            JSON.stringify([saved.productId, saved.selection, saved.largeGroup])
          )
      )
    : [];

  const quoteLabel = (item, result) => {
    if (!result.reference) return priceFallback(item,locale);
    const summary = marketSummary({...item, price:result.reference},locale);
    return [summary.primaryText,summary.basisText,priceFallback(item,locale)].join(' ');
  };
  const getCategoryName = (catId, itemOrProduct = null) => {
    const group = categories.data?.items?.find(c => c.id === marketCategory(itemOrProduct ?? {categoryId:catId}));
    if (group) return group.name[locale];
    if (itemOrProduct && isTravelEssentialDisplay(itemOrProduct)) {
      if (isEsimProduct(itemOrProduct)) return tr('여행 필수 · eSIM', 'Travel Essentials · eSIM');
      if (isFastTrackProduct(itemOrProduct)) return tr('여행 필수 · 패스트트랙', 'Travel Essentials · Fast Track');
      if (catId === 'private-transport') return tr('여행 필수 · 전용 차량', 'Travel Essentials · Xe riêng');
      if (catId === 'local-guides') return tr('여행 필수 · 전담 가이드', 'Travel Essentials · Hướng dẫn viên');
      return tr('여행 필수 서비스', 'Travel Essentials');
    }
    return (
      categories.data?.items?.find((c) => c.id === catId)?.name?.[locale] ||
      CATEGORY_FALLBACK_LABELS[catId]?.[locale] ||
      tr('여행 서비스', 'Dịch vụ du lịch')
    );
  };

  const getDestinationObj = (destId) =>
    destinations.find((d) => d.id === destId) || destinations.find((d) => d.id === 'da-nang');

  const getDestinationName = (destId) => {
    const found = destinations.find((d) => d.id === destId);
    if (!found) return destId;
    return isKorean ? found.nameKr : found.nameVi;
  };

  const primaryDestObj = getDestinationObj(
    trip?.primaryDestinationId || trip?.destinationIds?.[0] || 'da-nang'
  );
  const heroCoverImage = primaryDestObj?.image || getDaNangMediaSrc('city-arrival-panorama');

  const configModalItem = trip?.items.find((i) => i.id === configModalItemId) || null;

  const handleCreateTrip = () => {
    commit((envelope) => {
      const idx = envelope.trips.length + 1;
      const entry = newTrip(tr(`새 여행 ${idx}`, `Chuyến đi ${idx}`));
      return { ...envelope, activeTripId: entry.id, trips: [...envelope.trips, entry] };
    });
  };

  const getUnavailableLabel = (state) => {
    if (state === 'INCOMPLETE') return tr('설정 필요', 'Cần cấu hình');
    if (state === 'NEEDS_REVIEW') return tr('확인 필요', 'Cần kiểm tra');
    if (state === 'UNVERIFIED') return tr('확인 실패', 'Chưa xác minh');
    return tr('이용 불가', 'Không khả dụng');
  };

  const changeError = tr(
    '변경을 완료하지 못했습니다. 입력 값을 확인하거나 다시 시도해 주세요.',
    'Không thể hoàn tất thay đổi. Vui lòng kiểm tra dữ liệu và thử lại.'
  );

  const priceSummary = trip && (
    <>
      <div className="mt-price-head">
        <div>
          <h2 className="mt-price-title">{tr('예상 비용 요약', 'Chi phí dự kiến')}</h2>
        </div>
        <button
          type="button"
          className="mt-price-refresh"
          onClick={() => setRefresh((value) => value + 1)}
        >
          <RefreshCw size={13} aria-hidden="true" />
          <span>{tr('다시 확인', 'Kiểm tra lại')}</span>
        </button>
      </div>

      {/* Per-service breakdown */}
      {trip.items.length > 0 && (
        <div className="mt-price-lines">
          {trip.items.map((item) => {
            const check = checks[item.id];
            const isChecking = check?.trip !== trip || check?.refresh !== refresh || check?.targetCurrency !== targetCurrency;
            return (
              <div key={item.id} className="mt-price-line">
                <span className="mt-price-line__name">
                  {item.displaySnapshot?.name?.[locale]}
                </span>
                {isChecking ? (
                  <span className="mt-price-line__muted">{tr('확인 중…', 'Đang kiểm tra…')}</span>
                ) : check.changed ? (
                  <button
                    type="button"
                    className="mt-price-drift-chip"
                    onClick={() =>
                      setChecks((previous) => ({
                        ...previous,
                        [item.id]: { ...check, changed: false },
                      }))
                    }
                  >
                    {tr('새 요금 확인', 'Xác nhận giá mới')}
                  </button>
                ) : check.result.state === 'VALID' ? (
                  <strong className="mt-price-line__amount">
                    {item.configuration.packageId && item.categoryId==='golf' && tr('예상가 · ','Tham khảo · ')}
                    {formatLine(item,check.result.money,locale)}
                  </strong>
                ) : check.result.state === 'QUOTE_REQUIRED' ? (
                  <span className="mt-price-line__quote">{quoteLabel(item,check.result)}</span>
                ) : (
                  <span className="mt-price-line__closed">{getUnavailableLabel(check.result.state)}</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Multi-currency Verified Totals */}
      <div className="mt-price-total-box">
        <span className="mt-price-total-label">
          {tr('검증된 예상 합계', 'Tổng chi phí dự kiến')}
        </span>
        {totals.size > 0 ? (
          [...totals].map(([currency, amount]) => (
            <div key={currency} className="mt-price-total-row">
              <span className="mt-price-currency">{currency}</span>
              <strong className="mt-price-figure">
                {formatMoney(amount / (currency === 'USD' ? 100 : 1), currency, locale)}
              </strong>
            </div>
          ))
        ) : (
          <p className="mt-price-empty-total">
            {tr('확인된 확정 요금 없음', 'Chưa có khoản giá xác nhận')}
          </p>
        )}

        {(quoteCount > 0 || driftCount > 0 || unavailableCount > 0) && (
          <div className="mt-price-unpriced-notes">
            {quoteCount > 0 && (
              <p>
                •{' '}
                {tr(
                  `${quoteCount}개 서비스는 맞춤 견적이 필요해 합계에서 제외되었습니다.`,
                  `${quoteCount} dịch vụ cần báo giá riêng (chưa tính vào tổng).`
                )}
              </p>
            )}
            {driftCount > 0 && (
              <p className="mt-price-note-warn">
                •{' '}
                {tr(
                  `${driftCount}개 서비스의 요금이 변경되었습니다. 새 요금을 확인해 주세요.`,
                  `${driftCount} dịch vụ có cập nhật giá mới — vui lòng xác nhận.`
                )}
              </p>
            )}
            {unavailableCount > 0 && (
              <p className="mt-price-note-warn">
                •{' '}
                {tr(
                  `${unavailableCount}개 서비스는 설정 또는 이용 가능 여부를 확인해 주세요.`,
                  `${unavailableCount} dịch vụ cần kiểm tra cấu hình hoặc khả năng cung cấp.`
                )}
              </p>
            )}
          </div>
        )}
      </div>

      <TripConsultation
        key={trip.id}
        trip={trip}
        checks={checks}
        locale={locale}
        tr={tr}
        enabled={canConsult}
        refresh={() => setRefresh((value) => value + 1)}
        onOpenGeneralConsultation={() =>
          trip.items.length===1&&trip.items[0].configuration?.stayId&&checks[trip.items[0].id]?.result?.stay?
          openNewConsultation({
            source:'my-trip',destinationId:trip.items[0].destinationId,
            tripSnapshot:{destinationId:trip.items[0].destinationId,departureDate:trip.items[0].configuration.serviceDate,guests:{adults:2,children:0}},
            honeymoonDisplay:[trip.items[0].displaySnapshot.name[locale],checks[trip.items[0].id].result.stay[locale],...(checks[trip.items[0].id].result.breakdown?.upgrades.map(u=>u.title[locale])||[]),checks[trip.items[0].id].result.occasion[locale],trip.items[0].configuration.serviceDate,trip.items[0].configuration.coupleNotes].filter(Boolean),
            honeymoonSnapshot:{tripId:trip.id,destinationIds:[trip.items[0].destinationId],requestKind:'SERVICES',items:trip.items.map(({id,productId,categoryId,destinationId,configuration,observedProductRevision})=>({itemId:id,productId,categoryId,destinationId,configuration,observedProductRevision,quantity:1,estimate:checks[id].result.money?{...checks[id].result.money,displayCurrency:targetCurrency,pricingRevision:checks[id].result.pricingRevision}:null}))}
          }):openNewConsultation({
            source: 'my-trip',
            destinationId: trip.primaryDestinationId || 'da-nang',
          })
        }
      />
    </>
  );

  return (
    <>
      <Header onOpenQuoteModal={openNewConsultation} />
      <main className="mt-workspace" lang={locale}>
        <div className="mt-container">

          <header className="mt-topbar">
            <div className="mt-topbar__left">
              <h1 className="mt-title">{tr('내 여행', 'Chuyến đi của tôi')}</h1>
              {trip && (
                <span className="mt-draft-badge">
                  {tr(
                    `초안 · ${formatExpiryDays(trip.updatedAt)}일 보관`,
                    `Bản nháp · Lưu ${formatExpiryDays(trip.updatedAt)} ngày`
                  )}
                </span>
              )}
            </div>

            {data && trip && (
              <div className="mt-topbar__controls">
                {data.trips.length > 0 && (
                  <div
                    className="mt-trip-switcher"
                    role="group"
                    aria-label={tr('저장된 여행', 'Danh sách chuyến đi')}
                  >
                    {data.trips.map((entry) => {
                      const isActive = entry.id === trip?.id;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          aria-pressed={isActive}
                          className={`mt-trip-pill${isActive ? ' mt-trip-pill--active' : ''}`}
                          onClick={() =>
                            commit((envelope) => ({ ...envelope, activeTripId: entry.id }))
                          }
                        >
                          <span className="mt-trip-pill__name" title={entry.name}>{entry.name}</span>
                          <span className="mt-trip-pill__count">{entry.items.length}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <button type="button" className="mt-btn-navy mt-btn-sm" onClick={handleCreateTrip}>
                  <FolderPlus size={15} aria-hidden="true" />
                  <span>{tr('새 여행', 'Tạo chuyến mới')}</span>
                </button>
              </div>
            )}
          </header>

          {/* Error Banner */}
          {(!data || error) && (
            <div className="mt-alert-banner" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>
                {changeError}
              </span>
              <button
                type="button"
                className="mt-alert-close"
                aria-label={tr('닫기', 'Đóng')}
                onClick={() => setError(false)}
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* Empty Workspace State */}
          {data && !trip && (
            <section className="mt-empty-workspace" style={{ '--mt-cover': "url(" + heroCoverImage + ")" }}>
              <div className="mt-empty-workspace__icon" aria-hidden="true">
                <Compass size={28} strokeWidth={1.5} />
              </div>
              <h2>{tr('나만의 베트남 여정을 시작해 보세요', 'Bắt đầu hành trình riêng của bạn')}</h2>
              <p>
                {tr(
                  '여러 목적지의 투어, 숙소, 차량, 스파를 한곳에 담아 예상 비용을 확인하고 1:1 상담을 받아보세요.',
                  'Lưu dịch vụ từ nhiều điểm đến Việt Nam, theo dõi chi phí dự kiến và nhận tư vấn 1:1 từ Super EZ Tour.'
                )}
              </p>
              <button type="button" className="mt-btn-brand-orange" onClick={handleCreateTrip}>
                <Plus size={16} aria-hidden="true" />
                <span>{tr('첫 여행 만들기', 'Tạo chuyến đi đầu tiên')}</span>
              </button>
            </section>
          )}

          {trip && (
            <>
              <div key={trip.id} className="mt-layout">

                <div className="mt-main-col">
                  {/* 2. Emotional Journey Overview Card (Read-only display + Edit Modal + Manage Menu) */}
                  <section className="mt-journey-hero" aria-label={tr('여행 개요', 'Tổng quan hành trình')}>
                    <div className="mt-journey-hero__media">
                      <img src={heroCoverImage} alt={primaryDestObj ? getDestinationName(primaryDestObj.id) : ''} />
                      <div className="mt-journey-hero__scrim" aria-hidden="true" />
                    </div>

                    <div className="mt-journey-hero__body">
                      <div className="mt-journey-hero__top">
                        <div>
                          <div className="mt-journey-dest-pills">
                            {trip.destinationIds.length > 0 ? (
                              trip.destinationIds.map((destId) => {
                                const isPrimary = trip.primaryDestinationId === destId;
                                return (
                                  <span
                                    key={destId}
                                    className={`mt-journey-dest-pill${
                                      isPrimary ? ' mt-journey-dest-pill--primary' : ''
                                    }`}
                                  >
                                    {isPrimary && <Star size={11} aria-hidden="true" />}
                                    <span>{getDestinationName(destId)}</span>
                                  </span>
                                );
                              })
                            ) : (
                              <span className="mt-journey-dest-pill">
                                <MapPin size={11} aria-hidden="true" />
                                <span>{tr('목적지 미정', 'Chưa chọn điểm đến')}</span>
                              </span>
                            )}
                          </div>
                          <h2 className="mt-journey-title">{trip.name}</h2>
                        </div>

                        <div className="mt-journey-actions">
                          <button
                            type="button"
                            className="mt-btn-glass"
                            onClick={() => setEditModalOpen(true)}
                          >
                            <Pencil size={13} aria-hidden="true" />
                            <span>{tr('편집', 'Chỉnh sửa')}</span>
                          </button>

                          <div ref={manageMenuRef} className="mt-manage-wrap">
                            <button
                              type="button"
                              className="mt-btn-glass mt-btn-icon"
                              aria-label={tr('여행 관리 메뉴', 'Quản lý chuyến đi')}
                              aria-expanded={manageMenuOpen}
                              onClick={() => setManageMenuOpen((v) => !v)}
                            >
                              <MoreHorizontal size={16} aria-hidden="true" />
                            </button>
                            {manageMenuOpen && (
                              <div className="mt-manage-menu" role="menu">
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setManageMenuOpen(false);
                                    setEditModalOpen(true);
                                  }}
                                >
                                  <Pencil size={14} aria-hidden="true" />
                                  <span>{tr('이름 · 일정 변경', 'Đổi tên & chỉnh sửa')}</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  className="mt-manage-menu__danger"
                                  onClick={() => {
                                    setManageMenuOpen(false);
                                    setDeleteModalOpen(true);
                                  }}
                                >
                                  <Trash2 size={14} aria-hidden="true" />
                                  <span>{tr('여행 삭제', 'Xóa chuyến đi')}</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-journey-meta-strip">
                        <span className="mt-journey-meta-item">
                          <Calendar size={14} aria-hidden="true" />
                          <span>
                            {trip.travelWindow?.startDate
                              ? trip.travelWindow.endDate
                                ? `${trip.travelWindow.startDate} → ${trip.travelWindow.endDate}`
                                : trip.travelWindow.startDate
                              : tr('일정 미정', 'Chưa chốt ngày đi')}
                          </span>
                        </span>
                        <span className="mt-journey-meta-item">
                          <Users size={14} aria-hidden="true" />
                          <span>
                            {trip.party?.adults
                              ? trip.party.childAges?.length > 0
                                ? tr(
                                    `성인 ${trip.party.adults}명 · 아동 ${trip.party.childAges.length}명`,
                                    `${trip.party.adults} người lớn · ${trip.party.childAges.length} trẻ em`
                                  )
                                : tr(`성인 ${trip.party.adults}명`, `${trip.party.adults} người lớn`)
                              : tr('인원 미정', 'Chưa chốt số khách')}
                          </span>
                        </span>
                      </div>
                    </div>
                  </section>

                  <aside className="mt-summary-col" aria-label={tr('예상 비용 요약', 'Tóm tắt chi phí')}>
                    <button
                      type="button"
                      className="mt-mobile-summary__toggle"
                      aria-expanded={mobileSummaryOpen}
                      aria-controls="mt-price-panel"
                      onClick={() => setMobileSummaryOpen((v) => !v)}
                    >
                      <div>
                        <span className="mt-mobile-summary__kicker">
                          {tr('예상 비용 요약', 'Chi phí dự kiến')} · {trip.items.length}{' '}
                          {tr('서비스', 'dịch vụ')}
                        </span>
                        <strong>
                          {totals.size > 0
                            ? [...totals]
                                .map(([c, a]) => formatMoney(a / (c === 'USD' ? 100 : 1), c, locale))
                                .join(' + ')
                            : tr('요금 상세 보기', 'Xem chi tiết chi phí')}
                        </strong>
                      </div>
                      <ChevronDown
                        size={18}
                        className={mobileSummaryOpen ? 'mt-rotated' : ''}
                        aria-hidden="true"
                      />
                    </button>
                    <div id="mt-price-panel" className={mobileSummaryOpen ? "mt-price-card mt-price-card--expanded" : "mt-price-card"}>
                      {priceSummary}
                    </div>
                  </aside>

                  {/* Undo Remove Banner */}
                  {removed?.tripId === trip.id && (
                    <div className="mt-undo-bar" role="status">
                      <span>{tr('서비스가 삭제되었습니다.', 'Đã xóa dịch vụ khỏi chuyến đi.')}</span>
                      <button
                        type="button"
                        className="mt-undo-btn"
                        onClick={async () => {
                          if (
                            await commit((envelope) =>
                              updateTrip(envelope, trip.id, (entry) => addItem(entry, removed.item))
                            )
                          ) {
                            setRemoved(null);
                          }
                        }}
                      >
                        <RotateCcw size={13} aria-hidden="true" />
                        <span>{tr('실행 취소', 'Hoàn tác')}</span>
                      </button>
                    </div>
                  )}

                  {/* 3. Destination-Grouped Horizontal Service Cards */}
                  <section className="mt-services-section" aria-label={tr('선택한 서비스', 'Dịch vụ đã chọn')}>
                    <div className="mt-section-head">
                      <h2 className="mt-section-title">
                        {tr('담은 서비스', 'Dịch vụ trong chuyến đi')}
                        <span className="mt-section-count">{trip.items.length}</span>
                      </h2>

                      <button
                        type="button"
                        className="mt-btn-outline mt-btn-sm"
                        aria-expanded={explorerOpen}
                        aria-controls={explorerOpen ? "mt-explorer" : undefined}
                        onClick={() => setExplorerOpen((v) => !v)}
                      >
                        <Plus size={14} aria-hidden="true" />
                        <span>
                          {explorerOpen
                            ? tr('탐색기 닫기', 'Đóng danh mục')
                            : tr('서비스 추가하기', 'Khám phá thêm dịch vụ')}
                        </span>
                      </button>
                    </div>

                    {/* Collapsible Inline Catalog Service Picker */}
                    {explorerOpen && (
                      <div id="mt-explorer" className="mt-explorer-drawer">
                        <div className="mt-explorer-head">
                          <h3>{tr('목적지별 서비스 추가', 'Thêm dịch vụ theo điểm đến')}</h3>
                          <button
                            type="button"
                            className="mt-icon-close"
                            aria-label={tr('닫기', 'Đóng')}
                            onClick={() => setExplorerOpen(false)}
                          >
                            <X size={16} />
                          </button>
                        </div>

                        <div className="mt-catalog-filters">
                          <label className="mt-field">
                            <span>{tr('목적지', 'Điểm đến')}</span>
                            <select
                              aria-label={tr('목적지', 'Điểm đến')}
                              value={destination}
                              onChange={(event) => {
                                setDestination(event.target.value);
                                setPage(1);
                              }}
                            >
                              {destinations.map((entry) => (
                                <option key={entry.id} value={entry.id}>
                                  {isKorean ? entry.nameKr : entry.nameVi}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="mt-field">
                            <span>{tr('서비스 유형', 'Danh mục')}</span>
                            <select
                              aria-label={tr('서비스 유형', 'Danh mục')}
                              value={category}
                              onChange={(event) => {
                                setCategory(event.target.value);
                                setPage(1);
                              }}
                            >
                              <option value="">{tr('모든 서비스', 'Tất cả danh mục')}</option>
                              {categories.data?.items?.map((entry) => (
                                <option key={entry.id} value={entry.id}>
                                  {entry.name[locale]}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        {products.loading && (
                          <div className="mt-catalog-state" role="status">
                            <RefreshCw size={15} className="mt-spin" aria-hidden="true" />
                            <span>{tr('불러오는 중…', 'Đang tải dịch vụ…')}</span>
                          </div>
                        )}

                        {products.error && (
                          <div className="mt-inline-alert" role="alert">
                            <AlertCircle size={15} aria-hidden="true" />
                            <span>{tr('서비스를 불러올 수 없습니다.', 'Không thể tải dịch vụ.')}</span>
                          </div>
                        )}

                        {!products.loading && !products.error && products.data?.items?.length === 0 && (
                          <p className="mt-catalog-empty">
                            {tr('선택한 조건에 공개된 서비스가 없습니다.', 'Chưa có dịch vụ phù hợp.')}
                          </p>
                        )}

                        {products.data?.items?.length > 0 && (
                          <div className="mt-catalog-list">
                            {products.data.items.map((product) => {
                              const isBlocked =
                                product.illustrative ||
                                !['open', 'inquiry'].includes(product.salesStatus);
                              const cover = mediaUrl(product.cover?.url);
                              const justAdded = addedFeedback === product.id;

                              return (
                                <div key={product.id} className="mt-catalog-row">
                                  <div className="mt-catalog-row__thumb">
                                    {cover ? (
                                      <img src={cover} alt={product.name[locale]} loading="lazy" />
                                    ) : (
                                      <Compass size={16} aria-hidden="true" />
                                    )}
                                  </div>
                                  <div className="mt-catalog-row__copy">
                                    <Link
                                      to={productDetailPath(product.slug)}
                                      className="mt-catalog-row__title"
                                    >
                                      {product.name[locale]}
                                      <ProductTierBadge tier={product.productTier} locale={locale}/>{product.productCode && <small style={{display:"block"}}>{product.productCode}</small>}
                                    </Link>
                                    <div className="mt-catalog-row__sub">
                                      <span>{getCategoryName(product.categoryId, product)}</span>
                                      {!isBlocked && <span>{marketSummary(product,locale).primaryText} {marketSummary(product,locale).basisText}</span>}
                                      {isBlocked && (
                                        <span className="mt-status-pill mt-status-pill--closed">
                                          {tr('판매 중단', 'Đang đóng bán')}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    className="mt-btn-navy mt-btn-sm"
                                    disabled={isBlocked}
                                    onClick={() => add(product)}
                                  >
                                    {justAdded ? (
                                      <>
                                        <Check size={14} aria-hidden="true" />
                                        <span>{tr('추가됨', 'Đã thêm')}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus size={14} aria-hidden="true" />
                                        <span>{tr('추가', 'Thêm')}</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {(page > 1 || products.data?.hasMore) && (
                          <div className="mt-pagination">
                            <button
                              type="button"
                              className="mt-btn-ghost mt-btn-sm"
                              disabled={page <= 1}
                              onClick={() => setPage(page - 1)}
                            >
                              <ChevronLeft size={14} />
                              <span>{tr('이전', 'Trước')}</span>
                            </button>
                            <span className="mt-pagination__num">{page}</span>
                            <button
                              type="button"
                              className="mt-btn-ghost mt-btn-sm"
                              disabled={!products.data?.hasMore}
                              onClick={() => setPage(page + 1)}
                            >
                              <span>{tr('다음', 'Tiếp')}</span>
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {groupedServices.length === 0 ? (
                      <div className="mt-empty-services">
                        <p>
                          {tr(
                            '아직 담은 서비스가 없습니다. 원하는 투어·숙소·차량을 추가하거나, 서비스 없이 바로 맞춤 상담을 요청하실 수 있습니다.',
                            'Chưa có dịch vụ nào trong chuyến đi. Thêm dịch vụ vào chuyến đi hoặc gửi yêu cầu tư vấn chung.'
                          )}
                        </p>
                        <div className="mt-empty-services__actions">
                          <button
                            type="button"
                            className="mt-btn-navy mt-btn-sm"
                            onClick={() => setExplorerOpen(true)}
                          >
                            <Plus size={14} aria-hidden="true" />
                            <span>{tr('서비스 둘러보기', 'Khám phá thêm dịch vụ')}</span>
                          </button>
                          {marketplaceEnabled && (
                            <Link to={marketplacePath} className="mt-btn-ghost mt-btn-sm">
                              <span>{tr('전체 마켓플레이스', 'Mở Marketplace')}</span>
                              <ArrowUpRight size={14} aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-dest-groups">
                        {groupedServices.map(({ destId, items }) => (
                          <div key={destId} className="mt-dest-group">
                            <div className="mt-dest-group__head">
                              <span className="mt-dest-group__name">
                                <MapPin size={14} aria-hidden="true" />
                                <span>{getDestinationName(destId)}</span>
                              </span>
                              <span className="mt-dest-group__count">
                                {items.length} {tr('개 서비스', 'dịch vụ')}
                              </span>
                            </div>

                            <div className="mt-card-stack">
                              {items.map((item) => {
                                const check = checks[item.id];
                                const isChecking = check?.trip !== trip || check?.refresh !== refresh || check?.targetCurrency !== targetCurrency;
                                const isChanged = !isChecking && check?.changed;
                                const state = !isChecking ? check?.result?.state : 'PENDING';
                                const cover = mediaUrl(
                                  item.displaySnapshot?.coverUrl || check?.result?.coverUrl
                                );
                                const canAdjustQty = supportsQuantityMerge(item);
                                const isMenuOpen = openCardMenuId === item.id;

                                return (
                                  <article key={item.id} className="mt-hcard">
                                    <div className="mt-hcard__media">
                                      {cover ? (
                                        <img
                                          src={cover}
                                          alt=""
                                          loading="lazy"
                                        />
                                      ) : (
                                        <span className="mt-hcard__media-fallback" aria-hidden="true">
                                          <Compass size={20} strokeWidth={1.5} />
                                        </span>
                                      )}
                                    </div>

                                    <div className="mt-hcard__body">
                                      <div className="mt-hcard__badges">
                                        <span className="mt-cat-pill">
                                          {getCategoryName(item.categoryId, item)}
                                        </span>
                                      </div>

                                      <h3 className="mt-hcard__title">
                                        {item.displaySnapshot?.slug ? (
                                          <Link to={productDetailPath(item.displaySnapshot.slug)}>
                                            {item.displaySnapshot?.name?.[locale]}
                                          </Link>
                                        ) : (
                                          item.displaySnapshot?.name?.[locale]
                                        )}
                                      </h3>

                                      <ProductTierBadge tier={check?.result?check.result.productTier:item.displaySnapshot?.productTier} locale={locale}/>
            {(check?.result?.productCode || item.displaySnapshot?.productCode) &&
                                        <small>{check?.result?.productCode || item.displaySnapshot.productCode}</small>}
                                      <p className="mt-hcard__config-summary">
                                        {check?.result?.stay && [check.result.stay[locale],check.result.occasion[locale],...(check.result.breakdown?.upgrades.map(u=>u.title[locale])||[]),''].join(' · ')}
                                        {check?.result?.packageTitle && check.result.packageTitle[locale]+' · '}
                                        {summarizeItemConfig(item, tr)}
                                      </p>
                                    </div>

                                    <div className="mt-hcard__side">
                                      <div className="mt-hcard__price">
                                        {!isChecking && !isChanged && state === 'VALID' ? (
                                          <strong>
                                            {formatLine(item,check.result.money,locale)}
                                          </strong>
                                        ) : isChecking ? (
                                          <span className="mt-status-pill mt-status-pill--pending">{tr("확인 중…", "Đang kiểm tra…")}</span>
                                        ) : isChanged ? (
                                          <span className="mt-status-pill mt-status-pill--drift">{tr("요금 변동", "Giá đã thay đổi")}</span>
                                        ) : state === "QUOTE_REQUIRED" ? (
                                          <span className="mt-status-pill mt-status-pill--quote">{quoteLabel(item,check.result)}</span>
                                        ) : (
                                          <span className="mt-status-pill mt-status-pill--closed">{getUnavailableLabel(state)}</span>
                                        )}
                                      </div>

                                      <div className="mt-hcard__actions">
                                        {item.configuration?.tierCounts&&check?.result?.dailyEstimate&&['VALID','QUOTE_REQUIRED'].includes(state)&&<button type="button" className="mt-btn-outline" onClick={()=>{
                                          const estimate=check.result.dailyEstimate;
                                          setDailyInquiry({product:{id:item.productId,slug:item.displaySnapshot.slug,name:item.displaySnapshot.name},daily:{
                                            summary:[item.displaySnapshot.name[locale],summarizeItemConfig(item,tr),item.configuration.notes].filter(Boolean).join('\n'),
                                            trip:{tripId:trip.id,destinationIds:[item.destinationId],requestKind:'SERVICES',items:[{
                                              itemId:item.id,productId:item.productId,categoryId:item.categoryId,destinationId:item.destinationId,configuration:{...item.configuration,currency:estimate.currency,estimateToken:estimate.token},quantity:1,observedProductRevision:item.observedProductRevision,
                                              estimate:estimate.total==null?null:{amount:estimate.total,currency:estimate.currency,pricingRevision:estimate.pricingRevision,rateRevision:estimate.rateRevision}
                                            }]}
                                          }});
                                        }}>{tr('투어 상담','Tư vấn tour')}</button>}
                                        {canAdjustQty && (
                                          <div
                                            className="mt-qty-stepper"
                                            aria-label={tr('수량 조절', 'Điều chỉnh số lượng')}
                                          >
                                            <button
                                              type="button"
                                              disabled={(item.quantity || 1) <= 1}
                                              aria-label={tr('수량 감소', 'Giảm số lượng')}
                                              onClick={() => handleAdjustQuantity(item, -1)}
                                            >
                                              −
                                            </button>
                                            <span>{item.quantity || 1}</span>
                                            <button
                                              type="button"
                                              disabled={(item.quantity || 1) >= 999}
                                              aria-label={tr('수량 증가', 'Tăng số lượng')}
                                              onClick={() => handleAdjustQuantity(item, 1)}
                                            >
                                              +
                                            </button>
                                          </div>
                                        )}

                                        <button
                                          type="button"
                                          className="mt-btn-config-cta"
                                          onClick={() => setConfigModalItemId(item.id)}
                                        >
                                          <SlidersHorizontal size={12} aria-hidden="true" />
                                          <span>{tr('설정', 'Cấu hình')}</span>
                                        </button>

                                        <div className="mt-card-menu-wrap">
                                          <button
                                            type="button"
                                            className="mt-btn-card-more"
                                            aria-label={tr('추가 작업', 'Thao tác khác')}
                                            aria-expanded={isMenuOpen}
                                            onClick={() =>
                                              setOpenCardMenuId(isMenuOpen ? null : item.id)
                                            }
                                          >
                                            <MoreHorizontal size={15} aria-hidden="true" />
                                          </button>
                                          {isMenuOpen && (
                                            <div className="mt-card-menu" role="menu">
                                              {item.displaySnapshot?.slug && (
                                                <Link
                                                  to={productDetailPath(item.displaySnapshot.slug)}
                                                  role="menuitem"
                                                  onClick={() => setOpenCardMenuId(null)}
                                                >
                                                  <ArrowUpRight size={14} aria-hidden="true" />
                                                  <span>{tr('상품 상세 보기', 'Xem chi tiết')}</span>
                                                </Link>
                                              )}
                                              <button
                                                type="button"
                                                role="menuitem"
                                                className="mt-manage-menu__danger"
                                                onClick={async () => {
                                                  setOpenCardMenuId(null);
                                                  const deleted = await commit((envelope) =>
                                                    updateTrip(envelope, trip.id, (entry) => ({
                                                      ...entry,
                                                      items: entry.items.filter(
                                                        (existing) => existing.id !== item.id
                                                      ),
                                                    }))
                                                  );
                                                  if (deleted) setRemoved({ tripId: trip.id, item });
                                                }}
                                              >
                                                <Trash2 size={14} aria-hidden="true" />
                                                <span>{tr('서비스 삭제', 'Xóa dịch vụ')}</span>
                                              </button>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </article>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Legacy Saved Tours Import (only when available) */}
                    {unimportedLegacy.length > 0 && (
                      <div className="mt-import-strip">
                        <span>{tr('이전에 저장한 프라이빗 투어가 있습니다:', 'Bạn có Tour riêng đã lưu trước đó:')}</span>
                        <div className="mt-import-list">
                          {unimportedLegacy.map((saved) => (
                            <button
                              key={saved.productId}
                              type="button"
                              className="mt-btn-outline mt-btn-sm"
                              onClick={() => add({ id: saved.productId, slug: saved.slug }, saved)}
                            >
                              <Plus size={13} aria-hidden="true" />
                              <span>{saved.name[locale]}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </section>
                </div>


              </div>
            </>
          )}
        </div>
      </main>

      {/* Edit Journey Modal (Rename, Travel Dates, Guests, Multi-Destination Manager) */}
      {trip && editModalOpen && (
        <TripDialog labelledBy="mt-edit-journey-title" lang={locale} feedback={error ? changeError : null} onClose={() => setEditModalOpen(false)}>
          <div className="mt-modal">
            <div className="mt-modal__head">
              <h3 id="mt-edit-journey-title">
                {tr('여행 정보 편집', 'Chỉnh sửa thông tin chuyến đi')}
              </h3>
              <button
                type="button"
                className="mt-icon-close"
                aria-label={tr('닫기', 'Đóng')}
                onClick={() => setEditModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form
              className="mt-modal__body"
              onSubmit={async (event) => {
                event.preventDefault();
                const fields = new FormData(event.currentTarget);
                const name = fields.get('name')?.toString().trim();
                const startDate = fields.get('startDate') || null;
                const endDate = fields.get('endDate') || null;
                const adults = Number(fields.get('partyAdults'));
                const childAges = String(fields.get('partyAges') || '')
                  .split(',')
                  .filter(Boolean)
                  .map(Number);

                if (
                  !name ||
                  (!startDate && endDate) ||
                  (startDate && endDate && startDate > endDate) ||
                  childAges.some((age) => !Number.isInteger(age) || age < 0 || age > 17) ||
                  (!adults && childAges.length)
                ) {
                  setError(true);
                  return;
                }

                const ok = await commit((envelope) =>
                  updateTrip(envelope, trip.id, (entry) => ({
                    ...entry,
                    name,
                    travelWindow: startDate ? { startDate, endDate } : null,
                    party: adults ? { adults, childAges } : null,
                  }))
                );
                if (ok) setEditModalOpen(false);
              }}
            >
              <label className="mt-field">
                <span>{tr('여행 이름 *', 'Tên chuyến đi *')}</span>
                <input name="name" defaultValue={trip.name} maxLength={80} required />
              </label>

              <div className="mt-config-grid">
                <label className="mt-field">
                  <span>{tr('출발일', 'Ngày đi')}</span>
                  <input type="date" name="startDate" defaultValue={trip.travelWindow?.startDate ?? ''} />
                </label>
                <label className="mt-field">
                  <span>{tr('귀국일', 'Ngày về')}</span>
                  <input type="date" name="endDate" defaultValue={trip.travelWindow?.endDate ?? ''} />
                </label>
                <label className="mt-field">
                  <span>{tr('성인', 'Người lớn')}</span>
                  <input
                    type="number"
                    name="partyAdults"
                    min="1"
                    max="999"
                    defaultValue={trip.party?.adults ?? ''}
                    placeholder="2"
                  />
                </label>
                <label className="mt-field">
                  <span>{tr('아동 나이', 'Tuổi trẻ em')}</span>
                  <input
                    name="partyAges"
                    pattern="[0-9]{1,2}(,[0-9]{1,2})*"
                    placeholder="5,8"
                    defaultValue={trip.party?.childAges?.join(',') ?? ''}
                  />
                </label>
              </div>

              {/* Multi-destination manager inside modal */}
              <div className="mt-modal-dests">
                <span className="mt-field-label">
                  <MapPin size={13} aria-hidden="true" />
                  <span>{tr('목적지 관리 (클릭하여 주 목적지 지정)', 'Điểm đến trong chuyến (nhấn để đặt điểm chính)')}</span>
                </span>
                <div className="mt-dest-chips">
                  {trip.destinationIds.map((destId) => {
                    const isPrimary = trip.primaryDestinationId === destId;
                    const hasItems = trip.items.some((item) => item.destinationId === destId);
                    return (
                      <div
                        key={destId}
                        className={`mt-dest-chip${isPrimary ? ' mt-dest-chip--primary' : ''}`}
                      >
                        <button
                          type="button"
                          className="mt-dest-chip__main"
                          onClick={() =>
                            commit((envelope) =>
                              updateTrip(envelope, trip.id, (entry) => ({
                                ...entry,
                                primaryDestinationId: destId,
                              }))
                            )
                          }
                        >
                          {isPrimary && <Star size={11} aria-hidden="true" />}
                          <span>{getDestinationName(destId)}</span>
                        </button>
                        <button
                          type="button"
                          className="mt-dest-chip__remove"
                          disabled={hasItems}
                          aria-label={tr('목적지 제거', 'Bỏ điểm đến')}
                          onClick={() =>
                            commit((envelope) =>
                              updateTrip(envelope, trip.id, (entry) => {
                                if (entry.items.some((item) => item.destinationId === destId)) {
                                  return entry;
                                }
                                const destinationIds = entry.destinationIds.filter((id) => id !== destId);
                                return {
                                  ...entry,
                                  destinationIds,
                                  primaryDestinationId:
                                    entry.primaryDestinationId === destId
                                      ? destinationIds[0] ?? null
                                      : entry.primaryDestinationId,
                                };
                              })
                            )
                          }
                        >
                          <X size={11} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-modal-add-dest">
                  <select
                    aria-label={tr('추가할 목적지', 'Thêm điểm đến')}
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {isKorean ? d.nameKr : d.nameVi}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="mt-btn-outline mt-btn-sm"
                    disabled={trip.destinationIds.includes(destination)}
                    onClick={() =>
                      commit((envelope) =>
                        updateTrip(envelope, trip.id, (entry) =>
                          entry.destinationIds.includes(destination)
                            ? entry
                            : {
                                ...entry,
                                destinationIds: [...entry.destinationIds, destination],
                                primaryDestinationId: entry.primaryDestinationId ?? destination,
                              }
                        )
                      )
                    }
                  >
                    <Plus size={13} aria-hidden="true" />
                    <span>{tr('목적지 추가', 'Thêm điểm đến')}</span>
                  </button>
                </div>
              </div>

              <div className="mt-modal-actions">
                <button type="button" className="mt-btn-ghost" onClick={() => setEditModalOpen(false)}>
                  {tr('취소', 'Hủy')}
                </button>
                <button type="submit" className="mt-btn-navy">
                  <Check size={14} aria-hidden="true" />
                  <span>{tr('변경 저장', 'Lưu thay đổi')}</span>
                </button>
              </div>
            </form>
          </div>
        </TripDialog>
      )}

      {/* Service Configuration Modal (10 Categories) */}
      {trip && configModalItem && (
        <TripDialog labelledBy="mt-config-modal-title" lang={locale} feedback={error ? changeError : null} onClose={() => setConfigModalItemId(null)}>
          <div className="mt-modal">
            <div className="mt-modal__head">
              <div>
                <span className="mt-cat-pill">{getCategoryName(configModalItem.categoryId)}</span>
                <h3 id="mt-config-modal-title">{configModalItem.displaySnapshot?.name?.[locale]}</h3>
              </div>
              <button
                type="button"
                className="mt-icon-close"
                aria-label={tr('닫기', 'Đóng')}
                onClick={() => setConfigModalItemId(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-modal__body">
              <ConfigurationForm
                key={configModalItem.updatedAt}
                item={configModalItem}
                tr={tr}
                onClose={() => setConfigModalItemId(null)}
                save={(configuration, quantity) =>
                  commit((envelope) =>
                    updateTrip(envelope, trip.id, (entry) => {
                      const latest = entry.items.find(
                        (existing) => existing.id === configModalItem.id
                      );
                      if (!latest || latest.updatedAt !== configModalItem.updatedAt) {
                        throw new Error('Selection changed in another tab');
                      }
                      const updated = editItem(entry, {
                        ...latest,
                        configuration,
                        quantity,
                        observedProductRevision:
                          (checks[configModalItem.id]?.trip === trip &&
                            checks[configModalItem.id]?.result?.revision) ||
                          latest.observedProductRevision,
                        updatedAt: new Date().toISOString(),
                      });
                      if (updated === entry) {
                        throw new Error('Selection already exists');
                      }
                      return updated;
                    })
                  )
                }
              />
            </div>
          </div>
        </TripDialog>
      )}

      {/* Confirm Delete Trip Modal */}
      {trip && deleteModalOpen && (
        <TripDialog labelledBy="mt-delete-modal-title" lang={locale} feedback={error ? changeError : null} onClose={() => setDeleteModalOpen(false)}>
          <div className="mt-modal mt-modal--sm">
            <div className="mt-modal__head">
              <h3 id="mt-delete-modal-title">{tr('여행을 삭제할까요?', 'Xóa chuyến đi này?')}</h3>
              <button
                type="button"
                className="mt-icon-close"
                aria-label={tr('닫기', 'Đóng')}
                onClick={() => setDeleteModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-modal__body">
              <p className="mt-delete-desc">
                {tr(
                  `"${trip.name}" 여행과 담긴 ${trip.items.length}개 서비스가 브라우저에서 삭제됩니다.`,
                  `Chuyến đi "${trip.name}" cùng ${trip.items.length} dịch vụ đã chọn sẽ bị xóa khỏi trình duyệt.`
                )}
              </p>
              <div className="mt-modal-actions">
                <button
                  type="button"
                  className="mt-btn-ghost"
                  onClick={() => setDeleteModalOpen(false)}
                >
                  {tr('취소', 'Hủy')}
                </button>
                <button
                  type="button"
                  className="mt-btn-danger"
                  onClick={async () => {
                    await commit((envelope) => ({
                      ...envelope,
                      activeTripId:
                        envelope.trips.find((entry) => entry.id !== trip.id)?.id ?? null,
                      trips: envelope.trips.filter((entry) => entry.id !== trip.id),
                    }));
                    setDeleteModalOpen(false);
                  }}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>{tr('삭제 확인', 'Xác nhận xóa')}</span>
                </button>
              </div>
            </div>
          </div>
        </TripDialog>
      )}

      {toastMessage && (
        <div className="mt-toast" role="status" aria-live="polite">
          <Check size={14} aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
      {dailyInquiry&&<StayQuote product={dailyInquiry.product} daily={dailyInquiry.daily} locale={locale} onDismiss={()=>setDailyInquiry(null)}/>}

    </>
  );
}
