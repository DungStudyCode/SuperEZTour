import React, { useEffect, useRef, useState } from 'react';
import {
  Banknote,
  CalendarDays,
  ChevronRight,
  Clock,
  Compass,
  Languages,
  MapPin,
  Plane,
  X,
} from 'lucide-react';
import { DA_NANG_STORY_COPY, DA_NANG_STORY_MEDIA } from '../DestinationFilm/daNangFilm.data';

function resolveFactIcon(label = '', idx = 0) {
  const s = String(label).toLowerCase();
  if (/비행|flight|bay/.test(s)) return Plane;
  if (/시차|time|múi giờ|giờ/.test(s)) return Clock;
  if (/공항|거리|sân bay|khoảng cách|이동|di chuyển/.test(s)) return MapPin;
  if (/기간|일|박|ngày|đêm|thời lượng|recommended/.test(s)) return CalendarDays;
  if (/통화|화폐|동|vnd|tiền/.test(s)) return Banknote;
  if (/언어|말|ngôn ngữ|tiếng/.test(s)) return Languages;
  return [Plane, Clock, MapPin, CalendarDays, Banknote, Languages][idx % 6] || Compass;
}

/**
 * WEB-DN-MOBILE-V2.1 — SC02 Destination Overview (3-Beat Sticky Cinema)
 * - ZERO duplicate "DA NANG" banner after SC01!
 * - Single fullscreen sticky frame transitioning cleanly across 3 distinct Da Nang worlds:
 *     Beat 01: Emerald Coastline (My Khe)
 *     Beat 02: Vibrant River City (Han River & Dragon Bridge)
 *     Beat 03: Slow Coastal Rhythm (Morning Coffee)
 * - Interactive 4-Tab Holiday Style Spotlight (replaces 4 stacked repetitive cards)
 * - Compact 2×3 Travel at a Glance with 1:1 semantically accurate icons
 */
export default function DaNangMobileSC02Overview({ lang = 'vi' }) {
  const isKo = lang === 'ko';
  const copy = DA_NANG_STORY_COPY[lang] || DA_NANG_STORY_COPY.vi;
  const s2 = copy.scene2 || {};
  const s3 = copy.scene3 || {};
  const s5 = copy.scene5 || {};
  const cards = s3.cards || [];
  const facts = s5.facts || s5.items || [];

  const beats = [
    {
      num: '01',
      kicker: isKo ? 'COAST & MOUNTAINS' : 'BIỂN CHẠM PHỐ',
      title: isKo ? '가까우면서도 완전히 다른 쉼' : 'Chỉ 15 phút từ sân bay đến biển xanh',
      desc: s2.pillars?.[0]?.desc || s2.lead,
      src: DA_NANG_STORY_MEDIA.whyDaNang.sea,
      pos: '52% 48%',
    },
    {
      num: '02',
      kicker: isKo ? 'HAN RIVER & SKYLINE' : 'NHỊP SỐNG BÊN SÔNG HÀN',
      title: isKo ? '낮에는 에메랄드, 밤에는 황금빛' : 'Hiện đại, thoáng đãng và dễ chịu',
      desc: s2.paragraphs?.[0] || s2.lead,
      src: DA_NANG_STORY_MEDIA.whyDaNang.city,
      pos: '50% 50%',
    },
    {
      num: '03',
      kicker: isKo ? 'WARM HOSPITALITY' : 'NHỊP SỐNG CHẬM RÃI',
      title: isKo ? '머무는 시간이 빛나는 휴양' : 'Mỗi buổi sáng đều xứng đáng tận hưởng',
      desc: s2.pillars?.[1]?.desc || s2.paragraphs?.[1],
      src: DA_NANG_STORY_MEDIA.whyDaNang.people,
      pos: '50% 24%',
    },
  ];

  const trackRef = useRef(null);
  const [beatIdx, setBeatIdx] = useState(0);
  const [selectedCardId, setSelectedCardId] = useState(cards[0]?.id || 'family');
  const [sheetCard, setSheetCard] = useState(null);

  useEffect(() => {
    let rafId = null;
    let last = -1;
    const update = () => {
      rafId = null;
      const tr = trackRef.current;
      if (!tr) return;
      const r = tr.getBoundingClientRect();
      const maxScroll = Math.max(1, r.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / maxScroll));
      const next = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      if (next !== last) {
        last = next;
        setBeatIdx(next);
      }
    };
    const sched = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', sched, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', sched);
    };
  }, []);

  const activeStyleCard = cards.find((c) => c.id === selectedCardId) || cards[0];

  return (
    <section className="dnm-sc02" aria-label={copy.ariaLabel}>
      {/* 3-Beat Sticky Cinema — seamless narrative continuation from SC01 */}
      <div className="dnm-sc02-beat-track" ref={trackRef}>
        <div className="dnm-sc02-beat-sticky">
          {beats.map((b, i) => {
            const active = i === beatIdx;
            return (
              <div
                key={b.num}
                className={`dnm-sc02-beat-layer${active ? ' is-active' : ''}`}
                aria-hidden={!active}
              >
                <img
                  src={b.src}
                  alt={b.title}
                  className="dnm-sc02-beat-img"
                  style={{ objectPosition: b.pos }}
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
                <div className="dnm-sc02-beat-scrim" />
              </div>
            );
          })}

          <div className="dnm-sc02-beat-copy" key={beatIdx}>
            <div className="dnm-sc02-beat-steps" aria-hidden="true">
              {beats.map((b, i) => (
                <span key={b.num} className={i === beatIdx ? 'is-active' : ''} />
              ))}
            </div>
            <p className="dnm-eyebrow">
              {beats[beatIdx].num} / 03 · {beats[beatIdx].kicker}
            </p>
            <h2 className="dnm-h2" style={{ color: '#FFFFFF' }}>
              {beats[beatIdx].title}
            </h2>
            <div className="dnm-divider" />
            <p className="dnm-body dnm-clamp-3" style={{ color: 'rgba(255,255,255,0.88)' }}>
              {beats[beatIdx].desc}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive 4-Style Holiday Spotlight Deck (replaces 4 repetitive stacked cards) */}
      {cards.length > 0 && activeStyleCard && (
        <div className="dnm-sc02-block">
          <p className="dnm-eyebrow dnm-eyebrow--dark">{s3.kicker || 'HOLIDAY STYLES'}</p>
          <h3 className="dnm-h2" style={{ fontSize: 'clamp(1.5rem, 6.6vw, 2rem)' }}>
            {String(s3.heading || '').replace(/\n/g, ' ')}
          </h3>
          <div className="dnm-style-tabs" role="tablist" aria-label={s3.kicker || 'Holiday Styles'}>
            {cards.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={c.id === activeStyleCard.id}
                className={`dnm-style-tab${c.id === activeStyleCard.id ? ' is-active' : ''}`}
                onClick={() => setSelectedCardId(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="dnm-style-stage" key={activeStyleCard.id}>
            <img src={activeStyleCard.image} alt={activeStyleCard.alt || activeStyleCard.label} />
            <div className="dnm-style-stage-scrim">
              <strong style={{ fontSize: '1.22rem', lineHeight: 1.24, display: 'block' }}>
                {String(activeStyleCard.title || '').replace(/\n/g, ' ')}
              </strong>
              <p className="dnm-body" style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.88)', marginTop: 6 }}>
                {activeStyleCard.summary}
              </p>
              <button
                type="button"
                className="dnm-attr-cta"
                onClick={() => setSheetCard(activeStyleCard)}
              >
                <span>{isKo ? '상세 스타일 보기' : 'Xem gợi ý hành trình'}</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Travel at a Glance (1:1 accurate icons!) */}
      {facts.length > 0 && (
        <div className="dnm-sc02-block dnm-sc02-block--dark">
          <p className="dnm-eyebrow">{s5.kicker || 'TRAVEL AT A GLANCE'}</p>
          <h3 className="dnm-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(1.45rem, 6.2vw, 1.9rem)' }}>
            {String(s5.heading || '').replace(/\n/g, ' ')}
          </h3>
          <div className="dnm-facts-grid">
            {facts.slice(0, 6).map((fact, idx) => {
              const Icon = resolveFactIcon(fact.label, idx);
              return (
                <div className="dnm-fact-card" key={fact.label || idx}>
                  <Icon size={18} color="#E4B75B" aria-hidden="true" />
                  <span className="dnm-fact-val">{fact.value}</span>
                  <span className="dnm-fact-label">{fact.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Holiday Style Bottom Sheet */}
      {sheetCard && (
        <div className="dnm-sheet-backdrop" role="dialog" aria-modal="true" onClick={() => setSheetCard(null)}>
          <div className="dnm-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="dnm-sheet-handle" />
            <div className="dnm-sheet-head">
              <div>
                <p className="dnm-eyebrow dnm-eyebrow--dark" style={{ marginBottom: 4 }}>{sheetCard.label}</p>
                <strong style={{ fontSize: '1.22rem', lineHeight: 1.25 }}>
                  {String(sheetCard.title || '').replace(/\n/g, ' ')}
                </strong>
              </div>
              <button type="button" className="dnm-sheet-close" onClick={() => setSheetCard(null)} aria-label={isKo ? '닫기' : 'Đóng'}>
                <X size={20} />
              </button>
            </div>
            <div className="dnm-sheet-media">
              <img src={sheetCard.image} alt={sheetCard.alt || sheetCard.label} />
            </div>
            <p className="dnm-body" style={{ color: 'var(--dnm-ink)' }}>{sheetCard.story}</p>
            {sheetCard.atmosphere && (
              <p style={{ marginTop: 14, fontSize: '0.88rem', fontWeight: 700, color: 'var(--dnm-gold-deep)' }}>
                {sheetCard.atmosphere}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
