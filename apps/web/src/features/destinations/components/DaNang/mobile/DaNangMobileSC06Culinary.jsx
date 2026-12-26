import React, { useMemo, useState } from 'react';
import { ChevronRight, Utensils, X } from 'lucide-react';
import {
  buildCulinaryDishes,
  CULINARY_UI_COPY,
} from '../../../data/culinary/da-nang.culinary';

/**
 * WEB-DN-MOBILE-V2 — SC06 Culinary Experience (Luxury Food Magazine Mobile)
 * Zero truncated dish pills, per-dish background tone shifts, focal-cropped photography,
 * and tactile Bottom Sheet tasting notes.
 */
export default function DaNangMobileSC06Culinary({ culinaryData, lang = 'vi' }) {
  const isKo = lang === 'ko';
  const ui = CULINARY_UI_COPY[lang] || CULINARY_UI_COPY.vi;
  const dishes = useMemo(
    () => buildCulinaryDishes(culinaryData, isKo),
    [culinaryData, isKo]
  );
  const [selectedDish, setSelectedDish] = useState(null);

  return (
    <section
      className="dnm-sc06"
      style={{ backgroundColor: '#F9F4E8' }}
      aria-label={ui?.sectionAria || (isKo ? '다낭 미식 여정' : 'Hành trình ẩm thực Đà Nẵng')}
    >
      <div style={{ padding: '44px var(--dnm-pad-x) 20px', background: '#F7F5EF' }}>
        <p className="dnm-eyebrow dnm-eyebrow--dark">{ui?.feastEyebrow || 'THE TASTE OF DA NANG'}</p>
        <h2 className="dnm-h2">
          {isKo ? '오감을 깨우는 다낭의 맛' : 'Năm hương vị đặc trưng Đà Nẵng'}
        </h2>
        <div className="dnm-divider" />
        <p className="dnm-body" style={{ color: 'var(--dnm-ink-muted)' }}>
          {isKo
            ? '대표 요리를 눌러 재료, 풍미 및 추천 포인트를 살펴보세요.'
            : 'Chạm từng món ăn để mở câu chuyện nguyên liệu, hương vị và gợi ý thưởng thức.'}
        </p>
      </div>

      {dishes.map((dish, idx) => {
        const meta = dish.meta || {};
        const isDark = meta.tone === 'dark';
        const bg = meta.surfaceBg || (isDark ? '#0A1C33' : '#F9F4E8');
        const accent = meta.accentColor || (isDark ? '#E2BE74' : '#B53324');
        const num = String(idx + 1).padStart(2, '0');
        const name = dish.displayName || dish.name || dish.id;
        const tagline = dish.category || dish.slogan || '';
        const desc = dish.desc || dish.description || dish.slogan || '';
        const imgSrc = dish.coverMedia?.src || dish.image || '';

        return (
          <article
            key={dish.id}
            className={`dnm-dish-card${isDark ? ' is-dark' : ''}`}
            style={{ backgroundColor: bg }}
          >
            {imgSrc && (
              <div className="dnm-dish-media">
                <img src={imgSrc} alt={name} loading="lazy" />
              </div>
            )}
            <span className="dnm-dish-index" style={{ color: accent }}>
              {num} / {String(dishes.length).padStart(2, '0')} {tagline ? `· ${tagline}` : ''}
            </span>
            <h3 className="dnm-dish-name">{name}</h3>
            <p
              className="dnm-body"
              style={{
                color: isDark ? 'rgba(255,255,255,0.86)' : 'var(--dnm-ink-muted)',
                fontSize: '0.96rem',
              }}
            >
              {desc}
            </p>
            <button
              type="button"
              onClick={() => setSelectedDish(dish)}
              style={{
                marginTop: 14,
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 9999,
                border: `1px solid ${accent}`,
                background: 'transparent',
                color: isDark ? '#FFFFFF' : accent,
                fontSize: '0.88rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
              }}
            >
              <Utensils size={14} aria-hidden="true" />
              <span>{isKo ? '맛과 이야기 보기' : 'Khám phá món ăn'}</span>
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </article>
        );
      })}

      {/* Culinary Bottom Sheet */}
      {selectedDish && (() => {
        const name = selectedDish.displayName || selectedDish.name || selectedDish.id;
        const imgSrc = selectedDish.coverMedia?.src || selectedDish.image || '';
        const highlights = selectedDish.highlights || [];
        const flavor = selectedDish.flavorNotes || '';
        const accent = selectedDish.meta?.accentColor || 'var(--dnm-gold-deep)';

        return (
          <div
            className="dnm-sheet-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={name}
            onClick={() => setSelectedDish(null)}
          >
            <div className="dnm-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="dnm-sheet-handle" />
              <div className="dnm-sheet-head">
                <div>
                  <p className="dnm-eyebrow dnm-eyebrow--dark" style={{ marginBottom: 4 }}>
                    {selectedDish.category || (isKo ? '다낭 대표 미식' : 'Đặc sản Đà Nẵng')}
                  </p>
                  <strong style={{ fontSize: '1.25rem', lineHeight: 1.25 }}>{name}</strong>
                </div>
                <button
                  type="button"
                  className="dnm-sheet-close"
                  onClick={() => setSelectedDish(null)}
                  aria-label={isKo ? '닫기' : 'Đóng'}
                >
                  <X size={20} />
                </button>
              </div>
              {imgSrc && (
                <div className="dnm-sheet-media">
                  <img src={imgSrc} alt={name} />
                </div>
              )}
              <p className="dnm-body" style={{ color: 'var(--dnm-ink)' }}>
                {selectedDish.description || selectedDish.summary}
              </p>
              {flavor && (
                <p
                  style={{
                    marginTop: 12,
                    fontSize: '0.92rem',
                    fontWeight: 600,
                    color: accent,
                  }}
                >
                  {flavor}
                </p>
              )}
              {highlights.length > 0 && (
                <ul
                  style={{
                    margin: '14px 0 0',
                    paddingLeft: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontSize: '0.92rem',
                    color: 'var(--dnm-ink-muted)',
                    lineHeight: 1.5,
                  }}
                >
                  {highlights.map((h, i) => (
                    <li key={i}>{typeof h === 'string' ? h : h.title || h.label}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        );
      })()}
    </section>
  );
}
