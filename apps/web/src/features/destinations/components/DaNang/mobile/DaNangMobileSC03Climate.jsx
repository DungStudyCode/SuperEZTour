import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { DA_NANG_CLIMATE_DATA, getCurrentVietnamMonth } from '../../../data/climate/da-nang.climate';
import { getDaNangMediaSrc } from '../../../data/media/da-nang.media';
import {
  ClimateRainDaysIcon,
  ClimateRainfallIcon,
  ClimateThermometerIcon,
  TimelineWeatherIcon,
  resolveWeatherPreset,
} from '../../ClimateExplorer/ClimateExplorerIcons';

const RAIN_DROPS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 6.3 + 2) % 97}%`,
  delay: `${((i * 0.21) % 1.3).toFixed(2)}s`,
  dur: `${(0.75 + (i % 4) * 0.16).toFixed(2)}s`,
}));

// Distinct non-duplicated photographs for the 6 season chips (zero overlap with SC02!)
const SEASON_UNIQUE_MEDIA = Object.freeze({
  beach: { src: getDaNangMediaSrc('beach-non-nuoc-waves'), pos: '50% 56%' },
  family: { src: getDaNangMediaSrc('attraction-bana-french-village'), pos: '50% 45%' },
  golf: { src: getDaNangMediaSrc('holiday-coastal-golf'), pos: '50% 52%' },
  couple: { src: getDaNangMediaSrc('heritage-hoi-an-lanterns'), pos: '50% 46%' },
  discovery: { src: getDaNangMediaSrc('cave-marble-peaks'), pos: '50% 48%' },
  culture: { src: getDaNangMediaSrc('heritage-hue-citadel'), pos: '50% 44%' },
});

/**
 * WEB-DN-MOBILE-V2.1 — SC03 Signature Climate Explorer
 * - Uses DISTINCT sunrise beach photo (not city-arrival-panorama repeated 3×!)
 * - ALL 12 months fit inside 100% viewport width (active T12 NEVER clipped off-screen!)
 * - Compact SVG temperature trend curve + >=44px bar tap targets
 * - Clean 6×2 month grid + unique 2×3 season cards + jump-free Accordion
 */
export default function DaNangMobileSC03Climate({ lang = 'vi' }) {
  const isKo = lang === 'ko';
  const copy = DA_NANG_CLIMATE_DATA.copy[lang] || DA_NANG_CLIMATE_DATA.copy.vi;
  const months = DA_NANG_CLIMATE_DATA.months;
  const seasons = DA_NANG_CLIMATE_DATA.seasons;

  const [selectedMonth, setSelectedMonth] = useState(getCurrentVietnamMonth);
  const [selectedSeasonId, setSelectedSeasonId] = useState(null);
  const [openTipId, setOpenTipId] = useState('wardrobe');

  const activeMonth = useMemo(
    () => months.find((m) => m.month === selectedMonth) || months[0],
    [months, selectedMonth]
  );
  const selectedSeason = useMemo(
    () => seasons.find((s) => s.id === selectedSeasonId) || null,
    [seasons, selectedSeasonId]
  );
  const recommendedSet = useMemo(
    () => new Set(selectedSeason?.months || []),
    [selectedSeason]
  );

  const maxRain = useMemo(() => Math.max(1, ...months.map((m) => m.rainfallMm || 0)), [months]);
  const minTemp = useMemo(() => Math.min(...months.map((m) => m.avgTempC)) - 1.5, [months]);
  const maxTemp = useMemo(() => Math.max(...months.map((m) => m.avgTempC)) + 1.5, [months]);

  // Smooth SVG temperature polyline spanning 100% width across 12 equal columns
  const tempPolyline = useMemo(() => {
    const span = Math.max(1, maxTemp - minTemp);
    return months
      .map((m, i) => {
        const x = ((i + 0.5) / 12) * 300;
        const y = 34 - ((m.avgTempC - minTemp) / span) * 26;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [months, minTemp, maxTemp]);

  const mCopy = activeMonth[lang] || activeMonth.vi;
  const rainIntensity = activeMonth.atmosphere?.rainIntensity || 0;
  const tips = DA_NANG_CLIMATE_DATA.tipsBySeason?.[activeMonth.seasonKey]?.[lang] || [];
  const citation = DA_NANG_CLIMATE_DATA.source[lang]?.citation || '';

  return (
    <section className="dnm-sc03" aria-label={copy.ariaLabel}>
      {/* Distinct Climate Panorama with lightweight weather mood & rain particles */}
      <div className="dnm-climate-pano">
        <img
          src={DA_NANG_CLIMATE_DATA.media.openingPanorama}
          alt={copy.opening?.alt || 'Da Nang climate'}
          style={{
            filter: activeMonth.atmosphere?.filter || 'none',
            transform: `scale(${1 + (activeMonth.month % 3) * 0.01})`,
          }}
          loading="lazy"
        />
        <div
          className="dnm-climate-mood"
          style={{ background: activeMonth.atmosphere?.skyTint || 'transparent' }}
          aria-hidden="true"
        />
        {rainIntensity > 0.15 && (
          <div className="dnm-rain-layer" style={{ opacity: Math.min(0.85, rainIntensity + 0.15) }} aria-hidden="true">
            {RAIN_DROPS.map((d, i) => (
              <span
                key={i}
                className="dnm-rain-drop"
                style={{ left: d.left, animationDelay: d.delay, animationDuration: d.dur }}
              />
            ))}
          </div>
        )}
        <div className="dnm-climate-pano-overlay">
          <p className="dnm-eyebrow" style={{ marginBottom: 4 }}>
            {copy.opening?.kicker || 'CLIMATE & SEASONS'} · {mCopy.name}
          </p>
          <h2 className="dnm-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(1.55rem, 6.8vw, 2.05rem)' }}>
            {mCopy.seasonBadge}
          </h2>
          <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.94rem', marginTop: 6 }}>
            {mCopy.sightseeing}
          </p>
        </div>
      </div>

      {/* 3-Metric WMO Stats */}
      <div className="dnm-climate-stats">
        <div className="dnm-climate-stat">
          <ClimateThermometerIcon size={20} />
          <span className="dnm-climate-stat-val">{activeMonth.avgTempC}°C</span>
          <span className="dnm-climate-stat-lbl">{isKo ? '평균 기온' : 'Nhiệt độ TB'}</span>
        </div>
        <div className="dnm-climate-stat">
          <ClimateRainfallIcon size={20} />
          <span className="dnm-climate-stat-val">{activeMonth.rainfallMm}mm</span>
          <span className="dnm-climate-stat-lbl">{isKo ? '월 강수량' : 'Lượng mưa'}</span>
        </div>
        <div className="dnm-climate-stat">
          <ClimateRainDaysIcon size={20} />
          <span className="dnm-climate-stat-val">{activeMonth.rainyDays}{isKo ? '일' : 'd'}</span>
          <span className="dnm-climate-stat-lbl">{isKo ? '강수 일수' : 'Ngày mưa'}</span>
        </div>
      </div>

      {/* Compact 6×2 Month Grid (ALL 12 months visible simultaneously, zero off-screen clipping!) */}
      <div className="dnm-month-grid" role="tablist" aria-label={isKo ? '월 선택' : 'Chọn tháng'}>
        {months.map((m) => {
          const isActive = m.month === selectedMonth;
          const isRec = recommendedSet.has(m.month);
          const preset = resolveWeatherPreset(m);
          return (
            <button
              key={m.month}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`dnm-month-cell${isActive ? ' is-active' : ''}${isRec && !isActive ? ' is-recommended' : ''}`}
              onClick={() => setSelectedMonth(m.month)}
            >
              <TimelineWeatherIcon preset={preset} size={18} />
              <span>{isKo ? `${m.month}월` : `T${m.month}`}</span>
            </button>
          );
        })}
      </div>

      {/* Full-Width 12-Month Fitted Chart (NO horizontal scroll hiding T12!) */}
      <div className="dnm-chart-wrap">
        <div className="dnm-chart-head">
          <strong>{isKo ? '연간 강수량 · 기온 추이' : 'Biểu đồ cả năm (Mưa & Nhiệt độ)'}</strong>
          <span className="dnm-chart-active-badge">
            {mCopy.name}: {activeMonth.rainfallMm}mm · {activeMonth.avgTempC}°C
          </span>
        </div>

        {/* SVG temperature trend curve */}
        <svg viewBox="0 0 300 40" className="dnm-temp-svg" aria-hidden="true">
          <polyline
            fill="none"
            stroke="#E4B75B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={tempPolyline}
          />
          {months.map((m, i) => {
            if (m.month !== selectedMonth) return null;
            const span = Math.max(1, maxTemp - minTemp);
            const cx = ((i + 0.5) / 12) * 300;
            const cy = 34 - ((m.avgTempC - minTemp) / span) * 26;
            return <circle key={m.month} cx={cx} cy={cy} r="4.5" fill="#FF681E" stroke="#FFFFFF" strokeWidth="1.5" />;
          })}
        </svg>

        {/* 12 equal-width bar columns, >= 48px tall touch targets */}
        <div className="dnm-chart-bars">
          {months.map((m) => {
            const hPct = Math.max(8, Math.round((m.rainfallMm / maxRain) * 100));
            const active = m.month === selectedMonth;
            const rec = recommendedSet.has(m.month);
            return (
              <button
                key={m.month}
                type="button"
                className={`dnm-bar-col${active ? ' is-active' : ''}`}
                aria-label={`${isKo ? `${m.month}월` : `Tháng ${m.month}`}: ${m.rainfallMm}mm`}
                onClick={() => setSelectedMonth(m.month)}
              >
                <span className="dnm-bar-track">
                  <span
                    className="dnm-bar-fill"
                    style={{
                      height: `${hPct}%`,
                      background: active ? '#FF681E' : rec ? '#E4B75B' : 'rgba(12, 31, 56, 0.18)',
                    }}
                  />
                </span>
                <span className="dnm-bar-lbl">{m.month}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Find Your Perfect Season — 2×3 Unique Photography */}
      <div style={{ padding: '26px var(--dnm-pad-x) 0' }}>
        <p className="dnm-eyebrow dnm-eyebrow--dark">{isKo ? 'PERFECT SEASON' : 'MÙA ĐẸP NHẤT'}</p>
        <h3 className="dnm-h2" style={{ fontSize: 'clamp(1.42rem, 6.2vw, 1.85rem)' }}>
          {isKo ? '여행 테마에 맞는 시기 찾기' : 'Chọn trải nghiệm để gợi ý tháng'}
        </h3>
      </div>
      <div className="dnm-season-grid">
        {seasons.map((s) => {
          const media = SEASON_UNIQUE_MEDIA[s.id] || DA_NANG_CLIMATE_DATA.media.seasonCards[s.id];
          const sc = s[lang] || s.vi;
          const isSel = selectedSeasonId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              className={`dnm-season-card${isSel ? ' is-selected' : ''}`}
              onClick={() => setSelectedSeasonId(isSel ? null : s.id)}
            >
              {media?.src && (
                <img
                  src={media.src}
                  alt={sc.title}
                  style={{ objectPosition: media.pos || media.position || '50% 50%' }}
                  loading="lazy"
                />
              )}
              <div className="dnm-season-card-overlay">
                <span>{sc.title}</span>
                <span style={{ fontSize: '0.72rem', color: '#E4B75B', marginTop: 2 }}>{sc.period}</span>
              </div>
            </button>
          );
        })}
      </div>
      {selectedSeason && (
        <div
          style={{
            margin: '12px var(--dnm-pad-x) 0',
            padding: 14,
            borderRadius: 14,
            background: '#FFF9EB',
            border: '1px solid #E4B75B',
            fontSize: '0.9rem',
            lineHeight: 1.5,
            color: 'var(--dnm-ink)',
          }}
        >
          <strong>{selectedSeason[lang]?.title} · {selectedSeason[lang]?.period}: </strong>
          {selectedSeason[lang]?.rationale}
        </div>
      )}

      {/* Travel Tips Accordion */}
      <div style={{ padding: '26px var(--dnm-pad-x) 0' }}>
        <p className="dnm-eyebrow dnm-eyebrow--dark">{isKo ? 'TRAVEL TIPS' : 'CẨM NANG THEO THÁNG'}</p>
        <h3 className="dnm-h2" style={{ fontSize: 'clamp(1.42rem, 6.2vw, 1.85rem)' }}>
          {mCopy.name} {isKo ? '여행 준비 가이드' : 'cần lưu ý gì?'}
        </h3>
      </div>
      <div className="dnm-accordion">
        {tips.map((tip) => {
          const isOpen = openTipId === tip.id;
          return (
            <div className="dnm-acc-item" key={tip.id}>
              <button
                type="button"
                className="dnm-acc-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenTipId(isOpen ? null : tip.id)}
              >
                <span>{tip.title}</span>
                {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              {isOpen && (
                <div className="dnm-acc-body">
                  <strong style={{ color: 'var(--dnm-ink)', display: 'block', marginBottom: 4 }}>
                    {tip.summary}
                  </strong>
                  <span>{tip.detail}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {citation && (
        <p style={{ margin: '18px var(--dnm-pad-x) 0', fontSize: '0.76rem', lineHeight: 1.5, color: 'var(--dnm-ink-muted)' }}>
          {citation}
        </p>
      )}
    </section>
  );
}
