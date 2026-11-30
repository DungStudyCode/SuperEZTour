import { PRICE_BASIS_TYPES } from '../catalog/productSchema.js';
import { CALCULATION_STATUS } from './priceCalculator.js';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Pure Korean & Vietnamese KRW Price Formatter
 *
 * Conventions:
 * - Korean ('ko'):     890,000원 | 890,000원~ | 1인 기준 | 1대 기준 | 1매 기준 | 예상 총액 | 맞춤 견적 필요
 * - Vietnamese ('vi'): 890.000 KRW | Từ 890.000 KRW | Giá / khách | Giá / xe | Giá / đơn vị | Tổng tạm tính | Cần báo giá riêng
 *
 * Never performs pricing math, never converts KRW to VND, and never outputs
 * malformed strings such as "NaN원", "undefined원", "null KRW", or "0원".
 */

function resolveLocale(locale) {
  return locale === 'vi' ? 'vi' : 'ko';
}

function isValidPayableKrw(amount) {
  return typeof amount === 'number' && Number.isSafeInteger(amount) && amount > 0;
}

function formatIntegerGrouping(amount, separator) {
  const digits = String(amount);
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
}

/**
 * Formats a positive safe integer KRW amount.
 * Returns `null` when the amount is missing, zero, negative, NaN, float, or unsafe.
 */
export function formatKrwAmount(amount, locale = 'ko') {
  if (!isValidPayableKrw(amount)) {
    return null;
  }
  const lang = resolveLocale(locale);
  if (lang === 'vi') {
    return `${formatIntegerGrouping(amount, '.')} KRW`;
  }
  return `${formatIntegerGrouping(amount, ',')}원`;
}

export function formatQuoteRequired(locale = 'ko') {
  return resolveLocale(locale) === 'vi' ? 'Cần báo giá riêng' : '맞춤 견적 필요';
}

export function getEstimatedTotalLabel(locale = 'ko') {
  return resolveLocale(locale) === 'vi' ? 'Tổng tạm tính' : '예상 총액';
}

export function formatStartingPrice(amount, locale = 'ko') {
  const formatted = formatKrwAmount(amount, locale);
  if (!formatted) {
    return formatQuoteRequired(locale);
  }
  const lang = resolveLocale(locale);
  return lang === 'vi' ? `Từ ${formatted}` : `${formatted}~`;
}

export function formatEstimatedTotal(amount, locale = 'ko') {
  const formatted = formatKrwAmount(amount, locale);
  if (!formatted) {
    return formatQuoteRequired(locale);
  }
  const label = getEstimatedTotalLabel(locale);
  return `${label} ${formatted}`;
}

export function formatPriceBasis(basisDescriptor = {}, locale = 'ko') {
  const lang = resolveLocale(locale);
  const basisType =
    typeof basisDescriptor === 'string'
      ? basisDescriptor
      : basisDescriptor?.basisType;
  const basisGroupSize =
    typeof basisDescriptor === 'object' && basisDescriptor !== null
      ? basisDescriptor.basisGroupSize
      : null;

  const hasValidGroupSize =
    typeof basisGroupSize === 'number' &&
    Number.isSafeInteger(basisGroupSize) &&
    basisGroupSize > 0;

  if (basisType === PRICE_BASIS_TYPES.PER_PERSON) {
    if (lang === 'vi') {
      return hasValidGroupSize
        ? `Giá / khách (nhóm ${basisGroupSize} khách)`
        : 'Giá / khách';
    }
    return hasValidGroupSize ? `1인 기준 (${basisGroupSize}인 출발)` : '1인 기준';
  }

  if (basisType === PRICE_BASIS_TYPES.PER_VEHICLE) {
    return lang === 'vi' ? 'Giá / xe' : '1대 기준';
  }

  if (basisType === PRICE_BASIS_TYPES.PER_UNIT) {
    return lang === 'vi' ? 'Giá / đơn vị' : '1매 기준';
  }

  return formatQuoteRequired(lang);
}

export function formatIllustrativeNotice(locale = 'ko') {
  return resolveLocale(locale) === 'vi'
    ? 'Giá minh họa · Báo giá thực tế phụ thuộc ngày khởi hành và tùy chọn dịch vụ.'
    : '예시 요금 · 실제 견적은 출발일 및 선택 조건에 따라 안내됩니다.';
}

/**
 * Formats a structured calculation outcome produced by `priceCalculator.js`
 * without performing any arithmetic.
 */
export function formatCalculationOutcome(outcome, locale = 'ko') {
  const lang = resolveLocale(locale);

  if (!outcome || typeof outcome !== 'object') {
    return Object.freeze({
      primaryText: formatQuoteRequired(lang),
      amountText: null,
      basisText: formatQuoteRequired(lang),
      illustrativeNoticeText: null,
      isQuoteRequired: true,
    });
  }

  const noticeText = outcome.isIllustrative ? formatIllustrativeNotice(lang) : null;

  if (
    outcome.status === CALCULATION_STATUS.STARTING_PRICE &&
    isValidPayableKrw(outcome.amount)
  ) {
    return Object.freeze({
      primaryText: formatStartingPrice(outcome.amount, lang),
      amountText: formatKrwAmount(outcome.amount, lang),
      basisText: formatPriceBasis(outcome, lang),
      illustrativeNoticeText: noticeText,
      isQuoteRequired: false,
    });
  }

  if (
    outcome.status === CALCULATION_STATUS.ESTIMATED_PRICE &&
    isValidPayableKrw(outcome.amount)
  ) {
    return Object.freeze({
      primaryText: formatEstimatedTotal(outcome.amount, lang),
      amountText: formatKrwAmount(outcome.amount, lang),
      basisText: formatPriceBasis(outcome, lang),
      illustrativeNoticeText: noticeText,
      isQuoteRequired: false,
    });
  }

  return Object.freeze({
    primaryText: formatQuoteRequired(lang),
    amountText: null,
    basisText: formatQuoteRequired(lang),
    illustrativeNoticeText: noticeText,
    isQuoteRequired: true,
  });
}
