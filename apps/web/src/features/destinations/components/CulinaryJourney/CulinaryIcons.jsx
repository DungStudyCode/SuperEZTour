import React from 'react';

/**
 * Super EZ Tour — WEB-UX-14 · Screen 06 Culinary Signature SVG Icons
 * Unified luxury fine-line editorial icon language (stroke 1.5, zero emoji).
 */

/* ---------------- DOCK V2 ICONS (3 Scenes: Feast · Flavors · Magazine) ---------------- */
export const DockFeastIcon = ({ size = 26, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`cnd-ico cnd-ico--feast ${className}`.trim()}
    aria-hidden="true"
  >
    <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="16" cy="16" r="6.2" stroke="currentColor" strokeWidth="1.35" strokeOpacity="0.82" />
    <path d="M5.2 10.5V21.5M26.8 10.5V21.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
  </svg>
);

export const DockFlavorsIcon = ({ size = 26, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`cnd-ico cnd-ico--flavors ${className}`.trim()}
    aria-hidden="true"
  >
    <path
      d="M7 17.5C7 22.4 10.8 25.8 16 25.8C21.2 25.8 25 22.4 25 17.5H7Z"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinejoin="round"
    />
    <path
      d="M12.2 13.8C11.4 11.8 12.8 10.2 12 8.2M16 13.4C15.2 11.2 16.8 9.6 16 7.2M19.8 13.8C19 11.8 20.4 10.2 19.6 8.2"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
  </svg>
);

export const DockMagazineIcon = ({ size = 26, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={`cnd-ico cnd-ico--magazine ${className}`.trim()}
    aria-hidden="true"
  >
    <rect x="5.5" y="6.5" width="9.5" height="19" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <rect x="17" y="6.5" width="9.5" height="11" rx="2" stroke="currentColor" strokeWidth="1.45" />
    <path d="M17.5 21.2H26M17.5 24.4H23.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
  </svg>
);

export const CULINARY_DOCK_ICONS = Object.freeze([
  DockFeastIcon,
  DockFlavorsIcon,
  DockMagazineIcon,
]);

/* ---------------- SCENE 03 CATEGORY FILTER ICONS ---------------- */
export const CulinaryAllIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.45" />
    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.8" />
  </svg>
);

export const CulinarySpecialtyIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4.5 13C4.5 17 7.8 19.5 12 19.5C16.2 19.5 19.5 17 19.5 13H4.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M9.5 9.5C9 8 10 6.8 9.5 5.2M14.5 9.5C14 8 15 6.8 14.5 5.2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);

export const CulinarySeafoodIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3.5 15.5C6.5 13.5 9.5 13.5 12 15.5C14.5 17.5 17.5 17.5 20.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M5 10.5C7.8 8.2 11 8.2 13.6 10.2C16 12 18.2 11.8 20 10.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.82" />
  </svg>
);

export const CulinaryFineDiningIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M8.2 4.5H15.8L14.6 11.2C14.3 12.8 13.3 13.8 12 13.8C10.7 13.8 9.7 12.8 9.4 11.2L8.2 4.5Z" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
    <path d="M12 13.8V19.5M9 19.5H15" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
  </svg>
);

export const CulinaryGrillWrapIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4.5 14.5C6.5 9.2 13.8 7.5 19.5 10.8C17.8 16.2 11.4 18.6 4.5 14.5Z" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
    <path d="M7.5 17.8L17.5 7.8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeOpacity="0.82" />
  </svg>
);

export const CULINARY_CATEGORY_ICONS = Object.freeze({
  all: CulinaryAllIcon,
  specialty: CulinarySpecialtyIcon,
  seafood: CulinarySeafoodIcon,
  'grilled-wraps': CulinaryGrillWrapIcon,
  finedining: CulinaryFineDiningIcon,
});
