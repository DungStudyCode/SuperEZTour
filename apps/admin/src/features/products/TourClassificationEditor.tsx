import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, ChevronRight, Info, Search, X } from 'lucide-react';
import { useLocale } from '../../app/locale';
import { useSession } from '../../app/session';
import { useCatalogDestinations, type TourPricing } from './drafts';
import { DESTINATION_LABELS } from './tourOverviewModel';
import {
  checkItineraryDurationWarning,
  checkPricingTierConflict,
  combineDayDuration,
  extractMultiDayCount,
  formatDayPreview,
  formatMultiDayPreview,
  LEGACY_FORMAT_LABELS,
  LEGACY_STYLE_OPTION,
  normalizeSearchText,
  SERVICE_MODE_OPTIONS,
  splitDayDuration,
  TOUR_STYLE_OPTIONS,
  TOUR_TYPE_OPTIONS,
  validateDurationInputs,
  validateGuestRange,
  validateProductCode,
  validateSlug,
} from './tourClassificationModel';
import css from './TourClassificationEditor.module.css';

export type ClassificationFieldsState = {
  slug: string;
  destination: string;
  nameKo: string;
  nameVi: string;
  summaryKo: string;
  summaryVi: string;
  overviewKo: string;
  overviewVi: string;
  serviceFormat: string;
  durationMinutes: string;
  durationNights: string;
  invalidDayDuration?: {hours:string;minutes:string};
  serviceMode: string;
  productCode: string;
};

type Props = {
  productId?: string;
  hasBeenPublished?: boolean;
  fields: ClassificationFieldsState;
  initialFields: { slug: string; serviceFormat: string; durationMinutes: string };
  additionalDestinations: string[];
  styles: string[];
  pricing: TourPricing;
  itineraryCount: number;
  locked: boolean;
  onFieldsChange: (patch: Partial<ClassificationFieldsState>) => void;
  onAdditionalDestinationsChange: (next: string[]) => void;
  onStylesChange: (next: string[]) => void;
  onPricingBoundsChange: (patch: { minGuests?: number | null; maxGuests?: number | null }) => void;
  openFinance: () => void;
  openProgram: () => void;
};

export function TourClassificationEditor({
  productId,
  hasBeenPublished = false,
  fields,
  initialFields,
  additionalDestinations,
  styles,
  pricing,
  itineraryCount,
  locked,
  onFieldsChange,
  onAdditionalDestinationsChange,
  onStylesChange,
  onPricingBoundsChange,
  openFinance,
  openProgram,
}: Props) {
  const { t, locale } = useLocale();
  const { api } = useSession();

  const destinationsQuery = useCatalogDestinations();
  const destinationFieldsLocked = locked || !destinationsQuery.data;
  const catalogDestinationIds = useMemo(() => {
    const ids = destinationsQuery.data?.items.map((item) => item.id) ?? [];
    const set = new Set(ids);
    if (fields.destination && !set.has(fields.destination)) set.add(fields.destination);
    for (const id of additionalDestinations) {
      if (id && id!=='hoi-an' && !set.has(id)) set.add(id);
    }
    return Array.from(set);
  }, [destinationsQuery.data, fields.destination, additionalDestinations]);

  const labelForDestination = (id: string) => {
    if(id==='hoi-an')return t('Hội An (thuộc Đà Nẵng)','호이안 (다낭 연계)');
    const entry = DESTINATION_LABELS[id];
    if (!entry) return id;
    return locale === 'ko' ? entry.ko : entry.vi;
  };

  // Searchable multi-select state
  const [destOpen, setDestOpen] = useState(false);
  const [destSearch, setDestSearch] = useState('');
  const multiSelectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!destOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (multiSelectRef.current && !multiSelectRef.current.contains(event.target as Node)) {
        setDestOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDestOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [destOpen]);

  const combinedCandidates = useMemo(() => {
    const query = normalizeSearchText(destSearch);
    return (fields.destination==='da-nang'?[...catalogDestinationIds,'hoi-an']:catalogDestinationIds)
      .filter((id) => id !== fields.destination)
      .filter((id) => {
        if (!query) return true;
        const entry = DESTINATION_LABELS[id];
        const haystack = [id, ...(id==='hoi-an'?['Hội An','호이안']:[]), entry?.vi ?? '', entry?.ko ?? ''].map(normalizeSearchText).join(' ');
        return haystack.includes(query);
      });
  }, [catalogDestinationIds, fields.destination, destSearch]);

  const {hours:dayHours,minutes:dayMinutes}=fields.invalidDayDuration??splitDayDuration(fields.durationMinutes);
  function changeDayDuration(hours:string,minutes:string){
    const durationMinutes=combineDayDuration(hours,minutes);
    onFieldsChange({
      durationMinutes,
      invalidDayDuration:!durationMinutes&&(hours||minutes)?{hours,minutes}:undefined,
    });
  }

  const multiDaysValue = useMemo(
    () => (fields.serviceFormat === 'multi-day' ? extractMultiDayCount(fields.durationMinutes) : ''),
    [fields.serviceFormat, fields.durationMinutes]
  );

  // Slug availability debounce check
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [slugCheck, setSlugCheck] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const slugValidation = validateSlug(fields.slug);
  const productCodeValidation = validateProductCode(fields.productCode);
  const guestValidation = validateGuestRange(pricing.minGuests, pricing.maxGuests);
  const durationValidation = validateDurationInputs(
    fields.serviceFormat,
    fields.durationMinutes,
    fields.durationNights
  );

  useEffect(() => {
    const trimmed = fields.slug.trim();
    if (!advancedOpen || !slugValidation.valid || trimmed === initialFields.slug) {
      setSlugCheck('idle');
      return;
    }
    setSlugCheck('checking');
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ slug: trimmed });
      if (productId) params.set('excludeId', productId);
      void api
        .get<{ available: boolean }>('/catalog/slug-availability?' + params.toString(), 'catalog_slug_availability', controller.signal)
        .then((res) => setSlugCheck(res.available ? 'available' : 'taken'))
        .catch(() => setSlugCheck('idle'));
    }, 320);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [advancedOpen, api, fields.slug, initialFields.slug, productId, slugValidation.valid]);

  const dayPreview = formatDayPreview(fields.durationMinutes);
  const multiDayPreview = formatMultiDayPreview(multiDaysValue, fields.durationNights);
  const pricingConflict = checkPricingTierConflict(pricing, pricing.minGuests, pricing.maxGuests);
  const itineraryWarning = checkItineraryDurationWarning({
    serviceFormat: fields.serviceFormat,
    durationMinutes: fields.durationMinutes,
    initialFormat: initialFields.serviceFormat,
    initialDurationMinutes: initialFields.durationMinutes,
    itineraryCount,
  });

  const isLegacyFormat = Boolean(fields.serviceFormat && LEGACY_FORMAT_LABELS[fields.serviceFormat]);
  const hasLegacyOutdoorStyle = styles.includes('outdoor');

  const handleTourTypeChange = (nextFormat: string) => {
    if (nextFormat === fields.serviceFormat) return;
    if (nextFormat === 'flexible') {
      onFieldsChange({ serviceFormat: 'flexible', durationMinutes: '', durationNights: '', invalidDayDuration:undefined });
      return;
    }
    if (nextFormat === 'day') {
      const keepExistingDay = Number(fields.durationMinutes) > 0 && Number(fields.durationMinutes) <= 1440;
      onFieldsChange({
        serviceFormat: 'day',
        durationMinutes: keepExistingDay ? fields.durationMinutes : '',
        durationNights: '',
        invalidDayDuration:undefined,
      });
      return;
    }
    if (nextFormat === 'multi-day') {
      const keepExistingMulti = Number(fields.durationMinutes) >= 2880;
      onFieldsChange({
        serviceFormat: 'multi-day',
        durationMinutes: keepExistingMulti ? fields.durationMinutes : '',
        invalidDayDuration:undefined,
      });
    }
  };

  return (
    <div className={css.classificationRoot}>
      {/* ================================================================
          1. THÔNG TIN CƠ BẢN
          ================================================================ */}
      <section className={css.section} aria-labelledby="cls-basic-heading">
        <div className={css.sectionHeader}>
          <h3 id="cls-basic-heading" className={css.sectionTitle}>
            {t('Thông tin cơ bản', '기본 정보')}
          </h3>
          <p className={css.sectionDesc}>
            {t(
              'Tên sản phẩm song ngữ hiển thị đồng thời để dễ đối chiếu, cùng điểm đến chính và tuyến kết hợp.',
              '한국어/베트남어 상품명을 나란히 확인하며 대표 여행지와 연계 여행지를 설정합니다.'
            )}
          </p>
        </div>

        <div className={css.twoCol}>
          <div className={css.fieldGroup} lang="vi">
            <label className={css.fieldLabel} htmlFor="cls-name-vi">
              {t('Tên tour tiếng Việt', '베트남어 투어명')}
            </label>
            <input
              id="cls-name-vi"
              maxLength={180}
              disabled={locked}
              value={fields.nameVi}
              placeholder={t('Ví dụ: Tour riêng Đà Nẵng — Hội An 4 ngày 3 đêm', '예: 다낭 · 호이안 프라이빗 3박 4일 투어')}
              onChange={(event) => onFieldsChange({ nameVi: event.target.value })}
            />
          </div>

          <div className={css.fieldGroup} lang="ko">
            <label className={css.fieldLabel} htmlFor="cls-name-ko">
              {t('Tên tour tiếng Hàn', '한국어 투어명')}
            </label>
            <input
              id="cls-name-ko"
              maxLength={180}
              disabled={locked}
              value={fields.nameKo}
              placeholder={t('Ví dụ: 다낭 · 호이안 프라이빗 3박 4일 투어', '예: 다낭 · 호이안 프라이빗 3박 4일 투어')}
              onChange={(event) => onFieldsChange({ nameKo: event.target.value })}
            />
          </div>
        </div>

        <div className={css.twoCol}>
          <div className={css.fieldGroup}>
            <label className={`${css.fieldLabel} ${css.primaryDestinationLabel}`} htmlFor="cls-primary-destination">
              {t('Điểm đến chính', '대표 여행지')}
              <span className={css.requiredMark} aria-hidden="true">
                *
              </span>
            </label>
            <select
              id="cls-primary-destination"
              required
              disabled={destinationFieldsLocked}
              value={fields.destination}
              onChange={(event) => {
                const nextDest = event.target.value;
                onFieldsChange({ destination: nextDest });
                if (additionalDestinations.includes(nextDest)||nextDest!=='da-nang'&&additionalDestinations.includes('hoi-an')) {
                  onAdditionalDestinationsChange(additionalDestinations.filter((id) => id !== nextDest&&(id!=='hoi-an'||nextDest==='da-nang')));
                }
              }}
            >
              <option value="">{t('Chọn điểm đến chính', '대표 여행지 선택')}</option>
              {catalogDestinationIds.map((id) => (
                <option key={id} value={id}>
                  {labelForDestination(id)}
                </option>
              ))}
            </select>
            {(destinationsQuery.isError || destinationsQuery.isFetching) && (
              <div className={css.destinationStatus}>
                <p role="status" className={destinationsQuery.isFetching ? css.fieldHint : css.fieldError}>
                  {destinationsQuery.isFetching
                    ? t('Đang tải danh mục điểm đến…', '여행지 목록을 불러오는 중…')
                    : t('Không tải được danh mục điểm đến từ máy chủ.', '서버에서 여행지 목록을 불러오지 못했습니다.')}
                </p>
                {destinationsQuery.isError && (
                  <button
                    type="button"
                    disabled={destinationsQuery.isFetching}
                    onClick={() => void destinationsQuery.refetch()}
                  >
                    {t('Thử lại', '다시 시도')}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={css.fieldGroup}>
            <span className={css.fieldLabel}>{t('Các điểm đến kết hợp', '연계 여행지')}</span>
            <div className={css.multiSelectBox} ref={multiSelectRef}>
              <button
                type="button"
                className={css.multiSelectTrigger}
                disabled={destinationFieldsLocked}
                aria-expanded={destOpen}
                aria-haspopup="listbox"
                onClick={() => setDestOpen((open) => !open)}
              >
                <span className={!additionalDestinations.length ? css.multiSelectPlaceholder : undefined}>
                  {additionalDestinations.length
                    ? t(
                        `Đã chọn ${additionalDestinations.length} điểm đến kết hợp`,
                        `연계 여행지 ${additionalDestinations.length}곳 선택됨`
                      )
                    : t('Tìm và chọn thêm điểm đến kết hợp…', '연계 여행지를 검색하여 추가…')}
                </span>
                <ChevronDown size={15} />
              </button>

              {destOpen && !destinationFieldsLocked && (
                <div className={css.multiSelectPanel}>
                  <div className={css.searchWrap}>
                    <Search size={14} className={css.searchIcon} aria-hidden="true" />
                    <input
                      type="search"
                      className={css.searchInput}
                      autoFocus
                      value={destSearch}
                      placeholder={t('Tìm theo tên điểm đến…', '여행지 이름으로 검색…')}
                      onChange={(event) => setDestSearch(event.target.value)}
                    />
                  </div>
                  <div className={css.optionList} role="listbox" aria-multiselectable="true">
                    {combinedCandidates.length === 0 ? (
                      <p className={css.fieldHint} style={{ padding: '6px 8px' }}>
                        {t('Không tìm thấy điểm đến phù hợp.', '일치하는 여행지가 없습니다.')}
                      </p>
                    ) : (
                      combinedCandidates.map((id) => {
                        const selected = additionalDestinations.includes(id);
                        return (
                          <button
                            key={id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            className={css.optionBtn}
                            onClick={() => {
                              onAdditionalDestinationsChange(
                                selected
                                  ? additionalDestinations.filter((item) => item !== id)
                                  : [...additionalDestinations, id]
                              );
                            }}
                          >
                            <span>{labelForDestination(id)}</span>
                            {selected && <Check size={14} />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {additionalDestinations.length > 0 && (
                <div className={css.selectedChips}>
                  {additionalDestinations.map((id) => (
                    <span key={id} className={css.selectedChip}>
                      {labelForDestination(id)}
                      <button
                        type="button"
                        className={css.chipRemoveBtn}
                        disabled={destinationFieldsLocked}
                        aria-label={t(`Gỡ ${labelForDestination(id)}`, `${labelForDestination(id)} 제거`)}
                        onClick={() =>
                          onAdditionalDestinationsChange(additionalDestinations.filter((item) => item !== id))
                        }
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          2. LOẠI TOUR & THỜI LƯỢNG
          ================================================================ */}
      <section className={css.section} aria-labelledby="cls-duration-heading">
        <div className={css.sectionHeader}>
          <h3 id="cls-duration-heading" className={css.sectionTitle}>
            {t('Loại tour & thời lượng', '투어 유형 및 소요 시간')}
          </h3>
          <p className={css.sectionDesc}>
            {t(
              'Chọn hình thức lịch trình để nhập thời lượng tự nhiên theo giờ hoặc số ngày/đêm.',
              '투어 유형에 맞춰 시간/분 또는 박/일 단위로 소요 시간을 입력합니다.'
            )}
          </p>
        </div>

        <div className={css.radioGrid} role="radiogroup" aria-label={t('Loại tour', '투어 유형')}>
          {TOUR_TYPE_OPTIONS.map((opt) => {
            const selected = fields.serviceFormat === opt.value;
            return (
              <label key={opt.value} className={css.radioOption} data-selected={selected ? 'true' : undefined}>
                <input
                  type="radio"
                  name="classification-tour-type"
                  checked={selected}
                  disabled={locked}
                  onChange={() => handleTourTypeChange(opt.value)}
                />
                <span className={css.radioText}>
                  <span className={css.radioTitle}>{t(opt.vi, opt.ko)}</span>
                  <span className={css.radioDesc}>{t(opt.descVi, opt.descKo)}</span>
                </span>
              </label>
            );
          })}
        </div>

        {isLegacyFormat && (
          <div className={css.inlineNotice}>
            <span className={css.inlineNoticeLead}>
              <Info size={16} className={css.inlineNoticeIcon} aria-hidden="true" />
              <span>
                {t(
                  `Sản phẩm hiện đang lưu loại "${LEGACY_FORMAT_LABELS[fields.serviceFormat].vi}". Bạn có thể chuyển sang một trong ba loại chuẩn ở trên.`,
                  `현재 기존 유형("${LEGACY_FORMAT_LABELS[fields.serviceFormat].ko}")이 저장되어 있습니다. 위 표준 유형 중 하나로 전환할 수 있습니다.`
                )}
              </span>
            </span>
          </div>
        )}

        {(fields.serviceFormat === 'day' || fields.serviceFormat === 'half-day') && (
          <div className={css.durationPanel}>
            <div className={css.durationRow}>
              <div className={css.durationNumField}>
                <label htmlFor="cls-day-hours">{t('Số giờ', '시간')}</label>
                <input
                  id="cls-day-hours"
                  type="number"
                  min={0}
                  max={24}
                  step={1}
                  disabled={locked}
                  value={dayHours}
                  aria-invalid={Boolean(fields.invalidDayDuration)}
                  aria-describedby={fields.invalidDayDuration?'cls-day-duration-error':undefined}
                  placeholder="0"
                  onChange={(event) => changeDayDuration(event.target.value,dayMinutes)}
                />
              </div>
              <div className={css.durationNumField}>
                <label htmlFor="cls-day-minutes">{t('Số phút (nếu cần)', '추가 분')}</label>
                <input
                  id="cls-day-minutes"
                  type="number"
                  min={0}
                  max={59}
                  step={1}
                  disabled={locked}
                  value={dayMinutes}
                  aria-invalid={Boolean(fields.invalidDayDuration)}
                  aria-describedby={fields.invalidDayDuration?'cls-day-duration-error':undefined}
                  placeholder="0"
                  onChange={(event) => changeDayDuration(dayHours,event.target.value)}
                />
              </div>
            </div>

            {fields.invalidDayDuration&&<p id="cls-day-duration-error" role="alert" className={css.fieldError}>
              {t('Thời lượng phải từ 1 phút đến 24 giờ, phần phút từ 0 đến 59.','소요 시간은 1분 이상 24시간 이하이고 분은 0~59여야 합니다.')}
            </p>}
            <div className={css.durationPreview}>
              <span>
                VI: <strong>{dayPreview.vi ?? t('Chưa nhập thời lượng', '소요 시간 미입력')}</strong>
              </span>
              <span>
                KO: <strong>{dayPreview.ko ?? t('Chưa nhập thời lượng', '소요 시간 미입력')}</strong>
              </span>
            </div>
          </div>
        )}

        {fields.serviceFormat === 'multi-day' && (
          <div className={css.durationPanel}>
            <div className={css.durationRow}>
              <div className={css.durationNumField}>
                <label htmlFor="cls-multi-days">{t('Số ngày', '일수')}</label>
                <input
                  id="cls-multi-days"
                  type="number"
                  min={2}
                  max={30}
                  step={1}
                  disabled={locked}
                  value={multiDaysValue}
                  aria-invalid={durationValidation.field==='durationMinutes'}
                  aria-describedby={durationValidation.field==='durationMinutes'?'cls-days-error':undefined}
                  placeholder="2–30"
                  onChange={(event) => {
                    const raw = event.target.value;
                    if (!raw.trim()) {
                      onFieldsChange({ durationMinutes: '' });
                      return;
                    }
                    onFieldsChange({ durationMinutes: String(Number(raw) * 1440) });
                  }}
                />
                {durationValidation.field==='durationMinutes'&&<p id="cls-days-error" className={css.fieldError} role="alert">
                  {t(durationValidation.errorVi!,durationValidation.errorKo!)}
                </p>}
              </div>
              <div className={css.durationNumField}>
                <label htmlFor="cls-multi-nights">{t('Số đêm', '박수')}</label>
                <input
                  id="cls-multi-nights"
                  type="number"
                  min={0}
                  max={30}
                  step={1}
                  disabled={locked}
                  value={fields.durationNights}
                  aria-invalid={durationValidation.field==='durationNights'}
                  aria-describedby={durationValidation.field==='durationNights'?'cls-nights-error':undefined}
                  placeholder={t('Ví dụ: 4', '예: 4')}
                  onChange={(event) => {
                    const raw = event.target.value;
                    if (!raw.trim()) {
                      onFieldsChange({ durationNights: '' });
                      return;
                    }
                    onFieldsChange({ durationNights: raw });
                  }}
                />
                {durationValidation.field==='durationNights'&&<p id="cls-nights-error" className={css.fieldError} role="alert">
                  {t(durationValidation.errorVi!,durationValidation.errorKo!)}
                </p>}
              </div>
            </div>

            <div className={css.durationPreview}>
              <span>
                VI: <strong>{multiDayPreview.vi ?? t('Chưa thiết lập số ngày', '일수 미설정')}</strong>
              </span>
              <span>
                KO: <strong>{multiDayPreview.ko ?? t('Chưa thiết lập số ngày', '일수 미설정')}</strong>
              </span>
            </div>
          </div>
        )}

        {fields.serviceFormat === 'flexible' && (
          <div className={css.durationPanel}>
            <div className={css.durationPreview} style={{ borderTop: 0, paddingTop: 0 }}>
              <span>
                VI: <strong>{t('Thời lượng theo yêu cầu', 'Thời lượng theo yêu cầu')}</strong>
              </span>
              <span>
                KO: <strong>맞춤 일정</strong>
              </span>
            </div>
            <p className={css.subtleNote}>
              {t(
                'Tour thiết kế theo yêu cầu không bắt buộc số ngày hoặc số giờ cố định. Customer Website sẽ hiển thị thời lượng theo yêu cầu.',
                '맞춤 일정 투어는 고정 일수나 시간을 필수로 입력하지 않으며, 고객 웹사이트에 맞춤 일정으로 표시됩니다.'
              )}
            </p>
          </div>
        )}

        {!durationValidation.valid && fields.serviceFormat!=='multi-day' && (
          <p className={css.fieldError} role="alert">
            {t(durationValidation.errorVi!, durationValidation.errorKo!)}
          </p>
        )}

        {itineraryWarning && (
          <div className={css.inlineNotice} role="status">
            <span className={css.inlineNoticeLead}>
              <AlertTriangle size={16} className={css.inlineNoticeIcon} aria-hidden="true" />
              <span>
                {t(
                  `Loại tour hoặc thời lượng vừa thay đổi trong khi sản phẩm đang có ${itineraryCount} mục lịch trình. Lịch trình hiện có được giữ nguyên — hãy rà soát lại cho đồng bộ.`,
                  `투어 유형 또는 기간이 변경되었으나 기존 일정 ${itineraryCount}개는 유지됩니다. 필요 시 일정 탭에서 내용을 확인해 주세요.`
                )}
              </span>
            </span>
            <button type="button" className={css.inlineActionBtn} onClick={openProgram}>
              {t('Kiểm tra Lịch trình', '일정 확인')}
            </button>
          </div>
        )}
      </section>

      {/* ================================================================
          3. HÌNH THỨC DỊCH VỤ
          ================================================================ */}
      <section className={css.section} aria-labelledby="cls-service-mode-heading">
        <div className={css.clearChoiceRow}>
          <div className={css.sectionHeader}>
            <h3 id="cls-service-mode-heading" className={css.sectionTitle}>
              {t('Hình thức dịch vụ', '서비스 형태')}
            </h3>
            <p className={css.sectionDesc}>
              {t(
                'Phân loại phạm vi dịch vụ của tour riêng để nhân viên tư vấn và khách hàng nắm rõ.',
                '상담 직원과 고객이 서비스 범위를 명확히 이해할 수 있도록 서비스 형태를 지정합니다.'
              )}
            </p>
          </div>
          {fields.serviceMode && !locked && (
            <button
              type="button"
              className={css.clearChoiceBtn}
              onClick={() => onFieldsChange({ serviceMode: '' })}
            >
              {t('Bỏ chọn hình thức', '선택 해제')}
            </button>
          )}
        </div>

        <div className={css.radioGrid} role="radiogroup" aria-label={t('Hình thức dịch vụ', '서비스 형태')}>
          {SERVICE_MODE_OPTIONS.map((opt) => {
            const selected = fields.serviceMode === opt.value;
            return (
              <label key={opt.value} className={css.radioOption} data-selected={selected ? 'true' : undefined}>
                <input
                  type="radio"
                  name="classification-service-mode"
                  checked={selected}
                  disabled={locked}
                  onChange={() => onFieldsChange({ serviceMode: opt.value })}
                />
                <span className={css.radioText}>
                  <span className={css.radioTitle}>{t(opt.vi, opt.ko)}</span>
                  <span className={css.radioDesc}>{t(opt.descVi, opt.descKo)}</span>
                </span>
              </label>
            );
          })}
        </div>

        <p className={css.subtleNote}>
          {t(
            'Lưu ý: Hình thức dịch vụ không tự động quyết định danh sách Bao gồm / Không bao gồm. Chi tiết quyền lợi vẫn được quản lý riêng tại mục Bao gồm / Không gồm.',
            '참고: 서비스 형태 선택은 포함/불포함 목록을 자동으로 변경하지 않습니다. 실제 포함 사항은 포함 / 불포함 탭에서 관리됩니다.'
          )}
        </p>
      </section>

      {/* ================================================================
          4. PHONG CÁCH DU LỊCH
          ================================================================ */}
      <section className={css.section} aria-labelledby="cls-styles-heading">
        <div className={css.sectionHeader}>
          <h3 id="cls-styles-heading" className={css.sectionTitle}>
            {t('Phong cách du lịch', '여행 스타일')}
          </h3>
          <p className={css.sectionDesc}>
            {t(
              'Chọn một hoặc nhiều phong cách phù hợp để đồng bộ với Marketplace và Signature Journeys.',
              '하나 이상의 스타일을 선택하면 마켓플레이스 필터 및 홈페이지 시그니처 투어와 동기화됩니다.'
            )}
          </p>
        </div>

        <div className={css.styleChipsGrid} role="group" aria-label={t('Phong cách du lịch', '여행 스타일')}>
          {TOUR_STYLE_OPTIONS.map((opt) => {
            const active = styles.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                className={css.styleChipBtn}
                disabled={locked}
                aria-pressed={active}
                onClick={() =>
                  onStylesChange(active ? styles.filter((item) => item !== opt.id) : [...styles, opt.id])
                }
              >
                {active && <Check size={14} aria-hidden="true" />}
                <span>{t(opt.vi, opt.ko)}</span>
              </button>
            );
          })}

          {hasLegacyOutdoorStyle && (
            <button
              type="button"
              className={css.styleChipBtn}
              disabled={locked}
              aria-pressed="true"
              onClick={() => onStylesChange(styles.filter((item) => item !== 'outdoor'))}
            >
              <Check size={14} aria-hidden="true" />
              <span>{t(LEGACY_STYLE_OPTION.vi, LEGACY_STYLE_OPTION.ko)}</span>
            </button>
          )}
        </div>
      </section>

      {/* ================================================================
          5. QUY MÔ ĐOÀN
          ================================================================ */}
      <section className={css.section} aria-labelledby="cls-guests-heading">
        <div className={css.sectionHeader}>
          <h3 id="cls-guests-heading" className={css.sectionTitle}>
            {t('Quy mô đoàn', '단체 인원 범위')}
          </h3>
          <p className={css.sectionDesc}>
            {t(
              'Số khách tối thiểu và tối đa áp dụng cho tour (ví dụ: 2–12 khách). Dữ liệu được đồng bộ trực tiếp với Quản lý giá.',
              '투어 운영 가능한 최소 및 최대 인원(예: 2~12명)입니다. 가격 관리 탭과 직접 연동됩니다.'
            )}
          </p>
        </div>

        <div className={css.guestGrid}>
          <div className={css.fieldGroup}>
            <label className={css.fieldLabel} htmlFor="cls-min-guests">
              {t('Số khách tối thiểu', '최소 인원')}
            </label>
            <input
              id="cls-min-guests"
              type="number"
              min={1}
              max={1000}
              step={1}
              disabled={locked}
              value={pricing.minGuests ?? ''}
              aria-invalid={guestValidation.field==='minGuests'}
              aria-describedby={guestValidation.field==='minGuests'?'cls-min-guests-error':undefined}
              placeholder={t('Chưa thiết lập', '미설정')}
              onChange={(event) => {
                const raw = event.target.value;
                onPricingBoundsChange({ minGuests: raw === '' ? null : Number(raw) });
              }}
            />
            {guestValidation.field==='minGuests'&&<p id="cls-min-guests-error" className={css.fieldError} role="alert">
              {t(guestValidation.errorVi!,guestValidation.errorKo!)}
            </p>}
          </div>

          <div className={css.fieldGroup}>
            <label className={css.fieldLabel} htmlFor="cls-max-guests">
              {t('Số khách tối đa', '최대 인원')}
            </label>
            <input
              id="cls-max-guests"
              type="number"
              min={1}
              max={1000}
              step={1}
              disabled={locked}
              value={pricing.maxGuests ?? ''}
              aria-invalid={guestValidation.field==='maxGuests'}
              aria-describedby={guestValidation.field==='maxGuests'?'cls-max-guests-error':undefined}
              placeholder={t('Chưa thiết lập', '미설정')}
              onChange={(event) => {
                const raw = event.target.value;
                onPricingBoundsChange({ maxGuests: raw === '' ? null : Number(raw) });
              }}
            />
            {guestValidation.field==='maxGuests'&&<p id="cls-max-guests-error" className={css.fieldError} role="alert">
              {t(guestValidation.errorVi!,guestValidation.errorKo!)}
            </p>}
          </div>
        </div>

        {pricingConflict.hasConflict && (
          <div className={css.inlineNotice} role="status">
            <span className={css.inlineNoticeLead}>
              <AlertTriangle size={16} className={css.inlineNoticeIcon} aria-hidden="true" />
              <span>
                {t(
                  'Quy mô đoàn hiện tại ảnh hưởng đến các khoảng giá theo số lượng khách đã thiết lập. Bảng giá hiện tại vẫn được giữ nguyên — vui lòng kiểm tra lại tại Quản lý giá.',
                  '설정된 인원 범위가 기존 인원별 요금 구간과 일치하지 않습니다. 기존 요금표는 유지되며, 가격 관리 탭에서 구간을 조정해 주세요.'
                )}
              </span>
            </span>
            <button type="button" className={css.inlineActionBtn} onClick={openFinance}>
              {t('Mở Quản lý giá', '가격 관리로 이동')}
            </button>
          </div>
        )}
      </section>

      {/* ================================================================
          6. THIẾT LẬP NÂNG CAO (Mặc định thu gọn)
          ================================================================ */}
      <section className={css.section} aria-label={t('Thiết lập nâng cao', '고급 설정')}>
        <details
          className={css.advancedDetails}
          open={advancedOpen}
          onToggle={(event) => setAdvancedOpen((event.currentTarget as HTMLDetailsElement).open)}
        >
          <summary className={css.advancedSummary}>
            <span>{t('Thiết lập nâng cao', '고급 설정')}</span>
            <ChevronRight size={16} aria-hidden="true" style={advancedOpen ? { transform: 'rotate(90deg)' } : undefined} />
          </summary>

          <div className={css.advancedBody}>
            <div className={css.twoCol}>
              <div className={css.fieldGroup}>
                <label className={css.fieldLabel} htmlFor="cls-slug">
                  {t('Đường dẫn sản phẩm (Slug)', '상품 슬러그 (URL 경로)')}
                </label>
                <input
                  id="cls-slug"
                  required
                  maxLength={80}
                  disabled={locked}
                  value={fields.slug}
                  onChange={(event) => onFieldsChange({ slug: event.target.value })}
                />
                {!slugValidation.valid ? (
                  <p className={css.fieldError}>{t(slugValidation.errorVi!, slugValidation.errorKo!)}</p>
                ) : slugCheck === 'checking' ? (
                  <span className={css.slugStatus} data-state="checking">
                    {t('Đang kiểm tra trùng lặp slug…', '슬러그 중복 확인 중…')}
                  </span>
                ) : slugCheck === 'taken' ? (
                  <span className={css.slugStatus} data-state="error" role="alert">
                    {t('Slug này đã được sử dụng bởi sản phẩm khác.', '이미 다른 상품에서 사용 중인 슬러그입니다.')}
                  </span>
                ) : slugCheck === 'available' ? (
                  <span className={css.slugStatus} data-state="ok">
                    {t('Slug khả dụng.', '사용 가능한 슬러그입니다.')}
                  </span>
                ) : null}
              </div>

              <div className={css.fieldGroup}>
                <label className={css.fieldLabel} htmlFor="cls-product-code">
                  {t('Mã sản phẩm', '상품 코드')}
                </label>
                <input
                  id="cls-product-code"
                  maxLength={40}
                  disabled={locked}
                  value={fields.productCode}
                  placeholder={t('Ví dụ: SEZ-PT-DAD-01', '예: SEZ-PT-DAD-01')}
                  onChange={(event) => onFieldsChange({ productCode: event.target.value })}
                />
                {!productCodeValidation.valid && (
                  <p className={css.fieldError}>{t(productCodeValidation.errorVi!, productCodeValidation.errorKo!)}</p>
                )}
              </div>
            </div>

            {hasBeenPublished && fields.slug.trim() !== initialFields.slug && (
              <div className={css.inlineNotice} role="status">
                <span className={css.inlineNoticeLead}>
                  <AlertTriangle size={16} className={css.inlineNoticeIcon} aria-hidden="true" />
                  <span>
                    {t(
                      'Sản phẩm này đã từng được công khai. Thay đổi slug sẽ đổi URL `/marketplace/products/...` và có thể làm hỏng các liên kết hiện có.',
                      '이 상품은 공개 이력이 있습니다. 슬러그를 변경하면 공개 URL(`/marketplace/products/...`)이 변경되어 기존 링크가 연결되지 않을 수 있습니다.'
                    )}
                  </span>
                </span>
                <button
                  type="button"
                  className={css.inlineActionBtn}
                  disabled={locked}
                  onClick={() => onFieldsChange({ slug: initialFields.slug })}
                >
                  {t('Khôi phục slug ban đầu', '기존 슬러그 복원')}
                </button>
              </div>
            )}

            <div className={css.fieldGroup}>
              <label className={css.fieldLabel} htmlFor="cls-system-id">
                {t('ID hệ thống (Chỉ đọc)', '시스템 ID (읽기 전용)')}
              </label>
              <input
                id="cls-system-id"
                className={css.readonlyInput}
                value={productId ?? t('Chưa khởi tạo', '생성 전')}
                readOnly
                aria-readonly="true"
              />
            </div>
          </div>
        </details>
      </section>
    </div>
  );
}
