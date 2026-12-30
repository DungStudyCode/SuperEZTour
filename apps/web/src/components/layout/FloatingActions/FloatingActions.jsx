import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUp, Minus, RotateCcw, X, ChevronRight } from 'lucide-react';
import { FloatingChatButton } from '../../../features/customer-account/ChatPage';
import { useLanguage } from '../../../context/LanguageContext';
import { useConsultation } from '../../../context/ConsultationContext';
import {
  OFFICIAL_MASCOT_ASSET,
  createDefaultAiAdapter,
  readTripSelectionCount,
} from './travelAssistantContract';
import {
  AiAssistantIcon,
  ConsultantHeadsetIcon,
  TravelLuggageIcon,
} from './AssistantIcons';
import AiChatPreview from './AiChatPreview';
import './FloatingActions.css';

/**
 * Super EZ Travel Assistant — Unified Global Floating Support Center
 *
 * Mounted once at Customer App root for all Customer pages:
 * Homepage, Marketplace, Product Detail, Destination Pages, and Travel Journal.
 *
 * Reuses existing Quick Consultation (ConsultationContext) and Trip Builder (#trip-builder)
 * and provides an AI-Chatbot-ready view (Super EZ AI Assistant) for future Backend integration.
 */
const STORAGE_KEY_DESKTOP = 'seza_floating_pos_v1_desktop';
const STORAGE_KEY_MOBILE = 'seza_floating_pos_v1_mobile';
const DRAG_THRESHOLD_PX = 6;
const PANEL_WIDTH_DESKTOP = 364;

function getViewportMode(width) {
  return width <= 640 ? 'mobile' : 'desktop';
}

function getMascotSize(width) {
  if (width <= 640) return 58;
  if (width <= 1024) return 70;
  return 82;
}

function getDefaultPosition(vw, vh) {
  const size = getMascotSize(vw);
  const edgeRight = vw <= 640 ? 14 : vw <= 1024 ? 20 : 24;
  const edgeBottom = vw <= 640 ? 20 : vw <= 1024 ? 20 : 24;
  return {
    x: Math.max(12, vw - size - edgeRight),
    y: Math.max(56, vh - size - edgeBottom),
  };
}

function clampPosition(x, y, vw, vh) {
  const size = getMascotSize(vw);
  const padX = vw <= 640 ? 10 : 12;
  const minY = vw <= 640 ? 52 : 56;
  const maxX = Math.max(padX, vw - size - padX);
  const maxY = Math.max(minY, vh - size - 12);
  return {
    x: Math.round(Math.min(Math.max(x, padX), maxX)),
    y: Math.round(Math.min(Math.max(y, minY), maxY)),
  };
}

function readStoredPosition(mode, vw, vh) {
  try {
    const raw = window.localStorage.getItem(mode === 'mobile' ? STORAGE_KEY_MOBILE : STORAGE_KEY_DESKTOP);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number' && Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
      return clampPosition(parsed.x, parsed.y, vw, vh);
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeStoredPosition(mode, pos) {
  try {
    const key = mode === 'mobile' ? STORAGE_KEY_MOBILE : STORAGE_KEY_DESKTOP;
    if (!pos) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, JSON.stringify({ x: Math.round(pos.x), y: Math.round(pos.y) }));
    }
  } catch {
    // Ignore storage write errors
  }
}

const FloatingActions = ({ onOpenQuoteModal, aiAdapter }) => {
  const { t, isKorean } = useLanguage();
  const { modalOpen, drawerOpen } = useConsultation();
  const navigate = useNavigate();
  const location = useLocation();

  const adapter = useMemo(() => aiAdapter || createDefaultAiAdapter(), [aiAdapter]);

  // Viewport & unified draggable position state
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [hasCustomPos, setHasCustomPos] = useState(() => {
    if (typeof window === 'undefined') return false;
    const mode = getViewportMode(window.innerWidth);
    return Boolean(readStoredPosition(mode, window.innerWidth, window.innerHeight));
  });
  const [position, setPosition] = useState(() => {
    if (typeof window === 'undefined') return { x: 1334, y: 794 };
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mode = getViewportMode(vw);
    return readStoredPosition(mode, vw, vh) || getDefaultPosition(vw, vh);
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isSettling, setIsSettling] = useState(false);

  const dragRef = useRef({
    active: false,
    dragging: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });
  const justDraggedRef = useRef(false);
  const settleTimerRef = useRef(null);

  // Panel & bubble state (preserved across KO/VI language switches)
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeView, setActiveView] = useState('menu'); // 'menu' | 'ai-chat'
  const [showBubble, setShowBubble] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [tripCount, setTripCount] = useState(() => readTripSelectionCount());
  const [viewportMaxHeight, setViewportMaxHeight] = useState(null);

  // AI chat state (ready for future backend adapter; no fake messages)
  const [messages, setMessages] = useState([]);
  const [chatStatus, setChatStatus] = useState('idle'); // 'idle' | 'loading' | 'typing' | 'error'
  const [draftText, setDraftText] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState('');

  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const mascotBtnRef = useRef(null);
  const panelCloseBtnRef = useRef(null);
  const chatBackBtnRef = useRef(null);

  // Re-clamp or switch desktop/mobile saved coordinates on resize / orientation change
  useEffect(() => {
    const syncViewport = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport({ w: vw, h: vh });
      const mode = getViewportMode(vw);
      const saved = readStoredPosition(mode, vw, vh);
      if (saved) {
        setHasCustomPos(true);
        setPosition(saved);
      } else {
        setHasCustomPos(false);
        setPosition(getDefaultPosition(vw, vh));
      }
    };
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, []);

  useEffect(() => () => {
    if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
  }, []);

  // Scroll listener for Back to Top visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Show speech bubble gently after load and auto-collapse cleanly once per session
  // Compact auto-collapsing duration on mobile so it never lingers or annoys
  useEffect(() => {
    if (bubbleDismissed || panelOpen) return undefined;
    const isCompactViewport = typeof window !== 'undefined' && window.innerWidth <= 640;
    const showDelayMs = isCompactViewport ? 2200 : 3500;
    const hideDelayMs = isCompactViewport ? 7200 : 12500;
    const showTimer = window.setTimeout(() => {
      setShowBubble(true);
    }, showDelayMs);
    const hideTimer = window.setTimeout(() => {
      setShowBubble(false);
      setBubbleDismissed(true);
    }, hideDelayMs);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [bubbleDismissed, panelOpen]);

  // Sync persisted Trip Builder selection count on focus/storage/route changes
  useEffect(() => {
    const syncTripCount = () => setTripCount(readTripSelectionCount());
    syncTripCount();
    window.addEventListener('storage', syncTripCount);
    window.addEventListener('focus', syncTripCount);
    return () => {
      window.removeEventListener('storage', syncTripCount);
      window.removeEventListener('focus', syncTripCount);
    };
  }, [location.pathname, panelOpen]);

  // Adapt mobile panel height when virtual keyboard opens (visualViewport)
  useEffect(() => {
    if (!panelOpen || typeof window === 'undefined' || !window.visualViewport) {
      setViewportMaxHeight(null);
      return undefined;
    }
    const updateHeight = () => {
      const vv = window.visualViewport;
      if (vv && window.innerWidth <= 640) {
        setViewportMaxHeight(Math.max(320, Math.floor(vv.height - 24)));
      } else {
        setViewportMaxHeight(null);
      }
    };
    updateHeight();
    window.visualViewport.addEventListener('resize', updateHeight);
    return () => window.visualViewport?.removeEventListener('resize', updateHeight);
  }, [panelOpen]);

  // Close panel cleanly when Escape is pressed or clicking outside
  const closePanel = useCallback((restoreFocus = false) => {
    setPanelOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        mascotBtnRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!panelOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closePanel(true);
      }
    };

    const handlePointerDown = (event) => {
      if (event.target instanceof Element) {
        // Preserve panel state when user toggles KO/VI language controls
        if (event.target.closest('.navbar-lang-switcher, .nav-lang-btn, [class*="lang-switch"], [class*="lang-btn"]')) {
          return;
        }
      }
      if (
        rootRef.current && !rootRef.current.contains(event.target) &&
        (!panelRef.current || !panelRef.current.contains(event.target))
      ) {
        closePanel(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [panelOpen, closePanel]);

  // Focus management when opening panel or switching views
  useEffect(() => {
    if (!panelOpen) return;
    window.requestAnimationFrame(() => {
      if (activeView === 'ai-chat') {
        chatBackBtnRef.current?.focus();
      } else {
        panelCloseBtnRef.current?.focus();
      }
    });
  }, [panelOpen, activeView]);

  // Hide floating panel if QuoteModal or ExperienceDrawer opens on top
  useEffect(() => {
    if ((modalOpen || drawerOpen) && panelOpen) {
      setPanelOpen(false);
    }
  }, [modalOpen, drawerOpen, panelOpen]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handlePointerDown = (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    dragRef.current = {
      active: true,
      dragging: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  const handlePointerMove = (event) => {
    const state = dragRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    if (!state.dragging) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      state.dragging = true;
      setIsDragging(true);
      setIsSettling(false);
      setShowBubble(false);
    }
    const clamped = clampPosition(state.originX + dx, state.originY + dy, viewport.w, viewport.h);
    setPosition(clamped);
  };

  const finishDrag = (event, cancelled = false) => {
    const state = dragRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore capture release errors
    }
    const wasDragging = state.dragging;
    dragRef.current = { active: false, dragging: false, pointerId: null, startX: 0, startY: 0, originX: 0, originY: 0 };

    if (wasDragging) {
      setIsDragging(false);
      justDraggedRef.current = true;
      window.setTimeout(() => { justDraggedRef.current = false; }, 120);

      if (!cancelled) {
        const dx = event.clientX - state.startX;
        const dy = event.clientY - state.startY;
        const finalPos = clampPosition(state.originX + dx, state.originY + dy, viewport.w, viewport.h);
        setPosition(finalPos);
        setHasCustomPos(true);
        writeStoredPosition(getViewportMode(viewport.w), finalPos);

        setIsSettling(true);
        if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = window.setTimeout(() => setIsSettling(false), 280);
      }
    }
  };

  const handleResetPosition = () => {
    const mode = getViewportMode(viewport.w);
    writeStoredPosition(mode, null);
    setHasCustomPos(false);
    setPosition(getDefaultPosition(viewport.w, viewport.h));
  };

  const handleTogglePanel = () => {
    if (justDraggedRef.current) return;
    setShowBubble(false);
    setBubbleDismissed(true);
    setPanelOpen((prev) => !prev);
  };

  const handleOpenConsultation = () => {
    setPanelOpen(false);
    if (onOpenQuoteModal) {
      onOpenQuoteModal({ source: 'floating' });
    } else {
      navigate('/consultation');
    }
  };

  const handleOpenMyTrip = () => {
    setPanelOpen(false);
    const localTripEl = document.getElementById('trip-builder');
    if (localTripEl) {
      localTripEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    navigate('/destinations/da-nang/itinerary#trip-builder');
  };

  // Future AI backend message sender (never generates fake replies when adapter.isAvailable === false)
  const handleSendMessage = async (text) => {
    if (!adapter.isAvailable) return;
    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
    };
    setMessages((prev) => [...prev, userMessage]);
    setDraftText('');
    setLastFailedPrompt(text);
    setChatStatus('typing');

    try {
      const response = await adapter.sendMessage({
        message: text,
        route: location.pathname,
      });
      if (response && response.status === 'ok' && response.message) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: response.message,
          },
        ]);
        setChatStatus('idle');
      } else {
        setChatStatus('error');
      }
    } catch {
      setChatStatus('error');
    }
  };

  const handleRetry = () => {
    if (!adapter.isAvailable || !lastFailedPrompt) return;
    handleSendMessage(lastFailedPrompt);
  };

  const tripCountBadge =
    tripCount > 0
      ? t('travelAssistant.menu.trip.countLabel').replace('{{count}}', String(tripCount))
      : null;

  const mascotSize = getMascotSize(viewport.w);
  const isMobileViewport = viewport.w <= 640;
  const mascotCenterX = position.x + mascotSize / 2;
  const bubbleSide = mascotCenterX < viewport.w / 2 ? 'right' : 'left';

  // Smart 4-corner Support Panel positioning on desktop/tablet (never overflows viewport)
  const panelStyle = useMemo(() => {
    if (isMobileViewport) {
      return viewportMaxHeight ? { maxHeight: `${viewportMaxHeight}px` } : undefined;
    }
    const pad = 14;
    const gap = 12;
    const panelW = Math.min(PANEL_WIDTH_DESKTOP, viewport.w - pad * 2);
    const openRightAligned = mascotCenterX >= viewport.w / 2;
    const rawLeft = openRightAligned ? (position.x + mascotSize - panelW) : position.x;
    const left = Math.round(Math.min(Math.max(rawLeft, pad), viewport.w - panelW - pad));

    const spaceAbove = position.y - gap - pad;
    const spaceBelow = viewport.h - (position.y + mascotSize) - gap - pad;
    const openAbove = spaceAbove >= 420 || spaceAbove >= spaceBelow;

    if (openAbove) {
      const maxH = Math.max(300, Math.min(620, spaceAbove));
      return {
        position: 'fixed',
        left: `${left}px`,
        bottom: `${Math.round(viewport.h - position.y + gap)}px`,
        width: `${panelW}px`,
        maxHeight: `${Math.round(maxH)}px`,
        zIndex: 951,
      };
    }
    const maxH = Math.max(300, Math.min(620, spaceBelow));
    return {
      position: 'fixed',
      left: `${left}px`,
      top: `${Math.round(position.y + mascotSize + gap)}px`,
      width: `${panelW}px`,
      maxHeight: `${Math.round(maxH)}px`,
      zIndex: 951,
    };
  }, [isMobileViewport, viewport.w, viewport.h, position.x, position.y, mascotSize, mascotCenterX, viewportMaxHeight]);

  const resetPositionLabel = isKorean ? '위치 초기화' : 'Đặt lại vị trí';

  return (
    <>
      {/* Mobile Backdrop when Bottom Sheet is open */}
      {panelOpen && (
        <div
          className="seza-mobile-backdrop"
          aria-hidden="true"
          onClick={() => closePanel(false)}
        />
      )}

      {/* Super EZ Support Panel (Smart viewport-clamped position on Desktop/Tablet, Bottom Sheet on Mobile) */}
      {panelOpen && (
        <section
          ref={panelRef}
          className="seza-support-panel"
          role="dialog"
          aria-modal="false"
          aria-label={t('travelAssistant.panelTitle')}
          style={panelStyle}
        >
          {activeView === 'ai-chat' ? (
            <AiChatPreview
              adapter={adapter}
              messages={messages}
              chatStatus={chatStatus}
              draftText={draftText}
              onDraftChange={setDraftText}
              onSendMessage={handleSendMessage}
              onRetry={handleRetry}
              onSelectSuggested={handleSendMessage}
              onBackToMenu={() => setActiveView('menu')}
              onMinimize={() => closePanel(true)}
              onClose={() => {
                setActiveView('menu');
                closePanel(true);
              }}
              onConnectConsultant={handleOpenConsultation}
              backButtonRef={chatBackBtnRef}
            />
          ) : (
            <div className="seza-menu-view">
              {/* Panel Header — Signature Navy #173C62 */}
              <header className="seza-panel-header">
                <div className="seza-header-left">
                  <img
                    src={OFFICIAL_MASCOT_ASSET}
                    alt={t('travelAssistant.mascotAlt')}
                    className="seza-header-avatar"
                    width={40}
                    height={40}
                  />
                  <div className="seza-header-titles">
                    <h2 className="seza-panel-title">{t('travelAssistant.panelTitle')}</h2>
                    <p className="seza-panel-subtitle">{t('travelAssistant.panelSubtitle')}</p>
                  </div>
                </div>

                <div className="seza-header-controls">
                  {hasCustomPos && (
                    <button
                      type="button"
                      className="seza-icon-btn"
                      onClick={handleResetPosition}
                      aria-label={resetPositionLabel}
                      title={resetPositionLabel}
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    className="seza-icon-btn"
                    onClick={() => closePanel(true)}
                    aria-label={t('travelAssistant.minimizePanel')}
                    title={t('travelAssistant.minimizePanel')}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <button
                    ref={panelCloseBtnRef}
                    type="button"
                    className="seza-icon-btn"
                    onClick={() => closePanel(true)}
                    aria-label={t('travelAssistant.closePanel')}
                    title={t('travelAssistant.closePanel')}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              </header>

              {/* Welcome Content */}
              <div className="seza-welcome-block">
                <h3 className="seza-welcome-title">{t('travelAssistant.welcomeTitle')}</h3>
                <p className="seza-welcome-desc">{t('travelAssistant.welcomeDesc')}</p>
              </div>

              {/* Support Menu (3 Core Actions) */}
              <nav className="seza-menu-list" aria-label={t('travelAssistant.panelTitle')}>
                {/* 01 — Trò chuyện cùng Super EZ AI */}
                <button
                  type="button"
                  className="seza-menu-item"
                  onClick={() => setActiveView('ai-chat')}
                >
                  <span className="seza-menu-icon">
                    <AiAssistantIcon size={28} />
                  </span>
                  <span className="seza-menu-copy">
                    <span className="seza-menu-title-row">
                      <span className="seza-menu-title">{t('travelAssistant.menu.ai.title')}</span>
                      {!adapter.isAvailable && (
                        <span className="seza-coming-soon-pill">
                          {t('travelAssistant.comingSoon')}
                        </span>
                      )}
                    </span>
                    <span className="seza-menu-desc">{t('travelAssistant.menu.ai.desc')}</span>
                  </span>
                  <ChevronRight size={16} className="seza-menu-chevron" aria-hidden="true" />
                </button>

                {/* 02 — Tư vấn hành trình */}
                <button
                  type="button"
                  className="seza-menu-item"
                  onClick={handleOpenConsultation}
                >
                  <span className="seza-menu-icon">
                    <ConsultantHeadsetIcon size={28} />
                  </span>
                  <span className="seza-menu-copy">
                    <span className="seza-menu-title-row">
                      <span className="seza-menu-title">{t('travelAssistant.menu.consult.title')}</span>
                    </span>
                    <span className="seza-menu-desc">{t('travelAssistant.menu.consult.desc')}</span>
                  </span>
                  <ChevronRight size={16} className="seza-menu-chevron" aria-hidden="true" />
                </button>

                {/* 03 — Chuyến đi của tôi */}
                <button
                  type="button"
                  className="seza-menu-item"
                  onClick={handleOpenMyTrip}
                >
                  <span className="seza-menu-icon">
                    <TravelLuggageIcon size={28} />
                  </span>
                  <span className="seza-menu-copy">
                    <span className="seza-menu-title-row">
                      <span className="seza-menu-title">{t('travelAssistant.menu.trip.title')}</span>
                      {tripCountBadge && (
                        <span className="seza-trip-count-pill">{tripCountBadge}</span>
                      )}
                    </span>
                    <span className="seza-menu-desc">{t('travelAssistant.menu.trip.desc')}</span>
                  </span>
                  <ChevronRight size={16} className="seza-menu-chevron" aria-hidden="true" />
                </button>
              </nav>

              {/* Panel Footer */}
              <footer className="seza-panel-footer">
                <span className="seza-footer-brand">{t('travelAssistant.footerBrand')}</span>
                <span className="seza-footer-slogan">{t('travelAssistant.footerSlogan')}</span>
              </footer>
            </div>
          )}
        </section>
      )}

      {/* Unified Draggable Mascot + Back to Top Anchor */}
      <aside
        ref={rootRef}
        className={[
          'seza-floating-root',
          panelOpen ? 'is-panel-open' : '',
          isDragging ? 'is-dragging' : '',
          isSettling ? 'is-settling' : '',
          `bubble-side-${bubbleSide}`,
        ].filter(Boolean).join(' ')}
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        }}
        aria-label={t('travelAssistant.panelTitle')}
      >
        {!panelOpen && !modalOpen && !drawerOpen && (
          <FloatingChatButton anchorPosition={isDragging ? null : position} below={position.y < (showBackToTop ? 192 : 144)} />
        )}
        {/* Back to Top Button (Moves together with Mascot, exact 8-10px gap above) */}
        {showBackToTop && !panelOpen && (
          <button
            type="button"
            className="seza-back-to-top"
            onClick={scrollToTop}
            aria-label={t('travelAssistant.backToTop')}
            title={t('travelAssistant.backToTop')}
          >
            <ArrowUp size={16} strokeWidth={2.2} aria-hidden="true" />
          </button>
        )}

        {/* Speech Bubble (Auto-flips left/right based on Mascot X position) */}
        {showBubble && !panelOpen && !isDragging && (
          <div className="seza-speech-bubble" role="status">
            <button
              type="button"
              className="seza-speech-text-btn"
              onClick={handleTogglePanel}
            >
              {t('travelAssistant.speechBubble')}
            </button>
            <button
              type="button"
              className="seza-speech-dismiss"
              onClick={() => {
                setShowBubble(false);
                setBubbleDismissed(true);
              }}
              aria-label={t('travelAssistant.dismissBubble')}
              title={t('travelAssistant.dismissBubble')}
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Draggable Mascot Trigger */}
        <button
          ref={mascotBtnRef}
          type="button"
          className={`seza-mascot-trigger ${panelOpen ? 'is-open' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onClick={handleTogglePanel}
          aria-expanded={panelOpen}
          aria-haspopup="dialog"
          aria-label={t('travelAssistant.openAssistant')}
        >
          <img
            src={OFFICIAL_MASCOT_ASSET}
            alt={t('travelAssistant.mascotAlt')}
            className="seza-mascot-image"
            draggable="false"
          />
        </button>
      </aside>
    </>
  );
};

export default FloatingActions;
