import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Archive, BedDouble, Building2, Copy, Ellipsis, Eye, EyeOff, Globe, MapPin, Pencil, Plus, Search, Star,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../app/locale';
import { useSession } from '../../app/session';
import { ErrorMessage, Heading, Modal, StateView } from '../../ui/components';
import { dateTime } from '../../ui/format';
import { adminMediaUrl } from './MediaLibrary';
import { useInventory } from './drafts';
import type { InventoryItem, Publication } from './drafts';
import sharedCss from './products.module.css';
import css from './AccommodationList.module.css';

const DESTINATIONS: [string, string, string][] = [
  ['ha-noi', 'Hà Nội', '하노이'],
  ['da-nang', 'Đà Nẵng', '다낭'],
  ['sa-pa', 'Sa Pa', '사파'],
  ['ha-long', 'Hạ Long', '하롱'],
  ['ninh-binh', 'Ninh Bình', '닌빈'],
  ['hue', 'Huế', '후에'],
  ['nha-trang', 'Nha Trang', '나트랑'],
  ['da-lat', 'Đà Lạt', '달랏'],
  ['ho-chi-minh', 'Hồ Chí Minh', '호찌민'],
  ['phu-quoc', 'Phú Quốc', '푸꾸옥'],
];

const PROPERTY_TYPES: [string, string, string][] = [
  ['resort', 'Resort', '리조트'],
  ['hotel', 'Khách sạn', '호텔'],
  ['villa', 'Villa', '풀빌라'],
  ['boutique', 'Boutique', '부티크'],
  ['homestay', 'Homestay', '홈스테이'],
  ['serviced-apartment', 'Căn hộ dịch vụ', '서비스드 레지던스'],
];

const STAR_RATINGS: [string, string, string][] = [
  ['5', '5 sao', '5성급'],
  ['4', '4 sao', '4성급'],
  ['3', '3 sao', '3성급'],
  ['2', '2 sao', '2성급'],
  ['1', '1 sao', '1성급'],
];

const SORT_OPTIONS: [string, string, string][] = [
  ['recent', 'Mới cập nhật', '최근 수정순'],
  ['oldest', 'Cũ nhất', '오래된 순'],
  ['title', 'Tên A–Z', '이름순 A–Z'],
];

// Optional accommodation metadata fields ready for future Backend/Catalog API integration.
type AccommodationItem = InventoryItem & {
  propertyType?: string | null;
  starRating?: number | null;
  district?: string | null;
  areaName?: string | null;
  roomTypeCount?: number | null;
};

const BASE_PATH = '/products/accommodation';

export function AccommodationList() {
  const { t, locale } = useLocale();
  const { api } = useSession();
  const cache = useQueryClient();

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [publication, setPublication] = useState<Publication | ''>('');
  const [searchInput, setSearchInput] = useState('');
  const [q, setQ] = useState('');
  const [destination, setDestination] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [starRating, setStarRating] = useState('');
  const [sort, setSort] = useState('recent');

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<AccommodationItem | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AccommodationItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<unknown>(null);

  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenuId) return;
    const onPointerDown = (event: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenuId(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenuId]);

  const result = useInventory({
    category: 'accommodation',
    page: String(page),
    limit: String(limit),
    publication,
    q,
    destination,
    sort,
  });

  const data = result.data;
  const rawItems = (data?.items ?? []) as AccommodationItem[];

  // Apply client-side filters only when propertyType/starRating is selected;
  // items without these fields yet are excluded only when an explicit filter is chosen.
  const hasDeferredFilter = Boolean(propertyType || starRating);
  const rows = rawItems.filter(item => {
    if (propertyType && item.propertyType !== propertyType) return false;
    if (starRating && String(item.starRating ?? '') !== starRating) return false;
    return true;
  });

  const counts = data?.counts;
  const totalAll = counts
    ? counts.draft + counts.published + counts.unpublished + counts.archived
    : undefined;

  const publicationLabels: Record<Publication, string> = {
    draft: t('Nháp', '초안'),
    published: t('Công khai', '공개'),
    unpublished: t('Đã gỡ', '비공개'),
    archived: t('Lưu trữ', '보관'),
  };
  const salesLabels: Record<InventoryItem['salesStatus'], string> = {
    open: t('Mở bán', '판매 중'),
    inquiry: t('Nhận tư vấn', '상담 가능'),
    closed: t('Đóng bán', '판매 종료'),
  };
  const statuses: Publication[] = ['draft', 'published', 'unpublished', 'archived'];

  const destinationName = (slug: string) => {
    const found = DESTINATIONS.find(([id]) => id === slug);
    return found ? t(found[1], found[2]) : slug;
  };
  const propertyTypeName = (code?: string | null) => {
    if (!code) return null;
    const found = PROPERTY_TYPES.find(([id]) => id === code);
    return found ? t(found[1], found[2]) : code;
  };
  const displayName = (row: AccommodationItem) =>
    t(row.nameVi || row.nameKo || row.slug, row.nameKo || row.nameVi || row.slug);

  const renderPrice = (row: AccommodationItem) => {
    if (row.priceMode === 'quote-only') {
      return <span className={css.mutedCell}>{t('Liên hệ', '요금 문의')}</span>;
    }
    if (row.priceAmount != null && row.priceAmount > 0) {
      const currency = row.priceCurrency ?? 'KRW';
      const formatted = new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(row.priceAmount);
      const prefix = row.priceMode === 'starting' ? t('Từ ', '최저 ') : '';
      return <>
        <span className={css.priceValue}>{prefix}{formatted}</span>
        <span className={css.priceUnit}>{t('/ phòng / đêm', '/ 객실 / 1박')}</span>
      </>;
    }
    return <span className={css.mutedCell}>{t('Liên hệ', '요금 문의')}</span>;
  };

  async function togglePublish(item: AccommodationItem, action: 'publish' | 'unpublish') {
    setBusy(true);
    setActionError(null);
    setOpenMenuId(null);
    try {
      const endpoint = action === 'publish'
        ? '/catalog/products/' + item.id + '/publish'
        : '/catalog/products/' + item.id + '/unpublish';
      await api.write(endpoint, 'catalog_draft', { revision: item.revision });
      await cache.invalidateQueries({ queryKey: ['catalog-inventory'] });
      await cache.invalidateQueries({ queryKey: ['catalog-draft'] });
    } catch (cause) {
      setActionError(cause);
    } finally {
      setBusy(false);
    }
  }

  async function confirmArchive() {
    if (!archiveTarget || busy) return;
    setBusy(true);
    setActionError(null);
    try {
      await api.write('/catalog/drafts/' + archiveTarget.id + '/archive', 'catalog_draft', { revision: archiveTarget.revision });
      setArchiveTarget(null);
      await cache.invalidateQueries({ queryKey: ['catalog-inventory'] });
      await cache.invalidateQueries({ queryKey: ['catalog-draft'] });
    } catch (cause) {
      setActionError(cause);
    } finally {
      setBusy(false);
    }
  }

  const hasActiveFilter = Boolean(q || destination || propertyType || starRating || sort !== 'recent');
  const clearFilters = () => {
    setSearchInput('');
    setQ('');
    setDestination('');
    setPropertyType('');
    setStarRating('');
    setSort('recent');
    setPage(1);
  };

  const total = hasDeferredFilter ? rows.length : (data?.total ?? 0);
  const pages = Math.max(1, Math.ceil(total / limit));

  return <>
    <Heading
      title={t('Quản lý lưu trú', '숙소 관리')}
      action={
        <Link className={css.primaryCta} to={BASE_PATH + '/new'}>
          <Plus size={16} /> {t('Thêm cơ sở lưu trú', '숙소 추가')}
        </Link>
      }
    />

    <section className={css.panel} aria-label={t('Danh sách cơ sở lưu trú', '숙소 목록')}>
      <div className={css.panelHeader}>
        <h2 className={css.panelTitle}>
          <Building2 size={17} />
          <span>{t('Danh sách cơ sở lưu trú', '숙소 목록')}</span>
        </h2>
      </div>

      <div className={css.tabs} role="tablist" aria-label={t('Trạng thái xuất bản', '공개 상태')}>
        <button
          type="button"
          className={css.tab}
          aria-pressed={!publication}
          onClick={() => { setPublication(''); setPage(1); }}
        >
          <span>{t('Tất cả', '전체')}</span>
          {totalAll !== undefined && <span className={css.tabCount}>{totalAll}</span>}
        </button>
        {statuses.map(status => (
          <button
            type="button"
            key={status}
            className={css.tab}
            aria-pressed={publication === status}
            onClick={() => { setPublication(status); setPage(1); }}
          >
            <span>{publicationLabels[status]}</span>
            {counts && <span className={css.tabCount}>{counts[status]}</span>}
          </button>
        ))}
      </div>

      <div className={css.filterRow}>
        <form
          className={css.searchForm}
          onSubmit={event => {
            event.preventDefault();
            setQ(searchInput.trim());
            setPage(1);
          }}
        >
          <Search size={15} className={css.searchIcon} aria-hidden="true" />
          <input
            type="search"
            className={css.searchInput}
            value={searchInput}
            maxLength={120}
            aria-label={t('Tìm theo tên hoặc mã', '이름 또는 코드 검색')}
            placeholder={t('Tìm theo tên hoặc mã…', '숙소명 또는 코드 검색…')}
            onChange={event => {
              const value = event.target.value;
              setSearchInput(value);
              if (!value.trim() && q) { setQ(''); setPage(1); }
            }}
          />
        </form>

        <select
          className={css.filterSelect}
          aria-label={t('Điểm đến', '여행지')}
          value={destination}
          onChange={event => { setDestination(event.target.value); setPage(1); }}
        >
          <option value="">{t('Tất cả điểm đến', '전체 여행지')}</option>
          {DESTINATIONS.map(([id, vi, ko]) => (
            <option key={id} value={id}>{t(vi, ko)}</option>
          ))}
        </select>

        <select
          className={css.filterSelect}
          aria-label={t('Loại hình lưu trú', '숙소 유형')}
          value={propertyType}
          onChange={event => { setPropertyType(event.target.value); setPage(1); }}
        >
          <option value="">{t('Tất cả loại hình', '전체 숙소 유형')}</option>
          {PROPERTY_TYPES.map(([id, vi, ko]) => (
            <option key={id} value={id}>{t(vi, ko)}</option>
          ))}
        </select>

        <select
          className={css.filterSelect}
          aria-label={t('Hạng sao', '성급')}
          value={starRating}
          onChange={event => { setStarRating(event.target.value); setPage(1); }}
        >
          <option value="">{t('Tất cả hạng sao', '전체 성급')}</option>
          {STAR_RATINGS.map(([id, vi, ko]) => (
            <option key={id} value={id}>{t(vi, ko)}</option>
          ))}
        </select>

        <select
          className={css.filterSelect}
          aria-label={t('Sắp xếp', '정렬')}
          value={sort}
          onChange={event => { setSort(event.target.value); setPage(1); }}
        >
          {SORT_OPTIONS.map(([id, vi, ko]) => (
            <option key={id} value={id}>{t(vi, ko)}</option>
          ))}
        </select>

        {hasActiveFilter && (
          <button type="button" className={css.clearBtn} onClick={clearFilters}>
            {t('Xóa lọc', '초기화')}
          </button>
        )}
      </div>

      {hasDeferredFilter && rawItems.length > 0 && rows.length === 0 && (
        <div className={css.filterHint}>
          {t(
            'API Catalog hiện chưa trả về trường loại hình lưu trú và hạng sao. Xóa bộ lọc để xem toàn bộ cơ sở lưu trú hiện có.',
            '현재 카탈로그 API는 숙소 유형 및 성급 필드를 아직 반환하지 않습니다. 필터를 초기화해 전체 목록을 확인하세요.',
          )}
        </div>
      )}

      {Boolean(actionError) && <div className="pad"><ErrorMessage error={actionError} /></div>}

      {result.isPending ? (
        <StateView kind="loading" message={t('Đang tải danh sách lưu trú…', '숙소 목록을 불러오는 중…')} />
      ) : result.isError ? (
        <div className="pad">
          <ErrorMessage error={result.error} />
          <button type="button" onClick={() => void result.refetch()}>{t('Thử lại', '다시 시도')}</button>
        </div>
      ) : rows.length === 0 ? (
        <StateView
          kind="empty"
          message={t('Chưa có cơ sở lưu trú phù hợp với bộ lọc hiện tại.', '현재 조건에 맞는 숙소가 없습니다.')}
        />
      ) : (
        <div className={css.tableWrap}>
          <table className={css.table}>
            <thead>
              <tr>
                <th>{t('Cơ sở lưu trú', '숙소')}</th>
                <th>{t('Điểm đến', '여행지')}</th>
                <th>{t('Hạng phòng', '객실 유형')}</th>
                <th>{t('Giá tham khảo', '참고 요금')}</th>
                <th>{t('Công khai', '공개 상태')}</th>
                <th>{t('Kinh doanh', '판매 상태')}</th>
                <th>{t('Cập nhật', '수정일')}</th>
                <th>{t('Thao tác', '작업')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => {
                const editUrl = BASE_PATH + '/' + row.id;
                const titleText = displayName(row);
                const typeLabel = propertyTypeName(row.propertyType);
                const area = row.district || row.areaName;
                const menuOpen = openMenuId === row.id;

                return (
                  <tr key={row.id}>
                    <td>
                      <div className={css.propertyCell}>
                        <div className={css.thumbWrap}>
                          {row.coverUrl ? (
                            <img src={adminMediaUrl(row.coverUrl)} alt="" loading="lazy" />
                          ) : (
                            <Building2 size={18} aria-hidden="true" />
                          )}
                        </div>
                        <div className={css.propertyInfo}>
                          {row.editable ? (
                            <Link className={css.propertyName} to={editUrl} title={titleText}>{titleText}</Link>
                          ) : (
                            <span className={css.propertyName} title={titleText}>{titleText}</span>
                          )}
                          <div className={css.propertyMeta}>
                            <span className={css.metaTag}>
                              {typeLabel ?? t('Chưa phân loại', '유형 미지정')}
                            </span>
                            <span className={css.metaDot} aria-hidden="true">·</span>
                            {row.starRating ? (
                              <span className={css.starInline}>
                                <Star size={12} fill="currentColor" aria-hidden="true" />
                                {row.starRating}{t(' sao', '성')}
                              </span>
                            ) : (
                              <span className={css.metaTag}>{t('Chưa gắn sao', '성급 미지정')}</span>
                            )}
                            {row.productCode && <>
                              <span className={css.metaDot} aria-hidden="true">·</span>
                              <span>{row.productCode}</span>
                            </>}
                            {row.needsReview && <span className={css.reviewTag}>{t('Cần hoàn thiện', '검토 필요')}</span>}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className={css.destCell}>
                      <span className={css.destMain}>
                        <MapPin size={14} aria-hidden="true" />
                        {destinationName(row.destination)}
                      </span>
                      {area && <span className={css.destSub}>{area}</span>}
                    </td>

                    <td className={css.roomCell}>
                      {typeof row.roomTypeCount === 'number' ? (
                        <span className={css.roomCount}>
                          <BedDouble size={14} aria-hidden="true" />
                          {row.roomTypeCount} {t('hạng phòng', '개 객실')}
                        </span>
                      ) : (
                        <span className={css.mutedCell}>{t('Chưa cấu hình', '미설정')}</span>
                      )}
                    </td>

                    <td className={css.priceCell}>{renderPrice(row)}</td>

                    <td>
                      <span className={sharedCss.status} data-value={row.publication}>
                        {publicationLabels[row.publication]}
                      </span>
                    </td>

                    <td>
                      <span className={sharedCss.status} data-value={row.salesStatus}>
                        {salesLabels[row.salesStatus]}
                      </span>
                    </td>

                    <td className={css.dateCell}>{dateTime(row.updatedAt)}</td>

                    <td>
                      <div className={css.menuWrap} ref={menuOpen ? menuContainerRef : undefined}>
                        <button
                          type="button"
                          className={css.menuTrigger}
                          aria-label={t('Thao tác ', '작업 ') + titleText}
                          aria-expanded={menuOpen}
                          aria-haspopup="menu"
                          onClick={() => setOpenMenuId(menuOpen ? null : row.id)}
                        >
                          <Ellipsis size={17} />
                        </button>
                        {menuOpen && (
                          <div className={css.menuDropdown} role="menu">
                            {row.editable && (
                              <Link to={editUrl} role="menuitem" onClick={() => setOpenMenuId(null)}>
                                <Pencil size={14} /> {t('Chỉnh sửa', '수정')}
                              </Link>
                            )}
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => { setPreviewItem(row); setOpenMenuId(null); }}
                            >
                              <Eye size={14} /> {t('Xem trước', '미리보기')}
                            </button>
                            {row.publication === 'published' && (
                              <a
                                href={'/marketplace/products/' + encodeURIComponent(row.slug)}
                                target="_blank"
                                rel="noopener noreferrer"
                                role="menuitem"
                                onClick={() => setOpenMenuId(null)}
                              >
                                <Globe size={14} /> {t('Xem trên website', '웹사이트 보기')}
                              </a>
                            )}
                            {(row.publication === 'draft' || row.publication === 'unpublished') && (
                              <button
                                type="button"
                                role="menuitem"
                                disabled={busy}
                                onClick={() => void togglePublish(row, 'publish')}
                              >
                                <Globe size={14} /> {t('Công khai', '공개')}
                              </button>
                            )}
                            {row.publication === 'published' && (
                              <button
                                type="button"
                                role="menuitem"
                                disabled={busy}
                                onClick={() => void togglePublish(row, 'unpublish')}
                              >
                                <EyeOff size={14} /> {t('Gỡ công khai', '비공개 전환')}
                              </button>
                            )}
                            <button
                              type="button"
                              role="menuitem"
                              disabled
                              title={t('API nhân bản lưu trú đang chờ tích hợp', '숙소 복제 API 연동 대기 중')}
                            >
                              <Copy size={14} /> {t('Nhân bản', '복제')}
                            </button>
                            {row.editable && row.publication === 'draft' && (
                              <button
                                type="button"
                                role="menuitem"
                                className={css.menuDanger}
                                disabled={busy}
                                onClick={() => { setArchiveTarget(row); setOpenMenuId(null); setActionError(null); }}
                              >
                                <Archive size={14} /> {t('Lưu trữ', '보관')}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className={css.footerBar}>
        <span>
          {total ? Math.min((page - 1) * limit + 1, total) : 0}–{Math.min(page * limit, total)} / {total}
        </span>
        <div className={css.footerControls}>
          <label>
            {t('Mỗi trang', '페이지당')}{' '}
            <select value={limit} onChange={event => { setLimit(Number(event.target.value)); setPage(1); }}>
              {[10, 20, 50, 100].map(size => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            {t('Trang trước', '이전')}
          </button>
          <span>{page} / {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            {t('Trang sau', '다음')}
          </button>
        </div>
      </div>
    </section>

    {previewItem && (
      <Modal
        title={displayName(previewItem)}
        description={t('Xem nhanh thông tin cơ sở lưu trú trong Catalog', '카탈로그에 저장된 숙소 정보 미리보기')}
        close={() => setPreviewItem(null)}
      >
        {previewItem.coverUrl && (
          <img className={css.previewMedia} src={adminMediaUrl(previewItem.coverUrl)} alt="" />
        )}
        <div className={css.previewMeta}>
          <span className={sharedCss.status} data-value={previewItem.publication}>
            {publicationLabels[previewItem.publication]}
          </span>
          <span className={sharedCss.status} data-value={previewItem.salesStatus}>
            {salesLabels[previewItem.salesStatus]}
          </span>
          <span className={sharedCss.status}>{destinationName(previewItem.destination)}</span>
        </div>
        <p>{t(previewItem.summaryVi || t('Chưa có mô tả ngắn.', '짧은 설명이 없습니다.'), previewItem.summaryKo || previewItem.summaryVi || t('Chưa có mô tả ngắn.', '짧은 설명이 없습니다.'))}</p>
        {previewItem.overviewVi && <p>{t(previewItem.overviewVi, previewItem.overviewKo || previewItem.overviewVi)}</p>}
      </Modal>
    )}

    {archiveTarget && (
      <Modal
        title={t('Lưu trữ cơ sở lưu trú', '숙소 보관')}
        description={displayName(archiveTarget)}
        close={() => { if (!busy) setArchiveTarget(null); }}
      >
        <p>
          {t(
            'Hồ sơ nháp này sẽ được chuyển sang trạng thái Lưu trữ và không còn xuất hiện trong danh sách nháp.',
            '이 초안은 보관 상태로 전환되며 초안 목록에서 제외됩니다.',
          )}
        </p>
        <div className={sharedCss.dialogActions}>
          <button type="button" disabled={busy} onClick={() => setArchiveTarget(null)}>
            {t('Hủy', '취소')}
          </button>
          <button type="button" className="primary" disabled={busy} onClick={() => void confirmArchive()}>
            {t('Xác nhận lưu trữ', '보관 확인')}
          </button>
        </div>
      </Modal>
    )}
  </>;
}
