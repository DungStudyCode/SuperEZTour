import React from 'react';

/**
 * Super EZ Tour — WEB-UX-13 V3 Signature SVG Icons
 * Unified fine-line luxury editorial language (stroke 1.5, rounded caps/joins)
 * for Screen 05 Dock V2 + Scene 02 Category Filter (6 categories).
 */

/* ---------------- DOCK V2 ICONS (32x32) ---------------- */
export const DockSpotlightIcon = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`cnd-ico cnd-ico--spotlight ${className}`.trim()}
    aria-hidden="true"
  >
    <g className="cnd-ico-rosette">
      <path
        d="M16 4.5L18.8 13.2L27.5 16L18.8 18.8L16 27.5L13.2 18.8L4.5 16L13.2 13.2L16 4.5Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
    </g>
    <circle cx="16" cy="16" r="2.2" fill="currentColor" />
  </svg>
);

export const DockExploreAllIcon = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`cnd-ico cnd-ico--collection ${className}`.trim()}
    aria-hidden="true"
  >
    <g className="cnd-ico-frame-front">
      <rect x="4.8" y="5.2" width="10.2" height="10.2" rx="2.2" stroke="currentColor" strokeWidth="1.5" />
      <rect x="17.2" y="5.2" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="1.45" strokeOpacity="0.82" />
      <rect x="4.8" y="17.6" width="10.2" height="9.2" rx="2.2" stroke="currentColor" strokeWidth="1.45" strokeOpacity="0.82" />
      <rect x="17.2" y="14.4" width="10" height="12.4" rx="2.2" stroke="currentColor" strokeWidth="1.5" />
    </g>
  </svg>
);

export const ATTRACTION_V3_DOCK_ICONS = Object.freeze([
  DockSpotlightIcon,
  DockExploreAllIcon,
]);

/* ---------------- CATEGORY FILTER SIGNATURE ICONS (20x20) ---------------- */
export const CatAllIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.45" />
    <path d="M12 6.8L13.9 10.6L17.2 12L13.9 13.4L12 17.2L10.1 13.4L6.8 12L10.1 10.6L12 6.8Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
  </svg>
);

export const CatIconicIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 16.2C7.2 12.6 16.8 12.6 21 16.2" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
    <path d="M7.5 14.5V9.5M10 13.6V8.4M14 13.6V8.4M16.5 14.5V9.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M4.5 19.2H19.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeOpacity="0.72" />
  </svg>
);

export const CatCultureIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 11.2L12 5.4L20 11.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6.5 11.2V18.5M12 11.2V18.5M17.5 11.2V18.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M4.5 18.8H19.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const CatLeisureIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="11.5" r="5.4" stroke="currentColor" strokeWidth="1.45" />
    <path d="M12 3.8V5.2M12 17.8V19.6M4.2 11.5H5.6M18.4 11.5H19.8M6.6 6.1L7.7 7.2M16.3 15.8L17.4 16.9M17.4 6.1L16.3 7.2M7.7 15.8L6.6 16.9" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);

export const CatLocalIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 4.5C8.5 7.2 7 10.6 7 13.8C7 16.8 9.2 19 12 19C14.8 19 17 16.8 17 13.8C17 10.6 15.5 7.2 12 4.5Z" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
    <path d="M12 4.5V19M8.4 10.5H15.6M8.2 14.5H15.8" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.78" />
  </svg>
);

export const CatCentralIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3.5 17.5L9.2 8.8L13.8 14.2L16.6 10.5L20.5 17.5H3.5Z" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
    <circle cx="17.4" cy="6.6" r="1.8" stroke="currentColor" strokeWidth="1.35" />
  </svg>
);

export const ATTRACTION_CATEGORY_ICONS = Object.freeze({
  all: CatAllIcon,
  iconic: CatIconicIcon,
  'culture-spiritual': CatCultureIcon,
  'leisure-play': CatLeisureIcon,
  'local-life': CatLocalIcon,
  nearby: CatCentralIcon,
});
