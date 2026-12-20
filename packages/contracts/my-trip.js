import { isValidCalendarDate } from './index.js';

export const tripFields = {
  'private-tours': { stayId:'option',upgradeIds:'options',packageRequest:'boolean',occasionId:'option',coupleNotes:'coupleMemo',departureDate:'date', adults:'count', childAges:'ages', packageId:'option', surchargeIds:'options', largeGroup:'boolean', serviceDate:'date',tierCounts:'tierCounts',pickupZoneId:'option',hotel:'hotel',notes:'dailyMemo',currency:'currency',estimateToken:'token' },
  accommodation: { checkIn:'date', checkOut:'date', roomTypeId:'option', ratePlanId:'option', roomCount:'count', occupancy:'occupancy' },
  'private-transport': { serviceDate:'date', pickupTime:'time', pickupPlaceId:'option', dropoffPlaceId:'option', tripMode:'mode', vehicleTypeId:'option', passengers:'count', luggageCount:'nonnegative', vehicleCount:'count' },
  golf: { packageId:'option', preferredTimeWindow:'window', notes:'memo', serviceDate:'date', teeTime:'time', courseId:'option', players:'count', holes:'holes', addOnIds:'options' },
  'attraction-tickets': { serviceDate:'date', slotId:'option', ticketTypeId:'option', ageBandId:'option' },
  experiences: { stayId:'option',upgradeIds:'options',packageRequest:'boolean', occasionId:'option', coupleNotes:'coupleMemo', serviceDate:'date', slotId:'option', variantId:'option', adults:'count', childAges:'ages', tierCounts:'tierCounts',pickupZoneId:'option',hotel:'hotel',notes:'dailyMemo',currency:'currency',estimateToken:'token' },
  dining: { serviceDate:'date', seatingTime:'time', menuId:'option', guests:'count', dietaryRestrictionCodes:'options' },
  cruises: { departureDate:'date', sailingId:'option', cabinTypeId:'option', cabinCount:'count', occupancy:'occupancy' },
  'spa-wellness': { serviceDate:'date', startTime:'time', treatmentId:'option', durationMinutes:'count', guests:'count' },
  'local-guides': { serviceDate:'date', startTime:'time', durationMinutes:'count', areaId:'option', languageCode:'language', groupSize:'count' },
};

const integer = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
const ages = value => Array.isArray(value) && value.length <= 999 && value.every(age => integer(age, 0, 17));
const id = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(value);
const checks = {
  date: value => typeof value === 'string' && isValidCalendarDate(value),
  window: value => ['morning','afternoon','flexible'].includes(value),
  coupleMemo: value => typeof value==='string' && value.length<=1000 && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value),
  memo: value => typeof value==='string' && value.length<=500 && !/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value),
  time: value => typeof value === 'string' && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(value),
  count: value => integer(value, 1, 999),
  nonnegative: value => integer(value, 0, 999),
  holes: value => [9, 18].includes(value),
  ages,
  option: id,
  options: value => Array.isArray(value) && value.length <= 20 && value.every(id),
  occupancy: value => Array.isArray(value) && value.length <= 50 && value.every(room => room &&
    Object.keys(room).length === 2 && integer(room.adults, 1, 999) && ages(room.childAges)),
  boolean: value => typeof value === 'boolean',
  mode: value => ['ONE_WAY', 'ROUND_TRIP'].includes(value),
  language: value => ['ko', 'vi', 'en'].includes(value),
  tierCounts: value => value && typeof value==='object' && !Array.isArray(value) && Object.keys(value).length<=60 &&
    Object.entries(value).every(([key,count])=>id(key)&&integer(count,0,999)),
  hotel: value => typeof value==='string' && value.length<=120 && !/[<>\x00-\x1f]/.test(value),
  dailyMemo: value => typeof value==='string' && value.length<=350 && !/[<>\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value),
  currency: value => ['VND','KRW'].includes(value),
  token: value => typeof value==='string' && /^[a-f0-9]{64}$/.test(value),
};

export function normalizeConfiguration(kind, raw) {
  if (!Object.hasOwn(tripFields, kind) || !raw || raw.kind !== kind || Array.isArray(raw)) return null;
  const fields = tripFields[kind];
  if (Object.keys(raw).some(key => key !== 'kind' && !Object.hasOwn(fields, key))) return null;
  const normalized = { kind };
  for (const [field, type] of Object.entries(fields)) {
    if (['upgradeIds','packageRequest'].includes(field)&&(!raw.stayId||raw[field]==null))continue;
    if (['stayId','occasionId','coupleNotes'].includes(field)&&!raw.stayId&&!raw.occasionId&&!raw.coupleNotes)continue;
    // Keep persisted legacy selections byte-compatible unless Daily Tour is selected.
    if(field==='serviceDate'&&kind==='private-tours'&&!raw.tierCounts&&!raw.stayId)continue;
    if (['tierCounts','pickupZoneId','hotel','notes','currency','estimateToken'].includes(field) && ['experiences','private-tours'].includes(kind) && !raw.tierCounts) continue;
    const value = raw[field] ?? (['ages', 'options', 'occupancy'].includes(type) ? [] : null);
    if (value !== null && !checks[type](value)) return null;
    normalized[field] = type === 'options' ? [...new Set(value)].sort()
      : type === 'ages' ? [...value].sort((a,b) => a-b)
      : type === 'tierCounts' && value ? Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)))
      : ['hotel','dailyMemo'].includes(type) && value ? value.trim().normalize('NFC') : value;
  }
  if (normalized.checkIn && normalized.checkOut && normalized.checkIn >= normalized.checkOut) return null;
  const units = normalized.roomCount ?? normalized.cabinCount;
  if (units && normalized.occupancy?.length && units !== normalized.occupancy.length) return null;
  return normalized;
}
