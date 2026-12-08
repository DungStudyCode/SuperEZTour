import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  NavAmenitiesIcon,
  NavBriefcaseIcon,
  NavCompassIcon,
  NavConsultIcon,
  NavLocationIcon,
  NavRelatedIcon,
  NavRoomsIcon,
  NavRouteMapIcon,
  NavShieldDocIcon,
} from '../../../components/common/SignatureIcons';

const COMPACT_NAV_META = {
  'pdp-overview': { Icon: NavCompassIcon, ko: '개요', vi: 'Tổng quan' },
  'product-overview': { Icon: NavCompassIcon, ko: '개요', vi: 'Tổng quan' },
  'pdp-amenities': { Icon: NavAmenitiesIcon, ko: '편의시설', vi: 'Tiện ích' },
  'pdp-rooms': { Icon: NavRoomsIcon, ko: '객실 컬렉션', vi: 'Hạng phòng' },
  'pdp-location': { Icon: NavLocationIcon, ko: '위치', vi: 'Vị trí' },
  'pdp-itinerary': { Icon: NavRouteMapIcon, ko: '일정', vi: 'Lịch trình' },
  'pdp-inclusions': { Icon: NavBriefcaseIcon, ko: '서비스 · 요금', vi: 'Dịch vụ & phụ thu' },
  'pdp-services': { Icon: NavBriefcaseIcon, ko: '핵심 서비스', vi: 'Dịch vụ' },
  'pdp-packages': { Icon: NavBriefcaseIcon, ko: '패키지', vi: 'Gói tour' },
  'product-content': { Icon: NavBriefcaseIcon, ko: '서비스 · 요금', vi: 'Dịch vụ & phụ thu' },
  'pdp-policies': { Icon: NavShieldDocIcon, ko: '정책 · FAQ', vi: 'Chính sách & FAQ' },
  'product-policies': { Icon: NavShieldDocIcon, ko: '정책 · FAQ', vi: 'Chính sách & FAQ' },
  'pdp-consultation': { Icon: NavConsultIcon, ko: '상담', vi: 'Tư vấn' },
  'pdp-stories': { Icon: NavRouteMapIcon, ko: '고객 블로그', vi: 'Blog khách hàng' },
  'pdp-cross-sell': { Icon: NavRelatedIcon, ko: '관련 상품', vi: 'Sản phẩm liên quan' },
  'pdp-related': { Icon: NavRelatedIcon, ko: '관련 상품', vi: 'Sản phẩm liên quan' },
  'pdp-reviews': { Icon: NavConsultIcon, ko: '후기', vi: 'Đánh giá' },
  'pdp-journal': { Icon: NavRouteMapIcon, ko: '고객 블로그', vi: 'Blog khách hàng' },
  'product-related': { Icon: NavRelatedIcon, ko: '관련 상품', vi: 'Sản phẩm liên quan' },
};

export default function ProductSectionNav({ sections, locale, ariaLabel }) {
  const items = useMemo(() => sections.map(([id, fallbackLabel]) => {
    const meta = COMPACT_NAV_META[id];
    return {
      id,
      label: meta ? meta[locale] : fallbackLabel,
      Icon: meta?.Icon ?? NavCompassIcon,
    };
  }), [sections, locale]);

  const [activeId, setActiveId] = useState(() => items[0]?.id ?? '');
  const [isStuck, setIsStuck] = useState(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  const sentinelRef = useRef(null);
  const navRef = useRef(null);
  const listRef = useRef(null);
  const itemRefs = useRef(new Map());
  const lockSpyUntilRef = useRef(0);

  // Keep activeId valid if sections list changes, without resetting on KO/VI toggle
  useEffect(() => {
    if (!items.length) return;
    if (!items.some(item => item.id === activeId)) {
      setActiveId(items[0].id);
    }
  }, [items, activeId]);

  // Glass sticky state via 1px sentinel IntersectionObserver (zero scroll listener)
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting && entry.boundingClientRect.top < 120);
      },
      { threshold: 0, rootMargin: '-84px 0px 0px 0px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // ScrollSpy via IntersectionObserver on target sections (zero duplicate scroll listener)
  useEffect(() => {
    if (!items.length || typeof IntersectionObserver === 'undefined') return undefined;
    const elements = items
      .map(item => document.getElementById(item.id))
      .filter(Boolean);
    if (!elements.length) return undefined;

    const visibleSet = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockSpyUntilRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) visibleSet.add(entry.target.id);
          else visibleSet.delete(entry.target.id);
        }
        if (visibleSet.size > 0) {
          const firstVisible = items.find(item => visibleSet.has(item.id));
          if (firstVisible) setActiveId(firstVisible.id);
        }
      },
      { rootMargin: '-18% 0px -62% 0px', threshold: 0 },
    );

    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  // Measure sliding underline indicator
  const updateIndicator = useCallback(() => {
    const listEl = listRef.current;
    const activeEl = itemRefs.current.get(activeId);
    if (!listEl || !activeEl) return;
    const listRect = listEl.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    setIndicator({
      left: Math.round(activeRect.left - listRect.left + listEl.scrollLeft),
      width: Math.round(activeRect.width),
      ready: true,
    });
  }, [activeId]);

  useLayoutEffect(() => {
    updateIndicator();
  }, [updateIndicator, locale, items]);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return undefined;
    const onResize = () => updateIndicator();
    window.addEventListener('resize', onResize);
    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize);
      ro.observe(listEl);
    }
    return () => {
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
    };
  }, [updateIndicator]);

  // Keep active tab visible on horizontal-scroll tablet/mobile viewports
  useEffect(() => {
    const activeEl = itemRefs.current.get(activeId);
    const listEl = listRef.current;
    if (!activeEl || !listEl) return;
    if (listEl.scrollWidth > listEl.clientWidth + 2) {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }, [activeId]);

  const handleSelect = (event, id) => {
    event.preventDefault();
    setActiveId(id);
    lockSpyUntilRef.current = Date.now() + 700;

    const target = document.getElementById(id);
    if (!target) return;

    const header = document.querySelector('.site-header');
    const navHidden = header?.classList.contains('header-hidden');
    const headerHeight = !navHidden && header ? Math.round(header.getBoundingClientRect().height) : 0;
    const navHeight = navRef.current ? Math.round(navRef.current.getBoundingClientRect().height) : 52;
    const offset = headerHeight + navHeight + 20;
    const targetTop = Math.max(0, window.scrollY + target.getBoundingClientRect().top - offset);

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: targetTop,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  if (!items.length) return null;

  return (
    <>
      <div ref={sentinelRef} className="pd-nav-sentinel" aria-hidden="true" />
      <nav
        ref={navRef}
        className={`pd-section-links pd-lux-nav${isStuck ? ' is-stuck' : ''}`}
        aria-label={ariaLabel}
      >
        <div ref={listRef} className="pd-lux-nav-list" role="tablist">
          {items.map(({ id, label, Icon }, idx) => {
            const isActive = activeId === id;
            return (
              <a
                key={id}
                ref={(el) => {
                  if (el) itemRefs.current.set(id, el);
                  else itemRefs.current.delete(id);
                }}
                href={`#${id}`}
                role="tab"
                aria-selected={isActive}
                aria-current={isActive ? 'true' : undefined}
                className={`pd-lux-nav-item${isActive ? ' is-active' : ''}`}
                style={{ '--nav-idx': idx }}
                onClick={(event) => handleSelect(event, id)}
              >
                <Icon size={21} className="pd-lux-nav-icon" />
                <span>{label}</span>
              </a>
            );
          })}
          <span
            className={`pd-lux-nav-indicator${indicator.ready ? ' is-ready' : ''}`}
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: `${indicator.width}px`,
            }}
            aria-hidden="true"
          />
        </div>
      </nav>
    </>
  );
}
