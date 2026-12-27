import {unusualTierCurrencies} from './tourClassificationModel';
import {TierPicker} from './TierPicker';
import {liveTourPricing} from './drafts';
import {useQuery} from '@tanstack/react-query';
import {priceForMarket, type CurrencyPolicy} from '@superez/contracts/marketplace';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useLocale } from '../../app/locale';
import { useSession } from '../../app/session';
import { AdminError, type AdminFieldIssue } from '../../api/client';
import type {
  ChildPricingRule,
  PricingNotes,
  PricingSurcharge,
  SeasonalPriceRule,
  ServicePackageTier,
  TourPricing,
} from './drafts';
import css from './TourPricingManager.module.css';

type PreviewBreakdown = {
  baseTotal: number | null;
  childrenTotal: number;
  packageAdjustment: number;
  seasonAdjustment: number;
  surchargeTotal: number;
  matchedSeasonId: string | null;
  appliedSurchargeIds: string[];
};

type PreviewResult = {
  alternate?:PreviewResult;
  reference: number | null;
  mode: 'fixed' | 'starting' | 'quote-only';
  unit: 'person' | 'group' | null;
  each: number | null;
  total: number | null;
  breakdown: PreviewBreakdown;
};

type Props = {
  unconfigured?: boolean;
  value: TourPricing;
  change: (value: TourPricing) => void;
  locked: boolean;
  durationLabel?: string | null;
  openClassification: () => void;
  issues: AdminFieldIssue[];
};

const makeId = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const EMPTY_NOTES: PricingNotes = {
  taxIncluded: true,
  conditionsVi: '',
  conditionsKo: '',
  notesVi: '',
  notesKo: '',
};
const EMPTY_CHILD_RULES: ChildPricingRule[] = [];
const EMPTY_SURCHARGES: PricingSurcharge[] = [];
const EMPTY_PACKAGES: ServicePackageTier[] = [];
const EMPTY_SEASONS: SeasonalPriceRule[] = [];

export function TourPricingManager({ unconfigured, value, change: onChange, locked, durationLabel, openClassification, issues }: Props) {
  const { t, locale } = useLocale();
  const { api } = useSession();
  const formFields = useRef<HTMLDivElement>(null);
  const [nativeIssue, setNativeIssue] = useState<AdminFieldIssue>();
  const firstIssue = nativeIssue ?? issues[0];
  const change = (next: TourPricing) => {
    setNativeIssue(undefined);
    onChange(next);
  };

  useEffect(() => {
    if (!firstIssue || locked) return;
    const root = formFields.current;
    const target = root?.querySelector<HTMLElement>(`[data-pricing-field="${CSS.escape(firstIssue.path)}"]`)
      ?? root?.querySelector<HTMLElement>(`[data-pricing-group="${CSS.escape(firstIssue.path.split('.')[1] ?? '')}"]`)
      ?? root;
    if (!target) return;
    const details = target.closest('details');
    if (details) details.open = true;
    const focusTarget = target instanceof HTMLDetailsElement ? target.querySelector('summary') : target;
    focusTarget?.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center' });
  }, [firstIssue, locked]);

  const issueAt = (field: string) => [nativeIssue, ...issues].find(issue => issue?.path === `pricing.${field}`);
  const fieldId = (field: string) => `tour-price-error-${field}`;
  const fieldProps = (field: string) => ({
    'data-pricing-field': `pricing.${field}`,
    'aria-invalid': issueAt(field) ? true : undefined,
    'aria-describedby': issueAt(field) ? fieldId(field) : undefined,
  });
  const fieldError = (field: string) => {
    const issue = issueAt(field);
    if (!issue) return null;
    const message = issue.code === 'REQUIRED' ? t('Vui lòng nhập giá trị.', '값을 입력하세요.')
      : issue.code === 'OVERLAP' ? t('Khoảng này trùng với một cấu hình khác.', '다른 설정의 범위와 겹칩니다.')
      : issue.code === 'INVALID_RANGE' ? t('Giá trị kết thúc phải từ giá trị bắt đầu trở lên.', '종료 값은 시작 값 이상이어야 합니다.')
      : issue.code === 'INVALID_DATE' ? t('Ngày không hợp lệ.', '유효하지 않은 날짜입니다.')
      : t('Giá trị không hợp lệ. Vui lòng kiểm tra định dạng hoặc khoảng cho phép.', '형식과 허용 범위를 확인하세요.');
    return <small className={css.fieldIssue} id={fieldId(field)} role="alert">{message}</small>;
  };

  const [guests, setGuests] = useState<number | null>(null);
  const [childCounts, setChildCounts] = useState<Record<string, number>>({});
  const [departureDate, setDepartureDate] = useState<string>('');
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');
  const [selectedSurcharges, setSelectedSurcharges] = useState<string[]>([]);
  const [previewCurrency,setPreviewCurrency] = useState(value.currency);
  const [preview, setPreview] = useState<PreviewResult>();
  const [failure, setFailure] = useState<AdminError>();
  const [pending, setPending] = useState(false);
  const {data: settings} = useQuery({
    queryKey: ['catalog-currency'],
    queryFn: ({signal}) => api.get<{policy: CurrencyPolicy | null}>('/catalog/currency','golf',signal),
  });
  const policy = settings?.policy ?? null;


  const min = Math.trunc(Math.min(1000, Math.max(1, value.minGuests ?? 1)));
  const max = Math.trunc(Math.min(1000, Math.max(min, value.maxGuests ?? 1000)));
  const hasBounds = value.minGuests !== null && value.maxGuests !== null && value.minGuests === min && value.maxGuests === max;

  const childRules = value.childRules ?? EMPTY_CHILD_RULES;
  const surcharges = value.surcharges ?? EMPTY_SURCHARGES;
  const packages = value.packages ?? EMPTY_PACKAGES;
  const seasons = value.seasons ?? EMPTY_SEASONS;
  const notes = value.notes ?? EMPTY_NOTES;

  const totalChildren = useMemo(
    () => childRules.reduce((sum, rule) => sum + (childCounts[rule.id] ?? 0), 0),
    [childRules, childCounts]
  );
  const minAdults = Math.max(0, min - totalChildren);
  const maxAdults = Math.max(0, max - totalChildren);
  const testAdults = Math.min(maxAdults, Math.max(minAdults, guests ?? minAdults));

  const money = (amount: number) =>
    new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN', {
      style: 'currency',
      currency: previewCurrency,
    }).format(amount);
  const numberFmt = new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN');

  const [minusField,setMinusField] = useState('');
  type Currency = TourPricing['currency'];
  type Pair = Partial<Record<Currency, number>>;
  function amountInput(label: string, amount: number | null | undefined, field: string, isInvalid=false, allowZero=false) {
    const [section,index,key] = field.split('.');
    const group = section as 'tiers'|'surcharges'|'childRules'|'packages'|'seasons';
    const row = key ? value[group]?.[Number(index)] : undefined;
    const saved = row ? row.prices : section==='fixed' ? value.fixedPrices : value.groupPrices;
    const prices: Pair = saved ?? (amount || (amount===0 && allowZero) ? {[value.currency]:amount} : {});
    function resolve(pair: Pair, currency: Currency) {
      if (pair[currency] != null) return pair[currency];
      const other = currency==='KRW' ? 'VND' : 'KRW';
      const source = pair[other];
      if (!source) return source;
      const result = priceForMarket({amount:source,currency:other},currency,policy);
      return result.currency===currency ? result.amount : undefined;
    }
    function update(currency: Currency, text: string) {
      const raw = text.replace(/[.,\s]/g,'');
      if (!(allowZero ? /^-?\d*$/ : /^\d*$/).test(raw) || Math.abs(Number(raw))>2147483647) return;
      setMinusField(raw==='-' ? field+currency : '');
      if(raw==='-') return;
      const pair = {...prices};
      if (raw && raw!=='-' && (allowZero || Number(raw)>0)) pair[currency]=Number(raw);
      else delete pair[currency];
      const manual = Object.keys(pair).length ? pair : undefined;
      const scalar = resolve(pair,value.currency);
      const next = structuredClone(value);
      if (key) Object.assign(next[group]![Number(index)],{prices:manual,[key]:scalar ?? 0});
      else if (section==='fixed') { next.fixedPrices=manual; next.fixed=scalar ?? null; }
      else { next.groupPrices=manual; next.groupAmount=scalar ?? null; }
      change(next);
    }
    return <>
      <span className={css.dual}>
        {(['KRW','VND'] as const).map(currency=>{
          const auto = resolve(prices,currency);
          return <span key={currency}>{currency} · {prices[currency]!=null?t('Nhập tay','직접 입력'):t('Tự động','자동')}
            <input {...fieldProps(field)} aria-label={label+' '+currency} disabled={locked}
              inputMode={allowZero?'text':'numeric'} aria-invalid={isInvalid || !!issueAt(field)}
              onBlur={()=>setMinusField('')}
              value={minusField===field+currency?'-':prices[currency]==null?'':numberFmt.format(prices[currency]!)}
              placeholder={auto==null?'—':numberFmt.format(auto)}
              onChange={event=>update(currency,event.target.value)}/>
          </span>;
        })}
      </span>
      {fieldError(field)}
    </>;
  }

  // Local overlap/validation checks so admin gets immediate feedback before saving
  const tierConflict = (index: number) => {
    const row = value.tiers[index];
    return (
      row.from < 1 ||
      row.to < row.from ||
      row.amount < 1 ||
      (value.minGuests !== null && row.from < value.minGuests) ||
      (value.maxGuests !== null && row.to > value.maxGuests) ||
      value.tiers.some((other, i) => i !== index && other.from <= row.to && row.from <= other.to)
    );
  };

  const childOverlapError = useMemo(() => {
    const sorted = [...childRules].sort((a, b) => a.ageFrom - b.ageFrom);
    for (let i = 0; i < sorted.length; i++) {
      const r = sorted[i];
      if (r.ageFrom > r.ageTo) return true;
      if (i > 0 && r.ageFrom <= sorted[i - 1].ageTo) return true;
      if (r.pricingType === 'percent' && r.value > 100) return true;
    }
    return false;
  }, [childRules]);

  const seasonOverlapError = useMemo(() => {
    const validDates = seasons.filter((s) => isoDateRegex.test(s.dateFrom) && isoDateRegex.test(s.dateTo));
    const sorted = [...validDates].sort((a, b) => a.dateFrom.localeCompare(b.dateFrom));
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i].dateFrom > sorted[i].dateTo) return true;
      if (i > 0 && sorted[i].dateFrom <= sorted[i - 1].dateTo) return true;
    }
    return seasons.some((s) => !isoDateRegex.test(s.dateFrom) || !isoDateRegex.test(s.dateTo));
  }, [seasons]);

  const surchargeDateError = useMemo(
    () =>
      surcharges.some(
        (s) =>
          (s.dateFrom && !isoDateRegex.test(s.dateFrom)) ||
          (s.dateTo && !isoDateRegex.test(s.dateTo)) ||
          (s.dateFrom && s.dateTo && s.dateFrom > s.dateTo)
      ),
    [surcharges]
  );

  // Build schema-clean payload for Pricing Engine preview
  const previewPayload = useMemo(()=>liveTourPricing(value),[value]);

  useEffect(() => {
    setPreview(undefined);
    setFailure(undefined);
    if (previewPayload.mode === 'quote-only' || totalChildren > max) {
      setPending(false);
      return;
    }
    setPending(true);
    let active = true;
    const timer = setTimeout(() => {
      const childrenArg = childRules
        .map((rule) => ({ ruleId: rule.id, count: childCounts[rule.id] ?? 0 }))
        .filter((entry) => entry.count > 0);
      void api
        .write<PreviewResult>('/catalog/tours/pricing-preview', 'tour_pricing_preview', {
          pricing: previewPayload, currency:previewCurrency,
          guests: testAdults,
          ...(childrenArg.length ? { children: childrenArg } : {}),
          ...(isoDateRegex.test(departureDate) ? { departureDate } : {}),
          ...(selectedPackageId ? { packageId: selectedPackageId } : {}),
          ...(selectedSurcharges.length ? { surchargeIds: selectedSurcharges } : {}),
        })
        .then((result) => {
          if (active) setPreview(result.data);
        })
        .catch((error:AdminError) => {
          if (active) setFailure(error);
        })
        .finally(() => {
          if (active) setPending(false);
        });
    }, 360);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [api, previewCurrency, policy, previewPayload, testAdults, totalChildren, max, childCounts, departureDate, selectedPackageId, selectedSurcharges, childRules]);

  const updateChildRules = (next: ChildPricingRule[]) => change({ ...value, childRules: next });
  const updateSurcharges = (next: PricingSurcharge[]) => change({ ...value, surcharges: next });
  const updatePackages = (next: ServicePackageTier[]) => change({ ...value, packages: next });
  const updateSeasons = (next: SeasonalPriceRule[]) => change({ ...value, seasons: next });
  const updateNotes = (patch: Partial<PricingNotes>) =>
    change({ ...value, notes: { ...(value.notes ?? EMPTY_NOTES), ...patch } });

  const matchedSeason = preview?.breakdown.matchedSeasonId
    ? seasons.find((s) => s.id === preview.breakdown.matchedSeasonId)
    : undefined;
  const optionalSurcharges = surcharges.filter((s) => s.optional || s.kind === 'addon');
  const notesConfigured = Boolean(
    value.notes &&
      (value.notes.conditionsVi.trim() ||
        value.notes.conditionsKo.trim() ||
        value.notes.notesVi.trim() ||
        value.notes.notesKo.trim() ||
        !value.notes.taxIncluded)
  );

  return (
    <div className={css.pricingLayout} ref={formFields} tabIndex={-1} onInvalidCapture={event => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || !target.dataset.pricingField) return;
      event.preventDefault();
      setNativeIssue({ path: target.dataset.pricingField, code: target.validity.valueMissing ? 'REQUIRED' : 'SCHEMA_MISMATCH' });
    }}>
      {/* ================================================================
          CỘT TRÁI (65%) — Thiết lập giá & Cấu hình bổ sung (thu gọn)
          ================================================================ */}
      <div className={css.pricingColumn}>
        <fieldset className={css.pricingModes} disabled={locked}>
          <legend>{t('Hình thức tính giá', '가격 책정 방식')}</legend>
          <div className={css.modeGrid}>
            {(
              [
                ['fixed', 'Giá cố định trên mỗi khách', '1인 고정 요금'],
                ['tiered', 'Giá theo số lượng khách', '인원별 요금'],
                ['group', 'Giá trọn đoàn', '단체 총 요금'],
                ['quote-only', 'Liên hệ báo giá', '요금 문의'],
              ] as const
            ).map(([mode, vi, ko]) => (
              <label key={mode} data-selected={!unconfigured && value.mode === mode}>
                <input
                  type="radio"
                  name="tour-pricing-mode"
                  checked={!unconfigured && value.mode === mode}
                  onChange={() => change({ ...value, mode })}
                />
                {t(vi, ko)}
              </label>
            ))}
          </div>
        </fieldset>

        <section className={css.pricingPanel}>
          <h3>{t('Thiết lập giá bán', '판매가 설정')}</h3>

          <p className={css.itineraryScopeNote}>
            {durationLabel
              ? t(
                  `Giá bán áp dụng cho toàn bộ hành trình (${durationLabel}), không tự động nhân thêm số ngày.`,
                  `판매가는 전체 일정(${durationLabel}) 기준이며, 일수에 따라 자동 곱셈되지 않습니다.`
                )
              : t(
                  'Giá bán áp dụng cho toàn bộ hành trình của tour, không nhân thêm theo số ngày.',
                  '판매가는 전체 투어 일정 기준이며 일수별로 곱셈되지 않습니다.'
                )}
          </p>

          {value.mode === 'quote-only' ? (
            <p style={{ margin: 0, fontWeight: 600 }}>
              {unconfigured?t('Chọn cách tính giá hoặc Liên hệ báo giá để công khai.','공개하려면 요금 방식이나 요금 문의를 선택하세요.'):t('Sản phẩm hiển thị Liên hệ báo giá trên website.', '고객 웹사이트에 요금 문의 상태로 표시됩니다.')}
            </p>
          ) : (
            <>
              <div className={css.saleInputs}>
                <small>{policy ? `1 KRW = ${policy.rate} VND · ` : ''}
                  {policy ? t('Ô trống tự quy đổi. Nhập cả hai để đặt giá riêng.', '빈칸은 자동 환산됩니다. 두 금액을 입력하면 각각 적용됩니다.')
                    : t('Chưa có tỷ giá. Nhập cả hai loại tiền.', '환율이 없습니다. 두 금액을 입력하세요.')}
                </small>
                {value.mode === 'fixed' && (
                  <label>
                    {t('Giá bán trên mỗi khách', '1인 판매가')}
                    {amountInput(t('Giá bán trên mỗi khách', '1인 판매가'), value.fixed, 'fixed')}
                  </label>
                )}

                {value.mode === 'group' && (
                  <label>
                    {t('Giá trọn đoàn (toàn hành trình)', '단체 총 요금 (전체 일정)')}
                    {amountInput(
                      t('Giá trọn đoàn', '단체 총 요금'),
                      value.groupAmount ?? null, 'groupAmount'
                    )}
                  </label>
                )}
              </div>

              {value.mode === 'tiered' && (
                <div className="scroll-table" style={{ marginTop: 12 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>{t('Số khách từ', '최소 인원')}</th>
                        <th>{t('Số khách đến', '최대 인원')}</th>
                        <th>{t('Giá mỗi khách', '1인 요금')}</th>
                        <th>{t('Thao tác', '작업')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {value.tiers.map((row, index) => (
                        <tr key={index}>
                          {(['from', 'to'] as const).map((key, column) => (
                            <td key={key}>
                              <input
                                type="number"
                                min={1}
                                max={1000}
                                disabled={locked}
                                {...fieldProps(`tiers.${index}.${key}`)}
                                aria-invalid={tierConflict(index) || Boolean(issueAt(`tiers.${index}.${key}`))}
                                aria-label={
                                  t(['Từ khách', 'Đến khách'][column], ['최소 인원', '최대 인원'][column]) +
                                  ' ' +
                                  (index + 1)
                                }
                                value={row[key] || ''}
                                onChange={(event) =>
                                  change({
                                    ...value,
                                    tiers: value.tiers.map((item, i) =>
                                      i === index ? { ...item, [key]: Number(event.target.value) } : item
                                    ),
                                  })
                                }
                              />
                              {fieldError(`tiers.${index}.${key}`)}
                            </td>
                          ))}
                          <td>
                            {amountInput(
                              t('Giá mỗi khách', '1인 요금') + ' ' + (index + 1),
                              row.amount, `tiers.${index}.amount`, tierConflict(index)
                            )}
                            {unusualTierCurrencies(value,index).map(currency=><small key={currency} role="status" style={{display:'block',color:'#92400e'}}>
                              {currency} · {t('Đơn giá chênh ít nhất 2 lần so với nhóm trước. Kiểm tra số tiền và loại tiền.','이전 구간과 단가 차이가 2배 이상입니다. 금액과 통화를 확인하세요.')}
                            </small>)}
                          </td>
                          <td>
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() =>
                                change({ ...value, tiers: value.tiers.filter((_, i) => i !== index) })
                              }
                            >
                              {t('Xóa', '삭제')}
                            </button>
                            {tierConflict(index) && (
                              <small role="alert" style={{ display: 'block', color: 'var(--danger)' }}>
                                {t('Kiểm tra khoảng khách và giá.', '인원 범위와 요금을 확인하세요.')}
                              </small>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button
                    type="button"
                    style={{ marginTop: 10 }}
                    disabled={locked || value.tiers.length >= 100}
                    onClick={() => {
                      const next = value.tiers.length
                        ? Math.max(...value.tiers.map((row) => row.to)) + 1
                        : min;
                      if (next <= max)
                        change({ ...value, tiers: [...value.tiers, { from: next, to: next, amount: 0 }] });
                    }}
                  >
                    <Plus size={14} />
                    {t('Thêm khoảng số khách', '인원 구간 추가')}
                  </button>
                </div>
              )}

              <div className={css.pricingGuestRange}>
                <span>
                  {hasBounds
                    ? t(`Quy mô đoàn từ Phân loại: ${min}–${max} khách`, `분류 설정 인원 범위: ${min}~${max}명`)
                    : t('Chưa thiết lập quy mô đoàn tại Thông tin & phân loại.', '정보 및 분류에서 인원 범위가 설정되지 않았습니다.')}
                </span>
                <button type="button" className={css.pricingOverviewLink} onClick={openClassification}>
                  {t('Chỉnh tại Thông tin & phân loại', '정보 및 분류에서 수정')}
                </button>
              </div>
            </>
          )}
        </section>

        {/* 1. Giá trẻ em theo độ tuổi (Mặc định thu gọn) */}
        <details className={css.ruleDisclosure} data-pricing-group="childRules">
          <summary className={css.ruleSummary}>
            <span className={css.ruleSummaryLeft}>{t('Giá trẻ em theo độ tuổi', '아동 연령별 요금')}</span>
            <span className={css.ruleSummaryMeta}>
              <span>
                {childRules.length
                  ? t(`${childRules.length} nhóm tuổi`, `${childRules.length}개 구간`)
                  : t('Chưa cấu hình', '미설정')}
              </span>
              <ChevronRight size={15} className={css.ruleChevron} />
            </span>
          </summary>
          <div className={css.ruleBody}>
            {childOverlapError && (
              <p className={css.inlineAlert} role="alert">
                {t(
                  'Khoảng tuổi trẻ em bị chồng lấn hoặc không hợp lệ (Tuổi từ ≤ Tuổi đến).',
                  '아동 연령 구간이 겹치거나 올바르지 않습니다.'
                )}
              </p>
            )}
            {childRules.map((rule, index) => (
              <div key={rule.id} className={css.ruleRowCard}>
                <div className={css.ruleGrid2}>
                  <label>
                    {t('Nhãn tiếng Việt', '베트남어 명칭')}
                    <input
                      maxLength={160}
                      disabled={locked}
                      {...fieldProps(`childRules.${index}.labelVi`)}
                      value={rule.labelVi}
                      onChange={(e) =>
                        updateChildRules(
                          childRules.map((r) => (r.id === rule.id ? { ...r, labelVi: e.target.value } : r))
                        )
                      }
                    />
                    {fieldError(`childRules.${index}.labelVi`)}
                  </label>
                  <label>
                    {t('Nhãn tiếng Hàn', '한국어 명칭')}
                    <input
                      maxLength={160}
                      disabled={locked}
                      {...fieldProps(`childRules.${index}.labelKo`)}
                      value={rule.labelKo}
                      onChange={(e) =>
                        updateChildRules(
                          childRules.map((r) => (r.id === rule.id ? { ...r, labelKo: e.target.value } : r))
                        )
                      }
                    />
                    {fieldError(`childRules.${index}.labelKo`)}
                  </label>
                </div>
                <div className={css.ruleGrid3}>
                  <label>
                    {t('Từ tuổi', '시작 연령')}
                    <input
                      type="number"
                      min={0}
                      max={17}
                      disabled={locked}
                      {...fieldProps(`childRules.${index}.ageFrom`)}
                      value={rule.ageFrom}
                      onChange={(e) =>
                        updateChildRules(
                          childRules.map((r) =>
                            r.id === rule.id ? { ...r, ageFrom: Math.max(0, Math.min(17, Number(e.target.value))) } : r
                          )
                        )
                      }
                    />
                    {fieldError(`childRules.${index}.ageFrom`)}
                  </label>
                  <label>
                    {t('Đến tuổi', '종료 연령')}
                    <input
                      type="number"
                      min={0}
                      max={17}
                      disabled={locked}
                      {...fieldProps(`childRules.${index}.ageTo`)}
                      value={rule.ageTo}
                      onChange={(e) =>
                        updateChildRules(
                          childRules.map((r) =>
                            r.id === rule.id ? { ...r, ageTo: Math.max(0, Math.min(17, Number(e.target.value))) } : r
                          )
                        )
                      }
                    />
                    {fieldError(`childRules.${index}.ageTo`)}
                  </label>
                  <label>
                    {t('Cách tính', '계산 방식')}
                    <select
                      disabled={locked}
                      {...fieldProps(`childRules.${index}.pricingType`)}
                      value={rule.pricingType}
                      onChange={(e) => {
                        const pricingType = e.target.value as ChildPricingRule['pricingType'];
                        updateChildRules(
                          childRules.map((r) =>
                            r.id === rule.id
                              ? {
                                  ...r,
                                  prices: undefined, pricingType,
                                  value: pricingType === 'free' ? 0 : pricingType === 'percent' ? Math.min(100, r.value || 75) : r.value || 100000,
                                }
                              : r
                          )
                        );
                      }}
                    >
                      <option value="free">{t('Miễn phí', '무료')}</option>
                      <option value="percent">{t('% so với giá người lớn', '성인 요금 대비 %')}</option>
                      <option value="fixed">{t('Số tiền cố định', '고정 금액')}</option>
                    </select>
                    {fieldError(`childRules.${index}.pricingType`)}
                  </label>
                </div>
                <div className={css.ruleRowActions}>
                  {rule.pricingType === 'percent' ? (
                    <label style={{ maxWidth: 180 }}>
                      {t('Tỷ lệ (%)', '비율 (%)')}
                      <input
                        type="number"
                        min={0}
                        max={100}
                        disabled={locked}
                        {...fieldProps(`childRules.${index}.value`)}
                        value={rule.value}
                        onChange={(e) =>
                          updateChildRules(
                            childRules.map((r) =>
                              r.id === rule.id ? { ...r, value: Math.max(0, Math.min(100, Number(e.target.value))) } : r
                            )
                          )
                        }
                      />
                      {fieldError(`childRules.${index}.value`)}
                    </label>
                  ) : rule.pricingType === 'fixed' ? (
                    <label style={{ maxWidth: 220 }}>
                      {t('Giá mỗi trẻ', '아동 1인 금액')}
                      {amountInput(t('Giá mỗi trẻ', '아동 1인 금액'), rule.value, `childRules.${index}.value`
                      )}
                    </label>
                  ) : (
                    <span className="muted">{t('Miễn phí 100%', '100% 무료')}</span>
                  )}
                  <button
                    type="button"
                    className={css.smallBtn}
                    disabled={locked}
                    onClick={() => updateChildRules(childRules.filter((r) => r.id !== rule.id))}
                  >
                    <Trash2 size={13} />
                    {t('Xóa', '삭제')}
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className={css.smallBtn}
              disabled={locked || childRules.length >= 10}
              onClick={() =>
                updateChildRules([
                  ...childRules,
                  {
                    id: makeId('child'),
                    labelVi: childRules.length === 0 ? 'Trẻ em 2–11 tuổi' : 'Em bé dưới 2 tuổi',
                    labelKo: childRules.length === 0 ? '아동 (만 2~11세)' : '유아 (만 2세 미만)',
                    ageFrom: childRules.length === 0 ? 2 : 0,
                    ageTo: childRules.length === 0 ? 11 : 1,
                    pricingType: childRules.length === 0 ? 'percent' : 'free',
                    value: childRules.length === 0 ? 75 : 0,
                  },
                ])
              }
            >
              <Plus size={14} />
              {t('Thêm mức giá trẻ em', '아동 요금 구간 추가')}
            </button>
          </div>
        </details>

        {/* 2. Phụ thu lễ Tết, cuối tuần & dịch vụ bổ sung (Mặc định thu gọn) */}
        <details className={css.ruleDisclosure} data-pricing-group="surcharges">
          <summary className={css.ruleSummary}>
            <span className={css.ruleSummaryLeft}>
              {t('Phụ thu lễ Tết, cuối tuần & dịch vụ bổ sung', '공휴일 · 주말 및 추가 서비스 할증')}
            </span>
            <span className={css.ruleSummaryMeta}>
              <span>
                {surcharges.length
                  ? t(`${surcharges.length} khoản phụ thu`, `${surcharges.length}개 항목`)
                  : t('Chưa cấu hình', '미설정')}
              </span>
              <ChevronRight size={15} className={css.ruleChevron} />
            </span>
          </summary>
          <div className={css.ruleBody}>
            {surchargeDateError && (
              <p className={css.inlineAlert} role="alert">
                {t('Khoảng ngày phụ thu lễ Tết không hợp lệ (Từ ngày ≤ Đến ngày).', '할증 적용 기간이 올바르지 않습니다.')}
              </p>
            )}
            {surcharges.map((s, index) => (
              <div key={s.id} className={css.ruleRowCard}>
                <div className={css.ruleGrid3}>
                  <label>
                    {t('Loại phụ thu', '할증 유형')}
                    <select
                      disabled={locked}
                      {...fieldProps(`surcharges.${index}.kind`)}
                      value={s.kind}
                      onChange={(e) => {
                        const kind = e.target.value as PricingSurcharge['kind'];
                        updateSurcharges(
                          surcharges.map((item) =>
                            item.id === s.id
                              ? { ...item, kind, optional: kind === 'addon' ? true : item.optional }
                              : item
                          )
                        );
                      }}
                    >
                      <option value="holiday">{t('Lễ / Tết', '공휴일 · 명절')}</option>
                      <option value="weekend">{t('Cuối tuần (T7–CN)', '주말 (토~일)')}</option>
                      <option value="addon">{t('Dịch vụ bổ sung', '추가 서비스')}</option>
                    </select>
                    {fieldError(`surcharges.${index}.kind`)}
                  </label>
                  <label>
                    {t('Tính theo', '부과 기준')}
                    <select
                      disabled={locked}
                      {...fieldProps(`surcharges.${index}.chargeBasis`)}
                      value={s.chargeBasis}
                      onChange={(e) =>
                        updateSurcharges(
                          surcharges.map((item) =>
                            item.id === s.id
                              ? { ...item, chargeBasis: e.target.value as PricingSurcharge['chargeBasis'] }
                              : item
                          )
                        )
                      }
                    >
                      <option value="per-person">{t('Theo từng khách', '1인 기준')}</option>
                      <option value="per-group">{t('Theo cả đoàn', '단체 기준')}</option>
                    </select>
                    {fieldError(`surcharges.${index}.chargeBasis`)}
                  </label>
                  <label>
                    {t('Số tiền phụ thu', '할증 금액')}
                    {amountInput(t('Số tiền phụ thu', '할증 금액'), s.amount, `surcharges.${index}.amount`
                    )}
                  </label>
                </div>
                <div className={css.ruleGrid2}>
                  <label>
                    {t('Tên phụ thu VI', '베트남어 명칭')}
                    <input
                      maxLength={160}
                      disabled={locked}
                      {...fieldProps(`surcharges.${index}.nameVi`)}
                      value={s.nameVi}
                      onChange={(e) =>
                        updateSurcharges(
                          surcharges.map((item) => (item.id === s.id ? { ...item, nameVi: e.target.value } : item))
                        )
                      }
                    />
                    {fieldError(`surcharges.${index}.nameVi`)}
                  </label>
                  <label>
                    {t('Tên phụ thu KO', '한국어 명칭')}
                    <input
                      maxLength={160}
                      disabled={locked}
                      {...fieldProps(`surcharges.${index}.nameKo`)}
                      value={s.nameKo}
                      onChange={(e) =>
                        updateSurcharges(
                          surcharges.map((item) => (item.id === s.id ? { ...item, nameKo: e.target.value } : item))
                        )
                      }
                    />
                    {fieldError(`surcharges.${index}.nameKo`)}
                  </label>
                </div>
                {s.kind === 'holiday' && (
                  <div className={css.ruleGrid2}>
                    <label>
                      {t('Từ ngày', '시작일')}
                      <input
                        type="date"
                        disabled={locked}
                        {...fieldProps(`surcharges.${index}.dateFrom`)}
                        value={s.dateFrom ?? ''}
                        onChange={(e) =>
                          updateSurcharges(
                            surcharges.map((item) =>
                              item.id === s.id ? { ...item, dateFrom: e.target.value || null } : item
                            )
                          )
                        }
                      />
                      {fieldError(`surcharges.${index}.dateFrom`)}
                    </label>
                    <label>
                      {t('Đến ngày', '종료일')}
                      <input
                        type="date"
                        disabled={locked}
                        {...fieldProps(`surcharges.${index}.dateTo`)}
                        value={s.dateTo ?? ''}
                        onChange={(e) =>
                          updateSurcharges(
                            surcharges.map((item) =>
                              item.id === s.id ? { ...item, dateTo: e.target.value || null } : item
                            )
                          )
                        }
                      />
                      {fieldError(`surcharges.${index}.dateTo`)}
                    </label>
                  </div>
                )}
                <div className={css.ruleRowActions}>
                  <label className={css.checkInline}>
                    <input
                      type="checkbox"
                      disabled={locked}
                      checked={Boolean(s.optional)}
                      onChange={(e) =>
                        updateSurcharges(
                          surcharges.map((item) => (item.id === s.id ? { ...item, optional: e.target.checked } : item))
                        )
                      }
                    />
                    {t('Tùy chọn (khách chọn thêm)', '선택 옵션 (고객 추가 선택)')}
                  </label>
                  <button
                    type="button"
                    className={css.smallBtn}
                    disabled={locked}
                    onClick={() => updateSurcharges(surcharges.filter((item) => item.id !== s.id))}
                  >
                    <Trash2 size={13} />
                    {t('Xóa', '삭제')}
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className={css.smallBtn}
              disabled={locked || surcharges.length >= 20}
              onClick={() =>
                updateSurcharges([
                  ...surcharges,
                  {
                    id: makeId('sur'),
                    kind: 'weekend',
                    nameVi: 'Phụ thu cuối tuần',
                    nameKo: '주말 추가 요금',
                    chargeBasis: 'per-person',
                    amount: value.currency === 'KRW' ? 20000 : 300000,
                    dateFrom: null,
                    dateTo: null,
                    optional: false,
                  },
                ])
              }
            >
              <Plus size={14} />
              {t('Thêm phụ thu', '추가 요금 등록')}
            </button>
          </div>
        </details>

        {/* 3. Gói dịch vụ (Mặc định thu gọn) */}
        <details className={css.ruleDisclosure} data-pricing-group="packages">
          <summary className={css.ruleSummary}>
            <span className={css.ruleSummaryLeft}>{t('Gói dịch vụ', '서비스 패키지')}</span>
            <span className={css.ruleSummaryMeta}>
              <span>
                {packages.length ? t(`${packages.length} gói`, `${packages.length}개 패키지`) : t('Chưa cấu hình', '미설정')}
              </span>
              <ChevronRight size={15} className={css.ruleChevron} />
            </span>
          </summary>
          <div className={css.ruleBody}>
            {packages.map((pkg, index) => (
              <div key={pkg.id} className={css.ruleRowCard}><TierPicker pack value={pkg.packageTier} onChange={packageTier=>updatePackages(packages.map(x=>x.id===pkg.id?{...x,packageTier}:x))}/>
                <div className={css.ruleGrid3}>
                  <label>
                    {t('Loại gói', '패키지 유형')}
                    <select
                      disabled={locked}
                      {...fieldProps(`packages.${index}.tier`)}
                      value={pkg.tier}
                      onChange={(e) =>
                        updatePackages(
                          packages.map((p) =>
                            p.id === pkg.id ? { ...p, tier: e.target.value as ServicePackageTier['tier'] } : p
                          )
                        )
                      }
                    >
                      <option value="standard">{t('Tiêu chuẩn (Standard)', '스탠다드')}</option>
                      <option value="premium">{t('Cao cấp (Premium)', '프리미엄')}</option>
                      <option value="custom">{t('Tùy chỉnh (Custom)', '맞춤형')}</option>
                    </select>
                    {fieldError(`packages.${index}.tier`)}
                  </label>
                  <label>
                    {t('Tên gói VI', '베트남어 패키지명')}
                    <input
                      maxLength={160}
                      disabled={locked}
                      {...fieldProps(`packages.${index}.nameVi`)}
                      value={pkg.nameVi}
                      onChange={(e) =>
                        updatePackages(packages.map((p) => (p.id === pkg.id ? { ...p, nameVi: e.target.value } : p)))
                      }
                    />
                    {fieldError(`packages.${index}.nameVi`)}
                  </label>
                  <label>
                    {t('Tên gói KO', '한국어 패키지명')}
                    <input
                      maxLength={160}
                      disabled={locked}
                      {...fieldProps(`packages.${index}.nameKo`)}
                      value={pkg.nameKo}
                      onChange={(e) =>
                        updatePackages(packages.map((p) => (p.id === pkg.id ? { ...p, nameKo: e.target.value } : p)))
                      }
                    />
                    {fieldError(`packages.${index}.nameKo`)}
                  </label>
                </div>
                <div className={css.ruleRowActions}>
                  <div className="actions">
                    <label>
                      {t('Chênh lệch giá', '요금 조정')}
                      <select
                        disabled={locked}
                        {...fieldProps(`packages.${index}.adjustmentType`)}
                        value={pkg.adjustmentType}
                        onChange={(e) =>
                          updatePackages(
                            packages.map((p) =>
                              p.id === pkg.id
                                ? {
                                    ...p,
                                    prices: undefined, adjustmentType: e.target.value as ServicePackageTier['adjustmentType'],
                                    adjustmentValue: e.target.value === 'included' ? 0 : p.adjustmentValue,
                                  }
                                : p
                            )
                          )
                        }
                      >
                        <option value="included">{t('Giá chuẩn (0)', '기본 포함 (0)')}</option>
                        <option value="fixed-per-person">{t('Cộng thêm / khách', '1인당 추가 금액')}</option>
                        <option value="fixed-per-group">{t('Cộng thêm / đoàn', '단체당 추가 금액')}</option>
                        <option value="percent">{t('Tăng/giảm theo %', '비율(%) 조정')}</option>
                      </select>
                      {fieldError(`packages.${index}.adjustmentType`)}
                    </label>
                    {pkg.adjustmentType === 'percent' ? (
                      <label style={{ maxWidth: 130 }}>
                        {t('Tỷ lệ (%)', '비율 (%)')}
                        <input
                          type="number"
                          min={-90}
                          max={500}
                          disabled={locked}
                          {...fieldProps(`packages.${index}.adjustmentValue`)}
                          value={pkg.adjustmentValue}
                          onChange={(e) =>
                            updatePackages(
                              packages.map((p) =>
                                p.id === pkg.id
                                  ? { ...p, adjustmentValue: Math.max(-90, Math.min(500, Number(e.target.value))) }
                                  : p
                              )
                            )
                          }
                        />
                        {fieldError(`packages.${index}.adjustmentValue`)}
                      </label>
                    ) : pkg.adjustmentType !== 'included' ? (
                      <label style={{ maxWidth: 340 }}>
                        {t('Mức cộng thêm', '추가 금액')}
                        {amountInput(
                          t('Mức cộng thêm', '추가 금액'),
                          pkg.adjustmentValue, `packages.${index}.adjustmentValue`, false, true
                        )}
                      </label>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className={css.smallBtn}
                    disabled={locked}
                    onClick={() => updatePackages(packages.filter((p) => p.id !== pkg.id))}
                  >
                    <Trash2 size={13} />
                    {t('Xóa', '삭제')}
                  </button>
                </div>
              </div>
            ))}
            <div className="actions">
              {(
                [
                  ['standard', 'Gói Tiêu chuẩn', '스탠다드 패키지', 'included', 0],
                  ['premium', 'Gói Cao cấp', '프리미엄 패키지', 'fixed-per-person', value.currency === 'KRW' ? 50000 : 800000],
                  ['custom', 'Gói Tùy chỉnh', '맞춤형 패키지', 'percent', 15],
                ] as const
              ).map(([tier, vi, ko, adjType, adjVal]) => (
                <button
                  key={tier}
                  type="button"
                  className={css.smallBtn}
                  disabled={locked || packages.length >= 10}
                  onClick={() =>
                    updatePackages([
                      ...packages,
                      {
                        id: makeId('pkg'),
                        tier,
                        nameVi: vi,
                        nameKo: ko,
                        adjustmentType: adjType,
                        adjustmentValue: adjVal,
                      },
                    ])
                  }
                >
                  <Plus size={13} />
                  {t(vi, ko)}
                </button>
              ))}
            </div>
          </div>
        </details>

        {/* 4. Giá theo mùa / khoảng thời gian áp dụng (Mặc định thu gọn) */}
        <details className={css.ruleDisclosure} data-pricing-group="seasons">
          <summary className={css.ruleSummary}>
            <span className={css.ruleSummaryLeft}>{t('Giá theo mùa & thời gian áp dụng', '시즌 · 기간별 요금')}</span>
            <span className={css.ruleSummaryMeta}>
              <span>
                {seasons.length
                  ? t(`${seasons.length} giai đoạn`, `${seasons.length}개 기간`)
                  : t('Chưa cấu hình', '미설정')}
              </span>
              <ChevronRight size={15} className={css.ruleChevron} />
            </span>
          </summary>
          <div className={css.ruleBody}>
            {seasonOverlapError && (
              <p className={css.inlineAlert} role="alert">
                {t(
                  'Thời gian áp dụng giữa các mùa bị chồng lấn hoặc chưa nhập đủ Từ ngày ≤ Đến ngày.',
                  '시즌 기간이 서로 겹치거나 날짜가 올바르지 않습니다.'
                )}
              </p>
            )}
            {seasons.map((season, index) => (
              <div key={season.id} className={css.ruleRowCard}>
                <div className={css.ruleGrid2}>
                  <label>
                    {t('Tên giai đoạn VI', '베트남어 시즌명')}
                    <input
                      maxLength={160}
                      disabled={locked}
                      {...fieldProps(`seasons.${index}.nameVi`)}
                      value={season.nameVi}
                      onChange={(e) =>
                        updateSeasons(seasons.map((s) => (s.id === season.id ? { ...s, nameVi: e.target.value } : s)))
                      }
                    />
                    {fieldError(`seasons.${index}.nameVi`)}
                  </label>
                  <label>
                    {t('Tên giai đoạn KO', '한국어 시즌명')}
                    <input
                      maxLength={160}
                      disabled={locked}
                      {...fieldProps(`seasons.${index}.nameKo`)}
                      value={season.nameKo}
                      onChange={(e) =>
                        updateSeasons(seasons.map((s) => (s.id === season.id ? { ...s, nameKo: e.target.value } : s)))
                      }
                    />
                    {fieldError(`seasons.${index}.nameKo`)}
                  </label>
                </div>
                <div className={css.ruleGrid2}>
                  <label>
                    {t('Áp dụng từ ngày', '적용 시작일')}
                    <input
                      type="date"
                      disabled={locked}
                      {...fieldProps(`seasons.${index}.dateFrom`)}
                      value={season.dateFrom}
                      onChange={(e) =>
                        updateSeasons(seasons.map((s) => (s.id === season.id ? { ...s, dateFrom: e.target.value } : s)))
                      }
                    />
                    {fieldError(`seasons.${index}.dateFrom`)}
                  </label>
                  <label>
                    {t('Đến ngày', '적용 종료일')}
                    <input
                      type="date"
                      disabled={locked}
                      {...fieldProps(`seasons.${index}.dateTo`)}
                      value={season.dateTo}
                      onChange={(e) =>
                        updateSeasons(seasons.map((s) => (s.id === season.id ? { ...s, dateTo: e.target.value } : s)))
                      }
                    />
                    {fieldError(`seasons.${index}.dateTo`)}
                  </label>
                </div>
                <div className={css.ruleRowActions}>
                  <div className="actions">
                    <label>
                      {t('Hình thức điều chỉnh', '조정 방식')}
                      <select
                        disabled={locked}
                        {...fieldProps(`seasons.${index}.adjustmentType`)}
                        value={season.adjustmentType}
                        onChange={(e) =>
                          updateSeasons(
                            seasons.map((s) =>
                              s.id === season.id
                                ? { ...s, prices: undefined, adjustmentType: e.target.value as SeasonalPriceRule['adjustmentType'] }
                                : s
                            )
                          )
                        }
                      >
                        <option value="percent">{t('Tăng/giảm %', '비율(%) 조정')}</option>
                        <option value="fixed-per-person">{t('Cộng thêm / khách', '1인당 추가 금액')}</option>
                        <option value="fixed-per-group">{t('Cộng thêm / đoàn', '단체당 추가 금액')}</option>
                      </select>
                      {fieldError(`seasons.${index}.adjustmentType`)}
                    </label>
                    {season.adjustmentType === 'percent' ? (
                      <label style={{ maxWidth: 130 }}>
                        {t('Tỷ lệ (%)', '비율 (%)')}
                        <input
                          type="number"
                          min={-90}
                          max={500}
                          disabled={locked}
                          {...fieldProps(`seasons.${index}.adjustmentValue`)}
                          value={season.adjustmentValue}
                          onChange={(e) =>
                            updateSeasons(
                              seasons.map((s) =>
                                s.id === season.id
                                  ? { ...s, adjustmentValue: Math.max(-90, Math.min(500, Number(e.target.value))) }
                                  : s
                              )
                            )
                          }
                        />
                        {fieldError(`seasons.${index}.adjustmentValue`)}
                      </label>
                    ) : (
                      <label style={{ maxWidth: 340 }}>
                        {t('Mức điều chỉnh', '조정 금액')}
                        {amountInput(
                          t('Mức điều chỉnh', '조정 금액'),
                          season.adjustmentValue, `seasons.${index}.adjustmentValue`, false, true
                        )}
                      </label>
                    )}
                  </div>
                  <button
                    type="button"
                    className={css.smallBtn}
                    disabled={locked}
                    onClick={() => updateSeasons(seasons.filter((s) => s.id !== season.id))}
                  >
                    <Trash2 size={13} />
                    {t('Xóa', '삭제')}
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className={css.smallBtn}
              disabled={locked || seasons.length >= 20}
              onClick={() =>
                updateSeasons([
                  ...seasons,
                  {
                    id: makeId('season'),
                    nameVi: 'Mùa cao điểm',
                    nameKo: '성수기 요금',
                    dateFrom: '2026-06-01',
                    dateTo: '2026-08-31',
                    adjustmentType: 'percent',
                    adjustmentValue: 15,
                  },
                ])
              }
            >
              <Plus size={14} />
              {t('Thêm mùa áp dụng', '시즌 요금 추가')}
            </button>
          </div>
        </details>

        {/* 5. Điều kiện giá, thuế & ghi chú (Mặc định thu gọn) */}
        <details className={css.ruleDisclosure} data-pricing-group="notes">
          <summary className={css.ruleSummary}>
            <span className={css.ruleSummaryLeft}>{t('Điều kiện giá, thuế & ghi chú', '요금 조건 · 세금 및 메모')}</span>
            <span className={css.ruleSummaryMeta}>
              <span>{notesConfigured ? t('Đã cấu hình', '입력됨') : t('Mặc định', '기본')}</span>
              <ChevronRight size={15} className={css.ruleChevron} />
            </span>
          </summary>
          <div className={css.ruleBody}>
            <label className={css.checkInline}>
              <input
                type="checkbox"
                {...fieldProps('notes.taxIncluded')}
                disabled={locked}
                checked={notes.taxIncluded}
                onChange={(e) => updateNotes({ taxIncluded: e.target.checked })}
              />
              {t('Giá đã bao gồm thuế & phí dịch vụ', '세금 및 서비스 수수료 포함')}
            </label>
            {fieldError('notes.taxIncluded')}
            <div className={css.ruleGrid2}>
              <label>
                {t('Điều kiện áp dụng giá (VI)', '요금 적용 조건 (VI)')}
                <textarea
                  rows={2}
                  maxLength={2000}
                  disabled={locked}
                  {...fieldProps('notes.conditionsVi')}
                  value={notes.conditionsVi}
                  placeholder={t('Ví dụ: Áp dụng khi đặt trước 7 ngày…', '예: 출발 7일 전 예약 시 적용…')}
                  onChange={(e) => updateNotes({ conditionsVi: e.target.value })}
                />
                {fieldError('notes.conditionsVi')}
              </label>
              <label>
                {t('Điều kiện áp dụng giá (KO)', '요금 적용 조건 (KO)')}
                <textarea
                  rows={2}
                  maxLength={2000}
                  disabled={locked}
                  {...fieldProps('notes.conditionsKo')}
                  value={notes.conditionsKo}
                  placeholder={t('Ví dụ: 출발 7일 전 예약 시 적용…', '예: 출발 7일 전 예약 시 적용…')}
                  onChange={(e) => updateNotes({ conditionsKo: e.target.value })}
                />
                {fieldError('notes.conditionsKo')}
              </label>
            </div>
            <div className={css.ruleGrid2}>
              <label>
                {t('Ghi chú giá nội bộ / khách hàng (VI)', '요금 안내 메모 (VI)')}
                <textarea
                  rows={2}
                  maxLength={2000}
                  disabled={locked}
                  {...fieldProps('notes.notesVi')}
                  value={notes.notesVi}
                  onChange={(e) => updateNotes({ notesVi: e.target.value })}
                />
                {fieldError('notes.notesVi')}
              </label>
              <label>
                {t('Ghi chú giá (KO)', '요금 안내 메모 (KO)')}
                <textarea
                  rows={2}
                  maxLength={2000}
                  disabled={locked}
                  {...fieldProps('notes.notesKo')}
                  value={notes.notesKo}
                  onChange={(e) => updateNotes({ notesKo: e.target.value })}
                />
                {fieldError('notes.notesKo')}
              </label>
            </div>
          </div>
        </details>
      </div>

      {/* ================================================================
          CỘT PHẢI (35%) — Tính thử giá & Giá hiển thị trên website
          ================================================================ */}
      <div className={`${css.pricingColumn} ${css.simulatorSticky}`}>
        {value.mode !== 'quote-only' && (
          <section className={css.pricingPanel}>
            <h3>{t('Tính thử giá tour', '투어 요금 계산')}</h3>

            <label>{t('Tiền tệ tính thử','계산 통화')}
              <select value={previewCurrency} onChange={e=>setPreviewCurrency(e.target.value==='KRW'?'KRW':'VND')}>
                <option>KRW</option><option>VND</option>
              </select>
            </label>
            <div className={css.simControls}>
              <div className={css.simRow2}>
                <div className={css.simControlGroup}>
                  <label htmlFor="sim-adult-guests">{t('Số lượng khách', '성인 인원수')}</label>
                  <select
                    id="sim-adult-guests"
                    aria-label={t('Số lượng khách', '인원수')}
                    value={testAdults}
                    onChange={(e) => setGuests(Number(e.target.value))}
                  >
                    {Array.from(
                      { length: maxAdults - minAdults + 1 },
                      (_, idx) => minAdults + idx
                    ).map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={css.simControlGroup}>
                  <label htmlFor="sim-departure-date">{t('Ngày khởi hành dự kiến', '예상 출발일')}</label>
                  <input
                    id="sim-departure-date"
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                  />
                </div>
              </div>

              {childRules.length > 0 && (
                <div className={css.simControlGroup}>
                  <span className={css.simGroupHeading}>{t('Trẻ em theo độ tuổi', '연령별 아동 인원')}</span>
                  <div className={css.simRow2}>
                    {childRules.map((rule) => (
                      <label key={rule.id} style={{ fontSize: '0.8rem' }}>
                        {t(rule.labelVi, rule.labelKo)}
                        <input
                          type="number"
                          min={0}
                          max={max}
                          value={childCounts[rule.id] ?? 0}
                          onChange={(e) =>
                            setChildCounts({
                              ...childCounts,
                              [rule.id]: Math.max(0, Math.min(max - totalChildren + (childCounts[rule.id] ?? 0), Math.trunc(Number(e.target.value)) || 0)),
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {packages.length > 0 && (
                <div className={css.simControlGroup}>
                  <label htmlFor="sim-package">{t('Gói dịch vụ', '서비스 패키지')}</label>
                  <select
                    id="sim-package"
                    value={selectedPackageId}
                    onChange={(e) => setSelectedPackageId(e.target.value)}
                  >
                    <option value="">{t('Mặc định (giá gốc)', '기본 요금')}</option>
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {t(pkg.nameVi, pkg.nameKo)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {optionalSurcharges.length > 0 && (
                <div className={css.simControlGroup}>
                  <span className={css.simGroupHeading}>{t('Phụ thu / Dịch vụ chọn thêm', '선택 추가 서비스')}</span>
                  <div className={css.simSurchargeList}>
                    {optionalSurcharges.map((s) => (
                      <label key={s.id} className={css.checkInline}>
                        <input
                          type="checkbox"
                          checked={selectedSurcharges.includes(s.id)}
                          onChange={(e) =>
                            setSelectedSurcharges(
                              e.target.checked
                                ? [...selectedSurcharges, s.id]
                                : selectedSurcharges.filter((id) => id !== s.id)
                            )
                          }
                        />
                        {t(s.nameVi, s.nameKo)}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div aria-live="polite">
              {childOverlapError || seasonOverlapError || surchargeDateError ? (
                <p className={css.inlineAlert}>
                  {t(
                    'Vui lòng sửa các cấu hình phụ thu/trẻ em/mùa bị chồng lấn bên trái để tính thử chính xác.',
                    '왼쪽의 겹치는 연령/시즌/할증 설정을 먼저 수정해 주세요.'
                  )}
                </p>
              ) : totalChildren > max ? (
                t('Giảm số trẻ em để không vượt giới hạn đoàn.', '최대 인원에 맞게 아동 수를 줄여 주세요.')
              ) : pending ? (
                t('Đang tính…', '계산 중…')
              ) : failure ? (
                <span role="alert">{failure.status===422
                  ? failure.code==='TOUR_PRICE_UNAVAILABLE'
                    ? t('Thiếu giá hoặc tỷ giá cho tiền tệ đã chọn.', '선택한 통화의 가격이나 환율이 없습니다.')
                    : t('Kiểm tra khoảng khách và các trường giá.', '인원 구간과 요금을 확인하세요.')
                  : t('Không thể kết nối dịch vụ tính giá. Vui lòng thử lại.', '계산 서비스에 연결할 수 없습니다. 다시 시도하세요.')}
                  {failure.fields?.[0]&&' · '+failure.fields[0].path}
                </span>
              ) : preview?.total == null ? (
                t('Chưa có giá cho số khách đã chọn.', '선택한 인원에 해당하는 가격이 없습니다.')
              ) : (
                <dl className={css.breakdownList}>
                  {preview.breakdown.baseTotal !== null && (
                    <div className={css.breakdownRow}>
                      <dt>{t('Giá cơ bản toàn hành trình', '기본 일정 요금')}</dt>
                      <dd>{money(preview.breakdown.baseTotal)}</dd>
                    </div>
                  )}
                  {preview.breakdown.childrenTotal > 0 && (
                    <div className={css.breakdownRow}>
                      <dt>{t('Trẻ em', '아동 요금')}</dt>
                      <dd>+{money(preview.breakdown.childrenTotal)}</dd>
                    </div>
                  )}
                  {preview.breakdown.packageAdjustment !== 0 && (
                    <div className={css.breakdownRow}>
                      <dt>{t('Điều chỉnh gói dịch vụ', '패키지 조정')}</dt>
                      <dd>
                        {preview.breakdown.packageAdjustment > 0 ? '+' : ''}
                        {money(preview.breakdown.packageAdjustment)}
                      </dd>
                    </div>
                  )}
                  {preview.breakdown.seasonAdjustment !== 0 && (
                    <div className={css.breakdownRow}>
                      <dt>
                        {matchedSeason
                          ? t(`Theo mùa (${matchedSeason.nameVi})`, `시즌 요금 (${matchedSeason.nameKo})`)
                          : t('Theo mùa', '시즌 조정')}
                      </dt>
                      <dd>
                        {preview.breakdown.seasonAdjustment > 0 ? '+' : ''}
                        {money(preview.breakdown.seasonAdjustment)}
                      </dd>
                    </div>
                  )}
                  {preview.breakdown.surchargeTotal > 0 && (
                    <div className={css.breakdownRow}>
                      <dt>{t('Phụ thu áp dụng', '적용 할증')}</dt>
                      <dd>+{money(preview.breakdown.surchargeTotal)}</dd>
                    </div>
                  )}
                  <div className={css.breakdownRow}>
                    <dt>{t('Giá mỗi khách', '1인 요금')}</dt>
                    <dd>{preview.each !== null ? money(preview.each) : '—'}</dd>
                  </div>
                  <div className={css.breakdownTotalRow}>
                    <dt>{t('Tổng giá tour', '총 요금')}</dt>
                    <dd>{money(preview.total)} · {previewCurrency}</dd>
                  </div>
                  {preview.alternate?.total!=null&&<div className={css.breakdownTotalRow}>
                    <dt>{previewCurrency==='KRW'?'VND':'KRW'}</dt>
                    <dd>{numberFmt.format(preview.alternate.total)}</dd>
                  </div>}
                  <div className={css.breakdownRow}>
                    <dt>{t('Đơn vị giá','요금 단위')}</dt>
                    <dd>{preview.unit==='group'?t('Đoàn','단체'):t('Khách','인')}</dd>
                  </div>
                </dl>
              )}
            </div>
          </section>
        )}

        <section className={css.pricingPanel}>
          <h3>{t('Giá hiển thị trên website', '웹사이트 표시 가격')}</h3>
          {value.mode === 'quote-only' ? (
            <p className={css.pricingWebsite}>{unconfigured?t('Chưa chọn cách tính giá','요금 방식 미선택'):t('Liên hệ báo giá', '요금 문의')}</p>
          ) : pending ? (
            <p className="muted">{t('Đang tính…','계산 중…')}</p>
          ) : preview?.reference == null ? (
            <p className="muted">{t('Chưa thiết lập giá', '가격 미설정')}</p>
          ) : (
            <p className={css.pricingWebsite}>
              {value.mode === 'tiered' && <small>{t('Từ', '최저가')}</small>}
              <strong>{money(preview.reference)}</strong>
              <small>{value.mode === 'group' ? t('/ đoàn', '/ 단체') : t('/ khách', '/ 인')}</small>
            </p>
          )}
          <p className={css.websiteMeta}>
            {notes.taxIncluded
              ? t('Đã bao gồm thuế · ', '세금 포함 · ')
              : t('Chưa gồm thuế · ', '세금 별도 · ')}
            {t('Xem trước theo giá đang nhập. Website chỉ cập nhật sau khi lưu và công khai.', '입력 중인 가격입니다. 저장 및 공개 후 웹사이트에 반영됩니다.')}
          </p>
        </section>
      </div>
    </div>
  );
}


// Mounted only while the product preview is open. Each market has its own starting tier.
export function TourWebsitePrice({pricing,currency}:{pricing:TourPricing;currency:TourPricing['currency']}) {
  const {api}=useSession();
  const {t}=useLocale();
  const payload=liveTourPricing(pricing);
  const result=useQuery({
    queryKey:['tour-website-preview',currency,payload],
    queryFn:async({signal})=>(await api.write<PreviewResult>('/catalog/tours/pricing-preview','tour_pricing_preview',{
      pricing:payload,currency,guests:payload.minGuests??1,
    },{signal})).data,
    retry:false,gcTime:0,
  });
  const amount=result.data?.reference;
  return <p>{currency} · {result.isPending?t('Đang tính…','계산 중…'):result.isError?t('Không thể tính giá','계산 실패'):
    amount==null?t('Chưa thiết lập giá','가격 미설정'):<>
      {result.data?.mode==='starting'&&t('Từ ','최저 ')}
      <strong>{new Intl.NumberFormat(currency==='VND'?'vi-VN':'ko-KR',{style:'currency',currency}).format(amount)}</strong>
      {result.data?.unit==='group'?t(' / đoàn',' / 단체'):t(' / khách',' / 인')}
    </>}</p>;
}
