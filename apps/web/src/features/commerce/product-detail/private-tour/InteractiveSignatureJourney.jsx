import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import {
  ActivityDiningIcon,
  ActivityHotelIcon,
  ActivityVehicleIcon,
  resolveActivityIcon,
} from '../../../../components/common/SignatureIcons';
import { contentOf, localized, selectedPackage } from './privateTourPresentation';
import './InteractiveSignatureJourney.css';

gsap.registerPlugin(ScrollTrigger);

function extractStepDestination(entry) {
  if (entry.location && entry.location.trim()) return entry.location.trim();
  for (const act of entry.activities ?? []) {
    const loc = act?.location?.trim();
    if (loc) {
      const concise = loc.split(/[–—\-|,]/)[0]?.trim() || loc;
      if (concise.length <= 22) return concise;
    }
  }
  return '';
}

function normalizeItineraryDays(product, selection) {
  const adminDays = Array.isArray(product.itinerary) && product.itinerary.length > 0
    ? product.itinerary.map((day, idx) => ({
        id: day.id ?? `day-${idx + 1}`,
        day: day.dayNumber ?? idx + 1,
        title: { ko: day.titleKo || day.titleVi || '', vi: day.titleVi || day.titleKo || '' },
        overview: { ko: day.overviewKo || '', vi: day.overviewVi || '' },
        location: day.location || '',
        meals: day.meals,
        accommodation: { ko: day.accommodationKo || '', vi: day.accommodationVi || '' },
        transport: { ko: day.transportKo || '', vi: day.transportVi || '' },
        image: day.image?.url ? day.image : null,
        images: Array.isArray(day.images) ? day.images : [],
        activities: (day.activities ?? []).map((act, aIdx) => ({
          id: act.id ?? `act-${idx}-${aIdx}`,
          time: act.startTime ? (act.endTime ? `${act.startTime}–${act.endTime}` : act.startTime) : '',
          location: act.location || '',
          text: { ko: act.titleKo || act.titleVi || '', vi: act.titleVi || act.titleKo || '' },
          description: { ko: act.descriptionKo || '', vi: act.descriptionVi || '' },
          image: act.image || (act.imageUrl ? { url: act.imageUrl } : null),
        })),
      }))
    : [];

  if (adminDays.length > 0) return adminDays;

  const pkgDays = selectedPackage(product, selection)?.itinerary ?? product.privateTour?.itinerary ?? [];
  if (pkgDays.length > 0) {
    return pkgDays.map((day, idx) => ({
      id: day.id ?? `pkg-day-${idx + 1}`,
      day: day.day ?? idx + 1,
      title: day.title ?? { ko: '', vi: '' },
      overview: day.overview ?? { ko: '', vi: '' },
      location: day.location || '',
      meals: day.meals,
      accommodation: day.accommodation ?? { ko: '', vi: '' },
      transport: day.transport ?? { ko: '', vi: '' },
      image: day.image ? (typeof day.image === 'string' ? { url: day.image } : day.image) : null,
      images: Array.isArray(day.images) ? day.images : [],
      activities: (day.activities ?? []).map((act, aIdx) => ({
        id: act.id ?? `pkg-act-${idx}-${aIdx}`,
        time: act.time || '',
        location: act.location || '',
        text: typeof act === 'string' ? { ko: act, vi: act } : (act.text ?? act.title ?? { ko: '', vi: '' }),
        description: act.description ?? { ko: '', vi: '' },
        image: act.image || null,
      })),
    }));
  }

  return contentOf(product, 'section').map((sec, idx) => ({
    id: sec.id,
    day: idx + 1,
    title: sec.heading,
    overview: { ko: '', vi: '' },
    location: '',
    meals: null,
    accommodation: { ko: '', vi: '' },
    transport: { ko: '', vi: '' },
    image: null,
    images: [],
    activities: [{ id: `${sec.id}-body`, time: '', location: '', text: sec.body, description: { ko: '', vi: '' }, image: null }],
  }));
}

export default function InteractiveSignatureJourney({ product, locale, selection }) {
  const days = useMemo(() => normalizeItineraryDays(product, selection), [product, selection]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [routeMetrics, setRouteMetrics] = useState({ startX: 0, totalW: 0, progressW: 0, ready: false });
  const [lowResHero, setLowResHero] = useState(false);

  const rootRef = useRef(null);
  const contentRef = useRef(null);
  const timelineRef = useRef(null);
  const navTrackRef = useRef(null);
  const tabRefs = useRef([]);

  const isDayTour = ['day', 'half-day'].includes(product.serviceFormat) || product.privateTour?.kind === 'daily';
  const isFlexibleTour = product.serviceFormat === 'flexible';
  const showDayNav = !isDayTour && days.length > 1;

  const safeIndex = Math.min(activeIndex, Math.max(0, days.length - 1));
  const currentDay = days[safeIndex] ?? days[0];

  const selectDay = (nextIdx) => {
    const clamped = Math.min(Math.max(nextIdx, 0), days.length - 1);
    if (clamped === safeIndex) return;
    setDirection(clamped > safeIndex ? 1 : -1);
    setLowResHero(false);
    setActiveIndex(clamped);
  };

  // Measure horizontal route track & orange progress line from first node center to active node center
  useLayoutEffect(() => {
    if (!showDayNav) return;
    const measure = () => {
      const track = navTrackRef.current;
      const firstTab = tabRefs.current[0];
      const lastTab = tabRefs.current[days.length - 1];
      const activeTab = tabRefs.current[safeIndex];
      if (!track || !firstTab || !lastTab || !activeTab) return;
      const startX = firstTab.offsetLeft + firstTab.offsetWidth / 2;
      const endX = lastTab.offsetLeft + lastTab.offsetWidth / 2;
      const activeX = activeTab.offsetLeft + activeTab.offsetWidth / 2;
      setRouteMetrics({
        startX: Math.round(startX),
        totalW: Math.max(0, Math.round(endX - startX)),
        progressW: Math.max(0, Math.round(activeX - startX)),
        ready: true,
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [safeIndex, showDayNav, locale, days.length]);

  // Keep active step visible in horizontal swipe track without touching vertical page scroll
  useEffect(() => {
    if (!showDayNav) return;
    const track = navTrackRef.current;
    const activeTab = tabRefs.current[safeIndex];
    if (!track || !activeTab) return;
    if (track.scrollWidth > track.clientWidth + 2) {
      const targetLeft = activeTab.offsetLeft - (track.clientWidth - activeTab.offsetWidth) / 2;
      track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [safeIndex, showDayNav]);

  // Section entrance GSAP animations (Heading mask reveal + Route drawing + Step nodes stagger)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.isj-heading', {
        yPercent: 100,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });
      if (root.querySelector('.isj-route-svg')) {
        gsap.from('.isj-route-svg', {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.isj-steps-nav', start: 'top 90%', once: true },
        });
      }
      if (root.querySelector('.isj-step-btn')) {
        gsap.from('.isj-step-btn', {
          scale: 0.82,
          y: 10,
          opacity: 0,
          duration: 0.45,
          stagger: 0.065,
          ease: 'back.out(1.4)',
          scrollTrigger: { trigger: '.isj-steps-nav', start: 'top 90%', once: true },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [days.length]);

  // Active node spring transition on day switch
  useEffect(() => {
    if (!showDayNav) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const activeTab = tabRefs.current[safeIndex];
    const node = activeTab?.querySelector('.isj-step-node');
    if (!node) return undefined;
    const tween = gsap.fromTo(
      node,
      { scale: 0.88 },
      { scale: 1, duration: 0.36, ease: 'back.out(2.2)' },
    );
    return () => tween.kill();
  }, [safeIndex, showDayNav]);

  // Directional day switch + Cinematic image mask + SVG timeline drawing + semantic icon motion + ScrollTrigger progress
  useEffect(() => {
    const stage = contentRef.current;
    if (!stage) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      // Directional content reveal
      gsap.fromTo(
        '.isj-day-head',
        { x: direction * 20, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.42, ease: 'power3.out' },
      );

      // Cinematic image mask reveal + subtle scroll parallax
      const heroWrap = stage.querySelector('.isj-hero-frame');
      if (heroWrap) {
        const startClip = direction >= 0 ? 'inset(0% 100% 0% 0% round 14px)' : 'inset(0% 0% 0% 100% round 14px)';
        gsap.fromTo(
          heroWrap,
          { clipPath: startClip, opacity: 0.7 },
          { clipPath: 'inset(0% 0% 0% 0% round 14px)', opacity: 1, duration: 0.58, ease: 'power3.out', clearProps: 'clipPath' },
        );
        const heroImg = heroWrap.querySelector('.isj-hero-img');
        if (heroImg) {
          gsap.fromTo(
            heroImg,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: 'none',
              scrollTrigger: { trigger: heroWrap, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
            },
          );
        }
      }

      // SVG / Rail timeline drawing + ScrollTrigger progress
      const railFill = stage.querySelector('.isj-rail-progress');
      if (railFill && timelineRef.current) {
        gsap.fromTo(
          railFill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: timelineRef.current,
              start: 'top 76%',
              end: 'bottom 68%',
              scrub: 0.4,
            },
          },
        );
      }

      // Activity stagger reveal
      gsap.fromTo(
        '.isj-act-item',
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.075, ease: 'power2.out' },
      );

      // Semantic SVG icon animations (once per day reveal, never infinite loop)
      gsap.fromTo('.isj-plane-body', { x: -6, y: 4, opacity: 0.4 }, { x: 0, y: 0, opacity: 1, duration: 0.55, ease: 'power2.out' });
      gsap.fromTo('.isj-wheel', { rotate: -90, transformOrigin: 'center center' }, { rotate: 0, duration: 0.6, ease: 'power2.out' });
      gsap.fromTo('.isj-compass-needle', { rotate: -38 }, { rotate: 0, duration: 0.65, ease: 'back.out(1.6)' });
      gsap.fromTo('.isj-pin-drop', { y: -6, scale: 0.85, transformOrigin: 'center bottom' }, { y: 0, scale: 1, duration: 0.52, ease: 'back.out(2)' });
    }, stage);

    return () => ctx.revert();
  }, [safeIndex, direction]);

  if (!days.length || !currentDay) {
    return (
      <div className="isj-root" ref={rootRef}>
        <div className="isj-header">
          <div className="isj-title-mask">
            <h2 className="isj-heading">{locale === 'ko' ? '일차별 여정' : 'Lịch trình chi tiết'}</h2>
          </div>
        </div>
        <p className="pt-muted-copy">{locale === 'ko' ? '상세 일정은 상담 시 안내해 드립니다.' : 'Chi tiết lịch trình sẽ được trao đổi khi tư vấn.'}</p>
      </div>
    );
  }

  const dayTitle = localized(currentDay.title, locale);
  const dayOverview = localized(currentDay.overview, locale);
  const heroImageUrl = currentDay.image?.url || (typeof currentDay.images?.[0] === 'string' ? currentDay.images[0] : currentDay.images?.[0]?.url) || null;
  const heroImageAlt = currentDay.image?.alt ? localized(currentDay.image.alt, locale) : dayTitle;
  const extraImages = (currentDay.images ?? []).slice(heroImageUrl && !currentDay.image?.url ? 1 : 0);

  const mealParts = currentDay.meals
    ? [
        currentDay.meals.breakfast && (locale === 'ko'
          ? `조식${currentDay.meals.breakfastNoteKo ? ` (${currentDay.meals.breakfastNoteKo})` : ''}`
          : `Sáng${currentDay.meals.breakfastNoteVi ? ` (${currentDay.meals.breakfastNoteVi})` : ''}`),
        currentDay.meals.lunch && (locale === 'ko'
          ? `중식${currentDay.meals.lunchNoteKo ? ` (${currentDay.meals.lunchNoteKo})` : ''}`
          : `Trưa${currentDay.meals.lunchNoteVi ? ` (${currentDay.meals.lunchNoteVi})` : ''}`),
        currentDay.meals.dinner && (locale === 'ko'
          ? `석식${currentDay.meals.dinnerNoteKo ? ` (${currentDay.meals.dinnerNoteKo})` : ''}`
          : `Tối${currentDay.meals.dinnerNoteVi ? ` (${currentDay.meals.dinnerNoteVi})` : ''}`),
      ].filter(Boolean)
    : [];
  const accommodationText = localized(currentDay.accommodation, locale);
  const transportText = localized(currentDay.transport, locale);
  const hasServices = Boolean(accommodationText || mealParts.length > 0 || transportText);

  return (
    <div className="isj-root" ref={rootRef}>
      {/* 01 — Clean Section Heading (No orange eyebrow) */}
      <div className="isj-header">
        <div className="isj-header-left">
          <div className="isj-title-mask">
            <h2 className="isj-heading">{locale === 'ko' ? '일차별 여정' : 'Lịch trình chi tiết'}</h2>
          </div>
          {isFlexibleTour && (
            <p className="isj-flex-note">
              {locale === 'ko' ? '요청에 따라 유동적으로 조정 가능한 맞춤 여정입니다.' : 'Lịch trình linh hoạt, có thể tùy chỉnh theo nhu cầu thực tế của đoàn.'}
            </p>
          )}
        </div>

        {showDayNav && (
          <div className="isj-nav-arrows" aria-label={locale === 'ko' ? '일차 이동' : 'Chuyển ngày'}>
            <button
              type="button"
              className="isj-arrow-btn"
              disabled={safeIndex === 0}
              onClick={() => selectDay(safeIndex - 1)}
              aria-label={locale === 'ko' ? '이전 일차' : 'Ngày trước'}
            >
              <ChevronLeft size={17} />
            </button>
            <span className="isj-day-counter" aria-live="polite">
              {String(safeIndex + 1).padStart(2, '0')} / {String(days.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="isj-arrow-btn"
              disabled={safeIndex === days.length - 1}
              onClick={() => selectDay(safeIndex + 1)}
              aria-label={locale === 'ko' ? '다음 일차' : 'Ngày tiếp theo'}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>

      {/* 02 — Signature Journey Steps (PA2 Horizontal Route Stepper) */}
      {showDayNav && (
        <div
          className="isj-steps-nav"
          ref={navTrackRef}
          role="tablist"
          aria-label={locale === 'ko' ? '여정 일차 선택' : 'Chọn ngày lịch trình'}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              selectDay(safeIndex + 1);
            } else if (event.key === 'ArrowLeft') {
              event.preventDefault();
              selectDay(safeIndex - 1);
            }
          }}
        >
          {routeMetrics.ready && routeMetrics.totalW > 0 && (
            <svg
              className="isj-route-svg"
              style={{ left: `${routeMetrics.startX}px`, width: `${routeMetrics.totalW}px` }}
              height="4"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="2"
                x2={routeMetrics.totalW}
                y2="2"
                stroke="#CBD8E6"
                strokeWidth="1.75"
                strokeDasharray="4 5"
                strokeLinecap="round"
              />
              <line
                className="isj-route-progress"
                x1="0"
                y1="2"
                x2={routeMetrics.progressW}
                y2="2"
                stroke="#E77936"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          )}

          {days.map((entry, idx) => {
            const isActive = idx === safeIndex;
            const isVisited = idx < safeIndex;
            const num = String(entry.day ?? idx + 1).padStart(2, '0');
            const destLabel = extractStepDestination(entry);
            return (
              <button
                key={entry.id}
                ref={(el) => { tabRefs.current[idx] = el; }}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={[
                  'isj-step-btn',
                  isActive ? 'is-active' : '',
                  isVisited ? 'is-visited' : '',
                ].filter(Boolean).join(' ')}
                onClick={() => selectDay(idx)}
              >
                <span className="isj-step-node">{num}</span>
                {destLabel && <span className="isj-step-label">{destLabel}</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* 03, 04, 05 — Cinematic Day Stage, Luxury Activity Timeline & Daily Services */}
      <div className="isj-stage" ref={contentRef} role="tabpanel">
        {heroImageUrl && (
          <div className="isj-hero-frame">
            <img
              src={heroImageUrl}
              alt={heroImageAlt || ''}
              loading="lazy"
              decoding="async"
              className="isj-hero-img"
              data-lowres={lowResHero ? 'true' : undefined}
              onLoad={(e) => {
                const el = e.currentTarget;
                if (el.naturalWidth > 0 && (el.naturalWidth < 260 || el.naturalHeight < 160)) {
                  setLowResHero(true);
                }
              }}
            />
          </div>
        )}

        <div className="isj-day-head">
          {currentDay.location && (
            <span className="isj-day-loc">
              <MapPin size={14} aria-hidden="true" />
              <span>{currentDay.location}</span>
            </span>
          )}
          {dayTitle && <h3 className="isj-day-heading">{dayTitle}</h3>}
          {dayOverview && <p className="isj-day-overview">{dayOverview}</p>}
        </div>

        {extraImages.length > 0 && (
          <div className="isj-extra-gallery">
            {extraImages.map((img, idx) => {
              const url = typeof img === 'string' ? img : img?.url;
              if (!url) return null;
              return <img key={`${url}-${idx}`} src={url} alt={dayTitle} loading="lazy" />;
            })}
          </div>
        )}

        {/* 04 — Luxury Activity Timeline */}
        {currentDay.activities?.length > 0 && (
          <div className="isj-timeline" ref={timelineRef}>
            <div className="isj-rail" aria-hidden="true">
              <div className="isj-rail-progress" />
            </div>
            <ol className="isj-act-list">
              {currentDay.activities.map((act) => {
                const ActIcon = resolveActivityIcon(act);
                const actTitle = localized(act.text, locale);
                const actDesc = localized(act.description, locale);
                const actImgUrl = typeof act.image === 'string' ? act.image : act.image?.url;
                return (
                  <li className="isj-act-item" key={act.id}>
                    <span className="isj-act-node" aria-hidden="true">
                      <ActIcon size={24} />
                    </span>
                    <div className="isj-act-body">
                      <div className="isj-act-top">
                        {act.time && <span className="isj-act-time">{act.time}</span>}
                        {act.location && (
                          <span className="isj-act-loc">
                            <MapPin size={13} aria-hidden="true" />
                            <span>{act.location}</span>
                          </span>
                        )}
                      </div>
                      {actTitle && <h4 className="isj-act-title">{actTitle}</h4>}
                      {actDesc && <p className="isj-act-desc">{actDesc}</p>}
                      {actImgUrl && (
                        <img
                          className="isj-act-photo"
                          src={actImgUrl}
                          alt={actTitle}
                          loading="lazy"
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* 05 — Daily Service Summary (Compact, No Redundant Cards) */}
        {hasServices && (
          <div className="isj-services">
            {accommodationText && (
              <div className="isj-service-item">
                <ActivityHotelIcon size={26} />
                <div>
                  <strong>{locale === 'ko' ? '숙박' : 'Lưu trú'}</strong>
                  <span>{accommodationText}</span>
                </div>
              </div>
            )}
            {mealParts.length > 0 && (
              <div className="isj-service-item">
                <ActivityDiningIcon size={26} />
                <div>
                  <strong>{locale === 'ko' ? '식사' : 'Bữa ăn'}</strong>
                  <span>{mealParts.join(' · ')}</span>
                </div>
              </div>
            )}
            {transportText && (
              <div className="isj-service-item">
                <ActivityVehicleIcon size={26} />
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
  );
}
