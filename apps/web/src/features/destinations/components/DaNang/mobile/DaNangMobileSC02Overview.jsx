import React, { useEffect, useRef, useState } from 'react';
import { X, Compass, Clock, MapPin, Plane, Languages } from 'lucide-react';
import { DA_NANG_STORY_COPY, DA_NANG_STORY_MEDIA } from '../DestinationFilm/daNangFilm.data';

/**
 * WEB-DN-MOBILE-V2 — SC02 Destination Overview (Dedicated Vertical Editorial Experience)
 * Reuses 100% canonical DA_NANG_STORY_COPY & DA_NANG_STORY_MEDIA.
 * Sticky panorama + scroll-linked depth title + tactile Holiday Style bottom sheet.
 */
export default function DaNangMobileSC02Overview({ lang = 'vi' }) {
  const copy = DA_NANG_STORY_COPY[lang] || DA_NANG_STORY_COPY.vi;
  const heroTrackRef = useRef(null);
  const bgRef = useRef(null);
  const titleRef = useRef(null);
  const [activeCard, setActiveCard] = useState(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = null;
    const update = () => {
      rafId = null;
      const track = heroTrackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, rect.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / maxScroll));
      if (bgRef.current) {
        const sc = 1 + p * 0.08;
        bgRef.current.style.transform = `scale3d(${sc.toFixed(3)}, ${sc.toFixed(3)}, 1) translate3d(0, ${(p * -14).toFixed(1)}px, 0)`;
      }
      if (titleRef.current) {
        const ty = p * -38;
        const op = Math.max(0.25, 1 - p * 0.45);
        titleRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        titleRef.current.style.opacity = op.toFixed(3);
      }
    };
    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
    };
  }, []);

  const factIcons = [Plane, Clock, MapPin, Languages];
  const s1 = copy.scene1 || {};
  const s2 = copy.scene2 || {};
  const s3 = copy.scene3 || {};
  const s4 = copy.scene4 || {};
  const s5 = copy.scene5 || {};
  const cards = s3.cards || [];
  const destinations = s4.destinations || s4.places || [];
  const facts = s5.facts || s5.items || [];

  return (
    <section className="dnm-sc02" aria-label={copy.ariaLabel}>
      {/* Sticky First Impression Panorama with Depth Title */}
      <div className="dnm-sc02-hero-track" ref={heroTrackRef}>
        <div className="dnm-sc02-hero-sticky">
          <img
            ref={bgRef}
            src={DA_NANG_STORY_MEDIA.firstImpression}
            alt={s1.alt || 'Da Nang'}
            className="dnm-sc02-hero-bg"
            loading="lazy"
          />
          <div className="dnm-sc02-hero-scrim" aria-hidden="true" />
          <p className="dnm-sc02-monument" ref={titleRef} aria-hidden="true">
            {s1.title || 'DA NANG'}
          </p>
          <div className="dnm-sc02-hero-copy">
            <p className="dnm-eyebrow">{s1.nativeName || 'Đà Nẵng'}</p>
            <div className="dnm-divider" />
            <h2 className="dnm-h2" style={{ color: '#FFFFFF' }}>
              {s1.tagline}
            </h2>
            {s1.note && (
              <p className="dnm-body" style={{ color: 'rgba(255,255,255,0.86)', marginTop: 10 }}>
                {s1.note}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Why Da Nang */}
      <div className="dnm-sc02-block">
        <p className="dnm-eyebrow dnm-eyebrow--dark">{s2.kicker || 'WHY DA NANG'}</p>
        <h3 className="dnm-h2">{String(s2.heading || '').replace(/\n/g, ' ')}</h3>
        <div className="dnm-divider" />
        <p className="dnm-body" style={{ color: 'var(--dnm-ink-muted)' }}>
          {s2.lead}
        </p>

        <div className="dnm-hscroll">
          {[
            { src: DA_NANG_STORY_MEDIA.whyDaNang.sea, alt: s2.photos?.seaAlt || 'My Khe Beach' },
            { src: DA_NANG_STORY_MEDIA.whyDaNang.city, alt: s2.photos?.cityAlt || 'Han River' },
            { src: DA_NANG_STORY_MEDIA.whyDaNang.people, alt: s2.photos?.peopleAlt || 'Coastal coffee' },
          ].map((photo, idx) => (
            <div className="dnm-hscroll-card" key={idx}>
              <img src={photo.src} alt={photo.alt} loading="lazy" />
            </div>
          ))}
        </div>

        <div className="dnm-pillar-list">
          {(s2.pillars || []).map((pillar, i) => (
            <div className="dnm-pillar-item" key={pillar.title || i}>
              <p className="dnm-eyebrow dnm-eyebrow--dark" style={{ marginBottom: 4 }}>
                0{i + 1}
              </p>
              <strong style={{ fontSize: '1.05rem', display: 'block', marginBottom: 4 }}>
                {pillar.title}
              </strong>
              <p className="dnm-body" style={{ color: 'var(--dnm-ink-muted)', fontSize: '0.95rem' }}>
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Designed for Your Holiday — tap opens Bottom Sheet */}
      {cards.length > 0 && (
        <div className="dnm-sc02-block" style={{ paddingTop: 12 }}>
          <p className="dnm-eyebrow dnm-eyebrow--dark">{s3.kicker || 'HOLIDAY STYLES'}</p>
          <h3 className="dnm-h2">{String(s3.heading || '').replace(/\n/g, ' ')}</h3>
          <div className="dnm-divider" />
          <p className="dnm-body" style={{ color: 'var(--dnm-ink-muted)' }}>
            {s3.lead}
          </p>

          <div className="dnm-photo-stack">
            {cards.map((card) => (
              <button
                key={card.id}
                type="button"
                className="dnm-photo-card"
                onClick={() => setActiveCard(card)}
              >
                <img src={card.image} alt={card.alt || card.label} loading="lazy" />
                <div className="dnm-photo-card-scrim">
                  <p className="dnm-eyebrow" style={{ marginBottom: 4 }}>
                    {card.label}
                  </p>
                  <strong style={{ fontSize: '1.25rem', lineHeight: 1.24 }}>
                    {String(card.title || '').replace(/\n/g, ' ')}
                  </strong>
                  <span style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.84)', marginTop: 6 }}>
                    {card.summary}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Central Vietnam Gateway */}
      {destinations.length > 0 && (
        <div className="dnm-sc02-block" style={{ paddingTop: 12 }}>
          <p className="dnm-eyebrow dnm-eyebrow--dark">{s4.kicker || 'CENTRAL VIETNAM'}</p>
          <h3 className="dnm-h2">{String(s4.heading || '').replace(/\n/g, ' ')}</h3>
          <div className="dnm-divider" />
          <div className="dnm-hscroll">
            {destinations.map((place, idx) => (
              <div className="dnm-hscroll-card" key={place.id || idx}>
                {place.image && <img src={place.image} alt={place.alt || place.name} loading="lazy" />}
                <div style={{ padding: 14 }}>
                  <p className="dnm-eyebrow dnm-eyebrow--dark" style={{ marginBottom: 4 }}>
                    {place.distance || place.time || `0${idx + 1}`}
                  </p>
                  <strong style={{ fontSize: '1.08rem', display: 'block', marginBottom: 4 }}>
                    {place.name || place.title}
                  </strong>
                  <p className="dnm-body" style={{ fontSize: '0.9rem', color: 'var(--dnm-ink-muted)' }}>
                    {place.summary || place.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Travel at a Glance */}
      {facts.length > 0 && (
        <div className="dnm-sc02-block dnm-sc02-block--dark">
          <p className="dnm-eyebrow">{s5.kicker || 'TRAVEL AT A GLANCE'}</p>
          <h3 className="dnm-h2" style={{ color: '#FFFFFF' }}>
            {String(s5.heading || '').replace(/\n/g, ' ')}
          </h3>
          <div className="dnm-facts-grid">
            {facts.slice(0, 6).map((fact, idx) => {
              const Icon = factIcons[idx % factIcons.length] || Compass;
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
      {activeCard && (
        <div
          className="dnm-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeCard.title}
          onClick={() => setActiveCard(null)}
        >
          <div className="dnm-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="dnm-sheet-handle" />
            <div className="dnm-sheet-head">
              <div>
                <p className="dnm-eyebrow dnm-eyebrow--dark" style={{ marginBottom: 4 }}>
                  {activeCard.label}
                </p>
                <strong style={{ fontSize: '1.25rem', lineHeight: 1.25 }}>
                  {String(activeCard.title || '').replace(/\n/g, ' ')}
                </strong>
              </div>
              <button
                type="button"
                className="dnm-sheet-close"
                onClick={() => setActiveCard(null)}
                aria-label={lang === 'ko' ? '닫기' : 'Đóng'}
              >
                <X size={20} />
              </button>
            </div>
            <div className="dnm-sheet-media">
              <img src={activeCard.image} alt={activeCard.alt || activeCard.label} />
            </div>
            <p className="dnm-body" style={{ color: 'var(--dnm-ink)' }}>
              {activeCard.story}
            </p>
            {activeCard.atmosphere && (
              <p
                style={{
                  marginTop: 14,
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  color: 'var(--dnm-gold-deep)',
                }}
              >
                {activeCard.atmosphere}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
