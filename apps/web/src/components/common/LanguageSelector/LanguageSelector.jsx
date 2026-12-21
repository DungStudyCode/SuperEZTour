import {selectCurrency} from '../../../features/commerce/displayCurrency.js';
import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2 } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import './LanguageSelector.css';

const LANGUAGE_OPTIONS = Object.freeze([
  Object.freeze({ code: 'ko', shortLabel: 'KO', label: '한국어' }),
  Object.freeze({ code: 'vi', shortLabel: 'VI', label: 'Tiếng Việt' }),
]);

export default function LanguageSelector({
  variant = 'header',
  onSelectLanguage,
  className = '',
  idPrefix,
}) {
  const { isKorean, setLanguage, currency } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const generatedId = useId();
  const menuId = `${idPrefix || generatedId}-lang-menu`;
  const activeCode = isKorean ? 'ko' : 'vi';
  const activeShort = isKorean ? 'KO' : 'VI';
  const selectorLabel = isKorean ? '언어 선택' : 'Ngôn ngữ';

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
        aria-label={selectorLabel}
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
              <span>{opt.label}</span>
              {isActive && <Check size={14} className="se-lang-inline__check" aria-hidden="true" />}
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
        aria-label={`${selectorLabel} · ${activeShort}`}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <Globe2 size={17} className="se-lang-selector__globe" aria-hidden="true" />
        <span className="se-lang-selector__code">{activeShort}</span>
        <ChevronDown size={13} className="se-lang-selector__chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="se-lang-selector__panel" id={menuId}>
        <ul style={{listStyle:'none',padding:0,margin:0}}
          role="listbox"
          aria-label={selectorLabel}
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
                    triggerRef.current?.focus({ preventScroll: true });
                    selectLanguage(opt.code);
                  }}
                  onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                >
                  <span className="se-lang-selector__option-label">{opt.label}</span>
                  {isActive && (
                    <Check
                      size={15}
                      strokeWidth={2.4}
                      className="se-lang-selector__check"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        <div role="group" aria-label={isKorean?'통화':'Tiền tệ'} style={{display:'flex',borderTop:'1px solid #ddd'}}>
          {['KRW','VND'].map(code=><button type="button" key={code} aria-pressed={currency===code}
            className="se-lang-selector__option" style={{justifyContent:"center",gap:3,paddingInline:4}} onClick={()=>{selectCurrency(code);setOpen(false);triggerRef.current?.focus()}}>
            {code}{currency===code&&<Check size={14} aria-hidden="true"/>}
          </button>)}
        </div>
        </div>
      )}
    </div>
  );
}
