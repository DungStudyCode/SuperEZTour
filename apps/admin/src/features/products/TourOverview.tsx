import {liveTourPricing} from './drafts';
import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  ListChecks,
  MapPin,
  Maximize2,
  Pencil,
  PlusCircle,
  Sparkles,
  Store,
  Tag,
  Video as VideoIcon,
  Wallet,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useLocale } from '../../app/locale';
import { useSession } from '../../app/session';
import { Modal } from '../../ui/components';
import { adminMediaUrl } from './MediaLibrary';
import type { CatalogContent, CatalogDraft, Publication, TourPricing } from './drafts';
import type { MediaImageItem, MediaVideoItem } from './media/types';
import {
  buildOverviewMedia,
  evaluateProductCompleteness,
  evaluateWebsiteVisibility,
  formatGuestRange,
  formatTourDuration,
  getDestinationLabel,
  getServiceFormatLabel,
  getServiceModeLabel,
  getStyleLabels,
  resolveOverviewPricing,
  type CompletenessItem,
  type PlacementKey,
} from './tourOverviewModel';
import baseCss from './products.module.css';
import css from './TourOverview.module.css';

type OverviewFields = {
  destination: string;
  nameVi: string;
  nameKo: string;
  summaryVi: string;
  summaryKo: string;
  overviewVi: string;
  overviewKo: string;
  serviceFormat: string;
  durationMinutes: string;
  durationNights?: string;
  serviceMode?: string;
};

type TourPlacementsProps = {
  placements: string[];
  onPlacements: (value: string[]) => void;
  locked: boolean;
};

export function TourPlacements({ placements, onPlacements, locked }: TourPlacementsProps) {
  const { t } = useLocale();
  return (
    <fieldset className={baseCss.placementOptions} disabled={locked}>
      {(
        [
          ['marketplace', 'Marketplace', '마켓플레이스'],
          ['homepage', 'Homepage – Signature Journeys', '홈 – 시그니처 투어'],
          ['destination', 'Trang điểm đến', '여행지 페이지'],
        ] as const
      ).map(([key, vi, ko]) => (
        <label key={key}>
          <input
            type="checkbox"
            checked={placements.includes(key)}
            onChange={(event) =>
              onPlacements(
                event.target.checked ? [...placements, key] : placements.filter((value) => value !== key)
              )
            }
          />
          {t(vi, ko)}
        </label>
      ))}
    </fieldset>
  );
}

type OverviewProps = {
  cover?: string | null;
  gallery: MediaImageItem[];
  videos: MediaVideoItem[];
  pricing: TourPricing;
  pricingDirty: boolean;
  hasSavedPricing: boolean;
  priceAmount?: number | null;
  priceCurrency?: 'KRW' | 'VND';
  priceMode?: string | null;
  priceUnit?: string | null;
  fields: OverviewFields;
  additionalDestinations?: string[];
  styles: string[];
  contentItems: CatalogContent[];
  placements: string[];
  publication: Publication;
  salesStatus?: CatalogDraft['salesStatus'];
  open: (section: string) => void;
};

const COMPLETENESS_ICONS: Record<CompletenessItem['id'], typeof Tag> = {
  classification: Tag,
  finance: Wallet,
  media: ImageIcon,
  intro: FileText,
  program: CalendarDays,
  addons: PlusCircle,
  services: ListChecks,
  policy: HelpCircle,
};

const PLACEMENT_ICONS: Record<PlacementKey, typeof Store> = {
  marketplace: Store,
  homepage: Sparkles,
  destination: MapPin,
};

export function TourOverview({
  cover,
  gallery,
  videos,
  pricing,
  pricingDirty,
  hasSavedPricing,
  priceAmount,
  priceCurrency,
  priceMode,
  priceUnit,
  fields,
  additionalDestinations = [],
  styles,
  contentItems,
  placements,
  publication,
  salesStatus,
  open,
}: OverviewProps) {
  const { t, locale } = useLocale();
  const { api } = useSession();

  const [previewRef, setPreviewRef] = useState<number | null | undefined>(undefined);
  const [previewInvalid, setPreviewInvalid] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  // Sync live pricing reference from the backend Pricing Engine whenever pricing is configured or modified
  useEffect(() => {
    if (pricing.mode === 'quote-only' || (!hasSavedPricing && !pricingDirty)) {
      setPreviewRef(undefined);
      setPreviewInvalid(false);
      return;
    }
    let active = true;
    const minGuest = Math.trunc(Math.min(1000, Math.max(1, pricing.minGuests ?? 1)));
    void api
      .write<{ reference: number | null; each: number | null; total: number | null }>(
        '/catalog/tours/pricing-preview',
        'tour_pricing_preview',
        { pricing:liveTourPricing(pricing), currency:pricing.currency, guests: minGuest }
      )
      .then((res) => {
        if (active) {
          setPreviewRef(res.data.reference);
          setPreviewInvalid(false);
        }
      })
      .catch(() => {
        if (active) {
          setPreviewRef(undefined);
          setPreviewInvalid(true);
        }
      });
    return () => {
      active = false;
    };
  }, [api, pricing, hasSavedPricing, pricingDirty]);

  const media = useMemo(() => buildOverviewMedia(cover, gallery, videos), [cover, gallery, videos]);

  const priceSummary = useMemo(
    () =>
      resolveOverviewPricing({
        pricing,
        pricingDirty,
        hasSavedPricing,
        savedPriceMode: priceMode,
        savedPriceAmount: priceAmount,
        savedPriceUnit: priceUnit,
        savedPriceCurrency: priceCurrency,
        previewReference: previewRef,
        previewInvalid,
      }),
    [pricing, pricingDirty, hasSavedPricing, priceMode, priceAmount, priceUnit, priceCurrency, previewRef, previewInvalid]
  );

  const completeness = useMemo(
    () =>
      evaluateProductCompleteness({
        destination: fields.destination,
        serviceFormat: fields.serviceFormat,
        durationMinutes: fields.durationMinutes,
        styles,
        pricing,
        pricingDirty,
        hasSavedPricing,
        savedPriceMode: priceMode,
        savedPriceAmount: priceAmount,
        cover,
        gallery,
        videos,
        fields,
        contentItems,
      }),
    [fields, styles, pricing, pricingDirty, hasSavedPricing, priceMode, priceAmount, cover, gallery, videos, contentItems]
  );

  const visibility = useMemo(
    () =>
      evaluateWebsiteVisibility({
        publication,
        salesStatus,
        placements,
        serviceFormat: fields.serviceFormat,
        durationMinutes: fields.durationMinutes,
        cover,
        gallery,
        fields,
        pricing,
        pricingDirty,
        hasSavedPricing,
        savedPriceMode: priceMode,
        savedPriceAmount: priceAmount,
        contentItems,
      }),
    [
      publication,
      salesStatus,
      placements,
      fields,
      cover,
      gallery,
      pricing,
      pricingDirty,
      hasSavedPricing,
      priceMode,
      priceAmount,
      contentItems,
    ]
  );

  const unsetLabel = t('Chưa thiết lập', '미설정');
  const formatMoney = (amount: number, currency: 'KRW' | 'VND') =>
    new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN', {
      style: 'currency',
      currency,
    }).format(amount);

  const primaryName =
    locale === 'ko' ? fields.nameKo.trim() || fields.nameVi.trim() : fields.nameVi.trim() || fields.nameKo.trim();
  const secondaryName =
    locale === 'ko'
      ? fields.nameKo.trim()
        ? fields.nameVi.trim()
        : ''
      : fields.nameVi.trim()
        ? fields.nameKo.trim()
        : '';
  const missingPrimaryNameNote =
    locale === 'ko' && !fields.nameKo.trim() && fields.nameVi.trim()
      ? '한국어 상품명 미입력 (베트남어명 표시 중)'
      : locale === 'vi' && !fields.nameVi.trim() && fields.nameKo.trim()
        ? 'Chưa có tên tiếng Việt (đang hiển thị tên tiếng Hàn)'
        : '';

  const primaryDestText = getDestinationLabel(fields.destination, locale);
  const combinedDestLabels = additionalDestinations
    .filter((id) => id && id !== fields.destination)
    .map((id) => getDestinationLabel(id, locale))
    .filter((label): label is string => Boolean(label));
  const tourFormatText = getServiceFormatLabel(fields.serviceFormat, locale);
  const durationText = formatTourDuration(fields.serviceFormat, fields.durationMinutes, locale, fields.durationNights);
  const serviceDeliveryText = getServiceModeLabel(fields.serviceMode, locale);
  const guestRangeText = formatGuestRange(pricing.minGuests, pricing.maxGuests, locale);
  const styleLabels = getStyleLabels(styles, locale);

  const activeLightboxItem =
    lightboxIndex !== null && media.allImages[lightboxIndex] ? media.allImages[lightboxIndex] : null;

  const openLightboxAt = (index: number) => {
    setZoomed(false);
    setLightboxIndex(index);
  };

  const completenessStatusText = (status: CompletenessItem['status']) => {
    switch (status) {
      case 'complete':
        return t('Đã hoàn thiện', '완료');
      case 'incomplete':
        return t('Cần hoàn thiện', '보완 필요');
      case 'unset':
        return t('Chưa thiết lập', '미설정');
      case 'developing':
        return t('Đang phát triển', '개발 중');
    }
  };

  return (
    <div className={css.overviewRoot}>
      {/* ================================================================
          KHU VỰC 1 — Hình ảnh (55%) & Giá bán + Thông tin sản phẩm (45%)
          ================================================================ */}
      <section className={css.heroGrid} aria-label={t('Tổng quan hình ảnh và thông tin', '이미지 및 상품 요약')}>
        {/* Cột trái — Hình ảnh sản phẩm */}
        <div className={css.mediaCol}>
          <div className={css.coverFrame}>
            {media.coverImage ? (
              <button
                type="button"
                className={css.coverTrigger}
                onClick={() => openLightboxAt(0)}
                aria-label={t('Xem ảnh đại diện kích thước đầy đủ', '대표 이미지 원본 크기로 보기')}
              >
                <img
                  className={css.coverImg}
                  src={adminMediaUrl(media.coverImage.url)}
                  alt={t(media.coverImage.altVi, media.coverImage.altKo) || primaryName || t('Ảnh đại diện', '대표 이미지')}
                />
                <span className={css.coverZoomHint} aria-hidden="true">
                  <Maximize2 size={13} />
                  {t('Xem ảnh đầy đủ', '크게 보기')}
                </span>
              </button>
            ) : (
              <div className={css.coverEmpty}>
                <ImageIcon size={26} />
                <p>{t('Chưa có ảnh đại diện sản phẩm', '대표 이미지가 설정되지 않았습니다')}</p>
                <button type="button" className={css.ghostActionBtn} onClick={() => open('media')}>
                  {t('Thêm ảnh đại diện', '대표 이미지 추가')}
                </button>
              </div>
            )}
          </div>

          {media.visibleThumbs.length > 0 && (
            <div className={css.thumbStrip} role="list" aria-label={t('Bộ sưu tập hình ảnh', '이미지 갤러리')}>
              {media.visibleThumbs.map((img, index) => {
                const isOverflowTile = media.overflowCount > 0 && index === media.visibleThumbs.length - 1;
                return (
                  <button
                    key={img.id + '-' + index}
                    type="button"
                    role="listitem"
                    className={css.thumbBtn}
                    data-cover={img.isCover ? 'true' : undefined}
                    onClick={() => openLightboxAt(index)}
                    aria-label={
                      isOverflowTile
                        ? t(`Xem thêm ${media.overflowCount} ảnh trong thư viện`, `추가 이미지 ${media.overflowCount}장 더 보기`)
                        : t(`Xem ảnh ${index + 1} kích thước đầy đủ`, `이미지 ${index + 1} 크게 보기`)
                    }
                  >
                    <img
                      className={css.thumbImg}
                      src={adminMediaUrl(img.url)}
                      alt={t(img.altVi, img.altKo) || `${primaryName} ${index + 1}`}
                      loading="lazy"
                    />
                    {isOverflowTile && <span className={css.thumbOverflow}>+{media.overflowCount}</span>}
                  </button>
                );
              })}
            </div>
          )}

          <div className={css.mediaMetaBar}>
            <div className={css.mediaCounts}>
              <span className={css.mediaCountItem}>
                <ImageIcon size={14} />
                <strong>{media.imageCount}</strong> {t('ảnh', '장')}
              </span>
              <span className={css.mediaCountItem}>
                <VideoIcon size={14} />
                <strong>{media.videoCount}</strong> {t('video', '영상')}
              </span>
            </div>
            <button type="button" className={css.ghostActionBtn} onClick={() => open('media')}>
              <Layers size={14} />
              {t('Quản lý hình ảnh', '이미지 관리')}
            </button>
          </div>
        </div>

        {/* Cột phải — Giá bán và Thông tin sản phẩm */}
        <div className={css.summaryCol}>
          {/* Khối giá bán (chỉ hiển thị giá bán thương mại, không hiển thị giá vốn/lợi nhuận) */}
          <div className={css.priceBlock}>
            <div className={css.priceHeaderRow}>
              <span className={css.blockEyebrow}>{t('Giá bán tham chiếu', '기준 판매가')}</span>
              <button type="button" className={css.ghostActionBtn} onClick={() => open('finance')}>
                <Wallet size={14} />
                {t('Quản lý giá', '가격 관리')}
              </button>
            </div>

            <div className={css.priceMainRow}>
              {priceSummary.kind === 'priced' && priceSummary.amount !== null ? (
                <>
                  {priceSummary.isStarting && (
                    <span className={css.pricePrefix}>{t('Từ', '최저')}</span>
                  )}
                  <strong className={css.priceAmount}>
                    {formatMoney(priceSummary.amount, priceSummary.currency)}
                  </strong>
                  <span className={css.priceUnit}>/ {t(priceSummary.unitVi, priceSummary.unitKo)}</span>
                </>
              ) : (
                <strong className={css.priceQuote}>{t('Liên hệ báo giá', '요금 문의')}</strong>
              )}
            </div>

            <div className={css.priceMetaRow}>
              <span className={css.priceMetaPair}>
                {t('Hình thức:', '책정 방식:')}{' '}
                <strong>{t(priceSummary.modeVi, priceSummary.modeKo)}</strong>
              </span>
              <span className={css.priceMetaPair}>
                {t('Đơn vị tính:', '요금 단위:')}{' '}
                <strong>{t(priceSummary.unitVi, priceSummary.unitKo)}</strong>
              </span>
            </div>

            {priceSummary.noteVi && (
              <p className={css.priceNote}>{t(priceSummary.noteVi, priceSummary.noteKo ?? priceSummary.noteVi)}</p>
            )}
          </div>

          {/* Khối thông tin sản phẩm tóm tắt (không dùng input chỉnh sửa trực tiếp) */}
          <div className={css.infoBlock}>
            <div className={css.infoHeaderRow}>
              <span className={css.blockEyebrow}>{t('Thông tin sản phẩm', '상품 기본 정보')}</span>
              <button type="button" className={css.textActionLink} onClick={() => open('classification')}>
                <Pencil size={13} />
                {t('Chỉnh sửa thông số', '분류 수정')}
              </button>
            </div>

            <dl className={css.specList}>
              <div className={`${css.specRow} ${css.specRowFull}`}>
                <dt className={css.specLabel}>{t('Tên sản phẩm', '상품명')}</dt>
                <dd className={css.specValue}>
                  {primaryName ? (
                    <>
                      <span>{primaryName}</span>
                      {secondaryName && <span className={css.specSubValue}>{secondaryName}</span>}
                      {missingPrimaryNameNote && <span className={css.specSubValue}>{missingPrimaryNameNote}</span>}
                    </>
                  ) : (
                    <span className={css.unsetValue}>{unsetLabel}</span>
                  )}
                </dd>
              </div>

              <div className={css.specRow}>
                <dt className={css.specLabel}>{t('Điểm đến', '여행지')}</dt>
                <dd className={css.specValue}>
                  {primaryDestText ? (
                    <>
                      <span>{primaryDestText}</span>
                      {combinedDestLabels.length > 0 && (
                        <span className={css.specSubValue}>
                          {t('Kết hợp:', '연계:')} {combinedDestLabels.join(' · ')}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className={css.unsetValue}>{unsetLabel}</span>
                  )}
                </dd>
              </div>

              <div className={css.specRow}>
                <dt className={css.specLabel}>{t('Loại tour', '투어 유형')}</dt>
                <dd className={css.specValue}>
                  {tourFormatText ?? <span className={css.unsetValue}>{unsetLabel}</span>}
                </dd>
              </div>

              <div className={css.specRow}>
                <dt className={css.specLabel}>{t('Thời lượng', '소요 시간')}</dt>
                <dd className={css.specValue}>
                  {durationText ?? <span className={css.unsetValue}>{unsetLabel}</span>}
                </dd>
              </div>

              <div className={css.specRow}>
                <dt className={css.specLabel}>{t('Hình thức dịch vụ', '서비스 형태')}</dt>
                <dd className={css.specValue}>
                  {serviceDeliveryText ?? <span className={css.unsetValue}>{unsetLabel}</span>}
                </dd>
              </div>

              <div className={css.specRow}>
                <dt className={css.specLabel}>{t('Số lượng khách', '참여 인원')}</dt>
                <dd className={css.specValue}>
                  {guestRangeText ?? <span className={css.unsetValue}>{unsetLabel}</span>}
                </dd>
              </div>

              <div className={css.specRow}>
                <dt className={css.specLabel}>{t('Phong cách du lịch', '여행 스타일')}</dt>
                <dd className={css.specValue}>
                  {styleLabels.length > 0 ? (
                    <div className={css.styleTags}>
                      {styleLabels.map((label) => (
                        <span key={label} className={css.styleTag}>
                          {label}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className={css.unsetValue}>{unsetLabel}</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ================================================================
          KHU VỰC 2 — Mức độ hoàn thiện sản phẩm
          ================================================================ */}
      <section className={css.sectionDivider} aria-labelledby="overview-completeness-heading">
        <div className={css.sectionHeadingRow}>
          <div>
            <h3 id="overview-completeness-heading" className={css.sectionTitle}>
              {t('Mức độ hoàn thiện sản phẩm', '상품 완성도')}
            </h3>
            <p className={css.sectionSubtitle}>
              {t(
                'Đánh giá tự động theo dữ liệu thực tế trên từng hạng mục thiết lập.',
                '각 설정 항목의 실제 입력 데이터를 기준으로 자동 산출됩니다.'
              )}
            </p>
          </div>
        </div>

        <div className={css.progressSummaryRow}>
          <span className={css.progressPercent}>{completeness.percent}%</span>
          <div
            className={css.progressMeter}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completeness.percent}
            aria-label={t('Tiến độ hoàn thiện sản phẩm', '상품 완성도 진행률')}
          >
            <div
              className={css.progressFill}
              data-complete={completeness.percent === 100 ? 'true' : undefined}
              style={{ width: `${completeness.percent}%` }}
            />
          </div>
          <span className={css.progressFraction}>
            {t(
              `${completeness.completedCount}/${completeness.implementedCount} hạng mục khả dụng đã hoàn thiện`,
              `이용 가능 항목 중 ${completeness.completedCount}/${completeness.implementedCount}개 완료`
            )}
          </span>
        </div>

        <div className={css.completenessGrid}>
          {completeness.items.map((item) => {
            const Icon = COMPLETENESS_ICONS[item.id];
            const statusText = completenessStatusText(item.status);
            const detailText = t(item.detailVi, item.detailKo);
            const titleText = t(item.labelVi, item.labelKo);

            if (item.targetSection) {
              return (
                <button
                  key={item.id}
                  type="button"
                  className={css.checkCard}
                  onClick={() => open(item.targetSection!)}
                >
                  <span className={css.checkIconBox} aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <span className={css.checkText}>
                    <span className={css.checkTitle}>{titleText}</span>
                    <span className={css.checkDetail}>{detailText}</span>
                  </span>
                  <span className={css.statusLabel} data-status={item.status}>
                    <span className={css.statusDot} aria-hidden="true" />
                    {statusText}
                  </span>
                  <ChevronRight size={15} className={css.checkChevron} aria-hidden="true" />
                </button>
              );
            }

            return (
              <div key={item.id} className={css.checkCardStatic} aria-disabled="true">
                <span className={css.checkIconBox} aria-hidden="true">
                  <Icon size={16} />
                </span>
                <span className={css.checkText}>
                  <span className={css.checkTitle}>{titleText}</span>
                  <span className={css.checkDetail}>{detailText}</span>
                </span>
                <span className={css.statusLabel} data-status={item.status}>
                  <span className={css.statusDot} aria-hidden="true" />
                  {statusText}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          KHU VỰC 3 — Hiển thị trên website
          ================================================================ */}
      <section className={css.sectionDivider} aria-labelledby="overview-visibility-heading">
        <div className={css.sectionHeadingRow}>
          <div>
            <h3 id="overview-visibility-heading" className={css.sectionTitle}>
              {t('Hiển thị trên website', '웹사이트 노출 현황')}
            </h3>
            <p className={css.sectionSubtitle}>
              {t(
                'Phân biệt giữa vị trí đã cấu hình và điều kiện hiển thị công khai thực tế.',
                '설정된 노출 위치와 실제 고객 웹사이트 공개 가능 여부를 구분하여 표시합니다.'
              )}
            </p>
          </div>
          <button type="button" className={css.ghostActionBtn} onClick={() => open('website')}>
            <Globe size={14} />
            {t('Quản lý hiển thị', '노출 설정 관리')}
          </button>
        </div>

        <div
          className={css.visibilityNotice}
          data-ready={visibility.isPublished ? 'true' : undefined}
          role="status"
        >
          {visibility.isPublished ? (
            <CheckCircle2 size={16} className={css.visibilityNoticeIcon} aria-hidden="true" />
          ) : (
            <Compass size={16} className={css.visibilityNoticeIcon} aria-hidden="true" />
          )}
          <div>
            {visibility.isPublished ? (
              <span>
                {t(
                  `Sản phẩm đang ở trạng thái Công khai — ${visibility.liveCount}/3 vị trí đang hiển thị trên website.`,
                  `상품이 공개 상태입니다 — 웹사이트 3개 위치 중 ${visibility.liveCount}곳에 노출되고 있습니다.`
                )}
              </span>
            ) : visibility.isEligibleToPublish ? (
              <span>
                {t(
                  `Sản phẩm đã đạt điều kiện công khai và cấu hình ${visibility.configuredCount}/3 vị trí. Chưa hiển thị cho khách hàng cho tới khi bạn bấm Công khai.`,
                  `공개 필수 조건을 충족했으며 ${visibility.configuredCount}/3개 위치가 설정되었습니다. 상품을 공개 전환하면 웹사이트에 노출됩니다.`
                )}
              </span>
            ) : (
              <span>
                {t(
                  `Chưa đủ điều kiện hiển thị công khai (đã cấu hình ${visibility.configuredCount}/3 vị trí). Còn thiếu: ${visibility.missingRequirements
                    .map((item) => item.vi)
                    .join(', ')}.`,
                  `아직 공개 필수 조건이 충족되지 않았습니다 (${visibility.configuredCount}/3개 위치 설정됨). 부족한 항목: ${visibility.missingRequirements
                    .map((item) => item.ko)
                    .join(', ')}.`
                )}
              </span>
            )}
          </div>
        </div>

        <div className={css.placementGrid}>
          {visibility.placements.map((item) => {
            const Icon = PLACEMENT_ICONS[item.key];
            return (
              <div key={item.key} className={css.placementCard} data-state={item.state}>
                <div className={css.placementHeader}>
                  <span className={css.placementIcon} aria-hidden="true">
                    <Icon size={15} />
                  </span>
                  <span className={css.placementName}>{t(item.labelVi, item.labelKo)}</span>
                </div>
                <span className={`${css.statusLabel} ${css.placementStatus}`} data-state={item.state}>
                  <span className={css.statusDot} aria-hidden="true" />
                  {t(item.statusVi, item.statusKo)}
                </span>
                <p className={css.placementHint}>{t(item.hintVi, item.hintKo)}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lightbox xem ảnh kích thước đầy đủ */}
      {activeLightboxItem && lightboxIndex !== null && (
        <Modal
          title={t('Xem ảnh đầy đủ', '원본 이미지 보기')}
          description={
            t(activeLightboxItem.altVi, activeLightboxItem.altKo) ||
            primaryName ||
            t('Xem trước hình ảnh sản phẩm', '상품 이미지 미리 보기')
          }
          close={() => setLightboxIndex(null)}
        >
          <div className={css.lightboxBody}>
            <div className={css.lightboxViewport}>
              <img
                src={adminMediaUrl(activeLightboxItem.url)}
                alt={t(activeLightboxItem.altVi, activeLightboxItem.altKo) || primaryName}
                className={css.lightboxImg}
                style={
                  zoomed
                    ? { maxHeight: 'none', maxWidth: 'none', width: '160%', cursor: 'zoom-out' }
                    : { cursor: 'zoom-in' }
                }
                onClick={() => setZoomed((z) => !z)}
              />
            </div>

            <div className={css.lightboxFooter}>
              <div className="actions">
                <button type="button" onClick={() => setZoomed((z) => !z)}>
                  {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                  {zoomed ? t('Thu nhỏ', '축소') : t('Phóng to', '확대')}
                </button>
                <a
                  className={css.ghostActionBtn}
                  href={adminMediaUrl(activeLightboxItem.url)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={14} />
                  {t('Mở tab mới', '새 탭')}
                </a>
              </div>

              {media.allImages.length > 1 && (
                <div className={css.lightboxPager}>
                  <button
                    type="button"
                    aria-label={t('Ảnh trước', '이전 이미지')}
                    onClick={() => {
                      setZoomed(false);
                      setLightboxIndex((lightboxIndex - 1 + media.allImages.length) % media.allImages.length);
                    }}
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <span>
                    {lightboxIndex + 1} / {media.allImages.length}
                  </span>
                  <button
                    type="button"
                    aria-label={t('Ảnh tiếp theo', '다음 이미지')}
                    onClick={() => {
                      setZoomed(false);
                      setLightboxIndex((lightboxIndex + 1) % media.allImages.length);
                    }}
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
