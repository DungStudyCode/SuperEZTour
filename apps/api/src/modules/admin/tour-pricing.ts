import {tierSchema,type ProductTier} from '@superez/contracts/marketplace';
import { priceForMarket, type CurrencyPolicy } from '@superez/contracts/marketplace';
type Prices = Partial<Record<'KRW' | 'VND', number>>;
import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';

const count = { type: 'integer', minimum: 1, maximum: 1000 };
const nonNegativeCount = { type: 'integer', minimum: 0, maximum: 1000 };
const amount = { type: 'integer', minimum: 1, maximum: 2147483647 };
const nonNegativeAmount = { type: 'integer', minimum: 0, maximum: 2147483647 };
const signedAmount = { type: 'integer', minimum: -2147483647, maximum: 2147483647 };
const pair = (limit: typeof amount) => ({
  type: 'object', additionalProperties: false, minProperties: 1,
  properties: { KRW: limit, VND: limit },
});
const shortId = { type: 'string', minLength: 1, maxLength: 64, pattern: '^[A-Za-z0-9_-]+$' };
const shortCopy = { type: 'string', minLength: 1, maxLength: 160 };
const noteText = { type: 'string', maxLength: 2000 };
const isoDate = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' };
const nullableIsoDate = { type: ['string', 'null'], pattern: '^\\d{4}-\\d{2}-\\d{2}$' };

export const childRuleSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'labelVi', 'labelKo', 'ageFrom', 'ageTo', 'pricingType', 'value'],
  properties: {
    prices: pair(amount),
    id: shortId,
    labelVi: shortCopy,
    labelKo: shortCopy,
    ageFrom: { type: 'integer', minimum: 0, maximum: 17 },
    ageTo: { type: 'integer', minimum: 0, maximum: 17 },
    pricingType: { type: 'string', enum: ['free', 'fixed', 'percent'] },
    value: nonNegativeAmount,
  },
};

export const surchargeSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'kind', 'nameVi', 'nameKo', 'chargeBasis', 'amount'],
  properties: {
    prices: pair(amount),
    id: shortId,
    kind: { type: 'string', enum: ['holiday', 'weekend', 'addon'] },
    nameVi: shortCopy,
    nameKo: shortCopy,
    chargeBasis: { type: 'string', enum: ['per-person', 'per-group'] },
    amount,
    dateFrom: nullableIsoDate,
    dateTo: nullableIsoDate,
    optional: { type: 'boolean' },
  },
};

export const packageSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'tier', 'nameVi', 'nameKo', 'adjustmentType', 'adjustmentValue'],
  properties: {
    prices: pair(signedAmount),
    id: shortId,
    packageTier:tierSchema,
    tier: { type: 'string', enum: ['standard', 'premium', 'custom'] },
    nameVi: shortCopy,
    nameKo: shortCopy,
    adjustmentType: { type: 'string', enum: ['included', 'fixed-per-person', 'fixed-per-group', 'percent'] },
    adjustmentValue: signedAmount,
  },
};

export const seasonSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'nameVi', 'nameKo', 'dateFrom', 'dateTo', 'adjustmentType', 'adjustmentValue'],
  properties: {
    prices: pair(signedAmount),
    id: shortId,
    nameVi: shortCopy,
    nameKo: shortCopy,
    dateFrom: isoDate,
    dateTo: isoDate,
    adjustmentType: { type: 'string', enum: ['fixed-per-person', 'fixed-per-group', 'percent'] },
    adjustmentValue: signedAmount,
  },
};

export const pricingNotesSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['taxIncluded', 'conditionsVi', 'conditionsKo', 'notesVi', 'notesKo'],
  properties: {
    taxIncluded: { type: 'boolean' },
    conditionsVi: noteText,
    conditionsKo: noteText,
    notesVi: noteText,
    notesKo: noteText,
  },
};

export const tourPricingSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['mode', 'currency', 'minGuests', 'maxGuests', 'fixed', 'tiers'],
  properties: {
    mode: { type: 'string', enum: ['fixed', 'tiered', 'group', 'quote-only'] },
    currency: { type: 'string', enum: ['KRW', 'VND'] },
    minGuests: { ...count, type: ['integer', 'null'] },
    maxGuests: { ...count, type: ['integer', 'null'] },
    fixedPrices: pair(amount), groupPrices: pair(amount),
    fixed: { ...amount, type: ['integer', 'null'] },
    groupAmount: { ...amount, type: ['integer', 'null'] },
    tiers: {
      type: 'array',
      maxItems: 100,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['from', 'to', 'amount'],
        properties: { from: count, to: count, amount, prices: pair(amount) },
      },
    },
    childRules: { type: 'array', maxItems: 10, items: childRuleSchema },
    surcharges: { type: 'array', maxItems: 20, items: surchargeSchema },
    packages: { type: 'array', maxItems: 10, items: packageSchema },
    seasons: { type: 'array', maxItems: 20, items: seasonSchema },
    notes: pricingNotesSchema,
  },
};

export type ChildPricingRule = {
  prices?: Prices;
  id: string;
  labelVi: string;
  labelKo: string;
  ageFrom: number;
  ageTo: number;
  pricingType: 'free' | 'fixed' | 'percent';
  value: number;
};

export type PricingSurcharge = {
  prices?: Prices;
  id: string;
  kind: 'holiday' | 'weekend' | 'addon';
  nameVi: string;
  nameKo: string;
  chargeBasis: 'per-person' | 'per-group';
  amount: number;
  dateFrom?: string | null;
  dateTo?: string | null;
  optional?: boolean;
};

export type ServicePackageTier = {
  packageTier?:ProductTier|null;
  prices?: Prices;
  id: string;
  tier: 'standard' | 'premium' | 'custom';
  nameVi: string;
  nameKo: string;
  adjustmentType: 'included' | 'fixed-per-person' | 'fixed-per-group' | 'percent';
  adjustmentValue: number;
};

export type SeasonalPriceRule = {
  prices?: Prices;
  id: string;
  nameVi: string;
  nameKo: string;
  dateFrom: string;
  dateTo: string;
  adjustmentType: 'fixed-per-person' | 'fixed-per-group' | 'percent';
  adjustmentValue: number;
};

export type PricingNotes = {
  taxIncluded: boolean;
  conditionsVi: string;
  conditionsKo: string;
  notesVi: string;
  notesKo: string;
};

export type TourPricing = {
  // Populated only by the public view for existing market settings.
  referenceKrw?: number | null;
  referenceBase?: number | null;
  fixedPrices?: Prices; groupPrices?: Prices;
  mode: 'fixed' | 'tiered' | 'group' | 'quote-only';
  currency: 'KRW' | 'VND';
  minGuests: number | null;
  maxGuests: number | null;
  fixed: number | null;
  groupAmount?: number | null;
  tiers: { prices?: Prices; from: number; to: number; amount: number }[];
  childRules?: ChildPricingRule[];
  surcharges?: PricingSurcharge[];
  packages?: ServicePackageTier[];
  seasons?: SeasonalPriceRule[];
  notes?: PricingNotes;
};

export type PricingPreviewOptions = {
  children?: { ruleId: string; count: number }[];
  departureDate?: string | null;
  packageId?: string | null;
  surchargeIds?: string[];
};

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function isWeekendIsoDate(value: string): boolean {
  const [y, m, d] = value.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 || day === 6;
}

export function isSelectableSurcharge(rule:PricingSurcharge):boolean{
  return rule.optional===true||rule.kind==='addon';
}

export async function readPricing(db: Pick<PoolClient, 'query'>, id: string) {
  const {rows:[row]}=await db.query<{configuration:TourPricing;amount:number|null;krw:number|null}>(`
    SELECT c.configuration,p.price_amount AS amount,m.manual_krw AS krw
      FROM superez_catalog.private_tour_pricing c JOIN superez_catalog.products p ON p.id=c.product_id
      LEFT JOIN superez_catalog.market_prices m ON m.product_id=p.id AND m.package_key='' AND m.method='manual'
      WHERE c.product_id=$1`,[id]);
  const pricing=row?.configuration;
  // Expose a legacy market override only on the matching reference unit.
  if(pricing?.currency==='VND'&&row.amount&&row.krw){
    const prices={VND:row.amount,KRW:row.krw};
    if(pricing.mode==='fixed'&&pricing.fixed===row.amount)pricing.fixedPrices??=prices;
    if(pricing.mode==='group'&&pricing.groupAmount===row.amount)pricing.groupPrices??=prices;
    if(pricing.mode==='tiered')for(const tier of pricing.tiers){
      if(tier.amount===row.amount)tier.prices??=prices;
    }
  }
  return pricing;
}

function invalidPricing(code: string, field: string, reason = code): never {
  throw new ApiError(422, code, [{ path: `pricing.${field}`, code: reason }]);
}


// Scalars keep legacy readers compatible. Only explicitly entered amounts belong in a pair.
export function marketPricing(input: TourPricing, target: TourPricing['currency'], policy: CurrencyPolicy | null): TourPricing {
  const source = input.currency;
  function resolve(value: number, prices: Prices | undefined, field: string) {
    const other = target === 'KRW' ? 'VND' : 'KRW';
    const manual = prices ? prices[target] : source === target ? value : undefined;
    if (manual !== undefined) return manual;
    if (!prices && target==='KRW' && input.referenceKrw && value===input.referenceBase &&
        (field==='fixed' || field==='groupAmount' || field.startsWith('tiers.'))) return input.referenceKrw;
    const original = prices?.[other] ?? value;
    if (!original) return 0;
    const result = priceForMarket({amount:original,currency:other},target,policy);
    if (result.currency !== target || Math.abs(result.amount)>2147483647)
      invalidPricing('TOUR_PRICE_UNAVAILABLE',field);
    return result.amount;
  }
  return {
    ...input, currency:target,
    fixed: input.fixed == null && !input.fixedPrices ? null : resolve(input.fixed ?? 0,input.fixedPrices,'fixed'),
    ...(input.groupAmount != null || input.groupPrices ? {groupAmount:resolve(input.groupAmount ?? 0,input.groupPrices,'groupAmount')} : {}),
    tiers: input.tiers.map((r,i)=>({...r,amount:resolve(r.amount,r.prices,`tiers.${i}.amount`)})),
    childRules: input.childRules?.map((r,i)=>r.pricingType==='fixed'
      ? {...r,value:resolve(r.value,r.prices,`childRules.${i}.value`)} : r),
    surcharges: input.surcharges?.map((r,i)=>({...r,amount:resolve(r.amount,r.prices,`surcharges.${i}.amount`)})),
    packages: input.packages?.map((r,i)=>r.adjustmentType.startsWith('fixed')
      ? {...r,adjustmentValue:resolve(r.adjustmentValue,r.prices,`packages.${i}.adjustmentValue`)} : r),
    seasons: input.seasons?.map((r,i)=>r.adjustmentType.startsWith('fixed')
      ? {...r,adjustmentValue:resolve(r.adjustmentValue,r.prices,`seasons.${i}.adjustmentValue`)} : r),
  };
}

export function projectPricing(input: TourPricing, requireComplete: boolean) {
  const tiers = [...input.tiers].sort((a, b) => a.from - b.from);
  const min = input.minGuests;
  const max = input.maxGuests;

  if (min !== null && max !== null && min > max) {
    invalidPricing('INVALID_TOUR_GUEST_RANGE', 'maxGuests', 'INVALID_RANGE');
  }
  if (input.mode === 'tiered') {
    const ordered = input.tiers.map((tier, index) => ({ ...tier, index })).sort((a, b) => a.from - b.from);
    for (const [i, tier] of ordered.entries()) {
      if ((i > 0 && tier.from <= ordered[i - 1].to) || (min !== null && tier.from < min)) {
        invalidPricing('INVALID_TOUR_PRICE_TIERS', `tiers.${tier.index}.from`);
      }
      if (tier.from > tier.to || (max !== null && tier.to > max)) {
        invalidPricing('INVALID_TOUR_PRICE_TIERS', `tiers.${tier.index}.to`);
      }
    }
  }

  // Child age rule validation: no invalid bounds or overlapping age intervals
  const childRules = (input.childRules ?? []).map((rule, index) => ({ ...rule, index })).sort((a, b) => a.ageFrom - b.ageFrom);
  for (let i = 0; i < childRules.length; i++) {
    const rule = childRules[i];
    if (rule.ageFrom > rule.ageTo) invalidPricing('INVALID_TOUR_CHILD_PRICING', `childRules.${rule.index}.ageTo`, 'INVALID_RANGE');
    if (i > 0 && rule.ageFrom <= childRules[i - 1].ageTo) {
      invalidPricing('INVALID_TOUR_CHILD_PRICING', `childRules.${rule.index}.ageFrom`, 'OVERLAP');
    }
    if (rule.pricingType === 'percent' && rule.value > 100) {
      invalidPricing('INVALID_TOUR_CHILD_PRICING', `childRules.${rule.index}.value`);
    }
    if (rule.pricingType === 'fixed' && rule.value < 1) {
      invalidPricing('INVALID_TOUR_CHILD_PRICING', `childRules.${rule.index}.value`);
    }
  }

  // Seasonal pricing validation: valid dates, dateFrom <= dateTo, no overlaps
  const seasons = (input.seasons ?? []).map((season, index) => ({ ...season, index })).sort((a, b) => a.dateFrom.localeCompare(b.dateFrom));
  for (let i = 0; i < seasons.length; i++) {
    const season = seasons[i];
    if (!isValidIsoDate(season.dateFrom)) invalidPricing('INVALID_TOUR_SEASON_OVERLAP', `seasons.${season.index}.dateFrom`, 'INVALID_DATE');
    if (!isValidIsoDate(season.dateTo)) invalidPricing('INVALID_TOUR_SEASON_OVERLAP', `seasons.${season.index}.dateTo`, 'INVALID_DATE');
    if (season.dateFrom > season.dateTo) invalidPricing('INVALID_TOUR_SEASON_OVERLAP', `seasons.${season.index}.dateTo`, 'INVALID_RANGE');
    if (i > 0 && season.dateFrom <= seasons[i - 1].dateTo) {
      invalidPricing('INVALID_TOUR_SEASON_OVERLAP', `seasons.${season.index}.dateFrom`, 'OVERLAP');
    }
    if (season.adjustmentType === 'percent' && (season.adjustmentValue < -90 || season.adjustmentValue > 500)) {
      invalidPricing('INVALID_TOUR_SEASON_OVERLAP', `seasons.${season.index}.adjustmentValue`);
    }
  }

  // Surcharge date validation
  const surcharges = input.surcharges ?? [];
  for (const [index, s] of surcharges.entries()) {
    if (s.dateFrom && !isValidIsoDate(s.dateFrom)) invalidPricing('INVALID_TOUR_SURCHARGE_DATES', `surcharges.${index}.dateFrom`, 'INVALID_DATE');
    if (s.dateTo && !isValidIsoDate(s.dateTo)) invalidPricing('INVALID_TOUR_SURCHARGE_DATES', `surcharges.${index}.dateTo`, 'INVALID_DATE');
    if (s.dateFrom && s.dateTo && s.dateFrom > s.dateTo) invalidPricing('INVALID_TOUR_SURCHARGE_DATES', `surcharges.${index}.dateTo`, 'INVALID_RANGE');
  }

  // Package percent bounds check
  for (const [index, pkg] of (input.packages ?? []).entries()) {
    if (pkg.adjustmentType === 'percent' && (pkg.adjustmentValue < -90 || pkg.adjustmentValue > 500)) {
      invalidPricing('INVALID_TOUR_PRICE_TIERS', `packages.${index}.adjustmentValue`);
    }
  }

  if (requireComplete && input.mode !== 'quote-only') {
    if (min === null || max === null) throw new ApiError(422, 'INCOMPLETE_TOUR_PRICE');
    if (input.mode === 'fixed' && (input.fixed === null || input.fixed < 1)) {
      throw new ApiError(422, 'INCOMPLETE_TOUR_PRICE');
    }
    if (input.mode === 'group' && (input.groupAmount == null || input.groupAmount < 1)) {
      throw new ApiError(422, 'INCOMPLETE_TOUR_PRICE');
    }
    if (
      input.mode === 'tiered' &&
      (!tiers.length ||
        tiers[0].from !== min ||
        tiers.at(-1)?.to !== max ||
        tiers.some((tier, i) => i > 0 && tier.from !== tiers[i - 1].to + 1))
    ) {
      throw new ApiError(422, 'INCOMPLETE_TOUR_PRICE');
    }
  }

  const starting = tiers.reduce<typeof tiers[number] | undefined>(
    (best, tier) => (!best || tier.amount < best.amount ? tier : best),
    undefined
  );

  const price =
    input.mode === 'fixed'
      ? (input.fixed ?? null)
      : input.mode === 'tiered'
        ? (starting?.amount ?? null)
        : input.mode === 'group'
          ? (input.groupAmount ?? null)
          : null;

  const projectedMode: 'fixed' | 'starting' | 'quote-only' =
    price === null
      ? 'quote-only'
      : input.mode === 'tiered'
        ? 'starting'
        : 'fixed';

  const projectedUnit: 'person' | 'group' | null =
    price === null ? null : input.mode === 'group' ? 'group' : 'person';

  return {
    configuration: {
      ...input,
      tiers,
      ...(input.groupAmount !== undefined ? { groupAmount: input.groupAmount } : {}),
    },
    price,
    mode: projectedMode,
    unit: projectedUnit,
    groupSize: input.mode === 'tiered' ? (starting?.from ?? null) : null,
  };
}

export async function savePricing(db: PoolClient, id: string, input: TourPricing) {
  await db.query(
    `INSERT INTO superez_catalog.private_tour_pricing(product_id,currency,configuration) VALUES($1,$2,$3)
     ON CONFLICT(product_id) DO UPDATE SET currency=excluded.currency, configuration=excluded.configuration`,
    [id, input.currency, input]
  );
}

export const pricingPreviewSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['pricing', 'guests'],
  properties: {
    currency: {type:'string',enum:['KRW','VND']},
    // Draft previews may carry manual prices before a legacy scalar has been materialized.
    pricing: {
      ...tourPricingSchema,
      properties:{
        ...tourPricingSchema.properties,
        tiers:{
          ...tourPricingSchema.properties.tiers,
          items:{
            ...tourPricingSchema.properties.tiers.items,
            required:['from','to'],
            anyOf:[
              {required:['amount'],properties:{amount}},
              {required:['prices'],properties:{prices:pair(amount)}},
            ],
            properties:{...tourPricingSchema.properties.tiers.items.properties,amount:nonNegativeAmount},
          },
        },
      },
    },
    guests: nonNegativeCount,
    children: {
      type: 'array',
      maxItems: 10,
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['ruleId', 'count'],
        properties: { ruleId: shortId, count: nonNegativeCount },
      },
    },
    departureDate: nullableIsoDate,
    packageId: { type: ['string', 'null'], maxLength: 64 },
    surchargeIds: { type: 'array', maxItems: 20, items: shortId },
  },
};

const singlePreview = {
  type: 'object',
  additionalProperties: false,
  required: ['reference', 'mode', 'unit', 'each', 'total', 'breakdown'],
  properties: {
    reference: { type: ['integer', 'null'] },
    mode: { type: 'string', enum: ['fixed', 'starting', 'quote-only'] },
    unit: { type: ['string', 'null'], enum: ['person', 'group', null] },
    each: { type: ['integer', 'null'] },
    total: { type: ['integer', 'null'] },
    breakdown: {
      type: 'object',
      additionalProperties: false,
      required: [
        'baseTotal',
        'childrenTotal',
        'packageAdjustment',
        'seasonAdjustment',
        'surchargeTotal',
        'matchedSeasonId',
        'appliedSurchargeIds',
      ],
      properties: {
        baseTotal: { type: ['integer', 'null'] },
        childrenTotal: { type: 'integer' },
        packageAdjustment: { type: 'integer' },
        seasonAdjustment: { type: 'integer' },
        surchargeTotal: { type: 'integer' },
        matchedSeasonId: { type: ['string', 'null'] },
        appliedSurchargeIds: { type: 'array', items: { type: 'string' } },
      },
    },
  },
};

export const pricingPreviewResult = {
  ...singlePreview,
  properties:{...singlePreview.properties,alternate:singlePreview},
};

export function previewPricing(
  input: TourPricing,
  guests: number,
  options: PricingPreviewOptions = {},
  requireComplete = false
) {
  const config = projectPricing(input, requireComplete);
  const childEntries = options.children ?? [];
  const totalChildren = childEntries.reduce((sum, entry) => sum + entry.count, 0);
  const partySize = guests + totalChildren;
  const depDate = options.departureDate && isValidIsoDate(options.departureDate) ? options.departureDate : null;

  const emptyBreakdown = {
    baseTotal: null as number | null,
    childrenTotal: 0,
    packageAdjustment: 0,
    seasonAdjustment: 0,
    surchargeTotal: 0,
    matchedSeasonId: null as string | null,
    appliedSurchargeIds: [] as string[],
    surchargeLines: [] as {id:string; amount:number}[],
  };

  if (partySize < 1 || input.mode === 'quote-only') {
    return {
      reference: config.price,
      mode: config.mode,
      unit: config.unit,
      each: null,
      total: null,
      appliedTier: null,
      baseUnitAmount: null,
      breakdown: emptyBreakdown,
    };
  }

  const within =
    (input.minGuests === null || partySize >= input.minGuests) &&
    (input.maxGuests === null || partySize <= input.maxGuests);

  if (!within) {
    return {
      reference: config.price,
      mode: config.mode,
      unit: config.unit,
      each: null,
      total: null,
      appliedTier: null,
      baseUnitAmount: null,
      breakdown: emptyBreakdown,
    };
  }

  let adultUnit: number | null = null;
  let baseTotal: number | null = null;
  let appliedTier: TourPricing['tiers'][number] | null = null;

  if (input.mode === 'fixed') {
    adultUnit = input.fixed ?? null;
    baseTotal = adultUnit !== null && guests > 0 ? adultUnit * guests : adultUnit !== null ? 0 : null;
  } else if (input.mode === 'tiered') {
    appliedTier = config.configuration.tiers.find((row) => row.from <= partySize && partySize <= row.to) ?? null;
    adultUnit = appliedTier?.amount ?? null;
    baseTotal = adultUnit !== null && guests > 0 ? adultUnit * guests : adultUnit !== null ? 0 : null;
  } else if (input.mode === 'group') {
    baseTotal = input.groupAmount ?? null;
    adultUnit = baseTotal !== null ? Math.round(baseTotal / partySize) : null;
  }

  if (baseTotal === null) {
    return {
      reference: config.price,
      mode: config.mode,
      unit: config.unit,
      each: null,
      total: null,
      appliedTier: null,
      baseUnitAmount: null,
      breakdown: emptyBreakdown,
    };
  }

  // Children pricing (entire itinerary, not multiplied by days)
  let childrenTotal = 0;
  for (const entry of childEntries) {
    if (entry.count <= 0) continue;
    const rule = (input.childRules ?? []).find((r) => r.id === entry.ruleId);
    if (!rule) continue;
    if (input.mode === 'group' && rule.pricingType !== 'fixed') continue;
    if (rule.pricingType === 'free') continue;
    if (rule.pricingType === 'fixed') {
      childrenTotal += rule.value * entry.count;
    } else if (rule.pricingType === 'percent' && adultUnit !== null) {
      childrenTotal += Math.round((adultUnit * rule.value) / 100) * entry.count;
    }
  }

  const subtotalBeforePackage = baseTotal + childrenTotal;

  // Service package adjustment
  let packageAdjustment = 0;
  if (options.packageId) {
    const pkg = (input.packages ?? []).find((p) => p.id === options.packageId);
    if (pkg) {
      if (pkg.adjustmentType === 'fixed-per-person') {
        packageAdjustment = pkg.adjustmentValue * partySize;
      } else if (pkg.adjustmentType === 'fixed-per-group') {
        packageAdjustment = pkg.adjustmentValue;
      } else if (pkg.adjustmentType === 'percent') {
        packageAdjustment = Math.round((subtotalBeforePackage * pkg.adjustmentValue) / 100);
      }
    }
  }

  // Seasonal period adjustment when departureDate matches
  let seasonAdjustment = 0;
  let matchedSeasonId: string | null = null;
  if (depDate) {
    const matchedSeason = (input.seasons ?? []).find((s) => s.dateFrom <= depDate && depDate <= s.dateTo);
    if (matchedSeason) {
      matchedSeasonId = matchedSeason.id;
      if (matchedSeason.adjustmentType === 'fixed-per-person') {
        seasonAdjustment = matchedSeason.adjustmentValue * partySize;
      } else if (matchedSeason.adjustmentType === 'fixed-per-group') {
        seasonAdjustment = matchedSeason.adjustmentValue;
      } else if (matchedSeason.adjustmentType === 'percent') {
        seasonAdjustment = Math.round((subtotalBeforePackage * matchedSeason.adjustmentValue) / 100);
      }
    }
  }

  // Surcharges (holiday date match, weekend date match, plus explicit selected addons)
  const selectedIds = new Set(options.surchargeIds ?? []);
  const appliedSurchargeIds: string[] = [];
  const surchargeLines: {id:string; amount:number}[] = [];
  let surchargeTotal = 0;

  for (const s of input.surcharges ?? []) {
    let applies = false;
    if (selectedIds.has(s.id)) {
      applies = true;
    } else if (!s.optional && depDate) {
      if (s.kind === 'holiday') {
        const afterStart = !s.dateFrom || depDate >= s.dateFrom;
        const beforeEnd = !s.dateTo || depDate <= s.dateTo;
        if ((s.dateFrom || s.dateTo) && afterStart && beforeEnd) applies = true;
      } else if (s.kind === 'weekend' && isWeekendIsoDate(depDate)) {
        applies = true;
      }
    }
    if (!applies) continue;
    appliedSurchargeIds.push(s.id);
    const amount=s.chargeBasis === 'per-person' ? s.amount * partySize : s.amount;
    surchargeLines.push({id:s.id,amount});
    surchargeTotal += amount;
  }

  const total = Math.max(0, subtotalBeforePackage + packageAdjustment + seasonAdjustment + surchargeTotal);
  const each = partySize > 0 ? Math.round(total / partySize) : null;

  return {
    reference: config.price,
    mode: config.mode,
    unit: config.unit,
    each,
    total,
    appliedTier,
    baseUnitAmount:input.mode==='group'?input.groupAmount??null:adultUnit,
    breakdown: {
      baseTotal,
      childrenTotal,
      packageAdjustment,
      seasonAdjustment,
      surchargeTotal,
      matchedSeasonId,
      appliedSurchargeIds,
      surchargeLines,
    },
  };
}
