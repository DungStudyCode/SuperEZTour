import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { catalogPaths, useCatalog } from '../../pages/Marketplace/catalogClient';
import { destinations } from '../../pages/Marketplace/marketplaceData';
import { readPrivateTours } from '../destinations/context/TripBuilderContext';
import { checkProduct, createItem, refreshItem } from './catalog';
import { addItem, loadTrips, newTrip, storeTrips, updateTrip } from './store';
import './myTrip.css';

const configurationFields = {
  'private-tours': ['departureDate', 'adults', 'childAges'],
  accommodation: ['checkIn', 'checkOut', 'roomCount'],
  'private-transport': ['serviceDate', 'pickupTime', 'passengers', 'luggageCount', 'vehicleCount'],
  golf: ['serviceDate', 'teeTime', 'players', 'holes'],
  'attraction-tickets': ['serviceDate'],
  experiences: ['serviceDate', 'adults', 'childAges'],
  dining: ['serviceDate', 'seatingTime', 'guests'],
  cruises: ['departureDate', 'cabinCount'],
  'spa-wellness': ['serviceDate', 'startTime', 'durationMinutes', 'guests'],
  'local-guides': ['serviceDate', 'startTime', 'durationMinutes', 'groupSize'],
};

const labels = {
  departureDate: ['출발일', 'Ngày khởi hành'], serviceDate: ['이용일', 'Ngày sử dụng'],
  checkIn: ['체크인', 'Nhận phòng'], checkOut: ['체크아웃', 'Trả phòng'],
  adults: ['성인', 'Người lớn'], childAges: ['아동 나이', 'Tuổi trẻ em'],
  roomCount: ['객실 수', 'Số phòng'], pickupTime: ['픽업 시간', 'Giờ đón'],
  passengers: ['승객 수', 'Số hành khách'], luggageCount: ['수하물 수', 'Số kiện hành lý'],
  vehicleCount: ['차량 수', 'Số xe'], teeTime: ['티타임', 'Giờ phát bóng'],
  players: ['플레이어 수', 'Số người chơi'], holes: ['홀 수', 'Số hố'],
  seatingTime: ['예약 시간', 'Giờ dùng bữa'], guests: ['인원', 'Số khách'],
  cabinCount: ['객실 수', 'Số cabin'], startTime: ['시작 시간', 'Giờ bắt đầu'],
  durationMinutes: ['소요 시간 (분)', 'Thời lượng (phút)'], groupSize: ['인원', 'Số người'],
};

function Configuration({ item, save, tr }) {
  return <form onSubmit={event => {
    event.preventDefault();
    const configuration = { ...item.configuration };
    for (const field of configurationFields[item.categoryId] ?? []) {
      const value = new FormData(event.currentTarget).get(field);
      configuration[field] = field === 'childAges' ? value ? value.split(',').map(Number) : []
        : /Date|Time|checkIn|checkOut/.test(field) ? value || null : value ? Number(value) : null;
    }
    save(configuration);
  }}>
    {(configurationFields[item.categoryId] ?? []).map(field => <label key={field}>
      {tr(...labels[field])}
      <input name={field} type={/Date|checkIn|checkOut/.test(field) ? 'date' : /Time/.test(field) ? 'time' : field === 'childAges' ? 'text' : 'number'}
        min={field === 'luggageCount' ? 0 : 1} step="1" pattern={field === 'childAges' ? '[0-9]{1,2}(,[0-9]{1,2})*' : undefined}
        defaultValue={item.configuration[field] ?? ''} />
    </label>)}
    <button>{tr('저장', 'Lưu cấu hình')}</button>
  </form>;
}

export default function MyTrip() {
  const { isKorean } = useLanguage();
  const tr = (ko, vi) => isKorean ? ko : vi;
  const locale = isKorean ? 'ko' : 'vi';
  const [data, setData] = useState(() => { try { return loadTrips(); } catch { return null; } });
  const [error, setError] = useState(false);
  const [destination, setDestination] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [checks, setChecks] = useState({});
  const [refresh, setRefresh] = useState(0);
  const [legacy, setLegacy] = useState(readPrivateTours);
  const trip = data?.trips.find(entry => entry.id === data.activeTripId);
  const categories = useCatalog(catalogPaths.categories);
  const products = useCatalog(destination ? catalogPaths.products({ destination, ...(category && { category }), page }) : null);

  useEffect(() => {
    function reload() { try { setData(loadTrips()); } catch { setError(true); } }
    window.addEventListener('storage', reload);
    return () => window.removeEventListener('storage', reload);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    if (!trip) return () => controller.abort();
    Promise.all(trip.items.map(async item => [item.id, await refreshItem(item, controller.signal)]))
      .then(results => {
        if (controller.signal.aborted) return;
        setChecks(previous => Object.fromEntries(results.map(([id, result]) => {
          const old = previous[id]?.result;
          const changed = old?.money && result.money && (previous[id]?.changed
            || old.pricingRevision !== result.pricingRevision || old.money.amount !== result.money.amount
            || old.money.currency !== result.money.currency);
          return [id, { result, changed, trip, refresh }];
        })));
      }).catch(() => {});
    return () => controller.abort();
  }, [trip, refresh]);

  function commit(update) {
    try { setData(storeTrips(update)); setError(false); } catch { setError(true); }
  }

  async function add(product, saved) {
    if (!trip || !destination) return;
    try {
      const verified = await checkProduct(product.slug, product.id, destination);
      const item = createItem(verified, destination, saved && {
        kind: 'private-tours', ...saved.selection, largeGroup: Boolean(saved.largeGroup),
      });
      const marker = saved && JSON.stringify([saved.productId, saved.selection, saved.largeGroup]);
      commit(envelope => {
        if (!envelope.trips.some(entry => entry.id === trip.id) || marker && envelope.legacyImport.importedKeys.includes(marker)) return envelope;
        const updated = updateTrip(envelope, trip.id, entry => addItem(entry, item));
        return marker ? { ...updated, legacyImport: { state: 'reviewed',
          importedKeys: [...envelope.legacyImport.importedKeys, marker] } } : updated;
      });
      setLegacy(readPrivateTours());
    } catch { setError(true); }
  }

  const totals = new Map();
  for (const item of trip?.items ?? []) {
    const check = checks[item.id];
    if (check?.trip !== trip || check.refresh !== refresh || check.changed || check.result.state !== 'VALID') continue;
    const { currency, amount } = check.result.money;
    totals.set(currency, (totals.get(currency) ?? 0) + amount);
  }
  return <main className="my-trip">
    <Link to="/">{tr('홈', 'Trang chủ')}</Link>
    <h1>{tr('내 여행', 'Chuyến đi của tôi')}</h1>
    {(!data || error) && <p role="alert">{tr('변경을 완료하지 못했습니다.', 'Không thể hoàn tất thay đổi.')}</p>}
    {data && <>
      <button onClick={() => commit(envelope => {
        const entry = newTrip(tr('새 여행', 'Chuyến đi mới'));
        return { ...envelope, activeTripId: entry.id, trips: [...envelope.trips, entry] };
      })}>{tr('여행 만들기', 'Tạo chuyến đi')}</button>
      <select aria-label={tr('여행 선택', 'Chọn chuyến đi')} value={trip?.id ?? ''} onChange={event => {
        const activeTripId = event.target.value;
        commit(envelope => ({ ...envelope, activeTripId }));
      }}>
        {!trip && <option value="">{tr('저장된 여행 없음', 'Chưa có chuyến đi')}</option>}
        {data.trips.map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
      </select>
    </>}
    {trip && <div className="my-trip-layout">
      <section aria-label={tr('서비스', 'Dịch vụ')}>
        <form key={trip.id} onSubmit={event => {
          event.preventDefault();
          const name = new FormData(event.currentTarget).get('name').trim();
          if (name) commit(envelope => updateTrip(envelope, trip.id, entry => ({ ...entry, name })));
        }}>
          <input name="name" defaultValue={trip.name} maxLength={80} required aria-label={tr('여행 이름', 'Tên chuyến đi')} />
          <button>{tr('이름 저장', 'Lưu tên')}</button>
          <button type="button" onClick={() => commit(envelope => ({ ...envelope,
            activeTripId: envelope.trips.find(entry => entry.id !== trip.id)?.id ?? null,
            trips: envelope.trips.filter(entry => entry.id !== trip.id),
          }))}>{tr('여행 삭제', 'Xóa chuyến đi')}</button>
        </form>
        <h2>{tr('서비스 추가', 'Thêm dịch vụ')}</h2>
        <select aria-label={tr('목적지', 'Điểm đến')} value={destination} onChange={event => { setDestination(event.target.value); setPage(1); }}>
          <option value="">{tr('목적지 선택', 'Chọn điểm đến')}</option>
          {destinations.map(entry => <option key={entry.id} value={entry.id}>{isKorean ? entry.nameKr : entry.nameVi}</option>)}
        </select>
        {destination && !trip.destinationIds.includes(destination) && <button onClick={() => commit(envelope =>
          updateTrip(envelope, trip.id, entry => entry.destinationIds.includes(destination) ? entry : ({ ...entry,
            destinationIds: [...entry.destinationIds, destination], primaryDestinationId: entry.primaryDestinationId ?? destination,
          })))}>{tr('목적지 추가', 'Thêm điểm đến vào chuyến')}</button>}
        {trip.destinationIds.length > 0 && <label>{tr('주 목적지', 'Điểm đến chính')}{' '}
          <select value={trip.primaryDestinationId ?? ''} onChange={event => {
            const primaryDestinationId = event.target.value;
            commit(envelope => updateTrip(envelope, trip.id, entry => entry.destinationIds.includes(primaryDestinationId)
              ? { ...entry, primaryDestinationId } : entry));
          }}>
            {destinations.filter(entry => trip.destinationIds.includes(entry.id)).map(entry =>
              <option key={entry.id} value={entry.id}>{isKorean ? entry.nameKr : entry.nameVi}</option>)}
          </select>
        </label>}
        <select aria-label={tr('서비스 유형', 'Loại dịch vụ')} value={category} onChange={event => { setCategory(event.target.value); setPage(1); }}>
          <option value="">{tr('모든 서비스', 'Tất cả dịch vụ')}</option>
          {categories.data?.items.map(entry => <option key={entry.id} value={entry.id}>{entry.name[locale]}</option>)}
        </select>
        {products.loading && <p role="status">{tr('불러오는 중…', 'Đang tải…')}</p>}
        {products.error && <p role="alert">{tr('서비스를 불러올 수 없습니다.', 'Không tải được dịch vụ.')}</p>}
        {products.data?.items.length === 0 && <p>{tr('서비스가 없습니다.', 'Chưa có dịch vụ phù hợp.')}</p>}
        <ul>{products.data?.items.map(product => <li key={product.id}>{product.name[locale]}{' '}
          <button disabled={product.illustrative || !['open', 'inquiry'].includes(product.salesStatus)}
            onClick={() => add(product)}>{tr('추가', 'Thêm')}</button>
        </li>)}</ul>
        {page > 1 && <button onClick={() => setPage(page - 1)}>{tr('이전', 'Trước')}</button>}
        {products.data?.hasMore && <button onClick={() => setPage(page + 1)}>{tr('다음', 'Tiếp')}</button>}
        <h2>{tr('선택한 서비스', 'Dịch vụ đã chọn')}</h2>
        {trip.items.map(item => <article key={item.id}>
          <h3>{item.displaySnapshot.name[locale]}</h3>
          <Configuration key={item.updatedAt} item={item} tr={tr} save={configuration => commit(envelope =>
            updateTrip(envelope, trip.id, entry => ({ ...entry, items: entry.items.map(existing =>
              existing.id === item.id ? { ...existing, configuration, updatedAt: new Date().toISOString() } : existing) })))} />
          <button onClick={() => commit(envelope => updateTrip(envelope, trip.id, entry => ({ ...entry,
            items: entry.items.filter(existing => existing.id !== item.id),
          })))}>{tr('삭제', 'Xóa dịch vụ')}</button>
        </article>)}
        {legacy.length > 0 && <section>
          <h2>{tr('저장한 투어', 'Tour đã lưu')}</h2>
          {legacy.filter(saved => !data.legacyImport.importedKeys.includes(JSON.stringify([saved.productId, saved.selection, saved.largeGroup])))
            .map(saved => <button key={saved.productId} disabled={!destination} onClick={() => add({ id: saved.productId, slug: saved.slug }, saved)}>
              {tr('가져오기', 'Nhập')} {saved.name[locale]}
            </button>)}
        </section>}
      </section>
      <aside>
        <h2>{tr('예상 비용', 'Chi phí dự kiến')}</h2>
        <button onClick={() => setRefresh(value => value + 1)}>{tr('다시 확인', 'Kiểm tra lại')}</button>
        {[...totals].map(([currency, amount]) => <p key={currency}>{new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount)}</p>)}
        {!totals.size && <p>{tr('확인된 요금이 없습니다.', 'Chưa có giá đã xác nhận.')}</p>}
        {trip.items.map(item => {
          const check = checks[item.id];
          if (check?.trip !== trip || check.refresh !== refresh) return <p key={item.id}>{item.displaySnapshot.name[locale]} · {tr('확인 중', 'Đang kiểm tra')}</p>;
          if (check.changed) return <p key={item.id}>{item.displaySnapshot.name[locale]}{' '}
            <button onClick={() => setChecks(previous => ({ ...previous, [item.id]: { ...check, changed: false } }))}>
              {tr('변경된 요금 확인', 'Xác nhận giá mới')} · {new Intl.NumberFormat(locale, { style: 'currency',
                currency: check.result.money.currency }).format(check.result.money.amount)}
            </button>
          </p>;
          if (check.result.state === 'VALID') return null;
          return <p key={item.id}>{item.displaySnapshot.name[locale]} · {check.result.state === 'QUOTE_REQUIRED'
            ? tr('견적 필요', 'Cần báo giá') : tr('선택을 확인해 주세요', 'Cần kiểm tra lựa chọn')}</p>;
        })}
      </aside>
    </div>}
  </main>;
}
