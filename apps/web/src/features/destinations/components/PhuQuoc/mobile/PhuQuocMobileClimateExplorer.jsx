import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, CloudRain, Sun, X } from 'lucide-react';
import { useLanguage } from '../../../../../context/LanguageContext';
import { getCurrentVietnamMonth } from '../../../data/climate/da-nang.climate';
import { PHU_QUOC_CLIMATE_DATA } from '../../../data/climate/phu-quoc.climate';
import { readPhuQuocSession, writePhuQuocSession } from '../phuQuocSessionState';
import './PhuQuocMobileClimateExplorer.css';

/**
 * WEB-PQ-MOBILE-V2.2 — Dedicated Phu Quoc SC03 Mobile Climate Explorer (`<= 767px`)
 *
 * Replaces pinned desktop multi-scene timeline on phones with ONE clean natural-scroll flow:
 *  - State A (`weather`): Panorama + Prev/Next + 4×3 month picker popup + 3-metric strip + 12-month chart
 *  - State B (`seasons`): 2-col visual experience grid highlighting matching months + inline rationale
 *  - State C (`guide`): Seasonal lifestyle photo + smooth expandable accordion synced to `selectedMonth`
 * Zero GSAP pin · Zero nested scrollbars · Zero fabricated figures (WMO 48917 / QCVN 02:2022/BXD).
 */
export default function PhuQuocMobileClimateExplorer({ climateData = PHU_QUOC_CLIMATE_DATA }) {
  const { isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';
  const copy = climateData.copy[locale] || climateData.copy.ko;
  const months = climateData.months || [];
  const seasons = climateData.seasons || [];
  const tipsBySeason = climateData.tipsBySeason || {};
  const chartCfg = climateData.chartConfig || { maxRain: 600, minTemp: 22, maxTemp: 33 };

  const [tab, setTab] = useState(() => readPhuQuocSession().climateTab || 'weather'); // 'weather' | 'seasons' | 'guide'
  const [selectedMonth, setSelectedMonth] = useState(
    () => readPhuQuocSession().climateMonth || getCurrentVietnamMonth() || 1
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeSeasonId, setActiveSeasonId] = useState(seasons[0]?.id || 'islandSea');
  const [openTipId, setOpenTipId] = useState('wardrobe');

  useEffect(() => {
    writePhuQuocSession({ climateTab: tab, climateMonth: selectedMonth });
  }, [tab, selectedMonth]);

  const monthData = useMemo(
    () => months.find((m) => m.month === selectedMonth) || months[0],
    [months, selectedMonth]
  );
  const mCopy = monthData?.[locale] || monthData?.ko || {};
  const activeSeason = useMemo(
    () => seasons.find((s) => s.id === activeSeasonId) || seasons[0],
    [seasons, activeSeasonId]
  );
  const seasonCopy = activeSeason?.[locale] || activeSeason?.ko || {};
  const matchedSet = useMemo(() => new Set(activeSeason?.months || []), [activeSeason]);

  const tips = useMemo(() => {
    const group = tipsBySeason[monthData?.seasonKey] || tipsBySeason.dry;
    return group?.[locale] || group?.ko || [];
  }, [tipsBySeason, monthData?.seasonKey, locale]);

  const tempPolylinePoints = useMemo(() => {
    const minT = chartCfg.minTemp ?? 22;
    const maxT = chartCfg.maxTemp ?? 33;
    const span = Math.max(1, maxT - minT);
    return months
      .map((m, idx) => {
        const x = ((idx + 0.5) / 12) * 100;
        const y = 84 - ((m.avgTempC - minT) / span) * 66;
        return `${x.toFixed(1)},${Math.max(8, Math.min(88, y)).toFixed(1)}`;
      })
      .join(' ');
  }, [months, chartCfg.minTemp, chartCfg.maxTemp]);

  const stepMonth = (delta) => {
    setSelectedMonth((prev) => {
      const next = ((prev - 1 + delta + 12) % 12) + 1;
      return next;
    });
  };

  const tabLabels = isKorean
    ? [
        { id: 'weather', label: '날씨' },
        { id: 'seasons', label: '체험 찾기' },
        { id: 'guide', label: '여행 팁' },
      ]
    : [
        { id: 'weather', label: 'Thời tiết' },
        { id: 'seasons', label: 'Trải nghiệm' },
        { id: 'guide', label: 'Cẩm nang' },
      ];

  const seasonCardImg =
    climateData.media?.seasonCards?.[activeSeason?.icon || activeSeason?.id]?.src ||
    climateData.media?.explorerPanorama;

  const isRainy = (monthData?.rainfallMm || 0) >= 220;

  return (
    <section
      className="pqmc"
      data-scene="climate"
      aria-label={copy.ariaLabel}
    >
      <header className="pqmc__header">
        <span className="pqmc__eyebrow">{copy.explorer?.kicker || 'YOUR PERFECT SEASON'}</span>
        <h2 className="pqmc__title">
          {String(copy.explorer?.heading || '').replace('\n', ' ')}
        </h2>
        <p className="pqmc__lead">
          {isKorean
            ? '30년 기후 평년값(WMO 48917)을 기준으로 월별 날씨와 추천 시기를 한눈에 살펴보세요.'
            : 'Tra cứu nhanh thời tiết 12 tháng, mùa trải nghiệm đẹp nhất và cẩm nang chuẩn bị theo WMO 48917.'}
        </p>
      </header>

      {/* Single Clean 3-State Segmented Control */}
      <div className="pqmc__segmented" role="tablist" aria-label={copy.navAria}>
        {tabLabels.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`pqmc__seg-btn${tab === t.id ? ' is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Shared Month Stepper + 4x3 Picker Trigger */}
      <div className="pqmc__month-bar">
        <button
          type="button"
          className="pqmc__step-btn"
          onClick={() => stepMonth(-1)}
          aria-label={copy.tips?.prevMonthAria || 'Previous month'}
        >
          <ChevronLeft size={19} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="pqmc__picker-btn"
          onClick={() => setPickerOpen(true)}
          aria-label={copy.tips?.openPickerAria || 'Open 12-month picker'}
        >
          <CalendarDays size={16} color="#087f8c" aria-hidden="true" />
          <span>{mCopy.name}</span>
          <span style={{ color: '#087f8c', fontSize: '0.78rem' }}>
            {monthData?.avgTempC?.toFixed(1)}°C
          </span>
          <ChevronDown size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="pqmc__step-btn"
          onClick={() => stepMonth(1)}
          aria-label={copy.tips?.nextMonthAria || 'Next month'}
        >
          <ChevronRight size={19} aria-hidden="true" />
        </button>
      </div>

      {/* ═══ STATE A: WEATHER EXPLORER ═══ */}
      {tab === 'weather' && monthData && (
        <div role="tabpanel">
          <div className="pqmc__pano">
            <img
              src={climateData.media?.explorerPanorama}
              alt={copy.opening?.alt || mCopy.name}
              style={{ filter: monthData.atmosphere?.filter || 'none' }}
              loading="lazy"
            />
            <div
              className="pqmc__pano-rain"
              style={{ '--pqmc-rain': String(monthData.atmosphere?.rainIntensity || 0) }}
              aria-hidden="true"
            />
            <div className="pqmc__pano-scrim" aria-hidden="true" />
            <div className="pqmc__pano-top">
              <span className="pqmc__season-pill">
                {isRainy ? <CloudRain size={13} aria-hidden="true" /> : <Sun size={13} aria-hidden="true" />}
                <span>{mCopy.seasonBadge}</span>
              </span>
            </div>
            <div className="pqmc__pano-bottom">
              <div>
                <span className="pqmc__pano-month">{mCopy.name}</span>
                <span className="pqmc__pano-en">{mCopy.enName}</span>
              </div>
              <p className="pqmc__pano-note">{mCopy.note}</p>
            </div>
          </div>

          <div className="pqmc__metrics">
            <div className="pqmc__metric">
              <span className="pqmc__metric-label">{copy.explorer?.avgTempLabel}</span>
              <span className="pqmc__metric-val">{monthData.avgTempC.toFixed(1)}°</span>
              <span className="pqmc__metric-sub">
                {monthData.lowTempC.toFixed(1)}° · {monthData.highTempC.toFixed(1)}°C
              </span>
            </div>
            <div className="pqmc__metric">
              <span className="pqmc__metric-label">{copy.explorer?.rainfallLabel}</span>
              <span className="pqmc__metric-val">{monthData.rainfallMm}</span>
              <span className="pqmc__metric-sub">mm</span>
            </div>
            <div className="pqmc__metric">
              <span className="pqmc__metric-label">{copy.explorer?.rainDaysLabel}</span>
              <span className="pqmc__metric-val">
                {monthData.rainyDays}
                {copy.explorer?.rainDayUnit || ''}
              </span>
              <span className="pqmc__metric-sub">{copy.explorer?.rainDaysSub}</span>
            </div>
          </div>

          {/* Full-Width Interactive 12-Month Chart + SVG Temp Line */}
          <div className="pqmc__chart-card">
            <div className="pqmc__chart-head">
              <span>{copy.explorer?.chartTitle}</span>
              <span className="pqmc__chart-tip">
                {mCopy.name}: {monthData.rainfallMm}mm · {monthData.avgTempC.toFixed(1)}°
              </span>
            </div>
            <div className="pqmc__chart-plot">
              <svg
                className="pqmc__chart-svg"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polyline
                  points={tempPolylinePoints}
                  fill="none"
                  stroke="#E7AD68"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <div className="pqmc__chart-bars" role="group" aria-label={copy.explorer?.timelineAria}>
                {months.map((m) => {
                  const pct = Math.max(10, Math.round((m.rainfallMm / (chartCfg.maxRain || 600)) * 84));
                  const isActive = m.month === selectedMonth;
                  return (
                    <button
                      key={m.month}
                      type="button"
                      className={`pqmc__bar-btn${isActive ? ' is-active' : ''}${matchedSet.has(m.month) ? ' is-match' : ''}`}
                      onClick={() => setSelectedMonth(m.month)}
                      aria-label={`${m.month} ${m.rainfallMm}mm ${m.avgTempC}°C`}
                      aria-pressed={isActive}
                    >
                      <span className="pqmc__bar-fill" style={{ height: `${pct}%` }} />
                      <span className="pqmc__bar-label">{m.month}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pqmc__insights">
            <div className="pqmc__insight-row">
              <strong>{copy.explorer?.sightseeingLabel}</strong>
              <p>{mCopy.sightseeing}</p>
            </div>
            <div className="pqmc__insight-row">
              <strong>{copy.explorer?.swimmingLabel}</strong>
              <p>{mCopy.swimming}</p>
            </div>
            <div className="pqmc__insight-row">
              <strong>{copy.explorer?.activitiesLabel}</strong>
              <p>{mCopy.activities}</p>
            </div>
          </div>
        </div>
      )}

      {/* ═══ STATE B: FIND YOUR SEASON ═══ */}
      {tab === 'seasons' && (
        <div role="tabpanel">
          <div className="pqmc__season-grid">
            {seasons.map((s) => {
              const sc = s[locale] || s.ko || {};
              const img = climateData.media?.seasonCards?.[s.icon || s.id]?.src || climateData.media?.explorerPanorama;
              const active = s.id === activeSeason?.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`pqmc__season-card${active ? ' is-active' : ''}`}
                  onClick={() => setActiveSeasonId(s.id)}
                  aria-pressed={active}
                >
                  <img src={img} alt={sc.title} loading="lazy" />
                  <div className="pqmc__season-card-copy">
                    <strong>{sc.title}</strong>
                    <span>{sc.period}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {activeSeason && (
            <div className="pqmc__season-result">
              <h3>
                {seasonCopy.title} · {seasonCopy.period}
              </h3>
              <p>{seasonCopy.rationale}</p>
              <div className="pqmc__month-chips">
                {(activeSeason.months || []).map((mo) => (
                  <button
                    key={mo}
                    type="button"
                    className={`pqmc__month-chip${mo === selectedMonth ? ' is-selected' : ''}`}
                    onClick={() => {
                      setSelectedMonth(mo);
                      setTab('weather');
                    }}
                  >
                    {isKorean ? `${mo}월` : `Tháng ${mo}`}
                  </button>
                ))}
              </div>
              <p style={{ marginTop: 10, marginBottom: 0, fontSize: '0.78rem', color: '#e7ad68' }}>
                {seasonCopy.activities}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ═══ STATE C: TRAVEL GUIDE ═══ */}
      {tab === 'guide' && (
        <div role="tabpanel">
          <div className="pqmc__pano" style={{ aspectRatio: '16 / 9' }}>
            <img src={seasonCardImg} alt={mCopy.seasonBadge || mCopy.name} loading="lazy" />
            <div className="pqmc__pano-scrim" aria-hidden="true" />
            <div className="pqmc__pano-bottom">
              <div>
                <span className="pqmc__pano-month">{mCopy.name}</span>
                <span className="pqmc__pano-en">{mCopy.seasonBadge}</span>
              </div>
            </div>
          </div>

          <div className="pqmc__guide-list">
            {tips.map((tip) => {
              const isOpen = openTipId === tip.id;
              return (
                <div key={tip.id} className="pqmc__acc-item">
                  <button
                    type="button"
                    className="pqmc__acc-btn"
                    onClick={() => setOpenTipId(isOpen ? '' : tip.id)}
                    aria-expanded={isOpen}
                  >
                    <div>
                      <strong>{tip.title}</strong>
                      <span>{tip.summary}</span>
                    </div>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 200ms ease',
                      }}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && <div className="pqmc__acc-body">{tip.detail}</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <p className="pqmc__source">{climateData.source?.[locale]?.shortCitation || 'WMO 48917 (1991–2020)'}</p>

      {/* 4x3 Month Picker Popup Sheet */}
      {pickerOpen && (
        <div
          className="pqmc__picker-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={copy.tips?.openPickerAria || 'Month Picker'}
          onClick={() => setPickerOpen(false)}
        >
          <div className="pqmc__picker-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="pqmc__picker-head">
              <strong>{isKorean ? '월 선택 (1월 – 12월)' : 'Chọn tháng (Tháng 1 – 12)'}</strong>
              <button
                type="button"
                className="pqmc__picker-close"
                onClick={() => setPickerOpen(false)}
                aria-label={isKorean ? '닫기' : 'Đóng'}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="pqmc__picker-grid">
              {months.map((m) => (
                <button
                  key={m.month}
                  type="button"
                  className={`pqmc__picker-cell${m.month === selectedMonth ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedMonth(m.month);
                    setPickerOpen(false);
                  }}
                >
                  <strong>{isKorean ? `${m.month}월` : `T${m.month}`}</strong>
                  <span>{m.avgTempC.toFixed(1)}°</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
