import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

const WEEKDAYS = {
  ko: ['일', '월', '화', '수', '목', '금', '토'],
  vi: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
};

function toIsoDate(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function todayIso() {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseIso(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, month: m - 1, day: d };
}

function formatDisplayDate(iso, locale) {
  const parsed = parseIso(iso);
  if (!parsed) return '';
  if (locale === 'ko') {
    return `${parsed.year}.${String(parsed.month + 1).padStart(2, '0')}.${String(parsed.day).padStart(2, '0')}`;
  }
  return `${String(parsed.day).padStart(2, '0')}/${String(parsed.month + 1).padStart(2, '0')}/${parsed.year}`;
}

function formatMonthTitle(year, monthIndex, locale) {
  if (locale === 'ko') return `${year}년 ${monthIndex + 1}월`;
  return `Tháng ${monthIndex + 1}, ${year}`;
}

export default function SignatureDatePicker({
  id,
  value,
  minDate,
  locale = 'ko',
  placeholder,
  onChange,
}) {
  const rootRef = useRef(null);
  const effectiveMin = minDate || todayIso();
  const initialRef = parseIso(value) || parseIso(effectiveMin) || {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
  };

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialRef.year);
  const [viewMonth, setViewMonth] = useState(initialRef.month);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const cells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const grid = [];
    for (let i = 0; i < firstWeekday; i += 1) grid.push(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toIsoDate(viewYear, viewMonth, day);
      grid.push({
        day,
        iso,
        disabled: iso < effectiveMin,
        isToday: iso === todayIso(),
        isSelected: iso === value,
      });
    }
    return grid;
  }, [viewYear, viewMonth, effectiveMin, value]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear(y => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear(y => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleToggle = () => {
    if (!open) {
      const target = parseIso(value) || parseIso(effectiveMin);
      if (target) {
        setViewYear(target.year);
        setViewMonth(target.month);
      }
    }
    setOpen(prev => !prev);
  };

  const displayText = formatDisplayDate(value, locale);
  const fallbackPlaceholder = placeholder || (locale === 'ko' ? '출발 날짜 선택' : 'Chọn ngày khởi hành');

  return (
    <div className={`pa3-datepicker${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        id={id}
        type="button"
        className={`pa3-date-trigger${value ? ' has-value' : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={handleToggle}
      >
        <span className="pa3-date-trigger-main">
          <Calendar size={15} className="pa3-date-trigger-icon" aria-hidden="true" />
          <span>{displayText || fallbackPlaceholder}</span>
        </span>
        <span className="pa3-date-trigger-actions">
          {value && (
            <span
              role="button"
              tabIndex={0}
              className="pa3-date-clear"
              aria-label={locale === 'ko' ? '날짜 초기화' : 'Xóa ngày'}
              onClick={(event) => {
                event.stopPropagation();
                onChange('');
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  event.stopPropagation();
                  onChange('');
                }
              }}
            >
              <X size={13} />
            </span>
          )}
          <ChevronDown size={15} className="pa3-date-chevron" aria-hidden="true" />
        </span>
      </button>

      {open && (
        <div
          className="pa3-cal-popover"
          role="dialog"
          aria-label={locale === 'ko' ? '출발 날짜 선택 달력' : 'Lịch chọn ngày khởi hành'}
        >
          <div className="pa3-cal-head">
            <button
              type="button"
              className="pa3-cal-nav"
              aria-label={locale === 'ko' ? '이전 달' : 'Tháng trước'}
              onClick={goPrevMonth}
            >
              <ChevronLeft size={16} />
            </button>
            <strong className="pa3-cal-title">{formatMonthTitle(viewYear, viewMonth, locale)}</strong>
            <button
              type="button"
              className="pa3-cal-nav"
              aria-label={locale === 'ko' ? '다음 달' : 'Tháng sau'}
              onClick={goNextMonth}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="pa3-cal-weekdays" aria-hidden="true">
            {(WEEKDAYS[locale] ?? WEEKDAYS.ko).map(day => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="pa3-cal-grid" role="grid">
            {cells.map((cell, idx) => (
              cell ? (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={cell.disabled}
                  className={[
                    'pa3-cal-day',
                    cell.isToday ? 'is-today' : '',
                    cell.isSelected ? 'is-selected' : '',
                  ].filter(Boolean).join(' ')}
                  aria-pressed={cell.isSelected}
                  onClick={() => {
                    onChange(cell.iso);
                    setOpen(false);
                  }}
                >
                  {cell.day}
                </button>
              ) : (
                <span key={`empty-${idx}`} className="pa3-cal-empty" aria-hidden="true" />
              )
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
