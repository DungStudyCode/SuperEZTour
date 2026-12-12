import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../../../../context/LanguageContext';
import { getLenis } from '../../../../utils/lenisManager';
import { DA_NANG_NATURE_DATA } from '../../data/nature/da-nang.nature';
import {
  NATURE_ELEMENT_ICONS,
  NatureArrowIcon,
  NatureExpandIcon,
  NatureSoundOffIcon,
  NatureSoundOnIcon,
} from './NatureLandscapeIcons';
import NatureAtmosphereCanvas from './NatureAtmosphereCanvas';
import { createNatureAmbientController } from './natureAmbientAudio';
import './SignatureNatureLandscapes.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Super EZ Tour — Screen 04 · Signature Nature & Landscapes ("The Elements of Da Nang")
 *
 * Reusable multi-destination foundation receiving `natureData` (default: Da Nang).
 * 3 distinct editorial scenes:
 *  - Opening: Where Mountains Meet the Sea (multi-layer parallax aerial vista)
 *  - Stage: Explore the Elements (6 interactive landscapes, living atmosphere canvas, 3-photo gallery, opt-in ambient audio)
 *  - Gallery: A Closer Look (Warm Ivory Fine Art Magazine asymmetric spread + accessible Lightbox)
 */
const SignatureNatureLandscapes = ({ natureData = DA_NANG_NATURE_DATA }) => {
  const { isKorean } = useLanguage();
  const lang = isKorean ? 'ko' : 'vi';

  const elements = natureData.elements;
  const closerItems = natureData.closerLook.items;
  const ui = natureData.ui[lang];
  const openingCopy = natureData.opening[lang];
  const closerCopy = natureData.closerLook[lang];

  const [activeElementId, setActiveElementId] = useState(elements[0].id);
  const [photoIndexByElement, setPhotoIndexByElement] = useState(() =>
    Object.fromEntries(elements.map((el) => [el.id, 0]))
  );
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Decoded 2-layer crossfade state for Scene 02 stage image
  const activeElement = useMemo(
    () => elements.find((el) => el.id === activeElementId) || elements[0],
    [elements, activeElementId]
  );
  const activePhotoIndex = photoIndexByElement[activeElement.id] || 0;
  const activePhoto = activeElement.photos[activePhotoIndex] || activeElement.photos[0];

  const [displayedPhoto, setDisplayedPhoto] = useState(activePhoto);
  const [outgoingPhoto, setOutgoingPhoto] = useState(null);
  const loadTokenRef = useRef(0);

  // Lightbox state (supports both Scene 03 Closer Look collection and Scene 02 Element gallery)
  const [lightboxState, setLightboxState] = useState(null); // { slides, index }
  const lightboxTriggerRef = useRef(null);
  const lightboxCloseBtnRef = useRef(null);
  const savedScrollYRef = useRef(0);
  const touchStartRef = useRef(null);

  // Refs for GSAP & viewport lifecycle
  const sectionRef = useRef(null);
  const openingRef = useRef(null);
  const openingBgRef = useRef(null);
  const openingMistRef = useRef(null);
  const openingCopyRef = useRef(null);
  const stageRef = useRef(null);
  const closerRef = useRef(null);
  const navBtnRefs = useRef([]);
  const audioControllerRef = useRef(null);

  const [stageInView, setStageInView] = useState(false);

  // Preload & decode next stage photo cleanly before crossfade (zero blank flash)
  useEffect(() => {
    if (!activePhoto?.src) return undefined;
    if (displayedPhoto?.src === activePhoto.src) {
      setDisplayedPhoto(activePhoto);
      return undefined;
    }

    const token = ++loadTokenRef.current;
    let cancelled = false;
    const img = new Image();
    img.decoding = 'async';
    img.src = activePhoto.src;

    const commit = () => {
      if (cancelled || loadTokenRef.current !== token) return;
      setOutgoingPhoto(displayedPhoto);
      setDisplayedPhoto(activePhoto);
    };

    if (img.complete && img.naturalWidth > 0) {
      commit();
    } else {
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(commit);
        } else {
          commit();
        }
      };
      img.onerror = commit;
    }

    return () => {
      cancelled = true;
    };
  }, [activePhoto, displayedPhoto]);

  // Clear outgoing photo after crossfade completes
  useEffect(() => {
    if (!outgoingPhoto) return undefined;
    const tid = window.setTimeout(() => setOutgoingPhoto(null), 700);
    return () => window.clearTimeout(tid);
  }, [outgoingPhoto]);

  // Preload active element's secondary gallery photos lazily when element becomes active
  useEffect(() => {
    if (!stageInView) return;
    activeElement.photos.forEach((p, idx) => {
      if (idx === activePhotoIndex || !p?.src) return;
      const pre = new Image();
      pre.decoding = 'async';
      pre.src = p.src;
    });
  }, [activeElement, activePhotoIndex, stageInView]);

  // Observe Stage visibility for atmosphere canvas + automatic ambient audio pause outside viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStageInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        setStageInView(visible);
        if (!visible && audioControllerRef.current) {
          audioControllerRef.current.stop();
          setSoundEnabled(false);
        }
      },
      { rootMargin: '120px 0px', threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Sync optional ambient audio profile when user switches elements while sound is ON
  useEffect(() => {
    if (soundEnabled && audioControllerRef.current) {
      audioControllerRef.current.setElement(activeElement.id);
    }
  }, [activeElement.id, soundEnabled]);

  // Cleanup Web Audio on unmount
  useEffect(() => {
    return () => {
      audioControllerRef.current?.destroy();
      audioControllerRef.current = null;
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    if (!audioControllerRef.current) {
      audioControllerRef.current = createNatureAmbientController();
    }
    if (soundEnabled) {
      audioControllerRef.current.stop();
      setSoundEnabled(false);
    } else {
      const ok = audioControllerRef.current.start(activeElement.id);
      if (ok) setSoundEnabled(true);
    }
  }, [soundEnabled, activeElement.id]);

  // GSAP ScrollTrigger — Opening multi-layer parallax + Scene 03 Fine Art masking reveal
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || typeof window === 'undefined') return undefined;

    const mm = gsap.matchMedia();

    mm.add(
      {
        allowMotion: '(prefers-reduced-motion: no-preference)',
        isDesktop: '(min-width: 1025px)',
      },
      (context) => {
        const { allowMotion, isDesktop } = context.conditions;
        if (!allowMotion) return;

        // Scene 01 — Subtle aerial depth parallax & editorial reveal
        if (openingRef.current && openingBgRef.current) {
          gsap.fromTo(
            openingBgRef.current,
            { scale: isDesktop ? 1.12 : 1.06, yPercent: -4 },
            {
              scale: 1.0,
              yPercent: isDesktop ? 6 : 3,
              ease: 'none',
              scrollTrigger: {
                trigger: openingRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            }
          );
        }

        if (openingRef.current && openingMistRef.current) {
          gsap.fromTo(
            openingMistRef.current,
            { xPercent: -3, opacity: 0.62 },
            {
              xPercent: 4,
              opacity: 0.25,
              ease: 'none',
              scrollTrigger: {
                trigger: openingRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          );
        }

        if (openingRef.current && openingCopyRef.current) {
          const targets = openingCopyRef.current.querySelectorAll('[data-snl-reveal]');
          if (targets.length) {
            gsap.fromTo(
              targets,
              { opacity: 0, y: 26 },
              {
                opacity: 1,
                y: 0,
                duration: 0.85,
                stagger: 0.12,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: openingRef.current,
                  start: 'top 76%',
                  once: true,
                },
              }
            );
          }
        }

        // Scene 03 — Fine Art Magazine clip-path masking & staggered editorial reveal
        if (closerRef.current) {
          const plates = closerRef.current.querySelectorAll('.snl-plate');
          plates.forEach((plate, idx) => {
            const media = plate.querySelector('.snl-plate-media');
            const caption = plate.querySelector('.snl-plate-caption');
            if (media) {
              gsap.fromTo(
                media,
                { clipPath: 'inset(10% 0% 0% 0%)', opacity: 0.15, y: 24 },
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  opacity: 1,
                  y: 0,
                  duration: 0.9,
                  delay: (idx % 2) * 0.08,
                  ease: 'power3.out',
                  clearProps: 'clipPath,transform,opacity',
                  scrollTrigger: {
                    trigger: plate,
                    start: 'top 86%',
                    once: true,
                  },
                }
              );
            }
            if (caption) {
              gsap.fromTo(
                caption,
                { opacity: 0, y: 14 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.65,
                  delay: 0.16,
                  ease: 'power2.out',
                  clearProps: 'transform,opacity',
                  scrollTrigger: {
                    trigger: plate,
                    start: 'top 86%',
                    once: true,
                  },
                }
              );
            }
          });
        }
      },
      root
    );

    return () => mm.revert();
  }, []);

  // Select element + keep photo index
  const handleSelectElement = useCallback((elementId) => {
    setActiveElementId(elementId);
  }, []);

  // Keyboard navigation across 6 elements
  const handleElementKeyDown = useCallback(
    (e, idx) => {
      const total = elements.length;
      let nextIdx = -1;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        nextIdx = (idx + 1) % total;
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        nextIdx = (idx - 1 + total) % total;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = total - 1;
      }
      if (nextIdx >= 0) {
        e.preventDefault();
        setActiveElementId(elements[nextIdx].id);
        navBtnRefs.current[nextIdx]?.focus();
      }
    },
    [elements]
  );

  const handleSelectGalleryPhoto = useCallback((elementId, photoIdx) => {
    setPhotoIndexByElement((prev) => ({ ...prev, [elementId]: photoIdx }));
  }, []);

  // Lightbox open / close with Lenis lock & exact scroll + focus restoration
  const openLightbox = useCallback((slides, index, triggerEl) => {
    savedScrollYRef.current = window.scrollY;
    lightboxTriggerRef.current = triggerEl || document.activeElement;
    const lenis = getLenis();
    lenis?.stop?.();
    document.body.style.overflow = 'hidden';
    setLightboxState({ slides, index });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxState(null);
    document.body.style.overflow = '';
    const lenis = getLenis();
    lenis?.start?.();
    const targetY = savedScrollYRef.current;
    window.requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - targetY) > 2) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
      lightboxTriggerRef.current?.focus?.({ preventScroll: true });
    });
  }, []);

  const stepLightbox = useCallback((delta) => {
    setLightboxState((prev) => {
      if (!prev || !prev.slides.length) return prev;
      const nextIndex = (prev.index + delta + prev.slides.length) % prev.slides.length;
      return { ...prev, index: nextIndex };
    });
  }, []);

  // Lightbox keyboard listeners & initial focus
  useEffect(() => {
    if (!lightboxState) return undefined;
    lightboxCloseBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxState, closeLightbox, stepLightbox]);

  // Safety cleanup if unmounted while Lightbox open
  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      getLenis()?.start?.();
    };
  }, []);

  const handleOpenStageLightbox = useCallback(
    (e) => {
      const slides = activeElement.photos.map((photo) => ({
        id: photo.id,
        src: photo.src,
        credit: photo.credit,
        ko: {
          tag: activeElement.ko.enLabel,
          location: photo.ko.location,
          title: activeElement.ko.title,
          story: photo.ko.caption,
          note: activeElement.ko.locations,
        },
        vi: {
          tag: activeElement.vi.enLabel,
          location: photo.vi.location,
          title: activeElement.vi.title,
          story: photo.vi.caption,
          note: activeElement.vi.locations,
        },
      }));
      openLightbox(slides, activePhotoIndex, e.currentTarget);
    },
    [activeElement, activePhotoIndex, openLightbox]
  );

  const handleOpenCloserLightbox = useCallback(
    (idx, e) => {
      openLightbox(closerItems, idx, e.currentTarget);
    },
    [closerItems, openLightbox]
  );

  const handleLightboxTouchStart = (e) => {
    const t = e.touches?.[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleLightboxTouchEnd = (e) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches?.[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stepLightbox(dx < 0 ? 1 : -1);
    }
  };

  const elementCopy = activeElement[lang];
  const activePhotoCopy = activePhoto[lang];
  const ActiveElementIcon = NATURE_ELEMENT_ICONS[activeElement.id] || NATURE_ELEMENT_ICONS.ocean;

  const activeLightboxSlide = lightboxState
    ? lightboxState.slides[lightboxState.index]
    : null;
  const activeLightboxCopy = activeLightboxSlide ? activeLightboxSlide[lang] : null;

  return (
    <section
      id="nature"
      ref={sectionRef}
      className="snl-root"
      lang={lang}
      aria-label={ui.sectionAria}
      style={{
        '--snl-accent': activeElement.accentHex,
        '--snl-accent-soft': activeElement.accentSoft,
        '--snl-accent-glow': activeElement.accentGlow,
      }}
    >
      {/* =====================================================================
          OPENING — WHERE MOUNTAINS MEET THE SEA
         ===================================================================== */}
      <div className="snl-opening" ref={openingRef}>
        <div className="snl-opening-media" aria-hidden="true">
          <img
            ref={openingBgRef}
            src={natureData.opening.image}
            alt={openingCopy.alt}
            className="snl-opening-img"
            style={{ objectPosition: natureData.opening.objectPosition }}
            loading="lazy"
            decoding="async"
          />
          <div ref={openingMistRef} className="snl-opening-mist" />
          <div className="snl-opening-scrim" />
        </div>

        <div className="snl-opening-inner" ref={openingCopyRef}>
          <span className="snl-eyebrow" data-snl-reveal>
            {openingCopy.eyebrow}
          </span>
          <h2 className="snl-opening-title" data-snl-reveal>
            {openingCopy.title}
          </h2>
          <p className="snl-opening-lead" data-snl-reveal>
            {openingCopy.lead}
          </p>
          <div className="snl-opening-cue" data-snl-reveal>
            <span className="snl-opening-cue-line" aria-hidden="true" />
            <span>{openingCopy.cue}</span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          INTERACTIVE STAGE — EXPLORE THE ELEMENTS (6 ELEMENTS OF DA NANG)
         ===================================================================== */}
      <div className="snl-stage-wrap" ref={stageRef}>
        {/* Full-bleed living landscape canvas */}
        <div className="snl-stage-backdrop" aria-hidden="true">
          {outgoingPhoto?.src && outgoingPhoto.src !== displayedPhoto?.src && (
            <img
              src={outgoingPhoto.src}
              alt=""
              className="snl-stage-photo snl-stage-photo--outgoing"
              style={{ objectPosition: outgoingPhoto.objectPosition || '50% 50%' }}
            />
          )}
          <img
            key={displayedPhoto.src}
            src={displayedPhoto.src}
            alt={activePhotoCopy.caption}
            className="snl-stage-photo snl-stage-photo--active"
            style={{ objectPosition: displayedPhoto.objectPosition || '50% 50%' }}
            loading="lazy"
            decoding="async"
          />

          {/* Tailored natural phenomenon layer */}
          <NatureAtmosphereCanvas elementId={activeElement.id} isActive={stageInView} />

          {/* Protective editorial vignette preserving photograph luminosity */}
          <div className="snl-stage-tint" />
          <div className="snl-stage-scrim" />
        </div>

        {/* Stage Interactive Overlay Container */}
        <div className="snl-stage-container">
          {/* Top Stage Bar: Active Element Descriptor + Opt-in Ambient Audio & Expand */}
          <div className="snl-stage-topbar">
            <div className="snl-stage-identity">
              <span className="snl-stage-identity-icon">
                <ActiveElementIcon size={22} />
              </span>
              <span className="snl-stage-identity-en">{elementCopy.enLabel}</span>
              <span className="snl-stage-identity-dot" aria-hidden="true" />
              <span className="snl-stage-identity-loc">{elementCopy.locations}</span>
            </div>

            <div className="snl-stage-controls">
              <button
                type="button"
                className={`snl-control-pill${soundEnabled ? ' is-active' : ''}`}
                onClick={handleToggleSound}
                aria-pressed={soundEnabled}
                aria-label={ui.soundToggleAria}
              >
                {soundEnabled ? <NatureSoundOnIcon size={15} /> : <NatureSoundOffIcon size={15} />}
                <span>{soundEnabled ? ui.soundOn : ui.soundOff}</span>
              </button>

              <button
                type="button"
                className="snl-control-pill"
                onClick={handleOpenStageLightbox}
                aria-label={`${ui.expandPhoto}: ${activePhotoCopy.location}`}
              >
                <NatureExpandIcon size={15} />
                <span>{ui.expandPhoto}</span>
              </button>
            </div>
          </div>

          {/* Main Interactive Grid: Left Architectural 6-Element Compass Rail + Content & Gallery */}
          <div className="snl-stage-body">
            <nav
              className="snl-element-rail"
              role="tablist"
              aria-label={ui.elementsNavAria}
            >
              {elements.map((el, idx) => {
                const IconComp = NATURE_ELEMENT_ICONS[el.id] || NATURE_ELEMENT_ICONS.ocean;
                const isSelected = el.id === activeElement.id;
                const copy = el[lang];
                return (
                  <button
                    key={el.id}
                    ref={(node) => {
                      navBtnRefs.current[idx] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`snl-tab-${el.id}`}
                    aria-selected={isSelected}
                    aria-controls="snl-element-panel"
                    tabIndex={isSelected ? 0 : -1}
                    className={`snl-rail-item${isSelected ? ' is-active' : ''}`}
                    style={{ '--item-accent': el.accentHex }}
                    onClick={() => handleSelectElement(el.id)}
                    onKeyDown={(e) => handleElementKeyDown(e, idx)}
                  >
                    <span className="snl-rail-indicator" aria-hidden="true" />
                    <span className="snl-rail-icon">
                      <IconComp size={22} />
                    </span>
                    <span className="snl-rail-text">
                      <span className="snl-rail-num">{el.index}</span>
                      <span className="snl-rail-label">{copy.label}</span>
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Bottom Split: Left Poetic Editorial Story + Right Photo Explorer */}
            <div
              id="snl-element-panel"
              role="tabpanel"
              aria-labelledby={`snl-tab-${activeElement.id}`}
              className="snl-stage-lower"
            >
              <div key={activeElement.id} className="snl-story-block">
                <div className="snl-story-rule" aria-hidden="true" />
                <h3 className="snl-story-title">{elementCopy.title}</h3>
                <p className="snl-story-copy">{elementCopy.story}</p>

                <dl className="snl-highlights">
                  {elementCopy.highlights.map((hl, i) => (
                    <div key={i} className="snl-highlight-item">
                      <dt>{hl.label}</dt>
                      <dd>{hl.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Photo Explorer for active element */}
              <div className="snl-gallery-dock" aria-label={ui.galleryAria}>
                <p className="snl-gallery-caption">{activePhotoCopy.caption}</p>
                <div className="snl-gallery-thumbs" role="group" aria-label={ui.galleryAria}>
                  {activeElement.photos.map((photo, pIdx) => {
                    const isCurrentPhoto = pIdx === activePhotoIndex;
                    const pCopy = photo[lang];
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        className={`snl-thumb-btn${isCurrentPhoto ? ' is-active' : ''}`}
                        aria-pressed={isCurrentPhoto}
                        aria-label={pCopy.location}
                        onClick={() => handleSelectGalleryPhoto(activeElement.id, pIdx)}
                      >
                        <img
                          src={photo.src}
                          alt={pCopy.location}
                          style={{ objectPosition: photo.objectPosition || '50% 50%' }}
                          loading="lazy"
                          decoding="async"
                        />
                        <span className="snl-thumb-label">{pCopy.location}</span>
                      </button>
                    );
                  })}
                </div>
                {activePhoto.credit && (
                  <div className="snl-photo-credit">
                    <span>{ui.photoCreditPrefix}: </span>
                    <a
                      href={activePhoto.credit.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {activePhoto.credit.photographer} ({activePhoto.credit.license})
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          A CLOSER LOOK — WARM IVORY FINE ART MAGAZINE SPREAD
         ===================================================================== */}
      <div className="snl-closer" ref={closerRef}>
        <div className="snl-closer-container">
          <header className="snl-closer-header">
            <div className="snl-closer-heading-col">
              <span className="snl-closer-eyebrow">{closerCopy.eyebrow}</span>
              <h3 className="snl-closer-title">{closerCopy.title}</h3>
            </div>
            <p className="snl-closer-lead">{closerCopy.lead}</p>
          </header>

          <div className="snl-magazine-spread">
            {closerItems.map((item, idx) => {
              const copy = item[lang];
              return (
                <article
                  key={item.id}
                  className={`snl-plate snl-plate--${item.layout}`}
                >
                  <button
                    type="button"
                    className="snl-plate-trigger"
                    onClick={(e) => handleOpenCloserLightbox(idx, e)}
                    aria-label={`${copy.title} — ${ui.closerExploreCue}`}
                  >
                    <div className="snl-plate-media">
                      <img
                        src={item.src}
                        alt={`${copy.title} (${copy.location})`}
                        style={{ objectPosition: item.objectPosition || '50% 50%' }}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="snl-plate-expand-chip" aria-hidden="true">
                        <NatureExpandIcon size={14} />
                        <span>{ui.closerExploreCue}</span>
                      </span>
                    </div>

                    <div className="snl-plate-caption">
                      <div className="snl-plate-meta">
                        <span className="snl-plate-tag">{copy.tag}</span>
                        <span className="snl-plate-meta-sep" aria-hidden="true">·</span>
                        <span className="snl-plate-loc">{copy.location}</span>
                      </div>
                      <h4 className="snl-plate-title">{copy.title}</h4>
                      <p className="snl-plate-desc">{copy.caption}</p>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>

          {/* Gentle transition footer toward Screen 05 */}
          <div className="snl-closer-outro">
            <span className="snl-outro-line" aria-hidden="true" />
            <span className="snl-outro-label">{ui.nextSectionLabel}</span>
            <span className="snl-outro-line" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* =====================================================================
          ACCESSIBLE FINE ART LIGHTBOX (Portal to document.body)
         ===================================================================== */}
      {lightboxState &&
        activeLightboxSlide &&
        activeLightboxCopy &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="snl-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={ui.lightboxAria}
            data-lenis-prevent
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
            onTouchStart={handleLightboxTouchStart}
            onTouchEnd={handleLightboxTouchEnd}
          >
            <div className="snl-lightbox-shell">
              <div className="snl-lightbox-topbar">
                <span className="snl-lightbox-counter">
                  {String(lightboxState.index + 1).padStart(2, '0')} /{' '}
                  {String(lightboxState.slides.length).padStart(2, '0')}
                </span>
                <button
                  ref={lightboxCloseBtnRef}
                  type="button"
                  className="snl-lightbox-close"
                  onClick={closeLightbox}
                  aria-label={ui.lightboxClose}
                >
                  <span>{ui.lightboxClose}</span>
                  <span className="snl-lightbox-close-x" aria-hidden="true">×</span>
                </button>
              </div>

              <div className="snl-lightbox-body">
                <div className="snl-lightbox-visual">
                  <button
                    type="button"
                    className="snl-lightbox-nav snl-lightbox-nav--prev"
                    onClick={() => stepLightbox(-1)}
                    aria-label={ui.lightboxPrev}
                  >
                    <NatureArrowIcon size={20} direction="left" />
                  </button>

                  <img
                    key={activeLightboxSlide.src}
                    src={activeLightboxSlide.src}
                    alt={activeLightboxCopy.title}
                    className="snl-lightbox-img"
                  />

                  <button
                    type="button"
                    className="snl-lightbox-nav snl-lightbox-nav--next"
                    onClick={() => stepLightbox(1)}
                    aria-label={ui.lightboxNext}
                  >
                    <NatureArrowIcon size={20} direction="right" />
                  </button>
                </div>

                <aside className="snl-lightbox-editorial">
                  <div className="snl-lightbox-meta">
                    <span className="snl-lightbox-tag">{activeLightboxCopy.tag}</span>
                    <span className="snl-lightbox-sep" aria-hidden="true">·</span>
                    <span className="snl-lightbox-loc">{activeLightboxCopy.location}</span>
                  </div>
                  <h4 className="snl-lightbox-title">{activeLightboxCopy.title}</h4>
                  <p className="snl-lightbox-story">{activeLightboxCopy.story}</p>
                  {activeLightboxCopy.note && (
                    <p className="snl-lightbox-note">{activeLightboxCopy.note}</p>
                  )}
                  {activeLightboxSlide.credit && (
                    <div className="snl-lightbox-credit">
                      <span>{ui.photoCreditPrefix}: </span>
                      <a
                        href={activeLightboxSlide.credit.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {activeLightboxSlide.credit.photographer} ({activeLightboxSlide.credit.license})
                      </a>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

export default SignatureNatureLandscapes;
