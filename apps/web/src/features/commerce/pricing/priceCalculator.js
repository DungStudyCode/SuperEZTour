import { isValidCalendarDate } from '@superez/contracts';
import {
  OPTION_GROUP_KINDS,
  OPTION_PRICE_EFFECT_TYPES,
  PRICE_BASIS_TYPES,
  PRICING_MODELS,
  validateProduct,
} from '../catalog/productSchema.js';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Pure Integer KRW Pricing Engine
 *
 * Deterministic, side-effect-free calculation engine supporting:
 * - TIERED_PER_PERSON
 * - PER_PERSON
 * - PER_VEHICLE
 * - PER_UNIT
 * - QUOTE_ONLY
 *
 * Never mutates inputs. Never emits CONFIRMED_PRICE, NaN, float values, or <= 0 payable totals.
 */

export const CALCULATION_STATUS = Object.freeze({
  STARTING_PRICE: 'STARTING_PRICE',
  ESTIMATED_PRICE: 'ESTIMATED_PRICE',
  QUOTE_REQUIRED: 'QUOTE_REQUIRED',
  INCOMPLETE_SELECTION: 'INCOMPLETE_SELECTION',
  INVALID_SELECTION: 'INVALID_SELECTION',
});

export const PRICING_REASON_CODES = Object.freeze({
  INVALID_PRODUCT_CONFIGURATION: 'INVALID_PRODUCT_CONFIGURATION',
  PRODUCT_QUOTE_ONLY: 'PRODUCT_QUOTE_ONLY',
  MISSING_SELECTION: 'MISSING_SELECTION',
  INVALID_SELECTION_OBJECT: 'INVALID_SELECTION_OBJECT',
  CALLER_PRICE_OVERRIDE_FORBIDDEN: 'CALLER_PRICE_OVERRIDE_FORBIDDEN',
  UNKNOWN_SELECTION_FIELD: 'UNKNOWN_SELECTION_FIELD',
  INVALID_REQUESTED_DATE: 'INVALID_REQUESTED_DATE',
  INVALID_OPTIONS_MAP: 'INVALID_OPTIONS_MAP',
  UNKNOWN_OPTION_GROUP: 'UNKNOWN_OPTION_GROUP',
  MISSING_REQUIRED_OPTION: 'MISSING_REQUIRED_OPTION',
  UNKNOWN_OPTION_VALUE: 'UNKNOWN_OPTION_VALUE',
  INVALID_MULTI_OPTION_VALUE: 'INVALID_MULTI_OPTION_VALUE',
  MISSING_ADULT_COUNT: 'MISSING_ADULT_COUNT',
  INVALID_ADULT_COUNT: 'INVALID_ADULT_COUNT',
  INVALID_CHILD_COUNT: 'INVALID_CHILD_COUNT',
  GROUP_BELOW_MINIMUM_SIZE: 'GROUP_BELOW_MINIMUM_SIZE',
  GROUP_SIZE_REQUIRES_QUOTE: 'GROUP_SIZE_REQUIRES_QUOTE',
  CHILD_PRICING_REQUIRES_QUOTE: 'CHILD_PRICING_REQUIRES_QUOTE',
  MISSING_CHILD_HEIGHTS: 'MISSING_CHILD_HEIGHTS',
  CHILD_HEIGHT_COUNT_MISMATCH: 'CHILD_HEIGHT_COUNT_MISMATCH',
  INVALID_CHILD_HEIGHT: 'INVALID_CHILD_HEIGHT',
  UNSUPPORTED_CHILD_HEIGHT: 'UNSUPPORTED_CHILD_HEIGHT',
  MISSING_PASSENGER_COUNT: 'MISSING_PASSENGER_COUNT',
  INVALID_PASSENGER_COUNT: 'INVALID_PASSENGER_COUNT',
  INVALID_VEHICLE_COUNT: 'INVALID_VEHICLE_COUNT',
  VEHICLE_QUANTITY_REQUIRES_QUOTE: 'VEHICLE_QUANTITY_REQUIRES_QUOTE',
  VEHICLE_CAPACITY_EXCEEDED: 'VEHICLE_CAPACITY_EXCEEDED',
  MISSING_QUANTITY: 'MISSING_QUANTITY',
  INVALID_QUANTITY: 'INVALID_QUANTITY',
  QUANTITY_OUT_OF_RANGE: 'QUANTITY_OUT_OF_RANGE',
  ARITHMETIC_OVERFLOW: 'ARITHMETIC_OVERFLOW',
  NON_POSITIVE_ESTIMATE: 'NON_POSITIVE_ESTIMATE',
});

const FORBIDDEN_PRICE_OVERRIDE_KEYS = new Set([
  'price',
  'unitPrice',
  'amount',
  'total',
  'discount',
  'customPrice',
  'overridePrice',
  'currency',
]);

const ALLOWED_SELECTION_KEYS_BY_MODEL = Object.freeze({
  [PRICING_MODELS.TIERED_PER_PERSON]: new Set([
    'adults',
    'children',
    'childHeightsCm',
    'options',
    'requestedDate',
  ]),
  [PRICING_MODELS.PER_PERSON]: new Set([
    'adults',
    'children',
    'childHeightsCm',
    'options',
    'requestedDate',
  ]),
  [PRICING_MODELS.PER_VEHICLE]: new Set([
    'passengers',
    'vehicles',
    'options',
    'requestedDate',
  ]),
  [PRICING_MODELS.PER_UNIT]: new Set([
    'quantity',
    'options',
    'requestedDate',
  ]),
  [PRICING_MODELS.QUOTE_ONLY]: new Set([
    'adults',
    'children',
    'passengers',
    'quantity',
    'options',
    'requestedDate',
  ]),
});

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function safeAdd(a, b) {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
    return { ok: false, value: null };
  }
  const sum = a + b;
  if (!Number.isSafeInteger(sum)) {
    return { ok: false, value: null };
  }
  return { ok: true, value: sum };
}

function safeMultiply(a, b) {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
    return { ok: false, value: null };
  }
  const product = a * b;
  if (!Number.isSafeInteger(product)) {
    return { ok: false, value: null };
  }
  return { ok: true, value: product };
}

function makeOutcome({
  status,
  amount = null,
  unitAmount = null,
  basisType = PRICE_BASIS_TYPES.QUOTE_ONLY,
  basisGroupSize = null,
  isIllustrative = true,
  breakdown = [],
  reasonCode = null,
}) {
  return Object.freeze({
    status,
    currency: 'KRW',
    amount,
    unitAmount,
    basisType,
    basisGroupSize,
    isIllustrative: Boolean(isIllustrative),
    breakdown: Object.freeze(breakdown.map((item) => Object.freeze({ ...item }))),
    reasonCode,
  });
}

function resolveModelBasisType(model) {
  switch (model) {
    case PRICING_MODELS.TIERED_PER_PERSON:
    case PRICING_MODELS.PER_PERSON:
      return PRICE_BASIS_TYPES.PER_PERSON;
    case PRICING_MODELS.PER_VEHICLE:
      return PRICE_BASIS_TYPES.PER_VEHICLE;
    case PRICING_MODELS.PER_UNIT:
      return PRICE_BASIS_TYPES.PER_UNIT;
    default:
      return PRICE_BASIS_TYPES.QUOTE_ONLY;
  }
}

/**
 * Returns the structured starting-price descriptor for a product card or header
 * without requiring interactive option selection.
 */
export function getProductStartingPrice(product) {
  const validation = validateProduct(product);
  if (!validation.valid) {
    return makeOutcome({
      status: CALCULATION_STATUS.INVALID_SELECTION,
      isIllustrative: product?.isIllustrative ?? true,
      reasonCode: PRICING_REASON_CODES.INVALID_PRODUCT_CONFIGURATION,
    });
  }

  const { pricingConfig, isIllustrative } = product;
  const basisType = resolveModelBasisType(pricingConfig.model);

  if (pricingConfig.model === PRICING_MODELS.QUOTE_ONLY) {
    return makeOutcome({
      status: CALCULATION_STATUS.QUOTE_REQUIRED,
      basisType: PRICE_BASIS_TYPES.QUOTE_ONLY,
      isIllustrative,
      reasonCode: PRICING_REASON_CODES.PRODUCT_QUOTE_ONLY,
    });
  }

  if (!Number.isSafeInteger(pricingConfig.startingPrice) || pricingConfig.startingPrice <= 0) {
    return makeOutcome({
      status: CALCULATION_STATUS.INVALID_SELECTION,
      basisType,
      isIllustrative,
      reasonCode: PRICING_REASON_CODES.INVALID_PRODUCT_CONFIGURATION,
    });
  }

  return makeOutcome({
    status: CALCULATION_STATUS.STARTING_PRICE,
    amount: pricingConfig.startingPrice,
    unitAmount: pricingConfig.startingPrice,
    basisType,
    basisGroupSize:
      pricingConfig.model === PRICING_MODELS.TIERED_PER_PERSON
        ? pricingConfig.basisGroupSize
        : null,
    isIllustrative,
    reasonCode: null,
  });
}

function resolveValidatedOptions(product, rawOptionsMap) {
  const optionGroups = product.optionGroups || [];
  const allowedIds = new Set(
    product.pricingConfig.allowedOptionGroupIds ??
      optionGroups.map((g) => g.id)
  );
  const groupById = new Map(optionGroups.map((g) => [g.id, g]));

  if (rawOptionsMap !== undefined && rawOptionsMap !== null && !isPlainObject(rawOptionsMap)) {
    return {
      ok: false,
      status: CALCULATION_STATUS.INVALID_SELECTION,
      reasonCode: PRICING_REASON_CODES.INVALID_OPTIONS_MAP,
    };
  }

  const provided = rawOptionsMap || {};

  for (const key of Object.keys(provided)) {
    if (!allowedIds.has(key) || !groupById.has(key)) {
      return {
        ok: false,
        status: CALCULATION_STATUS.INVALID_SELECTION,
        reasonCode: PRICING_REASON_CODES.UNKNOWN_OPTION_GROUP,
      };
    }
  }

  const resolvedSelections = new Map();

  for (const groupId of allowedIds) {
    const group = groupById.get(groupId);
    if (!group) continue;

    const rawVal = provided[groupId];
    const isMissing =
      rawVal === undefined ||
      rawVal === null ||
      rawVal === '' ||
      (Array.isArray(rawVal) && rawVal.length === 0);

    if (isMissing) {
      if (group.required) {
        return {
          ok: false,
          status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
          reasonCode: PRICING_REASON_CODES.MISSING_REQUIRED_OPTION,
        };
      }
      continue;
    }

    const optionById = new Map(group.options.map((opt) => [opt.id, opt]));

    if (group.kind === OPTION_GROUP_KINDS.SINGLE_SELECT) {
      if (typeof rawVal !== 'string' || !optionById.has(rawVal)) {
        return {
          ok: false,
          status: CALCULATION_STATUS.INVALID_SELECTION,
          reasonCode: PRICING_REASON_CODES.UNKNOWN_OPTION_VALUE,
        };
      }
      resolvedSelections.set(groupId, [optionById.get(rawVal)]);
    } else if (group.kind === OPTION_GROUP_KINDS.MULTI_ADDON) {
      if (!Array.isArray(rawVal)) {
        return {
          ok: false,
          status: CALCULATION_STATUS.INVALID_SELECTION,
          reasonCode: PRICING_REASON_CODES.INVALID_MULTI_OPTION_VALUE,
        };
      }
      const uniqueIds = new Set();
      const chosen = [];
      for (const id of rawVal) {
        if (typeof id !== 'string' || !optionById.has(id)) {
          return {
            ok: false,
            status: CALCULATION_STATUS.INVALID_SELECTION,
            reasonCode: PRICING_REASON_CODES.UNKNOWN_OPTION_VALUE,
          };
        }
        if (uniqueIds.has(id)) {
          return {
            ok: false,
            status: CALCULATION_STATUS.INVALID_SELECTION,
            reasonCode: PRICING_REASON_CODES.INVALID_MULTI_OPTION_VALUE,
          };
        }
        uniqueIds.add(id);
        chosen.push(optionById.get(id));
      }
      resolvedSelections.set(groupId, chosen);
    }
  }

  return { ok: true, resolvedSelections };
}

function calculateChildrenComponent(childPolicy, childrenCount, childHeightsCm, adultUnitPrice) {
  if (childrenCount === 0) {
    return {
      ok: true,
      childrenTotal: 0,
      adultEquivalentChildren: 0,
      breakdownItems: [],
    };
  }

  if (!childPolicy || childPolicy.enabled !== true) {
    return {
      ok: false,
      status: CALCULATION_STATUS.QUOTE_REQUIRED,
      reasonCode: PRICING_REASON_CODES.CHILD_PRICING_REQUIRES_QUOTE,
    };
  }

  if (childPolicy.mode === 'FLAT') {
    const mult = safeMultiply(childPolicy.unitPrice, childrenCount);
    if (!mult.ok) {
      return {
        ok: false,
        status: CALCULATION_STATUS.INVALID_SELECTION,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      };
    }
    return {
      ok: true,
      childrenTotal: mult.value,
      adultEquivalentChildren: 0,
      breakdownItems: [
        {
          code: 'CHILDREN_FLAT',
          quantity: childrenCount,
          unitAmount: childPolicy.unitPrice,
          subtotal: mult.value,
        },
      ],
    };
  }

  if (childPolicy.mode === 'HEIGHT_BANDS') {
    if (childHeightsCm === undefined || childHeightsCm === null) {
      return {
        ok: false,
        status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
        reasonCode: PRICING_REASON_CODES.MISSING_CHILD_HEIGHTS,
      };
    }
    if (!Array.isArray(childHeightsCm)) {
      return {
        ok: false,
        status: CALCULATION_STATUS.INVALID_SELECTION,
        reasonCode: PRICING_REASON_CODES.INVALID_CHILD_HEIGHT,
      };
    }
    if (childHeightsCm.length !== childrenCount) {
      return {
        ok: false,
        status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
        reasonCode: PRICING_REASON_CODES.CHILD_HEIGHT_COUNT_MISMATCH,
      };
    }

    let runningTotal = 0;
    let adultEquivalentChildren = 0;
    const breakdownItems = [];

    for (let i = 0; i < childHeightsCm.length; i += 1) {
      const h = childHeightsCm[i];
      if (!Number.isSafeInteger(h) || h < 0) {
        return {
          ok: false,
          status: CALCULATION_STATUS.INVALID_SELECTION,
          reasonCode: PRICING_REASON_CODES.INVALID_CHILD_HEIGHT,
        };
      }

      const matchedBand = childPolicy.bands.find(
        (band) => h >= band.minHeightCm && h <= band.maxHeightCm
      );
      if (!matchedBand) {
        return {
          ok: false,
          status: CALCULATION_STATUS.QUOTE_REQUIRED,
          reasonCode: PRICING_REASON_CODES.UNSUPPORTED_CHILD_HEIGHT,
        };
      }

      const bandUnitAmount =
        matchedBand.pricingRule === 'ADULT_UNIT_PRICE'
          ? adultUnitPrice
          : matchedBand.unitPrice;

      if (matchedBand.pricingRule === 'ADULT_UNIT_PRICE') {
        adultEquivalentChildren += 1;
      }

      const nextSum = safeAdd(runningTotal, bandUnitAmount);
      if (!nextSum.ok) {
        return {
          ok: false,
          status: CALCULATION_STATUS.INVALID_SELECTION,
          reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
        };
      }
      runningTotal = nextSum.value;

      breakdownItems.push({
        code: `CHILD_BAND_${matchedBand.id}`,
        quantity: 1,
        unitAmount: bandUnitAmount,
        subtotal: bandUnitAmount,
      });
    }

    return {
      ok: true,
      childrenTotal: runningTotal,
      adultEquivalentChildren,
      breakdownItems,
    };
  }

  return {
    ok: false,
    status: CALCULATION_STATUS.INVALID_SELECTION,
    reasonCode: PRICING_REASON_CODES.INVALID_PRODUCT_CONFIGURATION,
  };
}

function applySecondaryOptions(
  currentTotal,
  resolvedSelections,
  excludedGroupIds,
  perPersonCount,
  breakdown
) {
  let total = currentTotal;
  let multiplier = 1;

  for (const [groupId, chosenOptions] of resolvedSelections.entries()) {
    if (excludedGroupIds.has(groupId)) continue;

    for (const opt of chosenOptions) {
      const { type, amount } = opt.priceEffect;
      if (type === OPTION_PRICE_EFFECT_TYPES.NONE) {
        breakdown.push({
          code: `OPTION_${opt.id}`,
          quantity: 1,
          unitAmount: 0,
          subtotal: 0,
        });
      } else if (type === OPTION_PRICE_EFFECT_TYPES.PER_PERSON_DELTA) {
        const mult = safeMultiply(amount, perPersonCount);
        if (!mult.ok) return { ok: false };
        const sum = safeAdd(total, mult.value);
        if (!sum.ok) return { ok: false };
        total = sum.value;
        breakdown.push({
          code: `OPTION_${opt.id}`,
          quantity: perPersonCount,
          unitAmount: amount,
          subtotal: mult.value,
        });
      } else if (type === OPTION_PRICE_EFFECT_TYPES.FLAT_DELTA) {
        const sum = safeAdd(total, amount);
        if (!sum.ok) return { ok: false };
        total = sum.value;
        breakdown.push({
          code: `OPTION_${opt.id}`,
          quantity: 1,
          unitAmount: amount,
          subtotal: amount,
        });
      } else if (type === OPTION_PRICE_EFFECT_TYPES.MULTIPLIER) {
        const nextMult = safeMultiply(multiplier, amount);
        if (!nextMult.ok) return { ok: false };
        multiplier = nextMult.value;
        breakdown.push({
          code: `MULTIPLIER_${opt.id}`,
          quantity: amount,
          unitAmount: null,
          subtotal: null,
        });
      }
    }
  }

  if (multiplier !== 1) {
    const scaled = safeMultiply(total, multiplier);
    if (!scaled.ok) return { ok: false };
    total = scaled.value;
  }

  return { ok: true, total };
}

/**
 * Pure product price calculation function.
 *
 * @param {object} product - Validated product object
 * @param {object} selection - Caller selection descriptor
 */
export function calculateProductPrice(product, selection) {
  const productCheck = validateProduct(product);
  if (!productCheck.valid) {
    return makeOutcome({
      status: CALCULATION_STATUS.INVALID_SELECTION,
      isIllustrative: product?.isIllustrative ?? true,
      reasonCode: PRICING_REASON_CODES.INVALID_PRODUCT_CONFIGURATION,
    });
  }

  const { pricingConfig, isIllustrative } = product;
  const { model } = pricingConfig;
  const basisType = resolveModelBasisType(model);

  if (selection !== undefined && selection !== null && !isPlainObject(selection)) {
    return makeOutcome({
      status: CALCULATION_STATUS.INVALID_SELECTION,
      basisType,
      isIllustrative,
      reasonCode: PRICING_REASON_CODES.INVALID_SELECTION_OBJECT,
    });
  }

  if (selection) {
    for (const key of Object.keys(selection)) {
      if (FORBIDDEN_PRICE_OVERRIDE_KEYS.has(key)) {
        return makeOutcome({
          status: CALCULATION_STATUS.INVALID_SELECTION,
          basisType,
          isIllustrative,
          reasonCode: PRICING_REASON_CODES.CALLER_PRICE_OVERRIDE_FORBIDDEN,
        });
      }
      const allowedKeys = ALLOWED_SELECTION_KEYS_BY_MODEL[model];
      if (allowedKeys && !allowedKeys.has(key)) {
        return makeOutcome({
          status: CALCULATION_STATUS.INVALID_SELECTION,
          basisType,
          isIllustrative,
          reasonCode: PRICING_REASON_CODES.UNKNOWN_SELECTION_FIELD,
        });
      }
    }

    if (
      selection.requestedDate !== undefined &&
      selection.requestedDate !== null &&
      selection.requestedDate !== ''
    ) {
      if (!isValidCalendarDate(selection.requestedDate)) {
        return makeOutcome({
          status: CALCULATION_STATUS.INVALID_SELECTION,
          basisType,
          isIllustrative,
          reasonCode: PRICING_REASON_CODES.INVALID_REQUESTED_DATE,
        });
      }
    }
  }

  if (model === PRICING_MODELS.QUOTE_ONLY) {
    return makeOutcome({
      status: CALCULATION_STATUS.QUOTE_REQUIRED,
      basisType: PRICE_BASIS_TYPES.QUOTE_ONLY,
      isIllustrative,
      reasonCode: PRICING_REASON_CODES.PRODUCT_QUOTE_ONLY,
    });
  }

  if (!selection) {
    return makeOutcome({
      status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
      basisType,
      isIllustrative,
      reasonCode: PRICING_REASON_CODES.MISSING_SELECTION,
    });
  }

  const optionCheck = resolveValidatedOptions(product, selection.options);
  if (!optionCheck.ok) {
    return makeOutcome({
      status: optionCheck.status,
      basisType,
      isIllustrative,
      reasonCode: optionCheck.reasonCode,
    });
  }
  const { resolvedSelections } = optionCheck;

  // ===========================================================================
  // MODEL A: TIERED_PER_PERSON
  // ===========================================================================
  if (model === PRICING_MODELS.TIERED_PER_PERSON) {
    const { adults } = selection;
    const children = selection.children === undefined ? 0 : selection.children;

    if (adults === undefined || adults === null) {
      return makeOutcome({
        status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
        basisType,
        basisGroupSize: pricingConfig.basisGroupSize,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.MISSING_ADULT_COUNT,
      });
    }
    if (!Number.isSafeInteger(adults) || adults <= 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        basisGroupSize: pricingConfig.basisGroupSize,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.INVALID_ADULT_COUNT,
      });
    }
    if (!Number.isSafeInteger(children) || children < 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        basisGroupSize: pricingConfig.basisGroupSize,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.INVALID_CHILD_COUNT,
      });
    }

    if (adults < pricingConfig.minAdults) {
      return makeOutcome({
        status: CALCULATION_STATUS.QUOTE_REQUIRED,
        basisType,
        basisGroupSize: pricingConfig.basisGroupSize,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.GROUP_BELOW_MINIMUM_SIZE,
      });
    }
    if (adults >= pricingConfig.quoteThresholdAdults || adults > pricingConfig.maxAdults) {
      return makeOutcome({
        status: CALCULATION_STATUS.QUOTE_REQUIRED,
        basisType,
        basisGroupSize: pricingConfig.basisGroupSize,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.GROUP_SIZE_REQUIRES_QUOTE,
      });
    }

    const matchedTier = pricingConfig.adultTiers.find(
      (tier) => adults >= tier.minAdults && adults <= tier.maxAdults
    );
    if (!matchedTier) {
      return makeOutcome({
        status: CALCULATION_STATUS.QUOTE_REQUIRED,
        basisType,
        basisGroupSize: pricingConfig.basisGroupSize,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.GROUP_SIZE_REQUIRES_QUOTE,
      });
    }

    const adultMult = safeMultiply(matchedTier.unitPrice, adults);
    if (!adultMult.ok) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    const childRes = calculateChildrenComponent(
      pricingConfig.childPolicy,
      children,
      selection.childHeightsCm,
      matchedTier.unitPrice
    );
    if (!childRes.ok) {
      return makeOutcome({
        status: childRes.status,
        basisType,
        basisGroupSize: pricingConfig.basisGroupSize,
        isIllustrative,
        reasonCode: childRes.reasonCode,
      });
    }

    const baseSum = safeAdd(adultMult.value, childRes.childrenTotal);
    if (!baseSum.ok) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    const breakdown = [
      {
        code: 'ADULT_TIER',
        quantity: adults,
        unitAmount: matchedTier.unitPrice,
        subtotal: adultMult.value,
      },
      ...childRes.breakdownItems,
    ];

    const billedPersons = adults + childRes.adultEquivalentChildren;
    const optApplied = applySecondaryOptions(
      baseSum.value,
      resolvedSelections,
      new Set(),
      billedPersons,
      breakdown
    );
    if (!optApplied.ok) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    if (!Number.isSafeInteger(optApplied.total) || optApplied.total <= 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.NON_POSITIVE_ESTIMATE,
      });
    }

    return makeOutcome({
      status: CALCULATION_STATUS.ESTIMATED_PRICE,
      amount: optApplied.total,
      unitAmount: matchedTier.unitPrice,
      basisType,
      basisGroupSize: adults,
      isIllustrative,
      breakdown,
      reasonCode: null,
    });
  }

  // ===========================================================================
  // MODEL B: PER_PERSON
  // ===========================================================================
  if (model === PRICING_MODELS.PER_PERSON) {
    const { adults } = selection;
    const children = selection.children === undefined ? 0 : selection.children;

    if (adults === undefined || adults === null) {
      return makeOutcome({
        status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.MISSING_ADULT_COUNT,
      });
    }
    if (!Number.isSafeInteger(adults) || adults <= 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.INVALID_ADULT_COUNT,
      });
    }
    if (!Number.isSafeInteger(children) || children < 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.INVALID_CHILD_COUNT,
      });
    }

    const totalGuestsRes = safeAdd(adults, children);
    if (!totalGuestsRes.ok) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }
    const totalGuests = totalGuestsRes.value;

    if (totalGuests < pricingConfig.minGuests) {
      return makeOutcome({
        status: CALCULATION_STATUS.QUOTE_REQUIRED,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.GROUP_BELOW_MINIMUM_SIZE,
      });
    }
    if (totalGuests > pricingConfig.maxGuests) {
      return makeOutcome({
        status: CALCULATION_STATUS.QUOTE_REQUIRED,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.GROUP_SIZE_REQUIRES_QUOTE,
      });
    }

    const adultMult = safeMultiply(pricingConfig.unitPrice, adults);
    if (!adultMult.ok) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    const childRes = calculateChildrenComponent(
      pricingConfig.childPolicy,
      children,
      selection.childHeightsCm,
      pricingConfig.unitPrice
    );
    if (!childRes.ok) {
      return makeOutcome({
        status: childRes.status,
        basisType,
        isIllustrative,
        reasonCode: childRes.reasonCode,
      });
    }

    const baseSum = safeAdd(adultMult.value, childRes.childrenTotal);
    if (!baseSum.ok) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    const breakdown = [
      {
        code: 'ADULT_PER_PERSON',
        quantity: adults,
        unitAmount: pricingConfig.unitPrice,
        subtotal: adultMult.value,
      },
      ...childRes.breakdownItems,
    ];

    const billedPersons = adults + childRes.adultEquivalentChildren;
    const optApplied = applySecondaryOptions(
      baseSum.value,
      resolvedSelections,
      new Set(),
      billedPersons,
      breakdown
    );
    if (!optApplied.ok || !Number.isSafeInteger(optApplied.total) || optApplied.total <= 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    return makeOutcome({
      status: CALCULATION_STATUS.ESTIMATED_PRICE,
      amount: optApplied.total,
      unitAmount: pricingConfig.unitPrice,
      basisType,
      basisGroupSize: null,
      isIllustrative,
      breakdown,
      reasonCode: null,
    });
  }

  // ===========================================================================
  // MODEL C: PER_VEHICLE
  // ===========================================================================
  if (model === PRICING_MODELS.PER_VEHICLE) {
    const { passengers } = selection;
    const vehicles = selection.vehicles === undefined ? 1 : selection.vehicles;

    if (passengers === undefined || passengers === null) {
      return makeOutcome({
        status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.MISSING_PASSENGER_COUNT,
      });
    }
    if (!Number.isSafeInteger(passengers) || passengers <= 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.INVALID_PASSENGER_COUNT,
      });
    }
    if (!Number.isSafeInteger(vehicles) || vehicles <= 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.INVALID_VEHICLE_COUNT,
      });
    }

    if (vehicles < pricingConfig.minVehicles || vehicles > pricingConfig.maxVehicles) {
      return makeOutcome({
        status: CALCULATION_STATUS.QUOTE_REQUIRED,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.VEHICLE_QUANTITY_REQUIRES_QUOTE,
      });
    }

    const vehicleChosenList = resolvedSelections.get(pricingConfig.vehicleOptionGroupId);
    const vehicleOption = vehicleChosenList?.[0];
    if (!vehicleOption) {
      return makeOutcome({
        status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.MISSING_REQUIRED_OPTION,
      });
    }

    const maxCapacityRes = safeMultiply(vehicleOption.maxPassengers, vehicles);
    if (!maxCapacityRes.ok) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    // Never silently add another vehicle when passenger count exceeds selected capacity
    if (passengers > maxCapacityRes.value) {
      return makeOutcome({
        status: CALCULATION_STATUS.QUOTE_REQUIRED,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.VEHICLE_CAPACITY_EXCEEDED,
      });
    }

    const vehicleUnitAmount = vehicleOption.priceEffect.amount;
    const baseVehicleMult = safeMultiply(vehicleUnitAmount, vehicles);
    if (!baseVehicleMult.ok) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    const breakdown = [
      {
        code: `VEHICLE_${vehicleOption.id}`,
        quantity: vehicles,
        unitAmount: vehicleUnitAmount,
        subtotal: baseVehicleMult.value,
      },
    ];

    const optApplied = applySecondaryOptions(
      baseVehicleMult.value,
      resolvedSelections,
      new Set([pricingConfig.vehicleOptionGroupId]),
      passengers,
      breakdown
    );
    if (!optApplied.ok || !Number.isSafeInteger(optApplied.total) || optApplied.total <= 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    return makeOutcome({
      status: CALCULATION_STATUS.ESTIMATED_PRICE,
      amount: optApplied.total,
      unitAmount: vehicleUnitAmount,
      basisType,
      basisGroupSize: null,
      isIllustrative,
      breakdown,
      reasonCode: null,
    });
  }

  // ===========================================================================
  // MODEL D: PER_UNIT
  // ===========================================================================
  if (model === PRICING_MODELS.PER_UNIT) {
    const { quantity } = selection;
    if (quantity === undefined || quantity === null) {
      return makeOutcome({
        status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.MISSING_QUANTITY,
      });
    }
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.INVALID_QUANTITY,
      });
    }

    if (quantity < pricingConfig.minQuantity || quantity > pricingConfig.maxQuantity) {
      return makeOutcome({
        status: CALCULATION_STATUS.QUOTE_REQUIRED,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.QUANTITY_OUT_OF_RANGE,
      });
    }

    let unitAmount = pricingConfig.unitPrice ?? null;
    const excludedGroupIds = new Set();

    if (pricingConfig.unitOptionGroupId) {
      const chosenUnitList = resolvedSelections.get(pricingConfig.unitOptionGroupId);
      const chosenUnitOpt = chosenUnitList?.[0];
      if (!chosenUnitOpt) {
        return makeOutcome({
          status: CALCULATION_STATUS.INCOMPLETE_SELECTION,
          basisType,
          isIllustrative,
          reasonCode: PRICING_REASON_CODES.MISSING_REQUIRED_OPTION,
        });
      }
      unitAmount = chosenUnitOpt.priceEffect.amount;
      excludedGroupIds.add(pricingConfig.unitOptionGroupId);
    }

    const baseUnitMult = safeMultiply(unitAmount, quantity);
    if (!baseUnitMult.ok) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    const breakdown = [
      {
        code: 'UNIT_BASE',
        quantity,
        unitAmount,
        subtotal: baseUnitMult.value,
      },
    ];

    const optApplied = applySecondaryOptions(
      baseUnitMult.value,
      resolvedSelections,
      excludedGroupIds,
      quantity,
      breakdown
    );
    if (!optApplied.ok || !Number.isSafeInteger(optApplied.total) || optApplied.total <= 0) {
      return makeOutcome({
        status: CALCULATION_STATUS.INVALID_SELECTION,
        basisType,
        isIllustrative,
        reasonCode: PRICING_REASON_CODES.ARITHMETIC_OVERFLOW,
      });
    }

    return makeOutcome({
      status: CALCULATION_STATUS.ESTIMATED_PRICE,
      amount: optApplied.total,
      unitAmount,
      basisType,
      basisGroupSize: null,
      isIllustrative,
      breakdown,
      reasonCode: null,
    });
  }

  return makeOutcome({
    status: CALCULATION_STATUS.INVALID_SELECTION,
    basisType,
    isIllustrative,
    reasonCode: PRICING_REASON_CODES.INVALID_PRODUCT_CONFIGURATION,
  });
}
