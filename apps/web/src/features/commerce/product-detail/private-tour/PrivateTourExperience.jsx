import { marketPrice } from '@superez/contracts/marketplace';
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Calculator, Calendar, Check, ChevronDown, Compass, Info, Minus, Plus, Sparkles, Users, X } from 'lucide-react';
import SignatureDatePicker from './SignatureDatePicker';

gsap.registerPlugin(ScrollTrigger);
import PrivateTourPricingPanel from './PrivateTourPricingPanel';
import {
  CompassTourIcon,
  CulinaryClocheIcon,
  LocalGuideMapIcon,
  PrivateVehicleIcon,
  ResortVillaIcon,
} from '../../../../components/common/SignatureIcons';
import PrivateTourTravelJournal from './PrivateTourTravelJournal';
import InteractiveSignatureJourney from './InteractiveSignatureJourney';
import SignatureServiceComparison from './SignatureServiceComparison';
import SignaturePolicyNavigator from './SignaturePolicyNavigator';
import SignatureConciergeCta from './SignatureConciergeCta';
import {
  categorySectionCopy,
  contentOf,
  enrichPrivateTourPreview,
  labels,
  localized,
  publishedJournal,
  selectedPackage,
  verifiedReviews,
} from './privateTourPresentation';
import { SafeRichTextOverview } from '../SafeRichTextOverview';
import './PrivateTourExperience.css';

const SERVICE_META = [
  { key: 'accommodation', Icon: ResortVillaIcon, label: { ko: '호텔 · 리조트', vi: 'Khách sạn & Resort' } },
  { key: 'transport', Icon: PrivateVehicleIcon, label: { ko: '전용 차량', vi: 'Phương tiện riêng' } },
  { key: 'dining', Icon: CulinaryClocheIcon, label: { ko: '엄선된 미식', vi: 'Ẩm thực tuyển chọn' } },
  { key: 'guide', Icon: LocalGuideMapIcon, label: { ko: '전담 가이드', vi: 'Hướng dẫn viên' } },
];

const PACKAGE_LABELS = {
  full: { ko: '풀 패키지', vi: 'Full Package' },
  land: { ko: '랜드 투어', vi: 'Land Tour' },
};

function collectProductTextCorpus(product) {
  const parts = [
    product.overview?.ko,
    product.overview?.vi,
    product.summary?.ko,
    product.summary?.vi,
  ];
  for (const item of product.content ?? []) {
    parts.push(item.heading?.ko, item.heading?.vi, item.body?.ko, item.body?.vi);
  }
  for (const day of product.itinerary ?? []) {
    parts.push(
      day.titleKr, day.titleVi, day.overviewKr, day.overviewVi,
      day.accommodationKr, day.accommodationVi, day.transportKr, day.transportVi,
    );
  }
  return parts.filter(Boolean).join(' ').toLowerCase();
}

function extractTravelHighlights(product, locale) {
  const seen = new Set();
  const list = [];
  const push = (url, caption) => {
    if (!url || typeof url !== 'string' || seen.has(url)) return;
    seen.add(url);
    list.push({ url, caption: caption || '' });
  };

  // 1. Admin structured itinerary images (day gallery or activity photos)
  for (const day of product.itinerary ?? []) {
    const dayTitle = (locale === 'ko' ? (day.titleKr || day.titleVi) : (day.titleVi || day.titleKr)) || '';
    for (const img of day.images ?? []) {
      const url = typeof img === 'string' ? img : img?.url;
      if (url) { push(url, dayTitle); break; }
    }
    for (const act of day.activities ?? []) {
      if (act.imageUrl) {
        const actTitle = (locale === 'ko' ? (act.titleKr || act.titleVi) : (act.titleVi || act.titleKr)) || dayTitle;
        push(act.imageUrl, actTitle);
      }
    }
  }

  // 2. PrivateTour enriched itinerary day photos
  for (const day of product.privateTour?.itinerary ?? []) {
    if (day.image) {
      push(day.image, localized(day.title, locale));
    }
  }

  // 3. Catalog product image media (non-video) with localized alt caption
  for (const item of product.media ?? []) {
    if (item.kind === 'image' && item.url) {
      push(item.url, localized(item.alt, locale));
    }
  }

  return list.slice(0, 3);
}

function resolveConfirmedBenefits(product, locale) {
  const services = product.privateTour?.services ?? {};
  const corpus = collectProductTextCorpus(product);
  const benefits = [];

  if (product.categoryId === 'private-tours') {
    benefits.push({
      key: 'private',
      Icon: CompassTourIcon,
      title: locale === 'ko' ? '100% 프라이빗 단독 투어' : 'Tour riêng 100% không ghép đoàn',
      desc: locale === 'ko' ? '우리 일행만을 위한 독립된 일정' : 'Hành trình độc lập dành riêng cho đoàn',
    });
  }

  if (services.transport?.[locale] || /전용 차량|차량|리무진|xe riêng|xe có điều hòa|phương tiện/.test(corpus)) {
    benefits.push({
      key: 'transport',
      Icon: PrivateVehicleIcon,
      title: locale === 'ko' ? '전용 차량 & 전담 기사' : 'Xe riêng & tài xế chuyên biệt',
      desc: services.transport?.[locale] || (locale === 'ko' ? '일정과 인원에 맞춘 전용 이동' : 'Đưa đón linh hoạt theo lịch trình đoàn'),
    });
  }

  if (services.accommodation?.[locale] || /호텔|리조트|풀빌라|숙소|khách sạn|resort|villa|nghỉ/.test(corpus)) {
    benefits.push({
      key: 'accommodation',
      Icon: ResortVillaIcon,
      title: locale === 'ko' ? '엄선된 숙소' : 'Lưu trú tuyển chọn',
      desc: services.accommodation?.[locale] || (locale === 'ko' ? '일정 컨셉에 맞춘 쾌적한 휴식 공간' : 'Không gian nghỉ dưỡng phù hợp hành trình'),
    });
  }

  if (services.guide?.[locale] || /가이드|플래너|hướng dẫn viên/.test(corpus)) {
    benefits.push({
      key: 'guide',
      Icon: LocalGuideMapIcon,
      title: locale === 'ko' ? '한국어 전담 가이드' : 'Hướng dẫn viên tiếng Hàn',
      desc: services.guide?.[locale] || (locale === 'ko' ? '현지 동행 및 세심한 케어 지원' : 'Đồng hành và hỗ trợ xuyên suốt chuyến đi'),
    });
  }

  return benefits;
}

function TourOverview({ product, locale }) {
  const overviewRef = useRef(null);
  const highlights = contentOf(product, 'highlight');
  const galleryItems = useMemo(() => extractTravelHighlights(product, locale), [product, locale]);
  const benefits = useMemo(() => resolveConfirmedBenefits(product, locale), [product, locale]);
  const [lowResMap, setLowResMap] = useState({});

  useEffect(() => {
    const root = overviewRef.current;
    if (!root) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.pt-ov-eyebrow', {
        y: 8,
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        scrollTrigger: { trigger: root, start: 'top 90%', once: true },
      });

      gsap.from('.pt-ov-title', {
        yPercent: 100,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 90%', once: true },
      });

      const hlCards = root.querySelectorAll('.pt-hl-card');
      if (hlCards.length) {
        gsap.from('.pt-hl-media', {
          clipPath: 'inset(100% 0% 0% 0% round 14px)',
          duration: 0.72,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: { trigger: '.pt-hl-gallery', start: 'top 88%', once: true },
        });
        gsap.from('.pt-hl-caption', {
          y: 10,
          opacity: 0,
          duration: 0.5,
          stagger: 0.12,
          delay: 0.14,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.pt-hl-gallery', start: 'top 88%', once: true },
        });
        root.querySelectorAll('.pt-hl-img').forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: 'none',
              scrollTrigger: {
                trigger: img.closest('.pt-hl-media'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.5,
              },
            },
          );
        });
      }

      if (root.querySelector('.pt-ov-divider')) {
        gsap.from('.pt-ov-divider', {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 0.55,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.pt-ov-divider', start: 'top 92%', once: true },
        });
      }

      if (root.querySelector('.pt-benefit-item')) {
        gsap.from('.pt-benefit-icon', {
          scale: 0.84,
          rotate: -4,
          opacity: 0,
          duration: 0.5,
          stagger: 0.09,
          ease: 'back.out(1.4)',
          scrollTrigger: { trigger: '.pt-benefits-grid', start: 'top 90%', once: true },
        });
        gsap.from('.pt-benefit-copy', {
          x: -8,
          opacity: 0,
          duration: 0.45,
          stagger: 0.09,
          delay: 0.05,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.pt-benefits-grid', start: 'top 90%', once: true },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [galleryItems.length, benefits.length]);

  return (
    <div className="pt-overview pt-overview-pa3" ref={overviewRef}>
      <div className="pt-ov-header">
        <span className="pt-ov-eyebrow">
          <span className="pt-ov-eyebrow-rule" aria-hidden="true" />
          <span>DISCOVER YOUR JOURNEY</span>
        </span>
        <div className="pt-ov-title-mask">
          <h2 className="pt-ov-title">{locale === 'ko' ? '여정 개요' : 'Tổng quan hành trình'}</h2>
        </div>
      </div>

      <SafeRichTextOverview
        text={product.overview?.[locale] || product.summary?.[locale]}
        className="pt-lead"
      />

      {galleryItems.length >= 2 && (
        <div
          className={`pt-hl-gallery is-cols-${galleryItems.length}`}
          aria-label={locale === 'ko' ? '주요 여행 하이라이트' : 'Trải nghiệm nổi bật của hành trình'}
        >
          {galleryItems.map((item, idx) => (
            <figure className="pt-hl-card" key={`${item.url}-${idx}`}>
              <div className="pt-hl-media">
                <img
                  src={item.url}
                  alt={item.caption || product.name?.[locale] || ''}
                  loading="lazy"
                  decoding="async"
                  className="pt-hl-img"
                  data-lowres={lowResMap[item.url] ? 'true' : undefined}
                  onLoad={(e) => {
                    const el = e.currentTarget;
                    if (el.naturalWidth > 0 && (el.naturalWidth < 200 || el.naturalHeight < 150)) {
                      setLowResMap(prev => ({ ...prev, [item.url]: true }));
                    }
                  }}
                />
              </div>
              {item.caption && <figcaption className="pt-hl-caption">{item.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      {benefits.length > 0 && (
        <>
          <div className="pt-ov-divider" aria-hidden="true" />
          <div className="pt-benefits-grid">
            {benefits.map(({ key, Icon, title, desc }) => (
              <div className="pt-benefit-item" key={key}>
                <div className="pt-benefit-icon">
                  <Icon size={42} />
                </div>
                <div className="pt-benefit-copy">
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {highlights.length > 0 && (
        <ul className="pt-highlights">
          {highlights.map(item => (
            <li key={item.id}>
              <Check size={16} className="pt-check-icon" aria-hidden="true" />
              <span>{localized(item.body, locale)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TourPackages({ product, locale, selection, onSelection }) {
  const active = selectedPackage(product, selection);
  return (
    <div className="pt-packages" role="group" aria-label={labels.packages[locale]}>
      {product.privateTour.packages.map(item => {
        const isSelected = active?.id === item.id;
        return (
          <button
            type="button"
            key={item.id}
            className={`pt-package-card${isSelected ? ' is-selected' : ''}`}
            aria-pressed={isSelected}
            onClick={() => onSelection('packageId', item.id)}
          >
            <div className="pt-package-top">
              <span className="pt-package-badge">{item.badge || (item.kind === 'full' ? 'FULL PACKAGE' : 'LAND TOUR')}</span>
              <span className="pt-package-check" aria-hidden="true">{isSelected && <Check size={15} />}</span>
            </div>
            <strong>{localized(item.name ?? PACKAGE_LABELS[item.kind], locale)}</strong>
            {item.summary && <p>{localized(item.summary, locale)}</p>}
          </button>
        );
      })}
    </div>
  );
}

function TourItinerary({ product, locale, selection }) {
  const adminDays = Array.isArray(product.itinerary) && product.itinerary.length > 0
    ? product.itinerary.map((day, idx) => ({
        id: day.id ?? `day-${idx + 1}`,
        day: day.dayNumber ?? idx + 1,
        title: { ko: day.titleKo || day.titleVi || '', vi: day.titleVi || day.titleKo || '' },
        overview: { ko: day.overviewKo || '', vi: day.overviewVi || '' },
        meals: day.meals,
        accommodation: { ko: day.accommodationKo || '', vi: day.accommodationVi || '' },
        transport: { ko: day.transportKo || '', vi: day.transportVi || '' },
        images: Array.isArray(day.images) ? day.images : [],
        activities: (day.activities ?? []).map((act, aIdx) => ({
          id: act.id ?? `act-${idx}-${aIdx}`,
          time: act.startTime ? (act.endTime ? `${act.startTime}–${act.endTime}` : act.startTime) : '',
          location: act.location || '',
          text: { ko: act.titleKo || act.titleVi || '', vi: act.titleVi || act.titleKo || '' },
          description: { ko: act.descriptionKo || '', vi: act.descriptionVi || '' },
          image: act.image || null,
        })),
      }))
    : [];
  const structured = adminDays.length > 0
    ? adminDays
    : (selectedPackage(product, selection)?.itinerary ?? product.privateTour?.itinerary ?? []);
  const fallbackSections = contentOf(product, 'section');
  const itinerary = structured.length > 0 ? structured : fallbackSections.map((sec, idx) => ({
    id: sec.id,
    day: idx + 1,
    title: sec.heading,
    activities: [{ id: `${sec.id}-body`, text: sec.body }],
  }));
  const daily = product.privateTour?.kind === 'daily' || product.categoryId !== 'private-tours' || ['day', 'half-day'].includes(product.serviceFormat);
  if (!itinerary.length) {
    return <p className="pt-muted-copy">{locale === 'ko' ? '상세 구성은 상담 시 안내해 드립니다.' : 'Chi tiết lịch trình và dịch vụ sẽ được trao đổi khi tư vấn.'}</p>;
  }
  return (
    <div className="pt-itinerary">
      {itinerary.map((entry, index) => {
        const mealLabels = entry.meals
          ? [
              entry.meals.breakfast && (locale === 'ko' ? `조식${entry.meals.breakfastNoteKo ? ` (${entry.meals.breakfastNoteKo})` : ''}` : `Sáng${entry.meals.breakfastNoteVi ? ` (${entry.meals.breakfastNoteVi})` : ''}`),
              entry.meals.lunch && (locale === 'ko' ? `중식${entry.meals.lunchNoteKo ? ` (${entry.meals.lunchNoteKo})` : ''}` : `Trưa${entry.meals.lunchNoteVi ? ` (${entry.meals.lunchNoteVi})` : ''}`),
              entry.meals.dinner && (locale === 'ko' ? `석식${entry.meals.dinnerNoteKo ? ` (${entry.meals.dinnerNoteKo})` : ''}` : `Tối${entry.meals.dinnerNoteVi ? ` (${entry.meals.dinnerNoteVi})` : ''}`),
            ].filter(Boolean)
          : [];
        const dayOverview = entry.overview ? localized(entry.overview, locale) : '';
        const accommodationText = entry.accommodation ? localized(entry.accommodation, locale) : '';
        const transportText = entry.transport ? localized(entry.transport, locale) : '';
        return (
          <details key={entry.id} className="pt-day-card" open={index === 0}>
            <summary className="pt-day-summary">
              <span className="pt-day-badge">
                {daily ? `STEP ${String(entry.day ?? index + 1).padStart(2, '0')}`
                  : `DAY ${String(entry.day ?? index + 1).padStart(2, '0')}`}
              </span>
              <strong className="pt-day-title">{localized(entry.title, locale)}</strong>
              <ChevronDown size={19} className="pt-day-chevron" aria-hidden="true" />
            </summary>
            <div className="pt-day-body">
              {dayOverview && <p className="pt-day-overview">{dayOverview}</p>}
              {entry.image?.url && (
                <div className="pt-day-photo">
                  <img src={entry.image.url} alt={localized(entry.image.alt, locale)} loading="lazy" />
                </div>
              )}
              {entry.images?.length > 0 && (
                <div className="pt-day-gallery">
                  {entry.images.map((img) => (
                    <img key={img.id} src={img.url} alt={locale === 'ko' ? img.altKo : img.altVi} loading="lazy" />
                  ))}
                </div>
              )}
              {entry.activities?.length > 0 && (
                <ul className="pt-day-timeline">
                  {entry.activities.map(activity => (
                    <li key={activity.id}>
                      {activity.time && <strong className="pt-act-time">{activity.time} · </strong>}
                      <span>{localized(activity.text, locale)}</span>
                      {activity.location && <span className="pt-act-loc"> ({activity.location})</span>}
                      {activity.description && localized(activity.description, locale) && (
                        <p className="pt-act-desc">{localized(activity.description, locale)}</p>
                      )}
                      {activity.image?.url && (
                        <img className="pt-act-photo" src={activity.image.url} alt={locale === 'ko' ? activity.image.altKo : activity.image.altVi} loading="lazy" />
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {(mealLabels.length > 0 || accommodationText || transportText) && (
                <div className="pt-day-logistics">
                  {mealLabels.length > 0 && <span><strong>{locale === 'ko' ? '식사:' : 'Bữa ăn:'}</strong> {mealLabels.join(' · ')}</span>}
                  {accommodationText && <span><strong>{locale === 'ko' ? '숙박:' : 'Lưu trú:'}</strong> {accommodationText}</span>}
                  {transportText && <span><strong>{locale === 'ko' ? '이동:' : 'Di chuyển:'}</strong> {transportText}</span>}
                </div>
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
}

function TourServices({ product, locale, selection }) {
  const services = selectedPackage(product, selection)?.services ?? product.privateTour?.services ?? {};
  const visible = SERVICE_META.filter(({ key }) => services[key]?.[locale]);
  return (
    <div className="pt-services-grid">
      {visible.map(({ key, Icon, label }) => (
        <article className="pt-service-card" key={key}>
          <div className="pt-service-icon"><Icon size={44} /></div>
          <div className="pt-service-copy">
            <h3>{label[locale]}</h3>
            <p>{services[key][locale]}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function TourInclusions({ product, locale, selection }) {
  const active = selectedPackage(product, selection);
  const groups = [
    { kind: 'included', title: locale === 'ko' ? '포함 사항' : 'Dịch vụ bao gồm', tone: 'inc', Icon: Check },
    { kind: 'excluded', title: locale === 'ko' ? '불포함 사항' : 'Không bao gồm', tone: 'exc', Icon: X },
    { kind: 'surcharge', title: locale === 'ko' ? '추가 요금 안내' : 'Phụ thu (nếu có)', tone: 'sur', Icon: Info },
  ];
  return (
    <div className="pt-inclusions-grid">
      {groups.map(({ kind, title, tone, Icon }) => {
        const entries = active?.[kind]?.length ? active[kind] : contentOf(product, kind);
        if (!entries.length) return null;
        return (
          <div className={`pt-inclusion-col is-${tone}`} key={kind}>
            <h3><Icon size={16} aria-hidden="true" /><span>{title}</span></h3>
            <ul>
              {entries.map(entry => <li key={entry.id}>{localized(entry.body, locale)}</li>)}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function TourPolicies({ product, locale, pricingConditions }) {
  const items = ['policy', 'faq'].flatMap(kind => contentOf(product, kind));
  return (
    <div className="pt-accordion">
      {pricingConditions && <details className="pt-accordion-item">
        <summary>
          <strong>{locale === 'ko' ? '요금 적용 조건' : 'Điều kiện giá'}</strong>
          <ChevronDown size={18} className="pt-day-chevron" aria-hidden="true" />
        </summary>
        <p>{pricingConditions}</p>
      </details>}
      {items.map(entry => (
        <details key={entry.id} className="pt-accordion-item">
          <summary>
            <strong>{localized(entry.heading, locale)}</strong>
            <ChevronDown size={18} className="pt-day-chevron" aria-hidden="true" />
          </summary>
          <p>{localized(entry.body, locale)}</p>
        </details>
      ))}
    </div>
  );
}

function TourReviews({ product, locale }) {
  const reviews = verifiedReviews(product);
  if (!reviews.length) return null;
  return (
    <div className="pt-reviews-grid">
      {reviews.map(review => (
        <blockquote key={review.id} className="pt-review-card">
          <p>{localized(review.body, locale)}</p>
          {review.displayName && <footer>— {review.displayName}</footer>}
        </blockquote>
      ))}
    </div>
  );
}

function TourConsultation({ product, locale, action }) {
  return (
    <div className="pt-final-cta">
      <div className="pt-final-cta-copy">
        <span className="pt-final-eyebrow"><Sparkles size={14} aria-hidden="true" /> SUPER EZ PRIVATE CONCIERGE</span>
        <h2>{locale === 'ko' ? '우리 일행만의 일정으로 맞춤 설계해 드립니다' : 'Thiết kế lịch trình riêng theo đúng nhịp điệu chuyến đi của bạn'}</h2>
        <p>{locale === 'ko'
          ? '출발일, 인원, 선호 숙소 등급만 알려주시면 전담 플래너가 1:1 맞춤 견적을 제안해 드립니다.'
          : 'Chỉ cần chọn ngày khởi hành, số lượng khách và hạng lưu trú mong muốn — chuyên viên sẽ tư vấn phương án tối ưu.'}</p>
      </div>
      <div className="pt-final-cta-actions">
        <a className="pt-final-btn" href="#product-config">
          <span>{locale === 'ko' ? '일정 구성하기' : 'Tùy chỉnh lịch trình'}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </a>
        {product.categoryId !== 'private-tours' && action && (
          <button type="button" className="pt-final-btn-ghost" onClick={() => action('quote')}>
            {locale === 'ko' ? '맞춤 상담 미리보기' : 'Xem trước luồng tư vấn'}
          </button>
        )}
      </div>
    </div>
  );
}

function formatCurrencyAmount(amount, currency, locale) {
  const formatted = new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN').format(amount);
  const code = currency || 'KRW';
  return code === 'KRW' ? `₩${formatted}` : `${formatted} ${code}`;
}

function ConfigurationPanel({ product, locale, tr, formatPriceBasis, selection, onSelection, action }) {
  const catCopy = categorySectionCopy[product.categoryId] ?? categorySectionCopy['private-tours'];
  const packages = product.privateTour?.packages ?? [];
  const active = selectedPackage(product, selection);
  const stays = active?.accommodationTiers ?? [];
  const stay = stays.some(item => item.id === selection.stayId) ? selection.stayId : (stays[0]?.id ?? '');

  const minGuests = Number.isInteger(product.minGuests) && product.minGuests >= 1 ? product.minGuests : 1;
  const maxGuests = Number.isInteger(product.maxGuests) && product.maxGuests >= minGuests ? product.maxGuests : null;
  const defaultAdults = maxGuests ? Math.min(Math.max(2, minGuests), maxGuests) : Math.max(2, minGuests);

  const adults = Math.max(1, Number.parseInt(selection.adults ?? String(defaultAdults), 10) || defaultAdults);
  const children = Math.max(0, Number.parseInt(selection.children ?? '0', 10) || 0);
  const totalGuests = adults + children;

  const [rollDir, setRollDir] = useState({ adults: 'up', children: 'up' });

  const canDecAdults = adults > 1 && totalGuests > minGuests;
  const canIncAdults = maxGuests === null || totalGuests < maxGuests;
  const canDecChildren = children > 0 && totalGuests > minGuests;
  const canIncChildren = maxGuests === null || totalGuests < maxGuests;

  const updateAdults = (delta) => {
    const next = adults + delta;
    if (next < 1) return;
    if (next + children < minGuests) return;
    if (maxGuests !== null && next + children > maxGuests) return;
    setRollDir(prev => ({ ...prev, adults: delta >= 0 ? 'up' : 'down' }));
    onSelection('adults', String(next));
  };

  const updateChildren = (delta) => {
    const next = children + delta;
    if (next < 0) return;
    if (adults + next < minGuests) return;
    if (maxGuests !== null && adults + next > maxGuests) return;
    setRollDir(prev => ({ ...prev, children: delta >= 0 ? 'up' : 'down' }));
    onSelection('children', String(next));
  };

  const price = marketPrice(product);
  const hasAmount = Number.isSafeInteger(price?.amount) && price.amount > 0;
  const formattedPrice = hasAmount ? formatCurrencyAmount(price.amount, price.currency, locale) : null;
  const priceUnit = hasAmount ? formatPriceBasis({ ...price, groupSize: null }, locale) : null;

  const priceCondition = !hasAmount
    ? tr('출발일과 인원에 맞춰 1:1 맞춤 견적을 안내해 드립니다.', 'Báo giá 1:1 theo ngày khởi hành và số khách thực tế.')
    : Number.isInteger(price?.groupSize) && price.groupSize > 0
      ? tr(`${price.groupSize}인 기준 참고 요금입니다.`, `Mức giá tham khảo cho nhóm ${price.groupSize} khách.`)
      : price?.mode === 'starting'
        ? tr('출발일 및 인원 구성에 따른 참고 요금입니다.', 'Mức giá tham khảo theo ngày khởi hành và số khách.')
        : tr('카탈로그 기준 요금 (옵션에 따라 변동될 수 있습니다.)', 'Mức giá tham chiếu theo danh mục (tùy chọn có thể thay đổi).');

  const isExactGroupTotal = hasAmount && price?.mode === 'fixed' && price?.unit === 'group';
  const summaryValueText = isExactGroupTotal
    ? formattedPrice
    : tr('1:1 맞춤 견적', 'Báo giá riêng');

  const guestBoundsNote = maxGuests && minGuests > 1
    ? tr(`${minGuests}~${maxGuests}명 이용 가능`, `Áp dụng cho nhóm ${minGuests}–${maxGuests} khách`)
    : maxGuests
      ? tr(`최대 ${maxGuests}명`, `Tối đa ${maxGuests} khách`)
      : minGuests > 1
        ? tr(`최소 ${minGuests}명`, `Tối thiểu ${minGuests} khách`)
        : null;

  return (
    <aside className="pd-config private-tour-config pa3-panel" id="product-config">
      <div className="pa3-head">
        <div className="pa3-eyebrow">
          <Compass size={15} className="pa3-eyebrow-icon" aria-hidden="true" />
          <span>SUPER EZ PRIVATE JOURNEY</span>
        </div>
        <h2 className="pa3-title">{tr('나만의 프라이빗 여정', 'Chuyến đi của riêng bạn')}</h2>
        <div className="pa3-price-row">
          <strong className="pa3-price-main" key={formattedPrice ?? 'quote'}>
            {formattedPrice ?? tr('별도 견적', 'Liên hệ báo giá')}
          </strong>
          {priceUnit && <span className="pa3-price-unit">/ {priceUnit}</span>}
        </div>
        <p className="pa3-price-condition">{priceCondition}</p>
      </div>

      <div className="pa3-body">
        {packages.length > 0 && (
          <div className="pa3-block">
            <span className="pa3-sub-label">{(catCopy.packages ?? labels.packages)[locale]}</span>
            <div className="pt-segmented" role="group" aria-label={(catCopy.packages ?? labels.packages)[locale]}>
              {packages.map(item => (
                <button
                  type="button"
                  key={item.id}
                  className={active?.id === item.id ? 'is-active' : ''}
                  aria-pressed={active?.id === item.id}
                  onClick={() => onSelection('packageId', item.id)}
                >
                  {item.badge || localized(PACKAGE_LABELS[item.kind] ?? item.name, locale)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pa3-block">
          <div className="pa3-section-head">
            <span className="pa3-icon-badge" aria-hidden="true">
              <Calendar size={15} />
            </span>
            <label className="pa3-section-label" htmlFor="pt-date-input">
              {product.categoryId === 'accommodation'
                ? catCopy.dateLabel[locale]
                : tr('언제 떠나고 싶으신가요?', 'Khi nào bạn muốn đi?')}
            </label>
          </div>
          <SignatureDatePicker
            id="pt-date-input"
            value={selection.requestedDate}
            locale={locale}
            placeholder={tr('출발 날짜를 선택해 주세요', 'Chọn ngày khởi hành')}
            onChange={(val) => onSelection('requestedDate', val)}
          />
        </div>

        {catCopy.hasCheckout && (
          <div className="pa3-block">
            <span className="pa3-sub-label">{tr('체크아웃 날짜', 'Ngày trả phòng')}</span>
            <SignatureDatePicker
              id="pt-checkout-input"
              value={selection.checkout ?? ''}
              minDate={selection.requestedDate || undefined}
              locale={locale}
              placeholder={tr('체크아웃 날짜 선택', 'Chọn ngày trả phòng')}
              onChange={(val) => onSelection('checkout', val)}
            />
          </div>
        )}

        {catCopy.hasTime && (
          <div className="pa3-block">
            <label className="pa3-sub-label" htmlFor="pt-time-input">{tr('희망 시간', 'Khung giờ mong muốn')}</label>
            <input
              id="pt-time-input"
              type="time"
              className="pt-config-input"
              value={selection.time ?? ''}
              onChange={event => onSelection('time', event.target.value)}
            />
          </div>
        )}

        <div className="pa3-block pa3-travelers-block">
          <div className="pa3-section-head pa3-travelers-head">
            <div className="pa3-section-head-left">
              <span className="pa3-icon-badge" aria-hidden="true">
                <Users size={15} />
              </span>
              <span className="pa3-section-label">
                {tr('함께 떠나는 인원은 몇 명인가요?', 'Ai sẽ đồng hành cùng bạn?')}
              </span>
            </div>
            <span className="pa3-total-pill" key={`total-${totalGuests}`} aria-live="polite">
              {tr(`총 ${totalGuests}명`, `Tổng ${totalGuests} khách`)}
            </span>
          </div>

          <div className="pa3-traveler-rows">
            <div className="pa3-traveler-row">
              <div className="pa3-traveler-info">
                <strong>{tr('성인', 'Người lớn')}</strong>
                <span>{tr('만 12세 이상', 'Từ 12 tuổi trở lên')}</span>
              </div>
              <div className="pa3-stepper">
                <button
                  type="button"
                  className="pa3-step-btn"
                  disabled={!canDecAdults}
                  aria-label={tr('성인 감소', 'Giảm người lớn')}
                  onClick={() => updateAdults(-1)}
                >
                  <Minus size={14} />
                </button>
                <span className="pa3-step-val-wrap">
                  <strong
                    key={`adults-${adults}`}
                    className={`pa3-step-val is-roll-${rollDir.adults}`}
                  >
                    {adults}
                  </strong>
                </span>
                <button
                  type="button"
                  className="pa3-step-btn"
                  disabled={!canIncAdults}
                  aria-label={tr('성인 증가', 'Tăng người lớn')}
                  onClick={() => updateAdults(1)}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="pa3-traveler-row">
              <div className="pa3-traveler-info">
                <strong>{tr('아동', 'Trẻ em')}</strong>
                <span>{tr('만 2~11세', 'Từ 2–11 tuổi')}</span>
              </div>
              <div className="pa3-stepper">
                <button
                  type="button"
                  className="pa3-step-btn"
                  disabled={!canDecChildren}
                  aria-label={tr('아동 감소', 'Giảm trẻ em')}
                  onClick={() => updateChildren(-1)}
                >
                  <Minus size={14} />
                </button>
                <span className="pa3-step-val-wrap">
                  <strong
                    key={`children-${children}`}
                    className={`pa3-step-val is-roll-${rollDir.children}`}
                  >
                    {children}
                  </strong>
                </span>
                <button
                  type="button"
                  className="pa3-step-btn"
                  disabled={!canIncChildren}
                  aria-label={tr('아동 증가', 'Tăng trẻ em')}
                  onClick={() => updateChildren(1)}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          {guestBoundsNote && <p className="pa3-guest-bounds">{guestBoundsNote}</p>}
        </div>

        {stays.length > 0 && (
          <div className="pa3-block">
            <span className="pa3-sub-label">{tr('세부 옵션', 'Tùy chọn chi tiết')}</span>
            <div className="pt-tier-pills">
              {stays.map(item => (
                <button
                  type="button"
                  key={item.id}
                  className={stay === item.id ? 'is-active' : ''}
                  aria-pressed={stay === item.id}
                  onClick={() => onSelection('stayId', item.id)}
                >
                  {localized(item.name, locale)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pa3-summary">
          <div className="pa3-summary-label">
            <Calculator size={15} className="pa3-summary-icon" aria-hidden="true" />
            <span>{tr('여정 예상 비용', 'Chi phí hành trình')}</span>
          </div>
          <strong className="pa3-summary-value" key={summaryValueText}>
            {summaryValueText}
          </strong>
        </div>

        <button type="button" className="pa3-cta-primary" onClick={() => action('quote')}>
          <span>{tr('나만의 여행 설계하기', 'Thiết kế chuyến đi của tôi')}</span>
          <ArrowRight size={17} className="pa3-cta-arrow" aria-hidden="true" />
        </button>

        <button type="button" className="pa3-cta-secondary" onClick={() => action('trip')}>
          {tr('내 여행에 담기', 'Lưu vào hành trình')}
        </button>

        <p className="pa3-footer-tagline">Travel Easy, Travel Your Way.</p>
      </div>
    </aside>
  );
}

export default function getPrivateTourExperience(rawProduct) {
  if (!rawProduct) return undefined;
  const product = enrichPrivateTourPreview(rawProduct);
  const catCopy = categorySectionCopy[product.categoryId] ?? categorySectionCopy['private-tours'];
  const tour = product.privateTour;
  const hasReviews = verifiedReviews(product).length > 0;
  const hasPolicies = Boolean(contentOf(product, 'policy').length || contentOf(product, 'faq').length);
  const hasItinerary = Boolean(product.itinerary?.length || tour?.itinerary?.length || tour?.packages?.some(item => item.itinerary?.length) || contentOf(product, 'section').length);
  const candidates = [
    { id: 'overview', label: catCopy.overview ?? labels.overview, Content: TourOverview, visible: true, hideHeading: true },
    { id: 'packages', label: catCopy.packages ?? labels.packages, Content: TourPackages, visible: Boolean(tour?.packages?.length) },
    { id: 'itinerary', label: catCopy.itinerary ?? labels.itinerary, Content: InteractiveSignatureJourney, visible: hasItinerary, hideHeading: true },
    { id: 'services', label: catCopy.services ?? labels.services, Content: TourServices, visible: Boolean(tour?.services || tour?.packages?.some(item => item.services)) },
    {
      id: 'inclusions',
      label: labels.inclusions,
      Content: SignatureServiceComparison,
      visible: ['included', 'excluded', 'surcharge'].some(kind => contentOf(product, kind).length || tour?.packages?.some(item => item[kind]?.length)),
      hideHeading: true,
    },
    { id: 'policies', label: labels.policies, Content: SignaturePolicyNavigator,
      visible: hasPolicies || product.categoryId === 'private-tours', requiresPricingConditions: !hasPolicies, hideHeading: true },
    { id: 'reviews', label: labels.reviews, Content: TourReviews, visible: hasReviews },
    { id: 'consultation', label: labels.consultation, Content: SignatureConciergeCta,
      visible: product.categoryId !== 'private-tours' || !['paused','closed'].includes(product.salesStatus), hideHeading: true },
  ];

  return {
    product,
    fullWidthGallery: false,
    replaceDefaultContent: true,
    ConfigurationPanel: product.categoryId === 'private-tours' ? PrivateTourPricingPanel : ConfigurationPanel,
    sections: candidates
      .filter(item => item.visible)
      .map(({ id, label, Content, hideHeading, requiresPricingConditions }) => ({
        id: 'pdp-' + id,
        label,
        Content,
        hideHeading,
        requiresPricingConditions,
      })),
  };
}
