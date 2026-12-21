import ProductCode from '../product-detail/ProductCode';
import { marketSummary } from '../../../pages/Marketplace/marketplaceData.js';
import React, { useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { seoulToday } from '@superez/contracts';
import { useLanguage } from '../../../context/LanguageContext';
import { getLenis } from '../../../utils/lenisManager';
import { OPTION_GROUP_KINDS, PRICING_MODELS } from '../catalog/productSchema.js';
import { isProductVisible } from '../catalog/publicationPolicy.js';
import {
  CALCULATION_STATUS,
  PRICING_REASON_CODES,
  calculateProductPrice,

} from '../pricing/priceCalculator.js';
import {
  formatCalculationOutcome,
  formatIllustrativeNotice,
  formatKrwAmount,
} from '../pricing/priceFormatter.js';
import {
  ACTION_AVAILABILITY,
  resolveBookingCapability,
} from '../booking/bookingModeResolver.js';
import { getProductDetailRoute } from '../booking/productRoutingPolicy.js';
import { buildConsultationOptionsFromCommerce } from '../adapters/commerceConsultationAdapter.js';
import {
  createDefaultProductSelection,
  normalizeSelectionForCalculator,
} from '../hooks/useCommerceQuickPreview.js';
import './ProductQuickPreview.css';

const UI_COPY = Object.freeze({
  ko: {
    dialogAriaPrefix: '상품 구성 미리보기:',
    closeAria: '미리보기 닫기',
    illustrativeBadge: '예시 구성 · 참고 요금',
    privateGuarantee: '100% 우리 일행 단독 · 합승 없음',
    highlightsHeading: '핵심 포인트',
    includedHeading: '포함 사항',
    excludedHeading: '불포함 사항',
    voucherTermsHeading: '이용 및 예약 안내',
    configurationHeading: '희망 구성 선택',
    resetBtn: '초기화',
    adultsLabel: '성인 인원',
    adultsSub: '만 12세 이상 기준',
    childrenLabel: '아동 인원',
    childrenSub: '동반 아동 인원 선택',
    childHeightLabelPrefix: '아동',
    passengersLabel: '탑승 인원',
    passengersSub: '수하물 포함 탑승 고객 수',
    vehiclesLabel: '차량 대수',
    vehiclesSub: '요청 전용 차량 수',
    quantityLabel: '신청 수량',
    quantitySub: '이용 매수 / 수량 선택',
    dateLabel: '희망 이용일',
    dateOptional: '(선택사항)',
    decreaseAria: '수량 줄이기',
    increaseAria: '수량 늘리기',
    breakdownHeading: '예상 산출 내역',
    adultLineLabel: '성인 요금',
    childLineLabel: '아동 요금',
    vehicleLineLabel: '전용 차량 기본',
    unitLineLabel: '기본 단가',
    optionIncludedFree: '기본 포함',
    viewFullPageCta: '상세 페이지 보기',
    primaryConsultCta: '선택 구성으로 상담 문의',
    quoteConsultCta: '맞춤 견적 상담 신청',
    unavailableCta: '현재 준비 중',
    previewActionHint: '결제나 즉시 확정이 진행되지 않으며, 선택하신 구성으로 상담 창이 열립니다.',
    reasons: {
      [PRICING_REASON_CODES.PRODUCT_QUOTE_ONLY]:
        '일정, 티타임 또는 동선 조건에 따라 전담 매니저가 1:1 맞춤 견적으로 안내해 드립니다.',
      [PRICING_REASON_CODES.GROUP_BELOW_MINIMUM_SIZE]:
        '기본 출발 기준 미만의 소수 인원은 단독 차량 배정 기준 맞춤 견적으로 안내됩니다.',
      [PRICING_REASON_CODES.GROUP_SIZE_REQUIRES_QUOTE]:
        '다인원 일행은 전용 대형 차량 및 맞춤 혜택을 적용한 별도 견적으로 안내해 드립니다.',
      [PRICING_REASON_CODES.VEHICLE_CAPACITY_EXCEEDED]:
        '선택하신 차종의 권장 탑승 정원을 초과하여 더 넓은 차종 또는 맞춤 배차 상담이 필요합니다.',
      [PRICING_REASON_CODES.VEHICLE_QUANTITY_REQUIRES_QUOTE]:
        '다수 차량 배차는 일정 확인 후 맞춤 견적으로 안내해 드립니다.',
      [PRICING_REASON_CODES.CHILD_PRICING_REQUIRES_QUOTE]:
        '동반 아동 연령·신장 조건을 상담 시 확인하여 정확한 요금을 안내해 드립니다.',
      [PRICING_REASON_CODES.QUANTITY_OUT_OF_RANGE]:
        '대량 수량 신청은 별도 단체 견적으로 안내해 드립니다.',
      [PRICING_REASON_CODES.MISSING_CHILD_HEIGHTS]:
        '동반 아동의 신장 구간을 선택해 주세요.',
    },
  },
  vi: {
    dialogAriaPrefix: 'Xem nhanh cấu hình sản phẩm:',
    closeAria: 'Đóng cửa sổ xem nhanh',
    illustrativeBadge: 'Cấu hình & giá minh họa',
    privateGuarantee: '100% Đi riêng theo đoàn · Không ghép khách',
    highlightsHeading: 'Điểm nổi bật',
    includedHeading: 'Bao gồm',
    excludedHeading: 'Không bao gồm',
    voucherTermsHeading: 'Lưu ý đặt chỗ & sử dụng',
    configurationHeading: 'Tùy chọn dịch vụ & số lượng',
    resetBtn: 'Đặt lại',
    adultsLabel: 'Người lớn',
    adultsSub: 'Từ 12 tuổi trở lên',
    childrenLabel: 'Trẻ em',
    childrenSub: 'Số trẻ em đi cùng',
    childHeightLabelPrefix: 'Trẻ em',
    passengersLabel: 'Số hành khách',
    passengersSub: 'Tổng số khách cùng hành lý',
    vehiclesLabel: 'Số lượng xe',
    vehiclesSub: 'Số xe riêng yêu cầu',
    quantityLabel: 'Số lượng đăng ký',
    quantitySub: 'Số voucher / đơn vị dịch vụ',
    dateLabel: 'Ngày dự kiến sử dụng',
    dateOptional: '(Không bắt buộc)',
    decreaseAria: 'Giảm số lượng',
    increaseAria: 'Tăng số lượng',
    breakdownHeading: 'Chi tiết tạm tính',
    adultLineLabel: 'Người lớn',
    childLineLabel: 'Trẻ em',
    vehicleLineLabel: 'Xe riêng tiêu chuẩn',
    unitLineLabel: 'Đơn giá cơ bản',
    optionIncludedFree: 'Đã bao gồm',
    viewFullPageCta: 'Xem trang chi tiết',
    primaryConsultCta: 'Tư vấn theo cấu hình đã chọn',
    quoteConsultCta: 'Yêu cầu báo giá riêng',
    unavailableCta: 'Đang cập nhật',
    previewActionHint: 'Chưa phát sinh thanh toán; hệ thống sẽ chuyển cấu hình đã chọn sang biểu mẫu tư vấn.',
    reasons: {
      [PRICING_REASON_CODES.PRODUCT_QUOTE_ONLY]:
        'Sản phẩm được thiết kế báo giá 1:1 theo ngày khởi hành, khung giờ và yêu cầu riêng của đoàn.',
      [PRICING_REASON_CODES.GROUP_BELOW_MINIMUM_SIZE]:
        'Nhóm ít hơn số khách tiêu chuẩn sẽ được tư vấn mức giá xe riêng phù hợp.',
      [PRICING_REASON_CODES.GROUP_SIZE_REQUIRES_QUOTE]:
        'Đoàn đông khách sẽ được sắp xếp xe cỡ lớn và báo giá ưu đãi riêng cho đoàn.',
      [PRICING_REASON_CODES.VEHICLE_CAPACITY_EXCEEDED]:
        'Số hành khách vượt quá sức chứa khuyến nghị của loại xe đang chọn; vui lòng chọn xe lớn hơn hoặc nhận tư vấn điều xe.',
      [PRICING_REASON_CODES.VEHICLE_QUANTITY_REQUIRES_QUOTE]:
        'Yêu cầu nhiều xe riêng sẽ được kiểm tra điều phối và báo giá chi tiết.',
      [PRICING_REASON_CODES.CHILD_PRICING_REQUIRES_QUOTE]:
        'Chính sách giá trẻ em sẽ được tư vấn cụ thể theo độ tuổi/chiều cao của bé.',
      [PRICING_REASON_CODES.QUANTITY_OUT_OF_RANGE]:
        'Số lượng lớn vượt khung tiêu chuẩn sẽ được báo giá đoàn riêng.',
      [PRICING_REASON_CODES.MISSING_CHILD_HEIGHTS]:
        'Vui lòng chọn khung chiều cao cho trẻ em đi cùng.',
    },
  },
});

function resolveLocalized(field, lang) {
  if (!field || typeof field !== 'object') return '';
  return lang === 'vi' ? field.vi || field.ko || '' : field.ko || field.vi || '';
}

function resolveLocalizedList(field, lang) {
  if (!field || typeof field !== 'object') return [];
  const list = lang === 'vi' ? field.vi : field.ko;
  return Array.isArray(list) ? list : [];
}

function formatBreakdownItemLabel(item, product, lang, copy) {
  if (!item?.code) return '';
  if (item.code === 'ADULT_TIER' || item.code === 'ADULT_BASE') {
    return `${copy.adultLineLabel} × ${item.quantity}`;
  }
  if (item.code === 'CHILD_FLAT' || item.code.startsWith('CHILD_BAND_')) {
    return `${copy.childLineLabel} × ${item.quantity}`;
  }
  if (item.code === 'VEHICLE_BASE') {
    return `${copy.vehicleLineLabel} × ${item.quantity}`;
  }
  if (item.code === 'UNIT_BASE') {
    return `${copy.unitLineLabel} × ${item.quantity}`;
  }
  if (item.code.startsWith('OPTION_') || item.code.startsWith('MULTIPLIER_')) {
    const optId = item.code.replace(/^(?:OPTION_|MULTIPLIER_)/, '');
    for (const group of product?.optionGroups || []) {
      const found = group.options?.find((o) => o.id === optId);
      if (found) {
        const title = resolveLocalized(found.label, lang);
        if (item.code.startsWith('MULTIPLIER_')) {
          return `${title} (×${item.quantity})`;
        }
        return item.quantity > 1 ? `${title} × ${item.quantity}` : title;
      }
    }
  }
  return item.code;
}

const ProductQuickPreview = ({
  isOpen,
  product,
  selection,
  calculationOutcome: propOutcome,
  bookingCapability: propCapability,
  detailRoute: propDetailRoute,
  visibilityContext,
  entryRoute = '/destinations/da-nang',
  scrollSnapshot,
  onClose,
  onSelectOption,
  onChangeAdults,
  onChangeChildren,
  onChangeChildHeight,
  onChangePassengers,
  onChangeVehicles,
  onChangeQuantity,
  onChangeRequestedDate,
  onResetSelection,
  onProceedToConsultation,
}) => {
  const { language } = useLanguage();
  const lang = language === 'vi' ? 'vi' : 'ko';
  const copy = UI_COPY[lang];

  const hostRef = useRef(null);

  const visible = Boolean(isOpen && product && isProductVisible(product, visibilityContext));

  // Overlay Lifecycle: Sibling `inert`, Body Overflow Lock, Lenis Pause/Resume, Focus Trap, ESC & Scroll Restoration
  useEffect(() => {
    if (!visible) return undefined;

    const node = hostRef.current;
    if (!node) return undefined;

    const savedScrollY =
      typeof scrollSnapshot?.scrollY === 'number'
        ? scrollSnapshot.scrollY
        : window.scrollY;
    const savedTrigger =
      scrollSnapshot?.triggerElement || document.activeElement;

    const parent = node.parentElement;
    const siblings = parent
      ? [...parent.children].filter((el) => el !== node && !el.inert)
      : [];
    siblings.forEach((el) => {
      el.inert = true;
    });

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const lenis = getLenis();
    const wasLenisRunning = Boolean(lenis && !lenis.isStopped);
    if (wasLenisRunning) {
      lenis.stop();
    }

    const initialFocusEl = node.querySelector('[data-qp-initial-focus]');
    initialFocusEl?.focus({ preventScroll: true });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose?.();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = [
        ...node.querySelectorAll(
          'button, a[href], input, select, textarea, [tabindex]'
        ),
      ].filter(
        (el) =>
          el.tabIndex >= 0 &&
          !el.disabled &&
          el.getClientRects().length > 0 &&
          getComputedStyle(el).visibility !== 'hidden'
      );

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const currentIndex = focusable.indexOf(document.activeElement);
      if (
        currentIndex === -1 ||
        (event.shiftKey
          ? currentIndex === 0
          : currentIndex === focusable.length - 1)
      ) {
        event.preventDefault();
        const nextEl = event.shiftKey
          ? focusable[focusable.length - 1]
          : focusable[0];
        nextEl?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      siblings.forEach((el) => {
        el.inert = false;
      });
      document.body.style.overflow = previousOverflow;

      if (wasLenisRunning && getLenis() === lenis) {
        lenis.start();
      }

      if (Math.abs(window.scrollY - savedScrollY) > 2) {
        window.scrollTo(0, savedScrollY);
      }

      const canFocusTrigger =
        savedTrigger &&
        savedTrigger.isConnected &&
        typeof savedTrigger.focus === 'function' &&
        savedTrigger.getClientRects().length > 0 &&
        getComputedStyle(savedTrigger).visibility !== 'hidden';

      if (canFocusTrigger) {
        savedTrigger.focus({ preventScroll: true });
      }
    };
  }, [visible, onClose, scrollSnapshot]);

  if (!visible) {
    return null;
  }

  const effectiveSelection =
    selection || createDefaultProductSelection(product);
  const normalizedCalcSelection = normalizeSelectionForCalculator(
    product,
    effectiveSelection
  );

  const outcome =
    propOutcome || calculateProductPrice(product, normalizedCalcSelection);

  const formattedStarting = marketSummary(product, lang);
  const formattedOutcome = formattedStarting.isQuoteRequired || product.catalogPrice
    ? formattedStarting : formatCalculationOutcome(outcome, lang);

  const capability =
    propCapability ||
    resolveBookingCapability(product, { visibilityContext, entryRoute });
  const resolvedDetailRoute =
    propDetailRoute !== undefined
      ? propDetailRoute
      : getProductDetailRoute(product, { visibilityContext });

  const isUnavailable =
    capability.actionAvailability === ACTION_AVAILABILITY.UNAVAILABLE;

  const model = product.pricingConfig?.model;
  const childPolicy = product.pricingConfig?.childPolicy;
  const heroImage = product.images?.[0];
  const durationLabel = resolveLocalized(product.duration?.label, lang);
  const highlights = resolveLocalizedList(product.highlights, lang).slice(0, 4);
  const includedList = resolveLocalizedList(product.included, lang);
  const excludedList = resolveLocalizedList(product.excluded, lang);
  const voucherTerms = resolveLocalizedList(product.voucherTerms, lang);

  const reasonExplanation =
    outcome.reasonCode && copy.reasons[outcome.reasonCode]
      ? copy.reasons[outcome.reasonCode]
      : null;

  const visibleBreakdown = Array.isArray(outcome.breakdown)
    ? outcome.breakdown.filter(
        (b) => b.subtotal === null || b.subtotal > 0 || b.code.startsWith('CHILD_')
      )
    : [];

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose?.();
    }
  };

  const handlePrimaryAction = () => {
    if (isUnavailable) return;

    const adapted = buildConsultationOptionsFromCommerce({
      product,
      selection: effectiveSelection,
      locale: lang,
      visibilityContext,
      entryRoute,
    });

    if (!adapted.ok || !adapted.consultationOptions) return;

    onProceedToConsultation?.(adapted.consultationOptions, {
      product,
      selection: effectiveSelection,
      calculationOutcome: adapted.calculationOutcome,
      capability: adapted.capability,
    });
  };

  const todayIso = seoulToday();

  return (
    <div
      ref={hostRef}
      className="sez-qp"
      lang={lang}
      onClick={handleBackdropClick}
    >
      <div
        className="sez-qp__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sez-qp-title"
      >
        <div className="sez-qp__mobile-grabber" aria-hidden="true">
          <span />
        </div>

        {/* Sticky Top Bar */}
        <header className="sez-qp__topbar">
          <div className="sez-qp__topbar-badges">
            <span className="sez-qp__private-pill">
              <ShieldCheck size={13} aria-hidden="true" />
              {copy.privateGuarantee}
            </span>
            {product.isIllustrative && (
              <span className="sez-qp__illustrative-pill">
                <Sparkles size={12} aria-hidden="true" />
                {copy.illustrativeBadge}
              </span>
            )}
          </div>

          <button
            type="button"
            className="sez-qp__close-btn"
            data-qp-initial-focus
            aria-label={copy.closeAria}
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content Body (`data-lenis-prevent` keeps wheel scroll inside drawer) */}
        <div className="sez-qp__scroll-body" data-lenis-prevent>
          {heroImage?.src && (
            <div className="sez-qp__hero-media">
              <img
                src={heroImage.src}
                alt={resolveLocalized(heroImage.alt, lang)}
                decoding="async"
              />
              {durationLabel && (
                <span className="sez-qp__duration-tag">{durationLabel}</span>
              )}
            </div>
          )}

          <div className="sez-qp__content">
            <div className="sez-qp__intro">
              <ProductCode product={product} locale={lang}/>
              <h2 id="sez-qp-title" className="sez-qp__title">
                {resolveLocalized(product.title, lang)}
              </h2>
              <p className="sez-qp__subtitle">
                {resolveLocalized(product.subtitle, lang)}
              </p>
              {!formattedStarting.isQuoteRequired && (
                <p className="sez-qp__starting-ref">
                  <strong>{formattedStarting.primaryText}</strong>
                  <span> · {formattedStarting.basisText}</span>
                </p>
              )}
              <p className="sez-qp__description">
                {resolveLocalized(product.description, lang)}
              </p>
            </div>

            {/* Interactive Configuration Controls */}
            <section
              className="sez-qp__config-box"
              aria-labelledby="sez-qp-config-heading"
            >
              <div className="sez-qp__config-header">
                <h3 id="sez-qp-config-heading" className="sez-qp__section-title">
                  {copy.configurationHeading}
                </h3>
                {onResetSelection && (
                  <button
                    type="button"
                    className="sez-qp__reset-btn"
                    onClick={onResetSelection}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>{copy.resetBtn}</span>
                  </button>
                )}
              </div>

              {/* Product-Configured Option Groups */}
              {Array.isArray(product.optionGroups) &&
                product.optionGroups.map((group) => {
                  const chosen = effectiveSelection.options?.[group.id];
                  const isMulti = group.kind === OPTION_GROUP_KINDS.MULTI_ADDON;

                  return (
                    <div key={group.id} className="sez-qp__option-group">
                      <span className="sez-qp__field-label">
                        {resolveLocalized(group.label, lang)}
                      </span>
                      <div className="sez-qp__option-list">
                        {group.options.map((opt) => {
                          const isSelected = isMulti
                            ? Array.isArray(chosen) && chosen.includes(opt.id)
                            : chosen === opt.id;

                          const effectAmount = opt.priceEffect?.amount || 0;
                          const effectText =
                            opt.priceEffect?.type === 'NONE'
                              ? copy.optionIncludedFree
                              : opt.priceEffect?.type === 'MULTIPLIER'
                                ? `×${effectAmount}`
                                : effectAmount > 0
                                  ? opt.priceEffect?.type === 'REPLACE_UNIT_PRICE'
                                    ? formatKrwAmount(effectAmount, lang)
                                    : `+${formatKrwAmount(effectAmount, lang)}`
                                  : '';

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              className={`sez-qp__option-card${
                                isSelected ? ' sez-qp__option-card--selected' : ''
                              }`}
                              aria-pressed={isSelected}
                              onClick={() => onSelectOption?.(group.id, opt.id)}
                            >
                              <span className="sez-qp__option-check" aria-hidden="true">
                                {isSelected && <Check size={13} strokeWidth={2.6} />}
                              </span>
                              <span className="sez-qp__option-label">
                                {resolveLocalized(opt.label, lang)}
                              </span>
                              {!formattedStarting.isQuoteRequired && effectText && (
                                <span className="sez-qp__option-price">{effectText}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

              {/* Quantity / Traveler Steppers Driven by Pricing Model */}
              {(model === PRICING_MODELS.TIERED_PER_PERSON ||
                model === PRICING_MODELS.PER_PERSON ||
                model === PRICING_MODELS.QUOTE_ONLY) && (
                <div className="sez-qp__stepper-stack">
                  <div className="sez-qp__stepper-row">
                    <div className="sez-qp__stepper-info">
                      <span className="sez-qp__stepper-title">
                        <Users size={15} aria-hidden="true" />
                        {copy.adultsLabel}
                      </span>
                      <span className="sez-qp__stepper-sub">{copy.adultsSub}</span>
                    </div>
                    <div className="sez-qp__stepper-controls">
                      <button
                        type="button"
                        className="sez-qp__step-btn"
                        aria-label={copy.decreaseAria}
                        disabled={(effectiveSelection.adults || 1) <= 1}
                        onClick={() =>
                          onChangeAdults?.((effectiveSelection.adults || 2) - 1)
                        }
                      >
                        <Minus size={15} aria-hidden="true" />
                      </button>
                      <span className="sez-qp__step-value" data-testid="qp-adults-value">
                        {effectiveSelection.adults || 2}
                      </span>
                      <button
                        type="button"
                        className="sez-qp__step-btn"
                        aria-label={copy.increaseAria}
                        disabled={(effectiveSelection.adults || 1) >= 20}
                        onClick={() =>
                          onChangeAdults?.((effectiveSelection.adults || 2) + 1)
                        }
                      >
                        <Plus size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {childPolicy?.enabled && (
                    <div className="sez-qp__stepper-row">
                      <div className="sez-qp__stepper-info">
                        <span className="sez-qp__stepper-title">{copy.childrenLabel}</span>
                        <span className="sez-qp__stepper-sub">{copy.childrenSub}</span>
                      </div>
                      <div className="sez-qp__stepper-controls">
                        <button
                          type="button"
                          className="sez-qp__step-btn"
                          aria-label={copy.decreaseAria}
                          disabled={(effectiveSelection.children || 0) <= 0}
                          onClick={() =>
                            onChangeChildren?.((effectiveSelection.children || 0) - 1)
                          }
                        >
                          <Minus size={15} aria-hidden="true" />
                        </button>
                        <span
                          className="sez-qp__step-value"
                          data-testid="qp-children-value"
                        >
                          {effectiveSelection.children || 0}
                        </span>
                        <button
                          type="button"
                          className="sez-qp__step-btn"
                          aria-label={copy.increaseAria}
                          disabled={(effectiveSelection.children || 0) >= 10}
                          onClick={() =>
                            onChangeChildren?.((effectiveSelection.children || 0) + 1)
                          }
                        >
                          <Plus size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Height-Band Selectors When Configured on Product */}
                  {childPolicy?.enabled &&
                    childPolicy.mode === 'HEIGHT_BANDS' &&
                    (effectiveSelection.children || 0) > 0 &&
                    Array.isArray(childPolicy.bands) && (
                      <div className="sez-qp__child-bands">
                        {Array.from(
                          { length: effectiveSelection.children || 0 },
                          (_, idx) => {
                            const currentCm =
                              effectiveSelection.childHeightsCm?.[idx] ?? 110;

                            return (
                              <div
                                key={`child-band-${idx}`}
                                className="sez-qp__child-band-row"
                              >
                                <label
                                  htmlFor={`qp-child-height-${idx}`}
                                  className="sez-qp__child-band-label"
                                >
                                  {copy.childHeightLabelPrefix} {idx + 1}
                                </label>
                                <select
                                  id={`qp-child-height-${idx}`}
                                  className="sez-qp__select"
                                  value={
                                    childPolicy.bands.find(
                                      (b) =>
                                        currentCm >= b.minHeightCm &&
                                        currentCm <= b.maxHeightCm
                                    )?.id || childPolicy.bands[0].id
                                  }
                                  onChange={(e) => {
                                    const band = childPolicy.bands.find(
                                      (b) => b.id === e.target.value
                                    );
                                    if (band) {
                                      const repHeight = Math.round(
                                        (band.minHeightCm + band.maxHeightCm) / 2
                                      );
                                      onChangeChildHeight?.(idx, repHeight);
                                    }
                                  }}
                                >
                                  {childPolicy.bands.map((band) => (
                                    <option key={band.id} value={band.id}>
                                      {resolveLocalized(band.label, lang)}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            );
                          }
                        )}
                      </div>
                    )}
                </div>
              )}

              {model === PRICING_MODELS.PER_VEHICLE && (
                <div className="sez-qp__stepper-stack">
                  <div className="sez-qp__stepper-row">
                    <div className="sez-qp__stepper-info">
                      <span className="sez-qp__stepper-title">
                        <Users size={15} aria-hidden="true" />
                        {copy.passengersLabel}
                      </span>
                      <span className="sez-qp__stepper-sub">{copy.passengersSub}</span>
                    </div>
                    <div className="sez-qp__stepper-controls">
                      <button
                        type="button"
                        className="sez-qp__step-btn"
                        aria-label={copy.decreaseAria}
                        disabled={(effectiveSelection.passengers || 1) <= 1}
                        onClick={() =>
                          onChangePassengers?.(
                            (effectiveSelection.passengers || 2) - 1
                          )
                        }
                      >
                        <Minus size={15} aria-hidden="true" />
                      </button>
                      <span
                        className="sez-qp__step-value"
                        data-testid="qp-passengers-value"
                      >
                        {effectiveSelection.passengers || 2}
                      </span>
                      <button
                        type="button"
                        className="sez-qp__step-btn"
                        aria-label={copy.increaseAria}
                        disabled={(effectiveSelection.passengers || 1) >= 20}
                        onClick={() =>
                          onChangePassengers?.(
                            (effectiveSelection.passengers || 2) + 1
                          )
                        }
                      >
                        <Plus size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {(product.pricingConfig?.maxVehicles || 1) >
                    (product.pricingConfig?.minVehicles || 1) && (
                    <div className="sez-qp__stepper-row">
                      <div className="sez-qp__stepper-info">
                        <span className="sez-qp__stepper-title">{copy.vehiclesLabel}</span>
                        <span className="sez-qp__stepper-sub">{copy.vehiclesSub}</span>
                      </div>
                      <div className="sez-qp__stepper-controls">
                        <button
                          type="button"
                          className="sez-qp__step-btn"
                          aria-label={copy.decreaseAria}
                          disabled={(effectiveSelection.vehicles || 1) <= 1}
                          onClick={() =>
                            onChangeVehicles?.((effectiveSelection.vehicles || 1) - 1)
                          }
                        >
                          <Minus size={15} aria-hidden="true" />
                        </button>
                        <span className="sez-qp__step-value">
                          {effectiveSelection.vehicles || 1}
                        </span>
                        <button
                          type="button"
                          className="sez-qp__step-btn"
                          aria-label={copy.increaseAria}
                          disabled={(effectiveSelection.vehicles || 1) >= 5}
                          onClick={() =>
                            onChangeVehicles?.((effectiveSelection.vehicles || 1) + 1)
                          }
                        >
                          <Plus size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {model === PRICING_MODELS.PER_UNIT && (
                <div className="sez-qp__stepper-stack">
                  <div className="sez-qp__stepper-row">
                    <div className="sez-qp__stepper-info">
                      <span className="sez-qp__stepper-title">{copy.quantityLabel}</span>
                      <span className="sez-qp__stepper-sub">{copy.quantitySub}</span>
                    </div>
                    <div className="sez-qp__stepper-controls">
                      <button
                        type="button"
                        className="sez-qp__step-btn"
                        aria-label={copy.decreaseAria}
                        disabled={(effectiveSelection.quantity || 1) <= 1}
                        onClick={() =>
                          onChangeQuantity?.((effectiveSelection.quantity || 1) - 1)
                        }
                      >
                        <Minus size={15} aria-hidden="true" />
                      </button>
                      <span
                        className="sez-qp__step-value"
                        data-testid="qp-quantity-value"
                      >
                        {effectiveSelection.quantity || 1}
                      </span>
                      <button
                        type="button"
                        className="sez-qp__step-btn"
                        aria-label={copy.increaseAria}
                        disabled={(effectiveSelection.quantity || 1) >= 25}
                        onClick={() =>
                          onChangeQuantity?.((effectiveSelection.quantity || 1) + 1)
                        }
                      >
                        <Plus size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Optional Departure / Service Date Picker */}
              <div className="sez-qp__date-field">
                <label htmlFor="sez-qp-date-input" className="sez-qp__field-label">
                  <Calendar size={14} aria-hidden="true" />
                  <span>{copy.dateLabel}</span>
                  <span className="sez-qp__optional-note">{copy.dateOptional}</span>
                </label>
                <input
                  id="sez-qp-date-input"
                  type="date"
                  min={todayIso}
                  className="sez-qp__date-input"
                  value={effectiveSelection.requestedDate || ''}
                  onChange={(e) => onChangeRequestedDate?.(e.target.value)}
                />
              </div>

              {/* Transparent Line-Item Breakdown */}
              {outcome.status === CALCULATION_STATUS.ESTIMATED_PRICE &&
                visibleBreakdown.length > 0 && (
                  <div className="sez-qp__breakdown">
                    <span className="sez-qp__breakdown-title">
                      {copy.breakdownHeading}
                    </span>
                    <ul className="sez-qp__breakdown-list">
                      {visibleBreakdown.map((item, idx) => {
                        const itemText =
                          item.subtotal === null
                            ? `×${item.quantity}`
                            : item.subtotal === 0
                              ? copy.optionIncludedFree
                              : formatKrwAmount(item.subtotal, lang);

                        return (
                          <li key={`${item.code}-${idx}`}>
                            <span>
                              {formatBreakdownItemLabel(item, product, lang, copy)}
                            </span>
                            <strong>{itemText}</strong>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

              {reasonExplanation && (
                <p className="sez-qp__reason-banner" role="status">
                  {reasonExplanation}
                </p>
              )}
            </section>

            {/* Highlights & Inclusions */}
            {highlights.length > 0 && (
              <section className="sez-qp__info-block">
                <h3 className="sez-qp__section-title">{copy.highlightsHeading}</h3>
                <ul className="sez-qp__bullet-list">
                  {highlights.map((item, idx) => (
                    <li key={`qp-hl-${idx}`}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            <div className="sez-qp__inclusions-grid">
              {includedList.length > 0 && (
                <section className="sez-qp__info-block">
                  <h3 className="sez-qp__section-title">{copy.includedHeading}</h3>
                  <ul className="sez-qp__bullet-list sez-qp__bullet-list--included">
                    {includedList.map((item, idx) => (
                      <li key={`qp-inc-${idx}`}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              {excludedList.length > 0 && (
                <section className="sez-qp__info-block">
                  <h3 className="sez-qp__section-title">{copy.excludedHeading}</h3>
                  <ul className="sez-qp__bullet-list sez-qp__bullet-list--excluded">
                    {excludedList.map((item, idx) => (
                      <li key={`qp-exc-${idx}`}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {voucherTerms.length > 0 && (
              <section className="sez-qp__info-block">
                <h3 className="sez-qp__section-title">{copy.voucherTermsHeading}</h3>
                <ul className="sez-qp__bullet-list">
                  {voucherTerms.map((term, idx) => (
                    <li key={`qp-vt-${idx}`}>{term}</li>
                  ))}
                </ul>
              </section>
            )}

            {product.isIllustrative && (
              <p className="sez-qp__illustrative-note">
                {formatIllustrativeNotice(lang)}
              </p>
            )}
          </div>
        </div>

        {/* Sticky Bottom Price Summary & Resolved Consultation Action */}
        <footer className="sez-qp__footer">
          <div className="sez-qp__footer-summary">
            <div className="sez-qp__total-group">
              <span
                className="sez-qp__total-primary"
                data-testid="qp-total-primary"
              >
                {formattedOutcome.primaryText}
              </span>
              {!formattedOutcome.isQuoteRequired && (
                <span className="sez-qp__total-basis">
                  {formattedOutcome.basisText}
                </span>
              )}
            </div>

            {resolvedDetailRoute && (
              <a href={resolvedDetailRoute} className="sez-qp__detail-link">
                <span>{copy.viewFullPageCta}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
          </div>

          <button
            type="button"
            className="sez-qp__cta-btn"
            data-testid="qp-primary-cta"
            disabled={isUnavailable}
            onClick={handlePrimaryAction}
          >
            <span>
              {isUnavailable
                ? copy.unavailableCta
                : formattedOutcome.isQuoteRequired
                  ? copy.quoteConsultCta
                  : copy.primaryConsultCta}
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>

          <p className="sez-qp__action-hint">{copy.previewActionHint}</p>
        </footer>
      </div>
    </div>
  );
};

export default ProductQuickPreview;
