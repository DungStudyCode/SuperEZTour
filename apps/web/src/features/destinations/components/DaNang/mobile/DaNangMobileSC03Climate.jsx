import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { DA_NANG_CLIMATE_DATA, getCurrentVietnamMonth } from '../../../data/climate/da-nang.climate';
import {
  ClimateRainDaysIcon,
  ClimateRainfallIcon,
  ClimateThermometerIcon,
  TimelineWeatherIcon,
  resolveWeatherPreset,
} from '../../ClimateExplorer/ClimateExplorerIcons';

const RAIN_DROPS = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 5.7 + 2) % 98}%`,
  delay: `${((i * 0.23) % 1.4).toFixed(2)}s`,
  dur: `${(0.75 + (i % 5) * 0.14).toFixed(2)}s`,
}));

/**
 * WEB-DN-MOBILE-V2 — SC03 Signature Climate Explorer (Mobile Vertical Experience)
 * Reuses 100% canonical WMO 1991-2020 data, zero image reload flicker,
 * lightweight CSS weather particles, interactive 12-month bar chart,
 * synced month timeline, 2×3 season cards, and jump-free travel tips accordion.
 */
export default function DaNangMobileSC03Climate({ lang = 'vi' }) {
  const isKo = lang === 'ko';
  const copy = DA_NANG_CLIMATE_DATA.copy[lang] || DA_NANG_CLIMATE_DATA.copy.vi;
  const months = DA_NANG_CLIMATE_DATA.months;
  const seasons = DA_NANG_CLIMATE_DATA.seasons;

  const [selectedMonth, setSelectedMonth] = useState(getCurrentVietnamMonth);
  const [selectedSeasonId, setSelectedSeasonId] = useState(null);
  const [openTipId, setOpenTipId] = useState('wardrobe');
  const monthRefs = useRef({});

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

  const maxRain = useMemo(
    () => Math.max(1, ...months.map((m) => m.rainfallMm || 0)),
    [months]
  );

  useEffect(() => {
    const btn = monthRefs.current[selectedMonth];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selectedMonth]);

  const mCopy = activeMonth[lang] || activeMonth.vi;
  const rainIntensity = activeMonth.atmosphere?.rainIntensity || 0;
  const tips = DA_NANG_CLIMATE_DATA.tipsBySeason?.[activeMonth.seasonKey]?.[lang] || [];
  const citation = DA_NANG_CLIMATE_DATA.source[lang]?.citation || '';

  return (
    <section className="dnm-sc03" aria-label={copy.ariaLabel}>
      {/* 6.1 Persistent Climate Panorama + Lightweight Weather Particles */}
      <div className="dnm-climate-pano">
        <img
          src={DA_NANG_CLIMATE_DATA.media.explorerPanorama}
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
          <h2 className="dnm-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(1.6rem, 7vw, 2.15rem)' }}>
            {mCopy.seasonBadge}
          </h2>
          <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.94rem', marginTop: 6 }}>
            {mCopy.sightseeing}
          </p>
        </div>
      </div>

      {/* 6.2 Compact 3-Metric Climate Statistics */}
      <div className="dnm-climate-stats">
        <div className="dnm-climate-stat">
          <ClimateThermometerIcon size={20} />
          <span className="dnm-climate-stat-val">{activeMonth.avgTempC}°C</span>
          <span className="dnm-climate-stat-lbl">
            {isKo ? '평균 기온' : 'Nhiệt độ TB'}
          </span>
        </div>
        <div className="dnm-climate-stat">
          <ClimateRainfallIcon size={20} />
          <span className="dnm-climate-stat-val">{activeMonth.rainfallMm}mm</span>
          <span className="dnm-climate-stat-lbl">
            {isKo ? '월 강수량' : 'Lượng mưa'}
          </span>
        </div>
        <div className="dnm-climate-stat">
          <ClimateRainDaysIcon size={20} />
          <span className="dnm-climate-stat-val">{activeMonth.rainyDays}{isKo ? '일' : 'd'}</span>
          <span className="dnm-climate-stat-lbl">
            {isKo ? '강수 일수' : 'Ngày mưa'}
          </span>
        </div>
      </div>

      {/* 6.4 Touch Month Timeline with Signature Weather Icons */}
      <div className="dnm-month-strip" role="tablist" aria-label={isKo ? '월 선택' : 'Chọn tháng'}>
        {months.map((m) => {
          const isActive = m.month === selectedMonth;
          const isRec = recommendedSet.has(m.month);
          const preset = resolveWeatherPreset(m);
          return (
            <button
              key={m.month}
              ref={(el) => { monthRefs.current[m.month] = el; }}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`dnm-month-pill${isActive ? ' is-active' : ''}${isRec && !isActive ? ' is-recommended' : ''}`}
              onClick={() => setSelectedMonth(m.month)}
            >
              <TimelineWeatherIcon preset={preset} size={22} />
              <span>{isKo ? `${m.month}월` : `T${m.month}`}</span>
            </button>
          );
        })}
      </div>

      {/* 6.3 Interactive 12-Month Rainfall & Temp Chart (horizontal touch-scroll, clamped active tooltip) */}
      <div className="dnm-chart-wrap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10, padding: '0 4px' }}>
          <strong style={{ fontSize: '0.94rem' }}>
            {isKo ? '12개월 강수량 · 기온' : 'Biểu đồ 12 tháng (Mưa & Nhiệt độ)'}
          </strong>
          <span style={{ fontSize: '0.78rem', color: 'var(--dnm-gold-deep)', fontWeight: 700 }}>
            {mCopy.name}: {activeMonth.highTempC}° / {activeMonth.lowTempC}°C
          </span>
        </div>
        <div className="dnm-chart-scroll">
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, minWidth: 440, height: 126, padding: '14px 4px 4px' }}>
            {months.map((m) => {
              const hPct = Math.max(8, Math.round((m.rainfallMm / maxRain) * 86));
              const active = m.month === selectedMonth;
              const rec = recommendedSet.has(m.month);
              return (
                <button
                  key={m.month}
                  type="button"
                  onClick={() => setSelectedMonth(m.month)}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: 4,
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    height: '100%',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: '0.68rem', color: active ? '#0C1F38' : '#7B8B9E', fontWeight: active ? 700 : 500 }}>
                    {active ? m.rainfallMm : ''}
                  </span>
                  <span
                    style={{
                      width: '100%',
                      height: `${hPct}%`,
                      borderRadius: '6px 6px 2px 2px',
                      background: active
                        ? '#FF681E'
                        : rec
                          ? '#E4B75B'
                          : 'rgba(12, 31, 56, 0.16)',
                      transition: 'background 0.25s ease',
                    }}
                  />
                  <span style={{ fontSize: '0.72rem', fontWeight: active ? 700 : 500, color: active ? '#0C1F38' : '#4C5D73' }}>
                    {m.month}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 6.5 Find Your Perfect Season — 2×3 Photographic Grid */}
      <div style={{ padding: '28px var(--dnm-pad-x) 0' }}>
        <p className="dnm-eyebrow dnm-eyebrow--dark">{isKo ? 'PERFECT SEASON' : 'MÙA ĐẸP NHẤT'}</p>
        <h3 className="dnm-h2" style={{ fontSize: 'clamp(1.45rem, 6.4vw, 1.9rem)' }}>
          {isKo ? '여행 테마에 맞는 시기 찾기' : 'Chọn trải nghiệm để gợi ý tháng'}
        </h3>
      </div>
      <div className="dnm-season-grid">
        {seasons.map((s) => {
          const media = DA_NANG_CLIMATE_DATA.media.seasonCards[s.id];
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
                <img src={media.src} alt={sc.title} style={{ objectPosition: media.position }} loading="lazy" />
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

      {/* 6.6 Travel Tips Accordion */}
      <div style={{ padding: '28px var(--dnm-pad-x) 0' }}>
        <p className="dnm-eyebrow dnm-eyebrow--dark">{isKo ? 'TRAVEL TIPS' : 'CẨM NANG THEO THÁNG'}</p>
        <h3 className="dnm-h2" style={{ fontSize: 'clamp(1.45rem, 6.4vw, 1.9rem)' }}>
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

      {/* Source citation */}
      {citation && (
        <p
          style={{
            margin: '20px var(--dnm-pad-x) 0',
            fontSize: '0.76rem',
            lineHeight: 1.5,
            color: 'var(--dnm-ink-muted)',
          }}
        >
          {citation}
        </p>
      )}
    </section>
  );
}
