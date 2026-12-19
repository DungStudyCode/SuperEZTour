import {formatClock} from '../../../../../../packages/ui/clock';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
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
  const [indicatorStyle, setIndicatorStyle] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const scrollBodyRef = useRef(null);
  const dayListRef = useRef(null);
  const tabRefs = useRef([]);

  const safeIndex = clampDayIndex(activeIndex, days.length);
  const currentDay = days[safeIndex] ?? days[0] ?? null;

  // Reset active day & internal scroll when navigating to a different product
  useEffect(() => {
    setActiveIndex(0);
    setLowResHero(false);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [product?.id]);

  // Reset internal timeline scroll to top on day switch (never alters window.scrollY)
  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [safeIndex]);

  // Measure sliding Navy + Champagne active indicator inside day list (Desktop vertical & Mobile horizontal)
  const measureIndicator = useCallback(() => {
    if (!mode.showDayNavigation) return;
    const listEl = dayListRef.current;
    const activeBtn = tabRefs.current[safeIndex];
    if (!listEl || !activeBtn) return;

    setIndicatorStyle({
      x: activeBtn.offsetLeft,
      y: activeBtn.offsetTop,
      width: activeBtn.offsetWidth,
      height: activeBtn.offsetHeight,
      ready: true,
    });
  }, [mode.showDayNavigation, safeIndex]);

  useLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator, locale, days.length]);

  useEffect(() => {
    if (!mode.showDayNavigation) return undefined;
    const listEl = dayListRef.current;
    if (!listEl) return undefined;

    const onResize = () => measureIndicator();
    window.addEventListener('resize', onResize);

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize);
      ro.observe(listEl);
      tabRefs.current.forEach((btn) => {
        if (btn) ro.observe(btn);
      });
    }

    return () => {
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
    };
  }, [mode.showDayNavigation, measureIndicator, days.length]);

  // Keep active day visible in sidebar or horizontal swipe strip without shifting main page scroll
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

  // Internal scroll-driven activity reveal (scoped strictly to .siv-body, reduced-motion safe)
  useEffect(() => {
    const scroller = scrollBodyRef.current;
    if (!scroller) return undefined;

    const items = Array.from(scroller.querySelectorAll('.siv-act'));
    if (!items.length) return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isInternalScroll = getComputedStyle(scroller).overflowY === 'auto';

    if (reducedMotion || !isInternalScroll || typeof IntersectionObserver === 'undefined') {
      items.forEach((el) => el.classList.add('is-revealed'));
      return undefined;
    }

    // Immediately reveal items currently inside the viewport of .siv-body; observe lower items on internal scroll
    const rootRect = scroller.getBoundingClientRect();
    const pending = [];
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < rootRect.bottom + 24) {
        el.classList.add('is-revealed');
      } else {
        el.classList.remove('is-revealed');
        pending.push(el);
      }
    });

    if (!pending.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { root: scroller, rootMargin: '0px 0px 28px 0px', threshold: 0.05 },
    );

    pending.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [safeIndex, currentDay?.id, locale]);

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
    { ko: '일차별 일정', vi: 'Lịch trình chi tiết' };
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
  const progressPercent = days.length > 0 ? ((safeIndex + 1) / days.length) * 100 : 100;
  const panelId = `siv-panel-${product?.id ?? 'tour'}`;

  return (
    <div className="siv-root" data-version="v2" data-mode={mode.showDayNavigation ? 'multi-day' : 'single-day'}>
      <div className="siv-section-head">
        <h2 className="siv-section-title">{sectionTitle}</h2>
        {mode.isFlexibleTour && (
          <p className="siv-flex-note">
            {locale === 'ko'
              ? '요청에 따라 유동적으로 조정 가능한 맞춤 여정입니다.'
              : 'Lịch trình linh hoạt, có thể tùy chỉnh theo nhu cầu thực tế của đoàn.'}
          </p>
        )}
      </div>

      <div className={`siv-frame${mode.showDayNavigation ? ' siv-frame--split' : ' siv-frame--single'}`}>
        {/* Left Column (Desktop Fixed Day Navigation) / Horizontal Swipe Strip (Tablet & Mobile) */}
        {mode.showDayNavigation && (
          <aside className="siv-sidebar" aria-label={locale === 'ko' ? '여정 일차 선택' : 'Chọn ngày lịch trình'}>
            <div
              ref={dayListRef}
              className="siv-day-list"
              role="tablist"
              aria-label={locale === 'ko' ? '여정 일차 선택' : 'Chọn ngày lịch trình'}
              onKeyDown={handleTabListKeyDown}
            >
              {/* Animated Active Indicator (glides smoothly on day change) */}
              <span
                className={`siv-active-indicator${indicatorStyle.ready ? ' is-ready' : ''}`}
                style={{
                  transform: `translate3d(${indicatorStyle.x}px, ${indicatorStyle.y}px, 0)`,
                  width: `${indicatorStyle.width}px`,
                  height: `${indicatorStyle.height}px`,
                }}
                aria-hidden="true"
              />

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
                      {locale === 'vi' ? (
                        <>
                          <span className="siv-day-badge">Ngày</span>
                          <span className="siv-day-num">{num}</span>
                        </>
                      ) : (
                        <>
                          <span className="siv-day-num">{num}</span>
                          <span className="siv-day-badge">일차</span>
                        </>
                      )}
                    </span>
                    {subtitle && <span className="siv-day-sub">{subtitle}</span>}
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Right Column (Editorial Day Header + Internal Scroll Timeline + Fixed Bottom Navigation) */}
        <div
          id={panelId}
          className="siv-main"
          role={mode.showDayNavigation ? 'tabpanel' : undefined}
          aria-labelledby={mode.showDayNavigation ? `siv-tab-${currentDay.id}` : undefined}
        >
          {/* Fixed Editorial Day Header */}
          <header className="siv-day-header">
            <div className="siv-day-header-meta">
              {mode.showDayNavigation && (
                <span className="siv-day-kicker">{formatDayBadge(dayNumber, locale)}</span>
              )}
              {currentDay.location && (
                <>
                  {mode.showDayNavigation && <span className="siv-meta-dot" aria-hidden="true">·</span>}
                  <span className="siv-day-location">
                    <MapPin size={13} aria-hidden="true" />
                    <span>{currentDay.location}</span>
                  </span>
                </>
              )}
              {activityCount > 0 && (
                <>
                  {(mode.showDayNavigation || currentDay.location) && (
                    <span className="siv-meta-dot" aria-hidden="true">·</span>
                  )}
                  <span className="siv-day-act-count">
                    {locale === 'ko' ? `${activityCount}개 일정` : `${activityCount} hoạt động`}
                  </span>
                </>
              )}
            </div>

            {dayTitle && <h3 className="siv-day-title">{dayTitle}</h3>}
            {dayOverview && <p className="siv-day-overview">{dayOverview}</p>}
          </header>

          {/* Internal Scrollable Editorial Timeline (native scroll chaining — zero wheel trap) */}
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
                      <li
                        className={`siv-act is-revealed${hasPhoto ? ' siv-act--with-photo' : ''}`}
                        key={act.id}
                      >
                        <span className="siv-act-node" aria-hidden="true">
                          <ActIcon size={20} />
                        </span>

                        <div className="siv-act-grid">
                          <div className="siv-act-copy">
                            {(act.time || act.location) && (
                              <div className="siv-act-meta">
                                {act.time && <span className="siv-act-time">{formatClock(act.time)}</span>}
                                {act.location && (
                                  <>
                                    {act.time && <span className="siv-meta-dot" aria-hidden="true">·</span>}
                                    <span className="siv-act-loc">
                                      <MapPin size={12} aria-hidden="true" />
                                      <span>{act.location}</span>
                                    </span>
                                  </>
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
                      <ActivityHotelIcon size={22} />
                      <div>
                        <strong>{locale === 'ko' ? '숙박' : 'Lưu trú'}</strong>
                        <span>{accommodationText}</span>
                      </div>
                    </div>
                  )}
                  {mealParts.length > 0 && (
                    <div className="siv-service-item">
                      <ActivityDiningIcon size={22} />
                      <div>
                        <strong>{locale === 'ko' ? '식사' : 'Bữa ăn'}</strong>
                        <span>{mealParts.join(' · ')}</span>
                      </div>
                    </div>
                  )}
                  {transportText && (
                    <div className="siv-service-item">
                      <ActivityVehicleIcon size={22} />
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

          {/* Fixed Bottom Navigation & Journey Progress (Multi-day tours only) */}
          {mode.showDayNavigation && (
            <footer className="siv-footer" aria-label={locale === 'ko' ? '일차 이동' : 'Điều hướng ngày'}>
              <button
                type="button"
                className="siv-nav-btn siv-nav-btn--prev"
                disabled={!prevDay}
                onClick={() => selectDay(safeIndex - 1)}
              >
                <ChevronLeft size={16} className="siv-nav-arrow" aria-hidden="true" />
                <span>{locale === 'ko' ? '이전 일차' : 'Ngày trước'}</span>
              </button>

              <div className="siv-footer-progress" aria-live="polite">
                <span className="siv-footer-counter">
                  {locale === 'ko'
                    ? `${dayNumber}일차 / ${days.length}일`
                    : `${formatDayBadge(dayNumber, locale)} / ${String(days.length).padStart(2, '0')}`}
                </span>
                <span className="siv-progress-track" aria-hidden="true">
                  <span
                    className="siv-progress-fill"
                    style={{ width: `${progressPercent}%` }}
                  />
                </span>
              </div>

              <button
                type="button"
                className="siv-nav-btn siv-nav-btn--next"
                disabled={!nextDay}
                onClick={() => selectDay(safeIndex + 1)}
              >
                <span>{locale === 'ko' ? '다음 일차' : 'Ngày tiếp theo'}</span>
                <ChevronRight size={16} className="siv-nav-arrow" aria-hidden="true" />
              </button>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}
