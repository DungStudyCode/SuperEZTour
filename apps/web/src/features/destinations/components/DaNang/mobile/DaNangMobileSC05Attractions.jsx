import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Sparkles, X } from 'lucide-react';
import {
  DA_NANG_ATTRACTIONS_UI,
  getFeaturedSpotlightAttractions,
  resolveAttractionMedia,
} from '../../../data/attractions/da-nang.attractions';
import { getDestinationItineraryPath } from '../../../data/destinationRoutes.config';

/**
 * WEB-DN-MOBILE-V2 — SC05 Attractions & Experiences (Mobile Vertical Editorial Chapters)
 * Full-bleed destination chapters with distinct framing, complete landmark count,
 * Bottom Sheet detail view, and natural Discovery -> Service link.
 */
export default function DaNangMobileSC05Attractions({ lang = 'vi', destinationId = 'da-nang' }) {
  const isKo = lang === 'ko';
  const ui = DA_NANG_ATTRACTIONS_UI[lang] || DA_NANG_ATTRACTIONS_UI.vi;
  const spotlights = getFeaturedSpotlightAttractions();
  const [selected, setSelected] = useState(null);
  const itineraryPath = getDestinationItineraryPath(destinationId);

  const focalMap = {
    'ba-na-hills': '56% 50%',
    'my-khe-beach': '58% 54%',
    'marble-mountains': '50% 48%',
    'linh-ung-pagoda': '52% 40%',
    'dragon-bridge': '50% 52%',
    'hoi-an': '50% 48%',
  };

  return (
    <section className="dnm-sc05" aria-label={ui?.sectionAria || (isKo ? '다낭 대표 명소' : 'Điểm đến nổi bật Đà Nẵng')}>
      <div className="dnm-sc05-header">
        <p className="dnm-eyebrow">{isKo ? 'ICONIC DESTINATIONS' : 'ĐIỂM ĐẾN BIỂU TƯỢNG'}</p>
        <h2 className="dnm-h2" style={{ color: '#FFFFFF' }}>
          {isKo ? '다낭을 대표하는 여섯 개의 풍경' : 'Sáu biểu tượng làm nên Đà Nẵng'}
        </h2>
        <div className="dnm-divider" />
        <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.78)' }}>
          {isKo
            ? '각 명소를 눌러 이야기, 주요 포인트 및 갤러리를 확인하세요.'
            : 'Chạm từng điểm đến để mở câu chuyện, điểm nhấn và thư viện ảnh.'}
        </p>
      </div>

      {spotlights.map((item, idx) => {
        const media = resolveAttractionMedia(item.coverMediaId);
        const title = item.spotlightTitle?.[lang] || item.name?.[lang] || item.id;
        const loc = item.location?.[lang] || '';
        const desc = item.shortDescription?.[lang] || '';
        const tag = item.regionalTag?.[lang] || '';
        const num = String(idx + 1).padStart(2, '0');
        const total = String(spotlights.length).padStart(2, '0');
        const pos = focalMap[item.id] || '50% 50%';

        return (
          <article className="dnm-attraction-chapter" key={item.id}>
            {media?.src && (
              <img
                src={media.src}
                alt={media.alt?.[lang] || title}
                className="dnm-attraction-bg"
                style={{ objectPosition: pos }}
                loading="lazy"
              />
            )}
            <div className="dnm-attraction-overlay">
              <p className="dnm-eyebrow" style={{ marginBottom: 6 }}>
                {num} / {total} {tag ? `· ${tag}` : ''}
              </p>
              <h3 className="dnm-h2" style={{ color: '#FFFFFF', fontSize: 'clamp(1.6rem, 7vw, 2.15rem)' }}>
                {title}
              </h3>
              {loc && (
                <p
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.86rem',
                    color: '#E4B75B',
                    margin: '8px 0 10px',
                    fontWeight: 600,
                  }}
                >
                  <MapPin size={14} aria-hidden="true" />
                  <span>{loc}</span>
                </p>
              )}
              <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.96rem' }}>
                {desc}
              </p>
              <button
                type="button"
                className="dnm-attr-cta"
                onClick={() => setSelected(item)}
              >
                <Sparkles size={15} color="#E4B75B" aria-hidden="true" />
                <span>{isKo ? '상세 이야기 보기' : 'Khám phá chi tiết'}</span>
              </button>
            </div>
          </article>
        );
      })}

      {/* Natural Discovery -> Services handoff */}
      <div style={{ padding: '32px var(--dnm-pad-x) 42px', textAlign: 'center', background: '#081A30' }}>
        <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 16 }}>
          {isKo
            ? '이 풍경들을 프라이빗 투어 일정으로 만나보세요.'
            : 'Khám phá các tour riêng và dịch vụ kết nối trọn vẹn những điểm đến này.'}
        </p>
        <Link to={itineraryPath} className="dnm-sc07-cta">
          <span>{isKo ? '다낭 서비스 보기' : 'Xem dịch vụ Đà Nẵng'}</span>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>

      {/* Attraction Bottom Sheet */}
      {selected && (() => {
        const title = selected.spotlightTitle?.[lang] || selected.name?.[lang] || selected.id;
        const loc = selected.location?.[lang] || '';
        const story = selected.story?.[lang] || selected.shortDescription?.[lang] || '';
        const highlights = selected.highlights?.[lang] || [];
        const gallery = (selected.galleryMediaIds || [])
          .map((mid) => resolveAttractionMedia(mid))
          .filter((m) => m && m.src);

        return (
          <div
            className="dnm-sheet-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={() => setSelected(null)}
          >
            <div className="dnm-sheet dnm-sheet--dark" onClick={(e) => e.stopPropagation()}>
              <div className="dnm-sheet-handle" />
              <div className="dnm-sheet-head">
                <div>
                  <p className="dnm-eyebrow" style={{ marginBottom: 2 }}>{loc}</p>
                  <strong style={{ fontSize: '1.25rem', lineHeight: 1.25 }}>{title}</strong>
                </div>
                <button
                  type="button"
                  className="dnm-sheet-close"
                  onClick={() => setSelected(null)}
                  aria-label={isKo ? '닫기' : 'Đóng'}
                >
                  <X size={20} />
                </button>
              </div>
              {gallery.length > 0 && (
                <div className="dnm-hscroll" style={{ marginTop: 4 }}>
                  {gallery.slice(0, 6).map((m, i) => (
                    <div
                      key={i}
                      style={{
                        flex: '0 0 82vw',
                        maxWidth: 340,
                        borderRadius: 14,
                        overflow: 'hidden',
                        aspectRatio: '16 / 10',
                      }}
                    >
                      <img
                        src={m.src}
                        alt={m.alt?.[lang] || title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                  ))}
                </div>
              )}
              <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.9)', marginTop: 12 }}>
                {story}
              </p>
              {highlights.length > 0 && (
                <ul
                  style={{
                    margin: '16px 0 0',
                    paddingLeft: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    color: 'rgba(255,255,255,0.84)',
                    fontSize: '0.94rem',
                    lineHeight: 1.5,
                  }}
                >
                  {highlights.map((h, i) => (
                    <li key={i}>{h}</li>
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
