import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { selectCurrency } from '../../../features/commerce/displayCurrency.js';
import { useLanguage } from '../../../context/LanguageContext';
import './LanguageSelector.css';

const LANGUAGE_OPTIONS = Object.freeze([
  Object.freeze({ code: 'ko', shortLabel: 'KO', label: '한국어', currencyHint: '₩  KRW' }),
  Object.freeze({ code: 'vi', shortLabel: 'VI', label: 'Tiếng Việt', currencyHint: '₫  VND' }),
]);

const KR_TRIGRAMS = Object.freeze([
  { bits: '111', angle: -146.31 },
  { bits: '010', angle: -33.69 },
  { bits: '101', angle: 146.31 },
  { bits: '000', angle: 33.69 },
]);

export function FlagIcon({ code, className = '' }) {
  const isKo = code === 'ko';
  return (
    <svg
      aria-hidden="true"
      className={`se-lang-flag ${className}`.trim()}
      viewBox="-30 -20 60 40"
      focusable="false"
    >
      <rect x="-30" y="-20" width="60" height="40" fill={isKo ? '#FFFFFF' : '#DA251D'} />
      {isKo ? (
        <>
          {KR_TRIGRAMS.map(({ bits, angle }) => (
            <g key={angle} transform={`rotate(${angle})`}>
              {[...bits].map((bit, j) => (
                <path
                  key={j}
                  fill="#131821"
                  transform={`translate(${15 + j * 2.5} 0)`}
                  d={
                    bit === '1'
                      ? 'M0 -5h1.65V5H0Z'
                      : 'M0 -5h1.65v4.55H0ZM0 .45h1.65V5H0Z'
                  }
                />
              ))}
            </g>
          ))}
          <g transform="rotate(33.69)">
            <circle r="10" fill="#CD2E3A" />
            <path
              fill="#0047A0"
              d="M-10 0a5 5 0 0 0 10 0a5 5 0 0 1 10 0a10 10 0 0 1-20 0"
            />
          </g>
        </>
      ) : (
        <path
          fill="#FFED28"
          d="M0 -12 2.7 -3.7 11.4 -3.7 4.36 1.42 7.05 9.7 0 4.58 -7.05 9.7 -4.36 1.42 -11.4 -3.7 -2.7 -3.7Z"
        />
      )}
    </svg>
  );
}

export default function LanguageSelector({
  variant = 'header',
  onSelectLanguage,
  onOpenChange,
  className = '',
  idPrefix,
}) {
  const { isKorean, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [popoverAlign, setPopoverAlign] = useState({ rightOffset: 0 });
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const generatedId = useId();
  const menuId = `${idPrefix || generatedId}-lang-menu`;
  const activeCode = isKorean ? 'ko' : 'vi';
  const activeShort = isKorean ? 'KO' : 'VI';
  const headingLabel = isKorean ? '언어 선택' : 'Ngôn ngữ';
  const ariaTriggerLabel = isKorean
    ? '언어 선택, 한국어'
    : 'Chọn ngôn ngữ, Tiếng Việt';

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  // Keep popover clamped strictly inside viewport on narrow mobile screens (e.g. 320px)
  useLayoutEffect(() => {
    if (!open || variant === 'inline' || !triggerRef.current || typeof window === 'undefined') {
      return undefined;
    }
    const updatePosition = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const vw = window.innerWidth;
      const popoverW = Math.min(298, vw - 24);
      const desiredRight = vw - rect.right;
      const minRight = 12;
      const maxRight = Math.max(minRight, vw - popoverW - 12);
      const clampedRight = Math.min(maxRight, Math.max(minRight, desiredRight - 8));
      setPopoverAlign({ rightOffset: Math.round(clampedRight - desiredRight) });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition, { passive: true });
    return () => window.removeEventListener('resize', updatePosition);
  }, [open, variant]);

  useEffect(() => {
    if (!open || variant === 'inline') return undefined;

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleFocusIn = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, variant]);

  const selectLanguage = (code) => {
    // Sync display currency strictly with selected locale (KO -> KRW, VI -> VND)
    selectCurrency(null);
    if (typeof onSelectLanguage === 'function') {
      onSelectLanguage(code);
    } else if (code !== activeCode) {
      setLanguage(code);
    }
    setOpen(false);
  };

  const handleOptionKeyDown = (event, index) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      optionRefs.current[(index + 1) % LANGUAGE_OPTIONS.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      optionRefs.current[(index - 1 + LANGUAGE_OPTIONS.length) % LANGUAGE_OPTIONS.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      optionRefs.current[LANGUAGE_OPTIONS.length - 1]?.focus();
    }
  };

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      const targetIdx = event.key === 'ArrowUp' ? LANGUAGE_OPTIONS.length - 1 : 0;
      window.requestAnimationFrame(() => optionRefs.current[targetIdx]?.focus());
    }
  };

  if (variant === 'inline') {
    return (
      <div
        className={`se-lang-inline ${className}`.trim()}
        role="group"
        aria-label={headingLabel}
      >
        {LANGUAGE_OPTIONS.map((opt) => {
          const isActive = opt.code === activeCode;
          return (
            <button
              key={opt.code}
              type="button"
              lang={opt.code}
              className={`se-lang-inline__btn ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => selectLanguage(opt.code)}
            >
              <FlagIcon code={opt.code} className="se-lang-inline__flag" />
              <span className="se-lang-inline__text">
                <strong>{opt.label}</strong>
                <small>{opt.currencyHint}</small>
              </span>
              <span className="se-lang-inline__check-circle" aria-hidden="true">
                {isActive && <Check size={12} strokeWidth={2.8} />}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  const rootClass = [
    'se-lang-selector',
    `se-lang-selector--${variant}`,
    open ? 'is-open' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={rootRef} className={rootClass}>
      <button
        ref={triggerRef}
        type="button"
        className="se-lang-selector__trigger"
        aria-label={ariaTriggerLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <FlagIcon code={activeCode} className="se-lang-selector__flag" />
        <span className="se-lang-selector__code">{activeShort}</span>
        <ChevronDown size={13} strokeWidth={1.7} className="se-lang-selector__chevron" aria-hidden="true" />
      </button>

      {open && (
        <div
          className="se-lang-selector__panel"
          id={menuId}
          style={{ right: `${popoverAlign.rightOffset}px` }}
        >
          <h3 className="se-lang-selector__heading">{headingLabel}</h3>
          <ul
            className="se-lang-selector__list"
            role="listbox"
            aria-label={headingLabel}
          >
            {LANGUAGE_OPTIONS.map((opt, idx) => {
              const isActive = opt.code === activeCode;
              return (
                <li key={opt.code} role="presentation">
                  <button
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    lang={opt.code}
                    aria-selected={isActive}
                    className={`se-lang-selector__option ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      selectLanguage(opt.code);
                      window.requestAnimationFrame(() =>
                        triggerRef.current?.focus({ preventScroll: true })
                      );
                    }}
                    onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                  >
                    <FlagIcon code={opt.code} className="se-lang-selector__option-flag" />
                    <span className="se-lang-selector__option-copy">
                      <span className="se-lang-selector__option-label">{opt.label}</span>
                      <em className="se-lang-selector__option-hint">{opt.currencyHint}</em>
                    </span>
                    <span className="se-lang-selector__check-badge" aria-hidden="true">
                      <Check size={12} strokeWidth={2.8} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
