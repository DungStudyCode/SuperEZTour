import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PolicyFaqIcon, resolvePolicyIcon } from '../../../../components/common/SignatureIcons';
import { contentOf, localized } from './privateTourPresentation';
import './SignaturePolicyNavigator.css';

gsap.registerPlugin(ScrollTrigger);

export default function SignaturePolicyNavigator({ product, locale, pricingConditions }) {
  const adminPolicies = contentOf(product, 'policy');
  const policies = pricingConditions
    ? [
        {
          id: 'pricing-conditions',
          heading: { ko: '요금 적용 조건', vi: 'Điều kiện giá' },
          body: { ko: pricingConditions, vi: pricingConditions },
        },
        ...adminPolicies,
      ]
    : adminPolicies;
  const faqs = contentOf(product, 'faq');

  const [activePolicyIdx, setActivePolicyIdx] = useState(0);
  const [policyDir, setPolicyDir] = useState(1);
  const [openFaqId, setOpenFaqId] = useState(null);
  const [indicator, setIndicator] = useState({ top: 0, height: 0, left: 0, width: 0, ready: false });

  const rootRef = useRef(null);
  const navRef = useRef(null);
  const tabRefs = useRef([]);
  const panelRef = useRef(null);

  const safeIdx = Math.min(activePolicyIdx, Math.max(0, policies.length - 1));
  const activePolicy = policies[safeIdx] ?? null;

  const selectPolicy = (nextIdx) => {
    if (nextIdx === safeIdx || nextIdx < 0 || nextIdx >= policies.length) return;
    setPolicyDir(nextIdx > safeIdx ? 1 : -1);
    setActivePolicyIdx(nextIdx);
  };

  // Measure sliding active indicator (vertical on desktop, horizontal on mobile)
  useLayoutEffect(() => {
    if (!policies.length) return;
    const measure = () => {
      const navEl = navRef.current;
      const tabEl = tabRefs.current[safeIdx];
      if (!navEl || !tabEl) return;
      setIndicator({
        top: tabEl.offsetTop,
        height: tabEl.offsetHeight,
        left: tabEl.offsetLeft,
        width: tabEl.offsetWidth,
        ready: true,
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [safeIdx, policies.length, locale]);

  // Keep active policy tab visible on mobile horizontal swipe
  useEffect(() => {
    const navEl = navRef.current;
    const tabEl = tabRefs.current[safeIdx];
    if (!navEl || !tabEl) return;
    if (navEl.scrollWidth > navEl.clientWidth + 2) {
      const targetLeft = tabEl.offsetLeft - (navEl.clientWidth - tabEl.offsetWidth) / 2;
      navEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [safeIdx]);

  // Section entrance GSAP stagger
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.spn-heading', {
        yPercent: 100,
        opacity: 0,
        duration: 0.55,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });
      if (root.querySelector('.spn-nav-btn')) {
        gsap.from('.spn-nav-btn', {
          x: -10,
          opacity: 0,
          duration: 0.42,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.spn-navigator', start: 'top 88%', once: true },
        });
      }
      if (root.querySelector('.spn-faq-item')) {
        gsap.from('.spn-faq-item', {
          y: 10,
          opacity: 0,
          duration: 0.4,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.spn-faq-section', start: 'top 90%', once: true },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [policies.length, faqs.length]);

  // Directional Content Transition + Signature SVG micro-motion on policy switch
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !activePolicy) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.spn-detail-inner',
        { y: policyDir * 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.36, ease: 'power2.out' },
      );
      gsap.fromTo(
        '.spn-detail-icon',
        { scale: 0.85, rotate: -4 },
        { scale: 1, rotate: 0, duration: 0.42, ease: 'back.out(1.7)' },
      );
    }, panel);

    return () => ctx.revert();
  }, [safeIdx, policyDir, activePolicy]);

  if (!policies.length && !faqs.length) return null;

  const ActiveIcon = activePolicy ? resolvePolicyIcon(activePolicy) : null;

  return (
    <div className="spn-root" ref={rootRef}>
      <div className="spn-title-mask">
        <h2 className="spn-heading">{locale === 'ko' ? '이용 정책 및 FAQ' : 'Chính sách & FAQ'}</h2>
      </div>

      {/* 02 — Signature Policy Navigator (35% / 65%) */}
      {policies.length > 0 && activePolicy && (
        <div className="spn-policy-block">
          <h3 className="spn-sub-heading">
            {locale === 'ko' ? '이용 조건 및 정책' : 'Điều kiện & chính sách'}
          </h3>
          <div className="spn-navigator">
            <div
              className="spn-nav-list"
              ref={navRef}
              role="tablist"
              aria-label={locale === 'ko' ? '정책 항목' : 'Danh mục chính sách'}
            >
              {indicator.ready && (
                <span
                  className="spn-active-bar"
                  style={{
                    '--bar-top': `${indicator.top}px`,
                    '--bar-h': `${indicator.height}px`,
                    '--bar-left': `${indicator.left}px`,
                    '--bar-w': `${indicator.width}px`,
                  }}
                  aria-hidden="true"
                />
              )}
              {policies.map((entry, idx) => {
                const Icon = resolvePolicyIcon(entry);
                const isActive = idx === safeIdx;
                return (
                  <button
                    key={entry.id}
                    ref={(el) => { tabRefs.current[idx] = el; }}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`spn-nav-btn${isActive ? ' is-active' : ''}`}
                    onClick={() => selectPolicy(idx)}
                  >
                    <span className="spn-nav-icon" aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    <span className="spn-nav-text">{localized(entry.heading, locale)}</span>
                  </button>
                );
              })}
            </div>

            <div className="spn-detail-panel" ref={panelRef} role="tabpanel">
              <div className="spn-detail-inner">
                <div className="spn-detail-head">
                  {ActiveIcon && (
                    <span className="spn-detail-icon" aria-hidden="true">
                      <ActiveIcon size={44} />
                    </span>
                  )}
                  <h4 className="spn-detail-title">{localized(activePolicy.heading, locale)}</h4>
                </div>
                <p className="spn-detail-body">{localized(activePolicy.body, locale)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 03 — FAQ Experience (Minimalist White Accordion, Single-Open, Plus-to-Minus Morph) */}
      {faqs.length > 0 && (
        <div className="spn-faq-section">
          <h3 className="spn-sub-heading">
            {locale === 'ko' ? '자주 묻는 질문' : 'Câu hỏi thường gặp'}
          </h3>
          <div className="spn-faq-list">
            {faqs.map((entry) => {
              const isOpen = openFaqId === entry.id;
              return (
                <div className={`spn-faq-item${isOpen ? ' is-open' : ''}`} key={entry.id}>
                  <button
                    type="button"
                    className="spn-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(prev => (prev === entry.id ? null : entry.id))}
                  >
                    <span className="spn-faq-q-left">
                      <PolicyFaqIcon size={22} className="spn-faq-icon" />
                      <span className="spn-faq-question">{localized(entry.heading, locale)}</span>
                    </span>
                    <span className="spn-plus-minus" aria-hidden="true">
                      <span className="spn-pm-bar is-h" />
                      <span className="spn-pm-bar is-v" />
                    </span>
                  </button>
                  <div className="spn-faq-collapse" aria-hidden={!isOpen}>
                    <div className="spn-faq-answer-wrap">
                      <p className="spn-faq-answer">{localized(entry.body, locale)}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
