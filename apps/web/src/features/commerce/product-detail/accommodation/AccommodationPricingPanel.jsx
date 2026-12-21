import { marketPrice, pricedCategory } from '@superez/contracts/marketplace';
import { moneyText } from '../../displayCurrency.js';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  MEAL_PLAN_META,
  PROPERTY_TYPE_LABELS,
  UNIT_TYPE_LABELS,
  formatAreaRange,
  localizedText,
  resolveAccommodationData,
} from './accommodationDataAdapter';
import {
  addDaysIso,
  calculateAccommodationQuote,
  normalizeStaySelection,
  validateRoomOccupancy,
} from './accommodationPricingAdapter';

export default function AccommodationPricingPanel({
  product,
  tr,
  locale,
  selection,
  onSelection,
  preview = false,
}) {
  const accData = useMemo(() => resolveAccommodationData(product), [product]);
  const stay = useMemo(() => normalizeStaySelection(selection, accData), [selection, accData]);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [consultOpen, setConsultOpen] = useState(false);

  const hasValidPricing = pricedCategory(product.categoryId) && accData.pricingStatus === 'ESTIMATED' && Boolean(stay.room && stay.ratePlan);

  const quote = useMemo(() => {
    if (!hasValidPricing) return null;
    return calculateAccommodationQuote({
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      roomsCount: stay.roomsCount,
      adults: stay.adults,
      children: stay.children,
      childAges: stay.childAges,
      room: stay.room,
      ratePlan: stay.ratePlan,
      pricingRules: accData.pricingRules,
      surcharges: accData.surcharges,
      selectedOptionalSurchargeIds: stay.optionalSurchargeIds,
    });
  }, [hasValidPricing, stay, accData.pricingRules, accData.surcharges]);

  const occupancy = useMemo(
    () => validateRoomOccupancy(stay.room, stay),
    [stay],
  );

  const nights = useMemo(() => {
    if (!stay.checkIn || !stay.checkOut || stay.checkOut <= stay.checkIn) return 0;
    const [y1, m1, d1] = stay.checkIn.split('-').map(Number);
    const [y2, m2, d2] = stay.checkOut.split('-').map(Number);
    return Math.max(0, Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000));
  }, [stay.checkIn, stay.checkOut]);

  const handleCheckInChange = (nextCheckIn) => {
    onSelection('accCheckIn', nextCheckIn);
    if (!stay.checkOut || stay.checkOut <= nextCheckIn) {
      onSelection('accCheckOut', addDaysIso(nextCheckIn, 1));
    }
  };

  const handleChildCountChange = (nextCount) => {
    const clamped = Math.max(0, Math.min(10, nextCount));
    onSelection('accChildren', clamped);
    const nextAges = Array.from({ length: clamped }, (_, idx) => stay.childAges[idx] ?? 7);
    onSelection('accChildAges', nextAges);
  };

  const handleChildAgeChange = (idx, age) => {
    const nextAges = [...stay.childAges];
    nextAges[idx] = Math.max(0, Math.min(17, Number(age) || 0));
    onSelection('accChildAges', nextAges);
  };

  const isClosed = product.salesStatus === 'closed';
  const catalogPrice = marketPrice(product)
    ? moneyText(product.price.amount, product.price.currency || 'KRW', locale, 1, product.id)
    : null;

  const propTypeLabel = accData.property?.type
    ? PROPERTY_TYPE_LABELS[accData.property.type]?.[locale]
    : null;

  const activeErrors = quote ? quote.errors : occupancy.errors;
  const activeWarnings = quote ? quote.warnings : occupancy.warnings;

  return (
    <>
      <aside className="pd-config acc-panel" id="product-config" aria-label={tr('숙박 요금 및 객실 구성', 'Cấu hình lưu trú & báo giá')}>
        <div className="acc-panel-head">
          <div className="acc-panel-badges">
            {accData.property?.starRating && (
              <span className="acc-pill-gold">★ {accData.property.starRating}{tr('성급', ' sao')}</span>
            )}
            {propTypeLabel && <span className="acc-pill-muted">{propTypeLabel}</span>}
            {preview && (
              <span className="acc-pill-preview">
                {tr('관리자 미리보기', 'Admin Preview')}
              </span>
            )}
          </div>

          <div className="acc-panel-price-hero">
            {hasValidPricing && quote ? (
              <>
                <span className="acc-price-caption">
                  {tr(`예상 총액 (${quote.nights}박 · 객실 ${stay.roomsCount}개)`, `Tổng dự kiến (${quote.nights} đêm · ${stay.roomsCount} phòng)`)}
                </span>
                <strong className="acc-price-main">
                  {moneyText(quote.totalSaleAmount, quote.currency, locale, 1, product.id)}
                </strong>
                {quote.nights > 0 && (
                  <span className="acc-price-sub">
                    {tr('평균 1박', 'Trung bình / đêm')}: {moneyText(quote.averagePerNight, quote.currency, locale, 1, product.id)}
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="acc-price-caption">
                  {catalogPrice
                    ? tr('카탈로그 참고가 (실시간 요금은 별도 견적)', 'Giá tham khảo Catalog · Báo giá chính xác theo ngày')
                    : tr('실시간 요금 확인 필요 (QUOTE_REQUIRED)', 'Báo giá theo yêu cầu (QUOTE_REQUIRED)')}
                </span>
                <strong className="acc-price-main">
                  {catalogPrice || tr('견적 문의', 'Liên hệ báo giá')}
                </strong>
                <span className="acc-price-sub">
                  {tr('일정과 객실을 선택하면 전담 컨시어지가 정확한 요금을 안내합니다.', 'Chọn ngày & hạng phòng mong muốn để nhận báo giá chính xác từ chuyên viên.')}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="acc-panel-body">
          {/* Dates */}
          <div className="acc-field-grid">
            <label className="acc-field">
              <span><Calendar size={13} aria-hidden="true" /> {tr('체크인', 'Nhận phòng')}</span>
              <input
                type="date"
                value={stay.checkIn}
                onChange={(e) => handleCheckInChange(e.target.value)}
              />
            </label>
            <label className="acc-field">
              <span><Calendar size={13} aria-hidden="true" /> {tr('체크아웃', 'Trả phòng')}</span>
              <input
                type="date"
                min={addDaysIso(stay.checkIn, 1)}
                value={stay.checkOut}
                onChange={(e) => onSelection('accCheckOut', e.target.value)}
              />
            </label>
          </div>

          {/* Rooms & Guests */}
          <div className="acc-steppers">
            <div className="acc-stepper-row">
              <div>
                <strong>{tr('객실 수', 'Số phòng')}</strong>
                <small>{nights > 0 ? tr(`${nights}박 일정`, `${nights} đêm lưu trú`) : tr('최대 10개 객실', 'Tối đa 10 phòng')}</small>
              </div>
              <div className="acc-stepper-ctrl">
                <button type="button" aria-label={tr('객실 감소', 'Giảm số phòng')} disabled={stay.roomsCount <= 1} onClick={() => onSelection('accRoomsCount', stay.roomsCount - 1)}>
                  <Minus size={14} />
                </button>
                <span>{stay.roomsCount}</span>
                <button type="button" aria-label={tr('객실 증가', 'Tăng số phòng')} disabled={stay.roomsCount >= 10} onClick={() => onSelection('accRoomsCount', stay.roomsCount + 1)}>
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="acc-stepper-row">
              <div>
                <strong>{tr('성인', 'Người lớn')}</strong>
                <small>{tr('만 12세 이상', 'Từ 12 tuổi trở lên')}</small>
              </div>
              <div className="acc-stepper-ctrl">
                <button type="button" aria-label={tr('성인 감소', 'Giảm người lớn')} disabled={stay.adults <= 1} onClick={() => onSelection('accAdults', stay.adults - 1)}>
                  <Minus size={14} />
                </button>
                <span>{stay.adults}</span>
                <button type="button" aria-label={tr('성인 증가', 'Tăng người lớn')} disabled={stay.adults >= 20} onClick={() => onSelection('accAdults', stay.adults + 1)}>
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="acc-stepper-row">
              <div>
                <strong>{tr('아동', 'Trẻ em')}</strong>
                <small>{tr('만 0~17세', '0–17 tuổi')}</small>
              </div>
              <div className="acc-stepper-ctrl">
                <button type="button" aria-label={tr('아동 감소', 'Giảm trẻ em')} disabled={stay.children <= 0} onClick={() => handleChildCountChange(stay.children - 1)}>
                  <Minus size={14} />
                </button>
                <span>{stay.children}</span>
                <button type="button" aria-label={tr('아동 증가', 'Tăng trẻ em')} disabled={stay.children >= 10} onClick={() => handleChildCountChange(stay.children + 1)}>
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {stay.children > 0 && (
              <div className="acc-child-ages">
                <span className="acc-child-ages-label">{tr('아동 나이 선택 (정원 및 연령 기준 확인)', 'Tuổi trẻ em (kiểm tra quy định độ tuổi)')}</span>
                <div className="acc-child-ages-grid">
                  {stay.childAges.map((age, idx) => (
                    <label key={idx} className="acc-age-select">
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

          {/* Selected Room Summary */}
          {stay.room ? (
            <div className="acc-selected-box">
              <div className="acc-selected-top">
                <span className="acc-selected-tag">
                  <BedDouble size={13} aria-hidden="true" /> {tr('관심 객실', 'Hạng phòng đang chọn')}
                </span>
                <a href="#pdp-rooms" className="acc-change-link">{tr('변경', 'Đổi phòng')}</a>
              </div>
              <strong>{localizedText(stay.room.name, locale)}</strong>
              <p className="acc-selected-plan">
                <span>{UNIT_TYPE_LABELS[stay.room.unitType]?.[locale] ?? stay.room.unitType}</span>
                {formatAreaRange(stay.room.area) && <span>· {formatAreaRange(stay.room.area)}</span>}
                {stay.ratePlan && (
                  <span className="acc-meal-chip">{MEAL_PLAN_META[stay.ratePlan.mealPlan]?.[locale]}</span>
                )}
              </p>
              {stay.ratePlan && (localizedText(stay.ratePlan.cancellation, locale)) && (
                <p className="acc-selected-cancel">
                  <ShieldCheck size={13} aria-hidden="true" /> {localizedText(stay.ratePlan.cancellation, locale)}
                </p>
              )}
            </div>
          ) : (
            <div className="acc-info-banner">
              <Info size={15} aria-hidden="true" />
              <p>{tr('객실 상세 정보는 준비 중입니다. 희망 일정을 선택해 맞춤 견적을 요청해 주세요.', 'Thông tin hạng phòng chi tiết đang được cập nhật. Vui lòng chọn ngày để nhận báo giá.')}</p>
            </div>
          )}

          {/* Validation Errors & Warnings */}
          {activeErrors.length > 0 && (
            <div className="acc-alert acc-alert-error" role="alert">
              <AlertTriangle size={15} aria-hidden="true" />
              <ul>
                {activeErrors.map((err) => (
                  <li key={err.code}>{locale === 'ko' ? err.ko : err.vi}</li>
                ))}
              </ul>
            </div>
          )}

          {activeWarnings.length > 0 && (
            <div className="acc-alert acc-alert-warn">
              <Info size={15} aria-hidden="true" />
              <ul>
                {activeWarnings.map((warn) => (
                  <li key={warn.code}>{locale === 'ko' ? warn.ko : warn.vi}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Nightly Breakdown (only when valid Wave 02 pricing exists) */}
          {hasValidPricing && quote && quote.nightlyBreakdown.length > 0 && (
            <div className="acc-breakdown-wrap">
              <button
                type="button"
                className="acc-breakdown-toggle"
                aria-expanded={breakdownOpen}
                onClick={() => setBreakdownOpen((v) => !v)}
              >
                <span>{tr('1박별 요금 상세', 'Chi tiết giá từng đêm')}</span>
                {breakdownOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {breakdownOpen && (
                <div className="acc-breakdown-list">
                  {quote.nightlyBreakdown.map((night) => (
                    <div key={night.date} className="acc-breakdown-row">
                      <span>{night.date}</span>
                      <strong>{moneyText(night.roomsTotal, quote.currency, locale, 1, product.id)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CTAs */}
          {preview ? (
            <div className="acc-preview-guard" role="status">
              <ShieldCheck size={16} aria-hidden="true" />
              <p>
                {tr(
                  '관리자 미리보기 모드입니다. 실제 상담 리드 전송 및 예약 요청은 비활성화되어 있습니다.',
                  'Chế độ Xem trước Admin (Protected Preview). Không tạo Lead thật và không gửi yêu cầu đặt phòng.',
                )}
              </p>
            </div>
          ) : (
            <div className="acc-cta-stack">
              <button
                type="button"
                className="acc-cta-primary"
                disabled={isClosed || activeErrors.length > 0}
                onClick={() => setConsultOpen(true)}
              >
                <span>
                  {isClosed
                    ? tr('현재 예약 중단', 'Tạm ngưng nhận khách')
                    : tr('맞춤 숙박 견적 요청', 'Yêu cầu báo giá lưu trú')}
                </span>
                {!isClosed && <ArrowRight size={16} aria-hidden="true" />}
              </button>
            </div>
          )}

          <p className="acc-panel-footnote">
            {tr(
              'Wave 01 기준 별도 견적(QUOTE_REQUIRED) 모드로 운영되며 즉시 결제가 진행되지 않습니다.',
              'Trạng thái Wave 01: Báo giá theo yêu cầu (QUOTE_REQUIRED). Không thanh toán trực tuyến.',
            )}
          </p>
        </div>
      </aside>

      {/* Consultation Summary Modal (Non-submitting in Wave 01) */}
      {consultOpen && !preview && (
        <div className="acc-modal-backdrop" role="dialog" aria-modal="true" aria-label={tr('숙박 견적 요약', 'Tóm tắt yêu cầu báo giá lưu trú')}>
          <div className="acc-modal">
            <div className="acc-modal-head">
              <div>
                <span className="acc-eyebrow-sm">SUPER EZ CONCIERGE · QUOTE_REQUIRED</span>
                <h3>{tr('숙박 맞춤 견적 요청 요약', 'Tóm tắt cấu hình báo giá lưu trú')}</h3>
              </div>
              <button type="button" className="acc-icon-btn" aria-label={tr('닫기', 'Đóng')} onClick={() => setConsultOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="acc-modal-summary">
              <div className="acc-summary-line">
                <span>{tr('숙소', 'Cơ sở lưu trú')}</span>
                <strong>{localizedText(product.name, locale)}</strong>
              </div>
              <div className="acc-summary-line">
                <span>{tr('투숙 일정', 'Thời gian lưu trú')}</span>
                <strong>{stay.checkIn} → {stay.checkOut} ({nights}{tr('박', ' đêm')})</strong>
              </div>
              <div className="acc-summary-line">
                <span>{tr('객실 · 인원', 'Phòng & khách')}</span>
                <strong>
                  {stay.roomsCount}{tr('객실', ' phòng')} · {tr('성인', 'Người lớn')} {stay.adults}
                  {stay.children > 0 ? `, ${tr('아동', 'Trẻ em')} ${stay.children} (${stay.childAges.join(', ')})` : ''}
                </strong>
              </div>
              {stay.room && (
                <div className="acc-summary-line">
                  <span>{tr('희망 객실', 'Hạng phòng quan tâm')}</span>
                  <strong>{localizedText(stay.room.name, locale)}</strong>
                </div>
              )}
              <div className="acc-summary-line acc-summary-total">
                <span>{tr('요금 상태', 'Trạng thái giá')}</span>
                <strong>{tr('별도 견적 (QUOTE_REQUIRED)', 'Báo giá theo yêu cầu (QUOTE_REQUIRED)')}</strong>
              </div>
            </div>

            <div className="acc-modal-note">
              <Users size={15} aria-hidden="true" />
              <p>
                {tr(
                  'Wave 01 단계에서는 실제 숙박 리드 전송 및 온라인 결제가 비활성화되어 있습니다. Wave 02 요금 엔진 및 상담 API 연동 후 활성화됩니다.',
                  'Ở Wave 01, hệ thống chưa gửi Lead lưu trú thật và chưa có thanh toán. Luồng gửi tư vấn lưu trú sẽ mở ở Wave 02.',
                )}
              </p>
            </div>

            <div className="acc-modal-actions">
              <button type="button" className="acc-cta-primary" onClick={() => setConsultOpen(false)}>
                <Check size={15} aria-hidden="true" />
                <span>{tr('확인', 'Đóng')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
