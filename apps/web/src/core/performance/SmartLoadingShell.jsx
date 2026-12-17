import React from 'react';
import { getRouteManifest } from './CriticalResourceReadiness';
import './SmartLoadingShell.css';

function readInitialLocale() {
  if (typeof document !== 'undefined' && document.documentElement?.lang === 'vi') {
    return 'vi';
  }
  try {
    return localStorage.getItem('superez_language') === 'vi' ? 'vi' : 'ko';
  } catch {
    return 'ko';
  }
}

/**
 * Shared Smart Loading Shell (Zero Three.js, Zero GSAP, Zero external fonts, Zero fake percentage).
 *
 * - `signature` variant (Homepage & Destination Discovery):
 *   Lightweight Midnight Navy branded shell with official SUPER EZ TOUR wordmark (EZ Brand Orange),
 *   lightweight navbar mascot, Champagne Gold indicator, and natural KO/VI copy.
 * - `local` variant (Commerce, Product Detail, Blog, My Trip, Consultation):
 *   Clean, non-blocking local Ivory/White layout skeleton preserving immediate page structure.
 */
export default function SmartLoadingShell({
  variant,
  pathname,
  locale,
  message,
  compact = false,
}) {
  const resolvedLocale = locale || readInitialLocale();
  const isVi = resolvedLocale === 'vi';
  const manifest = getRouteManifest(pathname || (typeof window !== 'undefined' ? window.location.pathname : '/'));
  const resolvedVariant = variant || manifest.shellMode || 'local';

  if (resolvedVariant === 'local') {
    return (
      <div
        className={`sls-local${compact ? ' sls-local--compact' : ''}`}
        role="status"
        aria-busy="true"
        aria-label={isVi ? 'Đang tải nội dung' : '콘텐츠를 불러오는 중'}
        data-loading-shell="local"
      >
        <div className="sls-local-inner">
          <div className="sls-local-bar sls-local-bar--eyebrow" />
          <div className="sls-local-bar sls-local-bar--title" />
          <div className="sls-local-bar sls-local-bar--sub" />
          <div className="sls-local-grid">
            <div className="sls-local-card" />
            <div className="sls-local-card" />
            <div className="sls-local-card" />
          </div>
        </div>
      </div>
    );
  }

  const label =
    message ||
    (isVi
      ? 'Đang chuẩn bị hành trình của bạn'
      : '여정을 준비하고 있습니다');

  return (
    <div
      className="sls-signature"
      role="status"
      aria-busy="true"
      aria-live="polite"
      data-loading-shell="signature"
    >
      <div className="sls-signature-card">
        <div className="sls-brand-row">
          <img
            src="/assets/brand/mascot-navbar.webp"
            alt=""
            aria-hidden="true"
            width="44"
            height="43"
            className="sls-mascot"
            decoding="async"
          />
          <span className="sls-wordmark" aria-label="Super EZ Tour">
            <span className="sls-wordmark-super">SUPER</span>
            <span className="sls-wordmark-ez">EZ</span>
            <span className="sls-wordmark-tour">TOUR</span>
          </span>
        </div>

        <div className="sls-gold-track" aria-hidden="true">
          <span className="sls-gold-pulse" />
        </div>

        <p className="sls-message">{label}</p>
      </div>
    </div>
  );
}
