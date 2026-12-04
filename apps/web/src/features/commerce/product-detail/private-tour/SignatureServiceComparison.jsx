import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Info } from 'lucide-react';
import { resolveServiceIcon } from '../../../../components/common/SignatureIcons';
import { contentOf, localized, selectedPackage } from './privateTourPresentation';
import './SignatureServiceComparison.css';

gsap.registerPlugin(ScrollTrigger);

function EmeraldCheckSvg() {
  return (
    <svg className="ssc-status-svg is-check" width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        className="ssc-check-path"
        d="M4.5 10.5L8.2 14.2L15.8 6.5"
        stroke="#0F9D8A"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MutedMinusSvg() {
  return (
    <svg className="ssc-status-svg is-minus" width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M5.5 10H14.5"
        stroke="#B84A4A"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SignatureServiceComparison({ product, locale, selection }) {
  const rootRef = useRef(null);
  const active = selectedPackage(product, selection);

  const included = active?.included?.length ? active.included : contentOf(product, 'included');
  const excluded = active?.excluded?.length ? active.excluded : contentOf(product, 'excluded');
  const surcharges = active?.surcharge?.length ? active.surcharge : contentOf(product, 'surcharge');

  const hasIncluded = included.length > 0;
  const hasExcluded = excluded.length > 0;
  const hasBoth = hasIncluded && hasExcluded;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.ssc-heading', {
        yPercent: 100,
        opacity: 0,
        duration: 0.55,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });

      gsap.from('.ssc-col-head', {
        y: 8,
        opacity: 0,
        duration: 0.42,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.ssc-grid', start: 'top 88%', once: true },
      });

      gsap.from('.ssc-row', {
        y: 10,
        opacity: 0,
        duration: 0.4,
        stagger: 0.055,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.ssc-grid', start: 'top 86%', once: true },
      });

      gsap.from('.ssc-row-icon', {
        scale: 0.84,
        rotate: -4,
        opacity: 0,
        duration: 0.44,
        stagger: 0.055,
        ease: 'back.out(1.5)',
        scrollTrigger: { trigger: '.ssc-grid', start: 'top 86%', once: true },
      });

      root.querySelectorAll('.ssc-check-path').forEach((path, idx) => {
        const len = path.getTotalLength ? path.getTotalLength() : 20;
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 0.42,
            delay: 0.14 + idx * 0.055,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.ssc-grid', start: 'top 86%', once: true },
          },
        );
      });

      if (root.querySelector('.ssc-surcharges')) {
        gsap.from('.ssc-surcharges', {
          y: 10,
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.ssc-surcharges', start: 'top 90%', once: true },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [included.length, excluded.length, surcharges.length]);

  if (!hasIncluded && !hasExcluded && !surcharges.length) return null;

  return (
    <div className="ssc-root" ref={rootRef}>
      <div className="ssc-title-mask">
        <h2 className="ssc-heading">
          {locale === 'ko' ? '포함 · 불포함 서비스' : 'Dịch vụ trong hành trình'}
        </h2>
      </div>

      {(hasIncluded || hasExcluded) && (
        <div className={`ssc-grid${hasBoth ? ' is-two-col' : ' is-single-col'}`}>
          {hasIncluded && (
            <div className="ssc-col is-included">
              <div className="ssc-col-head">
                <EmeraldCheckSvg />
                <h3>{locale === 'ko' ? '포함 사항' : 'Đã bao gồm'}</h3>
              </div>
              <ul className="ssc-list">
                {included.map((entry) => {
                  const SvcIcon = resolveServiceIcon(entry);
                  const headingText = entry.heading ? localized(entry.heading, locale) : '';
                  const bodyText = localized(entry.body, locale);
                  return (
                    <li className="ssc-row" key={entry.id}>
                      <span className="ssc-row-icon" aria-hidden="true">
                        <SvcIcon size={24} />
                      </span>
                      <div className="ssc-row-copy">
                        {headingText && <strong>{headingText}</strong>}
                        <span>{bodyText}</span>
                      </div>
                      <span className="ssc-row-mark" aria-hidden="true">
                        <EmeraldCheckSvg />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {hasExcluded && (
            <div className="ssc-col is-excluded">
              <div className="ssc-col-head">
                <MutedMinusSvg />
                <h3>{locale === 'ko' ? '불포함 사항' : 'Không bao gồm'}</h3>
              </div>
              <ul className="ssc-list">
                {excluded.map((entry) => {
                  const SvcIcon = resolveServiceIcon(entry);
                  const headingText = entry.heading ? localized(entry.heading, locale) : '';
                  const bodyText = localized(entry.body, locale);
                  return (
                    <li className="ssc-row" key={entry.id}>
                      <span className="ssc-row-icon" aria-hidden="true">
                        <SvcIcon size={24} />
                      </span>
                      <div className="ssc-row-copy">
                        {headingText && <strong>{headingText}</strong>}
                        <span>{bodyText}</span>
                      </div>
                      <span className="ssc-row-mark" aria-hidden="true">
                        <MutedMinusSvg />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {surcharges.length > 0 && (
        <div className="ssc-surcharges">
          <div className="ssc-col-head ssc-surcharge-head">
            <Info size={16} className="ssc-surcharge-icon" aria-hidden="true" />
            <h3>{locale === 'ko' ? '추가 요금 안내' : 'Phụ thu (nếu có)'}</h3>
          </div>
          <ul className="ssc-list">
            {surcharges.map((entry) => {
              const titleText = entry.heading ? localized(entry.heading, locale) : '';
              const bodyText = localized(entry.body, locale);
              return (
                <li className="ssc-row ssc-surcharge-row" key={entry.id}>
                  <div className="ssc-row-copy">
                    {titleText && <strong>{titleText}</strong>}
                    <span>{bodyText}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
