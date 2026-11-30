import { KNOWN_DESTINATIONS } from '@superez/contracts';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Normalized Product & Collection Schema & Deterministic Validators
 *
 * Framework-independent ESM module (zero React, DOM, or destination-UI dependencies).
 */

export const CANONICAL_DESTINATIONS = KNOWN_DESTINATIONS;
const DESTINATION_SET = new Set(CANONICAL_DESTINATIONS);

export const PRODUCT_CATEGORIES = Object.freeze({
  PRIVATE_PACKAGE: 'PRIVATE_PACKAGE',
  DAILY_TOUR: 'DAILY_TOUR',
  VOUCHER: 'VOUCHER',
  TRAVEL_ESSENTIAL: 'TRAVEL_ESSENTIAL',
});

export const PRODUCT_SUBTYPES_BY_CATEGORY = Object.freeze({
  [PRODUCT_CATEGORIES.PRIVATE_PACKAGE]: Object.freeze([
    'LUXURY_RESORT',
    'FAMILY',
    'GOLF',
    'HONEYMOON',
  ]),
  [PRODUCT_CATEGORIES.DAILY_TOUR]: Object.freeze([
    'FULL_DAY',
    'HALF_DAY',
    'MORNING',
    'CHECKOUT',
  ]),
  [PRODUCT_CATEGORIES.VOUCHER]: Object.freeze([
    'DINING',
    'WELLNESS',
  ]),
  [PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL]: Object.freeze([
    'AIRPORT_TRANSFER',
    'ESIM',
    'FAST_TRACK',
    'TICKET',
    'LOCAL_GUIDE',
  ]),
});

export const PUBLICATION_STATUSES = Object.freeze({
  DRAFT: 'DRAFT',
  PREVIEW: 'PREVIEW',
  PUBLISHED: 'PUBLISHED',
  UNAVAILABLE: 'UNAVAILABLE',
});

export const DATA_SOURCES = Object.freeze({
  FIXTURE: 'FIXTURE',
  API: 'API',
});

export const INTENDED_BOOKING_MODES = Object.freeze({
  INSTANT_BOOKING: 'INSTANT_BOOKING',
  REQUEST_BOOKING: 'REQUEST_BOOKING',
  REQUEST_QUOTE: 'REQUEST_QUOTE',
  CONSULTATION: 'CONSULTATION',
});

export const PRICING_MODELS = Object.freeze({
  TIERED_PER_PERSON: 'TIERED_PER_PERSON',
  PER_PERSON: 'PER_PERSON',
  PER_VEHICLE: 'PER_VEHICLE',
  PER_UNIT: 'PER_UNIT',
  QUOTE_ONLY: 'QUOTE_ONLY',
});

export const PRICE_BASIS_TYPES = Object.freeze({
  PER_PERSON: 'PER_PERSON',
  PER_VEHICLE: 'PER_VEHICLE',
  PER_UNIT: 'PER_UNIT',
  QUOTE_ONLY: 'QUOTE_ONLY',
});

export const DURATION_TYPES = Object.freeze({
  NIGHTS_DAYS: 'NIGHTS_DAYS',
  HOURS: 'HOURS',
  FLEXIBLE: 'FLEXIBLE',
  SINGLE_USE: 'SINGLE_USE',
});

export const OPTION_GROUP_KINDS = Object.freeze({
  SINGLE_SELECT: 'SINGLE_SELECT',
  MULTI_ADDON: 'MULTI_ADDON',
});

export const OPTION_PRICE_EFFECT_TYPES = Object.freeze({
  NONE: 'NONE',
  PER_PERSON_DELTA: 'PER_PERSON_DELTA',
  FLAT_DELTA: 'FLAT_DELTA',
  REPLACE_UNIT_PRICE: 'REPLACE_UNIT_PRICE',
  MULTIPLIER: 'MULTIPLIER',
});

export const COLLECTION_LAYOUT_TYPES = Object.freeze({
  ASYMMETRIC_BENTO: 'ASYMMETRIC_BENTO',
  HORIZONTAL_CAROUSEL: 'HORIZONTAL_CAROUSEL',
  LIFESTYLE_SPLIT: 'LIFESTYLE_SPLIT',
  COMPACT_SERVICE_HUB: 'COMPACT_SERVICE_HUB',
});

export const SUPPORTED_LOCALES = Object.freeze(['ko', 'vi']);

const SLUG_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CONTROL_CHAR_PATTERN = /\p{Cc}/u;

const CATEGORY_SET = new Set(Object.values(PRODUCT_CATEGORIES));
const PUBLICATION_SET = new Set(Object.values(PUBLICATION_STATUSES));
const DATA_SOURCE_SET = new Set(Object.values(DATA_SOURCES));
const BOOKING_MODE_SET = new Set(Object.values(INTENDED_BOOKING_MODES));
const PRICING_MODEL_SET = new Set(Object.values(PRICING_MODELS));
const DURATION_TYPE_SET = new Set(Object.values(DURATION_TYPES));
const OPTION_KIND_SET = new Set(Object.values(OPTION_GROUP_KINDS));
const OPTION_EFFECT_SET = new Set(Object.values(OPTION_PRICE_EFFECT_TYPES));
const LAYOUT_TYPE_SET = new Set(Object.values(COLLECTION_LAYOUT_TYPES));

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyCleanString(value, maxLength = 2000) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= maxLength &&
    !CONTROL_CHAR_PATTERN.test(value)
  );
}

function isPositiveSafeInt(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function isNonNegativeSafeInt(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function validateLocalizedText(value, path, errors, { maxLength = 2000 } = {}) {
  if (!isPlainObject(value)) {
    errors.push({
      path,
      code: 'INVALID_LOCALIZED_OBJECT',
      message: `${path} must be an object containing ko and vi translations.`,
    });
    return;
  }

  for (const locale of SUPPORTED_LOCALES) {
    if (!isNonEmptyCleanString(value[locale], maxLength)) {
      errors.push({
        path: `${path}.${locale}`,
        code: locale === 'ko' ? 'MISSING_KO_TRANSLATION' : 'MISSING_VI_TRANSLATION',
        message: `${path}.${locale} must be a non-empty valid string.`,
      });
    }
  }
}

export function validateLocalizedStringArray(
  value,
  path,
  errors,
  { minItems = 1, maxItems = 20, maxItemLength = 500 } = {}
) {
  if (!isPlainObject(value)) {
    errors.push({
      path,
      code: 'INVALID_LOCALIZED_ARRAY_OBJECT',
      message: `${path} must be an object with ko and vi string arrays.`,
    });
    return;
  }

  for (const locale of SUPPORTED_LOCALES) {
    const list = value[locale];
    if (!Array.isArray(list)) {
      errors.push({
        path: `${path}.${locale}`,
        code: locale === 'ko' ? 'MISSING_KO_TRANSLATION' : 'MISSING_VI_TRANSLATION',
        message: `${path}.${locale} must be an array of strings.`,
      });
      continue;
    }
    if (list.length < minItems || list.length > maxItems) {
      errors.push({
        path: `${path}.${locale}`,
        code: 'INVALID_LOCALIZED_ARRAY_LENGTH',
        message: `${path}.${locale} length must be between ${minItems} and ${maxItems}.`,
      });
    }
    list.forEach((item, index) => {
      if (!isNonEmptyCleanString(item, maxItemLength)) {
        errors.push({
          path: `${path}.${locale}[${index}]`,
          code: locale === 'ko' ? 'MISSING_KO_TRANSLATION' : 'MISSING_VI_TRANSLATION',
          message: `${path}.${locale}[${index}] must be a non-empty valid string.`,
        });
      }
    });
  }

  if (Array.isArray(value.ko) && Array.isArray(value.vi) && value.ko.length !== value.vi.length) {
    errors.push({
      path,
      code: 'LOCALIZED_ARRAY_PARITY_MISMATCH',
      message: `${path}.ko (${value.ko.length}) and ${path}.vi (${value.vi.length}) must have matching array lengths.`,
    });
  }
}

export function validateOptionGroups(optionGroups, basePath = 'optionGroups') {
  const errors = [];
  if (!Array.isArray(optionGroups)) {
    errors.push({
      path: basePath,
      code: 'INVALID_OPTION_GROUPS',
      message: `${basePath} must be an array.`,
    });
    return { valid: false, errors, groupMap: new Map() };
  }

  const groupMap = new Map();
  const globalOptionIds = new Set();

  optionGroups.forEach((group, gIdx) => {
    const gPath = `${basePath}[${gIdx}]`;
    if (!isPlainObject(group)) {
      errors.push({
        path: gPath,
        code: 'INVALID_OPTION_GROUP',
        message: `${gPath} must be an object.`,
      });
      return;
    }

    if (!isNonEmptyCleanString(group.id, 64) || !SLUG_ID_PATTERN.test(group.id)) {
      errors.push({
        path: `${gPath}.id`,
        code: 'INVALID_OPTION_GROUP_ID',
        message: `${gPath}.id must be a lowercase kebab-case identifier.`,
      });
    } else if (groupMap.has(group.id)) {
      errors.push({
        path: `${gPath}.id`,
        code: 'DUPLICATE_OPTION_GROUP_ID',
        message: `Duplicate option group id "${group.id}".`,
      });
    } else {
      groupMap.set(group.id, group);
    }

    if (!OPTION_KIND_SET.has(group.kind)) {
      errors.push({
        path: `${gPath}.kind`,
        code: 'INVALID_OPTION_GROUP_KIND',
        message: `${gPath}.kind must be SINGLE_SELECT or MULTI_ADDON.`,
      });
    }

    if (typeof group.required !== 'boolean') {
      errors.push({
        path: `${gPath}.required`,
        code: 'INVALID_OPTION_GROUP_REQUIRED',
        message: `${gPath}.required must be a boolean.`,
      });
    }

    validateLocalizedText(group.label, `${gPath}.label`, errors, { maxLength: 160 });

    if (!Array.isArray(group.options) || group.options.length === 0) {
      errors.push({
        path: `${gPath}.options`,
        code: 'EMPTY_OPTION_LIST',
        message: `${gPath}.options must be a non-empty array.`,
      });
      return;
    }

    const localOptionIds = new Set();
    group.options.forEach((opt, oIdx) => {
      const oPath = `${gPath}.options[${oIdx}]`;
      if (!isPlainObject(opt)) {
        errors.push({
          path: oPath,
          code: 'INVALID_OPTION_ITEM',
          message: `${oPath} must be an object.`,
        });
        return;
      }

      if (!isNonEmptyCleanString(opt.id, 64) || !SLUG_ID_PATTERN.test(opt.id)) {
        errors.push({
          path: `${oPath}.id`,
          code: 'INVALID_OPTION_ID',
          message: `${oPath}.id must be a lowercase kebab-case identifier.`,
        });
      } else if (localOptionIds.has(opt.id) || globalOptionIds.has(opt.id)) {
        errors.push({
          path: `${oPath}.id`,
          code: 'DUPLICATE_OPTION_ID',
          message: `Duplicate option id "${opt.id}".`,
        });
      } else {
        localOptionIds.add(opt.id);
        globalOptionIds.add(opt.id);
      }

      validateLocalizedText(opt.label, `${oPath}.label`, errors, { maxLength: 160 });

      if (!isPlainObject(opt.priceEffect) || !OPTION_EFFECT_SET.has(opt.priceEffect.type)) {
        errors.push({
          path: `${oPath}.priceEffect`,
          code: 'INVALID_OPTION_PRICE_EFFECT',
          message: `${oPath}.priceEffect must specify a valid effect type.`,
        });
      } else {
        const { type, amount } = opt.priceEffect;
        if (type === OPTION_PRICE_EFFECT_TYPES.NONE) {
          if (amount !== 0) {
            errors.push({
              path: `${oPath}.priceEffect.amount`,
              code: 'INVALID_OPTION_PRICE_AMOUNT',
              message: `NONE priceEffect must have amount === 0.`,
            });
          }
        } else if (
          type === OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE ||
          type === OPTION_PRICE_EFFECT_TYPES.MULTIPLIER
        ) {
          if (!isPositiveSafeInt(amount)) {
            errors.push({
              path: `${oPath}.priceEffect.amount`,
              code: 'INVALID_OPTION_PRICE_AMOUNT',
              message: `${type} requires a positive safe integer amount.`,
            });
          }
        } else if (!isNonNegativeSafeInt(amount)) {
          errors.push({
            path: `${oPath}.priceEffect.amount`,
            code: 'INVALID_OPTION_PRICE_AMOUNT',
            message: `${type} requires a non-negative safe integer KRW amount.`,
          });
        }
      }

      if (opt.maxPassengers !== undefined && opt.maxPassengers !== null) {
        if (!isPositiveSafeInt(opt.maxPassengers)) {
          errors.push({
            path: `${oPath}.maxPassengers`,
            code: 'INVALID_VEHICLE_CAPACITY',
            message: `${oPath}.maxPassengers must be a positive safe integer.`,
          });
        }
      }
    });
  });

  return { valid: errors.length === 0, errors, groupMap };
}

function validateChildPolicy(childPolicy, path, errors) {
  if (childPolicy === undefined || childPolicy === null) return;
  if (!isPlainObject(childPolicy) || typeof childPolicy.enabled !== 'boolean') {
    errors.push({
      path,
      code: 'INVALID_CHILD_POLICY',
      message: `${path} must be an object with boolean "enabled".`,
    });
    return;
  }

  if (!childPolicy.enabled) return;

  if (childPolicy.mode === 'FLAT') {
    if (!isNonNegativeSafeInt(childPolicy.unitPrice)) {
      errors.push({
        path: `${path}.unitPrice`,
        code: 'INVALID_CHILD_UNIT_PRICE',
        message: `${path}.unitPrice must be a non-negative safe integer.`,
      });
    }
  } else if (childPolicy.mode === 'HEIGHT_BANDS') {
    if (!Array.isArray(childPolicy.bands) || childPolicy.bands.length === 0) {
      errors.push({
        path: `${path}.bands`,
        code: 'EMPTY_CHILD_HEIGHT_BANDS',
        message: `${path}.bands must be a non-empty array when mode is HEIGHT_BANDS.`,
      });
      return;
    }

    let previousMax = -1;
    const bandIds = new Set();
    childPolicy.bands.forEach((band, idx) => {
      const bPath = `${path}.bands[${idx}]`;
      if (!isPlainObject(band)) {
        errors.push({ path: bPath, code: 'INVALID_CHILD_BAND', message: `${bPath} must be an object.` });
        return;
      }
      if (!isNonEmptyCleanString(band.id, 64) || bandIds.has(band.id)) {
        errors.push({
          path: `${bPath}.id`,
          code: 'INVALID_CHILD_BAND_ID',
          message: `${bPath}.id must be a unique non-empty identifier.`,
        });
      }
      bandIds.add(band.id);
      validateLocalizedText(band.label, `${bPath}.label`, errors, { maxLength: 160 });

      if (
        !isNonNegativeSafeInt(band.minHeightCm) ||
        !isPositiveSafeInt(band.maxHeightCm) ||
        band.minHeightCm > band.maxHeightCm
      ) {
        errors.push({
          path: bPath,
          code: 'INVALID_CHILD_HEIGHT_RANGE',
          message: `${bPath} must specify valid minHeightCm <= maxHeightCm.`,
        });
      } else if (band.minHeightCm <= previousMax) {
        errors.push({
          path: bPath,
          code: 'OVERLAPPING_CHILD_HEIGHT_BANDS',
          message: `${bPath} overlaps or contradicts preceding height band.`,
        });
      } else {
        previousMax = band.maxHeightCm;
      }

      if (band.pricingRule === 'ADULT_UNIT_PRICE') {
        if (band.unitPrice !== null && band.unitPrice !== undefined) {
          errors.push({
            path: `${bPath}.unitPrice`,
            code: 'CONTRADICTORY_CHILD_BAND_PRICE',
            message: `Band with ADULT_UNIT_PRICE must have unitPrice set to null.`,
          });
        }
      } else if (band.pricingRule === 'FIXED') {
        if (!isNonNegativeSafeInt(band.unitPrice)) {
          errors.push({
            path: `${bPath}.unitPrice`,
            code: 'INVALID_CHILD_UNIT_PRICE',
            message: `FIXED child band requires a non-negative safe integer unitPrice.`,
          });
        }
      } else {
        errors.push({
          path: `${bPath}.pricingRule`,
          code: 'INVALID_CHILD_BAND_RULE',
          message: `${bPath}.pricingRule must be FIXED or ADULT_UNIT_PRICE.`,
        });
      }
    });
  } else {
    errors.push({
      path: `${path}.mode`,
      code: 'INVALID_CHILD_POLICY_MODE',
      message: `${path}.mode must be FLAT or HEIGHT_BANDS when enabled.`,
    });
  }
}

export function validatePricingConfig(pricingConfig, optionGroupMap = new Map(), basePath = 'pricingConfig') {
  const errors = [];
  if (!isPlainObject(pricingConfig)) {
    errors.push({
      path: basePath,
      code: 'MISSING_PRICING_CONFIG',
      message: `${basePath} must be an object.`,
    });
    return { valid: false, errors };
  }

  if (pricingConfig.currency !== 'KRW') {
    errors.push({
      path: `${basePath}.currency`,
      code: 'INVALID_CURRENCY',
      message: `${basePath}.currency must equal "KRW".`,
    });
  }

  if (!PRICING_MODEL_SET.has(pricingConfig.model)) {
    errors.push({
      path: `${basePath}.model`,
      code: 'INVALID_PRICING_MODEL',
      message: `Unsupported pricing model "${pricingConfig.model}".`,
    });
    return { valid: false, errors };
  }

  if (pricingConfig.allowedOptionGroupIds !== undefined) {
    if (!Array.isArray(pricingConfig.allowedOptionGroupIds)) {
      errors.push({
        path: `${basePath}.allowedOptionGroupIds`,
        code: 'INVALID_ALLOWED_OPTION_GROUPS',
        message: `${basePath}.allowedOptionGroupIds must be an array.`,
      });
    } else {
      const seenRefs = new Set();
      pricingConfig.allowedOptionGroupIds.forEach((groupId, idx) => {
        if (seenRefs.has(groupId)) {
          errors.push({
            path: `${basePath}.allowedOptionGroupIds[${idx}]`,
            code: 'DUPLICATE_OPTION_GROUP_REF',
            message: `Duplicate option group reference "${groupId}".`,
          });
        }
        seenRefs.add(groupId);
        if (!optionGroupMap.has(groupId)) {
          errors.push({
            path: `${basePath}.allowedOptionGroupIds[${idx}]`,
            code: 'UNKNOWN_OPTION_GROUP_REF',
            message: `Referenced option group "${groupId}" does not exist on product.`,
          });
        }
      });
    }
  }

  const { model } = pricingConfig;

  if (model === PRICING_MODELS.QUOTE_ONLY) {
    if (pricingConfig.startingPrice !== null && pricingConfig.startingPrice !== undefined) {
      errors.push({
        path: `${basePath}.startingPrice`,
        code: 'QUOTE_ONLY_CANNOT_HAVE_PRICE',
        message: `QUOTE_ONLY products must have startingPrice set to null.`,
      });
    }
    return { valid: errors.length === 0, errors };
  }

  if (model === PRICING_MODELS.TIERED_PER_PERSON) {
    const { minAdults, maxAdults, quoteThresholdAdults, basisGroupSize, startingPrice, adultTiers } =
      pricingConfig;

    if (!isPositiveSafeInt(minAdults) || !isPositiveSafeInt(maxAdults) || minAdults > maxAdults) {
      errors.push({
        path: `${basePath}.minAdults`,
        code: 'INVALID_GROUP_BOUNDS',
        message: `minAdults and maxAdults must be positive safe integers with minAdults <= maxAdults.`,
      });
    }

    if (!isPositiveSafeInt(quoteThresholdAdults) || quoteThresholdAdults <= maxAdults) {
      errors.push({
        path: `${basePath}.quoteThresholdAdults`,
        code: 'INVALID_QUOTE_THRESHOLD',
        message: `quoteThresholdAdults must be a safe integer strictly greater than maxAdults.`,
      });
    }

    if (
      !isPositiveSafeInt(basisGroupSize) ||
      (isPositiveSafeInt(minAdults) &&
        isPositiveSafeInt(maxAdults) &&
        (basisGroupSize < minAdults || basisGroupSize > maxAdults))
    ) {
      errors.push({
        path: `${basePath}.basisGroupSize`,
        code: 'INVALID_BASIS_GROUP_SIZE',
        message: `basisGroupSize must fall within [minAdults, maxAdults].`,
      });
    }

    if (!Array.isArray(adultTiers) || adultTiers.length === 0) {
      errors.push({
        path: `${basePath}.adultTiers`,
        code: 'EMPTY_ADULT_TIERS',
        message: `TIERED_PER_PERSON requires a non-empty adultTiers array.`,
      });
    } else {
      let expectedNextMin = minAdults;
      let matchedBasisPrice = null;

      adultTiers.forEach((tier, idx) => {
        const tPath = `${basePath}.adultTiers[${idx}]`;
        if (
          !isPlainObject(tier) ||
          !isPositiveSafeInt(tier.minAdults) ||
          !isPositiveSafeInt(tier.maxAdults) ||
          tier.minAdults > tier.maxAdults
        ) {
          errors.push({
            path: tPath,
            code: 'INVALID_TIER_RANGE',
            message: `${tPath} must define valid positive integer minAdults <= maxAdults.`,
          });
          return;
        }

        if (!isPositiveSafeInt(tier.unitPrice)) {
          errors.push({
            path: `${tPath}.unitPrice`,
            code: 'INVALID_KRW_PRICE',
            message: `${tPath}.unitPrice must be a positive safe integer KRW value.`,
          });
        }

        if (isPositiveSafeInt(expectedNextMin) && tier.minAdults !== expectedNextMin) {
          errors.push({
            path: tPath,
            code: 'NON_CONTIGUOUS_OR_OVERLAPPING_TIERS',
            message: `${tPath} starts at ${tier.minAdults}, expected ${expectedNextMin} (overlapping or gapped tiers).`,
          });
        }
        expectedNextMin = tier.maxAdults + 1;

        if (basisGroupSize >= tier.minAdults && basisGroupSize <= tier.maxAdults) {
          matchedBasisPrice = tier.unitPrice;
        }
      });

      const lastTier = adultTiers[adultTiers.length - 1];
      if (isPlainObject(lastTier) && isPositiveSafeInt(maxAdults) && lastTier.maxAdults !== maxAdults) {
        errors.push({
          path: `${basePath}.adultTiers`,
          code: 'INCOMPLETE_TIER_COVERAGE',
          message: `Last adult tier maxAdults (${lastTier.maxAdults}) must match pricingConfig.maxAdults (${maxAdults}).`,
        });
      }

      if (!isPositiveSafeInt(startingPrice)) {
        errors.push({
          path: `${basePath}.startingPrice`,
          code: 'INVALID_STARTING_PRICE',
          message: `${basePath}.startingPrice must be a positive safe integer.`,
        });
      } else if (matchedBasisPrice !== null && startingPrice !== matchedBasisPrice) {
        errors.push({
          path: `${basePath}.startingPrice`,
          code: 'STARTING_PRICE_BASIS_MISMATCH',
          message: `startingPrice (${startingPrice}) must match the tier unitPrice (${matchedBasisPrice}) at basisGroupSize (${basisGroupSize}).`,
        });
      }
    }

    validateChildPolicy(pricingConfig.childPolicy, `${basePath}.childPolicy`, errors);
  } else if (model === PRICING_MODELS.PER_PERSON) {
    const { unitPrice, startingPrice, minGuests, maxGuests } = pricingConfig;
    if (!isPositiveSafeInt(unitPrice)) {
      errors.push({
        path: `${basePath}.unitPrice`,
        code: 'INVALID_KRW_PRICE',
        message: `PER_PERSON requires a positive safe integer unitPrice.`,
      });
    }
    if (!isPositiveSafeInt(startingPrice) || startingPrice !== unitPrice) {
      errors.push({
        path: `${basePath}.startingPrice`,
        code: 'INVALID_STARTING_PRICE',
        message: `PER_PERSON startingPrice must equal unitPrice.`,
      });
    }
    if (!isPositiveSafeInt(minGuests) || !isPositiveSafeInt(maxGuests) || minGuests > maxGuests) {
      errors.push({
        path: `${basePath}.minGuests`,
        code: 'INVALID_GROUP_BOUNDS',
        message: `PER_PERSON requires valid minGuests <= maxGuests.`,
      });
    }
    validateChildPolicy(pricingConfig.childPolicy, `${basePath}.childPolicy`, errors);
  } else if (model === PRICING_MODELS.PER_VEHICLE) {
    const { vehicleOptionGroupId, minVehicles, maxVehicles, startingPrice } = pricingConfig;
    const vehicleGroup = optionGroupMap.get(vehicleOptionGroupId);
    if (!vehicleOptionGroupId || !vehicleGroup) {
      errors.push({
        path: `${basePath}.vehicleOptionGroupId`,
        code: 'INVALID_VEHICLE_OPTION_GROUP',
        message: `PER_VEHICLE must reference a valid vehicleOptionGroupId on the product.`,
      });
    } else {
      if (vehicleGroup.kind !== OPTION_GROUP_KINDS.SINGLE_SELECT || !vehicleGroup.required) {
        errors.push({
          path: `${basePath}.vehicleOptionGroupId`,
          code: 'INVALID_VEHICLE_GROUP_KIND',
          message: `Vehicle option group "${vehicleOptionGroupId}" must be a required SINGLE_SELECT group.`,
        });
      }

      let minVehiclePrice = Infinity;
      vehicleGroup.options.forEach((opt, idx) => {
        if (opt.priceEffect?.type !== OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE) {
          errors.push({
            path: `${basePath}.vehicleOptionGroupId.options[${idx}]`,
            code: 'INVALID_VEHICLE_OPTION_EFFECT',
            message: `Vehicle option "${opt.id}" must use REPLACE_UNIT_PRICE.`,
          });
        } else if (isPositiveSafeInt(opt.priceEffect.amount)) {
          minVehiclePrice = Math.min(minVehiclePrice, opt.priceEffect.amount);
        }
        if (!isPositiveSafeInt(opt.maxPassengers)) {
          errors.push({
            path: `${basePath}.vehicleOptionGroupId.options[${idx}].maxPassengers`,
            code: 'MISSING_VEHICLE_CAPACITY',
            message: `Vehicle option "${opt.id}" must define a positive integer maxPassengers.`,
          });
        }
      });

      if (!isPositiveSafeInt(startingPrice) || startingPrice !== minVehiclePrice) {
        errors.push({
          path: `${basePath}.startingPrice`,
          code: 'INVALID_STARTING_PRICE',
          message: `PER_VEHICLE startingPrice (${startingPrice}) must match minimum vehicle option price (${minVehiclePrice}).`,
        });
      }
    }

    if (!isPositiveSafeInt(minVehicles) || !isPositiveSafeInt(maxVehicles) || minVehicles > maxVehicles) {
      errors.push({
        path: `${basePath}.minVehicles`,
        code: 'INVALID_VEHICLE_BOUNDS',
        message: `PER_VEHICLE requires valid positive integers minVehicles <= maxVehicles.`,
      });
    }
  } else if (model === PRICING_MODELS.PER_UNIT) {
    const { unitPrice, unitOptionGroupId, minQuantity, maxQuantity, startingPrice } = pricingConfig;
    const hasFixedUnit = unitPrice !== undefined && unitPrice !== null;
    const hasUnitGroup = Boolean(unitOptionGroupId);

    if (hasFixedUnit === hasUnitGroup) {
      errors.push({
        path: basePath,
        code: 'AMBIGUOUS_UNIT_PRICE_SOURCE',
        message: `PER_UNIT must specify exactly one of unitPrice or unitOptionGroupId.`,
      });
    } else if (hasFixedUnit) {
      if (!isPositiveSafeInt(unitPrice)) {
        errors.push({
          path: `${basePath}.unitPrice`,
          code: 'INVALID_KRW_PRICE',
          message: `PER_UNIT unitPrice must be a positive safe integer.`,
        });
      } else if (startingPrice !== unitPrice) {
        errors.push({
          path: `${basePath}.startingPrice`,
          code: 'INVALID_STARTING_PRICE',
          message: `PER_UNIT startingPrice must equal unitPrice.`,
        });
      }
    } else {
      const unitGroup = optionGroupMap.get(unitOptionGroupId);
      if (!unitGroup || unitGroup.kind !== OPTION_GROUP_KINDS.SINGLE_SELECT || !unitGroup.required) {
        errors.push({
          path: `${basePath}.unitOptionGroupId`,
          code: 'INVALID_UNIT_OPTION_GROUP',
          message: `unitOptionGroupId must reference a required SINGLE_SELECT option group.`,
        });
      } else {
        let minOptPrice = Infinity;
        unitGroup.options.forEach((opt, idx) => {
          if (opt.priceEffect?.type !== OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE) {
            errors.push({
              path: `${basePath}.unitOptionGroupId.options[${idx}]`,
              code: 'INVALID_UNIT_OPTION_EFFECT',
              message: `Unit option "${opt.id}" must use REPLACE_UNIT_PRICE.`,
            });
          } else if (isPositiveSafeInt(opt.priceEffect.amount)) {
            minOptPrice = Math.min(minOptPrice, opt.priceEffect.amount);
          }
        });
        if (!isPositiveSafeInt(startingPrice) || startingPrice !== minOptPrice) {
          errors.push({
            path: `${basePath}.startingPrice`,
            code: 'INVALID_STARTING_PRICE',
            message: `PER_UNIT startingPrice (${startingPrice}) must match minimum unit option price (${minOptPrice}).`,
          });
        }
      }
    }

    if (!isPositiveSafeInt(minQuantity) || !isPositiveSafeInt(maxQuantity) || minQuantity > maxQuantity) {
      errors.push({
        path: `${basePath}.minQuantity`,
        code: 'INVALID_QUANTITY_BOUNDS',
        message: `PER_UNIT requires valid positive integers minQuantity <= maxQuantity.`,
      });
    }

    if (pricingConfig.unitLabel !== undefined && pricingConfig.unitLabel !== null) {
      validateLocalizedText(pricingConfig.unitLabel, `${basePath}.unitLabel`, errors, { maxLength: 80 });
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateProduct(product) {
  const errors = [];
  if (!isPlainObject(product)) {
    return {
      valid: false,
      errors: [{ path: 'product', code: 'INVALID_PRODUCT_OBJECT', message: 'Product must be a plain object.' }],
    };
  }

  if (!isNonEmptyCleanString(product.id, 80) || !SLUG_ID_PATTERN.test(product.id)) {
    errors.push({
      path: 'id',
      code: 'INVALID_PRODUCT_ID',
      message: 'Product id must be a non-empty lowercase kebab-case string (max 80 chars).',
    });
  }

  if (!isNonEmptyCleanString(product.slug, 120) || !SLUG_ID_PATTERN.test(product.slug)) {
    errors.push({
      path: 'slug',
      code: 'INVALID_PRODUCT_SLUG',
      message: 'Product slug must be a URL-safe lowercase kebab-case string (max 120 chars).',
    });
  }

  if (!DESTINATION_SET.has(product.destinationId)) {
    errors.push({
      path: 'destinationId',
      code: 'UNKNOWN_DESTINATION',
      message: `Unknown destinationId "${product.destinationId}".`,
    });
  }

  if (!CATEGORY_SET.has(product.category)) {
    errors.push({
      path: 'category',
      code: 'INVALID_CATEGORY',
      message: `Invalid product category "${product.category}".`,
    });
  } else {
    const allowedSubtypes = PRODUCT_SUBTYPES_BY_CATEGORY[product.category] || [];
    if (!allowedSubtypes.includes(product.subtype)) {
      errors.push({
        path: 'subtype',
        code: 'INVALID_SUBTYPE_FOR_CATEGORY',
        message: `Subtype "${product.subtype}" is not valid for category "${product.category}".`,
      });
    }
  }

  if (!PUBLICATION_SET.has(product.publicationStatus)) {
    errors.push({
      path: 'publicationStatus',
      code: 'INVALID_PUBLICATION_STATUS',
      message: `Invalid publicationStatus "${product.publicationStatus}".`,
    });
  }

  if (!DATA_SOURCE_SET.has(product.dataSource)) {
    errors.push({
      path: 'dataSource',
      code: 'INVALID_DATA_SOURCE',
      message: `Invalid dataSource "${product.dataSource}".`,
    });
  }

  if (typeof product.isIllustrative !== 'boolean') {
    errors.push({
      path: 'isIllustrative',
      code: 'INVALID_ILLUSTRATIVE_FLAG',
      message: 'isIllustrative must be a boolean.',
    });
  } else {
    if (product.dataSource === DATA_SOURCES.FIXTURE && product.isIllustrative !== true) {
      errors.push({
        path: 'isIllustrative',
        code: 'FIXTURE_MUST_BE_ILLUSTRATIVE',
        message: 'FIXTURE products must explicitly set isIllustrative: true.',
      });
    }
    if (product.isIllustrative === true && product.publicationStatus === PUBLICATION_STATUSES.PUBLISHED) {
      errors.push({
        path: 'publicationStatus',
        code: 'ILLUSTRATIVE_CANNOT_BE_PUBLISHED',
        message: 'Illustrative products must never have publicationStatus === "PUBLISHED".',
      });
    }
  }

  if (product.commercialVerification !== null && product.commercialVerification !== undefined) {
    if (!isPlainObject(product.commercialVerification) || typeof product.commercialVerification.isVerified !== 'boolean') {
      errors.push({
        path: 'commercialVerification',
        code: 'INVALID_COMMERCIAL_VERIFICATION',
        message: 'commercialVerification must be null or an object with boolean isVerified.',
      });
    } else if (product.isIllustrative === true && product.commercialVerification.isVerified === true) {
      errors.push({
        path: 'commercialVerification.isVerified',
        code: 'ILLUSTRATIVE_CANNOT_BE_VERIFIED',
        message: 'Illustrative products cannot be marked commercially verified.',
      });
    } else if (product.commercialVerification.isVerified === true) {
      if (
        !isNonEmptyCleanString(product.commercialVerification.pricingReference, 120) ||
        !isNonEmptyCleanString(product.commercialVerification.verifiedBy, 120)
      ) {
        errors.push({
          path: 'commercialVerification',
          code: 'INCOMPLETE_COMMERCIAL_VERIFICATION',
          message: 'Verified commercial products require non-empty pricingReference and verifiedBy metadata.',
        });
      }
    }
  }

  if (!BOOKING_MODE_SET.has(product.intendedBookingMode)) {
    errors.push({
      path: 'intendedBookingMode',
      code: 'INVALID_BOOKING_MODE',
      message: `Invalid intendedBookingMode "${product.intendedBookingMode}".`,
    });
  }

  if (product.detailRoute !== null && typeof product.detailRoute !== 'string') {
    errors.push({
      path: 'detailRoute',
      code: 'INVALID_DETAIL_ROUTE',
      message: 'detailRoute must be null or a string.',
    });
  }

  if (!isPlainObject(product.duration) || !DURATION_TYPE_SET.has(product.duration.type)) {
    errors.push({
      path: 'duration',
      code: 'INVALID_DURATION',
      message: 'duration must specify a valid duration type.',
    });
  } else {
    validateLocalizedText(product.duration.label, 'duration.label', errors, { maxLength: 80 });
    if (product.duration.type === DURATION_TYPES.NIGHTS_DAYS) {
      if (
        !isPositiveSafeInt(product.duration.nights) ||
        !isPositiveSafeInt(product.duration.days) ||
        product.duration.days < product.duration.nights
      ) {
        errors.push({
          path: 'duration',
          code: 'INVALID_NIGHTS_DAYS',
          message: 'NIGHTS_DAYS duration requires positive safe integers with days >= nights.',
        });
      }
    } else if (product.duration.type === DURATION_TYPES.HOURS) {
      if (!isPositiveSafeInt(product.duration.hours)) {
        errors.push({
          path: 'duration.hours',
          code: 'INVALID_DURATION_HOURS',
          message: 'HOURS duration requires a positive safe integer hours.',
        });
      }
    }
  }

  validateLocalizedText(product.title, 'title', errors, { maxLength: 200 });
  validateLocalizedText(product.subtitle, 'subtitle', errors, { maxLength: 300 });
  validateLocalizedText(product.description, 'description', errors, { maxLength: 2000 });

  if (!Array.isArray(product.images) || product.images.length === 0) {
    errors.push({
      path: 'images',
      code: 'EMPTY_PRODUCT_IMAGES',
      message: 'Product must include at least one image descriptor.',
    });
  } else {
    product.images.forEach((img, idx) => {
      const iPath = `images[${idx}]`;
      if (!isPlainObject(img) || !isNonEmptyCleanString(img.src, 1000)) {
        errors.push({
          path: `${iPath}.src`,
          code: 'INVALID_IMAGE_SRC',
          message: `${iPath}.src must be a non-empty string.`,
        });
      } else {
        validateLocalizedText(img.alt, `${iPath}.alt`, errors, { maxLength: 240 });
      }
    });
  }

  validateLocalizedStringArray(product.highlights, 'highlights', errors, { minItems: 1, maxItems: 10 });
  validateLocalizedStringArray(product.included, 'included', errors, { minItems: 1, maxItems: 15 });
  validateLocalizedStringArray(product.excluded, 'excluded', errors, { minItems: 0, maxItems: 15 });

  if (product.voucherTerms !== null && product.voucherTerms !== undefined) {
    validateLocalizedStringArray(product.voucherTerms, 'voucherTerms', errors, { minItems: 1, maxItems: 10 });
  }

  if (product.notices !== null && product.notices !== undefined) {
    validateLocalizedStringArray(product.notices, 'notices', errors, { minItems: 1, maxItems: 10 });
  }

  const optionResult = validateOptionGroups(product.optionGroups ?? [], 'optionGroups');
  errors.push(...optionResult.errors);

  const pricingResult = validatePricingConfig(product.pricingConfig, optionResult.groupMap, 'pricingConfig');
  errors.push(...pricingResult.errors);

  return { valid: errors.length === 0, errors };
}

export function validateCollection(collection) {
  const errors = [];
  if (!isPlainObject(collection)) {
    return {
      valid: false,
      errors: [{ path: 'collection', code: 'INVALID_COLLECTION_OBJECT', message: 'Collection must be an object.' }],
    };
  }

  if (!isNonEmptyCleanString(collection.id, 80) || !SLUG_ID_PATTERN.test(collection.id)) {
    errors.push({
      path: 'id',
      code: 'INVALID_COLLECTION_ID',
      message: 'Collection id must be a lowercase kebab-case identifier.',
    });
  }

  if (!DESTINATION_SET.has(collection.destinationId)) {
    errors.push({
      path: 'destinationId',
      code: 'UNKNOWN_DESTINATION',
      message: `Unknown collection destinationId "${collection.destinationId}".`,
    });
  }

  if (!isNonEmptyCleanString(collection.slotKey, 64)) {
    errors.push({
      path: 'slotKey',
      code: 'INVALID_COLLECTION_SLOT_KEY',
      message: 'Collection slotKey must be a non-empty string.',
    });
  }

  if (collection.category !== null && collection.category !== undefined && !CATEGORY_SET.has(collection.category)) {
    errors.push({
      path: 'category',
      code: 'INVALID_CATEGORY',
      message: `Invalid collection category "${collection.category}".`,
    });
  }

  if (!LAYOUT_TYPE_SET.has(collection.layoutType)) {
    errors.push({
      path: 'layoutType',
      code: 'INVALID_COLLECTION_LAYOUT',
      message: `Invalid collection layoutType "${collection.layoutType}".`,
    });
  }

  validateLocalizedText(collection.title, 'title', errors, { maxLength: 200 });
  validateLocalizedText(collection.subtitle, 'subtitle', errors, { maxLength: 300 });

  if (!Array.isArray(collection.productIds) || collection.productIds.length === 0) {
    errors.push({
      path: 'productIds',
      code: 'EMPTY_COLLECTION_PRODUCTS',
      message: 'Collection productIds must be a non-empty array of product IDs.',
    });
  } else {
    const seenProductIds = new Set();
    collection.productIds.forEach((pid, idx) => {
      if (isPlainObject(pid)) {
        errors.push({
          path: `productIds[${idx}]`,
          code: 'EMBEDDED_PRODUCT_FORBIDDEN',
          message: 'Collections must reference string productIds, not embedded product objects.',
        });
        return;
      }
      if (!isNonEmptyCleanString(pid, 80)) {
        errors.push({
          path: `productIds[${idx}]`,
          code: 'INVALID_PRODUCT_REFERENCE',
          message: `productIds[${idx}] must be a non-empty string ID.`,
        });
      } else if (seenProductIds.has(pid)) {
        errors.push({
          path: `productIds[${idx}]`,
          code: 'DUPLICATE_COLLECTION_PRODUCT_REF',
          message: `Duplicate product reference "${pid}" in collection "${collection.id}".`,
        });
      } else {
        seenProductIds.add(pid);
      }
    });

    if (collection.presentation !== undefined && collection.presentation !== null) {
      if (!isPlainObject(collection.presentation)) {
        errors.push({
          path: 'presentation',
          code: 'INVALID_COLLECTION_PRESENTATION',
          message: 'presentation must be a plain object when provided.',
        });
      } else {
        const { featuredProductId, secondaryProductIds } = collection.presentation;
        if (featuredProductId !== undefined && featuredProductId !== null && !seenProductIds.has(featuredProductId)) {
          errors.push({
            path: 'presentation.featuredProductId',
            code: 'UNLISTED_FEATURED_PRODUCT',
            message: `featuredProductId "${featuredProductId}" must appear in collection.productIds.`,
          });
        }
        if (secondaryProductIds !== undefined && secondaryProductIds !== null) {
          if (!Array.isArray(secondaryProductIds)) {
            errors.push({
              path: 'presentation.secondaryProductIds',
              code: 'INVALID_SECONDARY_PRODUCTS',
              message: 'secondaryProductIds must be an array.',
            });
          } else {
            secondaryProductIds.forEach((sid, sIdx) => {
              if (!seenProductIds.has(sid)) {
                errors.push({
                  path: `presentation.secondaryProductIds[${sIdx}]`,
                  code: 'UNLISTED_SECONDARY_PRODUCT',
                  message: `secondaryProductId "${sid}" must appear in collection.productIds.`,
                });
              }
            });
          }
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateCatalog({ products = [], collections = [] } = {}) {
  const errors = [];
  if (!Array.isArray(products) || !Array.isArray(collections)) {
    return {
      valid: false,
      errors: [{ path: 'catalog', code: 'INVALID_CATALOG_INPUT', message: 'products and collections must be arrays.' }],
    };
  }

  const productById = new Map();
  const productBySlug = new Map();

  products.forEach((product, idx) => {
    const pResult = validateProduct(product);
    pResult.errors.forEach((err) => {
      errors.push({
        path: `products[${idx}].${err.path}`,
        code: err.code,
        message: err.message,
      });
    });

    if (isPlainObject(product) && typeof product.id === 'string') {
      if (productById.has(product.id)) {
        errors.push({
          path: `products[${idx}].id`,
          code: 'DUPLICATE_PRODUCT_ID',
          message: `Duplicate product id "${product.id}" in catalog.`,
        });
      } else {
        productById.set(product.id, product);
      }
    }

    if (isPlainObject(product) && typeof product.slug === 'string') {
      if (productBySlug.has(product.slug)) {
        errors.push({
          path: `products[${idx}].slug`,
          code: 'DUPLICATE_PRODUCT_SLUG',
          message: `Duplicate product slug "${product.slug}" in catalog.`,
        });
      } else {
        productBySlug.set(product.slug, product);
      }
    }
  });

  const collectionById = new Set();
  const destinationSlotKeys = new Set();

  collections.forEach((collection, idx) => {
    const cResult = validateCollection(collection);
    cResult.errors.forEach((err) => {
      errors.push({
        path: `collections[${idx}].${err.path}`,
        code: err.code,
        message: err.message,
      });
    });

    if (!isPlainObject(collection)) return;

    if (typeof collection.id === 'string') {
      if (collectionById.has(collection.id)) {
        errors.push({
          path: `collections[${idx}].id`,
          code: 'DUPLICATE_COLLECTION_ID',
          message: `Duplicate collection id "${collection.id}".`,
        });
      } else {
        collectionById.add(collection.id);
      }
    }

    if (typeof collection.destinationId === 'string' && typeof collection.slotKey === 'string') {
      const compositeSlot = `${collection.destinationId}::${collection.slotKey}`;
      if (destinationSlotKeys.has(compositeSlot)) {
        errors.push({
          path: `collections[${idx}].slotKey`,
          code: 'DUPLICATE_DESTINATION_COLLECTION_SLOT',
          message: `Duplicate slotKey "${collection.slotKey}" for destination "${collection.destinationId}".`,
        });
      } else {
        destinationSlotKeys.add(compositeSlot);
      }
    }

    if (Array.isArray(collection.productIds)) {
      collection.productIds.forEach((pid, pIdx) => {
        if (typeof pid !== 'string') return;
        const referenced = productById.get(pid);
        if (!referenced) {
          errors.push({
            path: `collections[${idx}].productIds[${pIdx}]`,
            code: 'UNKNOWN_COLLECTION_PRODUCT_REF',
            message: `Collection "${collection.id}" references unknown product id "${pid}".`,
          });
        } else if (referenced.destinationId !== collection.destinationId) {
          errors.push({
            path: `collections[${idx}].productIds[${pIdx}]`,
            code: 'CROSS_DESTINATION_COLLECTION_MISMATCH',
            message: `Product "${pid}" belongs to "${referenced.destinationId}", cannot be placed in "${collection.destinationId}" collection.`,
          });
        } else if (collection.category && referenced.category !== collection.category) {
          errors.push({
            path: `collections[${idx}].productIds[${pIdx}]`,
            code: 'COLLECTION_CATEGORY_MISMATCH',
            message: `Product "${pid}" (${referenced.category}) does not match collection category "${collection.category}".`,
          });
        }
      });
    }
  });

  return { valid: errors.length === 0, errors };
}
