import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {formattedMoney} from '../../displayCurrency.js';
import { marketSummary } from '../../../../pages/Marketplace/marketplaceData.js';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronDown, Minus, Plus, Users } from 'lucide-react';
import SignatureDatePicker from './SignatureDatePicker';
import { usePublicTourPricing } from './usePublicTourPricing';
import { useConsultation } from '../../../../context/ConsultationContext';
import { readPrivateTours } from '../../../destinations/context/TripBuilderContext';
import { checkProduct, createItem } from '../../../my-trip/catalog';
import { saveItemToActiveTrip } from '../../../my-trip/store';
import { privateTourConsultation } from './privateTourConsultation';
import './PrivateTourPricingPanel.css';

const ages = Array.from({ length: 18 }, (_, age) => age);
const money = formattedMoney;
const insideDates = (option, date) => (!option.dateFrom && !option.dateTo) || Boolean(date
  && (!option.dateFrom || date >= option.dateFrom)
  && (!option.dateTo || date <= option.dateTo));
const surchargeAvailable = (option, date) => insideDates(option, date) && (
  option.kind === 'addon' || Boolean(date && (option.kind !== 'weekend'
    || [0, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay())))
);
// Match the estimate endpoint's input bounds when the tour omits a guest limit.
const limits = config => ({
  min: Math.max(config.minGuests ?? 1, 1),
  max: Math.min(config.maxGuests ?? 1000, 1000),
});
const defaultAdults = ({ min, max }) => Math.min(max, Math.max(min, 4));
const childAgeAllowed = (config, age) => config.mode === 'quote-only'
  || config.childRules.some(rule => age >= rule.ageFrom && age <= rule.ageTo);

function GuestStepper({ label, value, decrease, increase, minusDisabled, plusDisabled, tr }) {
  return <div className="pa3-traveler-row">
    <span>{label}</span>
    <div className="pa3-stepper">
      <button className="pa3-step-btn" type="button" aria-label={tr(label + ' 줄이기', 'Giảm ' + label)}
        onClick={decrease} disabled={minusDisabled}><Minus size={16} /></button>
      <output aria-label={label}>{value}</output>
      <button className="pa3-step-btn" type="button" aria-label={tr(label + ' 늘리기', 'Tăng ' + label)}
        onClick={increase} disabled={plusDisabled}><Plus size={16} /></button>
    </div>
  </div>;
}

function PriceBreakdown({ config, result, tr, locale, format }) {
  const breakdown = result.breakdown;
  const season = config.seasons.find(item => item.id === breakdown.matchedSeasonId);
  const rows = [
    ['base', tr('기본 요금', 'Giá cơ sở'), breakdown.baseTotal, true],
    ['children', tr('아동 요금', 'Giá trẻ em'), breakdown.childrenTotal, breakdown.childrenTotal !== 0],
    ['package', tr('패키지 조정', 'Điều chỉnh theo gói'), breakdown.packageAdjustment, Boolean(result.packageId)],
    ['season', season?.name[locale] || tr('시즌 요금', 'Giá theo mùa'), breakdown.seasonAdjustment, Boolean(season)],
    ...breakdown.surchargeLines.map(({ id, amount }) => [
      id, config.surcharges.find(option => option.id === id)?.name[locale] || tr('추가 요금', 'Phụ thu'), amount, true,
    ]),
  ];
  return <dl className="tour-pricing-breakdown">
    {rows.filter(([, , amount, visible]) => visible && amount !== null).map(([id, name, amount]) =>
      <div key={id}><dt>{name}</dt><dd>{amount === 0 ? tr('포함', 'Đã bao gồm') : format(amount)}</dd></div>)}</dl>;
}

export default function PrivateTourPricingPanel({ product, locale, tr, onPricingConditions }) {
  const [query] = useSearchParams();
  const { openNewConsultation } = useConsultation();
  const [saved] = useState(() => query.has('editTrip') ? readPrivateTours().find(item=>item.productId===product.id) : null);
  const [adultChoice, setAdultChoice] = useState(saved?.largeGroup ? null : saved?.selection.adults ?? null);
  const [children, setChildren] = useState(saved?.selection.childAges ?? []);
  const [largeGroup, setLargeGroup] = useState(Boolean(saved?.largeGroup));
  const [largeAdults, setLargeAdults] = useState(saved?.largeGroup ? saved.selection.adults : null);
  const [date, setDate] = useState(saved?.selection.departureDate ?? '');
  const [packageChoice, setPackageChoice] = useState(saved?.selection.packageId ?? '');
  const [surchargeChoices, setSurchargeChoices] = useState(saved?.selection.surchargeIds ?? []);
  const [saveStatus, setSaveStatus] = useState('');
  const paused = ['paused', 'closed'].includes(product.salesStatus);

  const selectionFor = config => {
    const bounds = limits(config);
    const adults = adultChoice ?? defaultAdults(bounds);
    const packageId = config.packages.length === 1 ? config.packages[0].id
      : config.packages.find(option => option.id === packageChoice)?.id;
    const surchargeIds = config.surcharges.filter(option => option.selectable
      && surchargeChoices.includes(option.id) && surchargeAvailable(option, date)).map(option => option.id);
    return { adults, childAges: children, departureDate: date || null, packageId, surchargeIds };
  };
  const { config, result, error, loading, retry, retrySeconds } = usePublicTourPricing(
    product.slug, !paused && !product.illustrative, current => {
      const selection = selectionFor(current);
      const { min, max } = limits(current);
      const count = selection.adults + children.length;
      if (largeGroup || count < min || count > max || children.some(age => age === null || !childAgeAllowed(current, age))) return null;
      return JSON.stringify(selection);
    }, locale,
  );
  const { min, max } = config ? limits(config) : {};
  const selection = config ? selectionFor(config) : null;
  const adults = selection?.adults;
  const partySize = adults + children.length;
  const contactRequired = Boolean(config && (largeGroup || partySize > max));
  const contactPrice = tr('문의', 'Liên hệ');
  const availableSurcharges = config?.surcharges.filter(option => option.selectable && surchargeAvailable(option, date)) ?? [];
  const quoteOnly = config?.mode === 'quote-only';
  const hasChildAges = Boolean(quoteOnly || config?.childRules.length);
  const format = amount => money(amount, config.currency, locale);
  const hasTotal = !contactRequired && result?.total > 0;
  const groupPrice = result?.unit === 'group';
  const reference = marketSummary(product,locale);
  const unitAmount = hasTotal ? result.baseUnitAmount : null;
  const unit = groupPrice ? tr('팀', 'đoàn') : tr('1인', 'khách');
  const season = config?.seasons.find(option => date && insideDates(option, date));
  const missing = paused || product.illustrative || error?.status === 404;
  const guestLabel = tr('여행 인원', 'Số khách');
  const range = config && tr(`${min}~${max}명`, `${min}–${max} khách`);
  const terms = config?.terms;
  const conditions = missing ? null : terms?.conditions;
  useEffect(() => {
    onPricingConditions(conditions ?? null);
  }, [conditions, onPricingConditions]);
  const taxText = terms?.taxIncluded === true ? tr('세금 포함', 'Đã bao gồm thuế')
    : terms?.taxIncluded === false ? tr('세금 별도', 'Chưa bao gồm thuế') : null;
  const conversionSelection = selection && { ...selection, adults: largeGroup ? (largeAdults ?? max + 1 - children.length) : adults };
  const validConversion = !missing && conversionSelection && Number.isInteger(conversionSelection.adults)
    && conversionSelection.adults >= 1 && conversionSelection.adults <= 999
    && children.every(age => age !== null && childAgeAllowed(config, age))
    && (contactRequired ? conversionSelection.adults + children.length > max : Boolean(result));
  const saveTrip = async () => {
    if (saveStatus === 'saving') return;
    setSaveStatus('saving');
    try {
      const destinationId = product.destinationIds?.[0];
      const verified = await checkProduct(product.slug, product.id, destinationId);
      if (verified.revision !== product.revision) throw new Error('Product changed');
      await saveItemToActiveTrip(createItem(verified, destinationId, { kind: 'private-tours', ...conversionSelection, largeGroup: contactRequired }),
        tr('새 여행', 'Chuyến đi mới'));
      setSaveStatus('saved');
    } catch {
      setSaveStatus('error');
    }
  };
  let message;
  if (paused) message = tr('현재 판매가 중단된 상품입니다.', 'Tour đang tạm ngừng kinh doanh.');
  else if (contactRequired && !missing) message = tr(
    `${max}명 초과 단체는 상담을 통해 요금을 안내해 드립니다.`,
    `Vui lòng yêu cầu tư vấn để nhận giá cho đoàn trên ${max} khách.`,
  );
  else if (retrySeconds) message = tr(`${retrySeconds}초 후 자동으로 다시 시도합니다.`, `Tự động thử lại sau ${retrySeconds} giây.`);
  else if (missing) message = tr('온라인 요금을 확인할 수 없습니다.', 'Chưa có giá trực tuyến cho tour này.');
  else if (error?.status === 422) message = tr('선택한 인원, 연령, 날짜 및 옵션을 확인해 주세요.', 'Kiểm tra số khách, tuổi, ngày đi và tùy chọn đã chọn.');
  else if (error) message = tr('요금을 불러오지 못했습니다.', 'Không tải được giá.');
  else if (loading) message = tr('요금 확인 중…', 'Đang cập nhật giá…');
  else if (config && (partySize < min || partySize > max)) message = tr(`인원을 ${range}으로 선택해 주세요.`, `Chọn đoàn từ ${range}.`);
  else if (config && children.some(age => age === null || !childAgeAllowed(config, age))) message = tr('아동의 만 나이를 선택해 주세요.', 'Chọn tuổi của từng trẻ để kiểm tra giá.');
  else if (result && !quoteOnly && !(result.total > 0)) message = tr('이 옵션의 온라인 요금을 확인할 수 없습니다.', 'Chưa có giá trực tuyến cho lựa chọn này.');

  return <aside className="pd-config private-tour-config pa3-panel tour-pricing" id="product-config">
    {!missing && <div className="pa3-head">
      <div className="pa3-price-row" aria-live="polite">
        <strong className="pa3-price-main">{contactRequired ? contactPrice : unitAmount > 0 ? money(unitAmount,config.currency,locale)
          : quoteOnly ? tr('별도 견적', 'Báo giá riêng') : reference.primaryText}</strong>
        {unitAmount > 0 ? <span className="pa3-price-unit">/ {unit}</span>
          : !contactRequired && !quoteOnly && <span className="pa3-price-unit">{reference.basisText}</span>}
      </div>
      {config?.tiers.length > 0 && <details className="tour-pricing-tiers">
        <summary>{tr('요금표', 'Bảng giá')} <ChevronDown size={14} aria-hidden="true" /></summary>
        <div className="tour-pricing-tier-menu">
          <table>
            <caption>{tr('인원별 기본 요금', 'Giá cơ sở theo quy mô đoàn')}</caption>
            <tbody>{config.tiers.map(tier => {
              const active = result?.appliedTier?.from === tier.from && result.appliedTier.to === tier.to;
              const guests = tier.from === tier.to ? tier.from : `${tier.from}–${tier.to}`;
              return <tr key={tier.from} aria-current={active ? 'true' : undefined}>
                <th scope="row">{tr(`${guests}명`, `${guests} khách`)}
                  {active && <small>{tr('적용', 'Đang áp dụng')}</small>}
                </th>
                <td>{tier.amount > 0 ? format(tier.amount) : '—'} / {tr('1인', 'khách')}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </details>}
    </div>}
    <div className="pa3-body">
      {!missing && config && <>
        <div className="pa3-block">
          <div className="pa3-section-head"><Calendar size={16} aria-hidden="true" />
            <label className="pa3-section-label" htmlFor="tour-pricing-date">{tr('출발일', 'Ngày khởi hành')}</label>
          </div>
          <SignatureDatePicker id="tour-pricing-date" locale={locale} value={date}
            placeholder={tr('출발일 선택', 'Chọn ngày khởi hành')} onChange={setDate} />
          {season && <p className="tour-pricing-note">{season.name[locale]} · {season.dateFrom} – {season.dateTo}</p>}
        </div>
        <div className="pa3-block">
          <div className="pa3-section-head"><Users size={16} aria-hidden="true" />
            <span className="pa3-section-label">{guestLabel}</span><span className="pa3-total-pill">{range}</span>
          </div>
          <div className="tour-pricing-guests">
            <GuestStepper label={tr('성인', 'người lớn')} value={adults} tr={tr}
              decrease={() => setAdultChoice(adults - 1)} increase={() => setAdultChoice(adults + 1)}
              minusDisabled={largeGroup || adults === 0 || partySize <= min}
              plusDisabled={largeGroup || partySize >= max} />
            <GuestStepper label={tr('아동', 'trẻ em')} value={children.length} tr={tr}
              decrease={() => setChildren(previous => previous.slice(0, -1))}
              increase={() => setChildren(previous => [...previous, null])}
              minusDisabled={largeGroup || !children.length || partySize <= min}
              plusDisabled={largeGroup || partySize >= max || !hasChildAges} />
          </div>
          {(config.maxGuests != null || largeGroup) && <label className="tour-pricing-large-group">
            <input type="checkbox" checked={largeGroup} onChange={event => setLargeGroup(event.target.checked)} />
            {tr(`${max}명 초과 단체`, `Đoàn trên ${max} khách`)}
          </label>}
          {largeGroup && <label className="tour-pricing-field">
            {tr('단체 성인 인원', 'Số người lớn của đoàn')}
            <input type="number" min={Math.max(1,max+1-children.length)} max="999" step="1"
              value={conversionSelection.adults}
              onChange={event=>setLargeAdults(event.target.value === '' ? '' : event.target.valueAsNumber)} />
          </label>}
          {!hasChildAges && <p className="tour-pricing-note">{tr('온라인 아동 요금이 설정되지 않았습니다.', 'Chưa cấu hình giá trẻ em trực tuyến.')}</p>}
          {children.length > 0 && <div className="tour-pricing-ages">
            {children.map((age, index) => <label key={index}>
              {tr(`아동 ${index + 1} 만 나이`, `Tuổi trẻ ${index + 1}`)}
              <select value={age ?? ''} aria-invalid={age !== null && !childAgeAllowed(config, age)}
                onChange={event => {
                  const nextAge = event.target.value === '' ? null : Number(event.target.value);
                  setChildren(previous => previous.map((value, position) => position === index ? nextAge : value));
                }}>
                <option value="">{tr('선택', 'Chọn tuổi')}</option>
                {ages.map(value => <option value={value} disabled={!childAgeAllowed(config, value)} key={value}>
                  {tr(`만 ${value}세`, `${value} tuổi`)}
                </option>)}
              </select>
            </label>)}
          </div>}
        </div>
        <ProductTierBadge tier={config.packages.find(p=>p.id===selection.packageId)?.packageTier??product.productTier} locale={locale}/>{config.packages.length > 1 && <label className="tour-pricing-field">
          {tr('서비스 패키지', 'Gói dịch vụ')}
          <select value={selection.packageId ?? ''} onChange={event => setPackageChoice(event.target.value)}>
            <option value="">{tr('기본 구성', 'Cấu hình mặc định')}</option>
            {config.packages.map(option => <option value={option.id} key={option.id}>{option.packageTier?'EZ '+option.packageTier+' · ':''}{option.name[locale]}</option>)}
          </select>
        </label>}
        {availableSurcharges.length > 0 && <fieldset className="tour-pricing-options">
          <legend>{tr('선택 추가 옵션', 'Phụ thu tùy chọn')}</legend>
          {availableSurcharges.map(option => {
            const checked = selection.surchargeIds.includes(option.id);
            return <label key={option.id}>
              <input type="checkbox" checked={checked} disabled={!checked && selection.surchargeIds.length >= 20}
                onChange={() => setSurchargeChoices(previous => previous.includes(option.id)
                  ? previous.filter(id => id !== option.id) : [...previous, option.id])} />
              <span>{option.name[locale]}</span>
              {option.amount > 0 && <small>{format(option.amount)} / {option.chargeBasis === 'per-group' ? tr('팀', 'đoàn') : tr('1인', 'khách')}</small>}
            </label>;
          })}
        </fieldset>}
        <details className="tour-pricing-total">
          <summary className="pa3-summary" aria-disabled={!hasTotal}
            onClick={event => { if (!hasTotal) event.preventDefault(); }}>
            <span className="pa3-summary-label">
              {tr('예상 총액', 'Tổng giá dự kiến')}
              {taxText && <small>{taxText}</small>}
            </span>
            <strong className="pa3-summary-value" aria-live="polite">{contactRequired ? contactPrice : hasTotal
              ? money(result.total,config.currency,locale) : quoteOnly ? tr('별도 견적', 'Báo giá riêng')
              : loading ? tr('요금 확인 중…', 'Đang tính giá…') : tr('선택 확인', 'Kiểm tra lựa chọn')}</strong>
            {hasTotal && <ChevronDown size={16} className="tour-pricing-total-arrow" aria-hidden="true" />}
          </summary>
          {hasTotal && <PriceBreakdown config={config} result={result} tr={tr} locale={locale} format={format} />}
        </details>
      </>}
      {message && <p className="tour-pricing-status" role="status">{message}</p>}
      {error && !missing && !retrySeconds && error.status !== 422 && <button className="tour-pricing-retry" type="button" onClick={retry}>
        {tr('다시 시도', 'Thử lại')}
      </button>}
      {!missing && config && <>
        <button type="button" className="pa3-cta-primary" disabled={!validConversion}
          onClick={() => openNewConsultation(privateTourConsultation(product,conversionSelection,config,'private-tour-pdp'))}>
          {tr('상담 요청', 'Yêu cầu tư vấn')} <ArrowRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="pa3-cta-secondary" disabled={!validConversion || saveStatus === 'saving'} onClick={saveTrip}>
          {saved ? tr('일정 업데이트', 'Cập nhật lựa chọn') : tr('내 여행에 저장', 'Lưu vào hành trình')}
        </button>
        {saveStatus === 'saved' && <Link to="/my-trip">{tr('내 여행 보기', 'Xem hành trình')}</Link>}
        {saveStatus === 'error' && <p role="status">{tr('일정을 저장할 수 없습니다.', 'Không lưu được hành trình.')}</p>}
      </>}
    </div>
  </aside>;
}
