import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import {
  ActivityDiningIcon,
  ActivityHotelIcon,
  ActivityVehicleIcon,
  resolveActivityIcon,
} from '../../../components/common/SignatureIcons';
import { categorySectionCopy, localized } from './private-tour/privateTourPresentation';
import {
  clampDayIndex,
  extractDaySubtitle,
  formatDayBadge,
  formatMealParts,
  getItineraryViewerMode,
  normalizeItineraryDays,
} from './itineraryViewerModel';
import './SignatureItineraryViewer.css';

export default function SignatureItineraryViewer({
  product,
  locale = 'ko',
  selection = {},
  heading,
}) {
  const days = useMemo(() => normalizeItineraryDays(product, selection), [product, selection]);
  const mode = useMemo(() => getItineraryViewerMode(product, days), [product, days]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lowResHero, setLowResHero] = useState(false);

  const scrollBodyRef = useRef(null);
  const dayListRef = useRef(null);
  const tabRefs = useRef([]);

  const safeIndex = clampDayIndex(activeIndex, days.length);
  const currentDay = days[safeIndex] ?? days[0] ?? null;

  // Reset active day when switching products
  useEffect(() => {
    setActiveIndex(0);
    setLowResHero(false);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [product?.id]);

  // Reset internal scroll container to top whenever day changes (never alters window.scrollY)
  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [safeIndex]);

  // Keep active day button visible inside sidebar/horizontal strip without shifting main page scroll
  useEffect(() => {
    if (!mode.showDayNavigation) return;
    const listEl = dayListRef.current;
    const activeBtn = tabRefs.current[safeIndex];
    if (!listEl || !activeBtn) return;

    if (listEl.scrollWidth > listEl.clientWidth + 2) {
      const targetLeft = activeBtn.offsetLeft - (listEl.clientWidth - activeBtn.offsetWidth) / 2;
      listEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    } else if (listEl.scrollHeight > listEl.clientHeight + 2) {
      const targetTop = activeBtn.offsetTop - (listEl.clientHeight - activeBtn.offsetHeight) / 2;
      listEl.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    }
  }, [safeIndex, mode.showDayNavigation]);

  const selectDay = useCallback(
    (nextIndex) => {
      const clamped = clampDayIndex(nextIndex, days.length);
      if (clamped === safeIndex) {
        if (scrollBodyRef.current) scrollBodyRef.current.scrollTop = 0;
        return;
      }
      setLowResHero(false);
      setActiveIndex(clamped);
    },
    [days.length, safeIndex],
  );

  const handleTabListKeyDown = useCallback(
    (event) => {
      if (!mode.showDayNavigation) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        const next = clampDayIndex(safeIndex + 1, days.length);
        selectDay(next);
        tabRefs.current[next]?.focus({ preventScroll: true });
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const prev = clampDayIndex(safeIndex - 1, days.length);
        selectDay(prev);
        tabRefs.current[prev]?.focus({ preventScroll: true });
      } else if (event.key === 'Home') {
        event.preventDefault();
        selectDay(0);
        tabRefs.current[0]?.focus({ preventScroll: true });
      } else if (event.key === 'End') {
        event.preventDefault();
        const last = days.length - 1;
        selectDay(last);
        tabRefs.current[last]?.focus({ preventScroll: true });
      }
    },
    [mode.showDayNavigation, safeIndex, days.length, selectDay],
  );

  const defaultHeading =
    categorySectionCopy[product?.categoryId]?.itinerary ??
    { ko: '일차별 상세 일정', vi: 'Lịch trình chi tiết' };
  const sectionTitle = heading
    ? (typeof heading === 'string' ? heading : localized(heading, locale))
    : localized(defaultHeading, locale);

  if (!days.length || !currentDay) {
    return (
      <div className="siv-root">
        <div className="siv-section-head">
          <h2 className="siv-section-title">{sectionTitle}</h2>
        </div>
        <p className="siv-empty-copy">
          {locale === 'ko'
            ? '상세 일정은 상담 시 안내해 드립니다.'
            : 'Chi tiết lịch trình sẽ được trao đổi khi tư vấn.'}
        </p>
      </div>
    );
  }

  const dayNumber = currentDay.day ?? safeIndex + 1;
  const dayTitle = localized(currentDay.title, locale);
  const dayOverview = localized(currentDay.overview, locale);
  const heroImageUrl =
    currentDay.image?.url ||
    (typeof currentDay.images?.[0] === 'string' ? currentDay.images[0] : currentDay.images?.[0]?.url) ||
    null;
  const heroImageAlt = currentDay.image?.alt ? localized(currentDay.image.alt, locale) : dayTitle;
  const extraImages = (currentDay.images ?? []).slice(heroImageUrl && !currentDay.image?.url ? 1 : 0);

  const mealParts = formatMealParts(currentDay.meals, locale);
  const accommodationText = localized(currentDay.accommodation, locale);
  const transportText = localized(currentDay.transport, locale);
  const hasServices = Boolean(accommodationText || mealParts.length > 0 || transportText);
  const activityCount = currentDay.activities?.length ?? 0;

  const prevDay = safeIndex > 0 ? days[safeIndex - 1] : null;
  const nextDay = safeIndex < days.length - 1 ? days[safeIndex + 1] : null;
  const panelId = `siv-panel-${product?.id ?? 'tour'}`;

  return (
    <div className="siv-root" data-mode={mode.showDayNavigation ? 'multi-day' : 'single-day'}>
      <div className="siv-section-head">
        <div className="siv-section-head-copy">
          <span className="siv-section-kicker" aria-hidden="true">
            <span className="siv-kicker-rule" />
            <span>{locale === 'ko' ? 'SIGNATURE ITINERARY' : 'HÀNH TRÌNH CHI TIẾT'}</span>
          </span>
          <h2 className="siv-section-title">{sectionTitle}</h2>
          {mode.isFlexibleTour && (
            <p className="siv-flex-note">
              {locale === 'ko'
                ? '요청에 따라 유동적으로 조정 가능한 맞춤 여정입니다.'
                : 'Lịch trình linh hoạt, có thể tùy chỉnh theo nhu cầu thực tế của đoàn.'}
            </p>
          )}
        </div>
        {mode.showDayNavigation && (
          <div className="siv-section-meta" aria-hidden="true">
            <span>
              {locale === 'ko' ? `총 ${days.length}일 여정` : `${days.length} ngày hành trình`}
            </span>
          </div>
        )}
      </div>

      <div className={`siv-frame${mode.showDayNavigation ? ' siv-frame--split' : ' siv-frame--single'}`}>
        {/* Left Column (Desktop 18%) / Sticky Horizontal Swipe Bar (Tablet & Mobile) */}
        {mode.showDayNavigation && (
          <aside className="siv-sidebar" aria-label={locale === 'ko' ? '여정 일차 선택' : 'Chọn ngày lịch trình'}>
            <div className="siv-sidebar-head">
              <span className="siv-sidebar-label">
                {locale === 'ko' ? '일차 선택' : 'Danh sách ngày'}
              </span>
              <span className="siv-sidebar-count">
                {String(safeIndex + 1).padStart(2, '0')}/{String(days.length).padStart(2, '0')}
              </span>
            </div>

            <div
              ref={dayListRef}
              className="siv-day-list"
              role="tablist"
              aria-label={locale === 'ko' ? '여정 일차 선택' : 'Chọn ngày lịch trình'}
              onKeyDown={handleTabListKeyDown}
            >
              {days.map((entry, idx) => {
                const isActive = idx === safeIndex;
                const badge = formatDayBadge(entry.day ?? idx + 1, locale);
                const subtitle = extractDaySubtitle(entry, locale);
                const num = String(entry.day ?? idx + 1).padStart(2, '0');
                return (
                  <button
                    key={entry.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`siv-tab-${entry.id}`}
                    aria-selected={isActive}
                    aria-controls={panelId}
                    tabIndex={isActive ? 0 : -1}
                    className={`siv-day-btn${isActive ? ' is-active' : ''}`}
                    onClick={() => selectDay(idx)}
                  >
                    <span className="siv-day-btn-top">
                      <span className="siv-day-num">{num}</span>
                      <span className="siv-day-badge">{badge}</span>
                    </span>
                    {subtitle && <span className="siv-day-sub">{subtitle}</span>}
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Right Column (Desktop 82%) / Full Width (Single-Day & Mobile) */}
        <div
          id={panelId}
          className="siv-main"
          role={mode.showDayNavigation ? 'tabpanel' : undefined}
          aria-labelledby={mode.showDayNavigation ? `siv-tab-${currentDay.id}` : undefined}
        >
          {/* Fixed Day Header */}
          <header className="siv-day-header">
            <div className="siv-day-header-meta">
              {mode.showDayNavigation && (
                <span className="siv-day-pill">
                  {formatDayBadge(dayNumber, locale)}
                  <span className="siv-day-pill-sep" aria-hidden="true">·</span>
                  <span className="siv-day-pill-total">
                    {String(safeIndex + 1).padStart(2, '0')} / {String(days.length).padStart(2, '0')}
                  </span>
                </span>
              )}
              {currentDay.location && (
                <span className="siv-day-location">
                  <MapPin size={13} aria-hidden="true" />
                  <span>{currentDay.location}</span>
                </span>
              )}
              {activityCount > 0 && (
                <span className="siv-day-act-count">
                  {locale === 'ko' ? `${activityCount}개 일정` : `${activityCount} hoạt động`}
                </span>
              )}
            </div>

            {dayTitle && <h3 className="siv-day-title">{dayTitle}</h3>}
            {dayOverview && <p className="siv-day-overview">{dayOverview}</p>}
          </header>

          {/* Internal Scrollable Timeline Body (native scroll chaining — zero wheel trap) */}
          <div className="siv-body" ref={scrollBodyRef} tabIndex={0} aria-label={dayTitle || sectionTitle}>
            <div className="siv-body-inner" key={currentDay.id}>
              {heroImageUrl && (
                <figure className="siv-hero-figure">
                  <img
                    src={heroImageUrl}
                    alt={heroImageAlt || ''}
                    loading="lazy"
                    decoding="async"
                    className="siv-hero-img"
                    data-lowres={lowResHero ? 'true' : undefined}
                    onLoad={(e) => {
                      const el = e.currentTarget;
                      if (el.naturalWidth > 0 && (el.naturalWidth < 260 || el.naturalHeight < 160)) {
                        setLowResHero(true);
                      }
                    }}
                  />
                </figure>
              )}

              {extraImages.length > 0 && (
                <div className="siv-extra-gallery">
                  {extraImages.map((img, idx) => {
                    const url = typeof img === 'string' ? img : img?.url;
                    if (!url) return null;
                    return (
                      <img
                        key={`${url}-${idx}`}
                        src={url}
                        alt={dayTitle}
                        loading="lazy"
                        decoding="async"
                      />
                    );
                  })}
                </div>
              )}

              {activityCount > 0 && (
                <ol className="siv-timeline">
                  {currentDay.activities.map((act) => {
                    const ActIcon = resolveActivityIcon(act);
                    const actTitle = localized(act.text, locale);
                    const actDesc = localized(act.description, locale);
                    const actImgUrl = typeof act.image === 'string' ? act.image : act.image?.url;
                    const actImgAlt =
                      (act.image && (locale === 'ko' ? act.image.altKo : act.image.altVi)) ||
                      actTitle ||
                      dayTitle;
                    const hasPhoto = Boolean(actImgUrl);

                    return (
                      <li className={`siv-act${hasPhoto ? ' siv-act--with-photo' : ''}`} key={act.id}>
                        <span className="siv-act-node" aria-hidden="true">
                          <ActIcon size={21} />
                        </span>

                        <div className="siv-act-grid">
                          <div className="siv-act-copy">
                            {(act.time || act.location) && (
                              <div className="siv-act-meta">
                                {act.time && (
                                  <span className="siv-act-time">
                                    <Clock size={12} aria-hidden="true" />
                                    <span>{act.time}</span>
                                  </span>
                                )}
                                {act.location && (
                                  <span className="siv-act-loc">
                                    <MapPin size={12} aria-hidden="true" />
                                    <span>{act.location}</span>
                                  </span>
                                )}
                              </div>
                            )}
                            {actTitle && <h4 className="siv-act-title">{actTitle}</h4>}
                            {actDesc && <p className="siv-act-desc">{actDesc}</p>}
                          </div>

                          {hasPhoto && (
                            <figure className="siv-act-media">
                              <img
                                src={actImgUrl}
                                alt={actImgAlt}
                                loading="lazy"
                                decoding="async"
                                className="siv-act-photo"
                              />
                            </figure>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {hasServices && (
                <div className="siv-services">
                  {accommodationText && (
                    <div className="siv-service-item">
                      <ActivityHotelIcon size={24} />
                      <div>
                        <strong>{locale === 'ko' ? '숙박' : 'Lưu trú'}</strong>
                        <span>{accommodationText}</span>
                      </div>
                    </div>
                  )}
                  {mealParts.length > 0 && (
                    <div className="siv-service-item">
                      <ActivityDiningIcon size={24} />
                      <div>
                        <strong>{locale === 'ko' ? '식사' : 'Bữa ăn'}</strong>
                        <span>{mealParts.join(' · ')}</span>
                      </div>
                    </div>
                  )}
                  {transportText && (
                    <div className="siv-service-item">
                      <ActivityVehicleIcon size={24} />
                      <div>
                        <strong>{locale === 'ko' ? '이동' : 'Phương tiện'}</strong>
                        <span>{transportText}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Fixed Bottom Prev / Next Day Navigation Bar (Multi-day tours only) */}
          {mode.showDayNavigation && (
            <footer className="siv-footer" aria-label={locale === 'ko' ? '일차 이동' : 'Điều hướng ngày'}>
              <button
                type="button"
                className="siv-nav-btn siv-nav-btn--prev"
                disabled={!prevDay}
                onClick={() => selectDay(safeIndex - 1)}
              >
                <ChevronLeft size={16} aria-hidden="true" />
                <span>{locale === 'ko' ? '이전 일차' : 'Ngày trước'}</span>
              </button>

              <div className="siv-footer-status" aria-live="polite">
                <span className="siv-footer-counter">
                  {formatDayBadge(dayNumber, locale)} / {String(days.length).padStart(2, '0')}
                </span>
                <span className="siv-footer-dots" aria-hidden="true">
                  {days.map((entry, idx) => (
                    <span
                      key={entry.id}
                      className={`siv-footer-dot${idx === safeIndex ? ' is-active' : ''}`}
                    />
                  ))}
                </span>
              </div>

              <button
                type="button"
                className="siv-nav-btn siv-nav-btn--next"
                disabled={!nextDay}
                onClick={() => selectDay(safeIndex + 1)}
              >
                <span>{locale === 'ko' ? '다음 일차' : 'Ngày tiếp theo'}</span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}
